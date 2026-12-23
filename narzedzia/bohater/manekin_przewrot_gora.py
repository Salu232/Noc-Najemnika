# v652: szare manekiny z sześcioma pozami przewrotu W GÓRĘ, widziane zza pleców. Wzór póz dla Gemini (film tego przewrotu nie umie).
# python3 -I manekin_przewrot_gora.py <wynik.png>   osie: x w prawo, y w głąb ekranu, z w górę, wymiary w cm
import sys, numpy as np
from PIL import Image
P = np.radians(27); D = np.array([0, np.cos(P), -np.sin(P)]); G = np.array([0, np.sin(P), np.cos(P)])
# [stopaL, stopaP, kolanoL, kolanoP, biodra, barki, głowa, łokiećL/P (y,z), dłońL/P (y,z)] jako (y,z); 'przod' = kierunek brzucha w połowie tułowia (y,z)
POZY = [
 dict(sL=(-22,7), sP=(10,7), kL=(4,30), kP=(34,40), b=(-4,50), r=(34,84), g=(52,96), lk=(48,58), d=(66,34)),
 dict(sL=(-34,10), sP=(-22,8), kL=(-14,42), kP=(-2,40), b=(-2,78), r=(38,46), g=(47,24), lk=(56,30), d=(60,5)),
 dict(sL=(26,128), sP=(34,120), kL=(14,92), kP=(18,88), b=(48,72), r=(46,24), g=(28,13), lk=(66,16), d=(56,4)),
 dict(sL=(92,66), sP=(98,58), kL=(62,70), kP=(66,66), b=(84,26), r=(44,17), g=(24,28), lk=(52,20), d=(74,44)),
 dict(sL=(128,7), sP=(120,7), kL=(136,46), kP=(130,44), b=(98,22), r=(104,66), g=(118,84), lk=(126,48), d=(142,34)),
 dict(sL=(96,7), sP=(128,7), kL=(122,38), kP=(146,44), b=(110,54), r=(134,98), g=(146,116), lk=(140,70), d=(154,50)),
]
def kaps(p, a, b, ra, rb):
    ab = b-a; t = np.clip(((p-a)@ab)/(ab@ab), 0, 1); return np.linalg.norm(p-a-t[:, None]*ab, axis=1)-(ra+(rb-ra)*t)
def czesci(q):
    v = lambda k, x: np.array([x, *q[k]], float); C = []; b, r, g = v('b', 0), v('r', 0), v('g', 0); os = (r-b)/np.linalg.norm(r-b); szyja = r+os*4
    for s, n, k in ((-1, 'sL', 'kL'), (1, 'sP', 'kP')):
        st, ko, bi = v(n, s*13), v(k, s*(17 if q is not POZY[1] else 14)), v('b', s*10); gol = (ko-st)/np.linalg.norm(ko-st)
        # stopa prostopadła do goleni, palce po stronie przodu goleni (kolano wysunięte)
        udo = (bi-ko)/np.linalg.norm(bi-ko); pal = -(udo-(udo@gol)*gol); pal = pal/max(1e-6, np.linalg.norm(pal)); pieta = st-pal*4
        if st[2] < 12: pal = np.array([0, 1, 0.0]); pieta = st-pal*5+[0, 0, 1]
        C += [(bi, ko, 10.5, 7.5, 'udo'), (ko, st, 7.5, 5, 'golen'), (pieta, st+pal*17, 5.5, 4.5, 'but')]
        ba, lo, dl = v('r', s*21), v('lk', s*33), v('d', s*25); C += [(ba, lo, 7.5, 5.5, 'reka'), (lo, dl, 5.5, 4.5, 'reka'), (dl, dl+(dl-lo)/np.linalg.norm(dl-lo)*8, 5, 4.5, 'dlon')]
    for s in (-1, 1): C += [(v('b', s*7), v('r', s*13), 12, 13, 'tulow')]
    C += [(v('r', -17), v('r', 17), 9, 9, 'tulow'), (szyja, g, 6, 6, 'szyja'), (g-os*1, g+os*3, 11.5, 11, 'glowa')]
    return C
