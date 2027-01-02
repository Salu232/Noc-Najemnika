# v784 (obrazy Sala z Gemini, 27.12): środki Wieży Strażnicy i chaty grabarza. Kadry co do piksela jak w grze, więc podmienia się tylko sam budynek:
# tło dostaje otwarty środek, dawny front i dach (paski z numerem wnętrza) gasną po wejściu, a niskie resztki przednich ścian zostają i zasłaniają bohatera.
# STARE=katalog z plikami sprzed zmiany; python3 srodki-budynkow.py <katalog z <id>-srodek.png> <katalog wyniku> [podgląd.jpg]
import sys, json, os, numpy as np, cv2
from PIL import Image, ImageDraw
WE, WY = sys.argv[1:3]; ST = os.environ.get('STARE', 'grafika/kurhan'); JS = ST + '/kurhan-wzorce.js'
D = lambda x0, y0, P: [(x0 + x / 2, y0 + y / 2) for x, y in P]
BUD = {
    'straznica': dict(kadr=(0, 0, 1422, 800), gr=0, alfa=.04, jasno=.92, obszar=(280, 0, 885, 740), poza=[(640, 634, 1000, 800)], drzwi=35,
        front=[D(430, 180, [(-300,440),(95,480),(110,590),(170,648),(205,640),(225,660),(212,668),(212,690),(262,640),(262,592),(300,578),(332,606),(392,585),(418,600),(418,626),(478,640),(484,655),(520,662),(524,680),(560,676),(570,655),(610,650),(612,616),(640,608),(678,632),(672,872),(560,900),(300,1080),(-300,1080)]), D(430, 180, [(745,570),(775,545),(812,562),(822,590),(830,770),(800,785),(755,770)])]),
    'cmentarz': dict(kadr=(1280, 265, 2160, 760), gr=1, alfa=.04, jasno=.95, obszar=(1590, 290, 2060, 720), poza=[(1500, 200, 1735, 440), (1500, 200, 1830, 372)], drzwi=30, brzeg=40, sciany={(9482.7, 9507.7): [9482.7, 6919.1, 9512, 6931.9, 4], (9587.6, 9630.1): [9568, 6954.7, 9630.1, 6980.8, 4]}, kola=[[9668, 6896, 11]],
        bryla=D(1560, 280, [(136,430),(136,655),(262,735),(525,855),(908,655),(908,350),(865,336),(830,298),(800,272),(788,232),(750,190),(732,148),(703,148),(698,262),(682,182),(630,190),(590,210),(565,200),(540,212),(440,265),(300,335),(240,366)]),
        front=[D(1560, 280, [(162,575),(185,585),(190,620),(222,640),(222,628),(240,620),(262,632),(262,724),(245,730),(162,692)]), D(1560, 280, [(340,682),(360,672),(382,682),(384,712),(440,745),(460,735),(478,732),(484,712),(505,706),(526,720),(524,742),(545,735),(552,750),(572,740),(618,742),(620,762),(640,745),(645,715),(668,666),(690,663),(700,690),(720,685),(725,643),(745,638),(765,678),(790,662),(787,600),(795,580),(815,585),(817,540),(840,526),(860,535),(876,526),(888,560),(902,640),(880,702),(740,800),(525,852),(345,788)])]),
}
js = open(JS, encoding='utf8').read(); pod = []
def klucz(p, w, h):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.maximum(r, b); al = np.clip(1 - (g - m - 14) / 62, 0, 1); al = np.where(al > .94, 1, al); a[..., 1] = np.minimum(g, m * 1.02 + 2)
    q = cv2.resize(np.dstack([a * al[..., None], al * 255]), (w, h), interpolation=cv2.INTER_AREA); A = q[..., 3:] / 255; q[..., :3] = np.where(A > .01, q[..., :3] / np.maximum(A, .01), 0); return q.clip(0, 255)
