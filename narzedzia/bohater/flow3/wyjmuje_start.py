# Klatki do Flow: wyjmowanie i chowanie miecza (Sal, 28.12, 2:06: „chowanie miecze tez trzeba animacje”). Jeden film na kierunek: od miecza na plecach (start) do gardy (koniec), chowanie to ten sam film od tyłu.
# Całe rysunki z Gemini; poprawki: rękawy na gołych rękach tyłem, a bokiem zamiast naramiennika na prawej ręce pikowany kaftan. python3 wyjmuje_start.py <folder arkuszy> <wyjście>
import sys, cv2, numpy as np
S, WY = sys.argv[1:3]; SK = 1.4; Z = np.array([64, 177, 0.]); cz = lambda p: cv2.imread(f'{S}/{p}').astype(np.float32)
KOL, SR = np.array([.89, 1.04, 1.06]), 68; Zr = cz('g7/a2.jpeg'); SQ = np.float32([(377, 327), (400, 337), (397, 364), (376, 367)])
def rekaw(A, dst, pol):   # jak w rekaw.py, na arkuszu
    h, s = A.shape[:2]; T = cv2.warpPerspective(Zr, cv2.getPerspectiveTransform(SQ, np.float32(dst)), (s, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).mean(2)
    m = np.zeros((h * 4, s * 4), np.uint8); cv2.fillPoly(m, [np.array(pol) * 4], 255); m = cv2.resize(m, (s, h), interpolation=cv2.INTER_AREA) / 255.; L = A.mean(2)
    br = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); obr = np.clip((62 - L) / 30, 0, 1) * np.clip((3.5 - br) / 1.5, 0, 1); zi = np.clip((A[..., 1] - np.maximum(A[..., 0], A[..., 2]) - 5) / 20, 0, 1); a = m * (1 - obr) * (1 - zi)
    i = br > 2; t = (T - np.percentile(T[i], 2)) / (np.percentile(T[i], 97) - np.percentile(T[i], 2)); N = 12 + t.clip(0, 1.15) ** 1.15 * (SR * 1.38 - 12); N *= .62 + .38 * np.clip(br / 6.5, 0, 1); N = np.minimum(12 + (N - 12) * (SR * .86 - 12) / (N[i].mean() - 12), 118)
    A = A * (1 - (m * obr)[..., None]) + np.minimum(L, 26)[..., None] * (m * obr)[..., None]; return A * (1 - a[..., None]) + N[..., None] * KOL * a[..., None]
def kaftan(A):   # prawa ręka z rysunku bloku bokiem
    B = cz('blg/a1.jpeg'); h, s = A.shape[:2]; m = np.zeros((h, s), np.uint8)
    cv2.fillPoly(m, [np.array([(316, 372), (322, 360), (338, 350), (356, 346), (374, 350), (379, 362), (378, 385), (382, 402), (388, 416), (396, 424), (394, 440), (393, 455), (399, 464), (372, 467), (352, 459), (343, 440), (338, 428), (330, 436), (322, 415), (317, 395)])], 255)
    M = np.float32([[1, 0, -53], [0, 1, -65]]); mm = cv2.warpAffine((cv2.GaussianBlur(m, (0, 0), 1.1) / 255.).astype(np.float32), M, (s, h))[..., None]; return A * (1 - mm) + cv2.warpAffine(B, M, (s, h)) * mm
a = cz('dobg/a2.jpeg'); a = rekaw(a, [(342, 330), (302, 334), (303, 314), (314, 301)], [(313, 301), (321, 318), (340, 327), (345, 332), (341, 336), (318, 347), (307, 341), (301, 330), (300, 318), (305, 308)])
a = rekaw(a, [(486, 380), (519, 370), (514, 349), (483, 356)], [(481, 355), (500, 350), (516, 345), (520, 352), (523, 364), (524, 372), (506, 384), (497, 388), (489, 381), (485, 366)])
g = rekaw(cz('ciec/gora_B.jpg'), [(432, 388), (443, 402), (436, 426), (402, 406)], [(401, 405), (412, 404), (424, 396), (431, 387), (435, 390), (441, 398), (443, 408), (438, 420), (432, 426), (424, 425), (414, 418), (406, 411)])
def zapisz(A, pt, n):
    d = A[..., 1] - np.maximum(A[..., 0], A[..., 2]); al = 1 - np.clip((d - 22) / 60, 0, 1); c, lb, st, _ = cv2.connectedComponentsWithStats((al > .4).astype(np.uint8)); x, y = pt
    i = np.bincount(lb[y - 40:y + 40, x - 40:x + 40].ravel(), minlength=c)[1:].argmax() + 1; al = al * cv2.dilate((lb == i).astype(np.uint8), np.ones((5, 5), np.uint8)); A = A.copy(); A[..., 1] = np.minimum(A[..., 1], np.maximum(A[..., 0], A[..., 2]) + 8)
    x0, y0, w, h = st[i][:4]; xs = np.where((lb == i)[y0 + h * 2 // 3:y0 + h])[1]; cx = np.median(xs); M = np.float32([[SK, 0, 960 - cx * SK], [0, SK, 1000 - (y0 + h) * SK]])
    Q = cv2.warpAffine(np.dstack([A * al[..., None], al]).astype(np.float32), M, (1920, 1080), flags=cv2.INTER_CUBIC); al = Q[..., 3:].clip(0, 1); q = (Q[..., :3] + Z * (1 - al)).clip(0, 255).astype(np.uint8); 
    if n == 'miecz_gora_koniec': cv2.fillPoly(q, [np.array([(1000, 792), (1008, 797), (1015, 806), (1018, 817), (1019, 824), (1013, 829), (1014, 838), (1000, 838)])], (64, 177, 0), cv2.LINE_AA)   # szara plama za udem z arkusza
    cv2.imwrite(f'{WY}/{n}.png', q); print(n, w, h); return q[60:1060, 520:1400]
s = [zapisz(A, p, 'miecz_' + n) for A, p, n in ((cz('dobg/a3.jpeg'), (412, 420), 'dol_start'), (a, (415, 410), 'gora_start'), (cz('dobg/a1.jpeg'), (412, 400), 'bok_start'))]
k = [zapisz(A, p, 'miecz_' + n) for A, p, n in ((cz('ciec/dol_B.jpg'), (398, 420), 'dol_koniec'), (g, (330, 420), 'gora_koniec'), (kaftan(cz('ciec/bok_B.jpg')), (320, 420), 'bok_koniec'))]
cv2.imwrite(WY + '/podglad_miecz.png', cv2.resize(np.vstack([np.hstack(s), np.hstack(k)]), None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA))
