# v740: manekiny do trzech nowych cięć serii: pchnięcie i cięcie od dołu (po 3 pozy na jednym arkuszu, trzy kamery) i obrót (12 póz co 30 stopni, jedna kamera; w grze komplet zaczyna się od innej pozy dla góry i dołu).
# python3 manekin_piec.py <pchDol|obrotA|obrotB> <kąt kamery> <wynik.png> [bok komórki] [skala]
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_ciecia as mc
PCHNIECIE = [
 dict(L=(-14, 26, 8, 0), P=(18, -36, 8, 45), b=(2, -12, 80), t=(2, -2), skB=34, skR=50, d=(24, 2, 104), m=(-.12, .98, .10), g=5),     # zamach: miecz cofnięty przy prawym biodrze, ostrze już celuje w przód
 dict(L=(-14, 44, 10, 0), P=(18, -36, 10, 30), b=(0, 6, 76), t=(0, 14), skB=16, skR=18, d=(10, 48, 108), m=(-.04, .99, .05), g=0),     # wypad rusza
 dict(L=(-14, 64, 8, 0), P=(16, -44, 16, 15), b=(0, 20, 64), t=(0, 28), skB=2, skR=-8, d=(2, 98, 104), m=(0, 1, .02), g=0),            # pełny wypad, ręce wyprostowane
 dict(L=(-14, 64, 8, 0), P=(16, -40, 18, 15), b=(0, 26, 60), t=(0, 34), skB=-2, skR=-14, d=(0, 104, 94), m=(0, .99, -.06), g=0),       # ostrze wchodzi do końca
 dict(L=(-14, 54, 8, 0), P=(16, -36, 10, 20), b=(0, 8, 72), t=(0, 14), skB=12, skR=16, d=(10, 52, 100), m=(-.03, .98, .10), g=0),      # wyrwanie miecza
 dict(L=(-14, 32, 8, 0), P=(16, -26, 8, 30), b=(0, 0, 84), t=(0, 6), skB=14, skR=20, d=(8, 36, 100), m=(-.05, .80, .55), g=0),         # powrót do gardy
]
OD_DOLU = [
 dict(L=(-14, 34, 8, 0), P=(18, -30, 8, 45), b=(4, -2, 70), t=(8, 12), skB=30, skR=48, d=(36, 0, 78), m=(.38, -.80, -.40), g=5),       # zamach: miecz nisko za prawym biodrem, sztych nad ziemią
 dict(L=(-14, 42, 8, 0), P=(16, -34, 14, 20), b=(0, 8, 76), t=(0, 8), skB=8, skR=4, d=(6, 56, 92), m=(.04, .93, .34), g=0),            # ostrze idzie z dołu w przód
 dict(L=(-14, 36, 10, 0), P=(16, -24, 18, 10), b=(-2, 12, 92), t=(-4, -6), skB=-8, skR=-20, d=(-6, 44, 166), m=(-.20, .30, .93), g=0),   # koniec w górze: wyprostowany, ręce wysoko
]
def obrot(h):   # postawa obrócona w prawo o h stopni; stopy na zmianę szerzej i bliżej, ostrze zostaje trochę za barkami
    a = np.radians(h); c, s = np.cos(a), np.sin(a); w = np.cos(4*a); r = lambda x, y, *z: (x*c+y*s, -x*s+y*c, *z)
    L = r(-15, 28+8*w, 8+3*(1-w)); P = r(17, -26-8*w, 10+3*(1-w)); m = r(-.26, .96, -.06)
    return dict(L=(*L, h), P=(*P, h+25), b=(*r(0, 2, 76+2*(1-w)),), t=(14*s, 14*c), skB=h+10, skR=h-6, d=(*r(0, 60, 100),), m=m, g=h)
