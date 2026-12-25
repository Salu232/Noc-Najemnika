# v706: stała kłoda Wędrowca przy ognisku: ta sama, na której siedzi w klatkach oboz-wedrowiec-siedzi (pakiet-5), bez postaci. Środek zasłonięty nogami i płaszczem dostaje korę z obu końców.
import numpy as np
from PIL import Image
im = Image.open('grafika/vfx/pakiet-5.webp').convert('RGBA').crop((0, 3416, 403, 3616)).crop((70, 120, 340, 200))
A = np.asarray(im).astype(float); H, W, _ = A.shape
top = lambda x: 23.5 - (x - 60) * 0.053
dol = lambda x: 73 - (x - 55) * 0.115
L, R = 89, 186
def probka(x, v):   # kolumna x, v 0..1 od górnej do dolnej krawędzi (z zapasem na kontur)
    y = top(x) + v * (dol(x) - top(x)); x0 = int(np.clip(round(x), 0, W - 1)); y0 = int(np.floor(y)); f = y - y0
    if y0 < 0 or y0 + 1 >= H: return np.zeros(4)
    return A[y0, x0] * (1 - f) + A[y0 + 1, x0] * f
O = A.copy(); O[:, L:R] = 0
odc = [(L, 119, lambda x: 2 * L - x), (119, 149, lambda x: 60 + (x - 119)), (149, R, lambda x: 2 * R - x)]
for x in range(L, R):
    for y in range(H):
        v = (y - top(x)) / (dol(x) - top(x))
        if v < -0.06 or v > 1.07: continue
        s = np.zeros(4); w = 0
        for a, b, g in odc:
            q = np.clip(min(x - a + 3, b + 3 - x) / 6, 0, 1)
            if q > 0: s += q * probka(np.clip(g(x), 59, 222), v); w += q
        O[y, x] = s / max(w, 1e-6)
for x in range(61, R):   # górna krawędź: płaszcz zasłaniał ją także z lewej, więc kora z prawego końca, tam i z powrotem
    t = (R - x) % 60; g = R + 2 + (t if t < 30 else 60 - t)
    for y in range(H):
        v = (y - top(x)) / (dol(x) - top(x)); q = np.clip((0.36 - v) / 0.1, 0, 1) * np.clip((x - 60) / 4, 0, 1)
        if -0.06 <= v and q > 0: O[y, x] = O[y, x] * (1 - q) + probka(g, v) * q
        elif v < -0.06: O[y, x] = 0
for x in range(180, 212): O[int(dol(x)) + 3:, x] = 0   # resztka buta
Image.fromarray(O.clip(0, 255).astype('uint8')).save('grafika/kurhan/oboz-kloda.webp', quality=92, method=6)

# sam Wędrowiec bez swojej kłody: do obozów, gdzie na mapie leży już kłoda albo ława (obóz 1 i 4)
from PIL import ImageDraw, ImageFilter
P = Image.open('grafika/vfx/pakiet-5.webp').convert('RGBA').crop((0, 3416, 2418, 3616)); w = 403
wiel = [(200, -20), (200, 106), (320, 112), (420, 122), (478, 180), (490, 262), (520, 275), (548, 310), (572, 372), (580, 372), (582, 300), (602, 272), (588, 235), (583, 180), (610, 158), (680, 178), (705, 185), (715, 260), (712, 375), (900, 392), (928, 368), (1002, 354), (1002, 330), (890, 268), (885, 200), (890, 165), (920, 160), (917, -20)]
for i in range(6):
    m = Image.new('L', (w * 4, 800), 0); d = ImageDraw.Draw(m); d.rectangle((0, 0, w * 4, 118 * 4), fill=255)
    d.polygon([((x / 5 + 70) * 4, (y / 5 + 120) * 4) for x, y in wiel], fill=255); m = m.resize((w, 200), Image.LANCZOS)
    k = P.crop((i * w, 0, i * w + w, 200)); a = np.asarray(k).copy(); a[..., 3] = (a[..., 3].astype(float) * np.asarray(m) / 255).astype('uint8'); P.paste(Image.fromarray(a), (i * w, 0))
P.save('grafika/kurhan/oboz-wedrowiec-bez.webp', quality=92, method=6)
