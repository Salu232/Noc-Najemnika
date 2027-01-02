# v841 (Sal, zrzuty z 30 XII: chodzi po murze baszty, wchodzi w płot z gałęzi, w koła wózka): kształty kolizji poprawione na gotowych wzorcach.
# python3 kolizje-v841.py <kurhan-wzorce.js>   (raz, po dotnij.py)
import sys, json
F = sys.argv[1]; L = open(F).read().split('\n')
def wez(n): k = next(i for i, l in enumerate(L) if '{"id":"%s"' % n in l); return k, json.loads(L[k].strip().rstrip(','))
def daj(k, w): z = L[k]; L[k] = z[:len(z) - len(z.lstrip())] + json.dumps(w, separators=(',', ':'), ensure_ascii=False) + (',' if z.rstrip().endswith(',') else '')
def sw(w, x, y): return [round(w['x'] + x * w['kx'], 1), round(w['y'] + y * w['ky'], 1)]
# Strażnica: w baszcie chodzi się po namalowanej podłodze, a nie po murze bastionu
k, w = wez('straznica'); px = lambda s: [((s[i] - w['x']) / w['kx'], (s[i + 1] - w['y']) / w['ky']) for i in (0, 2)]
P = lambda x, y: sw(w, x / 2 + 300, y / 2 + 180)
stare = len(w['sciany']); w['sciany'] = [s for s in w['sciany'] if not all(495 < a < 836 and 455 < b < 546 for a, b in px(s))]
w['wielokaty'] = [q for q in w['wielokaty'] if not (len(q) > 24 and all(480 < (a - w['x']) / w['kx'] < 852 and (b - w['y']) / w['ky'] < 545 for a, b in q))]
for linia in ([(440, 668), (445, 480), (520, 455), (700, 430), (835, 440), (885, 495), (1010, 520), (1062, 560), (1062, 672)], [(440, 668), (600, 645), (700, 668), (780, 718), (830, 712), (905, 680), (905, 850)]):
    for a, b in zip(linia, linia[1:]): w['sciany'].append([*P(*a), *P(*b), 2])
w['wnetrza'][0]['w'] = [P(*q) for q in [(450, 660), (450, 485), (520, 460), (700, 436), (835, 446), (885, 500), (1010, 525), (1060, 565), (1090, 790), (1000, 900), (900, 870), (640, 800)]]
P2 = lambda x, y: sw(w, 1300 + x / 2, 330 + (y - 858) / 2); w['wielokaty'].append([P2(330, 1290), P2(400, 1235), P2(570, 1225), P2(575, 1258), P2(400, 1306)])   # nogi i tarcza szkieletu
daj(k, w); print('straznica', stare, len(w['sciany']))
k, w = wez('kopalnia'); w['kola'] += [[*sw(w, 640, 717), 9], [*sw(w, 706, 693), 9]]; daj(k, w)   # koła wózka
k, w = wez('kopiec'); P = lambda x, y: sw(w, 880 + x / 2.6, 1000 + y / 2.6); w['wielokaty'].append([P(440, 540), P(600, 540), P(600, 640), P(440, 690)]); daj(k, w)   # klin między płotem a głazami
open(F, 'w').write('\n'.join(L))
