# Miniboss Krypty: Ołtarzowy Woskowiec (26.12, Sal: „każda komnata w Kopcu będzie miała minibossa, tym samym sposobem co nasze animacje”). Szare manekiny póz dla malarza, widok z boku, patrzy w prawo.
# python3 manekin_woskowiec.py <chod|lapa|ziemia|ogien> <wynik.png> [bok komórki] [skala]
# dL, dP: dłonie (x w jego prawo, y do przodu, z w górę); gl: pochylenie głowy do przodu; reszta jak w narzedzia/bohater/manekin_ciecia.py
import sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bohater'))
import manekin_ciecia as mc
V, jed, obr, zgiecie = mc.V, mc.jed, mc.obr, mc.zgiecie
mc.KOL.update({'korona': (120, 170, 215), 'stopa': (96, 62, 38), 'udoL': (100, 100, 110), 'udoP': (170, 170, 178)})
def czesci(q):
    C = []; b = V(*q['b']); xB, yB = obr(q.get('skB', 0)); xR, yR = obr(q.get('skR', 0)); tx, ty = q['t']
    os_ = jed(V(np.sin(np.radians(tx)), np.sin(np.radians(ty)) * np.cos(np.radians(tx)), np.cos(np.radians(ty)) * np.cos(np.radians(tx)))); r = b + os_ * 58
    for s, n in ((-1, 'L'), (1, 'P')):
        x, y, z, sk = q[n]; st = V(x, y, z); bi = b + xB * s * 13; _, pal = obr(sk); ko, st = zgiecie(bi, st, 47, 46, pal + V(0, 0, .15)); C += [(bi, ko, 12, 8.5, 'udo' + n), (ko, st, 8.5, 6, 'udo' + n)]
        cz = st + pal * 20; cz[2] = min(max(cz[2], 5), max(st[2], 6)); C += [(st - pal * 5, cz, 6.5, 5, 'stopa')]
        ba = r + xR * s * 33 - os_ * 2; dl = V(*q['d' + n]); lo, dl = zgiecie(ba, dl, 44, 44, V(0, 0, -1) + xR * s * .6 - yR * .35); C += [(ba, lo, 15, 11, 'reka' + n), (lo, dl, 12, 9, 'reka' + n), (dl, dl + jed(dl - lo) * 11, 9, 7, 'dlon')]
    for s in (-1, 0, 1): C += [(b + xB * s * 8, r + xR * s * 16 - os_ * 8, 14, 24, 'tulow')]
    C += [(r - xR * 27, r + xR * 27, 19, 19, 'tulow'), (r - yR * 10 + os_ * 6, r - yR * 12 - os_ * 18, 20, 18, 'tulow')]   # gruby kark i garb z wosku
    g = np.radians(q.get('gl', 35)); kg = os_ * np.cos(g) + yR * np.sin(g); gl = r + os_ * 12 + kg * 22; twarz = jed(yR * np.cos(np.radians(q.get('gl', 35) * .6)) - V(0, 0, np.sin(np.radians(q.get('gl', 35) * .6))))
    up = jed(kg + V(0, 0, .5)); C += [(r + os_ * 6, gl, 11, 11, 'szyja'), (gl, gl + up * 5, 14, 13, 'glowa')]
    a1 = jed(np.cross(up, V(0, 1, .01))); a2 = np.cross(up, a1)
    for i in range(9): k = i / 9 * 2 * np.pi; p = gl + up * 11 + (a1 * np.cos(k) + a2 * np.sin(k)) * 12; C += [(p, p + up * (8 if i % 2 else 13), 3.2, 2.6, 'korona')]
    return C, yR, twarz, os_
