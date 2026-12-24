# v693 (Sal + Grok: „ostre ucięcie grafiki przy płocie”): dół malunku Kopca kończył się prostą linią na kamieniach i płocie. Ziemia schodzi teraz poszarpanym skrajem w trawę gry,
# a uciętą podstawę kamieni zasłaniają kępy trawy (wz-kopiec-darn, rysowane jak aktor, przed płotem).
# python3 kopiec-skraj.py <wz-kopiec.webp sprzed v693> <katalog wyjściowy>   (uruchamiać z katalogu repo)
import sys, re, json, numpy as np, cv2
from PIL import Image, ImageEnhance
r = np.random.default_rng(693); a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy(); H, W = a.shape[:2]; WY = sys.argv[2]
st = lambda p, q, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - p) / (q - p), 0, 1))
def szum(sx, sy, h=170): return cv2.resize(r.random((h // sy + 3, W // sx + 3)).astype(np.float32), (W, h), interpolation=cv2.INTER_CUBIC) - .5
y = np.arange(H - 170, H)[:, None] - (H - 170); g = szum(120, 60) * 70 + szum(34, 24) * 44 + szum(6, 18) * 30
x = np.arange(W)[None, :]; kam = st(1000, 1060, x) * (1 - st(2150, 2300, x))      # pod dużą skałą na wschód tylko lekko, żeby nie zjadało skały
a[H - 170:, :, 3] = (a[H - 170:, :, 3] * (1 - st(78, 140, y + g * (1 - .55 * kam)) * (1 - .35 * kam))).round().astype(np.uint8)
Image.fromarray(a).save(WY + '/wz-kopiec.webp', quality=92, alpha_quality=100, method=6)
# kępy: świat x 5490–6530, y 2060–2190, 1,5 px na jednostkę
R = json.loads('{' + re.search(r'"trawa_a".*?"trawa_g":\{.*?\}', open('gra/rekwizyty.js', encoding='utf-8').read(), re.S).group(0) + '}'); at = Image.open('grafika/rekwizyty.webp').convert('RGBA')
K = 1.5; X0, X1, Y0, Y1 = 5490, 6530, 2060, 2190; o = Image.new('RGBA', (int((X1 - X0) * K), int((Y1 - Y0) * K)), (0, 0, 0, 0)); lista = []
kepa = lambda x: .5 + .5 * np.sin(x / 31 + 1.3) * np.sin(x / 73 + .4)
for wx in np.arange(5545, 6500, 9):                                                   # przy samych kamieniach gęsto, pod płotem rzadko, dalej w trawę pojedynczo
    gest = .72 if 5560 < wx < 5885 else .6 if 6075 < wx < 6460 else .25
    if r.random() < gest * (.45 + .55 * kepa(wx)): lista.append((2126 + r.uniform(-3, 10), wx + r.uniform(-7, 7), r.uniform(.26, .5) + .1 * kepa(wx)))
    if r.random() < .42 * kepa(wx) ** 1.5: lista.append((2140 + r.uniform(0, 34), wx + r.uniform(-12, 12), r.uniform(.24, .42)))
for by, bx, sk in sorted(lista):
    q = R['trawa_' + r.choice(list('aabbccdfg'))]; c = at.crop((q['x'], q['y'], q['x'] + q['w'], q['y'] + q['h'])); n = (max(6, int(q['w'] * sk * K)), max(5, int(q['h'] * sk * K * r.uniform(.8, 1.05))))
    c = c.resize(n, Image.LANCZOS); c = c.transpose(Image.FLIP_LEFT_RIGHT) if r.random() < .5 else c
    m = np.asarray(c).astype(np.float32); m[..., :3] = (m[..., :3] * 1.3 + 22) * np.float32([1.0, 1.0, .78]) * r.uniform(.82, 1.12); m[..., 3] *= .96; h = np.linspace(0, 1, n[1])[:, None]; m[..., :3] *= (1.12 - .42 * h)[..., None]
    o.alpha_composite(Image.fromarray(m.clip(0, 255).astype(np.uint8)), (max(0, int((bx - X0) * K - n[0] / 2)), max(0, int((by - Y0) * K - n[1]))))
o.save(WY + '/wz-kopiec-darn.webp', quality=92, alpha_quality=100, method=6); print(o.size, len(lista))