for id_, C in BUD.items():
    i0 = js.index('{"id":"%s"' % id_); w, dl = json.JSONDecoder().raw_decode(js[i0:])
    baza = Image.open(f'{ST}/wz-{id_}.webp').convert('RGBA'); zas = Image.open(f'{ST}/wz-{id_}-zaslony.webp').convert('RGBA'); W, H = baza.size; k = C['kadr']; g = C['gr']
    PX = lambda p: (round((p[4] - w['x']) / w['kx']), round((p[5] - w['y']) / w['ky']))
    def zloz(b, paski, atlas):
        o = b.copy()
        for p in sorted(paski, key=lambda p: p[6]): x, y = PX(p); t = atlas.crop((p[0], p[1], p[0] + p[2], p[1] + p[3])); o.alpha_composite(t.crop((max(0, -x), max(0, -y), t.width, t.height)), (max(0, x), max(0, y)))
        return o
    pus = Image.new('RGBA', baza.size); moje = [p for p in w['paski'] if len(p) == 8 and p[7] == g]; obce = [p for p in w['paski'] if p not in moje]
    caly = np.asarray(zloz(baza, w['paski'], zas)).astype(np.float32); GR = np.asarray(zloz(pus, moje, zas)).astype(np.float32); OB = np.asarray(zloz(pus, obce, zas)).astype(np.float32); B0 = np.asarray(baza).astype(np.float32)
    sr = np.zeros((H, W, 4), np.float32); sr[k[1]:k[3], k[0]:k[2]] = klucz(f'{WE}/{id_}-srodek.png', k[2] - k[0], k[3] - k[1])
    pm = lambda q: q[..., :3] * q[..., 3:] / 255 + np.array([0, 60, 0]) * (1 - q[..., 3:] / 255)
    roz = cv2.GaussianBlur(np.abs(pm(sr) - pm(caly)).max(2), (0, 0), 2.5) > 16; o = C['obszar']; ok = np.zeros((H, W), bool); ok[o[1]:o[3], o[0]:o[2]] = True
    for a, b, c, e in C['poza']: ok[b:e, a:c] = False
    pol = lambda L: np.asarray((lambda M: ([ImageDraw.Draw(M).polygon([(x * 2, y * 2) for x, y in q], fill=255) for q in L], M)[1])(Image.new('L', (W * 2, H * 2), 0)).resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    if 'bryla' in C:                                                               # ciemna obwódka ziemi przy pustym tle rozpływa się
        odl = cv2.distanceTransform((sr[..., 3] > 120).astype(np.uint8), cv2.DIST_L2, 5); wyg = np.clip((odl - 4) / C['brzeg'], 0, 1); sr[..., 3] *= np.maximum(cv2.GaussianBlur(pol([C['bryla']]), (0, 0), .8), wyg * wyg * (3 - 2 * wyg))
    zm = cv2.morphologyEx((roz & ok).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))); zm = cv2.morphologyEx(zm, cv2.MORPH_OPEN, np.ones((5, 5)))
    kon, _ = cv2.findContours(zm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); zm[:] = 0; cv2.drawContours(zm, [q for q in kon if cv2.contourArea(q) > 900], -1, 1, -1)
    m = ((zm > 0) | ((GR[..., 3] > 20) & ok)); m &= ~((OB[..., 3] > 128) & (zm == 0)); m = cv2.dilate(m.astype(np.uint8), np.ones((9, 9))); m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.2)[..., None]
    sr[..., :3] *= 1 - (1 - C['jasno']) * cv2.GaussianBlur(zm.astype(np.float32), (0, 0), 3)[..., None]
    a = sr[..., 3:] * m + B0[..., 3:] * (1 - m); B = np.dstack([np.where(a > .5, (sr[..., :3] * sr[..., 3:] * m + B0[..., :3] * B0[..., 3:] * (1 - m)) / np.maximum(a, .5), 0), a])
    # resztki przednich ścian: kolor z nowego obrazu, głębia z dawnych pasków tej samej kolumny
    F = pol(C['front'])
    kol = {}
    for p in moje: kol.setdefault(round(p[4], 1), []).append(p)
    zas_a = np.asarray(zas).copy(); dr = cv2.GaussianBlur((cv2.GaussianBlur(np.abs(pm(sr) - pm(caly)).max(2), (0, 0), 1.1) > 20).astype(np.float32), (0, 0), 1) * (zm > 0)
    for p in obce:                                                                 # sztachety i murek stojące przed budynkiem miały w sobie kawałki dawnej ściany
        x, y = PX(p); h, d = min(p[3], H - y), min(p[2], W - x); y0, x0 = max(0, -y), max(0, -x); f = zas_a[p[1] + y0:p[1] + h, p[0] + x0:p[0] + d, 3]; f[:] = (f * (1 - np.clip(dr[y + y0:y + h, x + x0:x + d] * 1.6, 0, 1))).astype(np.uint8)
    zas = Image.fromarray(zas_a)
    nowe = []                                                                      # (piksele, x, y, z, grupa)
    for p in moje:
        x, y = PX(p); x2, y2 = min(W, x + p[2]), min(H, y + p[3]); t = np.asarray(zas.crop((p[0], p[1], p[0] + x2 - x, p[1] + y2 - y)))[..., 3]; q = sr[y:y2, x:x2].copy(); q[..., 3] *= F[y:y2, x:x2] * (t > 100); nowe.append((q, x, y, p[6] - .3, None))
    # to, czego dawne paski nie miały (ciemne wnętrze za drzwiami), gaśnie razem z frontem, ale leży za kimś, kto stoi w progu
    n1 = np.asarray(zloz(Image.fromarray(B.clip(0, 255).astype(np.uint8)), moje + obce, zas)).astype(np.float32); br = (cv2.GaussianBlur(np.abs(pm(n1) - pm(caly)).max(2), (0, 0), 1.2) > 9) & (m[..., 0] > .02) & (caly[..., 3] > 30); br = cv2.dilate(br.astype(np.uint8), np.ones((3, 3))); E = caly.copy(); E[..., 3] *= cv2.GaussianBlur(br.astype(np.float32), (0, 0), .7); print(id_, 'brakujące', int(br.sum()))
    xs = sorted(kol); front = lambda X: max(p[6] for p in kol[min(xs, key=lambda q: abs(q - X))]); ax = np.where(br.any(0))[0]
    if len(ax):
        for x in range(ax[0], ax[-1] + 1, 32): nowe.append((E[:, x:x + 33].copy(), x, 0, front(w['x'] + x * w['kx']) - C['drzwi'], g))
    xx, yy, wr = 2, zas.height + 2, 0; poz = []
    for q, x, y, z, gr in nowe:
        r = np.where((q[..., 3] > 6).any(1))[0]
        if not len(r): continue
        q = q[r[0]:r[-1] + 1]
        if xx + q.shape[1] + 2 > zas.width: xx = 2; yy += wr + 2; wr = 0
        poz.append((q, xx, yy, x, y + int(r[0]), z, gr)); xx += q.shape[1] + 2; wr = max(wr, q.shape[0])
    Z = np.zeros((yy + wr + 2, zas.width, 4), np.float32); Z[:zas.height] = np.asarray(zas)
    for q, ax_, ay, x, y, z, gr in poz: Z[ay:ay + q.shape[0], ax_:ax_ + q.shape[1]] = q; w['paski'].append([ax_, ay, q.shape[1], q.shape[0], round(w['x'] + x * w['kx'], 1), round(w['y'] + y * w['ky'], 1), round(z, 1)] + ([gr] if gr is not None else []))
    w['sciany'] = [C.get('sciany', {}).get((q[0], q[2]), q) for q in w['sciany']]; w['kola'] += C.get('kola', [])
    if w.get('plomienie'): w['plomienie'] = [q[:5] if len(q) > 5 and q[5] == g else q for q in w['plomienie']]   # pochodnie wiszą na niskiej części muru, więc nie gasną po wejściu
    w['wnetrza'][g]['alfa'] = C['alfa']; js = js[:i0] + json.dumps(w, ensure_ascii=False, separators=(',', ':')) + js[i0 + dl:]
    Bi, Zi = [Image.fromarray(q.clip(0, 255).astype(np.uint8)) for q in (B, Z)]; os.makedirs(WY, exist_ok=True); Bi.save(f'{WY}/wz-{id_}.webp', quality=90, method=5); Zi.save(f'{WY}/wz-{id_}-zaslony.webp', quality=90, method=5); print(id_, len(poz), Zi.size)
    wid = zloz(Bi, w['paski'], Zi); wsr = zloz(Bi, [p for p in w['paski'] if not (len(p) == 8 and p[7] == g)], Zi); o2 = (o[0] - 40, o[1], o[2] + 60, o[3] + 40); r = Image.new('RGB', ((o2[2] - o2[0]) * 3, 780), (90, 60, 90))
    for i, q in enumerate((Image.fromarray(caly.astype(np.uint8)), wid, wsr)): q = q.crop(o2); r.paste(q, (i * (o2[2] - o2[0]), 0), q)
    pod.append(r)
open(f'{WY}/kurhan-wzorce.js', 'w', encoding='utf8').write(js)
# spalony dom: osobny obraz dom-spalony-spod.webp (gra/podstawy-budowli.js: resztki, srodek)
if os.path.exists(f'{WE}/dom-srodek.png'):
    q = klucz(f'{WE}/dom-srodek.png', 2688, 1512); r = np.zeros((1420, 1042, 4), np.float32); r = q[50:1470, 823:1865]; P = np.dstack([r[..., :3] * r[..., 3:] / 255, r[..., 3]]); P = cv2.resize(P, (796, 1085), interpolation=cv2.INTER_AREA); A = P[..., 3:]; P = np.dstack([np.where(A > 1, P[..., :3] * 255 / np.maximum(A, 1), 0), A]).clip(0, 255).astype(np.uint8); Image.fromarray(P).save(f'{WY}/dom-spalony-spod.webp', quality=90, method=5)
if len(sys.argv) > 3: q = Image.new('RGB', (max(p.width for p in pod), 780 * len(pod))); [q.paste(p, (0, i * 780)) for i, p in enumerate(pod)]; q.save(sys.argv[3], quality=88)
