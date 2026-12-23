# v665 (Sal, Bagno: „a te drzewa nie są dalej wtopione, trochę kiepsko, jak tak stoją”): każde drzewo Bagna siedzi w ziemi.
# Olcha zapada się o całe rozwidlone „nóżki”, a przed korzeniami wszystkich pięciu gatunków rosną kępy z naszych arkuszy (ati/kepki, rekwizyty), malowane w tym samym pliku.
# python3 -I wtop.py <katalog grafika> <rekwizyty.js> [podgląd.jpg] → bagno/drz-*-lad.webp i liczby do rozdzialy/bagno.js
import sys, re, numpy as np, cv2
G = sys.argv[1] + '/'; RJ = open(sys.argv[2], encoding='utf8').read()
rd = lambda p: cv2.imread(G + p, cv2.IMREAD_UNCHANGED).astype(np.float32)
RK = rd('rekwizyty.webp'); KE = rd('ati/kepki-wtapianie-trawa-mech.webp')
KR = [(0, 0, 200, 87), (204, 0, 200, 79), (408, 0, 200, 85), (612, 0, 200, 85), (816, 0, 200, 78), (1020, 0, 200, 81)]
st = lambda x, u, v: np.clip((x - u) / (v - u), 0, 1) ** 2 * (3 - 2 * np.clip((x - u) / (v - u), 0, 1))
rng = np.random.default_rng(665)
def szum(H, W, s): e = rng.random((int(H / s) + 3, int(W / s) + 3)).astype(np.float32); return cv2.resize(e, (W, H), interpolation=cv2.INTER_CUBIC)
def wez(n):
    if isinstance(n, int): x, y, w, h = KR[n]; q = KE[y:y + h, x:x + w].copy()
    else: m = re.search(r'"%s":\{"x":(\d+),"y":(\d+),"w":(\d+),"h":(\d+)' % n, RJ); x, y, w, h = map(int, m.groups()); q = RK[y:y + h, x:x + w].copy()
    f, a = q[..., :3], q[..., 3] / 255
    a = a * (1 - st(f.min(2), 105, 150) * (f.max(2) - f.min(2) < 45)); return np.dstack([f, np.clip(a, 0, 1)])   # bez białych resztek tła na końcach źdźbeł
def kladz(P, n, cx, dol, szer, jasn=1., barwa=(.94, 1., .92), pion=1., lus=False, krycie=1.):   # P: płótno premultiplied; cx, dol: środek i dolna krawędź kępy; dół i boki kępy rozpływają się w ziemi
    q = wez(n); h, w = q.shape[:2]; q = q[:, ::-1] if lus else q; k = szer / w; W, H = max(4, int(w * k)), max(4, int(h * k * pion))
    q[..., :3] *= q[..., 3:]; q = cv2.resize(q, (W, H), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); m = (1 - st(yy / H + (szum(H, W, 7) - .5) * .22, .72, 1.0)) if isinstance(n, int) or n[0] != 't' else 1 - .8 * st(yy / H, .8, 1)
    if isinstance(n, int): m = m * st(np.minimum(xx, W - xx) / W + (szum(H, W, 6) - .5) * .06, .0, .10)
    q *= (np.clip(m, 0, 1) * krycie)[..., None]; q[..., :3] *= np.array(barwa, np.float32) * jasn
    x0, y0 = int(cx - W / 2), int(dol - H); a0, b0 = max(0, -x0), max(0, -y0); a1, b1 = min(W, P.shape[1] - x0), min(H, P.shape[0] - y0); s = q[b0:b1, a0:a1]
    c = P[y0 + b0:y0 + b1, x0 + a0:x0 + a1]; c[:] = s + c * (1 - s[..., 3:])
