# v558 (Sal: „drogi niech będą takie, dasz radę z tego wzoru wyciągnąć?”): pas drogi z b1_samotna_chata.jpeg (Główny Trakt Handlowy).
# Trakt z wzoru zostaje rozprostowany w widoku z góry (ziemia skrócona 0,6 w pionie), podpisy i gałęzie znikają, światło się wyrównuje,
# a kawałki tego samego odcinka (odbite i obrócone; rozjazd pod chatę tylko raz) zszyte po najmniej widocznej linii dają długi pas bez szwu. Rysuje go gra/drogi.js.
#   python3 droga.py <b1_samotna_chata.jpeg> <wynik.webp> [podglad.png]
import sys, numpy as np, cv2
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter, gaussian_filter1d
im = cv2.imread(sys.argv[1]); F = .6; G0, G1 = -200, 180; U0, U1 = 175, 1638; ZAK = 130; los = np.random.default_rng(3)
P = np.array([(60, 830), (170, 880), (300, 955), (430, 1028), (560, 1095), (700, 1170), (850, 1252), (1000, 1335), (1150, 1412), (1290, 1485)], float); G = P / [1, F]
d = np.r_[0, np.cumsum(np.hypot(*np.diff(G, axis=0).T))]; sx, sy = CubicSpline(d, G[:, 0]), CubicSpline(d, G[:, 1])
u = np.arange(U0, U1); X, Y, tx, ty = sx(u), sy(u), sx(u, 1), sy(u, 1); n = np.hypot(tx, ty); tx /= n; ty /= n; v = np.arange(G0, G1)[:, None]
s = cv2.remap(im, (X[None] - ty[None] * v).astype(np.float32), ((Y[None] + tx[None] * v) * F).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
H, L = s.shape[:2]; uu, vv = np.meshgrid(u, np.arange(G0, G1)); r = lambda x0, y0, x1, y1: (uu >= x0) & (uu < x1) & (vv >= y0) & (vv < y1)
# 1. kropka i linia podpisu, cienkie gałęzie suchego krzaka
b_, g_, r_ = [s[..., i].astype(int) for i in range(3)]; lum = .11 * b_ + .59 * g_ + .3 * r_
m = cv2.dilate((((r_ > 140) & (r_ - b_ > 35)) & r(890, -30, 945, 170)).astype(np.uint8), np.ones((9, 17), np.uint8)) | cv2.dilate(((lum < 34) & r(230, 5, 460, 170)).astype(np.uint8), np.ones((5, 5), np.uint8)); s = cv2.inpaint(s, m * 255, 5, cv2.INPAINT_TELEA)
def latka(x0, y0, x1, y1, du, dv=0, zm=7):
    global s; q = np.zeros((H, L), np.float32); q[y0 - G0:y1 - G0, x0 - U0:x1 - U0] = 1; q = cv2.GaussianBlur(q, (0, 0), zm)[..., None]; s = np.clip(s * (1 - q) + np.roll(s, (-dv, -du), (0, 1)) * q, 0, 255).astype(np.uint8)
latka(896, -28, 940, 16, 48, 2)
# 2. światło: jasność i kontrast z okolicy równane do jednego poziomu (mgła z wzoru znika), kałuże nie liczą się do średniej
lab = cv2.cvtColor(s, cv2.COLOR_BGR2LAB).astype(np.float32); woda = np.clip((s[..., 0].astype(np.float32) - s[..., 2] - 6) / 14, 0, 1); woda = cv2.GaussianBlur(woda, (0, 0), 1.2)
ok = (1 - woda) * (np.abs(vv + 8) < 150); B = lambda z: gaussian_filter(z * ok, (60, 75)) / np.maximum(gaussian_filter(ok, (60, 75)), 1e-3); LL = lab[..., 0]; mu = B(LL); od = np.sqrt(np.maximum(B((LL - mu) ** 2), 1))
k = np.clip(23. / od, .9, 2.4); J = (66 + (LL - mu) * k) * (1 - woda) + np.clip(LL * .86, 0, 135) * woda; J += .8 * (J - cv2.GaussianBlur(J, (0, 0), 3)); traw = gaussian_filter(np.clip((s[..., 1].astype(np.float32) - s[..., 2] + 2) / 10, 0, 1), 2) * (1 - woda)
lab[..., 0] = np.clip(J * (1 - .26 * traw), 10, 190); lab[..., 1:] = 128 + (lab[..., 1:] - 128) * (1 - .3 * traw - .5 * woda)[..., None]; s = cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)   # koleiny ciemne jak na wzorze, trawa w tonie ziemi gry, woda szara
# 3. brzeg: błoto kończy się postrzępioną trawą
def szum(sg): z = gaussian_filter(los.normal(0, 1, (H, L)), sg); return z / z.std()
kr = np.minimum(vv + 150 + 9 * szum((14, 20)), 128 + 9 * szum((14, 20)) - vv) + 5 * szum((6, 2.2)); A = np.clip(kr / 38, 0, 1); A = A * A * (3 - 2 * A)
img = np.dstack([s, A * 255, woda * 255])
# 4. zszycie: kawałki, szew po najmniejszej różnicy
def szew(a, b):   # a, b: H×ZAK×C → wspólny pas
    e = np.abs(cv2.GaussianBlur(a, (0, 0), 2) - cv2.GaussianBlur(b, (0, 0), 2))[..., :5].sum(2); C = e.copy()
    for y in range(1, H): p = np.pad(C[y - 1], 1, constant_values=1e9); C[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    x = int(np.argmin(C[-1])); M = np.zeros((H, ZAK), np.float32); X = np.arange(ZAK)
    for y in range(H - 1, -1, -1):
        M[y] = X > x
        if y: lo = max(0, x - 1); x = lo + int(np.argmin(C[y - 1][lo:x + 2]))
    M = cv2.GaussianBlur(M, (0, 0), 3)[..., None]; return a * (1 - M) + b * M
c = lambda a, b: img[:, a - U0:b - U0]; kaw = [c(250, 960), c(1250, 1638)[::-1], c(270, 960)[::-1], c(1250, 1638), c(760, 1638)[::-1, ::-1], c(420, 960)[:, ::-1]]; w = kaw[0]   # różne cięcia, żeby obok siebie nie stały lustrzane odbicia
for q in kaw[1:]: w = np.concatenate([w[:, :-ZAK], szew(w[:, -ZAK:], q[:, :ZAK]), q[:, ZAK:]], 1)
w = np.concatenate([szew(w[:, -ZAK:], w[:, :ZAK]), w[:, ZAK:-ZAK]], 1)   # koniec pasuje do początku
S = 4096 / w.shape[1]; h = int(round(H * S)); w = cv2.resize(np.ascontiguousarray(w[..., :4].astype(np.float32)), (4096, h), interpolation=cv2.INTER_AREA); print('pas', w.shape, 'px wzoru na px pasa', round(1 / S, 3))
o = np.clip(w[..., :4], 0, 255).astype(np.uint8); cv2.imwrite(sys.argv[2], o, [cv2.IMWRITE_WEBP_QUALITY, 86])
if len(sys.argv) > 3:
    t = np.full((h, 4096, 3), (34, 44, 40), np.float32); a = w[..., 3:4] / 255; t = t * (1 - a) + w[..., :3] * a; cv2.imwrite(sys.argv[3], np.vstack([t[:, :2048], t[:, 2048:]]))
