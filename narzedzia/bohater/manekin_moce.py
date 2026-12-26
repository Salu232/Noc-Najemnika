# v763 (Sal, 26 XII: „to trzeba wszystko”): manekiny szarży, klątwy z lewej pięści i Wiru (miecz wbity w ziemię).
# python3 manekin_moce.py <bok|gora|dol> <wynik.png> [bok komórki] [skala]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_akcje as ma
mc = ma.mc; NISKO = ma.NISKO
def pozy(k):
    n = NISKO[k]; G = dict(L=(-14, 24, 8, 0), P=(16, -24, 8, 35), skB=14, g=0); w = 20 if k == 'gora' else 0   # od tyłu miecz Wiru wychodzi zza pleców
    return [
        dict(L=(-9, 30, 40, 0), P=(9, -42, 20, 0), b=(0, 0, 84), t=(0, 24), skB=8, skR=22, g=0, d=(30, -6, 96), m={'bok': (.10, .97, .18), 'gora': (.45, .85, .20), 'dol': (.30, .90, .05)}[k], lw=(-28, 34, 116), bieg=1),   # szarża: rozbieg, miecz przy biodrze ostrzem do przodu
        dict(L=(-12, 46, 8, 0), P=(14, -42, 9, 30), b=(0, 8, 68), t=(0, 24), skB=18, skR=-18, g=0, d=(12, 62, 116), m={'bok': (.05, .98, .16), 'gora': (.40, .85, .30), 'dol': (.28, .92, -.10)}[k], lw=(-36, -14, 108)),    # szarża: długi wypad, pchnięcie
        dict(G, b=(0, -2, 82), t=(0, -4), skR=-14, lw=(-28, 24, 156), d=(33, -4, 86), m=n),       # klątwa: zaciśnięta lewa pięść w górze
        dict(G, b=(0, 6, 78), t=(0, 14), skR=34, lw={'bok': (-16, 70, 128), 'gora': (-46, 58, 128), 'dol': (-16, 70, 128)}[k], d=(33, -10, 86), m=n),        # klątwa: pięść wyrzucona przed siebie
        dict(L=(-15, 20, 8, -8), P=(16, -18, 8, 24), b=(0, 0, 86), t=(0, -5), skB=6, skR=6, g=0, d=(2 + w, 25, 168), m=(.02, .06, -1), lw=(w, 25, 178)),   # Wir: miecz ostrzem w dół nad głową, obie dłonie
        dict(L=(-17, 28, 8, -6), P=(17, -34, 9, 14), b=(0, -4, 56), t=(0, 14), skB=6, skR=6, g=0, d=(2 + w, 36, 96), m=(0, .02, -1), lw=(w, 36, 106)),     # Wir: przyklęka, miecz wbity w ziemię
    ]
KAM = ma.KAM
if __name__ == '__main__':
    k = sys.argv[1]; mc.plansza(pozy(k), KAM[k], int(sys.argv[3]) if len(sys.argv) > 3 else 640, float(sys.argv[4]) if len(sys.argv) > 4 else 2.33).save(sys.argv[2])
