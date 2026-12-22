# v582 (Sal: „skąd ta woda w tym wodospadzie wypływa?”): źródło potoku pod Strażnicą. Wodospad i głazy z wzorca B2 (wz-mostek), pomniejszone,
# wychodzą z ciemnej szczeliny w urwisku. python3 -I zrodlo.py <katalog grafika/kurhan> <katalog wyjściowy>
#   wz-zrodlo.webp  głazy, szczelina i woda na postoju, wz-zrodlo-woda.webp i wz-zrodlo-nurt.webp  to samo co przy mostku (gra/woda.js, zrobNurt)
import sys, numpy as np, cv2
from PIL import Image
WE, WY = sys.argv[1] + '/', sys.argv[2] + '/'; X0, Y0, X1, Y1 = 860, 0, 1420, 292      # wycinek w px wz-mostek.webp
a = np.asarray(Image.open(WE + 'wz-mostek.webp').convert('RGBA'))[Y0:Y1, X0:X1].astype(np.float32); w = np.asarray(Image.open(WE + 'wz-mostek-woda.webp').convert('RGB'))[Y0:Y1, X0:X1]
n = np.asarray(Image.open(WE + 'wz-mostek-nurt.webp').convert('RGB')); hn = n.shape[0] // 2; g, d = n[:hn, X0 // 2:X1 // 2 + 0, :], n[hn:, X0 // 2:X1 // 2, :]; g = g[Y0 // 2:Y1 // 2].astype(np.float32); d = d[Y0 // 2:Y1 // 2]
H, W = a.shape[:2]; r = np.random.default_rng(582); y, x = np.mgrid[0:H, 0:W].astype(np.float32); x += X0; y += Y0
szum = lambda s: cv2.resize(r.random((H // s + 3, W // s + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
st = lambda p, q, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - p) / (q - p), 0, 1))
OBRYS = [(918, 118), (946, 78), (1006, 66), (1060, 74), (1196, 66), (1236, 74), (1290, 104), (1336, 150), (1384, 172), (1392, 232), (1330, 252), (1262, 262), (1186, 246), (1172, 236), (1092, 234), (1066, 262), (1010, 256), (956, 240), (912, 196)]
m = cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array([(p - X0, q - Y0) for p, q in OBRYS], np.int32)], 1); od = cv2.distanceTransform(m, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - m, cv2.DIST_L2, 5)
M = st(-3, 19, od + szum(38) * 22 + szum(12) * 9)
# szczelina: nad progiem ciemno, woda wysuwa się z cienia
JAMA = [(992, 90), (1008, 66), (1036, 58), (1050, 40), (1078, 34), (1098, 14), (1134, 10), (1150, 28), (1182, 34), (1194, 54), (1222, 62), (1238, 92)]
j = cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array([(p - X0, q - Y0) for p, q in JAMA], np.int32)], 1); jd = cv2.distanceTransform(j, cv2.DIST_L2, 5) - cv2.distanceTransform(1 - j, cv2.DIST_L2, 5)
sz = st(-7, 9, jd + szum(14) * 9) * st(97, 76, y + szum(20) * 14)
rgb = a[..., :3] * (1 - sz[..., None] * .94) + np.array([12, 14, 16]) * sz[..., None] * .94; cien = .72 + .28 * st(70, 190, y); rgb *= cien[..., None]     # w cieniu urwiska
al = np.maximum(M * np.clip(a[..., 3] / 255 * 1.2, 0, 1), sz * .92)
Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al * 255]).round().astype(np.uint8)).save(WY + 'wz-zrodlo.webp', quality=92, alpha_quality=100, method=6)
Image.fromarray(np.clip(w * cien[..., None], 0, 255).astype(np.uint8)).save(WY + 'wz-zrodlo-woda.webp', quality=88, method=6)
mm = cv2.resize((M * (1 - sz)).astype(np.float32), (g.shape[1], g.shape[0]), interpolation=cv2.INTER_AREA); g[..., 2] *= np.clip(mm * 1.1, 0, 1)
Image.fromarray(np.vstack([g.round().astype(np.uint8), d])).save(WY + 'wz-zrodlo-nurt.webp', lossless=True, method=6); print(W, H, g.shape)
