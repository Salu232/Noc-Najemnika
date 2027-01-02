# v797 (Sal: „ten czarny dym z portali przydał by się bardziej naturalny”): prawdziwa symulacja dymu zamiast kłębów ze wzorem.
# Gęstość unosi się z ciepła, skręca w wiry i rwie u góry (równania płynu na siatce, ciśnienie przez FFT). Klatki 0…START-1: dym wydobywa się z pustej szczeliny,
# START…N-1: pętla bez szwu (koniec przenika w klatki sprzed początku pętli). Wynik: grafika/portal-dym.webp, 12 x 7 klatek 144 x 180 (84). python3 narzedzia/portal-dym.py [podgląd.jpg]
import sys, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates as mc, gaussian_filter as gf
WS, W, H, GH, N, START, KOL, PRZEN = 288, 192, 240, 320, 84, 28, 12, 16; L0 = 56   # L0: od tej klatki symulacji dym jest już w pełni rozwinięty
rng = np.random.default_rng(797); y, x = np.mgrid[:GH, :WS].astype(np.float32)   # y = 0 na dole, rośnie w górę
kx = np.fft.fftfreq(WS)[None] * 2 * np.pi; ky = np.fft.fftfreq(GH)[:, None] * 2 * np.pi; k2 = kx ** 2 + ky ** 2; k2[0, 0] = 1
u = np.zeros((GH, WS), np.float32); v = u.copy(); d = u.copy(); T = u.copy(); SUB, DT = 4, 1.; Y0 = 26
adw = lambda q, bx, by, o=1: mc(q, [by, bx], order=o, mode='grid-wrap', prefilter=o > 1)
def krok(t):
    global u, v, d, T
    s = np.zeros_like(d)
    for j in range(7):   # siedem gardzieli wzdłuż rozpadliny, każda dyszy własnym rytmem
        cx = WS / 2 + (j - 3) * 12 + 3 * np.sin(t * .021 * (j + 2) + j * 1.7); r = 7.5 + 2 * np.sin(t * .05 + j * 2.4); m = .6 + .4 * (.5 + .5 * np.sin(t * (.045 + .011 * j) + j * 2.1)) ** 1.5
        s += m * (1.05 - .09 * abs(j - 3)) * np.exp(-((x - cx) ** 2 / (2 * r * r) + (y - Y0 - 3 * np.sin(j)) ** 2 / (2 * 4.5 ** 2)))
    s *= 1 + .5 * gf(rng.standard_normal(d.shape), 3) * 6; s = np.clip(s, 0, None); d = d + (np.maximum(d, s * 1.05) - d) * .35; T = T + (np.maximum(T, s) - T) * .35
    w = (np.roll(v, -1, 1) - np.roll(v, 1, 1) - np.roll(u, -1, 0) + np.roll(u, 1, 0)) / 2; a = np.abs(w); gx = (np.roll(a, -1, 1) - np.roll(a, 1, 1)) / 2; gy = (np.roll(a, -1, 0) - np.roll(a, 1, 0)) / 2; q = np.hypot(gx, gy) + 1e-4
    u += DT * (.2 * gy / q * w - .012 * np.clip(y / H, 0, 1) - .0006 * (x - WS / 2)); v += DT * (-.2 * gx / q * w + .62 * T * (1 + 1.2 * np.exp(-t / 45)) - .012 * d)   # wiry, wiatr w lewo u góry, wypór
    g = np.clip((y - H) / 50, 0, 1); u *= 1 - .3 * g; v *= 1 - .22 * g; dn = np.clip((14 - y) / 8, 0, 1); v *= 1 - dn; u *= 1 - dn; u *= .998; v *= .997
    U, V = np.fft.fft2(u), np.fft.fft2(v); D = (kx * U + ky * V) / k2; u = np.fft.ifft2(U - kx * D).real.astype(np.float32); v = np.fft.ifft2(V - ky * D).real.astype(np.float32)
    bx, by = x - DT * u, y - DT * v; bx, by = x - DT * adw(u, (x + bx) / 2, (y + by) / 2), y - DT * adw(v, (x + bx) / 2, (y + by) / 2)
    u, v, T = adw(u, bx, by), adw(v, bx, by), adw(T, bx, by) * .987
    n = adw(d, bx, by, 3); lo = adw(d, bx, by); d = np.clip(n, lo * .8, lo * 1.25 + .01) * (1 - .002 - .008 * np.clip((y - 90) / 130, 0, 1) - .022 * np.clip((np.abs(x - WS / 2 + .06 * y) - 40 - .2 * y) / 34, 0, 1) - .03 * np.clip(-v, 0, 1)); brzeg = np.minimum(x, WS - 1 - x); d *= np.clip(brzeg / 10, 0, 1) ** .15 * (1 - g); d = gf(d, .42 + .0)
