# v585: wzór 1344×756 → 2688×1512 z ostrymi liniami tuszu, bez żadnego modelu: Lanczos, potem filtr wstrząsowy wzdłuż linii (coherence shock filter):
# każda kreska zbiega się z powrotem do swojej krawędzi zamiast zostać rozmyta; na koniec lekka maska wyostrzająca i ziarno.
# python3 -I powieksz.py <wejście> <wyjście>
import sys, numpy as np, cv2
im = cv2.imread(sys.argv[1]); H, W = im.shape[:2]; a = cv2.resize(im, (W * 2, H * 2), interpolation=cv2.INTER_LANCZOS4); b = a.copy()
for _ in range(3):
    g = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY); e = cv2.cornerEigenValsAndVecs(g, 9, 3).reshape(H * 2, W * 2, 3, 2); x, y = e[:, :, 1, 0], e[:, :, 1, 1]
    xx, xy, yy = cv2.Sobel(g, cv2.CV_32F, 2, 0, ksize=5), cv2.Sobel(g, cv2.CV_32F, 1, 1, ksize=5), cv2.Sobel(g, cv2.CV_32F, 0, 2, ksize=5); v = x * x * xx + 2 * x * y * xy + y * y * yy
    er, di = cv2.erode(b, None), cv2.dilate(b, None); n = er.copy(); m = v < 0; n[m] = di[m]; b = cv2.addWeighted(b, .62, n, .38, 0)
o = b.astype(np.float32) * .72 + a.astype(np.float32) * .28; o += .55 * (o - cv2.GaussianBlur(o, (0, 0), 1.3)) + .22 * (o - cv2.GaussianBlur(o, (0, 0), 4))
o += cv2.GaussianBlur(np.random.default_rng(5).normal(0, 5.5, o.shape[:2]).astype(np.float32), (0, 0), .7)[..., None]; cv2.imwrite(sys.argv[2], np.clip(o, 0, 255).astype(np.uint8)); print(sys.argv[2], o.shape)
