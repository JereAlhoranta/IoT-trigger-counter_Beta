#Tuodaan Pin ja ADC machine-moduulista
#Pin-luokalla ohjataan ESP32:sen GPI0-pinnejä
#ADC luokalla luetaan analogista signaalia
from machine import Pin, ADC, I2C  # Pinnit, anturi ja I2C-väylä
import utime                      # Viiveet ja ajan mittaaminen
import network                    # Wi-Fi-yhteys
import requests                   # HTTP-pyynnöt
from i2c_lcd import I2cLcd        # LCD-näytön ohjaus

#Supabasen kirjautumistiedot
from secrets import EMAIL, SUPABASE_PASSWORD


#---------------------------
#ANTURIN MÄÄRITYS
#---------------------------

#Luodaan ADC-olio GPI034-pinniin
#Potentiometrin SIG-pinni kytketty samaan pinniin
#Pontentiometri simuloi äänianturin signaalia
sensor = ADC(Pin(34))

#Asetetaan ADC käyttämään laajaa mittausaluetta (Analog-to-Digital Converter), koska potentiometrin jännite vaihtelee välillä 0–3,3 V
#ATTN_11DB mahdollistaa suuremman analogisen jännitealueen mittaamisen. Attenuation = vaimennus.
sensor.atten(ADC.ATTN_11DB)

#---------------------------
#LEDIEN MÄÄRITYS
#---------------------------

#Vihreä LED -> GPI021
#PIN.OUT, pinniä käytetään ulostulona
green_led = Pin(21, Pin.OUT)

#Punainen LED -> GPI022
red_led = Pin(22, Pin.OUT)

#---------------------------
#ALKUARVOT
#---------------------------

#Anturin pienin lukema 0 ja suurin 4095
#Tallennetaan suurin arvo muuttujaan, jotta mittaus
#voidaan muuttaa prosenteiksi välille 0-100%
ADC_MAX = 4095

#Tallennetaan tunnistettujen laukaisutapahtumien lukumäärä
#Ohjelman käynnistyessä laskuri = 0
measurement_count = 0

#Molempien LEDien sammutus ohjelman käynnistyessä
#value(0) -> GPIO-pinnin lähtötila on matala
green_led.value(0)
red_led.value(0)

#Mittausdatan lähetysväli millisekunteina
#5000 ms = 5 sekuntia
SEND_INTERVAL = 5000

#Tallennetaan lähetysajastimen aloitusaika
last_send = utime.ticks_ms()

#Laukaisun tunnistamisen raja-arvo prosentteina
TRIGGER_THRESHOLD = 80

#Laukaisun tunnistuksen palautumisraja prosentteina
RESET_THRESHOLD = 40

#Muuttuja kertoo, onko laukaisu tällä hetkellä tunnistettu
trigger_active = False


#---------------------------
#LCD-NÄYTÖN MÄÄRITYS
#---------------------------

#Luodaan I2C-väylä ESP32:n ja LCD-näytön välille
#SDA -> GPI018, Tiedonsiirto
#SCL -> GPI019, Tiedonsiirron kellosignaali
#freq=100000 määrittää väylän kellotaajuuden 100 kHz:ksi
i2c = I2C(0, scl=Pin(19), sda=Pin(18), freq=100000)
print("I2C-laitteet:", i2c.scan())

#LCD-näytön I2C-osoite on 0x27 eli desimaalilukuna 39
#Näytössä on kaksi riviä ja 16 merkkiä jokaisella rivillä
lcd = I2cLcd(i2c, 0x27, 2, 16)

#Tyhjennetään LCD-näyttö
lcd.clear()

#Kirjoitetaan teksti ensimmäiselle riville
lcd.move_to(0, 0)
lcd.putstr(f"Mittauksia: {measurement_count}")

#---------------------------
#WI-FI-YHTEYDEN MÄÄRITYS
#---------------------------


#Määritetään Wi-Fi-verkon nimi ja salasana
#Wokwin virtuaalinen Wi-Fi-verkko ei vaadi salasanaa
SSID = "Wokwi-GUEST"
PASSWORD = ""

#Asetetaan ESP32 toimimaan Wi-Fi-verkon asiakkaana
wifi = network.WLAN(network.STA_IF)

