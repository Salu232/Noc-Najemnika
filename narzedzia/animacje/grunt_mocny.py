# v747 (Sal: „jak uderza w ziemię, żeby też bardziej wtopione”): z rozbryzgów v742 trzy warstwy uderzenia ciężkiego ciosu → grafika/grunt-mocny.webp
# pekniecie: same rysy bez białego błysku i szarych płyt, gasną ku brzegom; zar: rozżarzone wnętrze tych rys; bryzg: ziemia i pył bez czerwieni i bieli.
# python3 grunt_mocny.py <rozbryzgi.jpeg>
import sys, os
kat = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(kat, 'smugi_gemini.py'), encoding='utf8').read().split("a = klucz(sys.argv[1])")[0].replace('__file__', repr(os.path.join(kat, 'smugi_gemini.py'))))
b = klucz(sys.argv[1]); W = b.shape[1]
def kaw(i):
    x0, y0 = [0, 798, 1724][i % 3], (i // 3) * 832; x1 = [796, 1722, W][i % 3]; q = b[y0:y0 + 832, x0:x1]; m = q[..., 3] > 25; ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]; q = q[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]; return zmniejsz(q, 520, round(q.shape[0] * 520 / q.shape[1]))
gl = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
u = kaw(4); H, Wd = u.shape[:2]; yy, xx = np.mgrid[0:H, 0:Wd].astype(np.float32); L = u[..., :3].mean(-1) / 255; A = u[..., 3] / 255
r = np.hypot((xx / Wd - .5) / .5, (yy / H - .6) / .46); ciemne = A * (1 - gl(.16, .42, L)); brzeg = 1 - gl(.62, 1.02, r)
ksz = np.sin(np.arctan2(yy / H - .6, xx / Wd - .5) * 7) * .05; srod = 1 - gl(.05, .42, r + ksz)
a = np.clip(ciemne * .95 * brzeg + srod * .72 + (1 - gl(.2, .95, r)) * .22, 0, .96); P1 = np.dstack([np.full_like(a, 9), np.full_like(a, 11), np.full_like(a, 14), a * 255]).astype(np.float32)
g = ciemne * (1 - gl(.3, .85, r)); g = np.maximum(cv2.GaussianBlur(g, (0, 0), 1.1), 0) + cv2.GaussianBlur(g, (0, 0), 6) * .7 + (1 - gl(0, .3, r + ksz)) * .55; g = np.clip(g, 0, 1); goracy = gl(.55, 1, g)[..., None]
P2 = np.dstack([np.array([16., 92, 255]) * (1 - goracy) + np.array([120., 205, 255]) * goracy, g * 255]).astype(np.float32)
z = kaw(3); B, G_, R = z[..., 0], z[..., 1], z[..., 2]; czerw = np.clip((R - np.maximum(G_, B) - 22) / 30, 0, 1); czerw = cv2.dilate(czerw.astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n)); czysta = ((z[..., 3] > 90) & (czerw < .4)).astype(np.uint8); dom = cv2.GaussianBlur((cv2.morphologyEx(cv2.morphologyEx(czysta, cv2.MORPH_OPEN, el(5)), cv2.MORPH_CLOSE, el(29)) * 255).astype(np.float32), (0, 0), 2)   # krwi nie ma: jej miejsce wewnątrz bryzgu wypełnia pył, krople poza nim znikają
mk = ((czerw > .15) | (z[..., 3] < 60)).astype(np.uint8) * 255; z[..., :3] = np.where(czerw[..., None] > .05, cv2.inpaint(z[..., :3].clip(0, 255).astype(np.uint8), mk, 5, cv2.INPAINT_TELEA), z[..., :3]); z[..., 3] = np.where(czerw > .05, np.minimum(np.maximum(z[..., 3], dom), dom), z[..., 3]); czerw = czerw * 0; H2 = z.shape[0]; yy = np.mgrid[0:H2, 0:520][0].astype(np.float32) / H2; xx = np.abs(np.mgrid[0:H2, 0:520][1] / 260 - 1)
L = z[..., :3].mean(-1, keepdims=True) / 255; pyl = np.array([116., 138, 152]) * (.32 + .72 * L); jas = gl(.5, .8, L[..., 0])[..., None]; kol = z[..., :3] * .8 * (1 - jas) + pyl * jas
al = z[..., 3] * (1 - czerw) * (1 - gl(.8, .99, yy)) * (1 - gl(.72, 1, xx) * gl(.55, .9, yy)) * (1 - jas[..., 0] * .3); P3 = np.dstack([kol, al]).astype(np.float32)
print(json.dumps(zapisz([('pekniecie', P1), ('zar', P2), ('bryzg', P3)], 'grunt-mocny.webp')))
