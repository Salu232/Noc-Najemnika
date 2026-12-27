# 27.12: sale Krypty (malował Ati według kopiec_uklady.py, sprawdził Neon) wycięte pod grę. Geometria bierze się z tych samych liczb co szare układy,
# więc bryły, zasłony i kolizje leżą dokładnie tam, gdzie namalowane ściany. python3 wytnij.py <katalog z malunkami> [podgląd.jpg]
# Wynik: grafika/krypta/<sala>.webp (tło), <sala>-zaslony.webp (atlas), gra/krypta-sale.js (tło, paski, kolizje, przejścia; jednostki: x = ziemia, y = ziemia × 0,8, jak na ekranie).
import sys, os, json, math, importlib.util, io, contextlib, numpy as np, cv2
from PIL import Image
WE = sys.argv[1]; KAT = os.path.dirname(os.path.abspath(__file__)); GR, HM, HN = 56, 250, 46; K = 2688 / 1920
zr = open(KAT + '/../kopiec_uklady.py', encoding='utf8').read(); zr = zr[zr.index('S = lambda'):]; SALE = []
exec(zr, {'sala': lambda n, w, d, wyj, ob: SALE.append((n.replace('_uklad', ''), w, d, wyj, ob))})
WERSJE = {'2_sarkofagi': ['2_sarkofagi', '2_sarkofagi_pekniete']}
SZUKAJ = {'3_kaplica': {0: (46, 70, 40, 40), 1: (30, 60, 26, 46), 2: (34, 60, 26, 46)}, '4_zawal': {1: (90, 40, 20, 60), 2: (60, 50, 20, 60), 3: (60, 40, 60, 50)}}   # rzeczy o nieregularnym obrysie: ile j. dookoła bryły szukać (l, g, p, d)
# malarz przesunął trochę przejścia boczne i dodał filary po obu stronach: (koniec górnego muru, początek wierzchu dolnego) w px i prostokąty filarów [x0, y0, x1, y1]
USTAW = {'4_zawal': ('l', 975, 1072, [(380, 729, 521, 977), (380, 1070, 521, 1262)]), '6_izba_imion': ('l', 880, 1072, [(370, 584, 541, 882), (370, 1070, 541, 1252)]), '7_kondukt': ('p', 1040, 1203, [(2324, 818, 2424, 1042), (2324, 1202, 2424, 1312)])}
wynik, podg = {}, []
for baza, w, d, wyj, ob in SALE:
    s = min((1920 - 160) / (w + 2 * GR), (1080 - 110) / ((d + 2 * GR) * .8 + HM * .6)) * K
    ox = 1344 - w * s / 2; oy = (1512 - ((d + 2 * GR) * .8 + HM * .6) * s) / 2 + (HM * .6 + GR * .8) * s; X = lambda x: ox + x * s; Y = lambda y, z=0: oy + (y * .8 - z * .6) * s
    if baza in USTAW: b, ya, yb, fil = USTAW[baza]; ga, gb = [(q - oy) / s / .8 for q in (ya, yb + HM * .33 * s)]; wyj = [(b, (ga + gb) / 2 / d, gb - ga) if q[0] == b else q for q in wyj]
    for nazwa in WERSJE.get(baza, [baza]):
        im = cv2.imread(f'{WE}/{nazwa}.png'); H, W = im.shape[:2]; g = {b: (c, q) for b, c, q in wyj}
        x0, y0, x1, y1 = [int(round(v)) for v in (X(-GR) - 3, Y(-GR, HM) - 3, X(w + GR) + 3, Y(d + GR) + 3)]
        def odc(b, dl):
            if b not in g: return [(0, dl)]
            c, q = g[b]; c *= dl; return [(0, c - q / 2), (c + q / 2, dl)]
        maski = []                                                                    # (id, maska, głębia w j. ekranu)
        def wiel(p): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(np.round(p))], 255); return m
        def pr(a, b, c, e): return wiel([(X(a), b), (X(c), b), (X(c), e), (X(a), e)])
        # mur północny: zasłania tylko tego, kto wszedł w bramę; sama brama to dziura (czarne wnętrze łuku)
        if 'g' in g:
            c, q = g['g']; c *= w; m = pr(c - q / 2 - 40, Y(-GR, HM), c + q / 2 + 40, Y(0)); br = pr(c - q / 2, Y(0, HM - 30), c + q / 2, Y(0) + 2)
            if baza != '1_oboz':
                ciem = cv2.morphologyEx(((cv2.GaussianBlur(im, (0, 0), 2).max(2) < (30 if baza[0] == "2" else 40)) & (br > 0)).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); n, L, st, _ = cv2.connectedComponentsWithStats(ciem)
                if n > 1: q2 = (L == 1 + np.argmax(st[1:, 4])).astype(np.uint8); kon, _ = cv2.findContours(q2, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); q2[:] = 0; cv2.drawContours(q2, kon, -1, 1, -1); gd = q2.argmax(0); [m.__setitem__((slice(gd[k], None), k), 0) for k in np.where(q2.any(0))[0]]
                maski.append(('brama', m, 0))
        for b, xa in (('l', -GR), ('p', w)):                                           # mury boczne: część na południe od przejścia zasłania stojącego w przejściu
            for i, (a, c) in enumerate(odc(b, d)):
                c2 = c + (GR if c == d else 0); maski.append((f'mur-{b}{i}', pr(xa - (2 if b == 'l' else 6), Y(a, HM * .55) - 3, xa + GR + (6 if b == 'l' else 2), Y(c2)), c2 * .8))
                if baza in USTAW and USTAW[baza][0] == b: f = fil[i]; maski[-1][1][f[1]:f[3], f[0]:f[2]] = 255
        for i, (a, b) in enumerate(odc('d', w)): maski.append((f'mur-d{i}', pr(a - (GR if a == 0 else 0) - 1, Y(d, HN) - 4, b + (GR if b == w else 0) + 1, Y(d + GR) + 3), (d + GR) * .8))
        for i, o in enumerate(ob):
            if o[0] == 'b':
                _, x, y, bw, bd, h = o[:6]; r = pr(x - bw / 2 - 3, Y(y - bd, h) - 4, x + bw / 2 + 3, Y(y) + 4); sz = SZUKAJ.get(nazwa, {}).get(i)
                if sz:
                    a = [int(max(0, X(x - bw / 2 - sz[0]))), int(Y(y - bd, h) - sz[1] * s), int(X(x + bw / 2 + sz[2])), int(Y(y) + sz[3] * s * .8)]
                    t = im[a[1]:a[3], a[0]:a[2]]; q = cv2.resize(t, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); m = np.full(q.shape[:2], cv2.GC_PR_BGD, np.uint8); rr = cv2.resize(r[a[1]:a[3], a[0]:a[2]], (q.shape[1], q.shape[0]))
                    m[rr > 0] = cv2.GC_PR_FGD; e = np.zeros_like(rr); yy, xx = np.where(rr > 0); cv2.ellipse(e, (int(xx.mean()), int(yy.mean() + np.ptp(yy) * .08)), (int(np.ptp(xx) * .3), int(np.ptp(yy) * .3)), 0, 0, 360, 255, -1); m[e > 0] = cv2.GC_FGD; m[:3] = m[-3:] = 0; m[:, :3] = m[:, -3:] = 0
                    cv2.grabCut(q, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK); f = ((m == 1) | (m == 3)).astype(np.uint8) * 255
                    f = cv2.morphologyEx(cv2.morphologyEx(f, cv2.MORPH_OPEN, np.ones((3, 3))), cv2.MORPH_CLOSE, np.ones((9, 9))); n, L, st, _ = cv2.connectedComponentsWithStats(f); f[np.isin(L, [k for k in range(1, n) if st[k, 4] < 260])] = 0
                    kon, _ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cv2.drawContours(f, kon, -1, 255, -1); r = np.zeros((H, W), np.uint8); r[a[1]:a[3], a[0]:a[2]] = cv2.resize(cv2.dilate(f, np.ones((3, 3))), (t.shape[1], t.shape[0]))
                maski.append((f'b{i}', r, y * .8))
            elif o[0] == 'w':
                _, x, y, rr, h = o; m = np.zeros((H, W), np.uint8)
                for z in (0, h): cv2.ellipse(m, (int(X(x)), int(Y(y, z))), (int((rr + 6) * s), int((rr + 6) * .8 * s)), 0, 0, 360, 255, -1)
                m |= pr(x - rr - 5, Y(y, h), x + rr + 5, Y(y)); maski.append((f'w{i}', m, (y + rr * .5) * .8))
        for _, m, _ in maski: m[:, :x0 + 2] = 0; m[:, x1 - 2:] = 0; m[y1 - 2:] = 0
        # atlas
        paski, AX, AY, rz, SZ = [], 2, 2, 0, 2048; at = np.zeros((4096, SZ, 4), np.uint8)
        for id_, m, z in sorted(maski, key=lambda q: -np.ptp(np.where(q[1].any(1))[0])):
            ys, xs = np.where(m > 0); a = [xs.min(), ys.min(), xs.max() + 1, ys.max() + 1]
            for u in range(a[0], a[2], 1000):                                          # długie mury w kawałkach, żeby mieściły się w atlasie
                v = min(a[2], u + 1000); bw, bh = v - u, a[3] - a[1]
                if AX + bw + 2 > SZ: AX = 2; AY += rz + 2; rz = 0
                al = cv2.GaussianBlur(m[a[1]:a[3], u:v], (0, 0), .8); at[AY:AY + bh, AX:AX + bw] = np.dstack([im[a[1]:a[3], u:v], al]); paski.append([int(AX), int(AY), int(bw), int(bh), round((u - ox) / s, 1), round((a[1] - oy) / s, 1), round(z, 1), id_]); AX += bw + 2; rz = max(rz, bh)
        at = at[:AY + rz + 2]; Image.fromarray(cv2.cvtColor(at, cv2.COLOR_BGRA2RGBA)).save(f'grafika/krypta/{nazwa}-zaslony.webp', quality=90, alpha_quality=100, method=6)
        tl = im[y0:y1, x0:x1]; al = np.full(tl.shape[:2], 255, np.uint8); al[:3] = al[-3:] = 0; al[:, :3] = al[:, -3:] = 0; al = cv2.GaussianBlur(al, (0, 0), 1)
        Image.fromarray(cv2.cvtColor(np.dstack([tl, al]), cv2.COLOR_BGRA2RGBA)).save(f'grafika/krypta/{nazwa}.webp', quality=88, alpha_quality=100, method=6)
        kol = []
        for a, b in odc('g', w) if 'g' in g else [(0, w)]: kol.append([a - (GR if a == 0 else 0), -GR * .8, b + (GR if b == w else 0), 0])
        for a, b in odc('d', w): kol.append([a - (GR if a == 0 else 0), d * .8, b + (GR if b == w else 0), (d + GR) * .8])
        for b, xa in (('l', -GR), ('p', w)):
            for a, c in odc(b, d): kol.append([xa, a * .8, xa + GR, c * .8])
        kola = []
        for o in ob:
            if o[0] == 'b' and o[5] > 20: kol.append([o[1] - o[3] / 2, (o[2] - o[4]) * .8, o[1] + o[3] / 2, o[2] * .8])
            if o[0] == 'w': kola.append([o[1], o[2] * .8, o[3], o[3] * .8])
            if o[0] == 'schody': kol += [[o[1] - o[3] / 2 - 8, 0, o[1] - o[3] / 2, (o[2] + 34 * o[4]) * .8], [o[1] + o[3] / 2, 0, o[1] + o[3] / 2 + 8, (o[2] + 34 * o[4]) * .8]]
        R = lambda L: [[round(v, 1) for v in q] for q in L]
        prz = {b: ([round(c * w - q / 2), 0, round(c * w + q / 2), 0] if b == 'g' else [round(c * w - q / 2), round(d * .8), round(c * w + q / 2), round(d * .8)] if b == 'd' else [0 if b == 'l' else w, round((c * d - q / 2) * .8), 0 if b == 'l' else w, round((c * d + q / 2) * .8)]) for b, c, q in wyj}
        wynik[nazwa] = dict(szer=w, wys=round(d * .8), k=round(1 / s, 5), x=round((x0 - ox) / s, 1), y=round((y0 - oy) / s, 1), przejscia=prz, sciany=R(kol), kola=R(kola), plyty=[[o[1], round(o[2] * .8), o[3]] for o in ob if o[0] == 'k'], paski=paski)
        b = im.copy()
        for i, (id_, m, z) in enumerate(maski): c = np.uint8([[[i * 37 % 180, 200, 230]]]); c = cv2.cvtColor(c, cv2.COLOR_HSV2BGR)[0, 0].astype(float); b[m > 128] = (b[m > 128] * .5 + c * .5)
        podg.append(cv2.resize(b, (920, 518))); print(nazwa, len(paski), at.shape[:2], round(s, 3), flush=True)
open('gra/krypta-sale.js', 'w', encoding='utf8').write('// Plik z narzędzia (narzedzia/krypta/wytnij.py), nie edytować ręcznie. Siedem malowanych sal Krypty: każda ma własny początek (lewy górny róg podłogi), jednostki jak na ekranie gry.\n// paski: [ax, ay, w, h (piksele atlasu), x, y (świat), głębia, id]; k: j. świata na piksel; sciany: [x0, y0, x1, y1]; kola: [x, y, rx, ry]; plyty: okrągłe płyty zagadki; przejscia: g, d, l, p.\nexport default {\n' + ''.join(f'  {json.dumps(k)}: {json.dumps(v, separators=(",", ":"))},\n' for k, v in wynik.items()) + '};\n')
if len(sys.argv) > 2: cv2.imwrite(sys.argv[2], np.vstack([np.hstack(podg[i:i + 2]) for i in range(0, 8, 2)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
