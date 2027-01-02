# v819 (Sal, 29.12: „ta krew mi nie pasuje, może inaczej”): krew pełznie po ziemi żyłą do miejsca bramy. Cztery paski krwi w barwach kałuży spod Rany.
# python3 krew_zyla.py <folder na webp> <podglad.jpg>   pasek: 1000 × 104, od dłoni (lewo) do bramy (prawo); gra kładzie go na krętej ścieżce bez rozciągania
import sys, numpy as np, cv2
from PIL import Image
W, H, Z, N = 1000, 104, 3, 4; w, h = W * Z, H * Z; R = np.random.RandomState(11); P = []
def fala(n, skale):   # gładki szum -1…1
    y = np.zeros(n)
    for s, a in skale: k = R.uniform(-1, 1, n // s + 4); y += a * np.interp(np.arange(n) / s, np.arange(len(k)), k)
    return np.convolve(np.pad(y, 20, 'edge'), np.ones(41) / 41, 'same')[20:-20]
for v in range(N):
    m = np.zeros((h, w), np.float32); x = np.arange(w); yc = h / 2 + fala(w, [(330, 26), (120, 12), (45, 5)]); g = 11 + fala(w, [(260, 7), (90, 6), (34, 3.5)]); g = np.clip(g, 3.5, 30)
    for i in range(0, w, 3): cv2.circle(m, (i, int(yc[i])), int(g[i]), 1, -1, cv2.LINE_AA)
    c2 = yc + fala(w, [(300, 46), (110, 14)]); c2g = np.clip(3.5 + fala(w, [(200, 5), (60, 3)]), 0, 9)   # druga, cieńsza żyła: odchodzi i wraca
    for i in range(0, w, 3):
        if c2g[i] > 1.4: cv2.circle(m, (i, int(np.clip(c2[i], 14, h - 14))), int(c2g[i]), 1, -1, cv2.LINE_AA)
    for _ in range(26):   # odnóża: cienkie, w przód i na boki, każde kończy się kroplą albo niczym
        i = R.randint(60, w - 260); a = R.choice([-1, 1]) * R.uniform(.35, 1.0); px, py, r = float(i), float(yc[i]), R.uniform(4, 8); L = R.randint(35, 125)
        for s in range(L):
            px += np.cos(a) * 1.7; py += np.sin(a) * 1.7; a += R.normal(0, .07) - .006 * np.sign(a); rr = r * (1 - s / L) + 1.1
            if 8 < py < h - 8: cv2.circle(m, (int(px), int(py)), max(1, int(rr)), 1, -1, cv2.LINE_AA)
        if R.rand() < .45 and 16 < py < h - 16: cv2.circle(m, (int(px), int(py)), R.randint(4, 8), 1, -1, cv2.LINE_AA)
    for _ in range(34): i = R.randint(20, w - 20); y = yc[i] + R.normal(0, 52); cv2.ellipse(m, (i, int(np.clip(y, 10, h - 10))), (R.randint(2, 8), R.randint(2, 5)), 0, 0, 360, 1, -1, cv2.LINE_AA)
    m = cv2.GaussianBlur(m, (0, 0), 3.2); m = np.clip((m - .42) / .16, 0, 1)   # zlewa się jak ciecz
    d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); wy = np.minimum(d, 13) / 13; wy = cv2.GaussianBlur(np.sqrt(np.clip(1 - (1 - wy) ** 2, 0, 1)).astype(np.float32), (0, 0), 2.2)
    gy, gx = np.gradient(wy); sw = np.clip((gy * 1.0 + gx * .35) * 9, -1, 1)[..., None]   # światło z góry: górny brzeg jaśniejszy, dolny ciemny
    sz = cv2.GaussianBlur(R.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 9); sz = (sz / sz.std())[..., None]
    c = np.float32([44, 6, 6]) + np.float32([58, 13, 12]) * np.clip(sw, 0, 1) + np.float32([12, 2, 2]) * sz * (wy[..., None] > .4) - np.float32([26, 4, 4]) * np.clip(-sw, 0, 1)
    bl = np.clip((sw[..., 0] - .62) / .25, 0, 1) * np.clip((cv2.GaussianBlur(R.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 12) * 34 - .55), 0, 1); c += np.float32([92, 58, 54]) * bl[..., None]   # mokre błyski, rzadko
    a = np.dstack([np.clip(c, 0, 255) * m[..., None], m * 238]); a = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA); A = a[..., 3:]; P.append(np.dstack([np.where(A > 1, a[..., :3] / np.maximum(A, 1) * 238, 0), A]).clip(0, 255).astype(np.uint8))
I = Image.fromarray(np.vstack(P)); I.save(sys.argv[1] + '/krew-zyla.webp', quality=86, method=6, alpha_quality=90); t = Image.new('RGB', I.size, (70, 72, 58)); t.paste(I, (0, 0), I); t.save(sys.argv[2], quality=90)
