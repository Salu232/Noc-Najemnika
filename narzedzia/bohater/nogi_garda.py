# v769 (Sal: „jak jest w pozycji obronnej i się cofa czy idzie do przodu, żeby to stawianie kroków było płynniejsze”): nogi do chodu z blokiem i z ładowaniem.
# Dotąd było 6 rysunków i klatki pośrednie, w których stopy stały i przeskakiwały. Teraz każda noga to jeden rysunek (z pozy Gemini) zginany w biodrze, kolanie i kostce,
# a drogę stopy liczy wzór: na ziemi jedzie do tyłu ze stałą prędkością, w powietrzu unosi się i wraca. ILE równych klatek na dwa kroki; cofanie to te same klatki od tyłu.
import sys, os
_a = sys.argv; sys.argv = ['x', 'sb0_hb0_50']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import posrednie as po, numpy as np, cv2
from PIL import Image, ImageDraw
sys.argv = _a; mc = po.mc; ILE = 24; CMP = po.CM * 1.03; V = lambda *a: np.array(a, float)
# róg wycinka w pozie, stawy (biodro, kolano, kostka, czubek buta) i obrys samej nogi w pikselach ×3 od tego rogu
CZ = {
 'bP': ('qb3', (41, 104), [(200, 95), (300, 192), (308, 335), (372, 362)], [(218, 205), (232, 178), (262, 160), (268, 146), (292, 146), (330, 188), (325, 236), (338, 250), (333, 278), (336, 328), (390, 352), (388, 380), (296, 380), (278, 362), (281, 330), (273, 272), (258, 262), (263, 243), (246, 226)]),
 'bL': ('qb0', (41, 104), [(240, 90), (346, 165), (345, 295), (415, 318)], [(264, 170), (270, 142), (312, 131), (334, 122), (368, 138), (382, 170), (378, 198), (386, 214), (378, 242), (374, 286), (432, 306), (430, 334), (326, 322), (318, 300), (328, 270), (318, 218), (314, 208), (316, 196), (288, 188)]),
 'dL': ('qd0', (34, 143), [(235, 75), (308, 205), (305, 350), (342, 385)], [(242, 205), (244, 160), (262, 148), (300, 146), (326, 165), (334, 215), (330, 250), (334, 272), (324, 286), (324, 330), (362, 380), (358, 396), (322, 396), (292, 368), (278, 345), (283, 285), (264, 270), (272, 236)]),
 'dP': ('wd0', (-14, 76), [(148, 70), (165, 205), (150, 320), (152, 352)], [(124, 186), (128, 164), (146, 152), (178, 152), (196, 178), (198, 230), (192, 274), (180, 282), (178, 364), (126, 366), (122, 338), (132, 280), (124, 262), (133, 228)]),
 'gP': ('qg5', (-13, 81), [(228, 80), (318, 190), (225, 322), (284, 330)], [(232, 188), (240, 168), (282, 142), (312, 148), (338, 178), (342, 222), (314, 240), (310, 252), (268, 300), (298, 312), (294, 348), (198, 348), (188, 326), (202, 290), (226, 262), (226, 240), (258, 222), (262, 206)]),
 'gL': ('qg3', (-10, 77), [(172, 70), (142, 200), (96, 312), (108, 340)], [(106, 214), (112, 206), (146, 226), (156, 246), (148, 272), (128, 292), (122, 312), (122, 342), (106, 352), (68, 348), (68, 326), (82, 292), (88, 256), (92, 238)]),
}
KROK = {'b': 64, 'd': 74, 'g': 74}; WGLAB = {'b': 1, 'd': 1.25, 'g': 1.25}; STOI = .6
# v788 (Sal: „zabawnie wygląda ten chód na boki”): w bloku, gdy idzie w bok od tego, w co patrzy, nogi dokładają krok (rozstaw, dostaw), a nie maszerują do przodu. Klucze r…
SBOK, RBOK, STOIB = 42, 20, .55   # v794 (Sal: „tak śmiesznie przebiera nogami, nieproporcjonalnie”): krok dłuższy o 40%, więc nogi idą o tyle wolniej
# v796 (Sal: „za nisko na kolanach jest, ma być tylko lekko ugięty”): biodra wyżej o tyle cm niż w pozie z rysunku; góra ciała jedzie razem z nimi
WYZEJ = {'b': 12, 'd': 12, 'g': 12}; UNOS = 6
NISKO = False   # True: stare, niskie nogi; zostają do chodu z ładowanym mieczem, bo tam postawa na stojąco też jest niska
def tryb(nisko):
    global NISKO, KROK, WGLAB; NISKO = nisko; KROK = {'b': 64, 'd': 74, 'g': 74} if nisko else {'b': 64, 'd': 66, 'g': 66}; WGLAB = {'b': 1, 'd': 1.25, 'g': 1.25} if nisko else {'b': 1, 'd': 1.1, 'g': 1.1}
