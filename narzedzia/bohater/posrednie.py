"""v744 (Sal: „podkręć, żeby było jeszcze płynniej”): klatki pośrednie między pozami z Gemini.
Każda poza powstała na wzór manekina, więc wiadomo, gdzie są jej stawy i miecz. Klatka pośrednia to szkielet w pół drogi i rysunek bliższej pozy
przegięty za tym szkieletem: ciało i płaszcz miękko, miecz z dłońmi sztywno na wierzchu. Nic się nie rozmazuje i miecz pozostaje prosty.
python3 posrednie.py <wynik.webp> <wynik.json> [podglad.png]   plan par niżej (PARY)"""
import sys, os, json, re, numpy as np, cv2
from PIL import Image
kat = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, kat); G = os.path.join(kat, '../../grafika/')
import manekin_piec as mp; mc = mp.mc
import manekin_dobycie as md
import manekin_bieg as bg
import manekin_bieg_plecy as bp
import manekin_upadek as mu   # v767: pozy leżące, stawy podane wprost
CM = 200 / 172
KOL = [('B', 0), ('A', 0), ('B', 1), ('A', 1), ('B', 2), ('A', 2), ('A', 3), ('B', 3), ('A', 4), ('B', 4), ('A', 5), ('B', 5)]
KAM = {'b': 105, 'g': 30, 'd': 150}; KAM_E = {'b': 105, 'g': 20, 'd': 160}   # KAM_E: bieg jest widziany bardziej na wprost
SER = {'b': dict(w=1.07, n=10, p={}), 'g': dict(w=.97, n=13, p={'B0': (10,), 'A0': (-14,), 'B1': (-4,), 'A5': (-6,)}), 'd': dict(w=.97, n=15, p={'B2': (-12,), 'A2': (-12,), 'A5': (-8,)})}
OBS = dict(w=1.03, n=10, p={})
def ark():
    s = open(os.path.join(kat, '../../gra/boh-flow.js'), encoding='utf8').read(); o = {}
    for m in re.finditer(r"plik: '([^']+)', k: \{([^}]*)\}", s):
        if m.group(1) in ('bohater-zar.webp', 'bohater-chod-laduje.webp'): continue   # v752: to żar na ostrzu, te same nazwy póz
        for k, v in re.findall(r"(\w+):\[([^\]]+)\]", m.group(2)): o[k] = (m.group(1), [float(x) for x in v.split(',')])
    return o
