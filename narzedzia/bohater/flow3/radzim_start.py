# 28.12: klatki startowe do filmów Flow: Radzim (Wędrowiec) idzie w górę i w dół. Rysunki z arkusza wedrowiec_chod_gora_dol, ale z zakrzywioną szablą i barwą z filmu bocznego (wedrowiec_krok_start), żeby to był ten sam Radzim.
# python3 radzim_start.py <wedrowiec_chod_gora_dol.png> <wedrowiec_krok_start.png> <folder>
import sys, numpy as np, cv2
b = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED).astype(np.float32); s = cv2.imread(sys.argv[2])[..., :3].astype(np.float32); WY = sys.argv[3]; H, W = b.shape[:2]
def wiel(sh, *P):
    m = np.zeros((sh[0] * 4, sh[1] * 4), np.uint8); [cv2.fillPoly(m, [np.int32(np.array(p) * 4)], 255) for p in P]; return cv2.resize(m, sh[::-1], interpolation=cv2.INTER_AREA).astype(np.float32) / 255
z = s[..., 1] - np.maximum(s[..., 0], s[..., 2]); sa = 1 - np.clip((z - 14) / 60, 0, 1); s2 = s.copy(); s2[..., 1] = np.minimum(s[..., 1], np.maximum(s[..., 0], s[..., 2]) + 4)
SZ = wiel(s.shape[:2], [(969, 752), (1000, 763), (1040, 780), (1100, 802), (1149, 821), (1148, 824), (1130, 826), (1105, 822), (1080, 813), (1040, 797), (1000, 781), (969, 768)], [(959, 782), (967, 782), (970, 768), (975, 752), (981, 740), (977, 737), (969, 742), (962, 758), (958, 775)]) * sa
szabla = np.dstack([s2 * SZ[..., None], SZ * 255])
lab = lambda x: cv2.cvtColor((x / 255).astype(np.float32), cv2.COLOR_BGR2LAB)
fiolet = (s[..., 0] > s[..., 1] + 25) & (s[..., 0] > 60); wz = lab(s2)[(sa > .95) & (SZ < .01) & ~cv2.dilate(fiolet.astype(np.uint8), np.ones((9, 9))).astype(bool)]
def zrob(x0, x1, stary, rek, kat, jel, dl, sz, nazwa, pod_dlonia=None):   # jel: kąt jelca, taki jak w rysunku
    a = b.copy(); a[:, :x0] = 0; a[:, x1:] = 0; st = wiel((H, W), stary); al = a[..., 3] / 255
    n, lb, sta, _ = cv2.connectedComponentsWithStats((al > .5).astype(np.uint8)); al *= cv2.dilate((lb == 1 + np.argmax(sta[1:, 4])).astype(np.uint8), np.ones((3, 3), np.uint8))
    dz = cv2.dilate(((a[..., :3].min(-1) > 170) & (st < .01) & (np.arange(H)[:, None] > 440) & (cv2.dilate((st > .01).astype(np.uint8), np.ones((7, 7), np.uint8)) == 0)).astype(np.uint8), np.ones((3, 3), np.uint8)); al *= 1 - cv2.GaussianBlur(dz.astype(np.float32), (0, 0), .7)   # białe dziury w płaszczu
    if nazwa == 'gora':
        al *= 1 - (st > .02); al *= 1 - (wiel((H, W), [(192, 440), (214, 430), (250, 516), (228, 528)]) > .02); yy, xx = np.mgrid[0:H, 0:W]; al *= 1 - cv2.dilate(((a[..., :3].min(-1) > 120) & (yy > 340) & (yy < 385) & (xx > 160) & (xx < 182)).astype(np.uint8), np.ones((3, 3), np.uint8))   # prześwit między ręką a pasem
    K = lab(a[..., :3]); v = al > .95; q = np.arange(1, 100); X = K[v & (st < .01)]; N = K.copy(); N[..., 0] = .15 * K[..., 0] + .85 * np.interp(K[..., 0], np.maximum.accumulate(np.percentile(X[:, 0], q) + q * 1e-4), np.percentile(wz[:, 0], q))
    for c in (1, 2): N[..., c] = (K[..., c] - X[:, c].mean()) * np.clip(wz[:, c].std() / X[:, c].std(), .7, 1.3) + wz[:, c].mean()
    c = np.clip(cv2.cvtColor(N.astype(np.float32), cv2.COLOR_LAB2BGR), 0, 1) * 255; print(nazwa, 'jasność', round(float(X[:, 0].mean()), 1), '->', round(float(wz[:, 0].mean()), 1))
    Z = 1.55; w2, h2 = 1920, 1080; ys, xs = np.where(al > .5); cx = (xs.min() + xs.max()) / 2; T = np.float32([[Z, 0, 960 - cx * Z], [0, Z, 985 - ys.max() * Z]])
    # gładki brzeg: arkusz ma krawędź schodkową, więc kontur wygładzony po powiększeniu, a barwa brzegu wzięta ze środka
    ce = c.copy(); mo = (al > .6).astype(np.float32)
    for _ in range(3): w = cv2.erode(mo, np.ones((3, 3), np.uint8)); bl = cv2.blur(ce * w[..., None], (5, 5)) / np.maximum(cv2.blur(w, (5, 5)), .04)[..., None]; ce = np.where((mo > 0)[..., None] & (w == 0)[..., None] & (_ == 0), np.minimum(ce, bl), ce); ce = np.where((mo == 0)[..., None], bl, ce); mo = cv2.dilate(mo, np.ones((3, 3), np.uint8))
    A2 = cv2.warpAffine(al.astype(np.float32), T, (w2, h2), flags=cv2.INTER_LINEAR); A2 = np.clip((cv2.GaussianBlur(A2, (0, 0), 1.7) - .5) / .34 + .42, 0, 1); C2 = cv2.warpAffine(ce.astype(np.float32), T, (w2, h2), flags=cv2.INTER_CUBIC).clip(0, 255); r = np.dstack([C2 * A2[..., None], A2 * 255]).astype(np.float32)
    # szabla: rękojeść w punkcie jelca, kat ostrza, skrót wzdłuż
    k0 = np.degrees(np.arctan2(822 - 760, 1147 - 968)); g = np.array([968., 760.]); t = np.radians(k0); u = np.array([np.cos(t), np.sin(t)]); n = np.array([-u[1], u[0]]); t2 = np.radians(kat); U = np.array([np.cos(t2), np.sin(t2)]) * dl * Z; t3 = np.radians(jel); V = np.array([np.cos(t3), np.sin(t3)]) * sz * Z
    A = np.outer(U, u) + np.outer(V, n); d = T[:, :2] @ np.array(rek) + T[:, 2]; M = np.c_[A, d - A @ g] * 3; S = cv2.resize(cv2.warpAffine(cv2.GaussianBlur(szabla, (0, 0), .55), np.float32(M), (w2 * 3, h2 * 3), flags=cv2.INTER_CUBIC), (w2, h2), interpolation=cv2.INTER_AREA).clip(0, 255)
    if pod_dlonia: S *= 1 - cv2.warpAffine(wiel((H, W), pod_dlonia), T, (w2, h2))[..., None]
    r = S + r * (1 - S[..., 3:] / 255); bl = cv2.GaussianBlur(r, (0, 0), 1.2); r[..., :3] = np.clip(r[..., :3] + .5 * (r[..., :3] - bl[..., :3]) * (r[..., 3:] > 250), 0, 255)
    cv2.imwrite(f'{WY}/radzim_{nazwa}_start.png', (r[..., :3] + np.array([64, 177, 0.]) * (1 - r[..., 3:] / 255)).clip(0, 255).astype(np.uint8))
zrob(676, 885, [(700, 452), (716, 424), (729, 399), (734, 404), (724, 420), (812, 549), (806, 550), (712, 430), (706, 452)], (717, 426), 53, 120, .93, 1.2, 'dol')
zrob(8, 243, [(182, 452), (182, 444), (198, 432), (202, 420), (205, 397), (214, 399), (207, 424), (246, 516), (233, 524), (190, 446), (188, 452)], (199, 427), 64, 122, .66, 1.15, 'gora')
