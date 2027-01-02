# v762 (Sal, 26 XII: „bohater przy każdej czynności jest taki sam”, „to trzeba wszystko”): manekiny oberwania, rzutu lewą ręką i picia mikstury. Miecz zostaje w prawej dłoni.
# python3 manekin_akcje.py <bok|gora|dol> <wynik.png> [bok komórki] [skala]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_dobycie as md, numpy as np
mc = md.mc; V = mc.V; mc.KOL['butelka'] = (190, 30, 36)
_przed = mc.czesci
def czesci(q):   # flaszka: (środek dna, kierunek szyjki)
    C, a, b, o = _przed(q)
    if q.get('flaszka'): p, k = V(*q['flaszka'][0]), mc.jed(V(*q['flaszka'][1])); C = C + [(p, p + k * 7, 5.5, 5, 'butelka'), (p + k * 7, p + k * 13, 2.2, 2.2, 'butelka')]
    return C, a, b, o
mc.czesci = czesci
GARDA = dict(L=(-14, 24, 8, 0), P=(16, -24, 8, 35), skB=14, g=0); STOI = dict(L=(-13, 14, 8, -8), P=(15, -12, 8, 22), skB=6, g=0)
NISKO = {'bok': (.22, .80, -.42), 'gora': (.72, .55, -.40), 'dol': (.55, .66, -.40)}
def pozy(k):
    n = NISKO[k]; dol = dict(d=(33, 2, 84), m=n)
    return [
        dict(GARDA, b=(0, -6, 79), t=(0, -11), skR=4, d=(22, 20, 100), m=(.35, .45, .80), lw=(-32, 18, 108)),                             # oberwał: tułów szarpnięty do tyłu
        dict(L=(-14, 34, 14, 0), P=(17, -34, 8, 38), skB=18, g=0, b=(0, -14, 76), t=(4, -23), skR=34, d=(44, -14, 98), m=(.55, -.60, .30) if k == 'bok' else (.80, -.20, .35), lw=(-40, 24, 116)),   # zatacza się po ciężkim ciosie
        dict(GARDA, b=(0, -4, 81), t=(0, -7), skR=-24, lw=(-36, -16, 172), **dol),                                                          # zamach do rzutu, lewa dłoń za głową
        dict(GARDA, b=(0, 6, 78), t=(0, 17), skR=40, lw=(-18, 78, 140), d=(33, -10, 86), m=n),                                              # wyrzut, lewa ręka prosto przed siebie
        dict(STOI, b=(0, 0, 87), t=(0, 3), skR=8, lw=(-6, 27, 124), flaszka=((-6, 30, 122), (.1, .1, 1)), **dol),                            # flaszka przed piersią
        dict(STOI, b=(0, -2, 88), t=(0, -9), skR=10, lw=(-7, 15, 157), flaszka=((-3, 23, 166), (.05, -.80, -.55)), **dol),                     # pije
    ]
KAM = {'bok': 105, 'gora': 30, 'dol': 150}
if __name__ == '__main__':
    k = sys.argv[1]; mc.plansza(pozy(k), KAM[k], int(sys.argv[3]) if len(sys.argv) > 3 else 640, float(sys.argv[4]) if len(sys.argv) > 4 else 2.33).save(sys.argv[2])
