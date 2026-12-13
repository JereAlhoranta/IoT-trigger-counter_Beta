//---------------------------
//KIRJASTOJEN TUONTI
//---------------------------

//Tuodaan Express-kirjasto backend-palvelimen rakentamista varten
const express = require("express");

//Tuodaan path-kirjasto tiedostopolkujen käsittelyä varten
const path = require("path");

//Luodaan Express-sovellus
const app = express();

//---------------------------
//PALVELIMEN MÄÄRITYS
//---------------------------

//Määritetään portti, jossa palvelin toimii
const PORT = 3000;

//Mahdollistetaan JSON-muotoisen datan vastaanottaminen
app.use(express.json());

//Mahdollistetaan frontend-kansion tiedostojen tarjoaminen selaimelle
app.use(express.static(path.join(__dirname, "../frontend")));

//---------------------------
//MITTAUSDATAN TALLENNUS
//---------------------------

//Luodaan taulukko vastaanotetuille mittauksille
const measurements = [];

//---------------------------
//GET-RAJAPINTA
//---------------------------

//Vastaanotetaan HTTP GET -pyyntö palvelimen juuriosoitteeseen
app.get("/status", (req, res) => {

    //Palautetaan JSON-muotoinen vastaus
    res.json({
        message: "Laukaisumittarin backend toimii"
    });

});

//---------------------------
//POST-RAJAPINTA
//---------------------------

//Vastaanotetaan HTTP POST -pyyntö osoitteeseen /measurements
app.post("/measurements", (req, res) => {

//Muodostetaan vastaanotetusta mittausdatasta uusi objekti
const measurement = {

    //Kopioidaan ESP32:n lähettämät mittaustiedot
    ...req.body,

    //Lisätään mittauksen vastaanottopäivämäärä ja kellonaika
    timestamp: new Date().toISOString()
    };

    //Lisätään vastaanotettu mittaus taulukkoon
    measurements.push(measurement);

    //Tulostetaan vastaanotettu mittaus terminaaliin
    console.log("Vastaanotettu mittaus:", measurement);

    //Palautetaan tieto onnistuneesta tallennuksesta
    res.status(201).json({
        message: "Mittaus tallennettu"
    });

});

//---------------------------
//MITTAUSHISTORIAN HAKEMINEN
//---------------------------

//Vastaanotetaan HTTP GET -pyyntö mittaushistorian hakemista varten
app.get("/measurements", (req, res) => {

    //Palautetaan kaikki mittaukset JSON-muodossa
    res.json(measurements);

});

//---------------------------
//PALVELIMEN KÄYNNISTYS
//---------------------------

//Käynnistetään palvelin määritetyssä portissa
app.listen(PORT, () => {

    //Tulostetaan terminaaliin palvelimen osoite
    console.log(`Palvelin käynnissä: http://localhost:${PORT}`);

});