MOCNY = [   # v744: mocny cios z ładowania, dwa cięcia: z góry w ziemię, potem wyrwanie miecza szerokim zamachem od prawej do lewej
 dict(L=(-16, 34, 8, -5), P=(20, -34, 8, 45), b=(2, -8, 76), t=(4, 0), skB=32, skR=54, d=(26, -8, 144), m=(.22, -.72, .62), g=5),        # ładowanie: nisko, miecz nad prawym barkiem
 dict(L=(-16, 40, 8, -5), P=(22, -40, 8, 50), b=(6, -16, 66), t=(8, -6), skB=40, skR=70, d=(32, -26, 128), m=(.30, -.90, .22), g=5),      # pełne naładowanie: cały skręcony, ostrze daleko z tyłu
 dict(L=(-15, 60, 8, 0), P=(16, -46, 16, 10), b=(0, 16, 58), t=(0, 40), skB=0, skR=0, d=(0, 72, 58), m=(0, .86, -.50), g=0),              # uderzenie: ostrze wbite w ziemię przed nim
 dict(L=(-16, 44, 8, 0), P=(20, -30, 8, 50), b=(6, 0, 64), t=(12, 14), skB=38, skR=68, d=(42, -4, 72), m=(.60, -.72, -.30), g=10),        # wyrwany miecz ciągnie się po ziemi z prawej z tyłu
 dict(L=(-18, -34, 14, -20), P=(14, 52, 8, 5), b=(0, 14, 72), t=(0, 16), skB=2, skR=-2, d=(2, 66, 100), m=(.06, .99, .04), g=0),           # szeroki zamach, prawa noga z przodu
 dict(L=(-20, -26, 14, -30), P=(14, 46, 8, -15), b=(-2, 12, 74), t=(-8, 12), skB=-32, skR=-64, d=(-42, 24, 112), m=(-.80, -.52, .28), g=-10),   # koniec: ostrze owinięte w lewo i do tyłu
]
CIEZKI = [   # v745 (Sal: „tu musi być ciężki, spadający atak z góry, waga ciosu”): drugi cios z ładowania
 dict(L=(-18, 6, 8, -10), P=(18, -20, 8, 25), b=(0, -4, 88), t=(-4, 0), skB=-14, skR=-26, d=(-14, 26, 152), m=(-.42, -.46, .78), g=0),      # dźwiga miecz z boku nad głowę
 dict(L=(-18, 24, 12, -5), P=(18, -28, 14, 20), b=(0, 2, 94), t=(0, -24), skB=4, skR=6, d=(2, -22, 190), m=(0, -.62, -.78), g=0),            # szczyt: wygięty do tyłu, na palcach, miecz zwisa za plecami
 dict(L=(-18, 46, 26, 0), P=(18, -30, 18, 15), b=(0, 10, 98), t=(0, 2), skB=2, skR=2, d=(0, 16, 196), m=(0, -.30, .95), g=0),               # odbija się: noga leci w przód, miecz pionowo nad głową
 dict(L=(-18, 62, 10, 0), P=(18, -38, 24, 10), b=(0, 24, 78), t=(0, 34), skB=0, skR=-2, d=(0, 74, 142), m=(0, .80, .60), g=0),               # spada całym ciałem za mieczem
 dict(L=(-20, 62, 8, -5), P=(20, -26, 10, 15), b=(0, 22, 44), t=(0, 52), skB=0, skR=0, d=(0, 80, 38), m=(0, .90, -.40), g=0),                # uderzenie: przykucnięty nisko, ostrze wbite
 dict(L=(-20, 54, 8, -5), P=(20, -22, 10, 20), b=(0, 8, 52), t=(0, 30), skB=4, skR=6, d=(2, 58, 58), m=(0, .80, -.56), g=0),                 # dyszy, oparty na mieczu
]
inny = lambda L, z: [{**q, 'm': z.get(i, q['m'])} for i, q in enumerate(L)]   # zza pleców i z boku ostrze celowałoby w kamerę, więc ma inny kierunek
ZEST = {'ciezkiBok': CIEZKI, 'ciezkiGora': inny(CIEZKI, {0: (-.80, -.10, .58), 1: (.62, -.50, -.60), 3: (.42, .66, .62), 4: (.60, .68, -.40), 5: (.62, .58, -.52)}), 'ciezkiDol': inny(CIEZKI, {1: (-.70, -.40, -.58), 2: (.10, -.30, .94)}), 'mocnyDol': MOCNY, 'mocnyGora': inny(MOCNY, {0: (.78, -.10, .62), 1: (.94, -.20, .28), 2: (.62, .66, -.43), 3: (.90, -.22, -.38)}), 'mocnyBok': inny(MOCNY, {5: (-.36, -.88, .22)}), 'pchniecie': PCHNIECIE, 'pchDol': PCHNIECIE[:3]+OD_DOLU, 'obrotA': [obrot(30*i) for i in range(6)], 'obrotB': [obrot(180+30*i) for i in range(6)]}
if __name__ == '__main__':
    mc.plansza(ZEST[sys.argv[1]], float(sys.argv[2]), int(sys.argv[4]) if len(sys.argv) > 4 else 640, float(sys.argv[5]) if len(sys.argv) > 5 else 2.33).save(sys.argv[3])
