# v618: wyładowanie Klątwy i szarża bohatera (arkusze Atiego na bieli) na przezroczyste paski 6 × 320 × 320, stopy na wysokości 286. Gdzie miecz jednej klatki leży na nodze sąsiada, miecz wycina wielokąt, a noga pod nim jest dorysowana z najbliższych punktów.
# python3 -I narzedzia/klatwa/klatwa.py <folder „nowe”> <folder grafika/>
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
WE, OUT = sys.argv[1:3]
wcz = lambda n: np.asarray(Image.open(f'{WE}/{n}.jpg').convert('RGB')).astype(float)
def wielokat(roz, pkt): im = Image.new('1', roz[::-1]); ImageDraw.Draw(im).polygon(pkt, fill=1); return np.asarray(im)
def postacie(n, skala, plik, cw, miecz, iskry, biegnie=()):   # miecz: (czyj, na kim, wielokąt miecza, wielokąt nogi pod nim)
    a = wcz(n); H, W = a.shape[:2]; mn = a.min(2)
    # tło: biel połączona z brzegiem albo większa biała dziura (między ręką a płaszczem); jasny połysk stali zostaje
    lb, k = nd.label(mn > 236); r = nd.sum(lb > 0, lb, range(1, k+1)); br = set(np.unique(np.r_[lb[0], lb[-1], lb[:, 0], lb[:, -1]])); tlo = np.isin(lb, [i+1 for i in range(k) if r[i] > 150 or i+1 in br]);
    # mniejsze białe dziury też są tłem, jeśli są czysto białe i w środku mają choć 5 px (połysk stali jest szary albo cieńszy)
    gr = nd.distance_transform_edt(lb > 0)
    for i, ob in enumerate(nd.find_objects(lb)):
        q = lb[ob] == i+1
        if 40 < r[i] <= 150: ok = gr[ob][q].max() > 2.9; tlo[ob] |= q & ok
    for b in iskry:
        if b: x0, y0, x1, y1 = b[:4]; tlo[y0:y1, x0:x1] |= mn[y0:y1, x0:x1] > 205
        if b and len(b) > 4: tlo[y0:y1, x0:x1] = True
    cialo = ~tlo; l0, k0 = nd.label(cialo, np.ones((3, 3))); s0 = nd.sum(cialo, l0, range(1, k0+1)); duze = np.isin(l0, [i+1 for i in range(k0) if s0[i] > 9000])
    czyj, nakim, wm, wn = miecz; M = wielokat((H, W), wm); D = wielokat((H, W), wn) & M; duze = (duze & ~M) | D
    lab, k1 = nd.label(duze); s1 = nd.sum(duze, lab, range(1, k1+1)); gl = sorted([i+1 for i in range(k1) if s1[i] > 9000], key=lambda i: nd.center_of_mass(lab == i)[1]); print(n, 'sylwetek', len(gl)); assert len(gl) == 6
    sr = [nd.center_of_mass(lab == g) for g in gl]; P = []
    for i, g in enumerate(gl):
        q = lab == g; kol = a.copy(); mm = mn.copy()
        if i == nakim: ix = nd.distance_transform_edt(~(q & ~nd.binary_dilation(M, iterations=2) & (mn < 150)), return_distances=False, return_indices=True); kol[D] = a[ix[0], ix[1]][D]; mm[D] = 0
        if i == czyj: q = q | (M & cialo)
        ys, xs = np.where(q); stopy = np.where(q[ys.max()-26:ys.max()+1].any(0))[0]; cx = (stopy.min()+stopy.max())/2; dol = ys.max()
        if i in biegnie: pas = xs[(ys > dol-150) & (ys < dol-90)]; cx = np.median(pas)
        q = nd.binary_dilation(q) & (cialo | (D if i == nakim else False)) & ~np.isin(lab, [h for h in gl if h != g]) if i != czyj else q | (nd.binary_dilation(q) & cialo & (lab == 0))
        if i == nakim: q &= ~(M & ~D)
        al = np.where(nd.binary_erosion(q, iterations=1), 1., np.clip((250-mm)/90, 0, 1))*q
        brzeg = q & ~nd.binary_erosion(q, iterations=2); kol[brzeg] = np.minimum(kol[brzeg], 90)   # bez białej obwódki
        # iskry przy pięści: czarny tusz i zgaszony fiolet, tylko drobne kawałki najbliżej tej postaci
        isk = np.zeros((H, W))
        if iskry[i] and len(iskry[i]) == 4: x0, y0, x1, y1 = iskry[i]; b = np.zeros((H, W), bool); b[y0:y1, x0:x1] = True; isk = np.clip((236-mn)/150, 0, 1)*b*~nd.binary_dilation(np.isin(lab, gl), iterations=1)
        pw, ph = round(cw/skala), round(320/skala); ox, oy = round(cx-pw/2), round(dol-286/skala)
        def wyt(m): z = np.zeros((ph, pw)+m.shape[2:]); y0, x0 = max(0, oy), max(0, ox); s = m[y0:oy+ph, x0:ox+pw]; z[y0-oy:y0-oy+s.shape[0], x0-ox:x0-ox+s.shape[1]] = s; return z
        A, K, I = wyt(al), wyt(kol), wyt(isk); mal = lambda m: np.asarray(Image.fromarray(m.astype('float32')).resize((cw, 320), Image.LANCZOS)).astype(float)
        A2 = np.clip(mal(A), 0, 1); K2 = np.dstack([np.clip(mal(K[..., c]*A)/np.maximum(A2, 1e-3), 0, 255) for c in range(3)]); I2 = np.clip(mal(nd.grey_dilation(I, size=(2, 2)))*1.25, 0, 1)
        G = np.clip(nd.gaussian_filter(nd.grey_dilation(I2, size=(3, 3)), 3.2)*1.7, 0, 1)*.45; pod = I2+G*(1-I2); pk = (np.array([14, 8, 18.])*I2[..., None]+np.array([124, 92, 168.])*(G*(1-I2))[..., None])/np.maximum(pod, 1e-3)[..., None]
        R = A2+pod*(1-A2); KK = (K2*A2[..., None]+pk*(pod*(1-A2))[..., None])/np.maximum(R, 1e-3)[..., None]; P.append(np.dstack([KK, R*255]).clip(0, 255).astype('uint8'))
    Image.fromarray(np.hstack(P), 'RGBA').save(f'{OUT}/{plik}', optimize=True)
