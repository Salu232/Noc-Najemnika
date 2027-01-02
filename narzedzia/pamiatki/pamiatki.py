# v722 (pomysł 17): pamiątki po bossach przy ognisku, złożone z naszych ikon: przyłbica Rycerza i wiązka ziół z kością po Wiedźmie. Uruchom w katalogu repozytorium.
import numpy as np
from PIL import Image, ImageEnhance
W = lambda n: Image.open(f'grafika/przedmioty/{n}.webp').convert('RGBA')
def przytnij(im): return im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
def barwa(im, nas, jas): a = im.getchannel('A'); r = ImageEnhance.Brightness(ImageEnhance.Color(im.convert('RGB')).enhance(nas)).enhance(jas); r.putalpha(a); return r
def obrot(im, k): return im.resize((im.width * 3, im.height * 3), Image.LANCZOS).rotate(k, Image.BICUBIC, expand=True)
def zapisz(im, w, n): im = przytnij(im); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(f'grafika/{n}.webp', quality=92, alpha_quality=100, method=6); print(n, im.size)
zapisz(barwa(obrot(przytnij(W('przylbica-rycerza')), 9), .8, .9), 72, 'pamiatka-przylbica')
p = Image.new('RGBA', (460, 460)); z = barwa(obrot(przytnij(W('ziele')), 47), .85, 1.35); k = barwa(obrot(przytnij(W('kosc')), -38), .75, .95)   # zioła leżą płasko, kość w poprzek
z = z.resize((390, round(z.height * 390 / z.width * .8))); k = k.resize((290, round(k.height * 290 / k.width * .8)))
p.alpha_composite(z, (25, 90)); p.alpha_composite(k, (95, 165)); zapisz(p, 120, 'pamiatka-wiedzma')
