# Kapliczka Polany (v585) z wzorca Sala polana_kapliczka_wzor.png: python3 -I kapliczka.py <obraz 2688×1512 z powieksz.py> <wynik.png>
# Wynik: obraz bez namalowanych płomieni świec (w grze pali się żywy ogień, gra/plomien.js) i obok -wieza.png, -glazy.png: dokładne sylwetki (grabCut).
# Punkty w pikselach podglądu 2000×1125, jak w kapliczka.json. Dalej: narzedzia/plac/wzorzec.py kapliczka.json <wynik.png> <katalog>, wzorce-js.py --mapa polana.
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); WY = sys.argv[2][:-4]; H, W = im.shape[:2]; K = W / 2000
def wiel(p): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.round(np.array(p) * K).astype(np.int32)], 255); return m
def sylwetka(zew, wew, dziury=(), n=4):
    m = np.full((H, W), cv2.GC_BGD, np.uint8); m[wiel(zew) > 0] = cv2.GC_PR_FGD; m[cv2.erode(wiel(wew), np.ones((9, 9), np.uint8)) > 0] = cv2.GC_FGD
    for q in dziury: m[wiel(q) > 0] = cv2.GC_BGD
    ys, xs = np.where(wiel(zew) > 0); x0, x1, y0, y1 = xs.min() - 40, xs.max() + 40, ys.min() - 40, ys.max() + 40; w = m[y0:y1, x0:x1].copy()
    cv2.grabCut(im[y0:y1, x0:x1], w, None, np.zeros((1, 65)), np.zeros((1, 65)), n, cv2.GC_INIT_WITH_MASK); o = np.zeros((H, W), np.uint8); o[y0:y1, x0:x1] = np.where((w == 1) | (w == 3), 255, 0)
    o = cv2.morphologyEx(o, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n_, L, S, _ = cv2.connectedComponentsWithStats(o); return np.where(L == 1 + np.argmax(S[1:, 4]), 255, 0).astype(np.uint8)
wieza = sylwetka([[896, 262], [975, 170], [1060, 145], [1080, 150], [1150, 255], [1146, 268], [1118, 280], [1118, 360], [1130, 372], [1120, 392], [1106, 410], [1100, 480], [1106, 552], [1130, 575], [1138, 640], [1100, 672], [1048, 706], [1030, 700], [975, 682], [912, 664], [912, 645], [918, 612], [916, 572], [936, 552], [940, 412], [920, 392], [920, 362], [935, 352], [930, 285], [905, 272]],
                 [[920, 255], [985, 195], [1065, 165], [1130, 250], [1100, 275], [1105, 365], [1090, 400], [1090, 560], [1115, 580], [1120, 630], [1045, 690], [930, 650], [935, 575], [955, 550], [958, 400], [935, 385], [945, 365], [942, 285]],
                 [[[1061, 312], [1076, 301], [1079, 350], [1066, 356], [1058, 340]], [[972, 290], [979, 280], [987, 300], [988, 352], [974, 356]]])
wieza = np.maximum(wieza, wiel([[1003, 726], [1006, 676], [1012, 655], [1030, 655], [1036, 676], [1040, 726]]))   # przednia świeca stoi przed cokołem
glazy = np.maximum(sylwetka([[832, 655], [836, 612], [855, 588], [885, 592], [896, 625], [886, 645], [845, 662]], [[843, 645], [846, 615], [860, 598], [880, 600], [884, 625], [850, 648]]),
                   sylwetka([[1160, 645], [1180, 595], [1200, 580], [1222, 590], [1236, 625], [1236, 682], [1200, 672]], [[1175, 640], [1190, 600], [1202, 590], [1216, 598], [1228, 630], [1228, 668], [1200, 660]]))
for n, m in (('wieza', wieza), ('glazy', glazy)): cv2.imwrite(f'{WY}-{n}.png', cv2.GaussianBlur(m, (0, 0), .8))
# namalowane płomienie: zostaje ciepła poświata, znika sam język ognia
pl = np.zeros((H, W), np.uint8)
for x, y, a, b in ((899.5, 616, 8, 17), (1021, 667, 8, 17)): cv2.ellipse(pl, (int(x * K), int(y * K)), (int(a * K), int(b * K)), 0, 0, 360, 255, -1)
z = cv2.inpaint(im, pl, 7, cv2.INPAINT_TELEA); a = cv2.GaussianBlur(cv2.dilate(pl, np.ones((3, 3), np.uint8)), (0, 0), 2)[..., None] / 255.; im = (im * (1 - a) + cv2.GaussianBlur(z, (0, 0), 1.5) * a).astype(np.uint8)
cv2.imwrite(sys.argv[2], im); print('ok', (wieza > 0).sum(), (glazy > 0).sum())
