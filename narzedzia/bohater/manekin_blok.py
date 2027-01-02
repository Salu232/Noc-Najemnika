# v759 (Sal, 26 XII: „ej, ale tu też zmienia się postać”): manekiny bloku. Miecz zasłania ciało, prawa dłoń na rękojeści, lewa podpiera płaz.
# python3 manekin_blok.py <wynik.png> [bok komórki] [skala]     góra: trzymany blok z boku, od przodu, zza pleców; dół: przyjęty cios, te same strony
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_dobycie as md, numpy as np
from PIL import Image
mc = md.mc; KAM6 = [105, 150, 30, 105, 150, 30]
def blok(d, m, b, t, skR, L, P, lew=48):
    n = mc.jed(np.array(m, float)); return dict(L=L, P=P, b=b, t=t, skB=16, skR=skR, d=d, m=m, g=0, lw=tuple(np.array(d) + n * lew - np.array([0, 5, 0])))
ST = dict(L=(-14, 26, 8, 0), P=(17, -26, 8, 35)); UD = dict(L=(-14, 30, 8, 0), P=(18, -34, 8, 40))
H = {'bok': ((14, 34, 98), (-.42, .20, .88)), 'dol': ((20, 34, 100), (-.66, .16, .73)), 'gora': ((26, 34, 112), (-.50, .10, .86))}
U = {'bok': ((14, 24, 100), (-.40, -.10, .91)), 'dol': ((20, 24, 102), (-.72, .0, .69)), 'gora': ((28, 24, 116), (-.62, .0, .78))}
BLOK = [blok(*H[k], (0, -2, 79), (0, 5), 14, **ST) for k in ('bok', 'dol', 'gora')] + [blok(*U[k], (0, -10, 73), (0, -9), 24, **UD) for k in ('bok', 'dol', 'gora')]
if __name__ == '__main__':
    from multiprocessing import Pool
    bok = int(sys.argv[2]) if len(sys.argv) > 2 else 640; s = float(sys.argv[3]) if len(sys.argv) > 3 else 2.33
    with Pool(4) as p: r = p.starmap(mc._jedna, [(q, f, bok, s * bok / 640) for q, f in zip(BLOK, KAM6)])
    W = Image.new('RGB', (3 * bok, 2 * bok)); [W.paste(k, (i % 3 * bok, i // 3 * bok)) for i, k in enumerate(r)]; W.save(sys.argv[1])
