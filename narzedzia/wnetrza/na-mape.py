# v842 (Sal, 30.12: „kościół i karczma czemu takie wejście oddzielne, a nie tak jak mamy np chatę”; „Tak, rób oba”): wnętrza z v785 skrócone wzdłuż osi budynku tak, żeby weszły
# w obrys domu na mapie. Usuwany jest pas o wektorze d, a szew idzie tam, gdzie obie strony są najbardziej podobne (skroc). Punkty, przeszkody i paski jadą razem z obrazem.
# python3 na-mape.py <katalog z wn-*.webp z v785> <kurhan-wnetrza.js z v785> <katalog wyjściowy obrazów> <kurhan-wnetrza.js wyjściowy>
import sys, json, numpy as np, cv2
from PIL import Image
GW, JS, GY, JY = sys.argv[1:5]
# d: [(wektor, zakres szwu w x)]; dom, ox, oy, s: gdzie na obrazie domu leży lewy górny róg wnętrza i skala; wyj: o ile px od progu na zewnątrz sięga przejście; os: kierunek od drzwi na zewnątrz
# gz: o ile wyżej niż próg leży głębia filara za drzwiami (kto stoi w drzwiach, jest przed nim). lawki: wielokąty wokół środków całych ławek ze starego obrazu, wklejane po skróceniu w to samo miejsce względem ołtarza (szew ciął je na pół)
M = { 'kosciol': dict(d=[((312, -190), (240, 960))], dom='dom-kosciol', ox=6, oy=48, s=.757, wyj=78, os=(-.80, .60), lustro=False, gz=48, lawki=[[(626, 660), (775, 690), (775, 795), (700, 765), (626, 745)], [(850, 795), (990, 840), (990, 905), (925, 885), (850, 868)], [(785, 838), (850, 872), (935, 895), (935, 965), (785, 925)]]),
      'karczma': dict(d=[((110, -66), (560, 1180)), ((132, 75), (80, 900))], dom='dom-karczma', ox=59, oy=396, s=.65, wyj=150, os=(-.86, .5), lustro=True) }
def przes(I, d): return cv2.warpAffine(I, np.float32([[1, 0, -d[0]], [0, 1, -d[1]]]), (I.shape[1], I.shape[0]))
def szew(I, d, zak, krok=4):
    H, W = I.shape[:2]; a = I.astype(np.float32); b = przes(I, d).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; b[..., :3] *= b[..., 3:] / 255
    C = cv2.GaussianBlur(np.abs(a - b).sum(2), (0, 0), 1.2); C[:, :zak[0]] = 1e6; C[:, zak[1]:] = 1e6; D = np.zeros((H, W), np.float32); T = np.zeros((H, W), np.int16); D[0] = C[0]
    for y in range(1, H):
        best = np.full(W, 1e12, np.float32); bi = np.zeros(W, np.int16)
        for s in range(-krok, krok + 1): v = np.roll(D[y - 1], s) + abs(s) * .8; m = v < best; best[m] = v[m]; bi[m] = s
        D[y] = C[y] + best; T[y] = bi
    c = np.zeros(H, int); c[-1] = int(D[-1].argmin())
    for y in range(H - 1, 0, -1): c[y - 1] = c[y] - T[y][c[y]]
    return c
def lacz(a, b, k):
    a, b = a.astype(np.float32), b.astype(np.float32); A, B = a[..., 3] * (1 - k), b[..., 3] * k; al = A + B
    return np.dstack([(a[..., i] * A + b[..., i] * B) / np.maximum(al, 1e-3) for i in range(3)] + [al]).clip(0, 255).round().astype(np.uint8)
