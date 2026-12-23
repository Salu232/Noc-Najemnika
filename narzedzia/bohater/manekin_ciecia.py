# v669: szare manekiny z serią trzech cięć (dwa skośne i końcowe z góry). Wzór póz dla Gemini, tak samo jak przy przewrocie (manekin_przewrot.py).
# python3 -I manekin_ciecia.py <kąt kamery> <wynik_a.png> <wynik_b.png> [bok komórki] [skala]   kąt: 30 zza pleców, lekko w prawo (góra), 105 z boku (patrzy w prawo), 150 od przodu, lekko w prawo (dół); równo 0 i 180 chowa miecz za ciałem
# osie bohatera: x w jego prawo, y do przodu, z w górę, w cm. Łokcie i kolana liczą się same z długości kości, więc proporcje są we wszystkich pozach te same.
import sys, numpy as np
from PIL import Image
P = np.radians(27); V = lambda *a: np.array(a, float); jed = lambda v: v/max(1e-9, np.linalg.norm(v))
def kamera(fi):
    global D, G, R0; f = np.radians(fi); R0 = V(np.cos(f), np.sin(f), 0); h = V(-np.sin(f), np.cos(f), 0); D = h*np.cos(P)-V(0, 0, np.sin(P)); G = h*np.sin(P)+V(0, 0, np.cos(P))
kamera(105)
# L, P: stopy (x, y, z kostki, obrót czubka w stopniach w prawo); b: biodra; t: pochylenie tułowia (w prawo, do przodu); skB, skR: obrót bioder i barków w stopniach w prawo;
# d: dłonie (środek rękojeści); m: kierunek ostrza; g: obrót głowy
A = [
 dict(L=(-14, 30, 8, -5), P=(18, -34, 8, 45), b=(2, -10, 84), t=(4, -4), skB=30, skR=52, d=(26, -6, 142), m=(.25, -.80, .55), g=5),        # 1 zamach pierwszego: miecz nad prawym barkiem
 dict(L=(-14, 40, 8, 0), P=(16, -36, 14, 25), b=(0, 8, 82), t=(-2, 16), skB=5, skR=-8, d=(0, 62, 112), m=(-.18, .95, -.12), g=0),            # 2 trafienie pierwszego
 dict(L=(-14, 40, 8, 0), P=(16, -30, 14, 15), b=(-2, 10, 78), t=(-8, 14), skB=-22, skR=-52, d=(-34, 22, 84), m=(-.55, -.80, -.12), g=0),     # 3 koniec pierwszego i zamach drugiego: miecz przy lewym biodrze, ostrze do tyłu
 dict(L=(-16, -28, 14, -20), P=(14, 46, 8, 5), b=(0, 12, 80), t=(2, 14), skB=8, skR=14, d=(8, 66, 106), m=(.22, .96, .06), g=0),               # 4 trafienie drugiego, prawa noga z przodu
 dict(L=(-14, -18, 12, -10), P=(14, 24, 8, 5), b=(0, 0, 94), t=(0, -9), skB=0, skR=0, d=(0, -2, 188), m=(0, -.88, .30), g=0),                  # 5 zamach końcowego: obie ręce nad głową, ostrze za plecami
 dict(L=(-15, 58, 8, 0), P=(16, -44, 14, 10), b=(0, 14, 62), t=(0, 34), skB=0, skR=0, d=(0, 76, 62), m=(0, .90, -.42), g=0),                   # 6 trafienie końcowego: głęboki wypad, ostrze tuż nad ziemią
]
B = [
 dict(L=(-14, 24, 8, 0), P=(16, -24, 8, 35), b=(0, 0, 87), t=(0, 5), skB=14, skR=18, d=(6, 34, 100), m=(-.05, .62, .78), g=0),                 # garda
 dict(L=(-14, 38, 8, 0), P=(18, -36, 10, 35), b=(0, 2, 83), t=(2, 8), skB=16, skR=24, d=(14, 38, 146), m=(-.05, .25, .97), g=0),               # miecz idzie w dół zza barku
 dict(L=(-14, 42, 8, 0), P=(16, -34, 14, 20), b=(-1, 10, 79), t=(-6, 18), skB=-10, skR=-30, d=(-20, 50, 84), m=(-.62, .55, -.42), g=0),        # po pierwszym trafieniu ostrze schodzi w lewo
 dict(L=(-16, -28, 14, -10), P=(14, 46, 8, 10), b=(2, 12, 81), t=(6, 8), skB=26, skR=48, d=(44, 36, 108), m=(.86, -.42, .10), g=0),            # koniec drugiego: miecz szeroko z prawej
 dict(L=(-14, 30, 10, 0), P=(15, -26, 12, 5), b=(0, 6, 86), t=(0, 6), skB=0, skR=0, d=(0, 34, 172), m=(0, .30, .95), g=0),                     # końcowe: ostrze przechodzi nad głową
 dict(L=(-15, 50, 8, 0), P=(16, -30, 10, 15), b=(0, 10, 76), t=(0, 16), skB=6, skR=6, d=(4, 46, 82), m=(0, .80, -.55), g=0),                   # wyjście z wypadu
]
# te same pozy widziane zza pleców i od przodu: tu ostrze chowałoby się za ciałem albo celowało prosto w kamerę, więc ma inny kierunek: (góra czy dół, arkusz, nr) → m
INACZEJ = {('gora', 0, 0): (.55, -.35, .75), ('gora', 1, 2): (-.95, .10, -.25), ('dol', 0, 2): (-.95, -.30, -.10)}
def obr(st): a = np.radians(st); return V(np.cos(a), -np.sin(a), 0), V(np.sin(a), np.cos(a), 0)   # (w prawo, do przodu) po obrocie w prawo
def zgiecie(a, c, l1, l2, dokad):   # staw między a i c przy długościach kości l1, l2, wygięty w stronę „dokad”
    w = c-a; d = np.linalg.norm(w)
    if d > (l1+l2)*.995: c = a+w/d*(l1+l2)*.995; w = c-a; d = np.linalg.norm(w)
    k = (l1*l1-l2*l2+d*d)/(2*d); h = np.sqrt(max(0, l1*l1-k*k)); u = w/d; n = jed(dokad-(dokad@u)*u); return a+u*k+n*h, c