def stopa(f, S, STOI=STOI):   # f: 0…1 od postawienia; droga (cm wzdłuż kroku), wysokość kostki, uniesienie pięty
    f %= 1
    if f < STOI: q = f / STOI; o = max(0, (q - .72) / .28); return S / 2 - S * q, 8 + 7 * o * o, 14 * o * o
    u = (f - STOI) / (1 - STOI); m = -S / STOI * (1 - STOI); u2, u3 = u * u, u * u * u
    s = (2 * u3 - 3 * u2 + 1) * -S / 2 + (u3 - 2 * u2 + u) * m + (-2 * u3 + 3 * u2) * S / 2 + (u3 - u2) * m
    return s, 8 + 7 * (1 - u) ** 2 + (9 if NISKO else UNOS) * np.sin(np.pi * u) ** 1.2, 14 * (1 - u) ** 2 * (1 - u) - 5 * np.sin(np.pi * u) * u
def stawy(l, i, wbok=False, stoi=False):   # cele stawów obu nóg w pikselach arkusza od kotwicy postaci
    mc.kamera(po.KAM[l]); R0, G, D = mc.R0, mc.G, mc.D; q = po.poza(f'h{l}0')[2]; dr = R0 * V(1, 1, 0) if l == 'b' else D * V(1, 1, 0) * (-1 if l == 'd' else 1); dr = mc.jed(dr); prz = dr; W_ = WGLAB[l]
    if wbok: dr = V(1, 0, 0); W_ = 1
    wyz = 0 if NISKO else WYZEJ[l]; f = i / ILE; bok = 0 if stoi else np.cos(4 * np.pi * (f - STOI / 2 + .25)); b = V(*q['b']) * V(1, 0, 1) + V(0, 0, 1.3 * bok - 2.5 + wyz); xB, _ = mc.obr(q['skB']); r = lambda p: np.array([p @ R0, -(p @ G)]) * CMP + (0, -10); o = {}
    for n, sg, fz in (('L', -1, 0), ('P', 1, .5)):
        s, z, pi = stopa(f + fz, KROK[l]) if not wbok else stopa(f + fz, SBOK, STOIB); s, z, pi = (-sg * 13, 8, 0) if stoi else (s, z, pi); st = V(sg * (RBOK if wbok else 13), 0, z) + dr * s; pi = 0 if wbok else pi; bi = b + xB * sg * 9; pal = mc.jed(prz + V(sg * .12, 0, 0)); ko, st = mc.zgiecie(bi, st, 44, 43, pal + V(0, 0, .15)); cz = st + pal * 17 + V(0, 0, -min(z - 6, 2) - pi)
        J = [r(x) for x in (bi, ko, st, cz)]; e = np.array([0, -(dr @ G) * s * CMP * (W_ - 1)]); J[1] = J[1] + e * .5; J[2] = J[2] + e; J[3] = J[3] + e
        if l != 'b':   # z przodu i z tyłu kości celują w kamerę, więc kolano i but biorą układ z rysunku, a noga tylko się skraca i wydłuża
            Z = zrodlo(l + n)[1]; w0 = Z[2] - Z[0]; d0 = np.linalg.norm(w0); w = J[2] - J[0]; d = np.linalg.norm(w); u0, u = w0 / d0, w / d; k0 = Z[1] - Z[0]; N0, N = np.array([-u0[1], u0[0]]), np.array([-u[1], u[0]])
            J[1] = J[0] + u * (k0 @ u0) / d0 * d + N * (k0 @ N0) * np.clip(1 + 1.1 * (1 - d / d0) * (1 if l == 'd' else .6), .4, 1.6); J[3] = J[2] + (Z[3] - Z[2]) * np.clip(1 + pi * (.02 if l == 'd' else -.02), .7, 1.2)
        o[n] = J
    return o, (1.3 * bok + wyz) * CMP * .89
