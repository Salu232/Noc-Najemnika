# Gałęzie Sala (fg_branches.png) na cztery rogi: bez jasnych drobin i poświaty, w kolorze tuszu.
# python3 narzedzia/klimat/galezie.py <obraz.png> grafika/klimat [nazwa]   (nazwa: galezie = Polana, bagno = Bagno)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
im = Image.open(sys.argv[1]).convert('RGBA'); im = im.resize((im.width * 5 // 8, im.height * 5 // 8), Image.LANCZOS)
a = np.asarray(im).astype(float); H, W = a.shape[:2]; L = a[..., :3].mean(2); al = a[..., 3] / 255
ciemne = np.clip((112 - L) / 34, 0, 1)                      # jasne drobiny i obwódki odpadają
srodek = nd.binary_erosion(al > 0.9, iterations=2) & (nd.uniform_filter(ciemne, 9) > 0.6)   # jaśniejsza kora w środku konara zostaje
A = al * np.maximum(ciemne, srodek)
A = np.clip((A - 0.22) / 0.6, 0, 1)
dz, nd_ = nd.label(A < 0.5); pd_ = nd.sum(A < 0.5, dz, range(1, nd_ + 1)); dziurki = np.isin(dz, 1 + np.where(pd_ < 70)[0]) & (al > 0.6); A[dziurki] = 1   # jasne plamki na korze to nie dziury
etyk, n = nd.label(A > 0.15)
pole = nd.sum(A > 0.15, etyk, range(1, n + 1)); male = np.isin(etyk, 1 + np.where(pole < 60)[0]); A[male] = 0
v = np.clip(L, 0, 110) * 0.62
rgb = np.stack([v * 0.96, v * 0.98, v * 1.06], 2)
out = np.dstack([rgb, A * 255]).astype('uint8')
NAZWA = sys.argv[3] if len(sys.argv) > 3 else 'galezie'
rogi = {'lg': (0, 0, .24, .36), 'pg': (.655, 0, 1, .56), 'ld': (0, .58, .24, 1), 'pd': (.745, .58, 1, 1)}
for k, (x0, y0, x1, y1) in rogi.items():
    r = Image.fromarray(out[int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)])
    r.save(f'{sys.argv[2]}/{NAZWA}-{k}.webp', quality=88, method=6); print(k, r.size)
Image.fromarray(out).save('/tmp/pop/gal.png')
