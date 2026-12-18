#!/usr/bin/env python3
# v312: pakuje paski efektów z grafika/vfx/zrodla/*.webp w kilka dużych arkuszy grafika/vfx/pakiet-N.webp
# i pisze gra/pakiety-vfx.js (gdzie leży każdy pasek). Opublikowana gra może mieć najwyżej 512 plików,
# więc zamiast jednego pliku na każdy gif jest kilka arkuszy. Nowy gif: wrzuć pasek do zrodla/ i uruchom to jeszcze raz.
# Liczba klatek jak w rysowanie.js: nazwa kończy się na -animN (N klatek), -anim (8), albo obraz 8 razy szerszy niż wysoki (8), inaczej 1.
import json, os, re, sys
from PIL import Image

KORZEN = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZR = os.path.join(KORZEN, 'grafika', 'vfx', 'zrodla')
W, H = 4096, 4096
ODST = 4   # przerwa między paskami, żeby wygładzanie nie brało pikseli sąsiada

def klatki(n, w, h):
    m = re.search(r'-anim(\d*)$', n)
    return int(m.group(1) or 8) if m else (8 if w == h * 8 else 1)

paski = []
for f in sorted(os.listdir(ZR)):
    if not f.endswith('.webp'): continue
    n = f[:-5]; im = Image.open(os.path.join(ZR, f)).convert('RGBA')
    if im.width > W: sys.exit(f'{n}: za szeroki ({im.width} > {W})')
    paski.append((n, im))
paski.sort(key=lambda p: (-p[1].height, -p[1].width, p[0]))

# półki: pasek za paskiem w rzędzie, póki mieści się w szerokości; rząd ma wysokość najwyższego paska
pakiety, akt = [], None
def nowy():
    global akt
    akt = {'paski': [], 'polka': None}; pakiety.append(akt)
nowy()
for n, im in paski:
    p = akt['polka']
    if p is None or p['x'] + im.width > W:
        y = 0 if p is None else p['y'] + p['h'] + ODST
        if y + im.height > H: nowy(); y = 0
        p = akt['polka'] = {'x': 0, 'y': y, 'h': im.height}
    akt['paski'].append((n, im, p['x'], p['y']))
    p['x'] += im.width + ODST; p['h'] = max(p['h'], im.height)

mapa = {}
for i, pk in enumerate(pakiety, 1):
    wys = max(y + im.height for _, im, _, y in pk['paski'])
    szer = max(x + im.width for _, im, x, _ in pk['paski'])
    arkusz = Image.new('RGBA', (szer, wys), (0, 0, 0, 0))
    for n, im, x, y in pk['paski']:
        arkusz.paste(im, (x, y))
        mapa[n] = [f'pakiet-{i}', x, y, im.width, im.height, klatki(n, im.width, im.height)]
    arkusz.save(os.path.join(KORZEN, 'grafika', 'vfx', f'pakiet-{i}.webp'), quality=90, method=6)
    print(f'pakiet-{i}: {szer}x{wys}, {len(pk["paski"])} pasków')

with open(os.path.join(KORZEN, 'gra', 'pakiety-vfx.js'), 'w') as f:
    f.write('// Plik zrobiony przez narzedzia/pakuj-vfx.py. Nie poprawiaj ręcznie, tylko uruchom narzędzie jeszcze raz.\n')
    f.write('// nazwa paska: [arkusz, x, y, szerokość, wysokość, klatki]\n')
    f.write(f'export const ARKUSZE_VFX = {len(pakiety)};\n')
    f.write('export const PASKI_VFX = ' + json.dumps(mapa, ensure_ascii=False) + ';\n')
