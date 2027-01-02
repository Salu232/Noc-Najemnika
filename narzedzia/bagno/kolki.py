# v584: drewno grobli: 6 kołków i 3 żerdzie (umocnienie brzegu), rysowane tuszem jak reszta mapy. python3 kolki.py <katalog wyjściowy>
#   kolki.webp: rząd kołków 48×96 (stopa w dole kratki, y = 88), pod nimi żerdzie 288×20
import sys, numpy as np, cv2
r = np.random.default_rng(584); Q = 4; W, H = 288, 160; O = np.zeros((H * Q, W * Q, 4), np.float32)
def warstwa(m, kol): global O; a = m[..., None].astype(np.float32) / 255; O[..., :3] = O[..., :3] * (1 - a) + np.array(kol, np.float32) * a; O[..., 3:] = O[..., 3:] * (1 - a) + 255 * a
def wiel(p): m = np.zeros((H * Q, W * Q), np.uint8); cv2.fillPoly(m, [(np.array(p) * Q * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return m
def lin(p, g): m = np.zeros((H * Q, W * Q), np.uint8); cv2.polylines(m, [(np.array(p) * Q * 16).astype(np.int32)], False, 255, max(1, int(g * Q)), cv2.LINE_AA, 4); return m
def pien(A, B, gr, kol):   # okrągła belka od A do B z cieniem z prawej/dołu, słojami i obrysem
    A, B = np.array(A, float), np.array(B, float); d = (B - A) / np.hypot(*(B - A)); n = np.array([-d[1], d[0]]); T = np.linspace(0, 1, 9); w = [gr * (1 + .16 * r.standard_normal() * .6) for _ in T]
    L = [A + (B - A) * t + n * q for t, q in zip(T, w)]; P = [A + (B - A) * t - n * q for t, q in zip(T, w)]; ob = L + P[::-1]; m = wiel(ob); warstwa(m, kol)
    for u, k in ((-.55, .62), (-.15, .86), (.42, 1.22)):
        s = [A + (B - A) * t + n * q * u for t, q in zip(T, w)]; warstwa(np.minimum(lin(s, gr * .55), m), np.array(kol) * k)
    for _ in range(int(7 + gr)): u, a, b = r.uniform(-.85, .85), *sorted(r.uniform(.03, .97, 2)); s = [A + (B - A) * t + n * gr * (u + .08 * r.standard_normal()) for t in np.linspace(a, b, 4)]; warstwa(np.minimum(lin(s, .5), m), np.array(kol) * r.choice([.34, .45, 1.45]))
    warstwa(lin(ob + [ob[0]], .9), (14, 13, 12)); return n
for i in range(6):
    x, h, p, g = 48 * i + 24, r.uniform(40, 66), r.uniform(-7, 7), r.uniform(4.2, 6.0); kol = np.array([62, 74, 84]) * r.uniform(.78, 1.05); T = (x + p, 88 - h); n = pien((x, 88), T, g, kol)
    e = np.zeros((H * Q, W * Q), np.uint8); cv2.ellipse(e, (int(T[0] * Q), int(T[1] * Q)), (int(g * Q), int(g * .5 * Q)), 0, 0, 360, 255, -1, cv2.LINE_AA); warstwa(e, kol * 1.5); cv2.ellipse(e, (int(T[0] * Q), int(T[1] * Q)), (int(g * .5 * Q), int(g * .24 * Q)), 0, 0, 360, 0, -1, cv2.LINE_AA)
    k = np.zeros_like(e); cv2.ellipse(k, (int(T[0] * Q), int(T[1] * Q)), (int(g * Q), int(g * .5 * Q)), 0, 0, 360, 255, Q, cv2.LINE_AA); warstwa(k, (14, 13, 12))
    m = np.zeros_like(e); cv2.ellipse(m, (int(x * Q), int(86 * Q)), (int(g * 1.5 * Q), int(g * Q)), 0, 0, 360, 255, -1, cv2.LINE_AA); warstwa((cv2.GaussianBlur(m, (0, 0), 5) * .75).astype(np.uint8), (26, 36, 34))   # mokra, omszała stopa
for i in range(3): y = 106 + 20 * i; pien((5, y + r.uniform(-1, 1)), (283, y + r.uniform(-1, 1)), 4.6, np.array([52, 63, 72]) * r.uniform(.8, 1))
a = cv2.resize(np.dstack([O[..., :3] * O[..., 3:] / 255, O[..., 3]]), (W, H), interpolation=cv2.INTER_AREA); a[..., :3] = np.where(a[..., 3:] > 1, a[..., :3] / np.maximum(a[..., 3:], 1) * 255, 0)
cv2.imwrite(sys.argv[1] + '/kolki.webp', np.clip(a, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