def czesci(q):
    C = []; b = V(*q['b']); xB, yB = obr(q['skB']); xR, yR = obr(q['skR']); tx, ty = q['t']; os = jed(V(np.sin(np.radians(tx)), np.sin(np.radians(ty))*np.cos(np.radians(tx)), np.cos(np.radians(ty))*np.cos(np.radians(tx)))); r = b+os*47
    m = jed(V(*q['m'])); hd = V(*q['d'])
    for s, n in ((-1, 'L'), (1, 'P')):
        x, y, z, sk = q[n]; st = V(x, y, z); bi = b+xB*s*10; _, pal = obr(sk); ko, st = zgiecie(bi, st, 44, 43, pal+V(0, 0, .15)); C += [(bi, ko, 10.5, 7.5, 'udo'+n), (ko, st, 7.5, 5, 'udo'+n)]
        cz = st+pal*17; cz[2] = min(cz[2], 6); C += [(st-pal*4, cz, 5.5, 4.5, 'but')]
        ba = r+xR*s*20-os*2; dl = hd+m*(5 if s > 0 else -7); lo, dl = zgiecie(ba, dl, 31, 29, V(0, 0, -1)+xR*s*.75-yR*.15); C += [(ba, lo, 8, 5.5, 'reka'+n), (lo, dl, 5.5, 4.5, 'reka'+n), (dl-m*2, dl+m*2, 5.5, 5.5, 'dlon')]
    for s in (-1, 0, 1): C += [(b+xB*s*7, r+xR*s*12, 12, 13, 'tulow')]
    C += [(r-xR*16, r+xR*16, 9, 9, 'tulow')]; szy = r+os*5+V(0, 0, 3); gl = r+jed(os+V(0, 0, 1.2))*25+obr(q['g'])[1]*4; C += [(szy, gl, 6, 6, 'szyja'), (gl, gl+V(0, 0, 4), 11.5, 11, 'glowa')]
    kr = jed(np.cross(m, V(1, 0, 0) if abs(m[0]) < .8 else V(0, 0, 1))); jel = hd+m*13; C += [(hd-m*13, jel, 2.4, 2.4, 'rekojesc'), (hd-m*15, hd-m*14, 3.6, 3.6, 'jelec'), (jel-kr*11, jel+kr*11, 2.3, 2.3, 'jelec'), (jel, jel+m*92, 4.0, 1.8, 'ostrze')]
    return C, obr((q['skB']+q['skR'])/2)[1], obr(q['g'])[1], os
