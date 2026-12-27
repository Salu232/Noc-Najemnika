# v790: tymczasowe ikony nowych rzeczy na sprzedaż (z grafik, które już są w grze). Docelowe zrobi Sal z Atim. python3 zastepcze_v790.py
import math, random, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageEnhance
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); P = 'grafika/przedmioty/'; random.seed(7)
def bez_bieli(a):
    n = np.array(a).astype(int); b = (n[..., :3].min(-1) > 205); b |= np.array(Image.fromarray((b * 255).astype('uint8')).filter(ImageFilter.MaxFilter(max(3, a.width // 128 * 2 + 1)))).astype(bool) & (n[..., :3].min(-1) > 110); n[..., 3] = np.where(b, 0, n[..., 3]); return Image.fromarray(n.astype('uint8'))
def barwa(a, m):
    n = np.array(a).astype(float); s = n[..., :3].mean(-1, keepdims=True); n[..., :3] = np.clip((n[..., :3] * .35 + s * .65) * np.array(m), 0, 255); return Image.fromarray(n.astype('uint8'))
def obrys(a, r=3):
    m = a.split()[3].point(lambda v: 255 if v > 90 else 0); g = m.filter(ImageFilter.MaxFilter(2 * r + 1)); o = Image.new('RGBA', a.size, (12, 9, 8, 0)); o.putalpha(g); o.alpha_composite(a); return o
def zapisz(a, n, marg=6):
    a = a.crop(a.getbbox()); k = (128 - 2 * marg) / max(a.size); a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS); o = Image.new('RGBA', (128, 128)); o.alpha_composite(a, ((128 - a.width) // 2, (128 - a.height) // 2)); o.save(P + n + '.webp', quality=92, method=6)
# sprzączka: z paska
pas = Image.open(P + 'pas.webp').convert('RGBA').resize((1024, 1024), Image.LANCZOS)
k = pas.crop((290, 560, 800, 1015)); m = Image.new('L', k.size, 0); ImageDraw.Draw(m).polygon([(0, 150), (300, 30), (360, 0), (420, 40), (505, 190), (505, 270), (420, 290), (330, 330), (300, 410), (120, 455), (0, 330)], fill=255)
k.putalpha(ImageChops.multiply(k.split()[3], m)); zapisz(obrys(barwa(bez_bieli(k), (1.25, .92, .68)), 4), 'sprzaczka')
# sakiewka topielca: mokra i zielona
s = Image.open(P + 'sakiewka.webp').convert('RGBA').resize((512, 512), Image.LANCZOS); s = barwa(s, (.62, .86, .72)); d = ImageDraw.Draw(s)
for x, y, r in [(150, 440, 9), (250, 470, 11), (345, 448, 8)]: d.ellipse((x - r, y - r, x + r, y + r * 1.6), fill=(120, 170, 160, 235), outline=(14, 22, 20, 255), width=3)
d.line([(120, 250), (100, 330), (118, 400)], fill=(52, 84, 48, 255), width=10); d.line([(118, 400), (100, 440)], fill=(66, 104, 56, 255), width=8); zapisz(s, 'sakiewka-topielca')
# płyta z grzbietu: trzy łuski Pełzacza
p = Image.open('grafika/pelzacz.webp').convert('RGBA').crop((66, 268, 166, 326)).resize((1000, 580), Image.LANCZOS); m = Image.new('L', p.size, 0)
ImageDraw.Draw(m).polygon([(90, 300), (150, 150), (330, 60), (560, 30), (760, 90), (900, 230), (860, 330), (700, 300), (620, 390), (430, 340), (330, 420), (200, 360)], fill=255); p.putalpha(ImageChops.multiply(p.split()[3], m)); p = ImageEnhance.Contrast(p.filter(ImageFilter.UnsharpMask(6, 120))).enhance(1.15); zapisz(obrys(p, 9).rotate(18, expand=True, resample=Image.BICUBIC), 'plyta')
# czarna sierść: kępa na strzępie skóry
W = 640; a = Image.new('RGBA', (W, W)); d = ImageDraw.Draw(a)
for w in range(3):
    for i in range(130):
        t = random.uniform(-1, 1); x0 = 320 + t * 120; y0 = 478 + abs(t) * -26 + random.uniform(-14, 14); dl = random.uniform(250, 400) * (1 - .32 * abs(t)); kat = -math.pi / 2 + t * .62 + random.uniform(-.09, .09) + .16
        j = random.choice([(18, 16, 18), (28, 25, 28), (44, 40, 44), (66, 60, 64)]) if w else (10, 9, 10); pk = []
        for q in range(15): u = q / 14; g = kat + u * u * (.55 + .3 * t); pk.append((x0 + math.cos(g) * dl * u, y0 + math.sin(g) * dl * u))
        for q in range(14): d.line([pk[q], pk[q + 1]], fill=j + (255,), width=max(1, round((11 if not w else 5) * (1 - q / 14))))
sk = Image.new('RGBA', (W, W)); e = ImageDraw.Draw(sk); e.polygon([(206, 440), (250, 420), (330, 414), (410, 418), (440, 436), (452, 470), (418, 486), (432, 520), (380, 512), (344, 548), (300, 516), (262, 536), (246, 498), (204, 492)], fill=(66, 34, 28, 255))
for i in range(60): x = random.uniform(220, 430); e.line([(x, random.uniform(430, 480)), (x + random.uniform(-16, 16), random.uniform(480, 520))], fill=random.choice([(84, 44, 34, 255), (48, 24, 21, 255), (100, 58, 44, 255)]), width=4)
sk.alpha_composite(a); a = sk; zapisz(obrys(a, 4), 'siersc')
# pas: białe dziury w starej ikonie
b = Image.open(P + 'pas.webp').convert('RGBA'); bez_bieli(b).save(P + 'pas.webp', quality=92, method=6)
