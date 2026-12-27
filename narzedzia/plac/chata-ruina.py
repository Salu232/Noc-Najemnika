# v782 (obrazy Sala z Gemini, 27.12): Samotna Chata na Kurhanie rozwalona z zewnątrz i w środku, w tym samym kadrze co 1_/2_*_teraz.png z chata-wzor.py.
# python3 chata-ruina.py <zewnatrz.jpeg> <srodek.jpeg> <katalog wyniku> [podglad.jpg]     czyta wz-chata z tagu sprzed zmiany (argument STARE=katalog)
import sys, json, os, numpy as np, cv2
from PIL import Image, ImageDraw
ZE, SR, WY = sys.argv[1:4]; ST = os.environ.get('STARE', 'grafika/kurhan'); JS = os.environ.get('STAREJS', 'gra/rozdzialy/kurhan-wzorce.js')
K = (344, 0, 1766, 800)
s = open(JS, encoding='utf8').read(); i0 = s.index('{"id":"chata"'); w, dl = json.JSONDecoder().raw_decode(s[i0:])
baza = Image.open(ST + '/wz-chata.webp').convert('RGBA'); zas = Image.open(ST + '/wz-chata-zaslony.webp').convert('RGBA'); W, H = baza.size
def klucz(p):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.maximum(r, b); t = g - m
    al = np.clip(1 - (t - 14) / 62, 0, 1); al = np.where(al > 0.94, 1, al); a[..., 1] = np.minimum(g, m * 1.02 + 2)
    n, et, stat, _ = cv2.connectedComponentsWithStats((al > 0.3).astype(np.uint8), connectivity=8)          # drobne plamki poza chatą
    for i in range(1, n):
        if stat[i, 4] < 60: al[et == i] = 0
    q = cv2.resize(np.dstack([a * al[..., None], al * 255]), (K[2] - K[0], K[3] - K[1]), interpolation=cv2.INTER_AREA); A = q[..., 3:] / 255
    q[..., :3] = np.where(A > 0.01, q[..., :3] / np.maximum(A, 0.01), 0); o = np.zeros((H, W, 4), np.float32); o[K[1]:K[3], K[0]:K[2]] = q.clip(0, 255); return o
