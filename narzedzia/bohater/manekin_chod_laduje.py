# v756 (Sal, 26 XII: „tu też będzie trzeba grafiki, żeby ładnie to wyglądało z pozami”): manekiny chodu z mieczem trzymanym do ataku z ładowania.
# python3 manekin_chod_laduje.py <bok|gora|dol> <wynik.png> [bok komórki] [skala]     sześć póz to dwa kroki; góra ciała jak w pozie ładowania (mb0, mg0, md0)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_ciecia as mc
GORA = dict(t=(4, 4), skR=48, g=5)
def poza(L, P, z, y, skB): return dict(L=L, P=P, b=(1, y, z), skB=skB, d=(26, y, z + 66), m=(.22, -.72, .62), **GORA)
KROKI = [
 poza((-13, 36, 9, -4), (15, -32, 13, 22), 81, 0, 24),    # lewa noga postawiona z przodu, prawa z tyłu odrywa piętę
 poza((-13, 12, 8, -4), (15, -30, 26, 14), 79, 2, 18),    # ciężar na lewej, prawa oderwana z tyłu
 poza((-13, -6, 8, -4), (14, 10, 22, 12), 84, 2, 12),     # prawa mija lewą, kolano w przód
 poza((-14, -32, 13, -14), (14, 36, 9, 10), 81, 0, 6),    # prawa postawiona z przodu, lewa z tyłu
 poza((-14, -30, 26, -10), (14, 12, 8, 12), 79, 2, 10),   # ciężar na prawej, lewa oderwana z tyłu
 poza((-13, 10, 22, -6), (15, -6, 8, 18), 84, 2, 18),     # lewa mija prawą
]
OSTRZE = {'bok': (.22, -.72, .62), 'gora': (.78, -.10, .55), 'dol': (.22, -.72, .62)}
KAM = {'bok': 105, 'gora': 30, 'dol': 150}
if __name__ == '__main__':
    k = sys.argv[1]; mc.plansza([{**q, 'm': OSTRZE[k]} for q in KROKI], KAM[k], int(sys.argv[3]) if len(sys.argv) > 3 else 640, float(sys.argv[4]) if len(sys.argv) > 4 else 2.33).save(sys.argv[2])
