# IoT Trigger Counter


---

## Projektin kuvaus

IoT-pohjainen laukaisumittari, joka tunnistaa
laukaisutapahtumia, tallentaa mittaustiedot pilvipalveluun
ja esittää ne verkkosivulla.

Äänianturia simuloidaan potentiometrillä Wokwi-ympäristössä.

## Demo

- [Wokwi-simulaatio](https://wokwi.com/projects/483313716093268993)
- [Reaaliaikainen mittausnäkymä](https://jerealhoranta.github.io/IoT-trigger-counter_Beta/frontend/)

## Järjestelmän ominaisuudet

- Analogisen anturisignaalin mittaaminen
- Laukaisutapahtumien tunnistaminen ja laskeminen
- Laukaisuraja 80 %
- Palautumisraja 40 %
- LCD-näyttö ja LED-merkkivalot
- Mittaustietojen lähettäminen 5 sekunnin välein
- Pilvipohjainen tietokanta
- Reaaliaikainen mittausnäkymä
- Mittaushistoria ja aikavälisuodatus

## Järjestelmäarkkitehtuuri

```mermaid
flowchart TD
    A[Anturi / Potentiometri] --> B[ESP32 / MicroPython]
    B --> C[LCD ja LEDit]
    B -->|HTTPS POST| D[Supabase REST API]
    D <--> E[(PostgreSQL)]
    F[Frontend / GitHub Pages] -->|HTTPS GET| D
    F --> G[Google Charts]
    G --> H[Käyttäjä]
```

## Käytetyt teknologiat

| Teknologia | Käyttötarkoitus |
|---|---|
| ESP32 | Mikrokontrolleri |
| MicroPython | Ohjelmointi |
| Wokwi | Laitteiston simulointi |
| Supabase | Backend-pilvipalvelu |
| PostgreSQL | Tietokanta |
| REST API | Tiedonsiirto |
| HTML | Verkkosivun rakenne |
| CSS | Verkkosivun ulkoasu |
| JavaScript | Verkkosivun toiminnallisuus |
| Google Charts | Visualisointi |
| Postman | REST API:n testaaminen |
| Git ja GitHub | Versionhallinta |
| GitHub Pages | Verkkosivun julkaiseminen |
| Visual Studio Code | Kehitysympäristö |

## Kuvakaappaukset

### Wokwi-simulaatio

![Wokwi-simulaatio](images/wokwi.png)

### Mittausnäkymä

![Mittausnäkymä](images/dashboard.png)

## Käyttöohjeet

1. Avaa Wokwi-simulaatio.
2. Käynnistä simulaatio.
3. Syötä erikseen toimitetut testitunnukset.
4. Avaa mittausnäkymä selaimessa.
5. Säädä potentiometri vähintään 80 prosenttiin.
6. Laske potentiometri enintään 40 prosenttiin.
7. Tarkastele mittaustuloksia verkkosivulla.

## Tietoturva

- Salattu HTTPS-tiedonsiirto
- Supabase-tunnistautuminen
- Row Level Security (RLS)
- Tallennusoikeus vain hyväksytyillä käyttäjillä
- Julkinen mittaustietojen lukeminen
- Salasanoja ei tallenneta julkiseen lähdekoodiin

---
