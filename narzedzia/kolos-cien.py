# v561: w klatkach kolosa został szary cień z filmu (sztywna płyta między stopami) i białe dziury po tle. Skrypt je wycina; cień pod potworem rysuje gra.
# Uruchomienie: python3 narzedzia/kolos-cien.py klatki.json (z gra/klatki-wrogow.js: K = KLATKI) grafika/kolos.webp wyjscie.webp
import sys, json, cv2, numpy as np
K = json.load(open(sys.argv[1]))['K']; a = cv2.imread(sys.argv[2], -1); ile = 0
for n, k in K.items():
    x, y, w, h = [int(v) for v in (k[:4] if isinstance(k, list) else (k['x'], k['y'], k['w'], k['h']))]; q = a[y:y + h, x:x + w]
    c = q[..., :3].astype(np.float32); al = q[..., 3]; sz = cv2.cvtColor(q[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32); sr = cv2.blur(sz, (5, 5)); od = np.sqrt(np.maximum(0, cv2.blur(sz * sz, (5, 5)) - sr * sr))
    m = ((al > 40) & (c.max(2) - c.min(2) < 16) & (sz > 45) & (sz < 135) & (od < 5.5)).astype(np.uint8); m[:int(h * .86)] = 0
    N, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); d = np.zeros((h, w), np.uint8)
    for i in range(1, N):
        if st[i, 4] > 60 and st[i, 2] > st[i, 3] * 2: d[lab == i] = 1
    if d.any():   # dorastanie: brzeg płyty jest trochę bardziej poszarpany niż środek
        sred = c[d > 0].mean(0); bl = (np.abs(c - sred).max(2) < 26) & (al > 20); bl[:int(h * .86)] = False; r = d.copy()
        for _ in range(5): r = (cv2.dilate(r, np.ones((3, 3), np.uint8)) > 0) & bl; r = r.astype(np.uint8) | d
        al[r > 0] = 0; ile += int(r.sum())
    N, lab, st, _ = cv2.connectedComponentsWithStats((al > 25).astype(np.uint8), connectivity=8)   # luźne okruchy płyty
    for i in range(1, N):
        if st[i, 4] < 160 and st[i, 1] > h * .8: al[lab == i] = 0
    b = ((c.min(2) > 204) & (c.max(2) - c.min(2) < 16) & (al > 60)).astype(np.uint8); N, lab, st, _ = cv2.connectedComponentsWithStats(b, connectivity=8)
    for i in range(1, N):
        if st[i, 4] >= 12 and st[i, 1] > h * .45 and cv2.distanceTransform((lab == i).astype(np.uint8), cv2.DIST_L2, 5).max() > 1.3: e = cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; al[e & (c.min(2) > 130)] = 0; print(n, 'biała dziura', st[i, 4])
print('zdjęte piksele cienia', ile); cv2.imwrite(sys.argv[3], a, [cv2.IMWRITE_WEBP_QUALITY, 95])