KOL = {'udo': (150, 150, 158), 'golen': (150, 150, 158), 'but': (96, 62, 38), 'reka': (172, 172, 178), 'dlon': (222, 178, 146), 'szyja': (200, 160, 130), 'glowa': (222, 178, 146)}
def rysuj(q, W=400, H=400, s=1.75):
    C = czesci(q); xs, ys = np.meshgrid(np.arange(W), np.arange(H)); u = (xs-W/2)/s; cy = np.mean([q[k][0] for k in ('b', 'r', 'sL')]); v = (H*0.80-ys)/s
    o = np.stack([u, np.zeros_like(u), np.zeros_like(u)], -1).reshape(-1, 3)+(v.reshape(-1)[:, None])*G+np.array([0, cy, 0])-D*300
    def pole(p):
        d = np.stack([kaps(p, *c[:4]) for c in C], 1); m = d.min(1); k = 3.0; return m-0*k, d.argmin(1)
    t = np.zeros(len(o)); zywe = np.ones(len(o), bool)
    for _ in range(70):
        i = np.where(zywe)[0]
        if not len(i): break
        m, _w = pole(o[i]+t[i, None]*D); t[i] += m; zywe[i[(m < 0.05) | (t[i] > 700)]] = False
    traf = t < 650; p = o+t[:, None]*D; _m, kto = pole(p); e = 0.3
    n = np.stack([pole(p+np.eye(3)[a]*e)[0]-pole(p-np.eye(3)[a]*e)[0] for a in range(3)], 1); n /= np.linalg.norm(n, axis=1)[:, None]+1e-9
    os = np.array([0, q['r'][0]-q['b'][0], q['r'][1]-q['b'][1]], float); os /= np.linalg.norm(os); przod = np.array([0, os[2], -os[1]])
    kol = np.zeros((len(o), 3))
    for i, c in enumerate(C):
        m = kto == i
        if c[4] == 'tulow': kol[m] = np.where(((n[m]@przod) > 0.12)[:, None], (226, 206, 160), (70, 78, 96))
        elif c[4] == 'glowa': kol[m] = np.where(((n[m]@przod) > 0.35)[:, None], KOL['glowa'], (40, 34, 30))
        else: kol[m] = KOL[c[4]]
    sw = np.array([-0.4, -0.55, 0.75]); sw /= np.linalg.norm(sw); j = 0.45+0.6*np.clip(n@sw, 0, 1); r = kol*j[:, None]
    # kontur: skok głębokości albo zmiana części
    T = np.where(traf, t, 900).reshape(H, W); K = np.where(traf, kto, -1).reshape(H, W); kon = np.zeros((H, W), bool)
    for a in (0, 1):
        dt = np.abs(np.diff(T, axis=a)) > 7; kon |= np.pad(dt, ((0, 1), (0, 0)) if a == 0 else ((0, 0), (0, 1))); kon |= np.pad(dt, ((1, 0), (0, 0)) if a == 0 else ((0, 0), (1, 0)))
    # cień na ziemi
    ziem = o+(-(o[:, 2])/D[2])[:, None]*D; cien = np.min([kaps(ziem*[1, 1, 0], c[0]*[1, 1, 0], c[1]*[1, 1, 0], c[2], c[3]) for c in C], 0) < 0
    tlo = np.where(cien[:, None], (0, 140, 52), (0, 177, 64)); w = np.where(traf[:, None], r, tlo).reshape(H, W, 3); w[kon] = (18, 18, 20); return Image.fromarray(np.clip(w, 0, 255).astype('uint8'))
if __name__ == '__main__':
    W = Image.new('RGB', (2400, 400))
    for i, q in enumerate(POZY): W.paste(rysuj(q), (i*400, 0))
    W.save(sys.argv[1])
