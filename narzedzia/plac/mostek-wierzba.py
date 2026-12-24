# v689 (Sal: bohater stoi „na” wierzbie przy mostku): wierzba była w zasłonach i drugi raz w tle, więc gdy zasłona bladła przy bohaterze, spod niej wychodziło to samo drzewo.
# Usuwa wierzbę z tła: w głębi zostaje trawa gry (przezroczystość), przy brzegu rozmyta ziemia i mgła z otoczenia. Korzenie zostają.
# python3 mostek-wierzba.py <wejściowy wz-mostek.webp> <wz-mostek-zaslony.webp> <wyjście>
import sys, json, re, os, numpy as np, cv2
from PIL import Image
WE, ZA, WY = sys.argv[1:4]; TU = os.path.dirname(os.path.abspath(__file__))
js = open(os.path.join(TU, '../../gra/rozdzialy/kurhan-wzorce.js'), encoding='utf8').read()
w = next(json.loads(m[1]) for m in re.finditer(r'^  (\{"id":.*\}),$', js, re.M) if '"id":"mostek"' in m[1][:40])
tlo = np.asarray(Image.open(WE).convert('RGBA')).copy(); H, W = tlo.shape[:2]; at = np.asarray(Image.open(ZA).convert('RGBA'))[..., 3].astype(np.float32) / 255
al = np.zeros((H, W), np.float32); na = np.zeros((H, W), np.float32)   # na: nagrobek obok, ten sam błąd
for p in w['paski']:
    x, y, aw, ah, X, Y, Z = p[:7]
    drz, gr = Z == 3851.7 and X <= 3430, 3460 < X < 3535 and 3560 < Z < 3605
    if not (drz or gr): continue
    a, c = int(round((X - w['x']) / w['kx'])), int(round((Y - w['y']) / w['ky'])); e = min(H, c + ah, int((Z - w['y']) / w['ky']) - 14); b = min(W, a + aw)
    if e > c: C = al if drz else na; C[c:e, a:b] = np.maximum(C[c:e, a:b], at[y:y + e - c, x:x + b - a])
t = (al > .12).astype(np.uint8); t = cv2.morphologyEx(t, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)); t = cv2.dilate(t, np.ones((9, 9), np.uint8))
cv2.fillPoly(t, [np.int32([[28, 420], [60, 385], [150, 365], [250, 375], [315, 410], [398, 455], [408, 530], [470, 555], [506, 610], [505, 700], [470, 760], [455, 760], [420, 910], [340, 935], [60, 900], [40, 700]])], 1)   # postrzępiony brzeg korony, którego paski nie obejmują
dolna = int((3851.7 - w['y']) / w['ky']) - 14; t[dolna:] = 0
na = cv2.dilate(cv2.morphologyEx((na > .3).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)), np.ones((17, 17), np.uint8)); na[532:, :642] = 0; t |= na   # latarnia zostaje
m = cv2.GaussianBlur(t.astype(np.float32), (0, 0), 3)
B = tlo[..., :3].astype(np.float32); mw, mh = W // 4, H // 4; mal = lambda q: cv2.resize(q, (mw, mh), interpolation=cv2.INTER_AREA)
ms = (mal(cv2.dilate(t, np.ones((13, 13), np.uint8)).astype(np.float32)) > .01).astype(np.uint8); a4 = mal(tlo[..., 3].astype(np.float32)); mk = ((ms > 0) | (a4 < 90)).astype(np.uint8)
k4 = cv2.inpaint(mal(B).round().clip(0, 255).astype(np.uint8), mk, 9, cv2.INPAINT_TELEA)
r = np.random.default_rng(689); ziarno = cv2.GaussianBlur(r.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.6) * 14 + cv2.GaussianBlur(r.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 6) * 40
N = cv2.resize(cv2.GaussianBlur(k4, (0, 0), 3).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * (1 + ziarno[..., None] / 90)
st = lambda p, q, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - p) / (q - p), 0, 1))
x, y = np.meshgrid(w['x'] + np.arange(W) * w['kx'], w['y'] + np.arange(H) * w['ky'])
fala = cv2.GaussianBlur(r.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 14) * 700; ziemia = st(3300, 3385, x + fala) * st(3560, 3640, y + (x - 3300) * -.2 + fala) + st(3735, 3800, y + fala) + cv2.GaussianBlur(cv2.dilate(na, np.ones((25, 25), np.uint8)).astype(np.float32), (0, 0), 3)      # gdzie zostaje malowany brzeg; reszta: trawa gry
M = m[..., None]; tlo[..., :3] = (B * (1 - M) + N * M).clip(0, 255).round(); tlo[..., 3] = (tlo[..., 3] * (1 - m * (1 - ziemia.clip(0, 1)))).clip(0, 255).round()
Image.fromarray(tlo).save(WY, quality=90, alpha_quality=95, method=6); print(W, H, f'{t.mean() * 100:.1f}%')
