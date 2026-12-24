# v680 (Sal: „tu nie widać bohatera chociaż są szczeliny”, „tu jak masz wycięte przy murku”): zdejmuje z pasków zasłon ziemię, która została między obrysem
# wielokąta a czarnym konturem malunku, i wycina podane szczeliny. Zmienia tylko atlas wz-<id>-zaslony.webp (przezroczystość), dane zostają.
# python3 obrysy.py <katalog grafika/kurhan> <katalog wyjściowy> <id> [...]
import sys, json, re, os, numpy as np, cv2
from PIL import Image
WE, WY, TU = sys.argv[1], sys.argv[2], os.path.dirname(os.path.abspath(__file__)); RAZY, GL = 3, 11          # maska 3 px na px wzorca; do konturu najwyżej 11 px wzorca
CIENKIE = {'straznica': ['zas-1', 'zas-3', 'machina', 'kosz', 'tarcza', 'deska', 'szkielet', 'skladzik', 'skrzynka-p', 'skrzynki-l']}          # drobne belki i drzewce mają już dokładny obrys
SZPARY = {'straznica': {
  'zas-2': [[[1150,712],[1155,726],[1142,728]], [[1150,678],[1163,664],[1163,681],[1167,688],[1155,693]], [[1157,707],[1170,702],[1177,720],[1164,726]], [[1168,737],[1180,731],[1184,745],[1172,751]], [[1178,675],[1183,660],[1184,676],[1186,681],[1180,682]],
            [[1182,695],[1188,693],[1194,715],[1188,718]], [[1191,730],[1196,727],[1199,738],[1194,741]], [[1191,661],[1196,656],[1197,669]], [[1203,662],[1208,654],[1209,670],[1207,671]], [[1212,684],[1216,682],[1219,700],[1217,703]], [[1218,713],[1221,712],[1225,728],[1221,729]]],
  'mur-l': [[[758,772],[790,746],[814,746],[862,772],[866,790],[859,790],[858,778],[848,770],[838,768],[817,757],[805,754],[797,757],[786,764],[785,771],[773,775],[766,781],[765,800],[760,800]],
            [[860,789],[866,786],[882,796],[892,811],[905,808],[932,826],[955,822],[982,832],[976,835],[956,826],[938,831],[934,836],[927,832],[919,827],[917,819],[905,813],[895,818],[886,817],[880,809],[877,800],[866,793]]]}}
js = open(os.path.join(TU, '../../gra/rozdzialy/kurhan-wzorce.js'), encoding='utf8').read()
for id in sys.argv[3:]:
    d = json.load(open(f'{TU}/{id}.json')); w = next(json.loads(m[1]) for m in re.finditer(r'^  (\{"id":.*\}),$', js, re.M) if f'"id":"{id}"' in m[1][:40])
    sX, sY, sx, sy = *d['srodek'], *d['swiat']; swx = lambda p: sx+(p-sX)*d['skX']; swy = lambda p: sy+(p-sY)*d['skY']; kx, ky = d['kadr'][:2]; W, H = d['kadr'][2:]
    im = np.asarray(Image.open(f'{WE}/wz-{id}.webp').convert('RGB')).astype(np.float32); lu = cv2.resize(cv2.GaussianBlur(im.mean(2), (0, 0), .7), (int((W)*RAZY), int((H)*RAZY)), interpolation=cv2.INTER_CUBIC); lok = cv2.blur(lu, (75, 75)); ciemne = lu < np.minimum(lok*.52, 46)
    ax = np.asarray(Image.open(f'{WE}/wz-{id}-zaslony.webp').convert('RGBA')).copy(); al = ax[..., 3].astype(np.float32); ile = 0
    for z in d['zaslony']:
        if z['id'] in CIENKIE.get(id, []): continue
        us = np.zeros(lu.shape, np.uint8); M = np.zeros(lu.shape, np.uint8); lin = np.array(z['linia'], np.float32); szp = SZPARY.get(id, {}).get(z['id'])
        for q in z['pelne']: cv2.fillPoly(M, [np.int32([[(a-kx)*RAZY, (b-ky)*RAZY] for a, b in q])], 1)
        for q in z['pelne']:
            P = np.array([[(a-kx)*RAZY, (b-ky)*RAZY] for a, b in q], np.float32); pole = cv2.contourArea(P, True)
            for A, B in zip(P, np.roll(P, -1, 0)):
                L = float(np.hypot(*(B-A)));
                if L < 1: continue
                t = (B-A)/L; n = np.array([-t[1], t[0]])*(1 if pole > 0 else -1)
                for s in np.arange(0, L, .7):
                    c = A+t*s; px, py = c/RAZY+[kx, ky]; yl = np.interp(px, *lin[np.argsort(lin[:, 0])].T) if len(lin) > 1 else lin[0][1]
                    if abs(py-yl) < 7: continue                                       # dół stoi na ziemi, tam nic nie zdejmujemy
                    R = (c+n*np.arange(0, GL*RAZY)[:, None]).round().astype(int); ok = (R[:, 0] >= 0) & (R[:, 1] >= 0) & (R[:, 0] < lu.shape[1]) & (R[:, 1] < lu.shape[0]); R = R[ok]
                    if not len(R) or not M[R[min(3, len(R)-1), 1], R[min(3, len(R)-1), 0]]: continue
                    k = ciemne[R[:, 1], R[:, 0]]; g = int(k.argmax()) if k.any() else -1
                    if g > 1: us[R[:g, 1], R[:g, 0]] = 1
        us = cv2.morphologyEx(us, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        zost = cv2.morphologyEx(((M > 0) & (us == 0)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); us[(M > 0) & (zost == 0) & (cv2.dilate(us, np.ones((7, 7), np.uint8)) > 0)] = 1        # bez „grzebienia” przy krawędzi
        for q in szp or []: cv2.fillPoly(us, [np.int32([[(a-kx)*RAZY, (b-ky)*RAZY] for a, b in q])], 1)
        if not us.any(): continue
        miek = cv2.GaussianBlur(us.astype(np.float32), (0, 0), 1.0); g0, g1 = swy(lin[:, 1].min())-3, swy(lin[:, 1].max())+3; X = np.array([p for q in z['pelne'] for p in q]); bx0, bx1, by0, by1 = swx(X[:, 0].min())-2, swx(X[:, 0].max())+2, swy(X[:, 1].min())-3, swy(X[:, 1].max())+3
        for p in w['paski']:
            x, y, aw, ah, X0, Y0, Z = p[:7]
            if len(p) > 8 and p[8] or not (g0 <= Z <= g1 and X0 >= bx0-3 and X0+aw*w['kx'] <= bx1+3 and Y0 >= by0-3 and Y0+ah*w['ky'] <= by1+6): continue
            u = ((X0+(np.arange(aw)+.5)*w['kx']-sx)/d['skX']+sX-kx)*RAZY; v = ((Y0+(np.arange(ah)+.5)*w['ky']-sy)/d['skY']+sY-ky)*RAZY
            m = cv2.remap(miek, *[q.astype(np.float32) for q in np.meshgrid(u, v)], cv2.INTER_LINEAR); al[y:y+ah, x:x+aw] *= 1-np.clip(m*1.4-.2, 0, 1); ile += 1
    ax[..., 3] = al.round(); Image.fromarray(ax).save(f'{WY}/wz-{id}-zaslony.webp', quality=92, alpha_quality=100, method=6); print(id, 'pasków', ile)
