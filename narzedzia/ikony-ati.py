# v280: tnie arkusze ikon od Atiego (grafika/zrodla/ati/*.png, pola 256 px) na grafika/przedmioty/<nazwa>.webp (160 px).
# Uruchomienie z korzenia repo: python3 narzedzia/ikony-ati.py
from PIL import Image, ImageEnhance
ARKUSZE = {
    'ikony-sprzetu-4x4.png': (4, ['miecz-kupca', 'miecz-rycerza', 'dwureczny-kata', 'klinga-z-kopca',
                                  'miecz-wedrowca', 'kaptur-woznicy', 'kolczuga-z-karawany', 'zbroja-straznika',
                                  'rekawice-woznicy', 'karwasze-szermierza', 'buty-kuriera', 'buty-upiora',
                                  'slot-helm', 'slot-rekawice', 'slot-buty', None]),
    'umiejetnosci-4x3.png': (4, ['um-szarza', 'um-rozplatanie', 'um-garda', 'um-grad', 'um-cien', 'um-taniec', 'um-reka',
                                 'um-opanowanie', 'um-lancuch', 'um-wir', 'um-doskok', 'um-plaszcz']),
    'atrybuty-3.png': (3, ['atr-sila', 'atr-zwinnosc', 'atr-intelekt']),
    'ikony-atrybutow-4x2.png': (4, ['karta-zycie', 'karta-sily', 'karta-ciecie', 'karta-odpornosc',
                                    'karta-klatwa', 'karta-monety', 'karta-zabite', 'karta-mikstury']),
}
for plik, (kol, nazwy) in ARKUSZE.items():
    im = Image.open('grafika/zrodla/ati/' + plik).convert('RGBA')
    for i, n in enumerate(nazwy):
        if not n: continue
        x, y = (i % kol) * 256, (i // kol) * 256
        im.crop((x, y, x + 256, y + 256)).resize((160, 160), Image.LANCZOS).save(f'grafika/przedmioty/{n}.webp', quality=88, method=6)
# Przyłbicy rycerza nie ma w arkuszu: zarys pustego hełmu przyciemniony do stali (zastępczo, do podmiany)
import numpy as np
h = np.asarray(Image.open('grafika/przedmioty/slot-helm.webp').convert('RGBA')).astype(float)
jas = h[..., :3].mean(axis=2, keepdims=True) / 255
rgb = np.clip(jas ** 2.2 * np.array([150, 155, 165]) + np.array([18, 18, 22]), 0, 255)
a = np.clip(h[..., 3] * 3.2, 0, 255)[..., None]
Image.fromarray(np.concatenate([rgb, a], axis=2).astype('uint8'), 'RGBA').save('grafika/przedmioty/przylbica-rycerza.webp', quality=88)
print('ok')
