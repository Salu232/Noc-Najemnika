# v766 (Sal, 26 XII: „paczka 4 dobrze dałeś pod upadek?”): manekiny upadku od nowa. Jeden miecz: najpierw w prawej dłoni, potem leży na ziemi, na plecach nic.
# python3 manekin_upadek.py <bok|gora|dol> <wynik.png> [bok komórki] [skala]     z pozą „st” stawy są podane wprost, bo zwykły manekin umie tylko stać i klęczeć
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import manekin_ciecia as mc
V, jed = mc.V, mc.jed
_przed = mc.czesci
def czesci(q):
    if 'C' in q: return q['C'], V(0, 1, 0), V(0, 1, 0), V(0, 0, 1)   # klatka pośrednia: gotowe punkty z posrednie.py
    if not q.get('st'): return _przed(q)
    C = []; b, r = V(*q['b']), V(*q['r']); os = jed(r - b); xB, xR = jed(V(*q['xB'])), jed(V(*q['xR'])); m = jed(V(*q['m'])); hd = V(*q['d'])
    for s, n in ((-1, 'L'), (1, 'P')):
        st, cz, kol, dl, lok = (V(*w) for w in q[n]); bi = b + xB * s * 10; ko, st = mc.zgiecie(bi, st, 44, 43, kol); C += [(bi, ko, 10.5, 7.5, 'udo' + n), (ko, st, 7.5, 5, 'udo' + n)]
        cz = jed(cz); C += [(st - cz * 4, st + cz * 17, 5.5, 4.5, 'but')]
        ba = r + xR * s * 20 - os * 2; lo, dl = mc.zgiecie(ba, dl, 31, 29, lok); u = jed(dl - lo); C += [(ba, lo, 8, 5.5, 'reka' + n), (lo, dl, 5.5, 4.5, 'reka' + n), (dl, dl + u * 5, 5.2, 4.6, 'dlon')]
    for s in (-1, 0, 1): C += [(b + xB * s * 7, r + xR * s * 12, 12, 13, 'tulow')]
    C += [(r - xR * 16, r + xR * 16, 9, 9, 'tulow')]; k = jed(V(*q['gl'])); tw = jed(V(*q['tw'])); szy = r + os * 5; gl = r + k * 25 + tw * 4; C += [(szy, gl, 6, 6, 'szyja'), (gl, gl + k * 4, 11.5, 11, 'glowa')]
    kr = jed(mc.np.cross(m, V(0, 0, 1))); jel = hd + m * 13; C += [(hd - m * 13, jel, 2.4, 2.4, 'rekojesc'), (hd - m * 15, hd - m * 14, 3.6, 3.6, 'jelec'), (jel - kr * 11, jel + kr * 11, 2.3, 2.3, 'jelec'), (jel, jel + m * 92, 4.0, 1.8, 'ostrze')]
    return C, jed(V(*q['pr'])), tw, os
mc.czesci = czesci
ZIEMIA = dict(d=(42, 46, 3), m=(.80, .60, 0))   # miecz leży cały czas w tym samym miejscu, od pozy 3
# L, P: kostka, dokąd czubek buta, dokąd zgięte kolano, nadgarstek, dokąd zgięty łokieć; b biodra, r barki; xB, xR oś bioder i barków (w jego prawo); gl dokąd głowa, tw twarz, pr przód tułowia
POZY = [
    dict(L=((-16, 22, 8), (-.1, 1, 0), (0, 1, .1), (-10, 24, 86), (-1, -.2, -.4)), P=((17, -28, 8), (.4, 1, 0), (.2, 1, .1), (34, 12, 66), (.8, -.6, -.2)), b=(0, -8, 74), r=(2, 16, 114), xB=(1, 0, 0), xR=(.97, -.2, -.1), gl=(0, .75, .8), tw=(0, .8, -.6), pr=(0, .85, -.5), d=(35, 17, 63), m=(.22, .85, -.47)),   # nogi się uginają, miecz opada
    dict(L=((-17, 30, 8), (-.1, 1, 0), (0, 1, .3), (3, 42, 90), (-1, -.3, -.5)), P=((17, -36, 8), (.1, -.5, -.6), (.1, 1, -.4), (10, 40, 82), (1, -.3, -.5)), b=(0, -4, 50), r=(2, 18, 91), xB=(1, 0, 0), xR=(1, -.05, 0), gl=(0, .8, .7), tw=(0, .75, -.7), pr=(0, .85, -.5), d=(7, 46, 90), m=(.05, .42, -.88)),              # na jednym kolanie, opiera się na mieczu
    dict(L=((-17, -36, 7), (0, -1, -.1), (-.2, 1, -.5), (-24, 14, 42), (-1, -.5, 0)), P=((17, -36, 7), (0, -1, -.1), (.2, 1, -.5), (30, 22, 34), (1, -.5, 0)), b=(0, -18, 36), r=(1, 6, 77), xB=(1, 0, 0), xR=(1, 0, -.08), gl=(0, .9, .45), tw=(0, .5, -.9), pr=(0, .85, -.5), **ZIEMIA),                                      # na obu kolanach, ręce zwisły, miecz na ziemi
    dict(L=((-17, -62, 7), (0, -1, -.1), (-.2, 1, -.6), (-26, 42, 6), (-1, -.4, .3)), P=((17, -62, 7), (0, -1, -.1), (.2, 1, -.6), (28, 38, 6), (1, -.4, .3)), b=(0, -26, 44), r=(0, 20, 42), xB=(1, 0, 0), xR=(1, 0, -.05), gl=(0, .95, -.3), tw=(0, -.1, -1), pr=(0, 0, -1), **ZIEMIA),                                      # na czworakach, głowa zwisa
    dict(L=((-20, -86, 7), (-.2, -1, -.1), (-1, .6, .1), (-38, 4, 6), (-1, .2, .3)), P=((18, -92, 7), (.2, -1, -.1), (.6, .4, -.6), (32, 56, 6), (1, -.2, .4)), b=(0, -26, 28), r=(2, 20, 15), xB=(1, 0, .1), xR=(1, .12, .1), gl=(.15, 1, .02), tw=(.85, .1, -.35), pr=(0, -.1, -1), **ZIEMIA),                              # bark uderza o ziemię, biodra jeszcze w górze
    dict(L=((-36, -78, 7), (-.7, -.8, 0), (-1, .5, .1), (-44, -4, 5), (-1, .4, .2)), P=((16, -112, 7), (.4, -1, -.05), (.3, 0, .2), (33, 60, 5), (1, -.1, .1)), b=(0, -26, 14), r=(3, 21, 13), xB=(1, 0, .12), xR=(1, .15, .05), gl=(.2, 1, 0), tw=(.92, .05, -.15), pr=(0, 0, -1), **ZIEMIA),                              # leży bezwładnie na brzuchu
]
POZY = [{**q, 'st': 1} for q in POZY]
pozy = lambda k: [{**q, 'm': (.1, 1, 0)} if k == 'gora' and i > 1 else q for i, q in enumerate(POZY)]   # zza pleców ostrze bardziej do przodu, żeby pozy na arkuszu się nie stykały
KAM = {'bok': 105, 'gora': 30, 'dol': 150}
if __name__ == '__main__':
    k = sys.argv[1]; mc.plansza(pozy(k), KAM[k], int(sys.argv[3]) if len(sys.argv) > 3 else 640, float(sys.argv[4]) if len(sys.argv) > 4 else 2.33).save(sys.argv[2])
