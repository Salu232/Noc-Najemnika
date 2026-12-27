# Rękaw na gołym łokciu w klatkach tyłem (Sal, 28.12, 0:23 i 0:42). Prawdziwy rysunek rękawa z łokcia (g7/a2, pierwsza postać), ustawiony na ręce, barwa i jasność jak w widoku bokiem.
# python3 rekaw.py <folder arkuszy> <klatka blok bokiem> <blok tyłem goły> <ładowanie tyłem goły> <folder wyjścia>
import sys, cv2, numpy as np
S, BOK, BG, LG, WY = sys.argv[1:6]; w = cv2.imread(BOK)[615:678, 940:998].reshape(-1, 3).astype(float); q = w.mean(1); w = w[q > 38]; kol = w.mean(0) / w.mean(); lo, sr = np.percentile(w.mean(1), 5), w.mean(); print(kol.round(2), round(sr))
Zr = cv2.imread(S + '/g7/a2.jpeg').astype(np.float32); SQ = np.float32([(377, 327), (400, 337), (397, 364), (376, 367)])
def rob(p, dst, pol, n):
    A = cv2.imread(p).astype(np.float32); h, s = A.shape[:2]; T = cv2.warpPerspective(Zr, cv2.getPerspectiveTransform(SQ, np.float32(dst)), (s, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).mean(2)
    m = np.zeros((h * 4, s * 4), np.uint8); cv2.fillPoly(m, [np.array(pol) * 4], 255); m = cv2.resize(m, (s, h), interpolation=cv2.INTER_AREA) / 255.; L = A.mean(2)
    br = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); obr = np.clip((62 - L) / 30, 0, 1) * np.clip((4.5 - br) / 1.5, 0, 1)   # obrys z oryginału zostaje
    ziel = np.clip((A[..., 1] - np.maximum(A[..., 0], A[..., 2]) - 5) / 20, 0, 1); a = m * (1 - obr) * (1 - ziel)
    i = br > 3; t = (T - np.percentile(T[i], 2)) / (np.percentile(T[i], 97) - np.percentile(T[i], 2)); N = 12 + t.clip(0, 1.15) ** 1.15 * (sr * 1.38 - 12); N *= .62 + .38 * np.clip(br / 9, 0, 1)   # ciemniej przy krawędzi
    N = 12 + (N - 12) * (sr * .86 - 12) / (N[i].mean() - 12); N = np.minimum(N, 118)
    A = A * (1 - (m * obr)[..., None]) + np.minimum(L, 26)[..., None] * (m * obr)[..., None]   # resztka skóry w obrysie
    R = A * (1 - a[..., None]) + N[..., None] * kol * a[..., None]; cv2.imwrite(f'{WY}/{n}_gora_start.png', R.clip(0, 255).astype(np.uint8)); print(n, 'jasność', round(float(N[i].mean()))); return R
a = rob(BG, [(1142, 578), (1171, 596), (1158, 645), (1104, 629)], [(1141, 575), (1155, 577), (1166, 588), (1170, 602), (1169, 617), (1163, 631), (1156, 644), (1140, 646), (1120, 641), (1103, 631), (1106, 627), (1113, 620), (1118, 616), (1126, 606), (1136, 594), (1140, 586)], 'blok')
b = rob(LG, [(1182, 561), (1199, 573), (1194, 613), (1151, 607)], [(1181, 561), (1186, 562), (1195, 571), (1198, 580), (1198, 594), (1192, 608), (1181, 614), (1166, 613), (1152, 607), (1150, 604), (1163, 597), (1170, 590), (1176, 582), (1180, 574)], 'laduje')
c = lambda R, x, y: cv2.resize(R[y:y + 140, x:x + 140].clip(0, 255).astype(np.uint8), None, fx=5, fy=5, interpolation=cv2.INTER_CUBIC)
B = cv2.imread(BOK).astype(np.float32); m = lambda R: R[250:950, 700:1250].clip(0, 255).astype(np.uint8)
cv2.imwrite('/tmp/rek2.png', np.vstack([np.hstack([c(a, 1040, 520), c(B, 900, 580), c(b, 1080, 500)]), cv2.resize(np.hstack([m(a), m(B), m(b)]), (2100, 891), interpolation=cv2.INTER_AREA)]))
