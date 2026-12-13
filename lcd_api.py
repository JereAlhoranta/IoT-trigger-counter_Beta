import utime

class LcdApi:
    #LCD-näytön rivien ja sarakkeiden määritys
    def __init__(self, num_lines, num_columns):
        self.num_lines = num_lines
        self.num_columns = num_columns

    #Tyhjennetään näyttö ja palautetaan kursori alkuun
    def clear(self):
        self.hal_write_command(0x01)
        utime.sleep_ms(2)

    #Siirretään kursori haluttuun kohtaan näytöllä
    def move_to(self, column, row):
        address = column + (0x40 * row)
        self.hal_write_command(0x80 | address)

    #Kirjoitetaan teksti näytölle merkki kerrallaan
    def putstr(self, text):
        for char in text:
            self.hal_write_data(ord(char))    