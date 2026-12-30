# v841 (Sal, zrzuty 30 XII: koleiny wjeżdżają na kamienie placu i nagle się kończą): kamienie z malunku wycięte na osobną warstwę, która leży NA błocie traktu.
# python3 bruk-na-koleinach.py <katalog z wz-*.webp> <katalog wyjściowy>   -> wz-grobowiec-bruk.webp, wz-straznica-bruk.webp i wiersze do mapa.brukWierzch
import sys, numpy as np, cv2
from PIL import Image
WE, WY = sys.argv[1:3]; st = lambda p, q, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - p) / (q - p), 0, 1))
# miejsce: wycinek, obrys bruku (w pikselach wycinka), ile w głąb zostaje cały bruk razem z fugami, x y kx ky
M = { 'grobowiec': ([53, 1198, 934, 1789], [(285, 165), (450, 60), (640, 60), (700, 180), (640, 330), (330, 330), (240, 260), (270, 200)], (40, 120), (6511.7, 4802.8, .90774, .98214)),
      'straznica': ([89, 853, 593, 1382], [(50, 210), (150, 190), (225, 185), (300, 165), (500, 160), (500, 200), (375, 250), (310, 295), (170, 300), (85, 320), (50, 270)], (900, 999), (5605.6, 875.4, .83333, .90774)) }
for n, (b, obrys, (g0, g1), (X, Y, kx, ky)) in M.items():
    a = np.asarray(Image.open(f'{WE}/wz-{n}.webp').convert('RGBA'))[b[1]:b[3], b[0]:b[2]].copy(); H, W = a.shape[:2]; A = a[..., 3] / 255.
    pol = np.zeros((H, W), np.uint8); cv2.fillPoly(pol, [np.int32(obrys)], 1); L = cv2.cvtColor(a[..., :3].copy(), cv2.COLOR_RGB2LAB)[..., 0].astype(np.float32); B = cv2.cvtColor(a[..., :3].copy(), cv2.COLOR_RGB2LAB)[..., 2]
    pel = (A > .7).astype(np.uint8); L[pel == 0] = 0; waga = cv2.GaussianBlur(pel.astype(np.float32), (0, 0), 14); lok = cv2.GaussianBlur(L, (0, 0), 1.) - cv2.GaussianBlur(L, (0, 0), 14) / np.maximum(waga, .05)
    m = ((lok > (-5 if n == 'grobowiec' else 1)) & (pol > 0) & (pel > 0)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    k, lab, s, _ = cv2.connectedComponentsWithStats(m, connectivity=4); kam = np.zeros((H, W), np.float32); ile = 0
    for i in range(1, k):
        if s[i][4] < 150: continue
        if n == 'straznica' and B[lab == i].mean() > 138.5: continue   # glina między kamieniami
        q = (lab == i).astype(np.uint8); q = cv2.morphologyEx(q, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))); kon, _ = cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        q[:] = 0; cv2.drawContours(q, kon, -1, 1, -1); kam = np.maximum(kam, cv2.GaussianBlur(cv2.dilate(q, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.)); ile += 1
    d = cv2.distanceTransform(cv2.copyMakeBorder(cv2.erode(pel, np.ones((3, 3))), 0, 0, 0, 0, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5) if g0 < 900 else np.zeros((H, W), np.float32)
    al = np.maximum(kam, st(g0, g1, d) * cv2.GaussianBlur(pol.astype(np.float32), (0, 0), 3)) * np.clip(A * 1.15, 0, 1); a[..., 3] = (al * 255).round()
    Image.fromarray(a).save(f'{WY}/wz-{n}-bruk.webp', quality=90, alpha_quality=100, method=6); print(n, 'kamieni', ile, f"{{ rys: 'wz-{n}-bruk', x: {X + b[0] * kx:.1f}, y: {Y + b[1] * ky:.1f}, kx: {kx}, ky: {ky}, tint: 0x… }}")
