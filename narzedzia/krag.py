# v815: portal Bagna „Krąg Topielców” (pomysł i obrazki Sala). python3 krag.py <folder z krag_oko.jpeg i krag_woda.jpeg> <folder grafika>
# Flow nie chciał zrobić filmów, więc ruch powstaje z samych obrazków: ręce i głowy skręcają się wokół stawów, woda ścieka, źrenica pęka.
# krag-luk.webp 8×6 klatek 338×380 (pętla 4 s, bez źrenicy), krag-gardlo.webp 8×2 klatek 160×276, krag-zrenica.webp, krag-woda.webp (dwie warstwy: sama woda, woda pod łukiem), krag-rece.webp (11 rąk 60×130)
import cv2, numpy as np, sys
from PIL import Image
WE, WY = sys.argv[1], sys.argv[2]; rng = np.random.default_rng(7)
KAT = 0.27; X0, X1, Y0, Y1 = 120, 1372, 568, 1975   # wycinek łuku w pełnej skali
def klucz(n):
    a = cv2.imread(f'{WE}/{n}.jpeg').astype(np.float32); b, g, r = cv2.split(a); m = np.maximum(r, b); al = np.clip(1 - (g - m - 16) / 64, 0, 1)
    al = np.where(cv2.erode(al, np.ones((3, 3))) > 0, al, 0); g = np.minimum(g, m + 5); return np.dstack([b, g, r]), al
def zapisz(rgb, al, n, q=86):   # rgb już pomnożone przez al
    c = rgb / np.maximum(al[..., None], 1e-3); o = np.dstack([c[..., ::-1], al * 255]); Image.fromarray(np.clip(o, 0, 255).astype(np.uint8), 'RGBA').save(f'{WY}/{n}.webp', quality=q, alpha_quality=90, method=6)
oko, aO = klucz('krag_oko'); woda, aW = klucz('krag_woda'); H, W = aO.shape; YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
# linia, na której ciała stoją w wodzie (x, y)
LIN = [(120, 1862), (145, 1866), (152, 1935), (244, 1937), (256, 1968), (420, 1968), (470, 1950), (532, 1946), (546, 1916), (592, 1908), (622, 1872), (730, 1888), (800, 1886), (872, 1868), (902, 1852), (916, 1906), (1000, 1913), (1008, 1940), (1078, 1946), (1168, 1946), (1177, 1968), (1226, 1968), (1238, 1946), (1330, 1941), (1338, 1896), (1372, 1880)]
lin = np.interp(np.arange(W), [p[0] for p in LIN], [p[1] for p in LIN])
# oko: ciemniejsze i brudne, żeby nie świeciło jak lampa; źrenica osobno
EX, EY, EA, EB = 765, 1378, 292, 508; ro = np.hypot((XX - EX) / EA, (YY - EY) / EB)
szar = oko.max(2) - oko.min(2); mo = cv2.GaussianBlur(np.where((ro < 1.0) & ((oko[..., 2] > oko[..., 0] + 14) | (oko.mean(2) > 150)), 1, 0).astype(np.float32), (0, 0), 2)
PX, PY, PR = 757, 1352, 61
zr = np.clip(PR + 0.5 - np.hypot(XX - PX, YY - PY), 0, 1); zrC = oko.copy()
m8 = (np.hypot(XX - PX, YY - PY) < PR + 7).astype(np.uint8); sm = cv2.resize(np.clip(oko, 0, 255).astype(np.uint8), None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA); sm = cv2.inpaint(sm, cv2.resize(m8, (sm.shape[1], sm.shape[0]), interpolation=cv2.INTER_NEAREST), 9, cv2.INPAINT_TELEA)
z = cv2.GaussianBlur(m8.astype(np.float32), (0, 0), 3)[..., None]; oko = oko * (1 - z) + cv2.resize(sm, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32) * z
mo = np.maximum(mo, cv2.GaussianBlur((np.hypot(XX - PX, YY - PY) < PR + 14).astype(np.float32), (0, 0), 2))
def brud(c): return c * (1 - mo[..., None]) + mo[..., None] * (c * np.array([.66, .74, .82], np.float32) * (1.0 - 0.42 * np.clip(ro, 0, 1) ** 2.4)[..., None])
oko = brud(oko)
# --- łuk: ruch ---
#      staw,          koniec,       promień, stopnie, okresy, faza, szarpie
CZL = [((372, 852), (228, 968), 58, 13, 2, .1, 1), ((1205, 935), (1290, 1115), 50, 11, 1, .55, 1), ((262, 1450), (204, 1615), 48, 12, 2, .4, 1), ((1252, 1368), (1338, 1475), 44, 12, 1, .8, 1),
       ((930, 905), (922, 1075), 38, 7, 1, .3, 0), ((505, 745), (605, 835), 42, 4, 1, .7, 0), ((325, 1398), (205, 1330), 82, 6, 1, .2, 0), ((1048, 735), (1155, 775), 66, 7, 1, .6, 0), ((1092, 1048), (1068, 935), 62, 7, 2, .9, 0),
       ((392, 1712), (350, 1600), 66, 6, 1, .45, 0), ((432, 1005), (482, 1135), 38, 6, 2, .15, 0), ((1205, 975), (1085, 895), 40, 9, 2, .35, 1), ((1168, 1822), (1192, 1715), 66, 6, 1, .75, 0), ((770, 665), (745, 875), 40, 5, 1, .05, 0),
       ((562, 700), (530, 612), 48, 7, 1, .5, 0), ((1062, 1195), (1060, 1365), 36, 6, 1, .25, 0), ((430, 1190), (418, 1395), 30, 7, 3, .6, 0), ((1185, 1395), (1095, 1540), 32, 5, 3, .2, 0), ((360, 1150), (340, 1270), 34, 5, 1, .85, 0), ((210, 780), (165, 760), 1, 0, 1, 0, 0)][:-1]
