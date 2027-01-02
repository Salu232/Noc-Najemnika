# v651 (Sal: droga „nie pasuje do podłoża”): kafel błota na drogi Polany zszyty z malowanego błota z podwórka (wzorzec Sala), więc droga jest tą samą ręką co podwórko.
# Zszywanie łatek (image quilting) z cięciem po najmniejszej różnicy, zawijane w obie strony. Światło ogniska spłaszczone.
# python3 -I narzedzia/plac/bloto-z-wzorca.py <wz-chata.webp> <wynik.webp>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
rng = np.random.default_rng(7); Z, OUT = sys.argv[1:3]; N, L, O = 1024, 96, 32; K = L - O
a = np.asarray(Image.open(Z).convert('RGBA')).astype('float32'); rgb = a[..., :3]
OKNA = [(430, 760, 690, 960), (640, 900, 980, 1090), (740, 780, 1000, 960), (400, 1085, 640, 1150), (1000, 800, 1180, 900), (1150, 1235, 1560, 1335), (640, 1040, 1000, 1160)]   # samo błoto: bez kałuż, pniaka, trawy i kłód
ok = np.zeros(a.shape[:2], bool)
for x0, y0, x1, y1 in OKNA: ok[y0:y1, x0:x1] = True
for x0, y0, x1, y1 in [(735, 935, 895, 1065), (700, 760, 860, 865), (960, 835, 1050, 925)]: ok[y0:y1, x0:x1] = False   # strużka, szczapy przy pniaku i patyk
sr = [nd.gaussian_filter(rgb[..., i] * ok, 26) / np.maximum(nd.gaussian_filter(ok.astype('float32'), 26), 1e-3) for i in range(3)]
cel = np.array([74., 58., 43.]); plask = np.clip(rgb / np.maximum(np.dstack(sr), 8) * cel, 0, 255)
nieb = nd.binary_dilation((rgb[..., 2] > rgb[..., 0] * 0.95) & ok, iterations=2)   # woda i trawa odpada
ziel = nd.binary_dilation((rgb[..., 1] > rgb[..., 0] * 0.97) & ok, iterations=2); zle = nieb | ziel | ~ok | (a[..., 3] < 250)
suma = nd.uniform_filter(zle.astype('float32'), L, origin=0); kand = [(y, x) for y in range(L // 2, a.shape[0] - L // 2, 5) for x in range(L // 2, a.shape[1] - L // 2, 5) if ok[y, x] and suma[y, x] < 0.03]
print('łatek:', len(kand)); P = np.stack([plask[y - L // 2:y + L // 2, x - L // 2:x + L // 2] for y, x in kand]); P = np.concatenate([P, P[:, :, ::-1]]); ile = np.zeros(len(P)); PK = np.array(kand * 2)   # druga połowa: lustro
n = int(np.ceil(N / K)); M = n * K; W = np.zeros((M, M, 3), 'float32'); Wj = np.zeros((M, M), bool)
def ciecie(e):   # ścieżka najmniejszego błędu z góry na dół: True po prawej
    h, w = e.shape; c = e.copy()
    for i in range(1, h): c[i] += np.minimum(np.minimum(np.r_[1e9, c[i - 1, :-1]], c[i - 1]), np.r_[c[i - 1, 1:], 1e9])
    j = int(c[-1].argmin()); m = np.zeros((h, w), bool)
    for i in range(h - 1, -1, -1):
        m[i, j:] = True
        if i: s = max(0, j - 1); j = s + int(c[i - 1, s:j + 2].argmin())
    return m
for r in range(n):
    for k in range(n):
        yy = (np.arange(L) + r * K) % M; xx = (np.arange(L) + k * K) % M; T = W[np.ix_(yy, xx)]; J = Wj[np.ix_(yy, xx)]
        e = (((P - T) ** 2).sum(3) * J).sum((1, 2)); 
        e = e + ile * max(1.0, e.mean()) * 0.9   # użyte miejsce i jego okolica drożeją, żeby ten sam kamyk nie wracał co chwilę
        l = np.argsort(e)[:5]; q = int(rng.choice(l)); ile += np.exp(-((PK - PK[q]) ** 2).sum(1) / (2 * 22 ** 2)); B = P[q]; d = ((B - T) ** 2).sum(2) * J + ~J * 0.0; m = np.ones((L, L), bool)
        if J[L // 2, :O].all(): m[:, :O] &= ciecie(d[:, :O])
        if J[:O, L // 2].all(): m[:O] &= ciecie(d[:O].T).T
        if J[L // 2, -O:].all(): m[:, -O:] &= ciecie(d[:, -O:][:, ::-1])[:, ::-1]
        if J[-O:, L // 2].all(): m[-O:] &= ciecie(d[-O:][::-1].T).T[::-1]
        m |= ~J; g = nd.gaussian_filter(np.pad(m, 3, mode='edge').astype('float32'), 1.0)[3:-3, 3:-3]; g = np.where(J, g, 1)[..., None]
        W[np.ix_(yy, xx)] = T * (1 - g) + B * g; Wj[np.ix_(yy, xx)] = True
l = W.mean(2, keepdims=True); kk = np.clip((l - 70) / 50, 0, 1) * 0.55; W = l * kk + W * (1 - kk)   # odblask ogniska na kamykach mniej pomarańczowy
im = Image.fromarray(np.clip(W, 0, 255).astype('uint8')); print(im.size); im.resize((1024, 1024), Image.LANCZOS).save(OUT, quality=88, method=6)
