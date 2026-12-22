# A4: światło run (warstwa ADD) i płyta w portalu jako osobne obrazki obok tła. python3 kopiec-dodatki.py <kopiec.json> <czysty.png> <katalog>
import sys, json, cv2, numpy as np
O = json.load(open(sys.argv[1])); C, D = sys.argv[2], sys.argv[3]; im = cv2.imread(C); run = cv2.imread(C.replace('.png', '-runa.png')); K = im.shape[1] / 2000
def barwa(i):   # to samo co krok 4 w wzorzec.py
    f = np.power(i.astype(np.float32) / 255, O['gamma']) * O['jasnosc']; g = f.mean(2, keepdims=True); return np.clip((g + (f - g) * O['nasycenie']) * np.array(O['mnoznikBGR'], np.float32), 0, 1)
sw = lambda p: [round(float(O['swiat'][0] + (p[0] - O['srodek'][0]) * O['skX']), 1), round(float(O['swiat'][1] + (p[1] - O['srodek'][1]) * O['skY']), 1)]
x0, y0, x1, y1 = 680, 470, 1204, 850; T = lambda i: i[int(y0 * K):int(y1 * K), int(x0 * K):int(x1 * K)]
a, b = T(im).astype(np.float32), T(run).astype(np.float32); r = barwa(np.clip(a + b, 0, 255)) - barwa(a); r = np.clip(r * [1.12, 1, 1.05], 0, 1); al = r.max(2, keepdims=True); o = np.dstack([r / np.maximum(al, .004), al])
yy, xx = np.mgrid[0:o.shape[0], 0:o.shape[1]]; e = np.minimum(np.minimum(xx, o.shape[1] - xx), np.minimum(yy, o.shape[0] - yy)) / 40; o[..., 3] *= np.clip(e, 0, 1)
cv2.imwrite(D + '/wz-kopiec-runa.webp', (o * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
# to samo światło na samym kamieniu: idzie nad paski zasłony kamienia (reszta leży na ziemi)
ks = next(z for z in O['zaslony'] if z['id'] == 'kamien'); m = np.zeros(o.shape[:2], np.uint8); cv2.fillPoly(m, [np.array([[int((v[0] - x0) * K), int((v[1] - y0) * K)] for v in ks['pelne'][0]])], 255, cv2.LINE_AA); k2 = o.copy(); k2[..., 3] *= m / 255.
cv2.imwrite(D + '/wz-kopiec-runak.webp', (k2 * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
# płyta: grafika Atiego (kopiec-plyta) wygięta w skos otworu portalu
q = np.float32([[1163, 440], [1243, 462], [1238, 584], [1163, 556]]); px, py = q.min(0); W, H = [int(v) for v in np.ceil((q.max(0) - q.min(0)) * K)]; p = cv2.imread('grafika/kurhan/kopiec-plyta.webp', -1); h, w = p.shape[:2]
m = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), (q - [px, py]).astype(np.float32) * K); pl = cv2.warpPerspective(p, m, (W, H), flags=cv2.INTER_AREA).astype(np.float32)
pl[..., :3] = np.clip(pl[..., :3] * np.array([.96, 1, 1]) * 1.12, 0, 255); sz = np.linspace(1.0, .8, H)[:, None, None]; pl[..., :3] *= sz; yy, xx = np.mgrid[0:H, 0:W]; dol = (556 + (xx / K / 80) * 28 - py) * K; pl[..., 3] *= np.clip((dol - yy) / (26 * K), .12, 1)   # dół płyty tonie w zimnej mgle
cv2.imwrite(D + '/wz-kopiec-plyta.webp', pl.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
otwor = [[1171, 443], [1195, 452], [1240, 466], [1235, 480], [1233, 520], [1232, 577], [1200, 566], [1170, 552], [1170, 500]]
J = json.load(open(D + '/wz-kopiec.json')); J['runa'] = [*sw((x0, y0)), round(O['skX'] / K, 5), round(O['skY'] / K, 5), sw((0, 719))[1]]; J['plyta'] = {'x': sw((px, py))[0], 'y': sw((px, py))[1], 'kx': round(O['skX'] / K, 5), 'ky': round(O['skY'] / K, 5), 'h': round(float(q[:, 1].max() - py) * O['skY']), 'otwor': [sw(v) for v in otwor], 'prog': sw((1200, 566))}
json.dump(J, open(D + '/wz-kopiec.json', 'w'), separators=(',', ':'))