#Aktivoidaan ESP32:n Wi-Fi-toiminto
wifi.active(True)

#Muodostetaan yhteys määritettyyn Wi-Fi-verkkoon
wifi.connect(SSID, PASSWORD)

print("Yhdistetään Wi-Fi-verkkoon")

#Odotetaan verkkoyhteyden muodostumista enintään 20 sekuntia
for i in range(40):
    if wifi.isconnected():
        break

    utime.sleep_ms(500)

#Tarkistetaan onnistuiko verkkoyhteyden muodostaminen
if wifi.isconnected():
    print("Wi-Fi-yhteys muodostettu")
    print("IP-osoite:", wifi.ifconfig()[0])
else:
    print("Wi-Fi-yhteyden muodostaminen epäonnistui")

#---------------------------
#BACKEND-PALVELIMEN MÄÄRITYS
#---------------------------

#Supabase-pilvipalvelun osoite
BACKEND_URL = "https://chjzalohxoiukorjusoo.supabase.co/rest/v1/measurements"

#Supabasen julkinen API-avain
API_KEY = "sb_publishable_JBLAMRLxGPyosl1glosJYQ_9icfiFCe"


#Supabasen tunnistautumisosoite
AUTH_URL = "https://chjzalohxoiukorjusoo.supabase.co/auth/v1/token?grant_type=password"

#HTTP-pyynnön otsikkotiedot
HEADERS = {
    "apikey": API_KEY,
    "Content-Type": "application/json"
}

#Kirjautuminen Supabaseen
def login():
    try:
        response = requests.post(AUTH_URL, headers={
            "apikey": API_KEY,
            "Content-Type": "application/json"
        }, json={
            "email": EMAIL,
            "password": SUPABASE_PASSWORD
        })

        if response.status_code == 200:
            HEADERS["Authorization"] = "Bearer " + response.json()["access_token"]
            print("Supabase-kirjautuminen onnistui")
        else:
            print("Kirjautuminen epäonnistui:", response.status_code)

        response.close()

    except Exception as error:
        print("Kirjautumisvirhe:", error)

#Kirjaudutaan ohjelman käynnistyessä
login()

#Tallennetaan kirjautumisajankohta
last_login = utime.ticks_ms()

#Uudelleenkirjautumisväli 50 minuuttia
LOGIN_INTERVAL = 3000000


#---------------------------
#BACKEND-YHTEYDEN TESTAUS
#---------------------------

#Testataan yhteyttä backend-palvelimeen
try:

    #Lähetetään HTTP GET -pyyntö palvelimelle
    response = requests.get(BACKEND_URL, headers={"apikey": API_KEY})

    #Tulostetaan palvelimen palauttama HTTP-tilakoodi
    print("HTTP-tilakoodi:", response.status_code)

    #Tulostetaan palvelimen palauttama vastaus
    print("Palvelimen vastaus:", response.text)

    #Suljetaan HTTP-yhteys ja vapautetaan muistia
    response.close()

#Jos yhteyden muodostaminen epäonnistuu, tulostetaan virheilmoitus
except Exception as error:
    print("Backend-yhteys epäonnistui:", error)

#---------------------------
#MITTAUSDATAN LÄHETTÄMINEN
#---------------------------

#Funktio vastaanottaa anturin arvon, prosenttiarvon ja mittauslaskurin
def send_measurement(sensor_value, percentage, measurement_count):

    #Muodostetaan lähetettävä mittausdata
    data = {
        "sensor_value": sensor_value,
        "percentage": round(percentage, 1),
        "measurement_count": measurement_count
    }

    #Tarkistetaan, että Wi-Fi-yhteys on muodostettu
    if wifi.isconnected():

        try:
            #Lähetetään mittausdata backendille JSON-muodossa
            response = requests.post(BACKEND_URL, json=data, headers=HEADERS)

            #Tulostetaan palvelimen palauttama tilakoodi
            print("HTTP-tilakoodi:", response.status_code)

            #Tarkistetaan onnistuiko mittauksen tallennus
            if response.status_code == 201:
                print("Mittaus lähetetty backendille")
            else:
                print("Mittauksen lähetys epäonnistui")
                print("Palvelimen vastaus:", response.text)

            #Suljetaan HTTP-yhteys
            response.close()

        #Käsitellään mahdollinen tiedonsiirtovirhe
        except Exception as error:
            print("Lähetysvirhe:", error)

    else:
        print("Wi-Fi-yhteys puuttuu")