ze, sr = klucz(ZE), klucz(SR); sr[..., :3] *= 0.92
def pol(P, roz=0):
    m = Image.new('L', (W * 2, H * 2), 0); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in P], fill=255); m = np.asarray(m.resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    return cv2.GaussianBlur(m, (0, 0), roz) if roz else m
# dawna chata: suma jej pasków i wycięte wnętrze
st = np.zeros((H, W), np.uint8)
for p in w['paski'][:33]:
    x, y = round((p[4] - w['x']) / w['kx']), round((p[5] - w['y']) / w['ky']); t = np.asarray(zas.crop((p[0], p[1], p[0] + p[2], p[1] + p[3])))[..., 3]; h = min(t.shape[0], H - y); d = min(t.shape[1], W - x); st[y:y + h, x:x + d] = np.maximum(st[y:y + h, x:x + d], t[:h, :d])
P = [(1305,145),(1370,28),(1392,28),(1392,10),(1442,12),(1442,48),(1622,106),(1694,185),(1674,198),(1674,274),(1632,302),(1592,328),(1545,356),(1500,334),(1365,272),(1322,247),(1320,165)]
st = np.maximum(st, (pol([((x * 1.062 - 1062) * 2, y * 2.124) for x, y in P]) * 255).astype(np.uint8)); st = cv2.dilate(st, np.ones((7, 7), np.uint8))
B = np.asarray(baza).astype(np.float32); B0 = B.copy()
def f(z): return cv2.GaussianBlur(z.astype(np.float32) / 255, (0, 0), 1.6)
B[..., 3] *= 1 - f(st)
# stopień z runą zostaje ze starego obrazu
RU = [(858,692),(905,632),(944,618),(1062,672),(1062,700),(985,762),(960,762)]
def na(d, g, m=None):
    A = g[..., 3:] / 255 * (1 if m is None else m[..., None]); a0 = d[..., 3:] / 255; o = A + a0 * (1 - A); d[..., :3] = np.where(o > 0.004, (g[..., :3] * A + d[..., :3] * a0 * (1 - A)) / np.maximum(o, 0.004), 0); d[..., 3:] = o * 255
na(B, sr); na(B, B0, pol(RU, 1.2))
# dziury w podwórku po dawnej chacie (łopata, drzwi): tylko poniżej krawędzi fundamentu
LF = np.interp(np.arange(W), [(p[4] - w['x']) / w['kx'] for p in w['paski'][:26]], [(p[6] - w['y']) / w['ky'] for p in w['paski'][:26]]); yg = np.mgrid[0:H, 0:W][0]
dz = ((st > 0) & (B[..., 3] < 250) & (yg > LF[None] - 14) & (B0[..., 3] > 250)); dz[:, 1400:] = False
mz = cv2.dilate(dz.astype(np.uint8), np.ones((5, 5), np.uint8)); wy = cv2.inpaint(B[..., :3].clip(0, 255).astype(np.uint8), mz, 6, cv2.INPAINT_TELEA); B[dz, :3] = wy[dz]; B[dz, 3] = B0[dz, 3]; print('dziury', int(dz.sum()))
# zasłony: 26 kolumn frontu i dachu (gasną w środku) oraz resztki przednich ścian (nie gasną, zasłaniają bohatera od przodu)
ze[..., 3] *= 1 - pol(RU, 1.2)
X0 = round((1792.9 - w['x']) / w['kx']) - 32; stare = w['paski'][:26]; kol = [(round((p[4] - w['x']) / w['kx']), p[6]) for p in stare]
SZ = 32; szer = 33
def zlinii(x):
    X = [k[0] for k in kol]; z = float(np.interp(x, X, [k[1] for k in kol])); wx = w['x'] + x * w['kx']; return max(z, 4838) if 1808 < wx < 1882 else z
resz = sr.copy(); f0 = pol([(344,520),(344,250),(480,250),(690,330),(760,470),(950,625),(950,800),(344,800)]); f1 = pol([(1310,690),(1395,505),(1440,570),(1440,640),(1330,700)])
# w środku zostają tylko kawałki stojące na przedniej krawędzi: lewa ściana frontu i róg po prawej
FL = [(672,430),(690,360),(735,440),(760,455),(805,470),(850,500),(905,555),(945,610),(945,650),(900,640),(690,535),(672,520)]
FP = [(1300,640),(1330,590),(1375,545),(1400,505),(1412,505),(1412,600),(1330,655)]
resz[..., 3] *= np.maximum(pol(FL, .8), pol(FP, .8))
wyn = []; atlas = []
for zr, gr in ((ze, 0), (resz, None)):
    x = X0
    while x < 1500:
        k = zr[:, x:x + szer]; ys = np.where((k[..., 3] > 8).any(1))[0]
        if len(ys): atlas.append((k[ys[0]:ys[-1] + 1], x, int(ys[0]), gr))
        x += SZ
xx, yy, wr = 2, zas.height + 2, 0; poz = []
for k, x, y, gr in atlas:
    if xx + k.shape[1] + 2 > zas.width: xx = 2; yy += wr + 2; wr = 0
    poz.append((xx, yy)); xx += k.shape[1] + 2; wr = max(wr, k.shape[0])
Z = np.zeros((yy + wr + 2, zas.width, 4), np.float32); Z[:zas.height] = np.asarray(zas); 
for p in w['paski'][:33]: Z[p[1]:p[1] + p[3], p[0]:p[0] + p[2]] = 0
for (k, x, y, gr), (ax, ay) in zip(atlas, poz):
    Z[ay:ay + k.shape[0], ax:ax + k.shape[1]] = k; r = [ax, ay, k.shape[1], k.shape[0], round(w['x'] + x * w['kx'], 1), round(w['y'] + y * w['ky'], 1), round(zlinii(x + 16) - (0.3 if gr is None else 0), 1)]; wyn.append(r + ([0] if gr == 0 else []))
w['paski'] = wyn + w['paski'][33:]
w['wnetrza'][0]['alfa'] = 0.06   # środek jest otwarty, więc zasłona gaśnie prawie całkiem
# przeszkody w środku: palenisko z kominem, przewrócony stół, garnki (skala świata)
w['kola'] = [k for k in w['kola'] if k != [1941.5, 4746.0, 22] and k[2] != 5] + [[1951, 4738, 21], [1980, 4731, 20], [2156, 4768, 14], [2184, 4781, 14], [2234, 4800, 12]] + [k for k in w['kola'] if k[2] == 5]
os.makedirs(WY, exist_ok=True)
Image.fromarray(B.clip(0, 255).astype(np.uint8)).save(WY + '/wz-chata.webp', quality=90, method=5); Image.fromarray(Z.clip(0, 255).astype(np.uint8)).save(WY + '/wz-chata-zaslony.webp', quality=90, method=5)
open(WY + '/kurhan-wzorce.js', 'w', encoding='utf8').write(s[:i0] + json.dumps(w, ensure_ascii=False, separators=(',', ':')) + s[i0 + dl:]); print(len(wyn), Z.shape)
if len(sys.argv) > 4:
    o = np.zeros((800, 2844, 4), np.float32); o[..., :3] = (70, 78, 66); o[..., 3] = 255
    c = B[:800, 344:1766].copy(); na(o[:, :1422], c); d = c.copy(); na(d, ze[:800, 344:1766]); na(o[:, 1422:], d); Image.fromarray(o[..., :3].clip(0, 255).astype(np.uint8)).resize((1700, 478)).save(sys.argv[4], quality=88)
