# B3: tafla jeziora z wzorca. python3 jezioro-woda.py <jezioro.json> <katalog z wz-jezioro.webp> <czysty.png>
#   wz-jezioro-woda.webp  sama woda (brzeg, głazy, pomost i łódź zalane wodą z sąsiedztwa), po niej faluje próbkowanie w gra/woda.js
#   wz-jezioro-nurt.webp  R = gdzie jest woda, G = odległość od brzegu i głazów (tam tafla prawie stoi, kręgi trzymają się słupów)
#   wz-jezioro-kafel.webp kafel wody bez szwów dla reszty jeziora, wz-jezioro-glazy.webp + "glazy": głazy i trzciny na jego brzegi
# Do wz-jezioro.json dokłada "tafla": brzeg (linia kolizji od lewej do prawej), poklad (deski pomostu), kregi (słupy i głazy, od których idą fale).
import sys, json, cv2, numpy as np
from scipy.ndimage import distance_transform_edt
sys.dont_write_bytecode = True
from kafel import zszyj
O = json.load(open(sys.argv[1])); D = sys.argv[2]; CZ = sys.argv[3]; I = O['id']; tl = cv2.imread(f'{D}/wz-{I}.webp', cv2.IMREAD_UNCHANGED); H, W = tl.shape[:2]; SK = O['skala']; x0, y0 = O['kadr'][:2]
P = lambda p: (int(round((p[0] - x0) * SK)), int(round((p[1] - y0) * SK)))
def wiel(L):
    m = np.zeros((H, W), np.uint8)
    for q in L: cv2.fillPoly(m, [np.array([P(p) for p in q])], 255, cv2.LINE_AA)
    return m
def mas(n): a = cv2.imread(f'{CZ[:-4]}-{n}.png', 0); k = a.shape[1] / 2000; return cv2.resize(a[int(y0 * k):int(1125 * k)], (W, H), interpolation=cv2.INTER_AREA)
WODA = [[[0, 940], [30, 938], [100, 915], [160, 893], [250, 881], [263, 860], [283, 855], [279, 820], [300, 800], [350, 776], [352, 745], [400, 738], [455, 733], [463, 690], [482, 665], [510, 642], [535, 632], [600, 600], [690, 572], [705, 568], [760, 548], [792, 535], [785, 505], [810, 490], [870, 478], [925, 470], [925, 442], [945, 432], [948, 450], [1000, 455], [1080, 462], [1086, 472], [1110, 500], [1150, 519], [1210, 508], [1238, 500],
  [1215, 540], [1205, 578], [1220, 586], [1290, 590], [1297, 612], [1330, 619], [1340, 640], [1400, 641], [1410, 651], [1485, 656], [1495, 636], [1530, 633], [1560, 641], [1590, 656], [1740, 652], [1748, 640], [1762, 652], [1750, 702], [1742, 716], [1750, 723], [1800, 736], [1840, 728], [1850, 742], [1870, 753], [1900, 761], [1960, 771], [2000, 780], [2000, 1130], [0, 1130]]]
GLAZY = [[[1319, 743], [1342, 706], [1362, 682], [1393, 670], [1421, 666], [1450, 687], [1460, 715], [1466, 737], [1440, 747], [1410, 752], [1370, 747]], [[503, 863], [513, 843], [533, 835], [560, 837], [577, 855], [579, 863], [555, 872], [525, 872]], [[114, 1005], [126, 985], [138, 963], [170, 948], [217, 953], [242, 966], [260, 988], [264, 1004], [240, 1020], [205, 1030], [160, 1020], [126, 1016]],
  [[160, 887], [168, 862], [184, 842], [210, 839], [237, 857], [252, 880], [230, 892], [195, 895]], [[1741, 717], [1756, 694], [1790, 683], [1817, 694], [1827, 721], [1800, 734], [1765, 730]], [[1866, 742], [1883, 711], [1915, 696], [1950, 700], [2000, 690], [2000, 775], [1900, 758]]]
