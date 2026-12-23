# v655 (góra), v661 (bok i dół): przewrót z póz narysowanych przez Gemini na wzór manekinów (manekin_przewrot.py). Zielone tło, układ 3 × 2.
# python3 -I przewrot_gemini.py <plan.json> <wynik.webp> [podglad.jpg]
# plan: {"arkusze": {"A": "a.png", "B": "b.png"}, "klatki": [["A", 0, 1.0, 0, 0], ...]}   klatka: arkusz, numer pozy 0–5, wielkość, przesunięcie w bok i w pionie (piksele wyniku)
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
CM = 200 / 172          # piksele wyniku na centymetr manekina: stojący bohater ma w arkuszu 200 px
PXCM = 3.7 / 640        # manekin: 3,7 px na cm przy komórce 640 px
ZIEMIA = 0.8 - 2 / 640  # linia ziemi w komórce
def klucz(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.maximum(r, b); d = g - m
    al = np.clip(1 - (d - 14) / 46, 0, 1); al[d < 14] = 1; zg = np.minimum(g, m + 0.12 * np.abs(r - b) + 4); return np.dstack([r, np.where(d > 0, zg, g), b, al * 255])
def pozy(p):
    a = klucz(p); H, W = a.shape[:2]; lab, n = nd.label(a[..., 3] > 90); pole = nd.sum(a[..., 3] > 90, lab, range(1, n + 1)); sr = nd.center_of_mass(a[..., 3] > 90, lab, range(1, n + 1)); kom = {}
    for i, (q, (y, x)) in enumerate(zip(pole, sr)):
        if q > W * H * 0.00006: kom.setdefault(int(min(1, y // (H / 2))) * 3 + int(min(2, x // (W / 3))), []).append(i + 1)
    w = []
    for k in range(6):
        m = nd.binary_dilation(np.isin(lab, kom[k]), iterations=2); q = a.copy(); q[~m] = 0; ys, xs = np.where(q[..., 3] > 8); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        w.append((q[y0:y1, x0:x1], (x0 - (k % 3) * W / 3, y0 - (k // 3) * H / 2), W / 3))
    return w
def skala(a, z, sy=1):
    q = a.copy(); q[..., :3] *= q[..., 3:] / 255; roz = (max(1, round(a.shape[1] * z)), max(1, round(a.shape[0] * z * sy))); k = [np.asarray(Image.fromarray(q[..., i].astype('float32')).resize(roz, Image.LANCZOS)) for i in range(4)]
    al = np.clip(k[3], 0, 255); return Image.fromarray(np.dstack([np.clip(k[i] / np.maximum(al, 1) * 255, 0, 255) for i in range(3)] + [al]).astype('uint8'))
plan = json.load(open(sys.argv[1])); A = {n: pozy(p) for n, p in plan['arkusze'].items()}; kl = []; P0 = []
for n, i, w, dx, dy in plan['klatki']:
    a, (x, y), kom = A[n][i]; z = CM / (PXCM * kom) * w; m = a[..., 3]; cx = (m.sum(0) * np.arange(a.shape[1])).sum() / m.sum()
    P0.append((a, z, cx * z - dx, (ZIEMIA * kom - y) * z - dy))   # obraz, wielkość, oś i linia ziemi w pikselach wyniku
def dodaj(a, z, ox, oy, sy=1):
    im = skala(a, z, sy); kl.append((im, ox / im.width, oy * sy / im.height))
for j, (a, z, ox, oy) in enumerate(P0):
    dodaj(a, z, ox, oy)
    if plan.get('posrednie') and j + 1 < len(P0):   # klatka pośrednia: ta sama poza lekko ściśnięta albo wyciągnięta w stronę następnej, dół przesunięty w pół drogi
        a2, z2, _, oy2 = P0[j + 1]; h, h2 = a.shape[0] * z, a2.shape[0] * z2; g = plan.get('gietkosc', .1); sy = float(np.clip((h2 / h) ** .45, 1 - g, 1 + g)); dol = .55 * (h - oy) + .45 * (h2 - oy2)   # dol: ile piksele obrazu schodzą pod linię ziemi
        im = skala(a, z, sy); kl.append((im, ox / im.width, (im.height - dol) / im.height))
X = 0; W = Image.new('RGBA', (sum(i.width + 2 for i, _, _ in kl), max(i.height for i, _, _ in kl) + 2)); o = {}
for j, (im, ax, ay) in enumerate(kl): W.paste(im, (X, 0)); o[plan.get('klucz', 'u') + str(j)] = [X, 0, im.width, im.height, round(ax, 4), round(ay, 4), 1]; X += im.width + 2
W.save(sys.argv[2], quality=92, method=6, exact=False); print(W.size); print(json.dumps(o, separators=(',', ':')))
if len(sys.argv) > 3:
    P = Image.new('RGB', (150 * len(kl), 260), (74, 82, 72))
    for j, (im, ax, ay) in enumerate(kl): P.paste(im, (int(75 + 150 * j - ax * im.width), int(235 - ay * im.height)), im)
    P.save(sys.argv[3], quality=88)