mc.czesci = czesci
IDLE = dict(L=(-20, 22, 8, -6), P=(20, -22, 8, 18), b=(0, 0, 80), t=(0, 24), dL=(-44, 40, 62), dP=(44, 24, 58), skB=6, skR=4)
def poz(**k): return {**IDLE, **k}
CHOD = [
    poz(L=(-19, 40, 9, -4), P=(19, -36, 16, 10), b=(-3, 0, 77), t=(-4, 24), skB=-12, skR=8, dL=(-44, 6, 60), dP=(42, 56, 66)),
    poz(L=(-19, 20, 8, -4), P=(19, -40, 26, 8), b=(-6, 2, 74), t=(-8, 28), skB=-6, skR=5, dL=(-46, 14, 56), dP=(42, 48, 60)),
    poz(L=(-19, -8, 8, -4), P=(19, 4, 24, 6), b=(-7, 2, 82), t=(-8, 24), skB=0, skR=0, dL=(-46, 30, 62), dP=(44, 32, 62)),
    poz(L=(-19, -36, 16, -8), P=(19, 40, 9, 6), b=(3, 0, 77), t=(4, 24), skB=12, skR=-8, dL=(-42, 56, 66), dP=(44, 6, 60)),
    poz(L=(-19, -40, 26, -8), P=(19, 20, 8, 6), b=(6, 2, 74), t=(8, 28), skB=6, skR=-5, dL=(-42, 48, 60), dP=(46, 14, 56)),
    poz(L=(-19, 4, 24, -6), P=(19, -8, 8, 6), b=(7, 2, 82), t=(8, 24), skB=0, skR=0, dL=(-44, 32, 62), dP=(46, 30, 62)),
]
LAPA = [   # szerokie machnięcie prawą łapą
    IDLE,
    poz(b=(4, -8, 76), t=(6, 8), skB=20, skR=42, dP=(80, -42, 128), dL=(-34, 50, 78), gl=25),
    poz(b=(5, -10, 74), t=(8, 4), skB=26, skR=56, dP=(66, -64, 146), dL=(-26, 56, 84), gl=22),
    poz(L=(-20, 34, 8, -6), b=(0, 8, 74), t=(0, 30), skB=2, skR=0, dP=(40, 92, 86), dL=(-50, 14, 66), gl=30),
    poz(L=(-20, 38, 8, -6), b=(-4, 14, 70), t=(-8, 38), skB=-14, skR=-42, dP=(-30, 84, 50), dL=(-60, -14, 72), gl=36),
    poz(L=(-20, 34, 8, -6), b=(-2, 8, 74), t=(-4, 32), skB=-6, skR=-20, dP=(10, 70, 46), dL=(-52, 8, 64)),
]
ZIEMIA = [   # obie pięści w ziemię
    poz(b=(0, -4, 76), t=(0, 16), dL=(-30, 52, 104), dP=(30, 52, 104), skB=0, skR=0, gl=26),
    poz(b=(0, -8, 84), t=(0, -8), dL=(-20, 6, 208), dP=(20, 6, 208), skB=0, skR=0, gl=6),
    poz(b=(0, -10, 84), t=(0, -16), dL=(-18, -26, 206), dP=(18, -26, 206), skB=0, skR=0, gl=2),
    poz(L=(-20, 32, 8, -6), b=(0, 8, 70), t=(0, 40), dL=(-20, 98, 92), dP=(20, 98, 92), skB=0, skR=0, gl=26),
    poz(L=(-22, 36, 8, -10), P=(22, -34, 10, 14), b=(0, 8, 52), t=(0, 62), dL=(-20, 88, 12), dP=(20, 88, 12), skB=0, skR=0, gl=18),
    poz(L=(-22, 34, 8, -10), P=(22, -30, 8, 14), b=(0, 4, 62), t=(0, 48), dL=(-30, 78, 28), dP=(30, 78, 28), skB=0, skR=0, gl=26),
]
OGIEN = [   # świece buchają, oberwanie, śmierć
    poz(b=(0, -4, 84), t=(0, 2), dL=(-78, 24, 74), dP=(78, 24, 74), skB=0, skR=0, gl=10),
    poz(b=(0, -8, 86), t=(0, -14), dL=(-86, 6, 142), dP=(86, 6, 142), skB=0, skR=0, gl=-20),
    poz(P=(20, -34, 8, 18), b=(4, -14, 78), t=(6, -8), dL=(-56, 34, 84), dP=(60, -10, 92), skB=10, skR=26, gl=-6),
    poz(L=(-20, 26, 8, -6), P=(20, -48, 8, 10), b=(0, -10, 50), t=(0, 34), dL=(-38, 50, 24), dP=(34, 26, 62), gl=46),
    poz(L=(-20, -56, 8, -6), P=(20, -60, 8, 10), b=(0, -14, 40), t=(0, 66), dL=(-40, 74, 10), dP=(40, 66, 10), gl=30),
    poz(L=(-20, -92, 8, -6), P=(22, -86, 8, 10), b=(0, -16, 15), t=(0, 86), dL=(-52, 82, 8), dP=(56, 60, 8), gl=4),
]
ZEST = dict(chod=CHOD, lapa=LAPA, ziemia=ZIEMIA, ogien=OGIEN)
if __name__ == '__main__': mc.plansza(ZEST[sys.argv[1]], 105, int(sys.argv[3]) if len(sys.argv) > 3 else 640, float(sys.argv[4]) if len(sys.argv) > 4 else 2.15).save(sys.argv[2])
