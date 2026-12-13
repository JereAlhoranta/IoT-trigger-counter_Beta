//---------------------------
//ALKUARVOT
//---------------------------

//Supabase-pilvipalvelun osoite
const API_URL = "https://chjzalohxoiukorjusoo.supabase.co/rest/v1/measurements";

//Supabasen julkinen API-avain
const API_KEY = "sb_publishable_JBLAMRLxGPyosl1glosJYQ_9icfiFCe";

//Määritetään tietojen päivitysväli millisekunteina
//5000 ms = 5 sekuntia
const UPDATE_INTERVAL = 5000;

//Tallennetaan backendiltä vastaanotetut mittaustulokset
let allMeasurements = [];

//Tallennetaan suodatuksen alkamisajankohta
let filterStart = null;

//Tallennetaan suodatuksen päättymisajankohta
let filterEnd = null;

//---------------------------
//GOOGLE CHARTS -KIRJASTO
//---------------------------

//Ladataan Google Chartsin mittari- ja kuvaajapaketit
google.charts.load("current", {
    packages: ["gauge", "corechart"]
});

//Käynnistetään mittausdatan hakeminen, kun kirjasto on ladattu
google.charts.setOnLoadCallback(startApplication);

 //---------------------------
//GOOGLE CHARTS -MITTARI
//---------------------------

//Luodaan funktio anturin mittaustason näyttämistä varten
function drawGauge(percentage) {

    //Muodostetaan mittarin tarvitsema data
    const data = google.visualization.arrayToDataTable([
        ["Mittaus", "Arvo"],
        ["Taso (%)", percentage]
    ]);

    //Määritetään mittarin asetukset
    const options = {

        //Mittarin leveys ja korkeus pikseleinä
        width: 300,
        height: 250,

        //Mittarin pienin ja suurin arvo
        min: 0,
        max: 100,

        //Vihreän alueen raja-arvot
        greenFrom: 0,
        greenTo: 40,

        //Keltaisen alueen raja-arvot
        yellowFrom: 40,
        yellowTo: 80,

        //Punaisen alueen raja-arvot
        redFrom: 80,
        redTo: 100,

        //Pienempien asteikkoviivojen määrä
        minorTicks: 5,

        //Mittarin asteikon numerot
        majorTicks: ["0", "20", "40", "60", "80", "100"]
    };

    //Etsitään HTML-tiedostosta mittarille varattu alue
    const chart = new google.visualization.Gauge(
        document.getElementById("gauge-chart")
    );

    //Piirretään mittari verkkosivulle
    chart.draw(data, options);
}

//---------------------------
//GOOGLE CHARTS -MITTAUSHISTORIA
//---------------------------

//Luodaan funktio mittaushistorian piirtämistä varten
function drawHistoryChart(measurements) {

    //Luodaan Google Chartsin käyttämä datataulukko
    const data = new google.visualization.DataTable();

    //Määritetään kuvaajan sarakkeet
    data.addColumn("string", "Mittausaika");
    data.addColumn("number", "Anturin taso (%)");
    data.addColumn("number", "Laukaisuraja (%)");

    //Käydään kaikki vastaanotetut mittaukset läpi
    measurements.forEach(measurement => {

        //Muutetaan aikaleima Date-objektiksi
        const timestamp = new Date(measurement.timestamp);

        //Muutetaan päivämäärä ja kellonaika Suomen aikaan
        const measurementTime = timestamp.toLocaleString("fi-FI", {
            timeZone: "Europe/Helsinki"
        });

        //Lisätään mittaustiedot kuvaajan datataulukkoon
        data.addRow([
            measurementTime,
            measurement.percentage,
            80
        ]);
    });

    //Määritetään kuvaajan ulkoasu
    const options = {

        //Kuvaajan korkeus pikseleinä
        height: 350,

        //Kuvaajan taustaväri
        backgroundColor: "#1e293b",

        //Määritetään kuvaajan viivojen värit
        colors: ["#38bdf8", "#ef4444"],

        //Määritetään kuvaajan piirtoalue
        chartArea: {
            left: 60,
            top: 20,
            width: "80%",
            height: "65%"
        },

        //X-akselin asetukset
        hAxis: {
            title: "Päivämäärä ja kellonaika",
            textStyle: { color: "#f1f5f9" },
            titleTextStyle: { color: "#f1f5f9" },
            showTextEvery: Math.max(
                1, Math.ceil(measurements.length / 5)
            )
        },

        //Y-akselin asetukset
        vAxis: {
            title: "Anturin taso (%)",
            viewWindow: {
                min: 0,
                max: 100
            },
            textStyle: { color: "#f1f5f9" },
            titleTextStyle: { color: "#f1f5f9" },
            gridlines: { color: "#334155" }
        },

        //Kuvaajan selitteiden asetukset
        legend: {
            position: "bottom",
            textStyle: { color: "#f1f5f9" }
        },

        //Määritetään laukaisuraja katkoviivaksi
        series: {
            1: {
                lineDashStyle: [5, 5]
            }
        }
    };

    //Etsitään HTML-tiedostosta kuvaajalle varattu alue
    const chart = new google.visualization.LineChart(
        document.getElementById("history-chart")
    );

    //Piirretään mittaushistoria verkkosivulle
    chart.draw(data, options);
}