ZR = {}
def zrodlo(k):
    if k in ZR: return ZR[k]
    p, rog, st, pol = CZ[k]; im = po.poza(p)[0]; H, W = im.shape[:2]; m = Image.new('L', (W * 4, H * 4), 0); ImageDraw.Draw(m).polygon([((x / 3 + rog[0]) * 4, (y / 3 + rog[1]) * 4) for x, y in pol], fill=255)
    a = im.copy(); a[..., :3] = (a[..., :3] * {'dP': 1.25}.get(k, 1)).clip(0, 255); a[..., 3] *= np.asarray(m.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255; ZR[k] = a, [np.array([x / 3 + rog[0], y / 3 + rog[1]]) for x, y in st]; return ZR[k]
OD = {'bP': .42, 'bL': .5, 'dL': .72, 'dP': .75, 'gP': .72, 'gL': 1.05}   # od jakiej części uda widać nogę; wyżej powtarza się ten sam kawałek materiału, bo i tak kryje go kaftan
R, GO = 150, 190
def noga(k, J):
    if k == 'gL':   # lewą nogę od tyłu widać na rysunku tylko od cholewy w dół; udo i kolano, ciemniejsze, daje prawa noga
        Z = zrodlo('gP')[1]; n = (J[2] - J[0]) / np.linalg.norm(J[2] - J[0]); J1 = J[0] + (J[2] - J[0]) * .48 + np.array([n[1], -n[0]]) * 5; u = noga('gP', [J[0], J1, J[2], J[2] + (Z[3] - Z[2]) * .5]); u[..., :3] *= .62; g = noga('gL.', J); yy = np.mgrid[-GO:60, -R:R][0]; u[..., 3] *= np.clip((J[2][1] - 14 - yy) / 4, 0, 1)
        a = g[..., 3:] / 255; b = u[..., 3:] / 255; al = a + b * (1 - a); return np.dstack([(g[..., :3] * a + u[..., :3] * b * (1 - a)) / np.maximum(al, 1e-3), al * 255])
    k = k.strip('.')
    a, Z = zrodlo(k); yy, xx = np.mgrid[-GO:60, -R:R].astype(np.float32); P = np.dstack([xx, yy]); Sx = Sy = Sw = 0
    for j, (r0, pw) in enumerate(((9, 1), (7, 1), (6, 1.2))):
        A0, B0, A, B = J[j], J[j + 1], Z[j], Z[j + 1]; l0, l = np.linalg.norm(B0 - A0), np.linalg.norm(B - A); u0, u = (B0 - A0) / max(l0, 1e-3), (B - A) / l; w = P - A0; al = (w @ u0) * l / max(l0, 6); po_ = w @ np.array([-u0[1], u0[0]])
        if j == 0: al = np.maximum(al, OD[k] * l)
        if j == 2: al = (w @ u0) * np.clip(l / max(l0, 6), .8, 1.25)
        bl = po.odl(P, A0, B0) if j == 0 else np.minimum(bl, po.odl(P, A0, B0)); x = A[0] + u[0] * al - u[1] * po_; y = A[1] + u[1] * al + u[0] * po_; g = pw / np.maximum(1.5, po.odl(P, A0, B0) - r0 * .5) ** 3; Sx = Sx + g * x; Sy = Sy + g * y; Sw = Sw + g
    o = po.przem(a, Sx / Sw, Sy / Sw); al = o[..., 3:]; o[..., :3] = np.where(al > 1, o[..., :3] / np.maximum(al, 1) * 255, 0); o[..., 3] *= np.clip((26 - bl) / 4, 0, 1)
    t = np.clip(((P - J[0]) @ ((J[1] - J[0]) / np.linalg.norm(J[1] - J[0])) / np.linalg.norm(J[1] - J[0]) - OD[k] * .6) / .35, .45, 1); o[..., :3] *= t[..., None]; return o.clip(0, 255)
def nogi(l, wbok=False, stoi=False):   # lista (obraz, klamra w obrazie, odchylenie klamry) jak w chod_laduje.py
    import chod_laduje as cl; _, _, an, kl = cl.blok(l); kl = kl - an; W = []
    for i in range(1 if stoi else ILE):
        J, bob = stawy(l, i, wbok, stoi); o = np.zeros((GO + 60, 2 * R, 4), np.float32)
        kol = 'LP' if l == 'b' else ('PL' if J['L'][2][1] > J['P'][2][1] else 'LP')
        for n in kol:
            g = noga(l + n, J[n]); a = g[..., 3:] / 255; b = o[..., 3:] / 255; al = a + b * (1 - a); o = np.dstack([(g[..., :3] * a + o[..., :3] * b * (1 - a)) / np.maximum(al, 1e-3), al * 255])
        if wbok:
            n, lab, sw, _ = cv2.connectedComponentsWithStats((o[..., 3] > 8).astype(np.uint8)); o[np.isin(lab, [j for j in range(1, n) if sw[j, 4] < 60])] = 0
        ys, xs = np.where(o[..., 3] > 8); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; d = np.array([0, -bob]); W.append((Image.fromarray(o[y0:y1, x0:x1].astype(np.uint8)), kl + d + (R - x0, GO - y0), d))
    return W
def wpis(wyj):   # podmienia nogi w bohater-chod-laduje.webp: n… do bloku, p… to te same obrazki z miejscem klamry z pozy ładowania
    import chod_laduje as cl, re; J = cl.G + 'gra/boh-flow.js'; s = open(J, encoding='utf8', newline='').read(); a = s.index('const CHOD_LAD'); e = s.index('}', a); K = {k: [float(x) for x in v.split(',')] for k, v in re.findall(r'(\w+):\[([^\]]*)\]', s[a:e])}
    A = Image.open(cl.G + 'grafika/bohater-chod-laduje.webp').convert('RGBA'); kl = [(k, A.crop((int(v[0]), int(v[1]), int(v[0] + v[2]), int(v[1] + v[3]))), v[4:]) for k, v in K.items() if k[0] in 'mh' and (k[0] == 'm' or k[2:] == '0')]; dod = {}
    for l in 'bdg':
        h, m = K[f'h{l}0'], K[f'm{l}0']; dx = {'b': -7, 'd': 0, 'g': 0}[l]
        tryb(True); low = lambda k, d: [k[0] + h[6] - m[6] - dx, k[1] + h[7] - m[7], *d]
        for i, (im, k, d) in enumerate(nogi(l, True) if l != 'b' else []): kl.append((f'q{l}{i}', im, low(k, d)))   # v794: ten sam krok w bok z ładowanym mieczem
        for i, (im, k, d) in enumerate(nogi(l)): kl.append((f'p{l}{i}', im, low(k, d)))
        tryb(False)
        for i, (im, k, d) in enumerate(nogi(l, True) if l != 'b' else []): kl.append((f'r{l}{i}', im, [*k, *d]))
        for i, (im, k, d) in enumerate(nogi(l)): kl.append((f'n{l}{i}', im, [*k, *d]))
        im, k, d = nogi(l, stoi=True)[0]; kl.append((f'e{l}0', im, [*k, *d]))   # v796: stoi w bloku
        for n in (25, 50, 75, 100): k, ob, an, q = cl.blok_cios(l, n); im, (an, q) = cl.przytnij(ob, an, q); kl.append((k, im, [*q, *(an - q)]))   # v797: góra przy przyjęciu ciosu
    X = Y = H = 0; SZ = 2000; poz = []
    for k, im, v in sorted(kl, key=lambda q: -q[1].height):
        if X + im.width + 2 > SZ: X = 0; Y += H + 2; H = 0
        poz.append((k, im, v, X, Y)); X += im.width + 2; H = max(H, im.height)
    O = Image.new('RGBA', (SZ, Y + H)); [O.paste(im, (x, y)) for _, im, _, x, y in poz]; O.save(wyj, quality=90, method=6); w = []
    for k, im, v, x, y in poz:
        for kk, vv in [(k, v)] + ([dod[k]] if k in dod else []): w.append('%s:[%d,%d,%d,%d,%s]' % (kk, x, y, im.width, im.height, ','.join('%.1f' % q for q in vv)))
    s = s[:a] + "const CHOD_LAD = { plik: 'bohater-chod-laduje.webp', k: {" + ','.join(w) + s[e:]; open(J, 'w', encoding='utf8', newline='').write(s); print(O.size)
tryb(False)
if __name__ == '__main__':
    if sys.argv[1] == 'wpis': wpis(sys.argv[2]); sys.exit()
    import chod_laduje as cl; W = Image.new('RGB', (12 * 160, 6 * 215), (74, 82, 72)); D = ImageDraw.Draw(W)
    for r, l in enumerate('bdg'):
        _, g, an, kl = cl.blok(l); g = Image.fromarray(g.clip(0, 255).astype(np.uint8))
        for i, (im, k, d) in enumerate((nogi(l, 'bok' in sys.argv) + nogi(l, stoi=True) * 0) if 'stoi' not in sys.argv else nogi(l, stoi=True)):
            X, Y = 160 * (i % 12) + 75, 215 * (2 * r + i // 12) + 195; D.line((X - 70, Y, X + 80, Y), fill=(110, 120, 100)); c = np.array([X, Y]) + kl - an + d; W.paste(im, tuple(int(v) for v in np.round(c - k)), im); W.paste(g, tuple(int(v) for v in np.round(c - kl)), g); D.text((X - 70, Y - 190), l + str(i), fill=(255, 230, 90))
    W.save(sys.argv[1], quality=90)
