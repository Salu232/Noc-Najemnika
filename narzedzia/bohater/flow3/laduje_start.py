# Klatki startowe chodu z ładowanym atakiem do Flow, wersja 3 (Sal, 27.12, 23:47, o klatce tyłem: „on tu nie ma za długich nóg?”).
# 28.12, 0:51 Sal: „w ładowaniu nie ma ugiętych nóg” → przód i bok z arkuszy chodu z ładowaniem (chg), tył z laduje_gora.py.
# Całe rysunki z Gemini razem z ich własnymi nogami, bez sklejania. python3 laduje_start.py <folder z arkuszami> <folder wyjścia>
import sys, numpy as np, cv2
S, WY = sys.argv[1:3]; BL = 'blok' in sys.argv; NAZ = 'blok' if BL else 'laduje';   # „blok”: przód i bok bloku tak samo (tył zostaje z blok_start.py, bo na rysunku widać tylko jedną nogę)
SK = 1.4; Z = np.array([64, 177, 0.])   # BGR tła
o = []
for n, p, (fx, fy) in ((('dol', 'blg/a1.jpeg', (372, 123)), ('bok', 'blg/a1.jpeg', (119, 137))) if BL else (('dol', 'chg/a3.jpeg', (406, 156)), ('gora', 'g7/a2.jpeg', (378, 395)), ('bok', 'chg/a1.jpeg', (667, 394)))):
    A = cv2.imread(f'{S}/{p}').astype(np.float32); d = A[..., 1] - np.maximum(A[..., 0], A[..., 2]); al = 1 - np.clip((d - 22) / 60, 0, 1)
    c, lb, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); k = 3.2; x, y = int(fx * k), int(fy * k)
    i = np.bincount(lb[y - 40:y + 40, x - 40:x + 40].ravel(), minlength=c)[1:].argmax() + 1; m = cv2.dilate((lb == i).astype(np.uint8), np.ones((5, 5), np.uint8))
    al = al * m; A[..., 1] = np.minimum(A[..., 1], np.maximum(A[..., 0], A[..., 2]) + 8); x0, y0, w, h = st[i][:4]; ys, xs = np.where((lb == i)[y0 + h // 2:y0 + h]); cx = np.median(xs)
    M = np.float32([[SK, 0, 960 - cx * SK], [0, SK, 1020 - (y0 + h) * SK]]); Q = cv2.warpAffine(np.dstack([A * al[..., None], al]), M, (1920, 1080), flags=cv2.INTER_CUBIC); a = Q[..., 3:].clip(0, 1)
    q = (Q[..., :3] + Z * (1 - a)).clip(0, 255).astype(np.uint8); cv2.imwrite(f'{WY}/{NAZ}_{n}_start.png', q); o.append(q[:, 420:1500]); print(n, w, h, round(h * SK))
cv2.imwrite(WY + '/podglad_' + NAZ + '.png', cv2.resize(np.hstack(o), None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA))
