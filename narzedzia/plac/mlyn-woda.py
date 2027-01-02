# B4: woda i koło młyna z wzorca. python3 mlyn-woda.py <mlyn.json> <katalog z wz-mlyn.webp> <czysty.png>
#   wz-mlyn-woda.webp  sama woda (brzegi, kładka i głazy zalane wodą z sąsiedztwa), wz-mlyn-nurt.webp kierunek nurtu jak w mostek-woda.py (gra/woda.js, zrobNurt)
#   wz-mlyn-kolo.webp  części koła: tarcza 512×512, podpora z osią, dwie łopatki obręczy, deski dna (gra/kolo.js składa je i obraca)
# Do wz-mlyn.json dokłada: woda (młynówka do brodzenia), kladka (deski nad zatoką), zatoka (linia brzegu do jezioroBrzeg), splywy (skąd bryzga), kolo.
import sys, json, cv2, numpy as np
from scipy.ndimage import distance_transform_edt
O = json.load(open(sys.argv[1])); D = sys.argv[2]; CZ = sys.argv[3]; I = O['id']; tl = cv2.imread(f'{D}/wz-{I}.webp', cv2.IMREAD_UNCHANGED); H, W = tl.shape[:2]; SK = O['skala']; x0, y0, x1, y1 = O['kadr']
P = lambda p: (int(round((p[0] - x0) * SK)), int(round((p[1] - y0) * SK)))
def wiel(L):
    m = np.zeros((H, W), np.uint8)
    for q in L: cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA)
    return m
