#!/usr/bin/env python3
"""v695 (nagranie Sala 24 XII): jasne odbicie nieba w kałuży przy arkadach Grobowca świeciło jak wklejona biała łata. Ściemnia je do barwy wody.
python3 narzedzia/plac/grobowiec-kaluza.py <stary wz-grobowiec.webp> <podgląd.jpg>"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
im = Image.open(sys.argv[1]); A = np.asarray(im.convert('RGBA')).astype(np.float32)
m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([(700, 632), (745, 628), (768, 642), (800, 652), (795, 672), (772, 690), (745, 722), (705, 724), (690, 690)], fill=255)
m = np.asarray(m.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
L = A[..., :3] @ np.array([.299, .587, .114], np.float32); prog = 62
cel = np.where(L > prog, prog + (L - prog) * 0.24, L); f = (cel / np.maximum(L, 1))[..., None]
B = A.copy(); B[..., :3] = A[..., :3] * (1 - m[..., None]) + A[..., :3] * f * np.array([0.94, 1.0, 0.99]) * m[..., None]
o = Image.fromarray(B.clip(0, 255).astype(np.uint8), 'RGBA'); o.save('grafika/kurhan/wz-grobowiec.webp', quality=92, method=6)
p = Image.new('RGB', (1200, 560)); k = (520, 600, 820, 740)
for i, q in enumerate((im, o)): p.paste(q.convert('RGB').crop(k).resize((600, 280)), (600 * i, 0))
p.save(sys.argv[2], quality=92)
