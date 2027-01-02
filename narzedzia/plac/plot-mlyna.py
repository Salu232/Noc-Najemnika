# v841 (Sal, zrzuty 30 XII: koniec płotu przy młynie znika w powietrzu): płot wycięty po deskach, bez mgły między nimi, kończy się na słupku, barwa jak wóz obok.
# python3 plot-mlyna.py <kurhan-wzorce.js> <wz-mlyn-zaslony.webp> <wyjście.webp>   (raz, po dotnij.py)
import sys, json, numpy as np, cv2
from PIL import Image
F, WE, WY = sys.argv[1:4]; L = open(F).read().split('\n'); k = next(i for i, l in enumerate(L) if '{"id":"mlyn"' in l); w = json.loads(L[k].strip().rstrip(','))
z = np.asarray(Image.open(WE).convert('RGBA')).copy(); S = 6; X, Y = 322, 470   # obrys rysowany w powiększeniu ×6 od piksela (322, 470)
P = [[(115, 465), (128, 457), (188, 457), (198, 468), (210, 815), (135, 815)], [(405, 313), (440, 305), (482, 313), (497, 725), (410, 725)], [(705, 172), (745, 162), (786, 172), (803, 570), (712, 570)], [(955, 65), (995, 55), (1035, 65), (1052, 410), (965, 410)],
     [(200, 620), (405, 532), (440, 545), (440, 592), (205, 692)], [(488, 512), (740, 437), (740, 492), (488, 588)], [(793, 382), (968, 314), (968, 354), (793, 436)]]
m = np.zeros((160 * S, 240 * S), np.uint8)
for p in P: cv2.fillPoly(m, [np.int32(p)], 255)
m = cv2.resize(m, (240, 160), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; nowe = []
for q in w['paski']:
    ax, ay, aw, ah, x, y = q[:6]; px, py = round((x - w['x']) / w['kx']), round((y - w['y']) / w['ky'])
    if not (px >= X and px + aw <= 548 and py >= Y and py + ah <= 612 and py < 550): nowe.append(q); continue
    mm = np.zeros((ah, aw), np.float32); h = min(ah, 160 - (py - Y)); mm[:h] = m[py - Y:py - Y + h, px - X:px - X + aw]; c = z[ay:ay + ah, ax:ax + aw]
    if mm.max() < .05: c[..., 3] = 0; continue
    c[..., 3] = (c[..., 3] * mm).round(); g = c[..., :3].astype(np.float32); c[..., :3] = (((g - 90) * 1.12 + 90) * [.93, .88, .80]).clip(0, 255).round(); nowe.append(q)
print('paski', len(w['paski']), len(nowe)); w['paski'] = nowe; s = w['sciany'][17]; s[2], s[3] = round(w['x'] + 494 * w['kx'], 1), round(w['y'] + 541 * w['ky'], 1)
l = L[k]; L[k] = l[:len(l) - len(l.lstrip())] + json.dumps(w, separators=(',', ':'), ensure_ascii=False) + (',' if l.rstrip().endswith(',') else ''); open(F, 'w').write('\n'.join(L)); Image.fromarray(z).save(WY, quality=92, alpha_quality=100, method=6)
