# v794 (Sal: „w takie miejsca powinno się dać wchodzić, tylko żeby przy tym rogu nie ucinało postaci”): wiata przy chacie na Polanie.
# Dotąd dach, słupy, skrzynia i ściana były jednym paskiem zasłony, a cała wiata jedną bryłą. Teraz: stare paski (skrzynia, ściana) leżą na głębi ściany, a dach ze słupami jest osobnym paskiem z przodu.
# python3 chata-wiata.py   (raz; drugi raz nic nie robi)
import json, os, re
import numpy as np
from PIL import Image, ImageDraw
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); J = 'gra/rozdzialy/polana-wzorce.js'; Zp = 'grafika/polana/wz-chata-zaslony.webp'
s = open(J, encoding='utf8', newline='').read(); i = s.index('{"id":"chata"'); d, n = json.JSONDecoder().raw_decode(s[i:])
if d.get('wiata'): raise SystemExit('wiata już jest')
kx, ky = d['kx'], d['ky']; Z = Image.open(Zp).convert('RGBA'); X0, Y0 = 970, 1050; a, b = int((X0 - d['x']) / kx), int((Y0 - d['y']) / ky)
# przód: dach, dwa słupy i zastrzały, w pikselach obrazu od (a, b), razy 2
PRZOD = [[(36, 246), (170, 128), (268, 38), (400, 78), (634, 166), (634, 194), (606, 218), (440, 380), (404, 402), (366, 392), (240, 344), (120, 296), (60, 268)],
         [(72, 250), (128, 262), (128, 584), (72, 584)], [(118, 296), (164, 290), (170, 304), (120, 348)], [(382, 380), (442, 372), (442, 660), (450, 734), (386, 734)], [(336, 380), (392, 392), (392, 446), (372, 430)]]
def scianaY(x): return 1177.8 + (x - 1029.4) * (1251.8 - 1177.8) / (1200.6 - 1029.4)
M = Image.new('L', (800 * 2, 800 * 2), 0); D = ImageDraw.Draw(M); [D.polygon([(x * 2, y * 2) for x, y in p], fill=255) for p in PRZOD]; M = np.asarray(M.resize((400, 400), Image.LANCZOS)).astype(float) / 255
H0 = Z.height; A = Image.new('RGBA', (Z.width, H0 + 360)); A.paste(Z, (0, 0)); Z = A; nowe = []; X = 2; YP = H0 + 2; hm = 0
for q in d['paski']:
    if len(q) == 7 and 980 < q[4] < 1156 and q[6] < 1300:
        u, v = round((q[4] - d['x']) / kx) - a, round((q[5] - d['y']) / ky) - b; im = np.asarray(Z.crop((q[0], q[1], q[0] + q[2], q[1] + q[3]))).copy(); m = np.zeros(im.shape[:2]); x0, y0 = max(0, u), max(0, v); k = M[y0:v + q[3], x0:u + q[2]]; m[y0 - v:y0 - v + k.shape[0], x0 - u:x0 - u + k.shape[1]] = k
        im[..., 3] = (im[..., 3] * m).astype('uint8'); gl = q[6]; q[6] = round(max(1160, scianaY(q[4]) - 6), 1)
        if im[..., 3].max() < 20: continue
        ys = np.where(im[..., 3].max(1) > 0)[0]; t, e = ys[0], ys[-1] + 1; Z.paste(Image.fromarray(im[t:e]), (X, YP)); gl = 1236 if q[4] < 1015 else 1281 if 1070 < q[4] < 1110 else gl
        nowe.append([X, YP, q[2], int(e - t), q[4], round(q[5] + t * ky, 1), gl]); X += q[2] + 2; hm = max(hm, int(e - t))
    elif len(q) > 7 and 1180 < q[4] < 1183: q[6] = 1240   # róg ściany: bohater stojący tuż przed nią nie traci boku
Z = Z.crop((0, 0, Z.width, YP + hm + 2)); d['paski'] += nowe; d['wiata'] = 1
# bryły: słupy, skrzynia, kije pod ścianą i domknięcie płotu z lewej; reszta wolna
d['wielokaty'][0:1] = [[[992.6, 1198.5], [1029.4, 1177.8], [1063, 1194], [1063, 1217], [1038, 1229.5], [1013, 1218], [1008, 1238], [998, 1238]], [[1092, 1277], [1104, 1277], [1104, 1284], [1092, 1284]], [[1126, 1258], [1138, 1263], [1160, 1255], [1190, 1250], [1150, 1229]]]
s = s[:i] + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + s[i + n:]; open(J, 'w', encoding='utf8', newline='').write(s); Z.save(Zp, quality=92, method=6, exact=True); print(len(nowe), 'pasków z przodu', X)
