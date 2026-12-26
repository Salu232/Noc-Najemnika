# v755 (Sal, 26 XII: „pasuje chyba zrobić tak jak robiliśmy z cięciami”): manekiny do wyciągania miecza zza pleców (chowanie to te same pozy od końca).
# python3 manekin_dobycie.py <bok|gora|dol> <wynik.png> [bok komórki] [skala]
# Tak jak w manekin_ciecia.py, a dodatkowo: pw, lw: prawa i lewa dłoń osobno, gdy nie trzyma rękojeści; lp: w którą stronę zgina się prawy łokieć
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_ciecia as mc
V, jed, obr, zgiecie = mc.V, mc.jed, mc.obr, mc.zgiecie
PLECY = dict(d=(21, -19, 156), m=(-.50, -.03, -.86))
DOBYCIE = [
 dict(L=(-13, 6, 8, -12), P=(14, -6, 8, 14), b=(0, 0, 89), t=(0, 1), skB=0, skR=0, pw=(31, 4, 86), lw=(-30, 6, 86), lp=(.5, -.6, 0), g=0, **PLECY),              # stoi, miecz na plecach
 dict(L=(-14, 12, 8, -8), P=(15, -14, 8, 22), b=(0, 0, 86), t=(3, 4), skB=6, skR=10, lw=(-10, 20, 108), lp=(.55, .75, .55), g=-4, **PLECY),                        # sięga za bark, chwyta rękojeść
 dict(L=(-14, 18, 8, -4), P=(16, -20, 8, 30), b=(0, -2, 85), t=(-3, -4), skB=12, skR=18, lw=(-20, 18, 104), lp=(.7, .6, .2), d=(28, -14, 184), m=(-.42, -.16, -.89), g=0),   # miecz w połowie wyciągnięty
 dict(L=(-14, 24, 8, 0), P=(17, -24, 8, 34), b=(0, -2, 84), t=(-2, -2), skB=16, skR=26, lw=(-26, 16, 100), lp=(.8, .3, -.1), d=(33, -4, 184), m=(-.20, -.86, .46), g=0),        # ostrze wolne, odchylone w tył nad głową
 dict(L=(-14, 28, 8, 0), P=(16, -26, 8, 35), b=(0, 2, 82), t=(0, 8), skB=14, skR=16, lw=(-6, 38, 116), lp=(.7, -.2, -.6), d=(14, 40, 152), m=(-.06, .10, .99), g=0),         # opuszcza miecz przed siebie, lewa dłoń idzie do rękojeści
 dict(L=(-14, 24, 8, 0), P=(16, -24, 8, 35), b=(0, 0, 80), t=(0, 5), skB=14, skR=18, d=(6, 34, 100), m=(-.05, .62, .78), g=0),                                          # garda
]
_stare = mc.czesci
def czesci(q):
    if 'lw' not in q and 'pw' not in q: return _stare(q)
    C, a, b, os_ = _stare(q); xR, yR = obr(q['skR']); r = V(*q['b']) + os_ * 47; m, hd = jed(V(*q['m'])), V(*q['d']); W = [c for c in C if c[4] not in ('rekaL', 'rekaP', 'dlon')]
    for s, n in ((-1, 'L'), (1, 'P')):
        w = q.get('lw' if s < 0 else 'pw'); ba = r + xR * s * 20 - os_ * 2; dl = V(*w) if w else hd + m * 5; dok = V(*q['lp']) if s > 0 and 'lp' in q else V(0, 0, -1) + xR * s * .75 - yR * .15
        if s > 0 and 'lp' in q: dok = xR * q['lp'][0] + yR * q['lp'][1] + V(0, 0, q['lp'][2])
        lo, dl = zgiecie(ba, dl, 31, 29, dok); W += [(ba, lo, 8, 5.5, 'reka' + n), (lo, dl, 5.5, 4.5, 'reka' + n)] + ([(dl - V(0, 0, 3), dl + V(0, 0, 1), 5.5, 5, 'dlon')] if w else [(dl - m * 2, dl + m * 2, 5.5, 5.5, 'dlon')])
        if not w: q['blad'] = float(np.linalg.norm(dl - hd - m * 5))
    return W, a, b, os_
mc.czesci = czesci
INNE = {'gora': {3: (-.62, -.52, .58), 4: (.30, .10, .95), 5: (.42, .42, .80)}, 'dol': {3: (.62, -.50, .60), 4: (-.12, .05, .99)}, 'bok': {}}
KAM = {'bok': 105, 'gora': 30, 'dol': 150}
pozy = lambda k: [{**q, 'm': INNE[k].get(i, q['m'])} for i, q in enumerate(DOBYCIE)]
if __name__ == '__main__':
    k = sys.argv[1]
    for i, q in enumerate(pozy(k)): czesci(q); print(i + 1, 'dłoń od rękojeści', round(q.get('blad', 0), 1))
    mc.plansza(pozy(k), KAM[k], int(sys.argv[3]) if len(sys.argv) > 3 else 640, float(sys.argv[4]) if len(sys.argv) > 4 else 2.33).save(sys.argv[2])
