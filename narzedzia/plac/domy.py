# Domy miasta z grafik Sala (nowe/03_kurhan, 22.12): prostuje front do osi izo (spadek 0,58), przycina, podaje podstawę do gra/podstawy-budowli.js.
# Użycie: python3 domy.py <katalog z PNG> <katalog wyników>
# opis: L, S, P = dolne rogi ścian (lewy, przedni, prawy) w pikselach PNG 1024; drzwi = x środka drzwi na lewej ścianie; dodatek = wielokąty rzeczy przy ścianach
import sys, json, os, numpy as np, cv2
IZO = 0.58
DOMY = {
 'kamienica': dict(L=(265, 858), S=(507, 972), P=(773, 850), drzwi=372, schody=[(264, 912), (347, 957), (410, 925), (330, 880)]),
 'karczma': dict(L=(145, 760), S=(581, 978), P=(893, 830), drzwi=365, daszek=[(258, 850), (385, 908), (420, 885), (292, 828)]),
 'kosciol': dict(L=(126, 775), S=(500, 948), P=(921, 735), drzwi=265, schody=[(128, 888), (250, 953), (300, 920), (180, 860)]),
 'ratusz': dict(L=(106, 696), S=(616, 942), P=(922, 790), drzwi=385, schody=[(184, 822), (348, 903), (440, 852), (270, 768)]),
 'spalony': dict(L=(180, 800), S=(512, 942), P=(850, 780), drzwi=296),
 'stajnia': dict(L=(100, 597), S=(652, 868), P=(937, 732), drzwi=560, plot=[(78, 618), (420, 797), (440, 780), (98, 598)]),
 'kupiec': dict(L=(200, 800), S=(580, 961), P=(847, 826), drzwi=480, skrzynie=[(92, 768), (190, 812), (232, 790), (140, 745)]),
 'kuznia': dict(L=(50, 702), S=(512, 939), P=(972, 698), drzwi=300, ogien=(655, 592, 690), komin=(700, 232)),
 'piekarnia': dict(L=(196, 700), S=(488, 843), P=(840, 672), drzwi=395, lawa=[(640, 798), (735, 808), (884, 735), (780, 700)], ogien=(282, 628, 760), komin=(417, 212)),
 'zbrojownia': dict(L=(125, 758), S=(512, 933), P=(897, 748), drzwi=335, schody=[(178, 812), (350, 900), (410, 868), (240, 785)]),
}
if __name__ == '__main__':
    D, O = sys.argv[1:3]; W = {}
    for n, q in DOMY.items():
        im = cv2.imread(f'{D}/{n}.png', cv2.IMREAD_UNCHANGED).astype(np.float32); H, B = im.shape[:2]
        a = im[..., 3:] / 255
        if n == 'spalony':   # jasny popiół dookoła domu: przygaszony, żeby nie świecił na bruku
            L = im[..., :3].mean(2); s = im[..., :3].max(2) - im[..., :3].min(2); yy = np.arange(H)[:, None]; m = np.clip((L - 105) / 60, 0, 1) * (s < 34) * np.clip((yy - 740) / 40, 0, 1); im[..., :3] *= (1 - .68 * m)[..., None]
        l, S, p = [np.array(v, float) for v in (q['L'], q['S'], q['P'])]
        a1, a2 = (S[1] - l[1]) / (S[0] - l[0]), (S[1] - p[1]) / (p[0] - S[0]); sh = (a2 - a1) / 2; k = min(1.24, IZO / ((a1 + a2) / 2))   # ścięcie wyrównuje obie krawędzie, potem rozciągnięcie w pionie do 30°
        M = np.array([[1, 0, 0], [k * sh, k, 0]], np.float64)
        def T(v): return np.array([v[0], k * (v[1] + sh * v[0])])
        kor = [T(v) for v in [(0, 0), (B, 0), (0, H), (B, H)]]; dy = -min(v[1] for v in kor); M[1, 2] = dy; H2 = int(max(v[1] for v in kor) + dy) + 2
        prem = np.dstack([im[..., :3] * a, a]); o = cv2.warpAffine(prem, M, (B, H2), flags=cv2.INTER_CUBIC); al = np.clip(o[..., 3], 0, 1); rgb = np.clip(o[..., :3] / np.maximum(al, .004)[..., None], 0, 255)
        ys, xs = np.where(al > .15); x0, x1, y0, y1 = xs.min() - 1, xs.max() + 2, ys.min() - 1, ys.max() + 2; x0, y0 = max(0, x0), max(0, y0)
        out = np.dstack([rgb, al * 255])[y0:y1, x0:x1].round().astype(np.uint8); cv2.imwrite(f'{O}/dom-{n}.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 90])
        def X(v): t = T(v); return [int(round(t[0] - x0)), int(round(t[1] + dy - y0))]
        A, C, E = X(l), X(S), X(p); N = [A[0] + E[0] - C[0], A[1] + E[1] - C[1]]; P = [[A, C, E, N]] + [[X(v) for v in q[z]] for z in ('daszek', 'plot', 'skrzynie', 'lawa') if z in q]
        W['dom-' + n] = {'w': out.shape[1], 'h': out.shape[0], 'p': P, 'drzwi': round((q['drzwi'] - l[0]) / (S[0] - l[0]), 2), 'spadki': [round((C[1] - A[1]) / (C[0] - A[0]), 2), round((C[1] - E[1]) / (E[0] - C[0]), 2)], 'k': round(k, 2), 'sciany': [C[0] - A[0], E[0] - C[0]]}
        for z in ('ogien', 'komin'):
            if z in q: v = X(q[z]); W['dom-' + n][z] = v + ([X((q[z][0], q[z][2]))[1]] if len(q[z]) > 2 else [])
        print(n, W['dom-' + n])
    json.dump(W, open(f'{O}/domy.json', 'w'), default=float)
