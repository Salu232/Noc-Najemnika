# v781: tła okna „Stół przy ognisku” i „Osełka i kowadło” pasujące do mapy. Tło to zrzut obozu z gry (podw.cjs), stół i kowadło są wycięte z obecnych okien.
# python3 -I narzedzia/okna-map.py <zrzut.png> <stol|oselka> <x_ogniska_px> <y_ogniska_px> <szer. kadru px> <jasnosc> <grafika> <wyjscie.webp> [zar]
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
Z, CO, ox, oy, sz, ja, G, WY = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:7]), sys.argv[7], sys.argv[8]
ZAR = float(sys.argv[9]) if len(sys.argv) > 9 else 0.5   # ciepło od ognia: na Bagnie 0.5, na Kurhanie 0.1, bo tam gra już je rysuje
L, H = 505, 756; OK = Image.open(G + f'/ui/{"stol" if CO == "stol" else "oselka"}-okno.webp').convert('RGB')
z = Image.open(Z).convert('RGB'); k = L / sz; x0 = round(ox - 150 / k); y0 = round(oy - 480 / k)
t = z.crop((x0, y0, round(x0 + sz), round(y0 + H / k))).resize((L, H), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4, 45, 3))
a = np.asarray(t).astype(float); yy, xx = np.mgrid[0:H, 0:L]
a = 255 * np.clip(a / 255 * ja, 0, 1) ** 0.94
r = np.hypot((xx - 160) / 330, (yy - 470) / 330); a = (a - 10).clip(0) * (0.52 + 0.62 * np.exp(-r ** 2))[..., None] * (1 + ZAR * np.exp(-3 * r ** 2)[..., None] * np.array([1, 0.42, 0.05]))   # jasno przy ogniu, ciemniej dalej, jak na malowanych oknach
a *= (1 - 0.45 * np.clip((yy - 610) / 146, 0, 1))[..., None]
# maska przedmiotu: twardy zarys i miękki kawałek ziemi pod nim (współrzędne x2 w wycinku od y=300)
P = {'stol': [[(374,466),(398,444),(470,418),(470,398),(500,386),(530,388),(548,364),(572,370),(572,392),(600,378),(594,352),(622,338),(680,338),(704,352),(712,314),(745,316),(790,338),(800,296),(826,290),(828,310),(818,352),(858,384),(862,352),(872,350),(882,388),(972,412),(972,442),(912,496),(878,512),(886,560),(930,585),(985,604),(960,618),(880,620),(912,700),(905,725),(842,640),(800,660),(770,840),(740,820),(700,770),(660,700),(630,800),(600,800),(630,700),(560,690),(470,750),(425,772),(440,745),(505,690),(520,640),(478,652),(462,664),(462,690),(440,732),(372,690),(384,656),(398,650),(350,650),(302,664),(330,640),(410,600),(420,580),(358,586),(366,572),(430,566),(438,520),(380,488)]],
     'oselka': None}[CO]
m = Image.new('L', (1024, 912), 0); d = ImageDraw.Draw(m)
if CO == 'stol':
    for p in P: d.polygon(p, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(1.6)); ziem = Image.new('L', m.size, 0); ImageDraw.Draw(ziem).ellipse((400, 600, 960, 830), fill=235); ziem = ziem.filter(ImageFilter.GaussianBlur(42))
    M = np.zeros((H, 512)); M[300:] = np.maximum(np.asarray(m), np.asarray(ziem)).reshape(456, 2, 512, 2).mean((1, 3)) / 255; M = M[:, :L, None]
    # cień pod stołem na nowej ziemi
    c = Image.new('L', (L, H), 0); ImageDraw.Draw(c).ellipse((170, 590, 500, 720), fill=150); a *= 1 - np.asarray(c.filter(ImageFilter.GaussianBlur(22)))[..., None] / 255
    a = a * (1 - M) + np.asarray(OK)[:, :L].astype(float) * M
else:
    kow = Image.open(G + '/kowal-kowadlo.webp').convert('RGBA'); s = kow.resize((round(kow.width * 1.02), round(kow.height * 1.02)), Image.LANCZOS); b = np.asarray(s).astype(float); q = np.linspace(1, 0, s.width)[None, :, None]
    b[..., :3] = np.clip(b[..., :3] * (0.72 + q * np.array([0.62, 0.36, 0.16])), 0, 255); px, py = 184, 392
    c = Image.new('L', (L, H), 0); ImageDraw.Draw(c).ellipse((px + 12, py + 224, px + 322, py + 264), fill=200); a *= 1 - np.asarray(c.filter(ImageFilter.GaussianBlur(9)))[..., None] / 255
    f = Image.fromarray(a.clip(0, 255).astype('uint8')); s = Image.fromarray(b.astype('uint8')); f.paste(s, (px, py), s); a = np.asarray(f).astype(float)
W = OK.copy(); W.paste(Image.fromarray(np.clip(a, 0, 255).astype('uint8')), (0, 0)); ImageDraw.Draw(W).line((504, 0, 504, H), fill=(14, 9, 6), width=3)
W.save(WY, quality=88, method=6); print(WY, W.size)