POMOST = [[[413, 540], [430, 523], [440, 518], [454, 524], [456, 532], [540, 496], [550, 464], [572, 467], [574, 505], [590, 517], [604, 521], [630, 531], [657, 549], [655, 524], [664, 521], [675, 526], [677, 563], [702, 567], [757, 591], [756, 571], [767, 567], [779, 572], [779, 612], [797, 621], [824, 634], [838, 630], [861, 644], [861, 600], [880, 594], [897, 602], [897, 668], [914, 679], [919, 700], [907, 712], [899, 713], [899, 737], [880, 742], [866, 735], [866, 702], [782, 752], [810, 770], [805, 785], [777, 771], [777, 800], [750, 800], [748, 745], [720, 728], [718, 752], [702, 730], [664, 701], [664, 740], [640, 740], [638, 706], [623, 703], [623, 692], [638, 688], [565, 651], [565, 682], [543, 682], [541, 656], [530, 651], [530, 639], [541, 632], [454, 586], [451, 602], [431, 602], [428, 560]]]
LODZ = [[[1075, 447], [1150, 408], [1250, 358], [1372, 326], [1390, 338], [1374, 397], [1332, 442], [1350, 520], [1335, 530], [1300, 482], [1210, 508], [1150, 520], [1108, 500], [1083, 466]]]
ROSL = ['trzl', 'trzl2', 'trz1', 'trzd1', 'trzd2', 'trzd3']; rosl = np.max([mas(n) for n in ROSL], 0)
m = np.minimum(wiel(WODA), 255 - wiel(GLAZY + POMOST + LODZ)); w = m > 128; ds = distance_transform_edt(w) / SK; mk = np.clip((ds - .6) / 4, 0, 1); mk = mk * mk * (3 - 2 * mk) * (1 - cv2.GaussianBlur(rosl, (0, 0), 1) / 255.)
rgb = tl[..., :3].astype(np.float32); al = tl[..., 3] / 255.; ok = (ds > 3) & (al > .55) & (cv2.dilate(rosl, np.ones((7, 7), np.uint8)) < 60); ix = distance_transform_edt(~ok, return_distances=False, return_indices=True); wo = rgb[ix[0], ix[1]]; g = cv2.GaussianBlur(wo, (0, 0), 5)
dz = distance_transform_edt(ok) / SK; s = np.clip(1 - dz / 3, 0, 1)[..., None]; wo = wo * (1 - s) + g * s; cv2.imwrite(f'{D}/wz-{I}-woda.webp', wo.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
q = 2; dd = np.clip((ds - 2) / 46, 0, 1); n = np.dstack([np.zeros_like(mk), dd, mk * np.clip(al * 1.15 - .08, 0, 1)]); cv2.imwrite(f'{D}/wz-{I}-nurt.webp', (cv2.resize(n, (W // q, H // q), interpolation=cv2.INTER_AREA) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 101])
# kafel: z otwartej tafli bez mgły i bez odbić
qk = .62; ob = wiel([[[935, 640], [1180, 660], [1285, 700], [1290, 790], [1190, 850], [1130, 960], [590, 960], [620, 895], [900, 870], [960, 790]]]) > 0; wk = wo - cv2.GaussianBlur(wo, (0, 0), 30); wm = cv2.resize(np.clip(wo + wk * .45, 0, 255), None, fx=qk, fy=qk, interpolation=cv2.INTER_AREA); wl = cv2.resize((ob & (ds > 6) & (al > .85) & ok).astype(np.uint8), (wm.shape[1], wm.shape[0]), interpolation=cv2.INTER_NEAREST)
c, (kW, kH) = zszyj(wm, wl, pp=96, ov=34, plasko=.92); cv2.imwrite(f'{D}/wz-{I}-kafel.webp', c.astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92]); print('kafel, świat:', round(kW / qk / SK * O['skX']), round(kH / qk / SK * O['skY']))
# głazy i trzciny na resztę brzegu
A = np.zeros((900, 1024, 4), np.float32); ax = ay = rz = 0; poz = []
for q_, dno in [(GLAZY[0], 744), (GLAZY[1], 866), (GLAZY[2], 1012), (GLAZY[3], 890), ('trzd1', 585), ('trzd2', 646), ('trzp', 488)]:
    r = isinstance(q_, str); a_ = np.clip((cv2.morphologyEx(mas(q_), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)) / 255. - .15) / .5, 0, 1) if r else cv2.GaussianBlur(cv2.erode(wiel([q_]), np.ones((3, 3), np.uint8)), (0, 0), .9) / 255.
    a_ = (a_ * np.clip((dno + 8 - (np.arange(H)[:, None] / SK + y0)) / 9, 0, 1)).astype(np.float32); ys, xs = np.where(a_ > .1); t0, t1, l0, l1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; w_, h_ = l1 - l0, t1 - t0
    if ax + w_ + 2 > 1024: ax, ay, rz = 0, ay + rz + 2, 0
    A[ay:ay + h_, ax:ax + w_, :3] = rgb[t0:t1, l0:l1]; A[ay:ay + h_, ax:ax + w_, 3] = a_[t0:t1, l0:l1] * 255; poz.append([int(ax), int(ay), int(w_), int(h_), round((((dno - y0) * SK) - t0) / h_, 3), 0 if r else 1]); ax += w_ + 2; rz = max(rz, h_)
cv2.imwrite(f'{D}/wz-{I}-glazy.webp', A[:ay + rz + 2].astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
J = json.load(open(f'{D}/wz-{I}.json')); (cx, cy), (wx, wy), kx, ky = O['srodek'], O['swiat'], O['skX'], O['skY']; sw = lambda p: [round(wx + (p[0] - cx) * kx, 1), round(wy + (p[1] - cy) * ky, 1)]
# po górnej krawędzi skarpy: nikt nie schodzi na kamienie poniżej ścieżki; przy pomoście i łodzi do samej wody
J['tafla'] = {'brzeg': [sw(p) for p in [[20, 852], [105, 822], [160, 772], [182, 726], [240, 704], [300, 700], [336, 716], [352, 738], [455, 732], [463, 690], [482, 665], [510, 642], [535, 632], [600, 590], [690, 566], [760, 544], [788, 526], [796, 500], [860, 496], [925, 480], [945, 444], [1080, 456], [1110, 500], [1150, 520], [1218, 505], [1222, 560], [1296, 572], [1330, 606], [1345, 628], [1485, 640], [1500, 628], [1540, 628], [1590, 644], [1720, 640], [1745, 606], [1800, 590], [1850, 640], [1880, 660], [1930, 650], [1990, 690]]],
  'poklad': [[sw(p) for p in [[436, 590], [410, 548], [530, 486], [606, 512], [692, 560], [780, 606], [870, 656], [912, 688], [782, 754], [745, 732], [650, 688], [550, 636], [462, 592]]]],
  'kregi': [[*sw(p), r] for p, r in [([554, 678], 26), ([651, 738], 26), ([763, 798], 32), ([880, 735], 32), ([767, 676], 20), ([540, 866], 48), ([1394, 742], 88), ([190, 1014], 92), ([1150, 512], 60)]]}
J['glazy'] = poz; json.dump(J, open(f'{D}/wz-{I}.json', 'w'), separators=(',', ':'))
o = rgb * (1 - .45 * mk[..., None]) + np.array([255, 120, 40]) * .45 * mk[..., None]; pp = lambda p: (int((cx + (p[0] - wx) / kx - x0) * SK), int((cy + (p[1] - wy) / ky - y0) * SK))
cv2.polylines(o, [np.array([pp(p) for p in J['tafla']['brzeg']])], False, (60, 60, 255), 3); cv2.polylines(o, [np.array([pp(p) for p in J['tafla']['poklad'][0]])], True, (60, 255, 255), 3)
cv2.imwrite(D + '/podglad-nurt.png', np.clip(o * np.clip(al[..., None] + .2, 0, 1), 0, 255).astype(np.uint8)); cv2.imwrite(D + '/podglad-kafel.png', np.tile(cv2.resize(c, (768, 384)), (2, 2, 1))); b = A[:ay + rz + 2]; cv2.imwrite(D + '/podglad-glazy.png', (b[..., :3] * b[..., 3:] / 255 + 90 * (1 - b[..., 3:] / 255)).astype(np.uint8))
