# v615: klatki startowe do Google Flow z mieczem w ręce (cięcia i ładowanie ciosu). Pozy z arkuszy Sala (blok w bok, w dół, w górę), zielone tło 1920 × 1080.
# python3 -I narzedzia/bohater/klatki_flow_miecz.py <folder z arkuszami bohater_blok_*.png> <folder wyniku>
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
WE, OUT = sys.argv[1:3]
ZIEL = (0, 177, 64)
def wytnij(plik, ramka):
    c = Image.open(f'{WE}/{plik}').convert('RGB').crop(ramka); a = np.asarray(c).astype(float); l = a.mean(2)
    tlo = np.median(np.concatenate([a[:12].reshape(-1, 3), a[:, :12].reshape(-1, 3)]), axis=0)
    gl = nd.gaussian_filter(l, 1.2); podobne = (np.abs(gl-tlo.mean()) < 34) & (a.max(2)-a.min(2) < 44)
    lab, n = nd.label(podobne); brzeg = set(lab[0])|set(lab[-1])|set(lab[:, 0])|set(lab[:, -1]); brzeg.discard(0)
    t = np.isin(lab, list(brzeg))
    # zamknięte okienka (między mieczem a ręką, między nogami): gładkie i w kolorze tła
    od = nd.generic_gradient_magnitude(l, nd.sobel); roz = nd.sum(np.ones_like(l), lab, range(1, n+1)); g = nd.mean(od, lab, range(1, n+1)); sr = nd.mean(l, lab, range(1, n+1))
    for i in range(n):
        if roz[i] > 500 and i+1 not in brzeg: print('  okienko', int(roz[i]), 'gradient', round(float(g[i]), 1), 'jasność', round(float(sr[i])), 'tło', round(float(tlo.mean())), nd.center_of_mass(lab == i+1))
        if roz[i] > 500 and g[i] < 26 and abs(sr[i]-tlo.mean()) < 16: t |= lab == i+1
    m = nd.binary_opening(~t, iterations=1); lab, n = nd.label(m); m = lab == 1+np.argmax(nd.sum(m, lab, range(1, n+1))); m = nd.binary_erosion(m, iterations=2)
    c.putalpha(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.9))); return c.crop(c.getbbox())
def zapisz(nazwa, c, h, cx, stopy):
    s = h/c.height; b = c.resize((round(c.width*s), h), Image.LANCZOS); t = Image.new('RGBA', (1920, 1080), ZIEL+(255,)); t.alpha_composite(b, (round(cx-b.width/2), stopy-h)); t.convert('RGB').save(f'{OUT}/{nazwa}.png'); print(nazwa, b.size)
bok = wytnij('bohater_blok_bok.png', (40, 300, 770, 1290)); dol = wytnij('bohater_blok_dol.png', (50, 150, 660, 1400)); gora = wytnij('bohater_blok_gora.png', (30, 120, 640, 1330))
for r in ('ciecia', 'ladowanie'):
    zapisz(f'{r}_bok_start', bok, 600, 880, 900); zapisz(f'{r}_dol_start', dol, 600, 960, 850); zapisz(f'{r}_gora_start', gora, 600, 960, 930)
