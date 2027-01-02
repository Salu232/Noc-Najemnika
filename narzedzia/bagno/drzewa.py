# Drzewa Bagna (v586) z jednego obrazka Sala bagno_drzewa_wzor.jpeg (pięć drzew na jednolitym szarym tle): python3 -I drzewa.py <obraz> <katalog grafika/bagno>
# Tło znika dokładnie (także prześwity między gałęziami), jasna kora i liście dostają nocną, mokrą paletę Bagna, końce korzeni wchodzą w błoto.
import sys, json, numpy as np, cv2
im = cv2.imread(sys.argv[1]).astype(np.float32); OUT = sys.argv[2]; H, W = im.shape[:2]
NAZWY = ['drz-olcha', 'drz-brzoza', 'drz-wierzba', 'drz-splecione', 'drz-prochno']; WYS = 620
BRZOZA = [[577, 168], [606, 205], [612, 255], [600, 300], [640, 290], [700, 262], [706, 272], [640, 305], [598, 322], [590, 380], [560, 440], [610, 425], [625, 445], [560, 450], [545, 470], [540, 515], [522, 545], [508, 600], [500, 655], [470, 690], [425, 655], [440, 600], [455, 510], [478, 480], [460, 455], [455, 400], [470, 410], [472, 470], [510, 440], [535, 330], [530, 290], [545, 315], [560, 250]]   # biała kora: jaśniejsza niż tło, ma zostać pełna (piksele podglądu 1600)
tlo = np.median(np.concatenate([im[:40].reshape(-1, 3), im[-40:].reshape(-1, 3)]), 0); g = cv2.GaussianBlur(im, (0, 0), 25); r = np.abs(im - tlo).max(2)
# 1. tło: wszystko połączone z brzegiem obrazu i płaskie prześwity w koronie
b = (r < 13).astype(np.uint8); n, L, St, _ = cv2.connectedComponentsWithStats(b, connectivity=4); sr = np.bincount(L.ravel(), r.ravel(), n) / np.maximum(1, np.bincount(L.ravel(), minlength=n))
dobre = (sr < 5.5) & (St[:, 4] > 14); dobre[0] = False; dobre[L[0, 0]] = True; T = dobre[L]
# 2. krawędź: kontur jest czarny, więc krycie = o ile piksel jest ciemniejszy od tła; barwa po odjęciu tła
blisko = cv2.dilate(T.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0; Y = im @ np.array([.11, .59, .3], np.float32); Yt = float(tlo @ np.array([.11, .59, .3]))
a = np.where(T, 0, 1).astype(np.float32); kr = np.clip((Yt - Y - 5) / (Yt - 62), 0, 1); a = np.where(blisko & ~T, kr, a); a = np.where(T, np.clip(kr - .05, 0, 1) * (r > 9), a)
# blade tło namalowane między liśćmi i witkami, trawą i korzeniami: krycie z ciemności; pełne zostaje to, co w okolicy ciemne (pień), i cała kora brzozy
D = cv2.morphologyEx((Y < 152).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); D = cv2.morphologyEx(D, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))); pelne = cv2.GaussianBlur(D.astype(np.float32), (0, 0), 1.2); brzoza = np.zeros((H, W), np.uint8); cv2.fillPoly(brzoza, [np.round(np.array(BRZOZA) * W / 1600).astype(np.int32)], 255); pelne = np.maximum(pelne, cv2.GaussianBlur(brzoza, (0, 0), 2) / 255.)
a = np.where(T, a, np.minimum(a, np.maximum(np.clip((Yt - Y - 9) / (Yt - 118), 0, 1), pelne)))
q = np.maximum(a, .05)[..., None]; F = np.clip((im - (1 - a[..., None]) * tlo) / q, 0, 255)
# 3. pięć drzew: największe spójne kawałki, drobiazgi (źdźbła, liście) do najbliższego
m = cv2.dilate((a > .12).astype(np.uint8), np.ones((3, 3), np.uint8)); n, L, St, C = cv2.connectedComponentsWithStats(m); duze = sorted(sorted(range(1, n), key=lambda i: -St[i, 4])[:5], key=lambda i: C[i][0]); print([int(St[i, 4]) for i in duze])
przy = np.zeros(n, int) - 1
for i in range(1, n): przy[i] = min(range(5), key=lambda k: max(St[duze[k], 0] - C[i][0], C[i][0] - St[duze[k], 0] - St[duze[k], 2], 0) * 9 + abs(C[i][0] - C[duze[k]][0]) * .2) if i not in duze else duze.index(i)
gl = lambda x, u, v: np.clip((x - u) / (v - u), 0, 1) ** 2 * (3 - 2 * np.clip((x - u) / (v - u), 0, 1)); wyn = {}
def szum(h, w, s, z): e = np.random.default_rng(z).random((int(h / s) + 3, int(w / s) + 3)).astype(np.float32); return cv2.resize(e, (w, h), interpolation=cv2.INTER_CUBIC)
for k, nazwa in enumerate(NAZWY):
    M = (przy[L] == k) & (L > 0); ak = a * M; ys, xs = np.where(ak > .1); x0, x1, y0, y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4; f, al = F[y0:y1, x0:x1], ak[y0:y1, x0:x1]
    sk = WYS / 1000; p = cv2.resize(np.dstack([f * al[..., None], al]), None, fx=sk, fy=sk, interpolation=cv2.INTER_AREA); al = p[..., 3]; f = p[..., :3] / np.maximum(al, .004)[..., None]; h, w = al.shape; yy, xx = np.mgrid[0:h, 0:w]; t = yy / h
    # 4. barwa: ścięte światła (biała kora brzozy), cień chłodny, dół ciemny i mokry
    y = f @ np.array([.11, .59, .3], np.float32); y2 = np.where(y > 112, 112 + (y - 112) * (.52 if k == 1 else .7), y); f = f * (y2 / np.maximum(y, 1))[..., None]; sz = f.mean(2, keepdims=True); f = sz + (f - sz) * .92
    if k in (0, 2): j = gl(f.mean(2), 78, 120)[..., None] * gl(1 - t, .22, .34)[..., None]; f = f * (1 - j) + f.mean(2, keepdims=True) * np.array([.50, .74, .66]) * j   # blade liście i witki w tle: zgaszona zieleń zamiast szarości
    if k == 1: f = f * .86
    f = f * (1 - .30 * gl(1 - y2 / 90, 0, 1)[..., None] * np.array([-.25, .1, .35])); f *= (1 - .42 * gl(t, .80, 1.0))[..., None]
    pien = al[int(h * .80):int(h * .86)].sum(0); ax = float((pien * np.arange(w)).sum() / pien.sum() / w); bok = np.abs(xx / w - ax) * 2
    gr = .995 - .05 * np.clip(bok, 0, 1) + (szum(h, w, 14, k + 40) - .5) * .06; al = al * (1 - gl(t, gr - .05, gr + .012))
    cv2.imwrite(f'{OUT}/{nazwa}.webp', np.dstack([np.clip(f, 0, 255), al * 255]).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90]); wyn[nazwa] = [round(ax, 3), w, h]
print(json.dumps(wyn))
