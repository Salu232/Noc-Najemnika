# v762 (Sal, 26 XII: „musimy zrobić, że bohater przy każdej czynności jest taki sam”): zwykły bieg z mieczem na plecach. Te same nogi i lewa ręka co w manekin_bieg.py, prawa ręka macha naprzemiennie.
# python3 manekin_bieg_plecy.py <bok|gora|dol> <wynik.png> [bok komórki] [skala]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_bieg as bg
import numpy as np
mc = bg.mc
PRAWA = [(30, -20, 94), (32, -6, 90), (30, 16, 98), (24, 36, 108), (28, 20, 98), (32, -4, 92)]
def plecy(q):   # miecz na plecach pochyla się i skręca razem z tułowiem (na stojąco: PLECY z manekin_dobycie.py)
    _, _, _, o = mc.czesci({**q, 'd': (0, 0, 100), 'm': (0, 0, 1)}); x, _ = mc.obr(q['skR']); y = np.cross(o, x); b = mc.V(*q['b']); P = bg.md.PLECY; d, m = P['d'], P['m']
    return dict(d=tuple(b + x * d[0] + y * d[1] + o * (d[2] - 89)), m=tuple(x * m[0] + y * m[1] + o * m[2]))
KROKI = []
for q, pw in zip(bg.KROKI, PRAWA): q = {k: v for k, v in q.items() if k != 'lp'}; q['pw'] = pw; KROKI.append({**q, **plecy(q)})
KAM = bg.KAM
pozy = lambda k: KROKI
if __name__ == '__main__':
    k = sys.argv[1]; mc.plansza(KROKI, KAM[k], int(sys.argv[3]) if len(sys.argv) > 3 else 640, float(sys.argv[4]) if len(sys.argv) > 4 else 2.33).save(sys.argv[2])
