# Klatka startowa ładowania tyłem (Sal, 28.12, 0:51: „w ładowaniu nie ma ugiętych nóg”): góra z g7/a2 (dół środek), nogi z chg/a2 jak w bloku tyłem (blok_gora.py). Potem rekaw.py.
# python3 laduje_gora.py <folder z arkuszami> <folder wyjścia>
import sys, numpy as np, cv2
S, WY = sys.argv[1:3]; SK = 1.4; Z = np.array([64, 177, 0.]); H, W = 1664, 2496
def ark(p):
    A = cv2.imread(f'{S}/{p}').astype(np.float32); d = A[..., 1] - np.maximum(A[..., 0], A[..., 2]); al = 1 - np.clip((d - 22) / 60, 0, 1)
    A[..., 1] = np.minimum(A[..., 1], np.maximum(A[..., 0], A[..., 2]) + 8); return A, al
def pole(p): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(p)], 255); return cv2.GaussianBlur(m, (0, 0), .7) / 255.
A, al = ark('g7/a2.jpeg'); c, lb, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); i = np.bincount(lb[1200:1300, 1150:1250].ravel(), minlength=c)[1:].argmax() + 1
al = al * cv2.dilate((lb == i).astype(np.uint8), np.ones((5, 5), np.uint8)); ys, xs = np.where((lb == i)[st[i][1] + st[i][3] // 2:]); cx = np.median(xs); dol = st[i][1] + st[i][3]; print(cx, dol)
al = al * (1 - pole([(1074, 1369), (1081, 1363), (1088, 1359), (1098, 1357), (1106, 1356), (1111, 1362), (1118, 1357), (1128, 1354), (1136, 1359), (1139, 1366), (1134, 1378), (1130, 1420), (1110, 1520), (1020, 1520), (1020, 1440), (1055, 1395)]))
al = al * (1 - pole([(1281, 1277), (1279, 1280), (1282, 1289), (1275, 1287), (1271, 1289), (1272, 1293), (1274, 1301), (1268, 1300), (1263, 1303), (1264, 1311), (1258, 1314), (1252, 1317), (1249, 1325), (1251, 1330), (1246, 1331), (1240, 1360), (1240, 1450), (1330, 1450), (1330, 1290), (1300, 1276)]))
B, bl = ark('chg/a2.jpeg'); o = np.dstack([A * 0, al * 0])
nad = lambda C, a, o: np.dstack([C * a[..., None] + o[..., :3] * (1 - a[..., None]), a + o[..., 3] * (1 - a)])
def noga(o, pol, dx, dy): m = np.float32([[1, 0, dx], [0, 1, dy]]); a = bl * pole(pol); return nad(cv2.warpAffine(B, m, (W, H)), cv2.warpAffine(a.astype(np.float32), m, (W, H)), o)
o = noga(o, [(1068, 1410), (1075, 1398), (1086, 1389), (1096, 1398), (1102, 1414), (1108, 1426), (1096, 1450), (1110, 1480), (1095, 1497), (1060, 1485), (1040, 1455), (1058, 1415)], 29, -38)
o = noga(o, [(1206, 1351), (1215, 1343), (1224, 1330), (1231, 1325), (1240, 1317), (1251, 1310), (1290, 1325), (1290, 1400), (1280, 1475), (1200, 1490), (1175, 1482), (1175, 1440), (1192, 1385), (1200, 1362)], 25, -30)
o = nad(A * 0 + 14, pole([(1246, 1318), (1262, 1296), (1272, 1282), (1280, 1284), (1276, 1304), (1262, 1318), (1250, 1326)]), o); o = nad(A, al, o)
M = np.float32([[SK, 0, 960 - cx * SK], [0, SK, 1020 - dol * SK]])   # miejsce jak w laduje_start.py, żeby pasował rękaw
Q = cv2.warpAffine(o.astype(np.float32), M, (1920, 1080), flags=cv2.INTER_CUBIC); a = Q[..., 3:].clip(0, 1); cv2.imwrite(WY + '/laduje_gora_start.png', (Q[..., :3] + Z * (1 - a)).clip(0, 255).astype(np.uint8))
