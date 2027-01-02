# v760 (Sal, 26 XII: „nie może trzymać tej broni na dół? lepiej to wygląda niż jak trzyma do góry przed siebie”): manekiny biegu z wyciągniętym mieczem trzymanym nisko, ostrze do przodu i w dół.
# python3 manekin_bieg.py <bok|gora|dol> <wynik.png> [bok komórki] [skala]     sześć póz to dwa kroki
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_dobycie as md
mc = md.mc
import numpy as np
_przed = mc.czesci
def czesci(q):   # stopa w powietrzu zwisa czubkiem w dół, zamiast sięgać do ziemi
    C, a, b, o = _przed(q)
    if not q.get('bieg'): return C, a, b, o
    W, i = [], 0
    for c in C:
        if c[4] == 'but':
            x, y, z, sk = q['LP'[i]]; i += 1; pal = mc.obr(sk)[1]; st = c[0] + pal * 4; k = float(np.clip((z - 10) / 15, 0, 1) * (.3 + .6 * np.clip((10 - y) / 45, 0, 1))); kier = pal * np.sqrt(1 - k * k) - np.array([0, 0, k])
            cz = st + kier * 17; cz[2] = max(cz[2], 5) if z < 15 else cz[2]; c = (st - kier * 4, cz) + tuple(c[2:])
        W.append(c)
    return W, a, b, o
mc.czesci = czesci
def poza(L, P, z, lean, skB, skR, d, lw): return dict(L=L, P=P, b=(0, 0, z), t=(0, lean), skB=skB, skR=skR, d=d, m=(.22, .88, -.30), lw=lw, lp=(.75, -.75, -.3), g=0, bieg=1)
KROKI = [
 poza((-9, -40, 48, 0), (9, 26, 11, 0), 86, 15, -12, 12, (31, -12, 82), (-24, 34, 108)),     # prawa stopa ląduje z przodu, lewa noga zgięta z tyłu
 poza((-9, -16, 44, 0), (9, -4, 8, 0), 82, 17, 0, 6, (32, -6, 80), (-28, 20, 98)),           # ciężar na prawej, lewe kolano idzie w przód
 poza((-9, 26, 44, 0), (9, -40, 20, 0), 90, 16, 12, -4, (32, 2, 84), (-32, -8, 92)),         # prawa odbija się z tyłu, lewe kolano wysoko z przodu
 poza((-9, 26, 11, 0), (9, -40, 48, 0), 86, 15, 12, -8, (31, 6, 86), (-32, -18, 94)),        # lewa ląduje z przodu
 poza((-9, -4, 8, 0), (9, -16, 44, 0), 82, 17, 0, 0, (32, 0, 82), (-30, 0, 92)),             # ciężar na lewej
 poza((-9, -40, 20, 0), (9, 26, 44, 0), 90, 16, -12, 8, (31, -8, 82), (-26, 24, 102)),       # lewa odbija się, prawe kolano wysoko
]
OSTRZE = {'bok': (.22, .88, -.30), 'gora': (.72, .60, -.36), 'dol': (.62, .68, -.32)}   # Sal, 02:45, czerwona linia na rysunku: ostrze nisko i do przodu, nie do tyłu
KAM = {'bok': 105, 'gora': 20, 'dol': 160}
pozy = lambda k: [{**q, 'm': OSTRZE[k]} for q in KROKI]
if __name__ == '__main__':
    k = sys.argv[1]; mc.plansza(pozy(k), KAM[k], int(sys.argv[3]) if len(sys.argv) > 3 else 640, float(sys.argv[4]) if len(sys.argv) > 4 else 2.33).save(sys.argv[2])
