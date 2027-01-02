# v629: film z Google Flow (zielone tło) → arkusz klatek do gry.
# python3 flow-na-arkusz.py <plan.json> <wynik.webp> <wynik.json>
# plan: { "skala": 0.7, "stopy": [x, y] w pikselach filmu, "filmy": { nazwa: katalog z klatkami %03d.png }, "klatki": [["nazwa", nr], …], "biel": [nazwy filmów z ciemną postacią] }
# v633: "skalaFilmu": { nazwa: skala }, "kotwica": [nazwy filmów, w których stopy to środek ciała i jego najniższy punkt bez miecza (przewroty)]
# "latki": { "film:nr": [[klatka wzorcowa, [[x, y], …]], …] }: wielokąt przepisany z innej klatki tego filmu (smuga na nogach, które stoją w miejscu); "iskry": [filmy, z których znikają żółte iskry]
# "ton": { film: [r, g, b] }: mnożniki koloru, żeby film miał ten sam odcień co reszta arkuszy
# Wycina zieleń (miękko, z odbarwieniem brzegów), białe smugi przy ostrzu, iskry i śmieci. wynik.json: { "nazwa:nr": [x, y, w, h, ax, ay] }
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from multiprocessing import Pool
from scipy import ndimage
def wytnij(p, smugi=True, min_pole=300, biel=False, latki=(), iskry=False):
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32)
    for z, pole in latki:
        M = Image.new('L', a.shape[1::-1], 0); ImageDraw.Draw(M).polygon([tuple(q) for q in pole], fill=255); M = np.asarray(M.filter(ImageFilter.GaussianBlur(2)))[..., None] / 255
        a = a * (1 - M) + np.asarray(Image.open(f'{p[:-7]}{z:03d}.png').convert('RGB')) * M
    a = a.astype(np.float32); bg = np.median(np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3)]), 0)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.maximum(r, b); k = (g - m) / max(1, bg[1] - max(bg[0], bg[2]))
    al = np.clip(1 - (k - 0.06) / 0.80, 0, 1); al[al < 0.06] = 0
    A = np.maximum(al, 0.05)[..., None]; c = np.clip((a - bg * (1 - A)) / A, 0, 255); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]) * 1.02)
    if smugi:
        j = c.max(-1); sm = (al > 0) & (al < 0.90) & (j > 125); l, n = ndimage.label(ndimage.binary_dilation(sm, iterations=1))
        if n:
            pole = ndimage.sum(sm, l, range(1, n + 1)); zle = np.isin(l, [i + 1 for i in range(n) if pole[i] > 90]) & (al < 0.93) & (j > 95)
            al[zle] = 0
        cy = (al > 0) & (al < 0.997) & (j > 120) & (c[..., 2] - c[..., 0] > 9); l, n = ndimage.label(ndimage.binary_dilation(cy, iterations=1))   # resztki smugi: jasne i chłodne
        if n: pole = ndimage.sum(cy, l, range(1, n + 1)); al[np.isin(l, [i + 1 for i in range(n) if pole[i] > 25]) & (al < 0.999) & (j > 90)] = 0
        if biel:   # ciemna postać: każda jasna, szara plama to smuga (ogień jest żółty, więc zostaje)
            bi = (al > 0) & (c.max(-1) > 105) & (c.max(-1) - c.min(-1) < 48) & (c.min(-1) > 80); bi = ndimage.binary_opening(bi); l, n = ndimage.label(bi)
            if n: pole = ndimage.sum(bi, l, range(1, n + 1)); al[ndimage.binary_dilation(np.isin(l, [i + 1 for i in range(n) if pole[i] > 60]), iterations=2)] = 0
        cz = al > 0.35; cz = ndimage.binary_opening(cz, iterations=1); al[~ndimage.binary_dilation(cz, iterations=2)] = 0
    if iskry: al[ndimage.binary_dilation((al > 0) & (c.max(-1) > 170) & (c[..., 0] - c[..., 2] > 38) & (c[..., 1] - c[..., 2] > 25), iterations=2)] = 0
    l, n = ndimage.label(al > 0.2, np.ones((3, 3)))
    if n:
        pole = ndimage.sum(al > 0.2, l, range(1, n + 1)); ok = np.isin(l, [i + 1 for i in range(n) if pole[i] >= min_pole]); al[~ndimage.binary_dilation(ok, iterations=2)] = 0
    return np.dstack([c, al * 255]).astype(np.uint8)
def _w(a): return wytnij(*a)
def main():
    P = json.load(open(sys.argv[1])); sk = P['skala']; W0 = P.get('szer', 4096); O = []; J = {}; U = list(dict.fromkeys(map(tuple, P['klatki'])))
    with Pool() as pula: C0 = dict(zip(U, pula.map(_w, [(f"{P['filmy'][f]}/{n:03d}.png", P.get('smugi', True), 300, f in P.get('biel', []), P.get('latki', {}).get(f'{f}:{n}', ()), f in P.get('iskry', [])) for f, n in U])))
    for f, n in P['klatki']:
        if f'{f}:{n}' in J: continue
        J[f'{f}:{n}'] = None; q = C0[f, n]; to = P.get('ton', {}).get(f)
        if to: q = q.copy(); q[..., :3] = np.clip(q[..., :3] * np.array(to), 0, 255)
        ys, xs = np.where(q[..., 3] > 12)
        x0, x1, y0, y1 = max(0, xs.min() - 2), xs.max() + 3, max(0, ys.min() - 2), ys.max() + 3; im = Image.fromarray(q[y0:y1, x0:x1]).convert('RGBa')
        sk = P.get('skalaFilmu', {}).get(f, P['skala']); w, h = max(1, round((x1 - x0) * sk)), max(1, round((y1 - y0) * sk)); im = im.resize((w, h), Image.LANCZOS).convert('RGBA'); sx, sy = P.get('stopyFilmu', {}).get(f, P['stopy'])
        if f in P.get('kotwica', []):
            C = ndimage.binary_opening(q[..., 3] > 128, iterations=max(2, round(3.4 / sk))); cy, cx = np.where(C); sx, sy = float(np.median(cx)), float(cy.max())
        O.append((f'{f}:{n}', im, (sx - x0) / (x1 - x0), (sy - y0) / (y1 - y0)))
    O.sort(key=lambda o: -o[1].height); x = y = wys = 0; poz = []
    for o in O:
        w, h = o[1].size
        if x + w > W0: x = 0; y += wys + 2; wys = 0
        poz.append((x, y)); wys = max(wys, h); x += w + 2
    A = Image.new('RGBA', (W0, y + wys))
    for (n, im, ax, ay), (x, y) in zip(O, poz): A.paste(im, (x, y)); J[n] = [x, y, im.width, im.height, round(ax, 4), round(ay, 4)]
    A.save(sys.argv[2], quality=90, method=6); json.dump(J, open(sys.argv[3], 'w')); print(A.size, len(O), 'klatek')
if __name__ == '__main__': main()
