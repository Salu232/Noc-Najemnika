# v583: dwa kafle gruntu Polany (1024 px, bez szwów) ułożone z tego, co już jest w grze: ziemia.webp i kępy, mchy, liście z rekwizyty.webp.
#   laka.webp      łąka: gęsta, niska trawa na ciemnej ziemi       poszycie.webp   las: ciemna ziemia, mech, igliwie i liście
# python3 -I kafle.py <katalog gry> <katalog wyjściowy>       Miesza je na mapie gra/grunt.js.
import sys, re, json, numpy as np, cv2
from PIL import Image
G, WY = sys.argv[1] + '/', sys.argv[2] + '/'; N = 1024
D = {m[0]: json.loads(m[1]) for m in re.findall(r'"([a-z_0-9]+)":(\{[^{}]*\})', open(G + 'gra/rekwizyty.js').read())}
A = np.asarray(Image.open(G + 'grafika/rekwizyty.webp').convert('RGBA')).astype(np.float32); Z = np.asarray(Image.open(G + 'grafika/ziemia.webp').convert('RGB').resize((N, N))).astype(np.float32)
r = np.random.default_rng(583)
def szum(f, s=0):   # okresowy
    k = r.random((f, f)).astype(np.float32); k = np.pad(k, 2, mode='wrap'); o = cv2.resize(k, None, fx=N / f, fy=N / f, interpolation=cv2.INTER_CUBIC); q = int(2 * N / f); return o[q:q + N, q:q + N] - .5
def stempel(o, n, x, y, sk, al, barwa, obrot=0, splaszcz=1.0):
    q = D[n]; im = A[q['y']:q['y'] + q['h'], q['x']:q['x'] + q['w']].copy(); h, w = im.shape[:2]; im[..., :3] *= im[..., 3:] / 255
    W, H = max(2, int(w * sk)), max(2, int(h * sk * splaszcz)); im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA if sk < 1 else cv2.INTER_CUBIC)
    if r.random() < .5: im = im[:, ::-1]
    if obrot: R = int(np.hypot(W, H)) + 2; M = cv2.getRotationMatrix2D((W / 2, H / 2), obrot, 1); M[0, 2] += R / 2 - W / 2; M[1, 2] += R / 2 - H / 2; im = cv2.warpAffine(im, M, (R, R)); W = H = R
    ys, xs = (np.arange(H) + int(y) - H) % N, (np.arange(W) + int(x) - W // 2) % N; ix = np.ix_(ys, xs); a = im[..., 3:] / 255 * al; o[ix] = o[ix] * (1 - a) + im[..., :3] * np.array(barwa) * al
def punkty(n, odl):   # równo rozrzucone, okresowo
    L = []
    for _ in range(n * 40):
        p = r.random(2) * N; 
        if all(np.hypot(*(np.minimum(abs(p - q), N - abs(p - q)))) > odl for q in L): L.append(p)
        if len(L) >= n: break
    return sorted(L, key=lambda p: p[1])
def zapisz(o, n, cel):   # wyrównana jasność, żeby kafel nie rysował kratki
    l = cv2.GaussianBlur(np.pad(o, ((N // 2,) * 2, (N // 2,) * 2, (0, 0)), mode='wrap'), (0, 0), 90)[N // 2:-N // 2, N // 2:-N // 2]; o = o / l * l.mean((0, 1)); o = o * (np.array(cel) / o.mean((0, 1))); Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(WY + n, quality=88, method=6); print(n, o.mean((0, 1)).round())
sz = Z.mean(2, keepdims=True)
# łąka
o = Z * .55 + sz * .45; o *= np.array([.60, .66, .50]) * (1 + .5 * szum(7)[..., None] + .3 * szum(19)[..., None])
for p in punkty(95, 74): stempel(o, r.choice(['mech_a', 'mech_b', 'mech_c', 'mech_e']), p[0], p[1], .8 + r.random() * .5, .34, (.9, 1.0, .8), 0, .8)
for p in punkty(900, 23): stempel(o, r.choice(['trawa_a', 'trawa_b', 'trawa_c', 'trawa_c', 'trawa_g', 'trawa_f'], p=[.24, .26, .2, .12, .1, .08]), p[0], p[1], .30 + r.random() * .30, .62, (1.15, 1.32, 1.02), 0, .82)
zapisz(o, 'laka.webp', (84, 87, 62))
# poszycie
o = Z * .4 + sz * .6; o *= np.array([.52, .50, .42]) * (1 + .6 * szum(6)[..., None] + .35 * szum(17)[..., None])
for p in punkty(60, 96): stempel(o, r.choice(['ziemia_a', 'ziemia_b', 'ziemia_c']), p[0], p[1], 1.0 + r.random() * .5, .55, (.95, .95, .95), r.random() * 40 - 20, .85)
for p in punkty(110, 66): stempel(o, r.choice(['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e']), p[0], p[1], .55 + r.random() * .6, .72, (.95, 1.02, .9), r.random() * 30 - 15, .85)
for p in punkty(70, 90): stempel(o, 'liscie', p[0], p[1], .4 + r.random() * .5, .5, (.85, .8, .78), r.random() * 360, 1)
for _ in range(5200):   # igliwie
    x, y = r.random(2) * N; k = r.random() * np.pi; d = 5 + r.random() * 9; c = (np.array([112, 92, 66]) if r.random() < .5 else np.array([34, 30, 24])) * (.8 + .5 * r.random())
    for t in np.linspace(-.5, .5, int(d * 1.6)): X, Y = int(x + np.cos(k) * d * t) % N, int(y + np.sin(k) * d * t * .7) % N; o[Y, X] = o[Y, X] * .45 + c * .55
for p in punkty(120, 60): stempel(o, r.choice(['trawa_a', 'trawa_c', 'trawa_g']), p[0], p[1], .24 + r.random() * .2, .6, (1, 1.12, .95), 0, .85)
zapisz(o, 'poszycie.webp', (62, 61, 48))
# droga: ten sam kafel błota co na Kurhanie, zapisany lekko (2,2 MB → ok. 0,3 MB), bo Polana ładuje się jako pierwsza
Image.open(G + 'grafika/kurhan/droga-k3a.png').convert('RGB').save(WY + 'droga.webp', quality=90, method=6)
