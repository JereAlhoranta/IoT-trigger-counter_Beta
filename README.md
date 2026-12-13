IoT Trigger Counter
IoT-laukaisumittari

Projektin kuvaus

Projektin tavoitteena on toteuttaa IoT-pohjainen laukaisumittari, joka tunnistaa anturin signaalin perusteella laukaisutapahtumia, tallentaa mittaustiedot pilvipalveluun ja esittää ne verkkosivulla simulaatio ympäristössä.

Äänianturia simuloidaan potentiometrillä Wokwi-ympäristössä.
Demo

    Wokwi-simulaatio

    Reaaliaikainen mittausnäkymä

Järjestelmän ominaisuudet

    Analogisen anturisignaalin mittaaminen

    Laukaisutapahtumien tunnistaminen ja laskeminen

    Laukaisuraja 80 %

    Palautumisraja 40 %

    Mittaustietojen näyttäminen LCD-näytöllä

    LED-merkkivalot

    Mittaustietojen lähettäminen viiden sekunnin välein

    Mittaustietojen tallentaminen pilvipalveluun

    Reaaliaikainen mittausnäkymä

    Mittaushistorian kuvaajat ja aikavälisuodatus

Järjestelmäarkkitehtuuri

ESP32 / Wokwi → HTTPS REST API → Supabase → GitHub Pages → Käyttäjä

ESP32 lukee anturin arvon ja lähettää mittaustiedot Supabasen PostgreSQL-tietokantaan. Verkkosivu hakee mittaustiedot REST API:n kautta ja visualisoi ne Google Charts -kirjastolla.
Käytetyt teknologiat
Teknologia	Käyttötarkoitus
ESP32	Mikrokontrolleri
MicroPython	Mikrokontrollerin ohjelmointi
Wokwi	Laitteiston simulointi
Supabase	Backend-pilvipalvelu
PostgreSQL	Tietokanta
REST API	Tiedonsiirto
HTML	Verkkosivun rakenne
CSS	Verkkosivun ulkoasu
JavaScript	Verkkosivun toiminnallisuus
Google Charts	Mittaustietojen visualisointi
Postman	REST API:n testaaminen
Git ja GitHub	Versionhallinta
GitHub Pages	Verkkosivun julkaiseminen
Visual Studio Code	Kehitysympäristö
Käyttöohjeet

    Avaa Wokwi-simulaatio.

    Käynnistä simulaatio.

    Syötä erikseen toimitetut testikäyttäjän kirjautumistiedot.

    Avaa mittausnäkymä selaimessa.

    Säädä potentiometriä yli 80 prosentin laukaisurajan.

    Laske potentiometri alle 40 prosentin palautumisrajan ennen seuraavaa laukaisua.

    Tarkastele mittaustuloksia verkkosivulla.

Tietoturva

Tiedonsiirrossa käytetään HTTPS-protokollaa. Supabasen tunnistautuminen ja Row Level Security (RLS) rajoittavat mittaustietojen tallentamisen hyväksytyille käyttäjille.

Mittaustietojen lukeminen on julkista. Salasanoja ei tallenneta julkiseen lähdekoodiin.