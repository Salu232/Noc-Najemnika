# v745: dwie smugi ataku z ładowania z jednego arkusza Gemini (wiersze: ciężki, szeroki) → grafika/smugi-mocny.webp. Wypisuje wpisy do gra/smugi-ciec.js.
# python3 smugi_mocny.py <smugi.jpeg>
import sys, os
kat = os.path.dirname(os.path.abspath(__file__))
kod = open(os.path.join(kat, 'smugi_gemini.py'), encoding='utf8').read().split("a = klucz(sys.argv[1])")[0]; exec(kod.replace('__file__', repr(os.path.join(kat, 'smugi_gemini.py'))))
a = klucz(sys.argv[1]); H = a.shape[0]; kaw = []
for n, y0, y1 in (('ciezki', 0, H // 2), ('szeroki', H // 2, H)):
    q = a[y0:y1]; m = q[..., 3] > 25; xs = np.where(m.any(0))[0]; q = q[:, xs[0]:xs[-1] + 1]; g = (q[..., 3] > 25).sum(1) > q.shape[1] * .02; ys = np.where(g)[0]; q = q[ys[0]:ys[-1] + 1]
    kaw.append((n, zmniejsz(q, 900, round(q.shape[0] * 900 / q.shape[1]))))
print(json.dumps(zapisz(kaw, 'smugi-mocny.webp')))
