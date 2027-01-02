# v634: grafiki okien od Atiego (C:\sal\materialy\grafika gemini\nowe\04_okna) → grafika/ui i grafika/przedmioty. python3 okna-ati.py <katalog 04_okna> <katalog gry>
import sys, numpy as np
from PIL import Image
D, G = sys.argv[1:]
def zielen(n, box=None):
    a = np.asarray(Image.open(f'{D}/{n}.png').convert('RGB')).astype(np.float32)
    if box: a = a[box[1]:box[3], box[0]:box[2]]
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; k = (g - np.maximum(r, b)) / 255; al = np.clip(1 - (k - 0.04) / 0.72, 0, 1); al[al < 0.05] = 0
    A = np.maximum(al, 0.06)[..., None]; c = np.clip((a - np.array([0, 255, 0]) * (1 - A)) / A, 0, 255); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]) * 1.03)
    q = np.dstack([c, al * 255]).astype(np.uint8); ys, xs = np.where(al > 0.3); return Image.fromarray(q[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
def zapisz(im, n, w, q=88): h = round(im.height * w / im.width); im = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA') if im.mode == 'RGBA' else im.resize((w, h), Image.LANCZOS); im.save(f'{G}/grafika/{n}.webp', quality=q, method=6); print(n, im.size)
zapisz(Image.open(f'{D}/handlarz_okno_tlo.png').convert('RGB'), 'ui/handlarz-okno', 1344, 86)
zapisz(zielen('handlarz_popiersie'), 'ui/handlarz-popiersie', 660)
zapisz(zielen('sklep_tabliczka'), 'ui/sklep-tabliczka', 600); zapisz(zielen('sklep_przycisk'), 'ui/sklep-przycisk', 420)
zapisz(zielen('sklep_zakladki', (0, 0, 672, 756)), 'ui/sklep-szyld', 330); zapisz(zielen('sklep_zakladki', (672, 0, 1344, 756)), 'ui/sklep-szyld-zgaszony', 330)
zapisz(zielen('okno_wybor_tlo'), 'ui/okno-wyboru', 1211)
for n in 'cien doskok garda lancuch opanowanie reka rozplatanie taniec wir'.split(): zapisz(Image.open(f'{D}/ikona_um_{n}.png').convert('RGB'), 'przedmioty/um-' + n, 200, 90)
