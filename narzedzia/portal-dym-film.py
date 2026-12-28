# v806: arkusz dymu portalu z filmu Sala (Flow). Użycie: python3 portal-dym-film.py <folder z f001.png…> <wyj.webp>
# Film powtarza się co 96 klatek (klatka 97 = klatka 1). Jasność → przezroczystość; kolor nadaje gra (tint z rozdziału).
# Arkusz: 12 kolumn, klatka 192×336. 0…19 dym wydobywa się z pustej szczeliny, 20…67 pętla. Drugi arkusz (-zar): maska podświetlenia od spodu, 96×168.
import cv2, sys, numpy as np
we, wy = sys.argv[1:3]; W, H = 192, 336; DOL = 1195
rng = np.random.default_rng(7)
def szum(w, h, s):
    return cv2.resize(rng.random((h // s + 2, w // s + 2)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
SZ = 0.6 * szum(720, 1280, 90) + 0.4 * szum(720, 1280, 36)
x = np.arange(720, dtype=np.float32); y = np.arange(1280, dtype=np.float32)[:, None]
boki = np.clip(np.minimum(x, 719 - x) / 110, 0, 1); boki = boki * boki * (3 - 2 * boki)
gora = np.clip(y / 130, 0, 1)
def gl(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def klatka(i):                       # -> (odcień, krycie) w pełnej rozdzielczości
    L = cv2.imread(f'{we}/f{i % 96 + 1:03d}.png').astype(np.float32).max(2) / 255
    K = cv2.GaussianBlur(cv2.morphologyEx(L, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))), (0, 0), 5)
    A = gl(0.035, 0.36, np.maximum(L, K * 0.8))
    # wnętrze słupa ma cienie malarskie: odcień rozciągnięty, żeby po przyciemnieniu dalej było widać kłęby
    J = np.clip(0.62 * np.clip((L - 0.16) / 0.6, 0, 1) ** 1.2 + 0.38 * np.clip((L / np.maximum(K, 0.12) - 0.25) / 0.75, 0, 1), 0, 1)
    return J, A * boki * gora * gl(0, 60, 1222 - y)
def zapisz(J, A):
    A2 = cv2.resize(A, (W, H), interpolation=cv2.INTER_AREA); J2 = cv2.resize(J * A, (W, H), interpolation=cv2.INTER_AREA) / np.maximum(A2, 1e-3)
    J2 = np.clip(J2 + 0.6 * (J2 - cv2.GaussianBlur(J2, (0, 0), 1.2)), 0, 1)
    return J2, A2
KL = []
N0 = 20
for n in range(N0):                  # otwarcie: czoło dymu rośnie od dołu, poszarpane szumem; treść wypychana ze szczeliny
    p = (n + 1) / (N0 + 1); s = 0.22 + 0.78 * (1 - (1 - p) ** 1.7); J, A = klatka(72 + 24 - 2 * (N0 - n) + 0)
    my = (DOL + (y - DOL) / s) * np.ones((1, 720), np.float32); mx = np.ones((1280, 1), np.float32) * (360 + (x - 360) / (0.45 + 0.55 * s))
    J = cv2.remap(J, mx, my.astype(np.float32), cv2.INTER_LINEAR); A = cv2.remap(A, mx, my.astype(np.float32), cv2.INTER_LINEAR)
    h = (DOL - y) / DOL; cz = 1.25 * p + 0.05; A = A * gl(0, 0.28, cz + 0.35 * (SZ - 0.5) - h) * gl(0, 0.18, p)
    KL.append(zapisz(J, A))
for n in range(48): KL.append(zapisz(*klatka(2 * n)))
R = (len(KL) + 11) // 12; ark = np.zeros((R * H, 12 * W, 4), np.uint8); zar = np.zeros((R * H // 2, 12 * W // 2, 4), np.uint8)
yy = np.arange(H, dtype=np.float32)[:, None] / H; d = DOL / 1280
for n, (J, A) in enumerate(KL):
    r, c = divmod(n, 12); v = (38 + 217 * J)[..., None]
    ark[r * H:(r + 1) * H, c * W:(c + 1) * W] = np.dstack([v, v, v, A[..., None] * 255]).round().astype(np.uint8)
    # od spodu świeci żar: najmocniej przy ziemi i na brzuchach kłębów (tam, gdzie poniżej jest ciemniej)
    br = np.clip(J - np.roll(J, -7, 0) * 0.55, 0, 1); br = br * 1.3; g = A * np.clip(1 - (d - yy) / 0.36, 0, 1) ** 1.6 * (0.18 + 1.0 * br)
    g = cv2.resize(np.clip(g, 0, 1), (W // 2, H // 2), interpolation=cv2.INTER_AREA)[..., None] * 255; j = np.full_like(g, 255)
    zar[r * H // 2:(r + 1) * H // 2, c * W // 2:(c + 1) * W // 2] = np.dstack([j, j, j, g]).round().astype(np.uint8)
from PIL import Image
Image.fromarray(ark).save(wy, quality=82, alpha_quality=88, method=6); Image.fromarray(zar).save(wy.replace('.webp', '-zar.webp'), quality=60, alpha_quality=80, method=6)
print(len(KL), ark.shape, zar.shape)