PX, PD = 60, 60
# plik, środek korzeni x, linia ziemi z przodu / po bokach, pół szerokości korzeni, stara kotwica [x, y], od której linii gasić szare kreski, kępy: [arkusz, dx, dy, szer, jasność, lustro]
DRZ = {
  'olcha': dict(cx=166, przod=528, bok=498, r=150, kot=(.466 * 373, 520), wys=1.12, szare=0, tnij=1, kepy=[
      ['mech_a', -98, 6, 120, 1.3, 0], ['mech_c', 104, 8, 120, 1.05, 0], ['trawa_c', -146, -12, 74, .95, 0], ['trawa_a', 143, -10, 70, .95, 1], [5, -52, 22, 190, .80, 0], [2, 74, 24, 180, .80, 1], ['trawa_d', 12, 20, 66, 1., 0], ['trawa_f', -112, 16, 60, 1., 0]]),
  'wierzba': dict(cx=168, przod=472, bok=440, r=140, kot=(.439 * 417, .93 * 490), wys=.92, szare=408, kepy=[
      ['trawa_c', -118, -14, 66, .95, 0], ['trawa_a', 126, -12, 62, .95, 1], ['mech_d', -76, 16, 104, .95, 0], [5, 58, 20, 170, .78, 1], ['trawa_d', -22, 16, 60, 1., 0], ['trawa_f', -92, 8, 52, 1., 1]]),
  'prochno': dict(cx=164, przod=478, bok=436, r=150, kot=(.504 * 330, .925 * 495), wys=.70, szare=405, kepy=[
      ['trawa_a', -138, -14, 74, .9, 0], ['trawa_c', 140, -14, 74, .9, 1], ['mech_c', -80, 14, 120, 1.05, 0], [0, 66, 20, 190, .66, 0], ['trawa_d', -8, 14, 70, .95, 0], ['trawa_f', -106, 8, 60, .95, 0]]),
  'splecione': dict(cx=156, przod=604, bok=574, r=112, kot=(.502 * 312, .95 * 623), wys=1.0, szare=520, kepy=[
      ['trawa_c', -98, -10, 62, .95, 0], ['trawa_a', 100, -8, 60, .95, 1], ['mech_a', 62, 16, 104, 1.3, 0], [5, -46, 18, 160, .78, 0], ['trawa_d', 22, 14, 58, 1., 1], ['trawa_f', 84, 10, 50, 1., 0]]),
  'brzoza': dict(cx=118, przod=596, bok=572, r=98, kot=(.294 * 388, .955 * 616), wys=1.02, szare=572, kepy=[
      ['trawa_a', -82, -8, 60, .95, 0], ['trawa_c', 84, -6, 60, .95, 1], ['mech_c', -46, 16, 100, 1.05, 0], [2, 40, 20, 150, .8, 1], ['trawa_d', -4, 14, 54, 1., 0], ['trawa_f', -70, 10, 50, 1., 1]]),
}
pod = []
for n, D in DRZ.items():
    A = rd(f'bagno/drz-{n}.webp'); h, w = A.shape[:2]; H, W = h + PD, w + 2 * PX
    f = np.zeros((H, W, 3), np.float32); a = np.zeros((H, W), np.float32); f[:h, PX:PX + w] = A[..., :3]; a[:h, PX:PX + w] = A[..., 3] / 255
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); cx = PX + D['cx']; u = (xx - cx) / D['r']; linia = D['przod'] - (D['przod'] - D['bok']) * np.clip(u * u, 0, 1.6)
    if D['szare']:   # szare kreskowanie i białe resztki między korzeniami → ciemna ziemia
        s = (f.max(2) - f.min(2) < 24) * st(f.min(2), 62, 96) * st(yy, D['szare'] - 6, D['szare'] + 6); s = cv2.GaussianBlur(cv2.dilate(s, np.ones((3, 3), np.uint8)), (0, 0), .8)
        f = f * (1 - s[..., None]) + np.array([20, 27, 25], np.float32) * s[..., None]
    if D.get('tnij'):   # olcha: tylne, szare korzenie w cień; „nóżki” znikają pod ziemią
        s = (f.max(2) - f.min(2) < 16) * st(f.mean(2), 60, 84) * st(yy, 425, 450); s = cv2.GaussianBlur(cv2.dilate(s, np.ones((3, 3), np.uint8)), (0, 0), 1.2)
        f *= (1 - .62 * s)[..., None]; a = a * (1 - st(yy, linia - 12 + (szum(H, W, 8) - .5) * 12, linia + 5 + (szum(H, W, 8) - .5) * 12))
    else: a = a * (1 - .9 * st(yy, linia - 4, linia + 22))
    P = np.dstack([f * a[..., None], a])
    # cień i ciemna ziemia pod korzeniami (rysowane POD drzewem), najgłębiej w łukach korzeni
    rr = np.sqrt(u ** 2 * .82 + ((yy - (D['bok'] + D['przod']) / 2) / (D['r'] * .30)) ** 2) + (szum(H, W, 22) - .5) * .34 + (szum(H, W, 8) - .5) * .16
    K = (1 - st(rr, .35, 1.12)) * .80; zi = np.array([17, 25, 22], np.float32) + (szum(H, W, 5)[..., None] - .5) * 12
    if D.get('tnij'): K = np.maximum(K, .93 * (1 - st(np.abs(u), .62, .86)) * st(yy, 452 + 26 * u * u * 2, 492 + 26 * u * u * 2) * (1 - st(yy, linia - 14, linia + 8)))
    P = P + np.dstack([zi * K[..., None], K]) * (1 - P[..., 3:])
    for q, dx, dy, sz, ja, lu in D['kepy']: kladz(P, q, cx + dx, D['przod'] + dy, sz, ja, lus=bool(lu))
    al = np.clip(P[..., 3], 0, 1); out = P[..., :3] / np.maximum(al, .004)[..., None]
    cv2.imwrite(G + f'bagno/drz-{n}-lad.webp', np.dstack([np.clip(out, 0, 255), al * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
    kx, ky = D['kot'][0] + PX, D['kot'][1]; k0 = {'olcha': .93 * 627}.get(n, D['kot'][1])   # skala drzewa bez zmian (olcha odrobinę większa, bo zapadnięta)
    print(f"{{ plik: 'bagno/drz-{n}-lad.webp', ax: {kx / W:.3f}, ay: {ky / H:.3f}, wys: {D['wys'] * ky / k0:.3f} }}")
    pod.append((P, al))
if len(sys.argv) > 3:
    T = np.full((430, 5 * 480, 3), (88, 104, 98), np.float32)
    for i, (P, al) in enumerate(pod): c = P[-400:, :470]; T[10:10 + c.shape[0], i * 480:i * 480 + c.shape[1]] = c[..., :3] + T[10:10 + c.shape[0], i * 480:i * 480 + c.shape[1]] * (1 - np.clip(c[..., 3:], 0, 1))
    cv2.imwrite(sys.argv[3], np.clip(T, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
