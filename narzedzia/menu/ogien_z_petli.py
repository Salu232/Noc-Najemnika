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
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def brzeg(d, m): return np.clip(d / m, 0, 1)
m = np.minimum(brzeg(xx, 34), brzeg(W - 1 - xx, 34)) * np.minimum(brzeg(yy, 26), brzeg(H - 1 - yy, 26))
m = m * m * (3 - 2 * m)
wiersze = -(-n // KOL); ark = Image.new('RGBA', (KOL * W, wiersze * H))
for i in range(n):
    ark.paste(Image.fromarray(np.dstack([wy[i], m * 255]).clip(0, 255).astype(np.uint8), 'RGBA'), ((i % KOL) * W, (i // KOL) * H))
ark.save(f'{R}/grafika/menu-ogien.webp', quality=82, method=6, exact=True)
f0 = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{R}/grafika/filmy/polana-wstep.mp4', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
kl0 = Image.frombytes('RGB', (1280, 720), f0); kl0.save(f'{R}/grafika/menu-polana.webp', quality=88, method=6)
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
