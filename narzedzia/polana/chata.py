# Chata Polany (v587) z wzorców Sala polana_chata_wzor.png i polana_chata_wnetrze.png (ten sam kadr): python3 -I chata.py <wzor 2688×1512> <wnetrze 2688×1512> <wynik.png>
# Wynik: obraz bez płomieni ogniska i bez otwartego skrzydła (drzwi rysuje gra) oraz obok:
#   -chata, -szopa, -ploty, -studnia.png: sylwetki;  -wn.png: wnętrze bez skrzydła;  -izba.png: samo wnętrze (BGRA), widać je po wejściu;
#   -przod.png: to, co w środku stoi przed bohaterem (ściana szczytowa, niska ściana frontowa, futryna);  -zamk.png, -otw.png: skrzydło drzwi zamknięte i otwarte (BGRA).
# Punkty w pikselach podglądu 2000×1125, jak w chata.json. Dalej: narzedzia/plac/wzorzec.py chata.json <wynik.png> <katalog>, wzorce-js.py --mapa polana.
import sys, cv2, numpy as np
im = cv2.imread(sys.argv[1]); wn = cv2.imread(sys.argv[2]); WY = sys.argv[3][:-4]; H, W = im.shape[:2]; K = W / 2000; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / K
def wiel(*L):
    m = np.zeros((H, W), np.uint8)
    for p in L: cv2.fillPoly(m, [np.round(np.array(p, float) * K * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m
def wloz(cel, zr, p, dx=0, dy=0, r=1.2):   # wielokąt p w obrazie cel wypełniony kawałkiem zr z miejsca przesuniętego o (dx, dy)
    a = cv2.GaussianBlur(wiel(p), (0, 0), r)[..., None] / 255.; s = np.roll(np.roll(zr, -int(round(dx * K)), 1), -int(round(dy * K)), 0); cel[:] = (cel * (1 - a) + s * a).astype(np.uint8)
def sylwetka(o, zew, wew, n=4):   # dokładny brzeg: grabCut między wielokątem zewnętrznym (na pewno tło za nim) i wewnętrznym (na pewno bryła)
    m = np.full((H, W), cv2.GC_BGD, np.uint8); m[wiel(zew) > 128] = cv2.GC_PR_FGD; m[wiel(wew) > 128] = cv2.GC_FGD
    ys, xs = np.where(wiel(zew) > 0); a, b, c, d = max(0, ys.min() - 60), ys.max() + 60, max(0, xs.min() - 60), xs.max() + 60; w = m[a:b, c:d].copy(); cv2.grabCut(o[a:b, c:d], w, None, np.zeros((1, 65)), np.zeros((1, 65)), n, cv2.GC_INIT_WITH_MASK)
    q = np.zeros((H, W), np.uint8); q[a:b, c:d] = np.where((w == 1) | (w == 3), 255, 0); q = cv2.morphologyEx(cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    _, L, S, _ = cv2.connectedComponentsWithStats(q); return np.where(L == 1 + np.argmax(S[1:, 4]), 255, 0).astype(np.uint8)
def zapisz(n, m, r=.8): cv2.imwrite(f'{WY}-{n}.png', cv2.GaussianBlur(m, (0, 0), r))
# 1. skrzydło drzwi: otwarte wycięte wprost, zamknięte = to samo skrzydło odbite na otwór (zawiasy z prawej)
OTW = [[940.5, 411.5], [999.5, 423], [999.5, 542.5], [940.5, 531]]; o = np.dstack([im, cv2.GaussianBlur(wiel(OTW), (0, 0), .8)]); cv2.imwrite(WY + '-otw.png', o)
M = cv2.getPerspectiveTransform(np.float32([[942, 414], [998, 425], [998, 541], [942, 530]]) * K, np.float32([[928.5, 416], [884, 436], [884, 551], [928.5, 532]]) * K)
z = cv2.warpPerspective(im, M, (W, H), flags=cv2.INTER_CUBIC); cv2.imwrite(WY + '-zamk.png', np.dstack([(z * .92).astype(np.uint8), cv2.GaussianBlur(wiel([[928.5, 416], [884, 436], [884, 551], [928.5, 532]]), (0, 0), .8)]))
# 2. pod otwartym skrzydłem: z zewnątrz ściana z bali i deski ganku, w środku niska ściana i podłoga
baza = lambda x: 528 - (x - 940) * .385
def bale(cel, zr, p, x0=1005.5, szer=11.5):   # bale leżą wzdłuż ściany, więc kawałek obok (x0…x0+szer) powtórzony w lustrze po skosie ściany
    k = (xx - 940) / szer; i = np.floor(k); fr = k - i; fr = np.where(i % 2 < 1, fr, 1 - fr); sx = x0 + fr * szer; sy = baza(sx) - (baza(xx) - yy)
    s = cv2.remap(zr, (sx * K).astype(np.float32), (sy * K).astype(np.float32), cv2.INTER_CUBIC); a = cv2.GaussianBlur(wiel(p), (0, 0), 1)[..., None] / 255.; cel[:] = (cel * (1 - a) + s * a).astype(np.uint8)
z0 = im.copy(); w0 = wn.copy(); DOL = [[940, 527], [1002, 503], [1002, 548], [940, 536]]
wloz(im, z0, DOL, -60, 24); bale(im, z0, [[941, 408], [953, 411], [1002, 420], [1002, 505], [941, 529]])
wloz(wn, z0, DOL, -60, 24); wloz(wn, w0, [[941, 412], [984, 418], [984, 460], [941, 470]], -56, 30); wloz(wn, w0, [[980, 417], [1002, 422], [1002, 452], [980, 460]], -84, 40, 2)
bale(wn, w0, [[941, 463], [1002, 440.5], [1002, 505], [941, 529]])
# 2b. płot za studnią (w grze idzie tamtędy droga): trawa z placu obok
for q, dx, dy in (([[1714, 500], [1760, 510], [1850, 560], [1850, 720], [1700, 700], [1711, 650], [1700, 610], [1708, 566], [1716, 550]], -196, 176), ([[1684, 566], [1702, 560], [1698, 604], [1686, 602]], -160, 190)): wloz(im, z0, q, dx, dy, 3)
# 2c. pniak z siekierą (v632, Sal: „trochę za duży w porównaniu do kowadła”): pod spodem błoto z placu obok, a pniak, siekiera i szczapy o ćwierć mniejsze, stoją na tym samym miejscu
PN = [[731, 684], [730, 640], [733, 627], [750, 617], [757, 616], [748, 607], [752, 603], [763, 599], [817, 566], [825, 568], [827, 578], [777, 608], [782, 618], [797, 626], [803, 636], [806, 676], [800, 686], [764, 690]]
SZCZ = [[809, 661], [816, 656], [843, 659], [852, 669], [846, 677], [836, 681], [830, 692], [816, 700], [789, 695], [785, 686], [796, 681], [810, 678]]; WIORY = [[716, 692], [728, 684], [775, 692], [772, 702], [718, 696]]
# v655 (Sal: „wchodzę w grafikę”): po dawnym, większym trzonku został przy podeście duch siekiery; teraz pod trzonkiem jest ściana, róg podestu i trawa, dorysowane kreską jak reszta
TRZ = [[745, 626], [747, 607], [750, 600], [762, 597], [770, 598], [790, 586], [812, 568], [818, 564], [826, 568], [828, 578], [823, 584], [812, 586], [806, 585], [796, 592], [776, 608], [782, 619], [784, 626]]
im[:] = cv2.inpaint(im, cv2.dilate((wiel(TRZ) > 100).astype(np.uint8) * 255, np.ones((3, 3), np.uint8)), 4, cv2.INPAINT_TELEA)
wloz(im, z0, [[744, 600], [764, 597], [780, 597], [788, 603], [782, 620], [744, 624]], 62, 18, 4)
def kreska(cel, a, b, g, kol=(6, 9, 10), al=.98):
    m = np.zeros((H, W), np.uint8); cv2.line(m, tuple(int(v * K * 16) for v in a), tuple(int(v * K * 16) for v in b), 255, max(1, int(round(g * K))), cv2.LINE_AA, 4); m = cv2.GaussianBlur(m, (0, 0), .35)[..., None] / 255. * al; cel[:] = (cel * (1 - m) + np.array(kol) * m).astype(np.uint8)
wloz(im, z0, [[776, 592], [778, 588], [792, 580], [804, 570], [808, 584], [806, 600], [796, 598]], -27, -14, .8)   # deski podwaliny
wloz(im, z0, [[805, 566], [823, 565], [829, 571], [835, 573.5], [819.6, 581.5], [807, 585]], 0, -22, .6)   # najniższy bal narożnika
wloz(im, z0, [[824, 580.5], [834, 575.5], [840, 578.5], [831, 585]], 13, 6, .6)   # koniec pierwszej deski podestu
for a_, b_, g_ in (([819.5, 581.5], [835, 574], 2), ([819.5, 581.5], [830, 587], 2.2), ([806, 584.5], [819.5, 581.5], 2), ([775, 592], [798, 601], 1.8), ([806, 584], [805, 597], 1.8)): kreska(im, a_, b_, g_)
wloz(im, z0, [[722, 690], [724, 640], [742, 618], [800, 616], [812, 650], [858, 652], [858, 690], [834, 706], [780, 706], [712, 702]], 55, 90, 5)
q = .74; A = np.float32([[q, 0, 768 * K * (1 - q)], [0, q, 686 * K * (1 - q)]]); mp = cv2.warpAffine(cv2.GaussianBlur(wiel(PN, SZCZ, WIORY), (0, 0), .8), A, (W, H), flags=cv2.INTER_AREA)[..., None] / 255.; cien = cv2.warpAffine(cv2.GaussianBlur(wiel([[680, 668], [735, 645], [735, 690], [700, 686]]), (0, 0), 9), A, (W, H))[..., None] / 255.
im[:] = np.clip(im * (1 - .45 * cien), 0, 255).astype(np.uint8); im[:] = (im * (1 - mp) + cv2.warpAffine(z0, A, (W, H), flags=cv2.INTER_AREA) * mp).astype(np.uint8)
# 3. ognisko: języki ognia znikają (w grze pali się żywy ogień), zostają kamienie i żarzące się polana
b, g, r = [z0[..., i].astype(int) for i in range(3)]; isk = cv2.bitwise_and(cv2.dilate(((r > 170) & (r - b > 75)).astype(np.uint8) * 255, np.ones((7, 7), np.uint8)), wiel([[1120, 560], [1150, 470], [1215, 470], [1240, 560], [1246, 660], [1120, 660]])); im = cv2.inpaint(im, isk, 5, cv2.INPAINT_TELEA)
wloz(im, z0, [[1138, 688], [1124, 684], [1124, 640], [1140, 606], [1160, 582], [1204, 582], [1224, 606], [1240, 650], [1240, 686], [1226, 690], [1208, 690], [1184, 666], [1158, 690]], -112, -18, 5)
zar = cv2.GaussianBlur(wiel([[1136, 704], [1158, 688], [1183, 664], [1208, 688], [1230, 704], [1236, 728], [1180, 742], [1128, 728]]), (0, 0), 3)[..., None] / 255.; f = im.astype(np.float32); L = f.max(2, keepdims=True) / 255
c = np.concatenate([L * L * 26, L * L * 84, 34 + L * L * 176], 2); im = np.clip(f * (1 - zar) + (c * .8 + f * .2) * zar, 0, 255).astype(np.uint8)   # polana żarzą się na czerwono
cv2.imwrite(sys.argv[3], im); cv2.imwrite(WY + '-wn.png', wn)
# 4. sylwetki
DOLNA = [[1127, 470], [1100, 479], [1002, 504], [940, 528], [872, 558], [829, 580], [812, 592], [786, 588], [598, 506]]
chata = sylwetka(im, [[540, 360], [548, 336], [600, 280], [630, 240], [655, 205], [700, 190], [700, 172], [740, 176], [762, 160], [800, 158], [828, 148], [860, 146], [874, 128], [912, 122], [934, 126], [934, 80], [985, 66], [1022, 80], [1022, 98], [1062, 90], [1066, 112], [1056, 122], [1080, 132], [1100, 178], [1150, 260], [1182, 300], [1176, 325], [1134, 328], [1134, 470]] + DOLNA + [[590, 350], [566, 372], [545, 368]],
                 [[565, 345], [610, 296], [650, 236], [672, 214], [712, 206], [800, 184], [880, 162], [944, 142], [950, 100], [985, 88], [1006, 98], [1010, 118], [1046, 122], [1066, 150], [1096, 210], [1130, 262], [1156, 300], [1122, 318], [1118, 466]] + [[1100, 476], [1002, 500], [940, 524], [872, 554], [829, 576], [812, 588], [786, 584], [606, 500], [606, 350]])
SZ = [[540, 447], [552, 436], [607, 377], [625, 373], [700, 396], [757, 420], [758, 430], [748, 442], [753, 492], [764, 520], [770, 600], [716, 604], [690, 600], [690, 626], [668, 628], [666, 582], [640, 566], [610, 570], [577, 556], [572, 574], [552, 574], [552, 466]]
szopa = wiel(SZ); chata = np.where((wiel([[540, 447], [552, 436], [607, 377], [625, 373], [757, 420], [752, 440], [690, 505], [540, 470]]) > 128) & (szopa > 128), 0, chata)
lin = lambda m, a, b, g_: cv2.line(m, tuple(int(v * K * 16) for v in a), tuple(int(v * K * 16) for v in b), 255, int(round(g_ * K)), cv2.LINE_AA, 4)
pl = np.zeros((H, W), np.uint8)
for a_, b_, g_ in [([245.5, 592], [251, 664], 12), ([271, 587], [277, 660], 11), ([305.5, 573], [314, 644], 12), ([326.5, 560], [335, 632], 12), ([220, 632], [346, 570], 9), ([234, 668], [352, 606], 8),   # krótki płot z lewej
                   ([420, 489], [428, 564], 15), ([444, 492], [449, 550], 11), ([472, 480], [452, 556], 11), ([493, 467], [499, 548], 12), ([511, 456], [514, 530], 11), ([532, 451], [533, 526], 11), ([402, 526], [548, 461], 10), ([432, 552], [548, 506], 8),   # płot przy szopie
                   ([1144.5, 341], [1149, 420], 9), ([1163, 346], [1166, 424], 9), ([1184, 349], [1187, 428], 9), ([1205.5, 347], [1207, 362], 10), ([1254, 349], [1256, 360], 10), ([1130, 352], [1200, 377], 9), ([1130, 388], [1202, 411], 7),
                   ([1402, 400], [1404, 478], 12), ([1425.5, 408], [1427, 492], 12), ([1455, 412], [1455.5, 502], 15), ([1386, 409], [1474, 445], 10), ([1412, 462], [1474, 487], 9)]: lin(pl, a_, b_, g_)
st = [[1526, 537], [1560, 473], [1573, 468], [1676, 505], [1711, 545], [1701, 552], [1686, 545], [1672, 560], [1673, 600], [1675, 660], [1673, 694], [1662, 708], [1650, 724], [1610, 730], [1562, 722], [1545, 700], [1543, 640], [1554, 626], [1562, 620], [1561, 552]]
stud = wiel(st); stud = lin(lin(lin(lin(stud, [1666, 601.5], [1679, 604.3], 8), [1679, 604.3], [1682.6, 629.6], 8), [1682.6, 629.6], [1700.8, 635.8], 7.6), [1688, 550], [1675.8, 575.5], 6)   # v655 (Sal: „tu masz wklejoną grafikę”): sama korba i zastrzał, bez trawy dookoła
for n, m in (('chata', chata), ('szopa', szopa), ('ploty', pl), ('studnia', stud), ('drewutnia', wiel([[1180, 361], [1186, 356], [1250, 350], [1286, 350], [1396, 389], [1396, 397], [1386, 402], [1386, 470], [1378, 470], [1378, 410], [1332, 424], [1332, 520], [1316, 520], [1300, 515], [1260, 498], [1222, 486], [1213, 476], [1211, 480], [1199, 482], [1199, 380]]))): zapisz(n, m)
# 5. wnętrze: cała izba (pod bohaterem) i jej przód (przed bohaterem)
iz = [[586, 334], [590, 322], [600, 315], [622, 316], [866, 202], [942, 150], [945, 106], [942, 101], [942, 91], [960, 83], [983, 77], [1013, 89], [1013, 101], [1009, 105], [1011, 142], [1030, 158], [1125, 298], [1129, 320], [1129, 470]] + DOLNA + [[598, 440], [586, 400]]
cv2.imwrite(WY + '-izba.png', np.dstack([wn, cv2.GaussianBlur(cv2.erode(np.where(szopa > 128, np.minimum(wiel(iz), wiel([[586, 300], [820, 300], [820, 640], [586, 640]])), wiel(iz)), np.ones((2, 2), np.uint8)), (0, 0), .8)]))
prz = wiel([[586, 334], [590, 322], [600, 315], [614, 318], [634, 328], [800, 406], [818, 411], [828, 424], [828, 486], [845, 480], [866, 472], [866, 440], [861, 436], [861, 423], [940, 392], [952, 398], [952, 412], [941, 416], [941, 462], [1002, 440], [1062, 418], [1060, 316], [1072, 312], [1098, 300], [1108, 296], [1125, 298], [1129, 320], [1129, 470]] + DOLNA + [[598, 440], [586, 400]])
prz = np.minimum(prz, 255 - wiel([[885, 437], [927, 418.5], [927, 531], [885, 550]]))   # otwór drzwi
zapisz('przod', prz); print('ok', W, H, (chata > 0).sum())
