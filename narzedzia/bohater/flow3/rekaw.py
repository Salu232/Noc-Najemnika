# Rękaw na gołym łokciu w klatkach tyłem (Sal, 28.12, 0:23: „rękaw”): barwa z rękawa z klatki bokiem, cienie z rysunku, dorysowane fałdy.
# python3 rekaw.py <folder bloku> <folder ładowania> <folder wyjścia>
import sys, cv2, numpy as np
BL, LA, WY = sys.argv[1:4]; w = cv2.imread(BL + '/blok_bok_start.png')[625:675, 948:995].reshape(-1, 3).astype(float); w = w[w.sum(1) > 120]; kol = w.mean(0) / w.mean(); sr = w.mean(); print(kol.round(2), sr.round())
def rob(p, pol, faldy, jasne):
    A = cv2.imread(p).astype(np.float32); Z = 4; h, s = A.shape[:2]; m = np.zeros((h * Z, s * Z), np.uint8); cv2.fillPoly(m, [np.array(pol) * Z], 255); m = cv2.resize(m, (s, h), interpolation=cv2.INTER_AREA) / 255.
    L = A.mean(2); zi = np.clip((A[..., 1] - np.maximum(A[..., 0], A[..., 2]) - 5) / 20, 0, 1); m *= 1 - zi; q = (m > .9) & (L > 60); N = 14 + (L - 14).clip(0) * (sr - 6) / (L[q].mean() - 14); N = np.where(L < 14, L, N)
    def kreski(ks, g):
        f = np.zeros((h * Z, s * Z), np.uint8)
        for a, b, c, gr in ks:
            t = np.linspace(0, 1, 24)[:, None]; P = (1 - t) ** 2 * np.array(a) + 2 * t * (1 - t) * np.array(b) + t * t * np.array(c)
            for i in range(23): cv2.line(f, tuple(int(v) for v in P[i] * Z), tuple(int(v) for v in P[i + 1] * Z), 255, max(1, int(gr * Z * (1 - i / 24))), cv2.LINE_AA)
        return cv2.GaussianBlur(cv2.resize(f, (s, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), g)
    N = N * (1 - .75 * kreski(faldy, .6)) * (1 - .3 * kreski([(a, b, c, g * 3) for a, b, c, g in faldy], 2)) + 26 * kreski(jasne, 1.2)
    rng = np.random.default_rng(3); sz = cv2.GaussianBlur(rng.normal(0, 1, (h, s)).astype(np.float32), (0, 0), sigmaX=1, sigmaY=2.2); N = N * (1 + .1 * sz / sz.std() * .6)
    R = A * (1 - m[..., None]) + N[..., None] * kol * m[..., None]; cv2.imwrite(WY + '/' + p.split('/')[-1], R.clip(0, 255).astype(np.uint8)); return R
a = rob(BL + '/blok_gora_start.png', [(1141, 576), (1155, 578), (1166, 588), (1170, 602), (1168, 616), (1163, 630), (1156, 644), (1140, 646), (1120, 641), (1103, 631), (1106, 627), (1113, 620), (1118, 616), (1126, 606), (1136, 594), (1140, 586)],
    [((1122, 614), (1135, 618), (1150, 632), 2.2), ((1130, 603), (1142, 604), (1157, 618), 2), ((1165, 592), (1155, 598), (1146, 612), 2), ((1114, 623), (1125, 629), (1138, 639), 1.6)], [((1126, 611), (1138, 613), (1152, 626), 2.5), ((1134, 598), (1146, 599), (1160, 611), 2.2), ((1118, 619), (1130, 625), (1143, 636), 2)])
b = rob(LA + '/laduje_gora_start.png', [(1181, 561), (1186, 562), (1195, 571), (1198, 580), (1198, 594), (1192, 608), (1181, 614), (1166, 613), (1152, 607), (1150, 604), (1163, 597), (1170, 590), (1176, 582), (1180, 574)],
    [((1167, 596), (1176, 597), (1187, 607), 2), ((1175, 586), (1184, 586), (1195, 597), 1.8), ((1158, 603), (1166, 605), (1174, 611), 1.4)], [((1170, 592), (1180, 593), (1191, 603), 2.2), ((1163, 600), (1172, 602), (1181, 610), 1.8)])
c = lambda R, x, y: cv2.resize(R[y:y + 150, x:x + 150].clip(0, 255).astype(np.uint8), None, fx=5, fy=5, interpolation=cv2.INTER_CUBIC)
cv2.imwrite('/tmp/rek2.png', np.hstack([c(a, 1040, 520), c(b, 1080, 500)]))