postacie('bohater_klatwa_wyladowanie', .666, 'bohater-nowy-klatwa.png', 320, (1, 0, [(181, 524), (194, 498), (253, 438), (276, 438), (226, 494), (200, 515)], [(195, 480), (224, 452), (232, 470), (236, 503), (212, 516), (198, 500)]),
         [(230, 270, 280, 375), (408, 270, 465, 345), (612, 300, 676, 372), (816, 338, 900, 432), (1050, 350, 1080, 430), None])
postacie('szarza_atak', .811, 'bohater-nowy-szarza.png', 416, (4, 5, [(1052, 405), (1108, 421), (1148, 432.5), (1168, 440), (1180, 453), (1160, 454.5), (1144, 452), (1100, 437.5), (1052, 421)], [(1106, 415), (1180, 415), (1183, 456), (1150, 460), (1130, 458), (1102, 447)]),
         [None, None, None, (1000, 490, 1045, 526, 0), (1088, 480, 1102, 526, 0), None], biegnie=(1, 2))
# pierścień wyładowania: 6 klatek 400 × 300, środek pierścienia w środku klatki
a = 246-wcz('vfx_klatwa_wyladowanie').min(2); al = np.clip(a/206, 0, 1); P = []
for i, (cx, cy) in enumerate([(126, 384), (327, 382), (550, 378), (772, 380), (1001, 384), (1212, 384)]):
    f = al[cy-105:cy+105, cx-(140 if i == 2 else 112):cx+(140 if i == 2 else 112)]; z = np.zeros((210, 280)); d = (280-f.shape[1])//2; z[:, d:d+f.shape[1]] = f
    m = np.clip((np.asarray(Image.fromarray(z.astype('float32')).resize((400, 300), Image.LANCZOS)).astype(float)-.28)*2.4, 0, 1)   # ostre krawędzie tuszu po powiększeniu
    G = np.clip(nd.gaussian_filter(nd.grey_dilation(m, size=(3, 3)), 4)*1.6, 0, 1)*.5; A = m+G*(1-m); k = (np.array([14, 8, 18.])*m[..., None]+np.array([112, 86, 150.])*(G*(1-m))[..., None])/np.maximum(A, 1e-3)[..., None]; P.append(np.dstack([k, A*255]).clip(0, 255).astype('uint8'))
Image.fromarray(np.hstack(P), 'RGBA').save(f'{OUT}/vfx/klatwa-pierscien.webp', quality=88, method=6)
im = Image.open(f'{WE}/ikona_klatwa_wyladowanie.jpg').convert('RGB'); w, h = im.size; k = np.asarray(im.crop((round(w*.055), round(h*.055), round(w*.945), round(h*.945))).resize((128, 128), Image.LANCZOS)).astype(float); sz = k.mean(2, keepdims=True); Image.fromarray((sz+(k-sz)*.62).clip(0, 255).astype("uint8")).save(f'{OUT}/ikona-klatwa.webp', quality=90, method=6)
# v619: smuga szarży 6 × (340 × 240). Czerń zostaje czernią, szara stal jaśnieje, dookoła słaba, chłodna poświata, żeby było ją widać na nocnej ziemi.
a = wcz('smuga_szarza'); mn = a.min(2); P = []; yy, xx = np.mgrid[:240, :340]
for x0, x1 in [(30, 205), (226, 439), (451, 665), (676, 886), (902, 1106), (1147, 1257)]:
    f = a[258:498, x0:x1]; z = np.full((240, 340, 3), 255.); z[:, 340-14-f.shape[1]:340-14] = f; m = z.min(2); al = np.clip((244-m)/110, 0, 1); k = np.where(m[..., None] > 70, np.clip(z*1.18, 0, 235), z*.8)
    G = np.clip(nd.gaussian_filter(nd.grey_dilation(al, size=(3, 3)), 3)*1.4, 0, 1)*.26; A = al+G*(1-al); k = (k*al[..., None]+np.array([176, 184, 194.])*(G*(1-al))[..., None])/np.maximum(A, 1e-3)[..., None]; P.append(np.dstack([k, A*255]).clip(0, 255).astype('uint8'))
Image.fromarray(np.hstack(P), 'RGBA').save(f'{OUT}/smuga-szarzy.png', optimize=True)
