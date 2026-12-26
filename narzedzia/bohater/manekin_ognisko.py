# v764 (Sal, 26 XII: „to trzeba wszystko”): manekiny podnoszenia, klękania przy ogniu i siadania. Miecz na plecach, obie dłonie puste.
# python3 manekin_ognisko.py <bok|gora|dol> <wynik.png> [bok komórki] [skala]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_bieg_plecy as bp
mc = bp.mc
KLEK = dict(L=(-17, 28, 8, -6), P=(17, -34, 9, 14), skB=6, g=0)
POZY = [
    dict(L=(-15, 24, 8, 0), P=(16, -20, 8, 30), b=(0, -8, 70), t=(0, 24), skB=8, skR=16, g=0, lw=(-26, 22, 78), pw=(18, 44, 66)),       # schyla się
    dict(KLEK, b=(0, -4, 52), t=(0, 34), skR=18, lw=(-20, 34, 62), pw=(12, 58, 14)),                                                     # prawa dłoń przy ziemi
    dict(KLEK, b=(0, -4, 54), t=(0, 12), skR=0, lw=(-15, 56, 84), pw=(15, 56, 82)),                                                      # klęczy, dłonie do ognia
    dict(L=(-15, 24, 8, -8), P=(16, 16, 8, 12), b=(0, -14, 66), t=(0, 24), skB=4, skR=4, g=0, lw=(-20, 26, 74), pw=(21, 24, 74)),         # opuszcza się na kłodę
    dict(L=(-16, 30, 8, -10), P=(17, 24, 8, 12), b=(0, -14, 50), t=(0, 14), skB=0, skR=0, g=0, lw=(-15, 24, 62), pw=(16, 22, 62)),        # siedzi, przedramiona na udach
    dict(L=(-15, 40, 8, -8), P=(17, 34, 8, 14), b=(0, -10, 18), t=(0, 10), skB=0, skR=0, g=0, lw=(-14, 24, 52), pw=(15, 22, 50)),         # siedzi na ziemi, kolana w górze
]
POZY = [{**q, **bp.plecy(q)} for q in POZY]
pozy = lambda k: POZY
KAM = {'bok': 105, 'gora': 30, 'dol': 150}
if __name__ == '__main__':
    k = sys.argv[1]; mc.plansza(POZY, KAM[k], int(sys.argv[3]) if len(sys.argv) > 3 else 640, float(sys.argv[4]) if len(sys.argv) > 4 else 2.33).save(sys.argv[2])
