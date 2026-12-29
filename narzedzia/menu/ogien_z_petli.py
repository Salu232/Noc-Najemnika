#!/usr/bin/env python3
"""v598: żywe ognisko w menu. Bierze z pętli menu (polana-menu-petla.mp4) sam wycinek ognia, zamyka go w pętlę bez skoku
(koniec przenika w początek) i zapisuje arkusz z miękką krawędzią: grafika/menu-ogien.webp. Klatka 0 wstępu to grafika/menu-polana.webp, a grafika/menu-mgla.webp mówi, gdzie wolno płynąć mgle.
Użycie: python3 ogien_z_petli.py <repo>"""
import subprocess, sys
import numpy as np
from PIL import Image
R = sys.argv[1]; X, Y, W, H = 540, 394, 208, 278; CO, ZLEW, KOL = 2, 8, 7
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{R}/grafika/filmy/polana-menu-petla.mp4', '-vf', f'crop={W}:{H}:{X}:{Y}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
k = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)[::CO]
n = len(k) - ZLEW; wy = k[:n].copy()
for i in range(ZLEW):                       # pierwsze klatki powstają z przenikania końca w początek
    a = (i + 0.5) / ZLEW; wy[i] = k[n + i] * (1 - a) + k[i] * a
f0 = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{R}/grafika/filmy/polana-wstep.mp4', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
kl0 = Image.frombytes('RGB', (1280, 720), f0); t0 = np.asarray(kl0).astype(np.float32)[Y:Y + H, X:X + W]
# v825 (Sal: „widać taki prostokąt wycięty”): arkusz ma sam płomień, a nie cały wycinek obrazu. Wycinek zasłaniał pulsujący blask i mgłę, więc stał nieruchomo.
from scipy import ndimage as nd
def plomien(f):                              # ciepłe i jasne piksele, największa plama
    w = (f[..., 0] - f[..., 2] > 70) & (f[..., 0] > 150); L, ile = nd.label(nd.binary_opening(w, iterations=1))
    return L == 1 + int(np.argmax(nd.sum(w, L, range(1, ile + 1)))) if ile else w & False
U = np.any([plomien(f) for f in [t0, *wy]], axis=0)
r = np.hypot(*np.mgrid[-12:13, -12:13]) <= 12   # otwarcie kołem zdejmuje jasne kamienie obok, zostaje płomień
U = nd.binary_opening(nd.binary_closing(U, iterations=6), structure=r)
m = nd.gaussian_filter(nd.binary_dilation(U, iterations=8).astype(np.float32), 4.5)
# w pustej kratce za ostatnią klatką: łatki z czystym tłem na iskry, które w klatce 0 filmu wiszą w powietrzu
czyste = np.median(k, axis=0); isk = (np.abs(t0 - czyste).max(2) > 26) & (m < 0.97); isk[int(H * 0.72):] = False
lat = np.clip(nd.gaussian_filter(nd.binary_dilation(isk, iterations=4).astype(np.float32), 1.6) * 1.15, 0, 1)
lat *= np.clip(np.minimum(np.minimum(np.arange(W), W - 1 - np.arange(W))[None, :], np.arange(H)[:, None]) / 5, 0, 1)
wiersze = -(-n // KOL); ark = Image.new('RGBA', (KOL * W, wiersze * H))
for i in range(n):
    ark.paste(Image.fromarray(np.dstack([wy[i], m * 255]).clip(0, 255).astype(np.uint8), 'RGBA'), ((i % KOL) * W, (i // KOL) * H))
assert n < wiersze * KOL
ark.paste(Image.fromarray(np.dstack([czyste, lat * 255]).clip(0, 255).astype(np.uint8), 'RGBA'), ((n % KOL) * W, (n // KOL) * H))
ark.save(f'{R}/grafika/menu-ogien.webp', quality=82, method=6, exact=True)
kl0.save(f'{R}/grafika/menu-polana.webp', quality=88, method=6)
# maska mgły: mgła płynie tylko tam, gdzie obraz jest już zamglony (jasny i niebieskawy), więc nie wchodzi na najemnika ani na pnie
from PIL import ImageFilter
a = np.asarray(kl0.filter(ImageFilter.GaussianBlur(3)).resize((320, 180), Image.LANCZOS)).astype(np.float32)
l = a.mean(2); nieb = a[..., 2] - a[..., 0]
mg = np.clip((l - 52) / 45, 0, 1) * np.clip((nieb - 4) / 14, 0, 1)
y = np.arange(180, dtype=np.float32)[:, None] / 180
mg *= np.clip((y - 0.36) / 0.14, 0, 1) * np.clip((0.86 - y) / 0.2, 0, 1)
mg = Image.fromarray((mg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))
Image.merge('RGBA', [Image.new('L', mg.size, 255)] * 3 + [mg]).save(f'{R}/grafika/menu-mgla.webp', quality=80, method=6)
print('klatek', n, 'arkusz', ark.size)