//---------------------------
//GOOGLE CHARTS -LAUKAISUHISTORIA
//---------------------------

//Luodaan funktio laukaisuhistorian piirtämistä varten
function drawTriggerChart(measurements) {

    //Luodaan Google Chartsin käyttämä datataulukko
    const data = new google.visualization.DataTable();

    //Määritetään datataulukon sarakkeet
    data.addColumn("string", "Mittausaika");
    data.addColumn("number", "Laukaisujen määrä");

    //Käydään kaikki vastaanotetut mittaukset läpi
    measurements.forEach(measurement => {

        //Muutetaan aikaleima Date-objektiksi
        const timestamp = new Date(measurement.timestamp);

        //Muutetaan päivämäärä ja kellonaika Suomen aikaan
        const measurementTime = timestamp.toLocaleString("fi-FI", {
            timeZone: "Europe/Helsinki"
        });

        //Lisätään mittausaika ja laukaisujen määrä datataulukkoon
        data.addRow([
            measurementTime,
            measurement.measurement_count
        ]);
    });

    //Määritetään kuvaajan asetukset
    const options = {

        //Kuvaajan korkeus pikseleinä
        height: 350,

        //Kuvaajan taustaväri
        backgroundColor: "#1e293b",

        //Kuvaajan väri
        colors: ["#38bdf8"],

        //Kuvaajan täyttöalueen läpinäkyvyys
        areaOpacity: 0.15,

        //Kuvaajan viivan paksuus
        lineWidth: 2,

        //Kuvaajan piirtoalue
        chartArea: {
            left: 60,
            top: 20,
            width: "80%",
            height: "65%"
        },

        //X-akselin asetukset
        hAxis: {
            title: "Päivämäärä ja kellonaika",
            textStyle: { color: "#f1f5f9" },
            titleTextStyle: { color: "#f1f5f9" },
            showTextEvery: Math.max(
                1, Math.ceil(measurements.length / 5)
            )
        },

        //Y-akselin asetukset
        vAxis: {
            title: "Laukaisujen määrä",
            minValue: 0,
            format: "0",
            textStyle: { color: "#f1f5f9" },
            titleTextStyle: { color: "#f1f5f9" },
            gridlines: { color: "#334155" }
        },

        //Kuvaajan selitteiden asetukset
        legend: {
            position: "bottom",
            textStyle: { color: "#f1f5f9" }
        }
    };

    //Etsitään HTML-tiedostosta kuvaajalle varattu alue
    const chart = new google.visualization.SteppedAreaChart(
        document.getElementById("trigger-chart")
    );

    //Piirretään laukaisuhistoria verkkosivulle
    chart.draw(data, options);
}

//---------------------------
//MITTAUSTULOSTEN TAULUKKO
//---------------------------