ARK = ark(); OBR = {}; import manekin_chod_laduje as cl
if os.path.exists(kat + '/chod_laduje_pozy.webp'): ARK.update({k: ('../narzedzia/bohater/chod_laduje_pozy.webp', v) for k, v in json.load(open(kat + '/chod_laduje_pozy.json')).items()})   # v758: całe pozy chodu są tylko materiałem, do gry idą same nogi
def poza(k):   # obraz (RGBA float), kotwica w pikselach, układ manekina i jego skala
    pl, (x, y, w, h, ax, ay, m) = ARK[k]
    if pl not in OBR: OBR[pl] = np.asarray(Image.open(G + pl).convert('RGBA')).astype(np.float32)
    im = OBR[pl][int(y):int(y + h), int(x):int(x + w)].copy(); kier = k[1]
    if k[0] == 's':
        n, i = KOL[int(k[2:])]; q = (mc.A if n == 'A' else mc.B)[i]; naz = {'b': 'bok', 'g': 'gora', 'd': 'dol'}[kier]; q = {**q, 'm': mc.INACZEJ.get((naz, 'AB'.index(n), i), q['m'])}; S = SER[kier]; dy = S['p'].get(n + str(i), (0,))[0]; return im, np.array([ax * w, ay * h]), q, S['w'], S['n'] - dy, kier
    if k[0] == 'o': i = int(k[1:]); q = mp.obrot(30 * i - (360 if i > 6 else 0)); return im, np.array([ax * w, ay * h]), q, OBS['w'], OBS['n'] - OBS['p'].get(k, 0), 'b'
    if k[0] in 'mc': return im, np.array([ax * w, ay * h]), mp.ZEST[('mocny' if k[0] == 'm' else 'ciezki') + {'b': 'Bok', 'g': 'Gora', 'd': 'Dol'}[kier]][int(k[2:])], 1.03, 10, kier   # v745
    if k[0] == 'q': return im, np.array([ax * w, ay * h]), {**cl.KROKI[int(k[2:])], 'm': cl.OSTRZE[{'b': 'bok', 'g': 'gora', 'd': 'dol'}[kier]]}, 1.03, 10, kier
    if k[0] == 'h': import manekin_blok as mb; return im, np.array([ax * w, ay * h]), dlonie(mb.BLOK['bdg'.index(kier) + 3 * int(k[2:])]), 1.03, 10, kier   # v759
    if k[0] == 'e': return im, np.array([ax * w, ay * h]), dlonie(bg.pozy({'b': 'bok', 'g': 'gora', 'd': 'dol'}[kier])[int(k[2:])]), 1.03, 10, kier   # v760: bieg z mieczem nisko
    if k[0] == 'y': return im, np.array([ax * w, ay * h]), dlonie(bp.pozy({'b': 'bok', 'g': 'gora', 'd': 'dol'}[kier])[int(k[2:])]), 1.03, 10, kier   # v762: zwykły bieg, miecz na plecach
    if k[0] == 't': import manekin_akcje as ma; return im, np.array([ax * w, ay * h]), dlonie(ma.pozy({'b': 'bok', 'g': 'gora', 'd': 'dol'}[kier])[int(k[2:])]), 1.03, 10, kier   # v762: oberwanie, rzut, mikstura
    if k[0] == 'x': import manekin_moce as mv; return im, np.array([ax * w, ay * h]), dlonie(mv.pozy({'b': 'bok', 'g': 'gora', 'd': 'dol'}[kier])[int(k[2:])]), 1.03, 10, kier   # v763: szarża, klątwa, Wir
    if k[0] == 'k': import manekin_ognisko as mo; return im, np.array([ax * w, ay * h]), dlonie(mo.POZY[int(k[2:])]), 1.03, 10, kier   # v765: podnoszenie, siadanie
    if k[0] == 'z': return im, np.array([ax * w, ay * h]), dlonie(mu.pozy({'b': 'bok', 'g': 'gora', 'd': 'dol'}[kier])[int(k[2:])]), 1.03, 10, kier   # v767: upadek
    if k[0] == 'w':   # v757: wyciąganie zza pleców; obie dłonie zawsze podane osobno, żeby kości były w tej samej kolejności
        return im, np.array([ax * w, ay * h]), dlonie(md.pozy({'b': 'bok', 'g': 'gora', 'd': 'dol'}[kier])[int(k[2:])]), 1.03, 10, kier
    q = mp.ZEST['pchDol'][int(k[2]) + (3 if k[0] == 'u' else 0)]; return im, np.array([ax * w, ay * h]), q, 1.03, 10, kier
def dlonie(q):
    d, m = np.array(q['d'], float), mc.jed(np.array(q['m'], float)); return {**q, 'pw': tuple(q.get('pw', d + m * 5)), 'lw': tuple(q.get('lw', d - m * 7)), 'lp': tuple(q.get('lp', (.75, -.15, -1)))}
KOLEJ = ['udoL', 'rekaL', 'udoP', 'rekaP', 'tulow', 'szyja', 'glowa', 'but', 'dlon', 'rekojesc', 'jelec', 'ostrze']
def srodek(q1, q2, f):   # układ w pół drogi; miecz obraca się po łuku
    o = {}
    if 'st' in q1 or 'st' in q2:   # v767: upadek: punkty całego szkieletu w pół drogi, miecz jak zwykle po łuku
        a, b = mc.jed(np.array(q1['m'], float)), mc.jed(np.array(q2['m'], float)); th = np.arccos(np.clip(a @ b, -1, 1)); m = a if th < .02 else (np.sin((1 - f) * th) * a + np.sin(f * th) * b) / np.sin(th)
        return {'C': [(x[0] * (1 - f) + y[0] * f, x[1] * (1 - f) + y[1] * f, *x[2:]) for x, y in zip(*(sorted(mc.czesci(dlonie(q))[0], key=lambda c: KOLEJ.index(c[4])) for q in (q1, q2)))], 'm': tuple(m), 'd': tuple(np.array(q1['d'], float) * (1 - f) + np.array(q2['d'], float) * f)}
    if 'lw' in q1 or 'lw' in q2:
        q1, q2 = dlonie(q1), dlonie(q2)
        for k in ('pw', 'lw', 'lp'): o[k] = tuple(np.array(q1[k], float) * (1 - f) + np.array(q2[k], float) * f)
    for k in ('L', 'P', 'b', 't', 'd'): o[k] = tuple(np.array(q1[k], float) * (1 - f) + np.array(q2[k], float) * f)
    for k in ('skB', 'skR', 'g'): o[k] = q1[k] * (1 - f) + q2[k] * f
    if 'bieg' in q1 and 'bieg' in q2: o['bieg'] = 1
    a, b = mc.jed(np.array(q1['m'], float)), mc.jed(np.array(q2['m'], float)); th = np.arccos(np.clip(a @ b, -1, 1)); o['m'] = tuple(a if th < .02 else (np.sin((1 - f) * th) * a + np.sin(f * th) * b) / np.sin(th)); return o
