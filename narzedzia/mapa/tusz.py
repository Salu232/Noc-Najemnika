# v616: rysunek mapy pod M tuszem. Bierze dwa zrzuty warstwy stojących rzeczy (na białym i na czarnym tle, zrzut-obiektow.cjs) i obrazy podłoża wzorców (kopiec, cmentarz, płyty grobowca).
# python3 -I narzedzia/mapa/tusz.py <biale.png> <czarne.png> <wzorce.json> <folder z wz-*.webp> <wynik.webp> [id wzorców do pominięcia, po przecinku]
import sys, json, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
B, C, WZ, F, OUT = sys.argv[1:6]; POMIN = (sys.argv[6] if len(sys.argv) > 6 else '').split(',')
TUSZ = np.array([50, 29, 13.]); PAPIER = np.array([255, 247, 230.])
wcz = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(float)
b, c = wcz(B), wcz(C); H, W = b.shape[:2]; J = json.load(open(WZ)); sk = W/J['szer']
def lokalnie(l, w, s):
    m = np.maximum(nd.gaussian_filter(w, s), .05); sr = nd.gaussian_filter(l*w, s)/m; return sr, np.sqrt(nd.gaussian_filter((l-sr)**2*w, s)/m)
# rzeczy stojące: pełny rysunek, jasne pola prawie jak papier
a = np.clip(1-(b-c).mean(2)/255, 0, 1); a[a < .04] = 0; k = np.where(a[..., None] > .05, c/np.maximum(a[..., None], .05), 0); l = np.clip(k@[.35, .5, .15], 0, 255); m0 = a > .6
sr, od = lokalnie(l, (a > .3).astype(float), 12*W/1600); j = np.clip(.60+(l-sr)/np.maximum(od, 8)*.36+(sr-np.median(sr[m0]))/255*.8, 0, 1)
obrys = nd.gaussian_filter(((a > .5) & ~nd.binary_erosion(a > .5, iterations=1)).astype(float), .5); j = np.clip(j-obrys*.55, 0, 1)
# podłoże wzorców: tylko ciemne kreski
ziem = np.zeros((H, W))
for w in J['w']:
    p = f"{F}/wz-{w['id']}.webp"
    if w['id'] in POMIN or not os.path.exists(p): continue
    im = Image.open(p).convert('RGBA'); r = (max(2, round(im.width*w['kx']*sk)), max(2, round(im.height*w['ky']*sk))); q = np.asarray(im.resize(r, Image.LANCZOS)).astype(float); aa = q[..., 3]/255; ll = q[..., :3]@[.35, .5, .15]
    s2, o2 = lokalnie(ll, (aa > .3).astype(float)+1e-3, 9*W/1600); kr = np.clip(((s2-ll)/np.maximum(o2, 6)-.35)*.75, 0, 1)*np.clip(aa*1.6-.6, 0, 1)
    x, y = round(w['x']*sk), round(w['y']*sk); x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x+r[0]), min(H, y+r[1])
    if x1 > x0 and y1 > y0: ziem[y0:y1, x0:x1] = np.maximum(ziem[y0:y1, x0:x1], kr[y0-y:y1-y, x0-x:x1-x]); print(w['id'], r)
kol = TUSZ+(PAPIER-TUSZ)*j[..., None]; za = ziem*.8; A = a+za*(1-a); rgb = (kol*a[..., None]+TUSZ*(za*(1-a))[..., None])/np.maximum(A, 1e-3)[..., None]
Image.fromarray(np.dstack([rgb, A*255]).clip(0, 255).astype('uint8'), 'RGBA').save(OUT, quality=66, alpha_quality=75, method=6); print(OUT, os.path.getsize(OUT)//1024, 'KB')