def mas(n): a = cv2.imread(f'{CZ[:-4]}-{n}.png', 0); k = a.shape[1] / 2000; return cv2.resize(a[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)], (W, H), interpolation=cv2.INTER_AREA)
RZEKA = [[1400, 548], [1440, 531], [1480, 513], [1528, 497], [1540, 484], [1536, 462], [1586, 444], [1588, 420], [1650, 405], [1720, 392], [1800, 380], [1800, 484], [1720, 499], [1660, 521], [1640, 531], [1592, 538], [1580, 550], [1556, 562], [1526, 574], [1522, 600], [1508, 640], [1420, 640], [1395, 600]]
WODOSPAD = [[1402, 590], [1412, 562], [1430, 543], [1470, 547], [1520, 562], [1526, 582], [1520, 610], [1508, 640], [1480, 655], [1430, 650], [1398, 640]]
ZAT = [[1060, 838], [1066, 800], [1100, 778], [1118, 772], [1180, 742], [1215, 715], [1290, 660], [1395, 610], [1510, 640], [1536, 664], [1590, 690], [1628, 702], [1700, 706], [1800, 730], [1800, 910], [1760, 920], [1660, 945], [1606, 984], [1590, 996], [1520, 1052], [1478, 1044], [1440, 1054], [1425, 1088], [1410, 1125], [440, 1125], [540, 1040], [565, 1012], [620, 997], [700, 986], [728, 966], [745, 955], [768, 951], [790, 937], [815, 933], [838, 917], [862, 911], [880, 900], [905, 897], [930, 895], [966, 892], [1000, 864], [1040, 846]]
DESKI = [[930, 800], [975, 745], [1060, 736], [1112, 708], [1120, 734], [1592, 984], [1606, 1005], [1530, 1056], [1480, 1046], [1417, 1014], [1331, 972], [1243, 927], [1157, 882], [1073, 840], [1000, 806]]
GLAZY = [[[1536, 660], [1545, 645], [1570, 640], [1592, 658], [1592, 680], [1560, 684], [1538, 674]], [[1562, 500], [1566, 490], [1580, 486], [1592, 494], [1590, 506], [1570, 507]], [[1476, 585], [1480, 562], [1492, 554], [1505, 560], [1500, 575], [1486, 590]], [[903, 1036], [910, 1026], [928, 1023], [946, 1032], [944, 1040], [920, 1042]], [[930, 862], [936, 838], [960, 826], [986, 830], [998, 846], [990, 858], [965, 868]], [[925, 893], [932, 870], [955, 870], [968, 884], [962, 893]], [[1440, 1090], [1444, 1062], [1470, 1044], [1500, 1046], [1510, 1090]]]
BELKI = [[[620, 880], [660, 905], [730, 945], [728, 960], [690, 950], [704, 984], [690, 994], [660, 968], [640, 994], [618, 996], [622, 960]]]
SLUPY = [[[x - 9, d], [x + 9, d], [x + 9, b], [x - 9, b]] for x, d, b in [(1073, 830, 870), (1157, 870, 912), (1243, 915, 954), (1331, 960, 999), (1417, 1000, 1042)]] + [[[x - 20, y], [x + 22, y + 8], [x + 22, y + 22], [x - 20, y + 14]] for x, y in [(1073, 818), (1157, 862), (1243, 904), (1331, 948), (1417, 990)]] + [[[x - 8, g - 3], [x + 9, g - 3], [x + 9, d], [x - 8, d]] for x, g, d in [(1105, 665, 750), (1151, 729, 779), (1235, 773, 820), (1323, 812, 861), (1409, 853, 903), (1495, 894, 946), (1585, 940, 990)]]
NOGI = [[[1282, 702], [1328, 688], [1330, 735], [1306, 752], [1280, 742]], [[1356, 700], [1388, 676], [1400, 708], [1372, 722]]]
rosl = np.max([mas(n) for n in ('trzd', 'trzp', 'trzs', 'linkat')], 0)
m = np.minimum(wiel([RZEKA, ZAT]), 255 - wiel(GLAZY + BELKI + SLUPY + [DESKI])); w = m > 128; ds = distance_transform_edt(w) / SK; mk = np.clip((ds - .8) / 4, 0, 1); mk = mk * mk * (3 - 2 * mk) * (1 - cv2.GaussianBlur(rosl, (0, 0), 1) / 255.)
rgb = tl[..., :3].astype(np.float32); al = tl[..., 3] / 255.; ok = (ds > 3) & (al > .55) & (cv2.dilate(rosl, np.ones((7, 7), np.uint8)) < 60); ix = distance_transform_edt(~ok, return_distances=False, return_indices=True); wo = rgb[ix[0], ix[1]]; g = cv2.GaussianBlur(wo, (0, 0), 5)
dz = distance_transform_edt(ok) / SK; s = np.clip(1 - dz / 3, 0, 1)[..., None]; wo = wo * (1 - s) + g * s; cv2.imwrite(f'{D}/wz-{I}-woda.webp', wo.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
# nurt: młynówka → próg → zatoka, która uspokaja się w stronę jeziora
N = [([[1800, 425], [1700, 440], [1620, 468], [1540, 520], [1490, 556]], 1.0), ([[1800, 470], [1680, 490], [1580, 530]], .7), ([[1430, 548], [1420, 640]], 1.5), ([[1470, 552], [1462, 650]], 1.5), ([[1515, 570], [1500, 645]], 1.5),
     ([[1460, 660], [1430, 720], [1370, 790], [1290, 860], [1190, 940], [1090, 1010], [960, 1080]], .75), ([[1500, 665], [1560, 720], [1570, 800], [1500, 880], [1390, 960], [1260, 1040], [1150, 1110]], .45), ([[1640, 740], [1640, 830], [1580, 920]], .16),
     ([[1212, 745], [1262, 790], [1262, 850], [1170, 920], [1060, 980], [900, 1050], [760, 1100]], .55), ([[1150, 770], [1120, 820], [1050, 880], [960, 940], [840, 990], [700, 1050], [600, 1090]], .28)]
q = 4; h2, w2 = H // q, W // q; yy, xx = np.mgrid[0:h2, 0:w2].astype(np.float32); X = xx * q / SK + x0; Y = yy * q / SK + y0; FX = np.zeros((h2, w2), np.float32); FY = FX.copy(); SW = FX.copy() + 1e-9
gora = Y < np.interp(X, [0, 1380, 1410, 1430, 1470, 1525, 1600, 2000], [0, 0, 560, 543, 547, 565, 600, 600])
for L, sila in N:
    for a, b in zip(L, L[1:]):
        a, b = np.array(a, float), np.array(b, float); v = b - a; dl = np.hypot(*v); t = np.clip(((X - a[0]) * v[0] + (Y - a[1]) * v[1]) / dl ** 2, 0, 1); d = np.hypot(X - a[0] - t * v[0], Y - a[1] - t * v[1])
        wg = dl / (d ** 2 + 14 ** 2) ** 1.6 * np.where(gora == (L[0][1] < 540), 1, 1e-4); FX += wg * v[0] / dl * sila; FY += wg * v[1] / dl * sila; SW += wg
FX /= SW; FY /= SW; ds2 = cv2.GaussianBlur(cv2.resize(ds.astype(np.float32), (w2, h2), interpolation=cv2.INTER_AREA), (0, 0), 2); gy, gx = np.gradient(ds2); gl = np.hypot(gx, gy) + 1e-6; gx /= gl; gy /= gl
doB = np.clip(-(FX * gx + FY * gy), 0, None) * np.clip(1 - ds2 / 26, 0, 1); FX += gx * doB; FY += gy * doB; zw = .4 + .6 * np.clip(ds2 / 24, 0, 1); FX *= zw; FY *= zw
wod = cv2.resize(cv2.GaussianBlur(wiel([WODOSPAD]), (0, 0), 4), (w2 * 2, h2 * 2), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; wody = cv2.resize(wod, (w2, h2)); FX = FX * (1 - wody) - .12 * wody; FY = FY * (1 - wody) + 1.5 * wody
FX = cv2.GaussianBlur(FX, (0, 0), 1.6); FY = cv2.GaussianBlur(FY, (0, 0), 1.6)
L_ = wo.mean(2); pi = np.clip((L_ - cv2.GaussianBlur(L_, (0, 0), 22) - 8) / 60, 0, 1); d2 = lambda z: cv2.resize(z.astype(np.float32), (w2 * 2, h2 * 2), interpolation=cv2.INTER_AREA)
kod = lambda z: np.clip(z / 3.2 + .5, 0, 1); g1 = np.dstack([d2(mk * np.clip(al * 1.15 - .08, 0, 1)), d2(kod(FY)), d2(kod(FX))]); g2 = np.dstack([np.zeros_like(wod), d2(pi), wod])
cv2.imwrite(f'{D}/wz-{I}-nurt.webp', (np.vstack([g1, g2]) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 101])
# części koła w tej samej barwie co tło
def barwa(b): f = np.power(b[..., :3].astype(np.float32) / 255, O['gamma']) * O['jasnosc']; g_ = f.mean(2, keepdims=True); f = np.clip((g_ + (f - g_) * O['nasycenie']) * np.array(O['mnoznikBGR'], np.float32), 0, 1) * 255; return np.dstack([f, b[..., 3] if b.shape[2] == 4 else np.full(b.shape[:2], 255.)])
A = np.zeros((512, 772, 4), np.float32); cz = {n: barwa(cv2.imread(f'{CZ[:-4]}-{n}.png', cv2.IMREAD_UNCHANGED)) for n in ('kolo', 'podpora', 'obrecz', 'dno')}; ph, pw = cz['podpora'].shape[:2]
A[:512, :512] = cz['kolo']; A[:ph, 514:514 + pw] = cz['podpora']; A[300:364, 514:642] = cz['obrecz']; A[370:434, 514:770] = cz['dno']; cv2.imwrite(f'{D}/wz-{I}-kolo.webp', np.clip(A, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
J = json.load(open(f'{D}/wz-{I}.json')); (cx, cy), (wx, wy), kx, ky = O['srodek'], O['swiat'], O['skX'], O['skY']; sw = lambda p: [round(wx + (p[0] - cx) * kx, 1), round(wy + (p[1] - cy) * ky, 1)]; r3 = lambda *v: [round(q_, 3) for q_ in v]
KP = 1.344; J['woda'] = [[sw(p) for p in RZEKA[:20] + [[1470, 552], [1425, 545]]]]
J['kladka'] = [[sw(p) for p in [[960, 800], [1000, 730], [1065, 744], [1106, 724], [1112, 764], [1151, 785], [1323, 868], [1495, 953], [1580, 995], [1650, 1012], [1545, 1066], [1505, 1046], [1417, 1002], [1243, 914], [1073, 828], [1000, 794]]]]
J['splywy'] = [[*sw([1408, 646]), *sw([1505, 652]), sw([0, 660])[1]], [*sw([1186, 738]), *sw([1246, 744]), sw([0, 750])[1]]]   # stopa progu i koła: od–do, głębia
C, U, Hk, OS = [1316.2, 587.1], [98.6, -39.7], 130.5, [-40.9, -18.6]
J['kolo'] = {'x': sw(C)[0], 'y': sw(C)[1], 'u': r3(U[0] * kx, U[1] * ky), 'h': r3(Hk * ky)[0], 'os': r3(OS[0] * kx, OS[1] * ky), 'r': 236, 'dno': .8, 'z': sw([0, 742])[1], 'podpora': [514, 0, pw, ph, *sw([1270, 550]), round(kx / KP, 4), round(ky / KP, 4)], 'obrecz': [514, 300, 128, 64], 'deski': [514, 370, 256, 64],
             'strugi': [[[*sw(p), round(s_ * kx, 1)] for *p, s_ in q_] for q_ in ([(1246, 487, 5), (1227, 514, 9), (1210, 548, 12), (1201, 583, 13), (1198, 618, 14), (1200, 652, 14), (1206, 692, 16), (1212, 742, 21)], [(1169, 608, 3), (1172, 640, 5), (1175, 680, 6), (1180, 734, 10)])]}
J['zatoka'] = [[2256, 5240], [2232, 5178], [2196, 5112], [2150, 5052], [2104, 4998], [2070, 4940], [2052, 4882], [2024, 4834], [1986, 4802], [1996, 4778]] + [sw(p) for p in [[640, 1000], [690, 990], [728, 968], [768, 952], [815, 934], [862, 912], [900, 894], [925, 870], [965, 850], [1010, 838], [1040, 820], [1056, 800], [1090, 770], [1110, 745], [1200, 660], [1290, 580], [1396, 556], [1425, 546], [1470, 553], [1522, 573], [1515, 640], [1530, 665], [1590, 692], [1640, 702], [1688, 716], [1702, 742], [1672, 772], [1694, 812], [1682, 852], [1646, 884], [1620, 925], [1600, 970], [1602, 1000], [1560, 1040], [1510, 1052], [1470, 1046], [1440, 1060], [1420, 1090], [1405, 1120]]] + [[2740, 4925], [2690, 4950], [2640, 4985], [2590, 5020], [2550, 5070], [2528, 5150], [2560, 5210]]
json.dump(J, open(f'{D}/wz-{I}.json', 'w'), separators=(',', ':'))
o = rgb * (1 - .4 * mk[..., None]) + np.array([255, 120, 40]) * .4 * mk[..., None]; pp = lambda p: (int((cx + (p[0] - wx) / kx - x0) * SK), int((cy + (p[1] - wy) / ky - y0) * SK))
for j in range(6, h2, 14):
    for i in range(6, w2, 14):
        if mk[min(j * q, H - 1), min(i * q, W - 1)] > .3: cv2.arrowedLine(o, (i * q, j * q), (int(i * q + FX[j, i] * 34), int(j * q + FY[j, i] * 34)), (60, 255, 255), 2, tipLength=.35)
cv2.polylines(o, [np.array([pp(p) for p in J['zatoka']])], False, (60, 60, 255), 3); cv2.polylines(o, [np.array([pp(p) for p in J['kladka'][0]])], True, (60, 255, 60), 3)
for q_ in J['kolo']['strugi']: cv2.polylines(o, [np.array([pp(p) for p in q_])], False, (255, 60, 255), 3)
cv2.imwrite(D + '/podglad-nurt.png', np.clip(o * np.clip(al[..., None] + .2, 0, 1), 0, 255).astype(np.uint8))
