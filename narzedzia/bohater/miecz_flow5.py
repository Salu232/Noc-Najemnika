# v802 (Sal i Ati, 28.12: trzy filmy z Flow): wyjmowanie miecza zza pleców prosto z filmu; chowanie to ten sam ruch od końca.
# Pierwsza klatka filmu = spokojne stanie w{b,d,g}0, ostatnia = garda s{b,d,g}0. Skala i kotwica z dopasowania do tych póz (błąd 0,3–0,6 na 255), między nimi płynne przejście.
# python3 miecz_flow5.py <folder z bok/ dol/ gora/ … f###.png> <folder na webp> <podglad.jpg>   wypisuje linię arkusza do /tmp/ark5.txt
import sys, os, re, numpy as np, cv2
from PIL import Image, ImageDraw
FI, WY, POD = [os.path.abspath(p) for p in sys.argv[1:4]]; os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '.'); sys.argv = ['x', 'x']
import posrednie as po
from ton_wspolny import lab, Q
from concurrent.futures import ThreadPoolExecutor
wz = open('blok_laduje_flow4.py', encoding='utf8').read(); exec(wz[wz.index('SW, SH, CX'):wz.index('def wielokat')])   # wspólne: wycinanie z zieleni, zmniejszanie, barwa
exec(wz[wz.index('def zapisz'):wz.index('import pickle')]); R = {}
# film: (skala, x, y) kotwicy na początku i na końcu
FILMY = {'b': ('bok', (2.358, 643.9, 664.4), (2.262, 668.2, 657.3)), 'd': ('dol', (2.358, 655.6, 665.1), (2.257, 650.0, 648.9)), 'g': ('gora', (2.358, 629.6, 675.0), (2.262, 652.9, 666.2))}
N = 30; CZAS = np.interp(np.arange(N) / N, [0, .35, .80, 1], [4, 22, 46, 65])   # p w grze -> klatka filmu: sięga za plecy, wyciąga i opuszcza, osiada w gardzie
W = np.concatenate([lab(a)[a[..., 3] > 200] for a in (po.poza(k)[0] for k in ('wb0', 'wd0', 'wg0', 'sb0', 'sd0', 'sg0'))]); qw = np.percentile(W[:, 0], Q); mw, sw = W.mean(0), W.std(0)
def klatka(a):
    l, i = a; n, A, B = FILMY[l]; f = int(round(CZAS[i])); u = np.clip((f - 20) / 34, 0, 1); u = u * u * (3 - 2 * u); z, x, y = np.array(A) * (1 - u) + np.array(B) * u
    return plotno(kl(f'{FI}/{n}/f{f:03d}.png'), z, x, y)
for l in FILMY:
    with ThreadPoolExecutor(4) as p: L = ton(list(p.map(klatka, [(l, i) for i in range(N)])))
    for i, o in enumerate(L): R[f'{l}{i}'] = (o, CX, CY)
P = zapisz('bohater-dobycie-film.webp', list(R), R, 2048)
open('/tmp/ark5.txt', 'w').write("  dobycieFilm: { plik: 'bohater-dobycie-film.webp', k: {" + ','.join('zm%s:[%d,%d,%d,%d,%.4f,%.4f,1]' % (k, *v) for k, v in P.items()) + '} },')
C = Image.new('RGB', (12 * 190, 3 * 330), (92, 96, 78)); D = ImageDraw.Draw(C)
for r, l in enumerate(FILMY):
    for j, i in enumerate([-1, 0, 5, 9, 12, 15, 18, 21, 24, 27, 29, 99]):   # -1: poza stania z gry, 99: garda z gry
        if i in (-1, 99): a, k = po.poza(('w' if i < 0 else 's') + l + '0')[:2]; a = a.astype(np.float32); o = cv2.warpAffine(np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]), np.float32([[1, 0, CX - k[0]], [0, 1, CY - k[1]]]), (SW, SH))
        else: o = R[f'{l}{i}'][0]
        t = Image.fromarray(pr(o)).crop((135, 60, 325, 390)); C.paste(t, (j * 190, r * 330), t); D.text((j * 190 + 4, r * 330 + 4), str(i), fill=(255, 230, 120))
    D.line((0, r * 330 + CY - 60, 2280, r * 330 + CY - 60), fill=(170, 60, 60))
C.save(POD, quality=90)
