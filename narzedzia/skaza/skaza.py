# v617: strużki i cień Skazy (skaza_struzki_vfx.jpg, skaza_cien_spod_stop.jpg od Atiego) z bieli na przezroczyste paski. Pod czarnym tuszem słaby, zgaszony fiolet, żeby było je widać na nocnej ziemi.
# python3 -I narzedzia/skaza/skaza.py <folder „nowe”> <folder wyniku>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
WE, OUT = sys.argv[1:3]
def alfa(p): a = np.asarray(Image.open(f'{WE}/{p}').convert('RGB')).astype(float); return np.clip((246-a.min(2))/206, 0, 1), a
def klatka(al, w, h, poswiata, sila, grubo=0):
    if grubo: al = np.maximum(al, nd.gaussian_filter(nd.grey_dilation(al, size=(grubo, grubo)), .8)*.95)   # w grze rysunek jest 4 razy mniejszy, cienka kreska by zniknęła
    im = Image.fromarray((al*255).astype('uint8')).resize((w, h), Image.LANCZOS); a = np.asarray(im).astype(float)/255
    g = np.clip(nd.gaussian_filter(nd.grey_dilation(a, size=(3, 3)), poswiata)*1.7, 0, 1)*sila; A = a+g*(1-a); k = (np.array([14, 8, 18.])*a[..., None]+np.array([104, 84, 132.])*(g*(1-a))[..., None])/np.maximum(A, 1e-3)[..., None]
    return np.dstack([k, A*255]).clip(0, 255).astype('uint8')
al, _ = alfa('skaza_struzki_vfx.jpg'); kol = al.max(0) > .5; H = al.shape[0]; W = al.shape[1]
lab, n = nd.label(nd.binary_dilation(al > .35, iterations=9)); os_ = []
for i in range(n):
    q = lab == i+1
    if (al*q).sum() > 2500: x = np.where(q.any(0))[0]; y = np.where((al*q > .35).any(1))[0]; pod = np.where((al*q)[y[-1]-60:y[-1]].max(0) > .4)[0]; os_.append(((pod[0]+pod[-1])//2, y[-1]))
os_.sort(); print('strużki', os_); assert len(os_) == 6
Y1 = max(y for _, y in os_)+6; w0, h0 = 190, 600; P = []
for x, y in os_: f = np.zeros((h0, w0)); x0 = x-w0//2; y0 = y+6-h0; s = al[max(0, y0):y+6, max(0, x0):x0+w0].copy(); f[h0-s.shape[0]:, max(0, -x0):max(0, -x0)+s.shape[1]] = s; P.append(klatka(f, 95, 300, 2.2, .36, 5))
Image.fromarray(np.hstack(P), 'RGBA').save(f'{OUT}/skaza-struzki.webp', quality=88, method=6)
al, _ = alfa('skaza_cien_spod_stop.jpg'); P = []
for i, (cx, cy) in enumerate([(238, 387), (663, 387), (1091, 387)]): f = al[cy-135:cy+135, max(0, cx-215):cx+215]; f = np.pad(f, ((0, 0), (max(0, 215-cx), 430-f.shape[1]-max(0, 215-cx)))); P.append(klatka(f, 215, 135, 2.2, .3 if i else .22, 3))
Image.fromarray(np.hstack(P), 'RGBA').save(f'{OUT}/skaza-cien.webp', quality=88, method=6)
