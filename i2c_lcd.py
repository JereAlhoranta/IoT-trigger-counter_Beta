import utime
from lcd_api import LcdApi


class I2cLcd(LcdApi):

    #---------------------------
    #LCD-NÄYTÖN OHJAUSSIGNAALIT
    #---------------------------

    #Määrittää, lähetetäänkö näytölle komento vai merkki
    MASK_RS = 0x01

    #Ohjaussignaali, jolla näyttö vastaanottaa tiedon
    MASK_E = 0x04

    #LCD-näytön taustavalon ohjaus
    MASK_BACKLIGHT = 0x08

    #---------------------------
    #LCD-NÄYTÖN ALUSTAMINEN
    #---------------------------

    def __init__(self, i2c, address, num_lines, num_columns):

        #Tallennetaan I2C-väylä ja laitteen osoite
        self.i2c = i2c
        self.address = address

        #Odotetaan näytön käynnistymistä
        utime.sleep_ms(50)

        #Alustetaan näyttö 4-bittiseen tiedonsiirtotilaan
        self.write_nibble(0x30)
        utime.sleep_ms(5)

        self.write_nibble(0x30)
        utime.sleep_ms(1)

        self.write_nibble(0x30)
        self.write_nibble(0x20)

        #Määritetään näytön rivien ja sarakkeiden määrä
        super().__init__(num_lines, num_columns)

        #Asetetaan näyttö käyttämään kahta riviä
        self.hal_write_command(0x28)

        #Kytketään näyttö päälle
        self.hal_write_command(0x0C)

        #Määritetään kursorin etenemissuunta
        self.hal_write_command(0x06)

        #Tyhjennetään näyttö
        self.clear()

    #---------------------------
    #TIEDONSIIRTO
    #---------------------------

    #Lähetetään yksi tavu eli 8 bittiä I2C-väylän kautta
    def write_byte(self, data):
        self.i2c.writeto(self.address, bytes([data]))

    #Lähetetään neljä bittiä LCD-näytölle
    def write_nibble(self, data):

        #Pidetään näytön taustavalo päällä
        data = data | self.MASK_BACKLIGHT

        #Lähetetään tieto näytölle
        self.write_byte(data)

        #Aktivoidaan näytön ohjaussignaali
        self.write_byte(data | self.MASK_E)

        utime.sleep_us(1)

        #Poistetaan ohjaussignaali
        self.write_byte(data)

        utime.sleep_us(50)

    #---------------------------
    #KOMENTOJEN JA MERKKIEN LÄHETYS
    #---------------------------

    #Lähetetään LCD-näytölle ohjauskomento
    def hal_write_command(self, command):
        self.write_nibble(command & 0xF0)
        self.write_nibble((command << 4) & 0xF0)

    #Lähetetään LCD-näytölle tulostettava merkki
    def hal_write_data(self, data):
        self.write_nibble((data & 0xF0) | self.MASK_RS)
        self.write_nibble(((data << 4) & 0xF0) | self.MASK_RS)