//Luodaan funktio mittaustulosten näyttämistä varten
function updateMeasurementTable(measurements) {

    //Etsitään HTML-tiedostosta taulukon sisältöalue
    const tableBody = document.getElementById("measurement-table");

    //Tyhjennetään taulukon aikaisempi sisältö
    tableBody.innerHTML = "";

    //Kopioidaan mittaustulokset ja käännetään niiden järjestys
    //Uusin mittaustulos näkyy ylimpänä
    const sortedMeasurements = [...measurements].reverse();

    //Käydään kaikki mittaustulokset läpi
    sortedMeasurements.forEach(measurement => {

        //Muutetaan aikaleima Date-objektiksi
        const timestamp = new Date(measurement.timestamp);

        //Muodostetaan päivämäärä Suomen ajassa
        const date = timestamp.toLocaleDateString("fi-FI", {
            timeZone: "Europe/Helsinki"
        });

        //Muodostetaan kellonaika Suomen ajassa
        const time = timestamp.toLocaleTimeString("fi-FI", {
            timeZone: "Europe/Helsinki"
        });

        //Luodaan uusi HTML-taulukon rivi
        const row = document.createElement("tr");

        //Määritetään taulukon soluihin lisättävät arvot
        const values = [
            date,
            time,
            measurement.sensor_value,
            measurement.percentage.toFixed(1),
            measurement.measurement_count
        ];

        //Käydään rivin arvot yksitellen läpi
        values.forEach(value => {

            //Luodaan uusi taulukon solu
            const cell = document.createElement("td");

            //Lisätään mittaustieto soluun
            cell.textContent = value;

            //Lisätään solu taulukon riville
            row.appendChild(cell);
        });

        //Lisätään valmis rivi taulukkoon
        tableBody.appendChild(row);
    });
}

//---------------------------
//MITTAUSTULOSTEN SUODATUS
//---------------------------

//Luodaan funktio mittaustulosten suodattamista varten
function filterMeasurements(measurements) {

    //Palautetaan ainoastaan valitulle aikavälille kuuluvat mittaukset
    return measurements.filter(measurement => {

        //Muutetaan mittauksen aikaleima Date-objektiksi
        const timestamp = new Date(measurement.timestamp);

        //Tarkistetaan, onko mittaus ennen valittua alkamisaikaa
        if (filterStart !== null && timestamp < filterStart) {
            return false;
        }

        //Tarkistetaan, onko mittaus valitun päättymisajan jälkeen
        if (filterEnd !== null && timestamp > filterEnd) {
            return false;
        }

        //Mittaus kuuluu valitulle aikavälille
        return true;
    });
}

//Luodaan funktio historiatietojen päivittämistä varten
function updateHistory() {

    //Suodatetaan mittaustulokset valitun aikavälin perusteella
    const filteredMeasurements = filterMeasurements(allMeasurements);

    //Päivitetään mittaushistorian kuvaaja
    drawHistoryChart(filteredMeasurements);

    //Päivitetään laukaisuhistorian kuvaaja
    drawTriggerChart(filteredMeasurements);

    //Päivitetään mittaustulosten taulukko
    updateMeasurementTable(filteredMeasurements);

    //Näytetään suodatettujen mittausten lukumäärä
    document.getElementById("filter-status").textContent =
        "Näytetään " + filteredMeasurements.length +
        " / " + allMeasurements.length + " mittausta";
}

//Luodaan funktio suodatuksen käyttöönottoa varten
function applyFilter() {

    //Luetaan käyttäjän valitsema alkamisaika
    const startValue = document.getElementById("start-time").value;

    //Luetaan käyttäjän valitsema päättymisaika
    const endValue = document.getElementById("end-time").value;

    //Muutetaan alkamisaika Date-objektiksi
    const start = startValue ? new Date(startValue) : null;

    //Muutetaan päättymisaika Date-objektiksi
    const end = endValue ? new Date(endValue) : null;

    //Sisällytetään päättymisajan koko viimeinen minuutti
    if (end !== null) {
        end.setSeconds(59, 999);
    }

    //Tarkistetaan, että valittu aikaväli on mahdollinen
    if (start !== null && end !== null && start > end) {

        alert("Alkamisaika ei voi olla päättymisajan jälkeen.");

        return;
    }

    //Tallennetaan hyväksytty alkamisaika
    filterStart = start;

    //Tallennetaan hyväksytty päättymisaika
    filterEnd = end;

    //Päivitetään historiatiedot
    updateHistory();
}