sy = []
for f in range(L0 + N - START):
    for s in range(SUB): krok(f * SUB + s)
    sy.append(d[:, (WS - W) // 2:(WS + W) // 2] * np.clip(np.minimum(x[:, :W], W - 1 - x[:, :W]) / 26, 0, 1))
gl = lambda p: p * p * (3 - 2 * p)
kl = sy[:START] + sy[L0:]
for j in range(10): p = gl((j + 1) / 11); a = START - 10 + j; kl[a] = kl[a] * (1 - p) + sy[L0 - 10 + j] * p   # wybuch przechodzi w pętlę
for j in range(PRZEN): p = gl((j + 1) / (PRZEN + 1)); a = N - PRZEN + j; kl[a] = kl[a] * (1 - p) + sy[L0 - PRZEN + j] * p   # szew pętli
# nisko dym jest rzadszy, żeby żar ze szczeliny przez niego prześwitywał
O = np.zeros((H * (N // KOL), W * KOL, 4), np.uint8); print('gęstość', round(max(k.max() for k in kl), 2))
gora = np.clip((H - 4 - y[:, :W]) / 80, 0, 1)
for i, q in enumerate(kl):
    q = gf(q, .8); al = (1 - np.exp(-7 * q)) * gora * (.5 + .5 * np.clip((y[:, :W] - 18) / 55, 0, 1)); al = np.clip((al - .03) / .97, 0, 1); m = gf(q, 1.8); gr = gf(q, 3.5)   # grubość jak w prawdziwym dymie: środek gęsty, strzępy prześwitują
    nx = np.gradient(m, axis=1); ny = np.gradient(m, axis=0); sw = np.clip(.5 + (nx * 2.2 - ny * 1.9), 0, 1)   # chłodne światło z góry z lewej układa się na kłębach
    j = np.clip(.38 + .62 * sw - .18 * np.clip(gr - .5, 0, 1), 0, 1); a = np.dstack([j * 255] * 3 + [al * 246])[:H][::-1]
    r, c = divmod(i, KOL); O[r * H:r * H + H, c * W:c * W + W] = a.clip(0, 255).astype(np.uint8)
M = Image.new('RGBA', (KOL * 144, N // KOL * 180))   # w grze 0,75 wielkości symulacji: dym jest miękki, a karta graficzna oddycha
for i in range(N): r, c = divmod(i, KOL); M.paste(Image.fromarray(O[r * H:r * H + H, c * W:c * W + W]).resize((144, 180), Image.LANCZOS), (c * 144, r * 180))
M.save('grafika/portal-dym.webp', quality=84, method=6)
if len(sys.argv) > 1:
    S = Image.new('RGBA', (W * 9, H * 2), (92, 84, 60, 255)); A = Image.fromarray(O)
    for n, i in enumerate([1, 4, 7, 10, 13, 16, 20, 24, 28, 34, 40, 46, 52, 58, 64, 72, 78, 83]):
        t = np.asarray(A.crop((i % KOL * W, i // KOL * H, i % KOL * W + W, i // KOL * H + H))).astype(np.float32); t[..., :3] *= np.array([0x3c, 0x33, 0x2f]) / 255; S.alpha_composite(Image.fromarray(t.astype(np.uint8)), (n % 9 * W, n // 9 * H))
    S.convert('RGB').save(sys.argv[1], quality=90)
