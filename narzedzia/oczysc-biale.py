# v561: w arkuszach bohatera zostały niewycięte białe dziury po tle (między ręką a tułowiem, między nogami). Skrypt je znajduje i wycina.
# Dziura = spójna plama prawie białych, nienasyconych pikseli (jasność ≥ 225), większa niż PROG pikseli; błyski na stali są mniejsze i nie są tak równe.
# Uruchomienie: python3 narzedzia/oczysc-biale.py [zapisz] plik.png…
import sys, cv2, numpy as np
zapisz = 'zapisz' in sys.argv; PROG, GRUB = 26, float(next((x[5:] for x in sys.argv if x.startswith('grub=')), 2.7))
for f in [a for a in sys.argv[1:] if a != 'zapisz' and not a.startswith('grub=')]:
    a = cv2.imread(f, -1)
    if a is None or a.ndim < 3 or a.shape[2] < 4: continue
    rgb = a[..., :3].astype(int); biale = ((rgb.min(2) >= 222) & (rgb.max(2) - rgb.min(2) <= 14) & (a[..., 3] > 60)).astype(np.uint8)
    n, lab, st, sr = cv2.connectedComponentsWithStats(biale, connectivity=8); d = []
    for i in range(1, n):
        if st[i, 4] < PROG: continue
        m = lab == i; o = a[..., :3][m]
        if o.std() > 11 or cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5).max() < GRUB: continue   # cienki pasek = błysk na klindze
        d.append((i, st[i, 0] // a.shape[0], int(st[i, 4])))
    if not d: continue
    print(f.split('/')[-1], [(k, w) for _, k, w in d])
    if zapisz:
        m = np.isin(lab, [i for i, _, _ in d]).astype(np.uint8); m2 = cv2.dilate(m, np.ones((3, 3), np.uint8), iterations=2)   # z białą obwódką po wygładzeniu
        jasne = (rgb.min(2) > 105) & (rgb.max(2) - rgb.min(2) < 34); wyt = (m > 0) | ((m2 > 0) & jasne); al = a[..., 3].astype(np.float32); al[wyt] = 0
        brzeg = (cv2.dilate(wyt.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~wyt; al[brzeg] = np.minimum(al[brzeg], 190); a[..., 3] = al.astype(np.uint8); a[wyt, :3] = 0; cv2.imwrite(f, a)
