# v580: staw przy młynie (B4) przechodzi miękko w jezioro i strumień. Obraz wzorca kończył się równą kreską na wodzie,
# więc jego woda gaśnie na ok. 170 j. nierówno jak fale; głaz, trzciny i słupy zostają. Róg przy trakcie oddaje brzeg drodze.
# python3 -I mlyn-przejscie.py <katalog z oryginałami v565> <katalog wyjściowy>
import sys, numpy as np, cv2
from PIL import Image
WE, WY = sys.argv[1] + '/', sys.argv[2] + '/'
KX, KY, X0, Y0 = 0.78125, 0.84821, 1557.0, 3820.2
a = np.asarray(Image.open(WE + 'wz-mlyn.webp').convert('RGBA')).copy(); n = np.asarray(Image.open(WE + 'wz-mlyn-nurt.webp').convert('RGB')).copy()
H, W = a.shape[:2]; hn = n.shape[0] // 2
x, y = np.meshgrid(X0 + np.arange(W) * KX, Y0 + np.arange(H) * KY)
r = np.random.default_rng(580)
def szum(sx, sy):
    k = r.random((int(H * KY / sy) + 3, int(W * KX / sx) + 3)).astype(np.float32); return cv2.resize(k, (W, H), interpolation=cv2.INTER_CUBIC) - 0.5
def st(p, q, v): t = np.clip((v - p) / (q - p), 0, 1); return t * t * (3 - 2 * t)
fale = szum(230, 66) * 66 + szum(74, 22) * 46 + szum(26, 9) * 18
zostaje = st(4892, 4736, y + fale)
# róg przy trakcie: linia brzegu jak w rozdzialy/kurhan-wzorce.js (zatoka), namalowana woda na lewo od niej znika
BRZEG = [(1962, 4778), (1984, 4800), (2022, 4832), (2050, 4880), (2066, 4935)]
bx = np.interp(y, [q[1] for q in BRZEG], [q[0] for q in BRZEG]); zostaje *= 1 - st(4768, 4792, y) * (1 - st(bx - 6, bx + 34, x + szum(34, 26) * 18))
woda = cv2.resize(n[:hn, :, 2].astype(np.float32) / 255, (W, H), interpolation=cv2.INTER_LINEAR)
woda = np.where((y > 4850) & (woda > 0.004) | (y > 4896), 1.0, woda); woda = np.maximum(woda, st(4768, 4806, y + szum(60, 30) * 16) * (1 - st(bx, bx + 40, x)) * st(1892, 1962, x + szum(52, 40) * 24))
wiel = lambda pkt: cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array(pkt, np.int32)], 1)
trzciny = wiel([(1410, 1240), (1450, 1128), (1500, 1100), (1570, 1112), (1616, 1186), (1648, 1212), (1674, 1200), (1676, 1234), (1712, 1250), (1722, 1297), (1405, 1297)]).astype(np.float32); trzciny = np.where(np.arange(W)[None, :] < 1520, cv2.GaussianBlur(trzciny, (0, 0), 34), cv2.GaussianBlur(trzciny, (0, 0), 5)); woda = np.maximum(woda, trzciny)   # tło pod trzcinami znika, same trzciny stoją w paskach zasłon (wz-mlyn-zaslony)
woda = cv2.GaussianBlur(np.clip(woda * 1.3, 0, 1).astype(np.float32), (0, 0), 2.2); zostaje *= 1 - trzciny * st(4750, 4800, y + szum(90, 30) * 30)
M = 1 - (1 - zostaje) * woda
KL = [(1500, 4640), (2397, 4640), (2473, 4640), (2652, 4684), (2834, 4784), (2927, 4834), (2969, 4857), (3300, 4860)]; M[y < np.interp(x, [q[0] for q in KL], [q[1] for q in KL])] = 1   # za kładką bez zmian
a[..., 3] = np.round(a[..., 3] * M).astype(np.uint8)
m = cv2.resize((M * (1 - st(4776, 4800, y) * (1 - st(bx - 4, bx + 30, x)))).astype(np.float32), (n.shape[1], hn), interpolation=cv2.INTER_AREA); n[:hn, :, 2] = np.round(n[:hn, :, 2] * m).astype(np.uint8)
Image.fromarray(a).save(WY + 'wz-mlyn.webp', quality=92, alpha_quality=100, method=6); Image.fromarray(n).save(WY + 'wz-mlyn-nurt.webp', lossless=True, method=6)
# kałuże traktu na wzorcu Karawany kończyły się prostą krawędzią przy samej wodzie: gasną nierówno w trawę
k = np.asarray(Image.open(WE + 'wz-karawana.webp').convert('RGBA')).copy(); H, W = k.shape[:2]; KX = KY = 1.0
u, v = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); q = szum(60, 44) * 74 + szum(22, 16) * 34
gora = 1 - st(1722, 1790, u + q) * (1 - st(318, 372, v)); dol = 1 - st(1672, 1742, u + q) * st(372, 440, v) * (1 - st(640, 700, v)) ; kaluza = 1 - st(1590, 1690, u + q) * st(548, 606, v + q * 0.5) * (1 - st(612, 640, v)) * 0.85
napis = 1 - st(1738, 1752, u) * st(590, 606, v) * (1 - st(646, 662, v))
k[..., 3] = np.round(k[..., 3] * gora * dol * kaluza * napis).astype(np.uint8); Image.fromarray(k).save(WY + 'wz-karawana.webp', quality=92, alpha_quality=100, method=6)