def kosci(q, sk, niz):   # odcinki 2D od kotwicy: [(a, b, promień)], miecz osobno
    global WAGI; WAGI = []; C = sorted(mc.czesci(q)[0], key=lambda c: KOLEJ.index(c[4]) if c[4] in KOLEJ else 99); r = lambda p: np.array([p @ mc.R0, -(p @ mc.G)]) * CM * sk + (0, -niz); L = []; tul = []
    for a, b, r1, r2, n in C:
        if n == 'tulow': tul.append((a, b)); continue
        if n in ('rekojesc', 'jelec', 'ostrze', 'dlon', 'butelka'): continue
        L.append((r(a), r(b), (r1 + r2) / 2 * CM * sk)); WAGI.append(n)
    bi, ba = tul[1]; L.append((r(bi), r(ba), 17 * CM * sk)); WAGI.append('tulow'); hd = np.array(q['d'], float); m = mc.jed(np.array(q['m'], float)); return L, (r(hd - m * 14), r(hd + m * 105)), r(hd + m * 13)
def odl(P, a, b):
    ab = b - a; t = np.clip(((P - a) @ ab) / max(1e-6, ab @ ab), 0, 1); return np.linalg.norm(P - a - t[..., None] * ab, axis=-1)
def metal(im): c = im[..., :3]; return (c.max(-1) - c.min(-1) < 34) & (c.mean(-1) > 88) & (im[..., 3] > 120)
# v757: to, co miecz zasłaniał, bierze się z sąsiedniej pozy, gdzie widać twarz, futro albo plecy; dopasowanie po rysunku wokół dziury
DAWCA = {'zb1': 'zb2', 'zd1': 'zd2', 'zb0': 'sb0', 'wb3': 'wb2', 'wb4': 'wb5', 'wd4': 'wd3', 'wd5': 'wd3', 'wg2': 'wg3', 'wg3': 'wg4', 'wg5': 'wg4', 'xd1': 'xd0', 'xd0': 'xd1', 'xd4': 'xd2', 'xd5': 'xd3', 'sd0': 'xd2', 'xb2': 'xb4', 'xb3': 'xb0'}; SZER = {'wg2': 5}
def zalataj(cialo, dz, M, kd):
    D = poza(kd)[0]; al = cialo[..., 3] > 128; n, lab, st, _ = cv2.connectedComponentsWithStats((dz & cv2.dilate((al & ~dz).astype(np.uint8), np.ones((5, 5))).astype(bool) | (dz & al)).astype(np.uint8))
    for i in range(1, n):
        x, y, w, h, ile = st[i]
        if ile < 12: continue
        for y0 in range(y, y + h, 40):   # po kawałku, bo głowa i tułów przesuwają się różnie
            Y0, Y1, X0, X1 = max(0, y0 - 14), min(dz.shape[0], y0 + 54), max(0, x - 14), min(dz.shape[1], x + w + 14); ok = (al & ~dz)[Y0:Y1, X0:X1]
            if ok.sum() < 60: continue
            wz = cialo[Y0:Y1, X0:X1, :3][ok]; naj = (1e18, 0, 0); hD, wD = D.shape[:2]; yy, xx = np.where(ok); sr = [(cialo.shape[1] - D.shape[1]) // 2, 0]
            if ok.sum() > 900: j = np.random.default_rng(1).choice(len(yy), 900, False); yy, xx, wz = yy[j], xx[j], wz[j]
            for dy in range(-90, 91, 2):
                for dx in range(-90, 91, 2):
                    a, b = yy + Y0 + dy, xx + X0 + dx; q = (a >= 0) & (a < hD) & (b >= 0) & (b < wD)
                    if q.mean() < .8: continue
                    v = D[a[q], b[q]]; e = (np.abs(v[:, :3] - wz[q]).mean(1) * (v[:, 3] > 128) + 90 * (v[:, 3] <= 128)).mean() + 60 * (1 - q.mean())
                    if e < naj[0]: naj = (e, dy, dx)
            e, dy, dx = naj; yy, xx = np.where(lab == i); q = (yy >= y0) & (yy < y0 + 40); yy, xx = yy[q], xx[q]; a, b = yy + dy, xx + dx; q = (a >= 0) & (a < hD) & (b >= 0) & (b < wD)
            if e > 48: continue
            v = D[a[q], b[q]]; t = v[:, 3] > 128; cialo[yy[q][t], xx[q][t], :3] = v[t, :3]; cialo[yy[q][t], xx[q][t], 3] = 255
# v762: w pozach t… Gemini odszedł od manekina, więc miecz i dłonie są zmierzone na rysunku (akcje_dlonie.json: m: chwyt i czubek, l: lewy nadgarstek, e: lewy łokieć, f: odcinek sztywny: flaszka albo pięść)
UKL = json.load(open(os.path.join(kat, 'akcje_dlonie.json'))); DEL = {}
def rece(L, dl, dp, de=None):   # nadgarstek o całe przesunięcie, łokieć o połowę
    o = list(L); de = dl / 2 if de is None else de
    for n, d in (('rekaL', dl), ('rekaP', dp)):
        i = WAGI.index(n); (a, b, r), (c, e, r2) = o[i], o[i + 1]; x = de if n == 'rekaL' else d / 2; o[i] = (a, b + x, r); o[i + 1] = (c + x, e + d, r2)
    return o
def lokiecP(L, k, an): i = WAGI.index('rekaP'); DLP[k] = np.array(UKL[k]['ep'], float) - an - L[i][1]; return przLP(L, DLP[k])
def przLP(L, d): o = list(L); i = WAGI.index('rekaP'); o[i] = (o[i][0], o[i][1] + d, o[i][2]); o[i + 1] = (o[i + 1][0] + d, o[i + 1][1], o[i + 1][2]); return o
DLP = {}
# v767: Gemini narysował upadek od przodu wyższy niż manekin; ciało (bez miecza) dopasowane: x*sx+dx, y*sy+dy
AFI = {"zd0": [0.887, 1.142, 2.011, 3.349], "zd1": [1.127, 1.151, -1.336, 6.188], "zd2": [0.895, 1.261, 0.823, 10.134], "zd3": [0.952, 0.992, 1.417, 0.796], "zd4": [1.002, 1.046, 0.53, 0.892], "zd5": [0.966, 1.004, 1.497, 2.03]}
def afi(L, v): return [(np.array([a[0] * v[0] + v[2], a[1] * v[1] + v[3]]), np.array([b[0] * v[0] + v[2], b[1] * v[1] + v[3]]), r) for a, b, r in L]
def rozdziel(k):   # ciało bez miecza i sam miecz z dłońmi; ostrze szukane koło miejsca, które wskazuje manekin
    im, an, q, sk, niz, kier = poza(k)
    if PARA_W and 'lw' not in q: q = dlonie(q)
    mc.kamera((KAM_E if k[0] in 'ey' else KAM)[kier]); L, (h, t), jel = kosci(q, sk, niz); L = afi(L, AFI[k]) if k in AFI else L; H, W = im.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); P = np.dstack([xx, yy]) - an.astype(np.float32); me = metal(im).astype(np.float32); naj = (-1, h, t)
    dl = np.linalg.norm(t - h)
    for ob in np.radians(np.arange(-14, 14.1, 2)):
        for px in range(-10, 11, 2):
            c, s = np.cos(ob), np.sin(ob); d = (t - h) / max(1, dl); n = np.array([-d[1], d[0]]); h1 = h + n * px; d1 = np.array([c * d[0] - s * d[1], s * d[0] + c * d[1]]); t1 = h1 + d1 * dl; ile = np.linspace(.2, .98, 60)[:, None] * (t1 - h1) + h1 + an; xi, yi = np.round(ile).astype(int).T; ok = (xi >= 0) & (xi < W) & (yi >= 0) & (yi < H); w = me[yi[ok], xi[ok]].sum() - abs(ob) * 6 - abs(px) * .25
            if w > naj[0]: naj = (w, h1, t1)
    if k in UKL:
        u = np.array(UKL[k]['m'], float).reshape(2, 2) - an; d1 = (u[1] - u[0]) / np.linalg.norm(u[1] - u[0]); naj = (0, u[0] - d1 * 9, u[1]); dl = np.linalg.norm(naj[2] - naj[1])
        DEL[k] = (np.array(UKL[k]['l'], float) - an - L[WAGI.index('rekaL') + 1][1], (np.array(UKL[k]['p'], float) - an if 'p' in UKL[k] else u[0]) - L[WAGI.index('rekaP') + 1][1], *([np.array(UKL[k]['e'], float) - an - L[WAGI.index('rekaL')][1]] if 'e' in UKL[k] else [])); L = rece(L, *DEL[k])
        if 'ep' in UKL[k]: L = lokiecP(L, k, an)   # v763: prawy łokieć na rysunku jest gdzie indziej niż u manekina
    if k[0] in 'yk' or k[0] == 'w' and (int(k[2:]) < 2 or k == 'wd2'): pusty = im.copy(); pusty[..., 3] = 0; return im, pusty, an, q, sk, niz, kier, L, (h, t)   # miecz na plecach rusza się razem z ciałem
    _, h, t = naj; d = (t - h) / max(1, dl); wz = (P - h) @ d; bok = np.abs((P - h) @ np.array([-d[1], d[0]])); skr = min(1, dl / (119 * CM * sk)); kon = dl + 8
    while kon < dl + (95 if k[0] in 'wh' else 40) and (me * ((wz > kon) & (wz < kon + 4) & (bok < (6 if k[0] in 'wh' else 3)))).sum() > 2: kon += 4
    gl = UKL.get(k, {}).get('j', 25 * CM * sk * skr)   # v763: j = ile od początku rękojeści do jelca
    ost = (wz > gl) & (wz < kon) & (bok < (np.minimum(SZER[k], np.maximum(0, kon - wz) * .3 + 1) if k in SZER else 8)); poza_c = np.ones((H, W), bool)
    for a, b, r in L: poza_c &= odl(P, a, b) > r + 5
    uch = (wz > -4) & (wz <= gl) & (bok < UKL.get(k, {}).get('u', 9)); jl = (np.abs((wz - gl - 2 * CM * sk * skr)) < 11) & (bok < 19)
    M = (ost & (poza_c | (cv2.dilate(me, np.ones((3, 3))) > 0))) | uch | (jl & poza_c); M &= im[..., 3] > 0
    ms = cv2.GaussianBlur(M.astype(np.float32), (3, 3), 0); miecz = im.copy(); miecz[..., 3] *= ms
    cialo = im.copy(); pel = (im[..., 3] > 128) & ~M; wyp = cv2.morphologyEx(pel.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))) > 0; dz = cv2.dilate(M.astype(np.uint8), np.ones((3, 3))) > 0
    rgb = cv2.inpaint(im[..., :3].clip(0, 255).astype(np.uint8), ((dz | (im[..., 3] < 60)) * 255).astype(np.uint8), 4, cv2.INPAINT_TELEA).astype(np.float32); cialo[dz, :3] = rgb[dz]; cialo[..., 3] = np.where(M, np.where(wyp, 255, 0), im[..., 3])
    if k in DAWCA: zalataj(cialo, dz, M, DAWCA[k])
    return cialo, miecz, an, q, sk, niz, kier, L, (h, t)
