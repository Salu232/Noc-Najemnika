#!/usr/bin/env python3
"""v695: pęknięcia i ślad dłoni na kamieniu ze znakiem (dawniej łamane kreski i kółka z kodu, wyglądały jak z pikseli).
python3 narzedzia/plac/kamien-rysy.py <plik podglądu>  →  grafika/kurhan/kamien-rysy.webp i kamien-dlon.webp
Oba obrazy mają 2 px na 1 jednostkę mapy; (0,0) kamienia (KAMIEN_RYT) leży w punkcie ŚR."""
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H, SR = 340, 520, (170, 440)          # px obrazu (2 px = 1 jednostka)
N = 4                                     # nadpróbkowanie
random.seed(695); np.random.seed(695)

def lamana(p, kat, dl, szer, gl=0, krok=5.0):
    """rysa: krótkie załamane odcinki, zwęża się do zera, z odnogami"""
    x, y = p; pkt = [(x, y, szer)]; n = max(3, int(dl / krok)); k = kat; dryf = 0
    for i in range(n):
        dryf = dryf * 0.6 + random.gauss(0, 0.20); a = k + dryf + random.choice([-1, 1]) * random.uniform(0.05, 0.42)
        s = krok * random.uniform(0.6, 1.5); x += math.cos(a) * s; y += math.sin(a) * s
        t = (i + 1) / n; pkt.append((x, y, szer * (1 - t) ** 0.7 * random.uniform(0.6, 1.25)))
    L = [pkt]
    if gl < 2:
        for i in range(2, len(pkt) - 2):
            if random.random() < (0.13 if gl == 0 else 0.10):
                q = pkt[i]; L += lamana(q[:2], k + random.choice([-1, 1]) * random.uniform(0.5, 1.05), dl * (1 - i / n) * random.uniform(0.25, 0.55), q[2] * 0.6, gl + 1, krok * 0.8)
    return L

def maska(L, dx=0, dy=0, rozsz=0.0):
    im = Image.new('L', (W * N, H * N), 0); d = ImageDraw.Draw(im)
    for pkt in L:
        for (x0, y0, w0), (x1, y1, w1) in zip(pkt, pkt[1:]):
            a = math.atan2(y1 - y0, x1 - x0) + math.pi / 2; r0, r1 = (w0 + rozsz) / 2, (w1 + rozsz) / 2; c, s = math.cos(a), math.sin(a)
            q = [(x0 + c * r0, y0 + s * r0), (x1 + c * r1, y1 + s * r1), (x1 - c * r1, y1 - s * r1), (x0 - c * r0, y0 - s * r0)]
            d.polygon([((x + dx) * N, (y + dy) * N) for x, y in q], fill=255)
            r = r0 * 0.9; d.ellipse([(x0 + dx - r) * N, (y0 + dy - r) * N, (x0 + dx + r) * N, (y0 + dy + r) * N], fill=255)
    return np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255

