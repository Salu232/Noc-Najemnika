# v679 (Sal: „to wygląda sztucznie”): kuźnia bez dachu. Gdy dach blednie nad bohaterem, spod niego widać podłogę podestu, a nie ten sam dach.
# użycie: python3 kuznia-spod.py <dom-kuznia.webp> <dom-kuznia-spod.webp>
import sys, numpy as np, cv2
from PIL import Image
im = np.array(Image.open(sys.argv[1]).convert('RGBA')); H, W = im.shape[:2]; N = 800
A = cv2.getPerspectiveTransform(np.float32([[1,622],[463,890],[923,623],[461,355]]), np.float32([[0,N],[N,N],[N,0],[0,0]]))
plan = cv2.warpPerspective(im, A, (N, N), flags=cv2.INTER_CUBIC)[..., :3].astype(np.float32)
k1, k2 = plan[551:744, 396:541], plan[641:744, 226:389]                      # czyste płyty podłogi bez cieni i sprzętów
pod = np.zeros((N, N, 3), np.float32); y = 20; r = 0
while y < 560:
    x = 22 - (r % 2)*70; k = 0
    kl = [k1, k1[:, ::-1], k1[::-1], k1[::-1, ::-1]]
    while x < 640:
        q = kl[(k*3 + r) % 4]; y1, x0, x1 = min(N, y+q.shape[0]), max(22, x), min(N, x+q.shape[1])
        if x1 > x0: pod[y:y1, x0:x1] = q[:y1-y, x0-x:x1-x]
        x += q.shape[1]; k += 1
    y += k1.shape[0]; r += 1
bok = plan[640:744, 0:22]; pod[:, :22] = np.tile(bok, (8, 1, 1))[:N]; pod[:20, :] = np.tile(np.rot90(plan[640:744, 2:22], 1), (1, 8, 1))[:, :N]      # niski krawężnik z tyłu
yy, xx = np.mgrid[0:N, 0:N]; cien = np.clip(np.minimum(xx, yy)/90, 0, 1); pod *= (0.50 + 0.10*(1-cien))[..., None]                                     # pod dachem półmrok
f = cv2.warpPerspective(np.dstack([pod, np.full((N, N), 255, np.float32)]), A, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP)
wiel = lambda q: cv2.fillPoly(np.zeros((H, W), np.uint8), [np.int32(q)], 255)
dach = wiel([[78,317],[250,232],[250,198],[676,0],[690,30],[862,305],[857,322],[752,384],[497,518],[476,530],[431,524],[431,508],[121,366],[110,340],[78,334]])
piec = wiel([[586,140],[647,114],[711,140],[706,349],[749,381],[780,444],[777,622],[698,685],[654,692],[514,622],[518,539],[552,478],[640,425],[660,372],[606,300]])
dach = cv2.dilate(dach, np.ones((9, 9), np.uint8)); widac = wiel([[588,140],[647,114],[713,140],[706,180],[706,352],[694,366],[672,356],[640,306],[604,282]]) | wiel([[704,398],[752,388],[782,444],[777,622],[698,685],[654,692],[514,622],[518,539],[545,482],[640,430]])
# komin i ściana pieca schowane za gontami i belką: cegły skopiowane z widocznej części
bryla = wiel([[604,270],[706,270],[706,392],[752,384],[782,444],[640,440],[600,470],[556,486],[604,420]]); luka = (bryla > 0) & (widac == 0); cegly = im.astype(np.float32).copy()
kol = im[184:276, 600:708].astype(np.float32); cegly[276:460, 600:708] = np.concatenate([kol, kol])[:184]; d = 74; ys, xs = np.where(luka & (np.mgrid[0:H, 0:W][1] >= 706)); cegly[ys, xs] = im[np.minimum(H-1, ys+d), np.maximum(0, xs-14)]
cegly[..., :3] *= np.where(np.mgrid[0:H, 0:W][0] > 380, 0.72, 0.9)[..., None]
m = (dach > 0) & (widac == 0); o = im.astype(np.float32).copy(); ma = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.7)[..., None]
o = o*(1-ma) + np.dstack([f[..., :3], f[..., 3]])*ma; o[m & (f[..., 3] < 8)] = 0; o[luka] = cegly[luka]; o[luka, 3] = 255
n, lab, st, _ = cv2.connectedComponentsWithStats((o[..., 3] > 20).astype(np.uint8)); o[(lab != 1 + st[1:, 4].argmax())] = 0      # okruchy po dachu
Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(sys.argv[2], quality=88, method=6)