WAG_B = {'flaszka': 60, 'plecy': 40, 'glowa': 40, 'tulow': 3, 'rekaL': .15}
PAM = {}; PARA_W = any(re.search(r'[wheytxkz][bgd]\d', x) for x in sys.argv[1:])   # w tym przebiegu są pozy wyciągania
def przem(im, mx, my):
    p = im.copy(); p[..., :3] *= p[..., 3:] / 255; o = cv2.remap(p, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=0); return o.clip(0, 255)
WYMUS = None   # v788: z którego rysunku robić klatkę, gdy dwa mają się przenikać (siadanie_kloda.py)
def klatka(k1, k2, f):
    zr = WYMUS or (k1 if f <= .5 else k2)
    if zr not in PAM: PAM[zr] = rozdziel(zr)
    A, B = poza(k1), poza(k2); cialo, miecz, an, q, sk, niz, kier, L, (h, t) = PAM[zr]; mc.kamera((KAM_E if k1[0] in 'ey' else KAM)[kier]); q0 = srodek(A[2], B[2], f)
    if 'C' not in q0 and any(np.linalg.norm(np.array(A[2][n][:2]) - np.array(B[2][n][:2])) > (60 if k1[0] in 'ey' else 40) for n in 'LP'):   # nogi zamieniają się miejscami: stopy zostają przy swojej pozie, rusza się reszta
        for n in 'LP': q0[n] = q[n]
        q0['skB'] = q['skB']; q0['b'] = tuple(np.array(q['b'], float) * .8 + np.array(q0['b']) * .2)
    s0, n0 = A[3] * (1 - f) + B[3] * f, A[4] * (1 - f) + B[4] * f; L0, (h0, t0), _ = kosci(q0, s0, n0); _, (hm, tm), _ = kosci(q, sk, niz)
    if k1 in AFI or k2 in AFI: L0 = afi(L0, np.array(AFI.get(k1, (1, 1, 0, 0))) * (1 - f) + np.array(AFI.get(k2, (1, 1, 0, 0))) * f)
    if zr in DEL: L0 = rece(L0, *DEL[zr])
    if zr in DLP: L0 = przLP(L0, DLP[zr])
    if 'f' in UKL.get(zr, {}):   # flaszka i pięść jadą z nadgarstkiem, bez wyginania
        i = WAGI.index('rekaL') + 1; v = np.array(UKL[zr]['f'], float).reshape(2, 2) - an; r = L0[i][1] - L[i][1]; L = L + [(v[0], v[1], 9)]; L0 = L0 + [(v[0] + r, v[1] + r, 9)]; WAGI.append('flaszka')
    if k2[0] == 'k' and zr[0] in 'wk' and kier == 'g': L = L + [(h, t, 9)]; L0 = L0 + [(h0, t0, 9)]; WAGI.append('plecy')   # v765: od tyłu widać cały miecz na plecach, więc zostaje prosty
    R, GORA = 330, 370; yy, xx = np.mgrid[-GORA:90, -R + 60:R - 60].astype(np.float32); P = np.dstack([xx, yy]); Sx = np.zeros(xx.shape); Sy = np.zeros(xx.shape); Sw = np.zeros(xx.shape)
    wg = [1] * len(L) if k1[0] not in 'ey' and k2[0] not in 'txkz' else [WAG_B.get(n, 1) if kier == 'b' or k2[0] in 'txkz' else {'glowa': 6}.get(n, 1) for n in WAGI]   # v761: ręka za głową nie ciągnie twarzy
    for (a, b, r), (a0, b0, r0), wk in zip(L, L0, wg):
        d0, d = b0 - a0, b - a; l0, l = max(4, np.linalg.norm(d0)), max(4, np.linalg.norm(d)); u0, u = d0 / l0, d / l; sk1 = np.clip(l / l0, .75, 1.33)
        if k2[0] == 'z':   # v767: kość skierowana w kamerę jest na rysunku bardzo krótka, jej długość i kierunek nic nie mówią
            kr = min(1., min(l, l0) / 22); r1, r0a = np.arctan2(u[1], u[0]), np.arctan2(u0[1], u0[0]); u0 = np.array([np.cos(r0a), np.sin(r0a)]); rz = ((r1 - r0a + np.pi) % (2 * np.pi) - np.pi) * kr ** 1.5; u = np.array([np.cos(r0a + rz), np.sin(r0a + rz)]); sk1 = 1 + (np.clip(sk1, .87, 1.15) - 1) * kr
        w = P - a0; al, po = w @ u0, w @ np.array([-u0[1], u0[0]]); x = a[0] + u[0] * al * sk1 - u[1] * po; y = a[1] + u[1] * al * sk1 + u[0] * po; g = wk / (np.maximum(1.5, odl(P, a0, b0) - r0 * .6) ** 3); Sx += g * x; Sy += g * y; Sw += g
    o = przem(cialo, Sx / Sw + an[0], Sy / Sw + an[1])
    dh, dt = h - hm, None; d0 = t0 - h0; l0 = max(6, np.linalg.norm(d0)); u0 = d0 / l0; kr = np.arctan2(*(t - h)[::-1]) - np.arctan2(*(tm - hm)[::-1]); c, s = np.cos(kr), np.sin(kr); u0 = np.array([c * u0[0] - s * u0[1], s * u0[0] + c * u0[1]]); h0 = h0 + dh; d = t - h; l = np.linalg.norm(d); u = d / l   # poprawka: tyle samo, o ile rysunek różni się od manekina
    w = P - h0; al, po = w @ u0, w @ np.array([-u0[1], u0[0]]); sk1 = l / l0; m = przem(miecz, h[0] + u[0] * al * sk1 - u[1] * po + an[0], h[1] + u[1] * al * sk1 + u[0] * po + an[1]); a = m[..., 3:] / 255; o = m + o * (1 - a)
    n, lab = cv2.connectedComponents((o[..., 3] > 40).astype(np.uint8))   # drobne resztki jelca oderwane od postaci znikają
    if n > 2:
        pl = np.bincount(lab.ravel())[1:]; zle = np.isin(lab, [i + 1 for i in range(n - 1) if pl[i] < 220]); o[cv2.dilate(zle.astype(np.uint8), np.ones((5, 5))) > 0] = 0
    al = o[..., 3:]; o[..., :3] = np.where(al > 1, o[..., :3] / np.maximum(al, 1) * 255, 0); ys, xs = np.where(o[..., 3] > 10); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; return Image.fromarray(o[y0:y1, x0:x1].clip(0, 255).astype(np.uint8)), (R - 60 - x0) / (x1 - x0), (GORA - y0) / (y1 - y0)