def szum(sk):
    a = np.random.rand(max(2, H // sk + 2), max(2, W // sk + 2)).astype(np.float32)
    return np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255
def rozmyj(m, r): return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
def naloz(rgb, a, kolor, m):
    m = np.clip(m, 0, 1); an = m + a * (1 - m); k = np.array(kolor, np.float32)
    rgb[:] = np.where(an[..., None] > 1e-4, (k * m[..., None] + rgb * (a * (1 - m))[..., None]) / np.maximum(an, 1e-4)[..., None], rgb); a[:] = an

P = lambda x, y: (SR[0] + 2 * x, SR[1] + 2 * y)      # jednostki mapy → px
z = P(-10, -72)                                      # pęka od miejsca, gdzie leżała dłoń, w górę przez znak i na boki
L = []
for kat, dl, sz in [(-1.30, 330, 9.0), (-0.35, 128, 5.6), (1.45, 170, 8.0), (-2.65, 130, 4.8)]: L += lamana(z, kat, dl, sz)

rgb = np.zeros((H, W, 3), np.float32); a = np.zeros((H, W), np.float32)
rdz = maska(L)
naloz(rgb, a, (8, 6, 12), rozmyj(rdz, 5) * 0.55)                                    # przyciemnienie przy rysie
naloz(rgb, a, (176, 168, 172), np.clip(maska(L, 1.7, 1.9, 0.8) - rdz, 0, 1) * 0.42 * (0.4 + 0.9 * szum(9)))   # jasna krawędź odłupania od dołu
naloz(rgb, a, (7, 5, 10), rdz * 0.97)
naloz(rgb, a, (104, 62, 156), rozmyj(maska([[(x, y, w * 0.32) for x, y, w in q] for q in L if len(q) > 6]), 0.7) * 0.6 * np.clip((szum(26) - 0.40) * 5, 0, 1))   # resztka fioletu w głębi, miejscami
rysy = Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA')

# ślad dłoni: popiół odbity na kamieniu, wielkości dłoni bohatera
D = Image.new('L', (W * N, H * N), 0); d = ImageDraw.Draw(D); cx, cy = P(-26, -44); obrot = -0.12; SK = 1.75
def pl(px, py, rx, ry, kat=0):
    q = [(px + rx * math.cos(t) * math.cos(kat) - ry * math.sin(t) * math.sin(kat), py + rx * math.cos(t) * math.sin(kat) + ry * math.sin(t) * math.cos(kat)) for t in np.linspace(0, 2 * math.pi, 40)]
    c, s = math.cos(obrot) * SK, math.sin(obrot) * SK; d.polygon([((cx + x * c - y * s) * N, (cy + x * s + y * c) * N) for x, y in q], fill=255)
pl(0, 1.5, 7.4, 8.4); pl(-2.6, 4.2, 5.2, 6)                                          # śródręcze, poduszka kciuka
for bx, by, dlg, k in [(-5.8, -7.5, 9.5, -0.20), (-1.9, -9.4, 11.6, -0.05), (2.2, -9, 10.8, 0.08), (6, -6.6, 8, 0.26)]:
    for f, r in [(0.30, 2.0), (0.80, 1.85), (1.28, 1.75)]:                            # paliczki z przerwami na zgięciach
        pl(bx + math.sin(k) * dlg * f * 0.72, by - math.cos(k) * dlg * f * 0.72, r, dlg * 0.19, k)
pl(-10.6, 0.2, 2.1, 3.7, -0.85); pl(-14, -3.3, 1.9, 3.1, -0.7)                       # kciuk
m = np.asarray(D.resize((W, H), Image.LANCZOS), np.float32) / 255
zi = np.clip((szum(3) * 0.55 + szum(7) * 0.6 - 0.30) * 1.9, 0, 1)
m2 = np.clip(rozmyj(m, 0.9) * zi, 0, 1) * 0.92 + rozmyj(m, 6) * 0.2
rgb = np.zeros((H, W, 3), np.float32); a = np.zeros((H, W), np.float32); naloz(rgb, a, (206, 196, 178), m2)
dlon = Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
rysy.save('grafika/kurhan/kamien-rysy.webp', quality=92, method=6); dlon.save('grafika/kurhan/kamien-dlon.webp', quality=92, method=6)

if len(sys.argv) > 1:
    K = Image.open('grafika/kurhan/wz-kopiec.webp').convert('RGB'); kx, ky = 1.02679, 1.11607; ix, iy = (6350 - 5050) / kx, (1520 - 560) / ky
    w = K.crop((int(ix - 85 / kx), int(iy - 220 / ky), int(ix + 85 / kx), int(iy + 40 / ky))).resize((W, H), Image.LANCZOS).convert('RGBA')
    p = Image.new('RGB', (W * 3, H)); p.paste(w.convert('RGB'), (0, 0)); q = Image.alpha_composite(w, rysy); p.paste(q.convert('RGB'), (W, 0)); p.paste(Image.alpha_composite(q, dlon).convert('RGB'), (2 * W, 0)); p.save(sys.argv[1], quality=92)