#---------------------------
#LEDIEN TOIMINNAN TESTAUS
#---------------------------

#Sytytetään vihreä LED kahdeksi sekunniksi
green_led.value(1)
utime.sleep(2)

#Sammutetaan vihreä LED
green_led.value(0)

#Sytytetään punainen LED kahdeksi sekunniksi
red_led.value(1)
utime.sleep(2)

#Sammutetaan punainen LED
red_led.value(0)

#Ohjelman käynnistyminen
print("Laukaisumittari käynnistyi")

#---------------------------
#PÄÄOHJELMA
#---------------------------

#while truella jatkuva silmukka jotta ESP32 suorittaa sitä niin kauan kuin ohjelma käynnissä
while True:
    #luetaan potentiometrin analoginen arvo
    #sensor.read() palauttaa arvon väliltä 0-4095
    sensor_value = sensor.read()

    #Muutetaan AD:n antama arvo prosenteiksi. Esim. 0 -> 0%, 2048 -> 50%, 4095 -> 100%
    percentage = (sensor_value / ADC_MAX) * 100

    #Tarkistetaan, ylittääkö anturin arvo tunnistusrajan
    #Samalla varmistetaan, ettei tapahtumaa ole jo laskettu
    if percentage >= TRIGGER_THRESHOLD and not trigger_active:

        #Kasvatetaan tapahtumalaskuria yhdellä
        measurement_count += 1

        #Merkitään tapahtuma tunnistetuksi
        trigger_active = True

        #Tulostetaan tapahtumien kokonaismäärä terminaaliin
        print(f"Tapahtuma tunnistettu: {measurement_count}")

    #Tarkistetaan, onko anturin arvo laskenut palautumisrajalle
    elif percentage <= RESET_THRESHOLD:

        #Mahdollistetaan seuraavan tapahtuman tunnistaminen
        trigger_active = False

#---------------------------
#LEDIEN OHJAUS
#---------------------------

    #Tarkistetaan, onko laukaisutapahtuma tunnistettu
    if trigger_active:

        #Sammutetaan vihreä LED
        green_led.value(0)

        #Sytytetään punainen LED
        red_led.value(1)

    #Jos laukaisutapahtuma ei ole aktiivinen
    else:

        #Sytytetään vihreä LED
        green_led.value(1)

        #Sammutetaan punainen LED
        red_led.value(0)

    #Siirretään LCD-näytön kursori ensimmäiselle riville
    lcd.move_to(0, 0)

    #Näytetään tapahtumien kokonaismäärä LCD-näytöllä
    lcd.putstr(f"Laskuri: {measurement_count:<7}")

    #Siirretään LCD-näytön kursori toiselle riville
    lcd.move_to(0, 1)


    #Muodostetaan LCD-näytölle tulostettava teksti
    level_text = f"Taso: {percentage:.1f} %"
    #Täydennetään teksti välilyönneillä 16 merkin pituiseksi
    lcd.putstr(level_text + " " * (16 - len(level_text)))

    #Mittaustuloksen tulostus. Pyöristetään yhden desimaalin tarkkuuteen
    print(f"Sensor: {sensor_value} | Level: {percentage:.1f} %")

    #Luetaan nykyinen aika millisekunteina
    current_time = utime.ticks_ms()

    #Tarkistetaan, onko aika kirjautua uudelleen
    if utime.ticks_diff(current_time, last_login) >= LOGIN_INTERVAL:
        login()
        last_login = utime.ticks_ms()

    #Tarkistetaan, onko edellisestä lähetyksestä kulunut 5 sekuntia
    if utime.ticks_diff(current_time, last_send) >= SEND_INTERVAL:

        #Kutsutaan mittausdatan lähetysfunktiota
        send_measurement(sensor_value, percentage, measurement_count)

        #Päivitetään viimeisimmän lähetyksen ajankohta
        last_send = utime.ticks_ms()

    #Odotetaan 0,1 sekuntia ennen seuraavaa mittausta
    utime.sleep_ms(100)