//Luodaan funktio suodatuksen poistamista varten
function resetFilter() {

    //Poistetaan suodatuksen alkamisajankohta
    filterStart = null;

    //Poistetaan suodatuksen päättymisajankohta
    filterEnd = null;

    //Tyhjennetään alkamisaikakenttä
    document.getElementById("start-time").value = "";

    //Tyhjennetään päättymisaikakenttä
    document.getElementById("end-time").value = "";

    //Päivitetään historiatiedot ilman suodatusta
    updateHistory();
}

//---------------------------
//MITTAUSDATAN HAKEMINEN
//---------------------------

//Luodaan funktio mittausdatan hakemista varten
async function fetchMeasurements() {

    try {

        //Haetaan mittaustulokset Supabasesta aikajärjestyksessä
        const response = await fetch(API_URL + "?order=id.desc&limit=1000", {
            headers: {
                "apikey": API_KEY
            }
    });

        //Tarkistetaan, onnistuiko HTTP-pyyntö
        if (!response.ok) {
            throw new Error("Mittausdatan hakeminen epäonnistui");
        }

        //Järjestetään mittaukset vanhimmasta uusimpaan
        const measurements = (await response.json()).reverse();

        //Tallennetaan kaikki vastaanotetut mittaustulokset
        allMeasurements = measurements;

        //Ilmoitetaan onnistuneesta yhteydestä
        document.getElementById("connection-status").textContent =
            "Yhteys muodostettu";

        //Tarkistetaan, sisältääkö taulukko mittauksia
        if (measurements.length === 0) {
            return;
        }

        //Haetaan taulukon viimeisin mittaus
        const latest = measurements[measurements.length - 1];

        //Päivitetään laukaisulaskurin arvo verkkosivulle
        document.getElementById("measurement-count").textContent =
            latest.measurement_count;

        //Päivitetään anturin taso yhden desimaalin tarkkuudella
        document.getElementById("percentage").textContent =
            latest.percentage.toFixed(1);

        //Päivitetään Google Charts -mittarin arvo
        drawGauge(latest.percentage);

        //Päivitetään historiatiedot suodatusasetusten mukaisesti
        updateHistory();

        //Muutetaan mittauksen aikaleima Date-objektiksi
        const timestamp = new Date(latest.timestamp);


        //Näytetään mittauksen päivämäärä Suomen ajassa
        document.getElementById("date").textContent =
            timestamp.toLocaleDateString("fi-FI", {
                timeZone: "Europe/Helsinki"
            });

        //Näytetään mittauksen kellonaika Suomen ajassa
        document.getElementById("time").textContent =
            timestamp.toLocaleTimeString("fi-FI", {
                timeZone: "Europe/Helsinki"
            });

    } catch (error) {

        //Tulostetaan mahdollinen virhe selaimen konsoliin
        console.error("Virhe:", error);

        //Ilmoitetaan yhteysvirheestä verkkosivulla
        document.getElementById("connection-status").textContent =
            "Yhteysvirhe";
    }
}


//---------------------------
//OHJELMAN KÄYNNISTYS
//---------------------------

//Käynnistetään ohjelma Google Charts -kirjaston latauduttua
function startApplication() {

    //Yhdistetään Suodata-painike suodatusfunktioon
    document.getElementById("filter-button")
        .addEventListener("click", applyFilter);

    //Yhdistetään Näytä kaikki -painike suodatuksen poistamiseen
    document.getElementById("reset-filter-button")
        .addEventListener("click", resetFilter);

    //Haetaan mittausdata heti ohjelman käynnistyessä
    fetchMeasurements();

    //Päivitetään mittausdata viiden sekunnin välein
    setInterval(fetchMeasurements, UPDATE_INTERVAL);
}