KOL = {'udoL': (112, 112, 122), 'udoP': (176, 176, 184), 'rekaL': (118, 118, 128), 'rekaP': (186, 186, 194), 'but': (96, 62, 38), 'dlon': (222, 178, 146), 'szyja': (200, 160, 130), 'glowa': (222, 178, 146), 'ostrze': (236, 240, 246), 'jelec': (150, 112, 60), 'rekojesc': (70, 46, 30)}
def rysuj(q, W, s):
    C, przod, twarz, os = czesci(q); a = np.array([c[0] for c in C]); bb = np.array([c[1] for c in C]); rr = np.array([[c[2], c[3]] for c in C]); pk = np.vstack([a, bb]); u0 = (pk@R0).min(), (pk@R0).max(); v0 = (pk@G).min(), (pk@G).max()
    xs, ys = np.meshgrid(np.arange(W), np.arange(W)); u = (xs-W/2)/s+sum(u0)/2; v = (W/2-ys)/s+sum(v0)/2; o = u.reshape(-1)[:, None]*R0+v.reshape(-1)[:, None]*G-D*400; ab = bb-a; ab2 = (ab*ab).sum(1)
    def pole(p):
        w = p[:, None]-a; t = np.clip((w*ab).sum(2)/ab2, 0, 1); d = np.linalg.norm(w-t[..., None]*ab, axis=2)-(rr[:, 0]+(rr[:, 1]-rr[:, 0])*t); return d.min(1), d.argmin(1)
    t = np.zeros(len(o)); z = np.ones(len(o), bool)
    for _ in range(80):
        i = np.where(z)[0]
        if not len(i): break
        d, _w = pole(o[i]+t[i, None]*D); t[i] += d; z[i[(d < .05) | (t[i] > 900)]] = False
    tr = t < 850; j = np.where(tr)[0]; p = o[j]+t[j, None]*D; kt = pole(p)[1]; n = np.stack([pole(p+np.eye(3)[k]*.3)[0]-pole(p-np.eye(3)[k]*.3)[0] for k in range(3)], 1); n /= np.linalg.norm(n, axis=1)[:, None]+1e-9
    kol = np.zeros((len(j), 3))
    for i, c in enumerate(C):
        m = kt == i
        if c[4] == 'tulow': kol[m] = np.where(((n[m]@przod) > .1)[:, None], (226, 206, 160), (70, 78, 96))
        elif c[4] == 'glowa': kol[m] = np.where(((n[m]@twarz) > .3)[:, None], KOL['glowa'], (40, 34, 30))
        else: kol[m] = KOL[c[4]]
    sw = jed(-.4*R0-.55*jed(D*[1, 1, 0])+V(0, 0, .75)); ob = np.full((W*W, 3), (0, 177, 64), float); zi = o-(o[:, 2]/D[2])[:, None]*D
    Z = V(1, 1, 0); cien = np.zeros(W*W, bool)
    for c in C:
        A0, B0 = c[0]*Z, c[1]*Z; w = B0-A0; tt = np.clip(((zi-A0)@w)/max(1e-6, w@w), 0, 1); cien |= np.linalg.norm(zi-A0-tt[:, None]*w, axis=1) < c[2]+(c[3]-c[2])*tt
    ob[cien] = (0, 140, 52); ob[j] = kol*(.45+.6*np.clip(n@sw, 0, 1))[:, None]
    T = np.where(tr, t, 1200).reshape(W, W); kon = np.zeros((W, W), bool)
    for ax in (0, 1): dt = np.abs(np.diff(T, axis=ax)) > 9; kon |= np.pad(dt, ((0, 1), (0, 0)) if ax == 0 else ((0, 0), (0, 1))) | np.pad(dt, ((1, 0), (0, 0)) if ax == 0 else ((0, 0), (1, 0)))
    ob = ob.reshape(W, W, 3); ob[kon] = (18, 18, 20); return Image.fromarray(ob.clip(0, 255).astype('uint8'))
def _jedna(q, fi, bok, s): kamera(fi); return rysuj(q, bok, s)
def plansza(pozy, fi, bok=640, s=2.33):
    from multiprocessing import Pool
    with Pool(4) as p: r = p.starmap(_jedna, [(q, fi, bok, s*bok/640) for q in pozy])
    W = Image.new('RGB', (3*bok, 2*bok)); [W.paste(k, (i % 3*bok, i//3*bok)) for i, k in enumerate(r)]; return W
if __name__ == '__main__':
    b = int(sys.argv[4]) if len(sys.argv) > 4 else 640
    fi = float(sys.argv[1]); kier = 'gora' if fi < 70 else 'dol' if fi > 125 else 'bok'
    for nr, (z, w) in enumerate(((A, sys.argv[2]), (B, sys.argv[3]))): plansza([{**q, 'm': INACZEJ.get((kier, nr, i), q['m'])} for i, q in enumerate(z)], float(sys.argv[1]), b, float(sys.argv[5]) if len(sys.argv) > 5 else 2.33).save(w)
