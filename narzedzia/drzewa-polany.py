# Dokleja trzy drzewa polany z Gemini (Patryk, 30 XI: dąb, świerk, brzoza; grafika/zrodla/drzewo_*.png, tło już przezroczyste)
# na dół grafika/rekwizyty.webp i wypisuje wpisy do gra/rekwizyty.js (DRZEWA_POLANY). Uruchamiać raz, na arkuszu bez tych drzew.
from PIL import Image
import json
H = 440                                                  # wysokość wycinka w arkuszu
DRZEWA = {'dab': (525, 905), 'swierk_c': (500, 905), 'brzoza': (505, 915)}   # podstawa pnia w pikselach obrazu 1024×1024
PLIK = {'dab': 'drzewo_dab', 'swierk_c': 'drzewo_swierk', 'brzoza': 'drzewo_brzoza'}
ark = Image.open('grafika/rekwizyty.webp').convert('RGBA')
wyc = {}
for n, (bx, by) in DRZEWA.items():
    im = Image.open(f'grafika/zrodla/{PLIK[n]}.png').convert('RGBA')
    x0, y0, x1, y1 = im.getchannel('A').getbbox()
    im = im.crop((x0, y0, x1, y1)); k = H / im.height
    im = im.resize((round(im.width * k), H), Image.LANCZOS)
    wyc[n] = (im, (bx - x0) / (x1 - x0), (by - y0) / (y1 - y0))
y = ark.height + 4
nowy = Image.new('RGBA', (ark.width, y + H), (0, 0, 0, 0)); nowy.paste(ark, (0, 0))
x = 0; wpisy = {}
for n, (im, ax, ay) in wyc.items():
    nowy.paste(im, (x, y)); wpisy[n] = {'x': x, 'y': y, 'w': im.width, 'h': im.height, 'ax': round(ax, 3), 'ay': round(ay, 3)}; x += im.width + 4
nowy.save('grafika/rekwizyty.webp', quality=90, method=6)
print(json.dumps(wpisy))
