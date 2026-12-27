# v791: tymczasowe grafiki pochodni, soli i podszewki (z grafik, które już są w grze). Docelowe zrobi Sal z Atim.
import os, random, sys
from PIL import Image, ImageDraw, ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); sys.path.insert(0, 'narzedzia/ikony'); random.seed(3); P = 'grafika/przedmioty/'
import numpy as np
def barwa(a, m, ile=.65):
    n = np.array(a).astype(float); s = n[..., :3].mean(-1, keepdims=True); n[..., :3] = np.clip((n[..., :3] * (1 - ile) + s * ile) * np.array(m), 0, 255); return Image.fromarray(n.astype('uint8'))
def zapisz(a, n, marg=6):
    a = a.crop(a.getbbox()); k = (128 - 2 * marg) / max(a.size); a = a.resize((round(a.width * k), round(a.height * k)), Image.LANCZOS); o = Image.new('RGBA', (128, 128)); o.alpha_composite(a, ((128 - a.width) // 2, (128 - a.height) // 2)); o.save(P + n + '.webp', quality=92, method=6)
A = Image.open(ATLAS := next(p for p in ['grafika/rekwizyty.webp', 'grafika/rekwizyty.png'] if os.path.exists(p))).convert('RGBA'); t = A.crop((117, 1264, 185, 1487)); t.paste((0, 0, 0, 0), (40, 113, 68, 223))   # bez uchwytu na ścianę
zapisz(t.resize((272, 892), Image.LANCZOS).rotate(-38, expand=True, resample=Image.BICUBIC), 'pochodnia', 3)
z = t.crop((0, int(223 * .34), 68, 223)); z.save('grafika/pochodnia-ziemia.webp', quality=92, method=6)
s = barwa(Image.open(P + 'sakiewka.webp').convert('RGBA').resize((512, 512), Image.LANCZOS), (1.5, 1.38, 1.2)); d = ImageDraw.Draw(s)
d.ellipse((150, 52, 372, 150), fill=(150, 146, 138, 255), outline=(20, 16, 14, 255), width=7); d.ellipse((168, 34, 354, 138), fill=(222, 220, 212, 255))
for i in range(420):
    x, y = random.gauss(262, 48), random.gauss(84, 22); d.ellipse((x - 3, y - 3, x + 3, y + 3), fill=random.choice([(255, 255, 250, 255), (196, 194, 188, 255), (238, 236, 228, 255)]))
for i in range(90):
    x, y = random.gauss(380, 42), random.gauss(470, 12); d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=random.choice([(250, 250, 244, 255), (190, 188, 182, 255)]))
zapisz(s, 'sol')
zapisz(barwa(Image.open(P + 'kolczuga-z-karawany.webp').convert('RGBA').resize((512, 512), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2)), (1.15, .86, .62), .8), 'podszewka')