SK = 0.5; h2, w2 = int((Y1 - Y0) * SK), int((X1 - X0) * SK)
cut = np.clip(lin[None, :] - YY + 1, 0, 1); cut[1780:, 1343:] = 0; cut[1840:, :136] = 0; aL = aO * cut; sub = lambda t: cv2.resize(t[Y0:Y1, X0:X1], (w2, h2), interpolation=cv2.INTER_AREA)
bL, alL = sub(oko * aL[..., None]), sub(aL); gy, gx = np.mgrid[0:h2, 0:w2].astype(np.float32)
P2 = lambda p: np.array([(p[0] - X0) * SK, (p[1] - Y0) * SK], np.float32); wagi = []
for s, k, r, *_ in CZL:
    s, k = P2(s), P2(k); d = k - s; L = np.hypot(*d); d /= L; u = ((gx - s[0]) * d[0] + (gy - s[1]) * d[1]) / L; v = -(gx - s[0]) * d[1] + (gy - s[1]) * d[0]; t = np.clip(u, 0, 1); t = t * t * (3 - 2 * t)
    kon = np.exp(-np.clip(u - 1.02, 0, None) ** 2 * (L / (r * SK * 1.1)) ** 2); wagi.append(t * kon * np.exp(-(v / (r * SK)) ** 4))
STR = [(478, 940, 1240), (612, 880, 1060), (676, 760, 960), (826, 850, 950), (975, 1000, 1150), (1020, 1210, 1430), (1088, 1480, 1700), (1250, 1580, 1840), (390, 1420, 1640), (560, 1000, 1110), (232, 975, 1075), (1292, 1115, 1235), (204, 1620, 1720), (1336, 1478, 1610), (300, 1780, 1860), (1012, 1700, 1900)]
N = 48; ark = []
def ruch(q, n, f, sz):
    a = np.sin(2 * np.pi * (n * q + f)) + 0.35 * np.sin(2 * np.pi * (2 * n * q + f * 1.7 + .2))
    if sz: o = max(0, np.sin(2 * np.pi * (q + f))) ** 6; a += o * 0.75 * np.sin(2 * np.pi * (9 * q + f))   # chwila szarpania
    return a
for i in range(N):
    q = i / N; dx = np.zeros((h2, w2), np.float32); dy = dx.copy()
    for (s, k, r, st, n, f, sz), wg in zip(CZL, wagi):
        th = -np.deg2rad(st) * ruch(q, n, f, sz) * wg; s = P2(s); rx, ry = gx - s[0], gy - s[1]; c, S = np.cos(th), np.sin(th); dx += rx * c - ry * S - rx; dy += rx * S + ry * c - ry
    odd = 1.6 * np.sin(2 * np.pi * (q + .1)) * np.clip((h2 - gy) / h2, 0, 1); dy += odd   # całość ciężko oddycha
    M = lambda t: cv2.remap(t, gx + dx, gy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT); c, a = M(bL), M(alL)
    s1 = np.zeros((h2, w2), np.float32)
    for j, (x, ya, yb) in enumerate(STR):   # ścieka brudna woda
        for kk in range(3):
            u = (q * (2 + j % 2) + kk / 3 + j * .37) % 1; y = ya + (yb - ya) * u * u; dl = 16 + 60 * u; x2 = x + 3 * np.sin(y * .03 + j); al = min(1, 5 * u, 5 * (1 - u))
            t = np.zeros_like(s1); cv2.line(t, tuple(int(v * 16) for v in P2((x2, max(ya, y - dl)))), tuple(int(v * 16) for v in P2((x2, y))), float(al), 2 if j % 3 else 3, cv2.LINE_AA, 4) if al > .05 else None; s1 = np.maximum(s1, t)
    s1 = cv2.GaussianBlur(s1, (0, 0), .7) * .62; c = c * (1 - s1[..., None]) + np.array([142, 146, 128], np.float32) * s1[..., None]; a = a + (1 - a) * s1
    ark.append((cv2.resize(c, (338, 380), interpolation=cv2.INTER_AREA), cv2.resize(a, (338, 380), interpolation=cv2.INTER_AREA)))