wyn = []; stare = [json.loads(l.strip().rstrip(',')) for l in open(JS, encoding='utf8') if l.strip().startswith('{"id"')]
for w in stare:
    m = M[w['id']]; I = np.asarray(Image.open(f"{GW}/wn-{w['id']}.webp").convert('RGBA')); Z = np.asarray(Image.open(f"{GW}/wn-{w['id']}-zaslony.webp").convert('RGBA')); H, W = I.shape[:2]
    war = []   # paski jako pełne warstwy z głębią
    for ax, ay, aw, ah, x, y, z in w['paski']:
        x0, y0 = max(0, x), max(0, y); L = np.zeros_like(I); q = Z[ay:ay + ah, ax:ax + aw][y0 - y:H - y, x0 - x:W - x]; L[y0:y0 + q.shape[0], x0:x0 + q.shape[1]] = q; war.append((L, z))
    mask = lambda P: cv2.fillPoly(np.zeros((H, W, 4), np.uint8), [np.int32(p) for p in P], (255, 255, 255, 255))
    pod, bry = mask([w['podloga']]), mask(w['bryly']); pkt = {'prog': [list(p) for p in w['prog']], 'kola': [list(p) for p in w['kola']], 'swiatla': [list(p) for p in w['swiatla']]}
    I0, war0 = I.copy(), list(war)
    for d, zak in m['d']:
        c = szew(I, d, zak); X = np.arange(W)[None]; k = np.clip((X - c[:, None]) / 3 + .5, 0, 1); lac = lambda L: lacz(L, przes(L, d), k); I = lac(I); pod = lac(pod); bry = lac(bry); nw = []
        for L, z in war:
            for q, zz in ((L * 1, z), (przes(L, d), z - d[1])):
                q = q.copy(); q[..., 3] = (q[..., 3] * (1 - k if zz == z and q[..., 3].any() and np.array_equal(q, L) else k)).round()
                if (q[..., 3] > 40).sum() > 60: nw.append((q, zz))
        war = nw
        for n in pkt:
            o = []
            for p in pkt[n]:
                x, y = p[0], min(H - 1, max(0, p[1])); X2, Y2 = x - d[0], min(H - 1, max(0, y - d[1]))
                if x < c[y]: o.append(p)
                elif X2 >= c[Y2]: o.append([X2, p[1] - d[1], *p[2:]])
            pkt[n] = o
    for wl in m.get('lawki', []):   # całe ławki z cieniem; ściana z przodu zostaje na wierzchu
        d = m['d'][0][0]; srod = lambda L: [int(v.mean()) for v in np.where(L[..., 3] > 40)[::-1]] if (L[..., 3] > 40).any() else (-1, -1); w_ = lambda p, dx=0, dy=0: cv2.pointPolygonTest(np.float32(wl), (float(p[0] + dx), float(p[1] + dy)), False) >= 0
        lk = [(L, z) for L, z in war0 if w_(srod(L)) and (L[..., 3] > 40).sum() < 15000]; ml = np.zeros((H, W), np.uint8)
        for L, z in lk: ml |= (L[..., 3] > 40).astype(np.uint8)
        ml = cv2.morphologyEx(ml, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); mc = cv2.dilate(ml, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19)), anchor=(9, 4))
        przod = np.zeros((H, W), bool)
        for L, z in war: przod |= (L[..., 3] > 40) & (z > 1100)
        k = cv2.GaussianBlur(np.maximum(mc * .9, ml).astype(np.float32), (0, 0), 1.6); k = np.maximum(k, ml.astype(np.float32)) * (I0[..., 3] > 200)
        T = przes(I0, d); k = przes(k, d) * ~przod * (I[..., 3] > 0); print('ławka', [srod(L) for L, z in lk], int(ml.sum()))
        I = np.dstack([(I[..., i] * (1 - k) + T[..., i] * k).round() for i in range(3)] + [I[..., 3]]).astype(np.uint8)
        war = [(L, z) for L, z in war if not (w_(srod(L), *d) and (L[..., 3] > 40).sum() < 15000)]
        for L, z in lk: q = przes(L, d); q[..., 3] = q[..., 3] * ~przod; war.append((q, z - d[1]))
        for p in w['bryly']:
            if w_(np.mean(p, 0)): bry = np.maximum(bry, mask([[(a - d[0], b - d[1]) for a, b in p]]))
    pr = np.float32(pkt['prog']); sr = pr.mean(0); a = np.float32(m['os']); a /= np.hypot(*a); u = (pr[1] - pr[0]) * .62   # przejście od progu na zewnątrz, trochę szersze niż drzwi
    podm = (pod[..., 3] > 127).astype(np.uint8)
    dH = 160; podm = cv2.copyMakeBorder(podm, 0, dH, dH, 0, cv2.BORDER_CONSTANT); cv2.fillConvexPoly(podm, np.int32([q + (dH, 0) for q in (pr[0] - a * 20, pr[1] - a * 20, sr + u + a * (m['wyj'] * 1.25 + 45), sr - u + a * (m['wyj'] * 1.25 + 45))]), 1)
    podm = cv2.morphologyEx(podm, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    kont = lambda q, e: [cv2.approxPolyDP(k_, e, True)[:, 0].tolist() for k_ in cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0] if cv2.contourArea(k_) > 250]
    podloga = [[x - dH, y] for x, y in max(kont(podm, 3), key=lambda q: cv2.contourArea(np.int32(q)))]; bryly = kont(cv2.morphologyEx((bry[..., 3] > 127).astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)), 3)
    al = I[..., 3] > 8; ys, xs = np.where(al); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; I = I[y0:y1, x0:x1]; w2, h2 = I.shape[1], I.shape[0]
    f = (lambda x: w2 - x) if m['lustro'] else (lambda x: x); P = lambda q: [[int(round(f(p[0] - x0))), int(round(p[1] - y0)), *p[2:]] for p in q]
    L2 = []
    for q, z in war:
        q = q[y0:y1, x0:x1]; yy, xx = np.where(q[..., 3] > 0); 
        if not len(yy): continue
        b = q[yy.min():yy.max() + 1, xx.min():xx.max() + 1]; bx = int(xx.min())
        if m['lustro']: b = b[:, ::-1]; bx = w2 - bx - b.shape[1]
        L2.append((b, bx, int(yy.min()), round(float(z - y0), 1)))
    if m['lustro']: I = I[:, ::-1]
    # ściana z drzwiami: część za progiem (wyżej na mapie) leży zawsze za tym, kto wyszedł; część przed progiem ma znak 1 i schodzi za bohatera, gdy ten stoi na zewnątrz (rysowanie.js)
    pg = sorted(P(pkt['prog']), key=lambda q: q[1]); sx = int((pg[0][0] + pg[1][0]) / 2); L3 = []
    for b, bx, by, z in L2:
        if z < pg[1][1] - 20 or b.shape[0] * b.shape[1] < 10000: L3.append((b, bx, by, z)); continue
        c = min(max(sx - bx, 0), b.shape[1])
        for q, qx in ((b[:, :c], bx), (b[:, c:], bx + c)):
            yy, xx = np.where(q[..., 3] > 0) if q.size else ([], [])
            if not len(yy): continue
            q = q[yy.min():yy.max() + 1, xx.min():xx.max() + 1]; gora = (qx < sx) == (pg[0][0] < sx)
            L3.append((q, qx + int(xx.min()), by + int(yy.min()), float(pg[0][1] - m.get('gz', 5)) if gora else z, *(() if gora else (1,))))
    L2 = L3
    L2.sort(key=lambda q: -q[0].shape[0]); AW = 2048; px = py = 2; rz = 0; wsp = []
    for b, *_ in L2:
        if px + b.shape[1] + 2 > AW: px = 2; py += rz + 2; rz = 0
        wsp.append((px, py)); px += b.shape[1] + 2; rz = max(rz, b.shape[0])
    A = np.zeros((py + rz + 2, AW, 4), np.uint8); paski = []
    for (b, bx, by, *z), (px, py) in zip(L2, wsp): A[py:py + b.shape[0], px:px + b.shape[1]] = b; paski.append([px, py, b.shape[1], b.shape[0], bx, by, *z])
    Image.fromarray(I).save(f"{GY}/wn-{w['id']}.webp", quality=92, alpha_quality=100, method=6); Image.fromarray(A).save(f"{GY}/wn-{w['id']}-zaslony.webp", quality=92, alpha_quality=100, method=6)
    osx = [-m['os'][0] if m['lustro'] else m['os'][0], m['os'][1]]
    wyn.append(dict(id=w['id'], nazwa=w['nazwa'], dom=m['dom'], w=w2, h=h2, ox=round(m['ox'] + float(x0) * m['s'], 1), oy=round(m['oy'] + float(y0) * m['s'], 1), s=m['s'], podloga=P(podloga), prog=P(pkt['prog']), wyj=m['wyj'], os=osx, bryly=[P(q) for q in bryly] + [[list(p) for p in q] for q in m.get('dod', [])], kola=P(pkt['kola']), swiatla=P(pkt['swiatla']), paski=paski)); print(w['id'], w2, h2, 'paski', len(paski), 'bryły', len(bryly), 'podłoga', len(podloga), A.shape)
open(JY, 'w', encoding='utf8').write('// Plik z narzędzia (narzedzia/wnetrza/na-mape.py), nie edytować ręcznie. Wnętrza kościoła i karczmy leżą w obrysie domów na mapie (wnetrza.js). Punkty w pikselach obrazu wn-<id>.webp;\n// ox, oy, s: miejsce i skala na obrazie domu; prog: linia drzwi, wyj: ile px przejścia za progiem, os: kierunek na zewnątrz; paski: [x, y, w, h w atlasie, x, y w obrazie, głębia, 1 = ściana przed progiem].\nexport default [\n' + ''.join('  ' + json.dumps(q, separators=(',', ':'), ensure_ascii=False) + ',\n' for q in wyn) + '];\n')
