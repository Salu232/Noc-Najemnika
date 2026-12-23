# v659 (Sal: „te teleporty teraz biednie wyglądają”): portale z grafik Sala z Gemini (zielone tło). Wycięcie z zieleni, trzy warstwy szczeliny (całość, żar na brzegu, wnętrze do ruchu)
# i ta sama grafika w zgniłej zieleni na Bagno.   python3 -I narzedzia/portal.py <ziemia.jpeg> <szczelina.jpeg> <grafika>
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
ZI, SZ, G = sys.argv[1:4]
def wytnij(p, prog=0.04):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = np.clip(g - np.maximum(r, b), 0, 255) / 250; al = np.clip((1 - k - prog) / (0.90 - prog), 0, 1)          # ile zieleni tła prześwituje
    f = a.copy(); d = np.maximum(al, 0.04); f[..., 1] = (g - (1 - al) * 253) / d; f[..., 0] = r / d; f[..., 2] = b / d
    f = np.clip(f, 0, 255); f[..., 1] = np.minimum(f[..., 1], np.maximum(f[..., 0], f[..., 2]) * 1.06 + 2)       # resztki zieleni na krawędziach
    lab, n = nd.label(al > 0.12); s = nd.sum(al > 0.12, lab, range(1, n + 1)); male = np.isin(lab, 1 + np.where(s < 60)[0]); al = np.where(male, 0, al); al[al < 0.03] = 0
    return np.dstack([f, al * 255]).astype(np.uint8)
def rama(a, m=6):
    y, x = np.where(a[..., 3] > 8); return a[max(0, y.min() - m):y.max() + m, max(0, x.min() - m):x.max() + m]
def zielen(a):   # fiolet na zgniłą zieleń, reszta barw prawie bez zmian
    f = a.astype(np.float32); r, g, b = f[..., 0], f[..., 1], f[..., 2]; w = np.clip((np.minimum(r, b) - g) / 26, 0, 1); L = np.maximum(r, b)
    f[..., 0] = r * (1 - w) + w * L * np.where(L > 215, 0.80, 0.42); f[..., 1] = g * (1 - w) + w * L * 0.98; f[..., 2] = b * (1 - w) + w * L * np.where(L > 215, 0.72, 0.40)
    return np.clip(f, 0, 255).astype(np.uint8)
def zapisz(a, n, q=88):
    Image.fromarray(a, 'RGBA').save(f'{G}/{n}.webp', quality=q, method=6, alpha_quality=92); print(n, a.shape[1], a.shape[0])
# ziemia: szerokość 960
z = Image.fromarray(rama(wytnij(ZI)), 'RGBA'); z = z.resize((960, round(z.height * 960 / z.width)), Image.LANCZOS); za = np.asarray(z)
# szczelina: trochę bardziej pionowo, wysokość 760
s = Image.fromarray(wytnij(SZ), 'RGBA'); s = s.rotate(9, Image.BICUBIC, expand=True); s = Image.fromarray(rama(np.asarray(s)), 'RGBA'); s = s.resize((round(s.width * 760 / s.height), 760), Image.LANCZOS); sa = np.asarray(s)
f = sa.astype(np.float32); r, g, b, al = f[..., 0], f[..., 1], f[..., 2], f[..., 3] / 255
fiol = np.clip((np.minimum(r, b) - g) / 60, 0, 1) * np.clip((np.maximum(r, b) - 120) / 90, 0, 1); bial = np.clip((np.minimum(np.minimum(r, g), b) - 175) / 50, 0, 1) * nd.maximum_filter(fiol, 9); zar = np.clip(np.maximum(fiol, bial), 0, 1) * al
zar = np.maximum(zar, nd.gaussian_filter(zar, 5) * 1.1).clip(0, 1); zr = np.dstack([np.clip(r + 25, 0, 255) * 0 + 190, g * 0 + 120, b * 0 + 255, zar * 255]).astype(np.uint8)
# wnętrze: w każdym rzędzie od lewej do prawej linii żaru (wygładzone po rzędach)
moc = nd.binary_opening(zar > 0.55, iterations=1); H, Wd = moc.shape; lw, pr = np.full(H, np.nan), np.full(H, np.nan)
for i in range(H):
    q = np.where(moc[i])[0]
    if len(q) > 1 and q.max() - q.min() > 14: lw[i], pr[i] = q.min(), q.max()
ii = np.arange(H); ok = ~np.isnan(lw); lw = nd.median_filter(np.interp(ii, ii[ok], lw[ok]), 25); pr = nd.median_filter(np.interp(ii, ii[ok], pr[ok]), 25); xs = np.arange(Wd)[None, :]
wn = (xs > lw[:, None]) & (xs < pr[:, None]) & (ii[:, None] > ii[ok].min()) & (ii[:, None] < ii[ok].max())
wn = nd.binary_erosion(wn, iterations=9); mk = np.clip(nd.distance_transform_edt(wn) / 16, 0, 1); wnA = np.dstack([sa[..., :3], (mk * sa[..., 3])]).astype(np.uint8); yy, xx = np.where(wn); print('srodek wnetrza', xx.mean() / sa.shape[1], yy.mean() / sa.shape[0]); dol = np.where(al[-14:-6].max(0) > 0.1)[0]; print('dol', dol.mean() / sa.shape[1])
for suf, k in (('', lambda q: q), ('-ziel', zielen)):
    zapisz(k(za), 'portal-rozpadlina' + suf); zapisz(k(sa), 'portal-rana' + suf); zapisz(k(wnA), 'portal-rana-glab' + suf); zapisz(k(zr), 'portal-rana-zar' + suf, 80)