sklej = lambda ks, kol: (np.vstack([np.hstack([k[0] for k in ks[i:i + kol]]) for i in range(0, len(ks), kol)]), np.vstack([np.hstack([k[1] for k in ks[i:i + kol]]) for i in range(0, len(ks), kol)]))
zapisz(*sklej(ark, 8), 'krag-luk', 78)
# --- źrenica (osobno, śledzi bohatera) ---
c = zrC * zr[..., None]; w = slice(PY - 66, PY + 66), slice(PX - 66, PX + 66); zapisz(cv2.resize(c[w] * np.array([.8, .85, .9], np.float32), (44, 44), interpolation=cv2.INTER_AREA), cv2.resize(zr[w], (44, 44), interpolation=cv2.INTER_AREA), 'krag-zrenica', 92)
# --- źrenica pęka i rozwiera się w gardło: 16 klatek ---
OX0, OY0, OW, OH = 469, 868, 592, 1022; oy, ox = np.mgrid[0:OH // 2, 0:OW // 2].astype(np.float32); ox = ox * 2 + OX0; oy = oy * 2 + OY0
NK = 26; kat = np.sort((np.arange(NK) + rng.uniform(-.38, .38, NK)) / NK * 2 * np.pi); zab = np.where(np.arange(NK) % 2, rng.uniform(.10, .30, NK), rng.uniform(-.13, -.02, NK)); gr = rng.uniform(.5, 1.5, NK)
per = lambda th, w: np.interp(th, np.r_[kat - 2 * np.pi, kat, kat + 2 * np.pi], np.r_[w, w, w]); szum = cv2.GaussianBlur(rng.normal(0, 1, (OH // 2, OW // 2)).astype(np.float32), (0, 0), 2.2); szum /= szum.std()
KR = [(k, rng.uniform(.28, .62), rng.normal(0, 1, 7)) for k in kat[1::2]] + [(rng.uniform(0, 6.28), rng.uniform(.2, .4), rng.normal(0, 1, 7)) for _ in range(5)]
kl = []; ND = 16
for i in range(ND):
    q = i / (ND - 1); q = min(1, .5 * np.clip(q / .34, 0, 1) ** 1.6 + .5 * np.clip((q - .5) / .4, 0, 1) ** 1.4 + .03 * np.sin(q * 9) * (q < 1))   # dwa szarpnięcia
    a, b, cy, cx = PR * .62 + (196 - PR * .62) * q, PR * .62 + (418 - PR * .62) * q, PY + (1452 - PY) * q, PX + 5 * q
    dx, dy = (ox - cx) / a, (oy - cy) / b; th = np.arctan2(dy, dx) % (2 * np.pi); jag = min(1, q * 2.2); R = 1 + per(th, zab) * jag + .012 * szum * jag; e = (np.hypot(dx, dy) / R - 1) * np.minimum(a, b) ; gb = (PR * .42 + 16 * q) * (1 + (per(th, gr) - 1) * jag * .8)
    dziura = np.clip(.5 - e / 2.4, 0, 1); tecz = np.clip(.5 + (gb - e) / 2.4, 0, 1); kon1 = np.exp(-(e / 5.5) ** 2); kon2 = np.exp(-((e - gb) / 4.5) ** 2)
    pr = .5 + .5 * np.sin(th * 58 + 1.4 * szum); t = np.clip(e / np.maximum(gb, 1), 0, 1); kol = (np.array([38, 62, 104], np.float32) * (.62 + .5 * pr[..., None]) * (1.05 - .45 * t[..., None]))
    gl = np.clip(-e / 95, 0, 1); fal = np.clip(1 - gl, 0, 1) ** 2.2 * (.5 + .5 * np.sin(-e * .23 + 2.2 * szum * .35 + 2 * np.sin(th * 3))); srod = np.array([14, 15, 27], np.float32) * (fal * 1.7 * min(1, q * 1.5))[..., None]   # fałdy w głębi, prawie czarne
    c = kol * (1 - dziura[..., None]) + srod * dziura[..., None]; al = np.maximum(tecz, dziura); c = c * (1 - np.maximum(kon1 * .9, kon2 * .92)[..., None]); al = np.maximum(al, kon2 * .92)
    p = np.zeros((OH // 2, OW // 2), np.float32); jas = p.copy()
    for k0, dl, s in KR:
        o = lambda r, k: np.array([cx + np.cos(k) * a * r, cy + np.sin(k) * b * r]); r0 = 1 + float(per(np.array([k0 % 6.283]), zab)[0]) * jag - .03; pk = [o(r0 + dl * jag * q ** .6 * j / 7, k0 + .045 * s[:j].sum()) for j in range(8)]
        for j in range(7):
            A, B = [tuple(int(v * 16) for v in ((P - np.array([OX0, OY0])) / 2)) for P in (pk[j], pk[j + 1])]; g = max(1, int(round((4.6 * (1 - j / 7) ** 1.2) * min(1, .4 + q))))
            cv2.line(p, A, B, 1., g, cv2.LINE_AA, 4); cv2.line(jas, (A[0] + 26, A[1] + 20), (B[0] + 26, B[1] + 20), 1., 1, cv2.LINE_AA, 4)
    if q > .06: poza = np.clip(e / 2 - .2, 0, 1); p *= poza; jas = jas * poza * .4 * (1 - p); c = c * (1 - p[..., None]) + np.array([12, 10, 16], np.float32) * p[..., None]; al2 = np.maximum(al, p); c = c * (al / np.maximum(al2, 1e-3))[..., None] + np.array([12, 10, 16], np.float32) * (1 - al / np.maximum(al2, 1e-3))[..., None]; al = al2; c = c * (1 - (jas * (al < .5))[..., None]) + np.array([150, 176, 190], np.float32) * (jas * (al < .5))[..., None]; al = np.maximum(al, jas)
    al = al * np.clip((1.0 - np.hypot((ox - EX) / EA, (oy - EY) / EB)) * 26, 0, 1); c = c * al[..., None]; kl.append((cv2.resize(c, (160, 276), interpolation=cv2.INTER_AREA), cv2.resize(al, (160, 276), interpolation=cv2.INTER_AREA)))
zapisz(*sklej(kl, 8), 'krag-gardlo', 90)
# --- ręce z tafli: (x lewy, y górny, x prawy, linia wody) ---
RECE = [(196, 1758, 308, 1952), (384, 1736, 468, 1866), (462, 1650, 626, 1914), (582, 1776, 728, 1980), (832, 1706, 968, 1878), (988, 1662, 1106, 1930), (1152, 1766, 1254, 1974), (1356, 1798, 1430, 1920), (420, 1986, 534, 2034), (892, 1972, 1062, 2032)]
maska = np.zeros((H, W), np.float32); rk = []
jas = np.clip((woda.mean(2) - 62) / 26, 0, 1)
for (xa, ya, xb, yb) in RECE:
    m = np.zeros((H, W), np.uint8); m[ya:yb, xa:xb] = 1; r = (woda.mean(2) > 74) & (m > 0); r = cv2.morphologyEx(r.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(r); j = 1 + np.argmax(st[1:, 4]); r = (lb == j).astype(np.uint8); r = cv2.dilate(r, np.ones((9, 9), np.uint8)) & m   # z czarnym konturem
    al = cv2.GaussianBlur(r.astype(np.float32), (0, 0), 1.4) * aW; al[yb:] = 0; maska = np.maximum(maska, cv2.dilate(r, np.ones((9, 9), np.uint8)).astype(np.float32))
    x0 = (xa + xb) // 2 - 130 + 200; pw = lambda t: np.pad(t, [(0, 0), (200, 200)] + [(0, 0)] * (t.ndim - 2))[yb - 490:yb, x0:x0 + 260]; cz, ca = pw(woda * al[..., None]), pw(al); rk.append((cv2.resize(cz, (70, 132), interpolation=cv2.INTER_AREA), cv2.resize(ca, (70, 132), interpolation=cv2.INTER_AREA)))
print('rece (x, linia wody):', [((a + c) // 2, d) for a, b, c, d in RECE]); zapisz(*sklej(rk + [rk[0]] * 0, 10), 'krag-rece', 90)
# --- woda: bez rąk; druga warstwa z kręgami pod łukiem ---
KX0, KX1, KY0, KY1 = 20, 1492, 1800, 2126; woda = np.where((cv2.erode(aW, np.ones((5, 5))) > .95)[..., None], woda, np.array([30, 28, 28], np.float32)); w4 = cv2.resize(np.clip(woda, 0, 255).astype(np.uint8), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); m4 = cv2.resize(maska, (w4.shape[1], w4.shape[0])) > .2
wc = cv2.inpaint(w4, m4.astype(np.uint8), 7, cv2.INPAINT_TELEA).astype(np.float32); al = aW.copy(); obr = cv2.morphologyEx((aW > .5).astype(np.uint8)[1700:], cv2.MORPH_OPEN, np.ones((41, 41), np.uint8)); pl = np.zeros((H, W), np.float32); pl[1700:] = cv2.GaussianBlur(cv2.dilate(obr, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.2); gora = np.interp(np.arange(W), [0, 300, 330, 1130, 1260, 1340, W], [1870, 1848, 1816, 1822, 1846, 1870, 1880]); al = np.where((YY > gora[None] ), np.maximum(pl, aW * (YY > 1990)), 0) * 1.
wc = cv2.resize(wc, (W, H), interpolation=cv2.INTER_CUBIC); A = (wc * al[..., None], al); pod = np.clip((YY - lin[None] - 2) / 5, 0, 1) * aO * (al > .02) * (1 - cv2.GaussianBlur(cv2.dilate(maska, np.ones((15, 15))) * ((YY > 1980) | (XX > 1340)), (0, 0), 3)) * np.clip((XX - 100) / 40, 0, 1); B = (A[0] * (1 - pod[..., None]) + oko * pod[..., None], np.maximum(al, pod))
wk = []
for c, a in (A, B): t = slice(KY0, KY1), slice(KX0, KX1); wk.append((cv2.resize(c[t], (442, 98), interpolation=cv2.INTER_AREA), cv2.resize(a[t], (442, 98), interpolation=cv2.INTER_AREA)))
zapisz(*sklej(wk, 1), 'krag-woda', 90)
# --- bryzgi wody z arkusza Sala (krag_arkusz.jpeg): dwie korony przy oku, krag-bryzg.webp 2 klatki 84×64 ---
ark8 = cv2.imread(f'{WE}/krag_arkusz.jpeg').astype(np.float32); kk = ark8.shape[1] / 2000; br = []
for x0, y0, x1, y1 in ((1667, 556, 1704, 602), (1777, 556, 1834, 602)):
    c = ark8[int(y0 * kk) * 1:int(y1 * kk), int(x0 * kk):int(x1 * kk)]; c = cv2.resize(c, None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC); b, g, r = cv2.split(cv2.GaussianBlur(c, (0, 0), 1.2)); oczne = ((r - b > 26) & (r > 95)) | (b + g + r > 560); m = 1 - cv2.morphologyEx(oczne.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); n, lb, st, _ = cv2.connectedComponentsWithStats(m); m = np.isin(lb, [i for i in range(1, n) if st[i, 4] > 60]).astype(np.float32)
    h, w = m.shape; gx1, gy1 = np.meshgrid(np.linspace(-1, 1, w), np.linspace(0, 1, h)); m *= np.clip((1.02 - np.hypot(gx1 * .92, np.clip(gy1 - .72, 0, None) / .28)) * 5, 0, 1)   # dół zlewa się z wodą
    m = cv2.GaussianBlur(m, (0, 0), 1.3); s = min(168 / w, 128 / h); c, m = [cv2.resize(t, None, fx=s, fy=s, interpolation=cv2.INTER_AREA) for t in (np.clip(c * .3 + c.mean(2, keepdims=True) * .7, 0, 190) * m[..., None], m)]
    C, A2 = np.zeros((128, 168, 3), np.float32), np.zeros((128, 168), np.float32); oxx = (168 - c.shape[1]) // 2; C[128 - c.shape[0]:, oxx:oxx + c.shape[1]] = c; A2[128 - c.shape[0]:, oxx:oxx + c.shape[1]] = m; br.append((cv2.resize(C, (84, 64), interpolation=cv2.INTER_AREA), cv2.resize(A2, (84, 64), interpolation=cv2.INTER_AREA)))
zapisz(*sklej(br, 2), 'krag-bryzg', 92)
