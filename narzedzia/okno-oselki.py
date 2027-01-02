# v651 (Sal: „to menu się takie biedne zrobiło”): okno „Osełka i kowadło” złożone z trzech gotowych grafik: tablica z okna Kowala, podwórko z wzorca chaty Sala (1:1) i kowadło z osełką z gry.
# python3 -I narzedzia/okno-oselki.py <polana_chata_wzor.png> <grafika>
import sys, numpy as np
from PIL import Image, ImageFilter
WZ, G = sys.argv[1:3]; L = 512
okno = Image.open(G + '/ui/kowal-okno.webp').convert('RGB'); wz = Image.open(WZ).convert('RGB'); kow = Image.open(G + '/kowal-kowadlo.webp').convert('RGBA')
lewa = np.asarray(wz.crop((628, 0, 628 + L, 756))).astype(float); y, x = np.mgrid[0:756, 0:L]
swiatlo = np.exp(-(((x - 168) / 250) ** 2 + ((y - 450) / 210) ** 2)); w = 0.62 + 0.55 * swiatlo; w *= 1 - 0.45 * np.clip((y - 600) / 156, 0, 1); w *= 1 - 0.35 * np.clip((60 - x) / 60, 0, 1)
W = okno.copy(); W.paste(Image.fromarray(np.clip(lewa * w[..., None], 0, 255).astype('uint8')), (0, 0))
# słup po prawej stronie widoku: nad zawiasem i pod młotami dorobiony z jego własnych desek
slup = okno.crop((505, 497, 566, 541)); lus = slup.transpose(Image.FLIP_TOP_BOTTOM)
for i, yy in enumerate(range(541, 756, 44)): W.paste(lus if i % 2 == 0 else slup, (505, yy))
gora = okno.crop((505, 345, 552, 372)); 
for i, yy in enumerate(range(129, -28, -27)): W.paste(gora if i % 2 else gora.transpose(Image.FLIP_TOP_BOTTOM), (505, yy))
# kowadło na pierwszym planie: ciepły brzeg od ognia, cień pod pniakiem
k = kow.resize((round(kow.width * 1.02), round(kow.height * 1.02)), Image.LANCZOS); a = np.asarray(k).astype(float); q = np.linspace(1, 0, k.width)[None, :, None]
a[..., :3] = np.clip(a[..., :3] * (0.72 + q * np.array([0.62, 0.36, 0.16])), 0, 255); k = Image.fromarray(a.astype('uint8')); px, py = 184, 392
c = Image.new('L', W.size, 0); cs = Image.new('L', (330, 60), 0); import PIL.ImageDraw as D; D.Draw(cs).ellipse((10, 10, 320, 50), fill=190); c.paste(cs, (px + 2, py + 214)); c = c.filter(ImageFilter.GaussianBlur(9)); W.paste(Image.new('RGB', W.size, (6, 5, 4)), (0, 0), c); W.paste(k, (px, py), k)
D.Draw(W).line((511, 0, 511, 756), fill=(14, 9, 6), width=3)
W.save(G + '/ui/oselka-okno.webp', quality=88, method=6); print(W.size)
