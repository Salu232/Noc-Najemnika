# v651: przewrót w górę z ostrych, rysowanych klatek (grafika/bohater-przewrot-gora.webp) zamiast rozmazanych klatek filmu.
# Między dużymi skokami obrotu są klatki pośrednie: ta sama klatka obrócona o kilkadziesiąt stopni i postawiona z powrotem na ziemi.
# python3 -I narzedzia/bohater/przewrot_gora_obrot.py <folder gry> → grafika/bohater-flow-gora.webp i miejsca klatek do gra/boh-flow.js
import sys, json, numpy as np
from PIL import Image
G = sys.argv[1]; A = Image.open(G + '/grafika/bohater-przewrot-gora.webp').convert('RGBA')
# (klatka, obrót w prawo w stopniach, wielkość)
PLAN = [(1, 0, 1), (2, 0, .98), (3, 8, .96), (3, 38, .92), (4, -34, .92), (4, 0, .92), (5, 0, .92), (5, 26, .92), (6, 6, .92), (7, 0, .92), (8, 0, .94), (8, 26, .94), (9, 0, .94), (10, 8, .96), (10, 0, 1), (12, 0, 1)]
def premul(im): a = np.asarray(im).astype(float); a[..., :3] *= a[..., 3:] / 255; return a
def obroc(im, st):
    if not st: return im
    a = premul(im); k = [np.asarray(Image.fromarray(a[..., i].astype('float32')).rotate(-st, Image.BICUBIC, expand=True)) for i in range(4)]
    al = np.clip(k[3], 0, 255); return Image.fromarray(np.dstack([np.clip(k[i] / np.maximum(al, 1) * 255, 0, 255) for i in range(3)] + [al]).astype('uint8'))
kl = []
for n, st, w in PLAN:
    im = A.crop((n * 320, 0, n * 320 + 320, 256)); a = np.asarray(im)[..., 3] > 40; ys, xs = np.where(a); im = im.crop((xs.min() - 2, ys.min() - 2, xs.max() + 3, ys.max() + 3))
    im = obroc(im, st); a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 40); im = im.crop((xs.min() - 1, ys.min() - 1, xs.max() + 2, ys.max() + 2)); m = np.asarray(im)[..., 3].astype(float)
    # oś: środek ciężkości, na stojąco bliżej stóp
    cx = (m.sum(0) * np.arange(im.width)).sum() / m.sum(); kl.append((im, cx / im.width, w))
x = 0; W = Image.new('RGBA', (sum(i.width + 2 for i, _, _ in kl), max(i.height for i, _, _ in kl) + 2)); o = {}
for j, (im, ax, w) in enumerate(kl): W.paste(im, (x, 0)); o['u%d' % j] = [x, 0, im.width, im.height, round(ax, 4), round(1 - 2 / im.height, 4), w]; x += im.width + 2
W.save(G + '/grafika/bohater-flow-gora.webp', quality=92, method=6, exact=False); print(W.size); print(json.dumps(o, separators=(',', ':')))
