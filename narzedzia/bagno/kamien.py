# Wyspa z kamieniem ze znakiem (Bagno, v590) z wzorca Sala bagno_wyspa_kamien_wzor.png: python3 -I kamien.py <obraz 2688×1512> <wynik.png>
# Obok wyniku: -kam.png (sylwetka kamienia), -glazy.png (głazy z przodu), -zar.png (światło run i jego odblask na ziemi jako osobna warstwa; w grze pulsuje).
# Punkty w pikselach podglądu 2000×1125, jak w kamien.json.
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); WY = sys.argv[2][:-4]; H, W = im.shape[:2]; K = W / 2000
def wiel(p): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(p) * K).astype(np.int32)], 255); return m
def sylwetka(zew, luz=9, n=3):
    z = wiel(zew); m = np.full((H, W), cv2.GC_BGD, np.uint8); m[cv2.dilate(z, np.ones((luz, luz), np.uint8)) > 0] = cv2.GC_PR_FGD; m[cv2.erode(z, np.ones((luz + 2, luz + 2), np.uint8)) > 0] = cv2.GC_FGD
    ys, xs = np.where(z > 0); x0, x1, y0, y1 = xs.min() - 40, xs.max() + 40, ys.min() - 40, ys.max() + 40; w = m[y0:y1, x0:x1].copy()
    cv2.grabCut(im[y0:y1, x0:x1], w, None, np.zeros((1, 65)), np.zeros((1, 65)), n, cv2.GC_INIT_WITH_MASK); o = np.zeros((H, W), np.uint8); o[y0:y1, x0:x1] = np.where((w == 1) | (w == 3), 255, 0)
    o = cv2.morphologyEx(cv2.morphologyEx(o, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n_, L, S, _ = cv2.connectedComponentsWithStats(o); return np.where(L == 1 + np.argmax(S[1:, 4]), 255, 0).astype(np.uint8)
KAM = [[977, 130], [995, 133], [1032, 152], [1052, 178], [1076, 200], [1088, 268], [1086, 288], [1096, 312], [1102, 338], [1098, 388], [1113, 408], [1118, 470], [1126, 505], [1132, 548], [1148, 570], [1156, 598], [1140, 606], [1110, 604], [1080, 608], [1056, 612], [1053, 645],
       [1030, 652], [1008, 648], [1000, 636], [1002, 616], [985, 606], [962, 598], [930, 600], [905, 604], [884, 608], [866, 600], [868, 562], [882, 544], [880, 500], [888, 462], [898, 435], [905, 420], [899, 395], [904, 340], [914, 318], [912, 285], [926, 245], [928, 192], [948, 152]]
GL = [[[1080, 896], [1084, 880], [1106, 850], [1132, 830], [1160, 836], [1164, 880], [1140, 896], [1100, 902]], [[1172, 886], [1200, 858], [1240, 850], [1274, 852], [1296, 884], [1290, 896], [1220, 908], [1190, 900]], [[1140, 918], [1162, 902], [1190, 906], [1194, 922], [1170, 930]]]
kam = sylwetka(KAM, 7); gl = np.zeros((H, W), np.uint8)
for q in GL: gl = np.maximum(gl, sylwetka(q))
for n, m in (('kam', kam), ('glazy', gl)): cv2.imwrite(f'{WY}-{n}.png', cv2.GaussianBlur(m, (0, 0), .8))
# światło run → osobna warstwa; pod nią szary kamień z ciemnymi rytami i zwykła ziemia
f = im.astype(np.float32); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K
w = np.clip(2.4 - 2 * np.sqrt(((xx - 990) / 330) ** 2 + ((yy - 560) / 330) ** 2), 0, 1); b, g, r = f[..., 0], f[..., 1], f[..., 2]
v = np.minimum(r * 1.04, b) - g; v0 = b - np.maximum(g, r * .96); v = np.maximum(v, v0 * .55); fio = np.clip((v - 4) / 22, 0, 1) * w; fs = np.maximum(fio, cv2.GaussianBlur(fio, (0, 0), 3) * .9)
nk = kam / 255.; jas = np.clip((g - 128) / 60, 0, 1) * np.clip(cv2.GaussianBlur(np.clip(v, 0, 80), (0, 0), 4) / 16, 0, 1) * w * nk; fs = np.maximum(fs, jas)
oto = cv2.GaussianBlur(np.minimum(g, 112), (0, 0), 7); G = g * (1 - fs) + np.minimum(g, oto * .98) * fs; ryt = cv2.GaussianBlur(np.clip(jas * 1.4, 0, 1), (0, 0), .8); G = G * (1 - .5 * ryt)
cz = nk[..., None]; baza = np.dstack([G * 1.02, G, G * .95]) * cz + np.dstack([G * .8, G, G * 1.02]) * (1 - cz)
zg = f * (1 - fs[..., None]) + baza * fs[..., None]; zar = np.clip(f - zg, 0, 255); zar[zar.max(2) < 4] = 0; cv2.imwrite(WY + '-zar.png', zar.astype(np.uint8)); cv2.imwrite(sys.argv[2], np.clip(zg, 0, 255).astype(np.uint8)); print('ok', (kam > 0).sum(), (gl > 0).sum())