if __name__ == '__main__' and sys.argv[1] == 'proba':   # proba k1 k2 wynik.png
    k1, k2 = sys.argv[2:4]; W = Image.new('RGB', (5 * 330, 330), (74, 82, 72))
    for j, f in enumerate((0, .25, .5, .75, 1)):
        if f in (0, 1): im, an = poza((k1, k2)[f])[:2]; im = Image.fromarray(im.astype(np.uint8)); ax, ay = an
        else: im, ax, ay = klatka(k1, k2, f); ax *= im.width; ay *= im.height
        W.paste(im, (int(330 * j + 140 - ax), int(300 - ay)), im)
    W.save(sys.argv[4])
elif __name__ == '__main__':   # posrednie.py <wynik.webp> <podglad.jpg> <klucze…>  klucz: poza1_poza2_procent
    from multiprocessing import Pool
    def jedna(k): a, b, f = k.split('_'); return klatka(a, b, int(f) / 100)
    K = sorted(set(sys.argv[3:]), key=lambda k: (k.split('_')[0 if int(k.split('_')[2]) <= 50 else 1], k))
    with Pool(4) as pula: R = pula.map(jedna, K, chunksize=6)
    X = Y = wys = 0; pol = []; SZ = 2046
    for im, _, _ in sorted(R, key=lambda r: 0):
        if X + im.width > SZ: X = 0; Y += wys + 2; wys = 0
        pol.append((X, Y)); X += im.width + 2; wys = max(wys, im.height)
    W = Image.new('RGBA', (SZ, Y + wys)); o = []
    for k, (im, ax, ay), (x, y) in zip(K, R, pol): W.paste(im, (x, y)); o.append(f'{k}:[{x},{y},{im.width},{im.height},{ax:.4f},{ay:.4f},1]')
    W.save(sys.argv[1], quality=90, method=5, exact=False); T = Image.new('RGB', W.size, (74, 82, 72)); T.paste(W, (0, 0), W); from PIL import ImageDraw; D = ImageDraw.Draw(T); [D.text((x + 4, y + 2), k, fill=(255, 220, 90)) for k, (x, y) in zip(K, pol)]; T.save(sys.argv[2], quality=85); print('{' + ','.join(o) + '}')
