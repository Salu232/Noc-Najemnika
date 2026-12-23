# v668: rozdarta ziemia portalu w dwóch warstwach, żeby gra mogła ją naprawdę rozsunąć (gra/rozdarcie.js).
#   python3 narzedzia/portal-rozdarcie.py   czyta grafika/portal-rozpadlina[-ziel].webp, pisze portal-otchlan[-ziel].webp (ściany i czerń) oraz portal-brzegi.webp (skiby, kamienie, trawa bez różowej obwódki)
import numpy as np
from PIL import Image, ImageFilter
G = [(8,362),(45,343),(80,328),(118,303),(160,290),(190,273),(222,262),(227,241),(250,228),(285,205),(345,200),(388,182),(393,160),(400,145),(440,135),(475,138),(510,138),(548,122),(554,92),(600,83),(640,90),(680,88),(718,72),(723,60),(760,60),(800,55),(816,46),(850,38),(862,32),(900,25),(945,6)]
D = [(8,362),(60,346),(105,333),(130,332),(160,325),(200,316),(238,316),(262,300),(285,290),(310,285),(335,292),(395,291),(405,303),(445,286),(456,268),(480,257),(530,252),(555,258),(600,255),(625,240),(644,228),(650,168),(690,160),(735,150),(741,108),(800,92),(835,76),(840,62),(870,48),(905,28),(945,6)]
X = np.arange(960); g = np.interp(X, *zip(*G)); d = np.interp(X, *zip(*D)); yy = np.mgrid[0:418, 0:960][0]
srodek = (yy > g) & (yy < d) & (X >= 8) & (X <= 945)
def odl(m, r):                                   # przybliżona odległość od maski (0..r)
    o = np.full(m.shape, float(r)); a = Image.fromarray((m*255).astype('uint8'))
    for k in range(r): o[np.asarray(a) > 0] = np.minimum(o[np.asarray(a) > 0], k); a = a.filter(ImageFilter.MaxFilter(3))
    return o
for od in ('', '-ziel'):
    A = np.asarray(Image.open(f'grafika/portal-rozpadlina{od}.webp').convert('RGBA')).astype(float); rgb, al = A[..., :3], A[..., 3]
    lum = rgb @ [.3, .59, .11]; r, gz, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    poza = ~srodek; blisko = srodek & (odl(poza, 24) < 24)
    zadz = blisko & (lum > 58) & (gz >= b*1.12) & (yy > d-24)            # kępy trawy zwisające z dolnego brzegu należą do brzegu
    dol = rgb.copy(); ciem = np.asarray(Image.fromarray(np.where(zadz[..., None] | poza[..., None], 6, rgb).astype('uint8')).filter(ImageFilter.GaussianBlur(5))).astype(float)
    dol[zadz] = ciem[zadz]; dol[poza] = np.where(al[..., None] > 200, rgb*.35, np.array([15, 11, 8.]))[poza]                    # pod brzegiem ciemna ziemia, gdyby coś prześwitywało
    do = odl(srodek, 14); Image.fromarray(np.dstack([dol, np.where(do < 12, 255, 0)]).astype('uint8'), 'RGBA').save(f'grafika/portal-otchlan{od}.webp', quality=88, method=6)
    if od: continue
    roz = (np.minimum(r, b)-gz)                                         # różowofioletowa obwódka po wycięciu z tła
    brz = al.copy(); obw = odl(al < 40, 26) < 26
    brz[obw & (roz > -2) & (lum > 62)] = 0; brz[obw & (al < 235) & (lum > 62)] *= .25
    do2 = odl(srodek, 96); linia = lum < 46
    zan = np.clip((78-do2)/34, 0, 1); brz *= np.where(linia, np.clip((94-do2)/12+.35, 0, 1), zan)
    brz[srodek & ~zadz] = 0; m = Image.fromarray(brz.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)); brz = np.asarray(m).astype(float); brz[srodek & ~zadz & (do < 1)] *= 1
    cien = np.asarray(Image.fromarray((np.clip((58-do2)/58, 0, 1)*255*(~srodek)).astype('uint8')).filter(ImageFilter.GaussianBlur(9))).astype(float)*.42*np.clip(np.minimum(np.minimum(X, 959-X), 999)/70, 0, 1)*np.clip(np.minimum(yy, 417-yy)/26, 0, 1)   # miękki cień pod skibami
    a1, a2 = brz/255, cien/255*(1-brz/255); al2 = a1+a2; kol = np.where(al2[..., None] > 0, rgb*(a1/np.maximum(al2, 1e-4))[..., None]+np.array([10, 8, 6.])*(a2/np.maximum(al2, 1e-4))[..., None], 0)
    Image.fromarray(np.dstack([kol, al2*255]).clip(0, 255).astype('uint8'), 'RGBA').save('grafika/portal-brzegi.webp', quality=90, method=6)
def wyg(v, s=26): k = np.exp(-.5*(np.arange(-80, 81)/s)**2); k /= k.sum(); return np.convolve(np.pad(v, 80, 'edge'), k, 'valid')
kol = [0, 8]+list(range(30, 940, 26))+[945, 960]; c = g+(d-g)*.55
print('export const KOL = '+str(kol).replace(' ', '')+';'); f = lambda v: '['+','.join(str(int(round(v[min(959, k)]))) for k in kol)+']'
print('export const GORA = '+f(g)+', DOL = '+f(d)+';'); print('export const SCHODZI = '+f(wyg((c-g)*1.12))+', PODNOSI = '+f(wyg((d-c)*1.12))+';')
