# v644: ozdoby Księgi z zielonego tła (grafiki Sala z Gemini): medaliony, wstążki, pieczęcie. Użycie: python3 narzedzia/ozdoby-ksiegi.py <katalog z ksiega_*.jpeg>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
D = sys.argv[1]
def wytnij(plik):
    a = np.asarray(Image.open(f'{D}/{plik}').convert('RGB')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    z = np.clip((g - np.maximum(r, b)) / 200, 0, 1)          # ile zieleni tła jest w pikselu
    alfa = np.clip(1 - (z - 0.04) / 0.72, 0, 1)
    g2 = np.minimum(g, np.maximum(r, b))                      # zdejmij zielony nalot
    t = np.stack([r, g2, b], -1)
    pelne = alfa > 0.98                                       # brzegi biorą kolor z wnętrza, żeby nie było obwódki
    i = nd.distance_transform_edt(~pelne, return_distances=False, return_indices=True)
    t = np.where((alfa[..., None] < 0.98), t[i[0], i[1]], t)
    return np.dstack([t, alfa * 255]).round().astype('uint8')
def czesci(obr, os):
    l, n = nd.label(nd.binary_dilation(obr[..., 3] > 40, iterations=6))
    p = [s for s in nd.find_objects(l) if (s[0].stop - s[0].start) * (s[1].stop - s[1].start) > 60000]
    return [obr[s] for s in sorted(p, key=lambda s: s[os].start)]
def zapisz(a, nazwa, szer):
    im = Image.fromarray(a); im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    im = im.resize((szer, round(im.height * szer / im.width)), Image.LANCZOS); im.save(f'grafika/ui/{nazwa}.webp', quality=88, method=6); print(nazwa, im.size)
for a, n in zip(czesci(wytnij('ksiega_medaliony.jpeg'), 1), ('zamkniety', 'moze', 'zna')): zapisz(a, f'ksiega-medalion-{n}', 176)
for a, n in zip(czesci(wytnij('ksiega_wstazki.jpeg'), 0), ('wybrana', 'zwykla')): zapisz(a, f'ksiega-wstazka-{n}', 420)
for a, n in zip(czesci(wytnij('ksiega_pieczecie.jpeg'), 1), ('czerwona', 'szara')): zapisz(a, f'ksiega-pieczec-{n}', 420)
import os
if os.path.exists(f'{D}/kowal_popiersie.jpeg'): zapisz(max(czesci(wytnij('kowal_popiersie.jpeg'), 1), key=lambda a: a.shape[0]), 'kowal-popiersie', 640)
if os.path.exists(f'{D}/okno_kowal_tlo.jpeg'): Image.open(f'{D}/okno_kowal_tlo.jpeg').convert('RGB').resize((1344, 756), Image.LANCZOS).save('grafika/ui/kowal-okno.webp', quality=86, method=6)
