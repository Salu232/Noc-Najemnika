# v680 (Sal: „wyjście wody poprawić, to jest ogromne w porównaniu do bohatera i widać, że wklejone”): źródło potoku pod Strażnicą.
# Cienka struga wycieka ze szczeliny, która jest już w malunku urwiska, spada do małej kałuży między głazami i dalej idzie wąski potok.
# python3 -I zrodlo.py <katalog grafika/kurhan> <katalog wyjściowy>; części wody i głazy z wzorca B2 (wz-mostek), skała z wz-straznica
import sys, numpy as np, cv2
from PIL import Image
WE, WY = sys.argv[1] + '/', sys.argv[2] + '/'; X0, Y0, X1, Y1, K = 4824, 1494, 4992, 1664, 3; W, H = (X1-X0)*K, (Y1-Y0)*K      # świat → 3 px na jednostkę
a = np.asarray(Image.open(WE+'wz-mostek.webp').convert('RGBA')).astype(np.float32); wo = np.asarray(Image.open(WE+'wz-mostek-woda.webp').convert('RGB')).astype(np.float32); st = np.asarray(Image.open(WE+'wz-straznica.webp').convert('RGBA')).astype(np.float32)
r = np.random.default_rng(680); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); X, Y = X0+xx/K, Y0+yy/K
szum = lambda s: cv2.resize(r.random((H//s+3, W//s+3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)-.5
ss = lambda p, q, v: (lambda t: t*t*(3-2*t))(np.clip((v-p)/(q-p), 0, 1)); n1, n2 = szum(40), szum(13)
def wez(zr, x0, y0, x1, y1, lustro=False):   # prostokąt świata → cały wycinek źródła
    m = cv2.resize(zr[:, ::-1] if lustro else zr, (max(1, round((x1-x0)*K)), max(1, round((y1-y0)*K))), interpolation=cv2.INTER_AREA); o = np.zeros((H, W, zr.shape[2]), np.float32); px, py = round((x0-X0)*K), round((y0-Y0)*K)
    ax, ay, bx, by = max(0, px), max(0, py), min(W, px+m.shape[1]), min(H, py+m.shape[0]); o[ay:by, ax:bx] = m[ay-py:by-py, ax-px:bx-px]; return o
SX, SY, SKX, SKY = 3741.6, 475.4, .83333, .90774; sk = lambda x0, y0, x1, y1: st[int((y0-SY)/SKY):int((y1-SY)/SKY), int((x0-SX)/SKX):int((x1-SX)/SKX)]
osx = 4893 + (Y-1510)*.13 + np.sin(Y/17)*1.6; pol = np.interp(Y, [1506, 1516, 1560, 1600], [4.5, 7.5, 10, 14])     # oś i pół szerokości strugi
# skała: urwisko domalowane niżej (ten sam malunek przesunięty w dół), żeby ściana sięgała ziemi za strugą
sc = wez(sk(4824, 1452, 4992, 1560), 4824, 1508, 4992, 1616); im = np.zeros((H, W, 4), np.float32); aS = np.clip(sc[..., 3]/255, 0, 1) * ss(1500, 1524, Y+n1*10) * ss(1612, 1588, Y+n1*20+np.abs(X-4900)*.30) * ss(62, 34, np.abs(X-4900)+n1*26)
im[..., :3] = sc[..., :3]*(.50+.28*ss(1606, 1530, Y))[..., None]; im[..., 3] = aS*255
def kladz(q, al, jas=1.):
    al = np.clip(al, 0, 1)[..., None]; A = im[..., 3:]/255; n = al+A*(1-al); im[..., :3] = np.where(n > 0, (q[..., :3]*jas*al+im[..., :3]*A*(1-al))/np.maximum(n, 1e-4), 0); im[..., 3:] = n*255
mok = ss(24, 6, np.abs(X-osx)+n1*8)*ss(1500, 1520, Y)*ss(1612, 1596, Y); kladz(np.full((H, W, 3), (17, 20, 22), np.float32), mok*.62)       # mokra, ciemna skała wzdłuż strugi
# głazy z B2 dookoła kałuży (obrys w px wz-mostek)
gm, gj = [np.asarray(Image.open(WE+f'wz-{q}-glazy.webp').convert('RGBA')).astype(np.float32) for q in ('mostek', 'jezioro')]
def rzecz(at, ob, x, y, szer, lustro=False, jas=.8):   # głaz albo kępa z atlasu; x, y: środek podstawy w świecie
    x0, y0, x1, y1 = ob; h = szer*(y1-y0)/(x1-x0); return wez(at[y0:y1, x0:x1], x-szer/2, y-h, x+szer/2, y, lustro), jas
for q, j in (rzecz(gj, (271, 0, 450, 85), 4866, 1604, 46, False, .62), rzecz(gm, (501, 0, 628, 94), 4938, 1603, 36, True, .58), rzecz(gj, (454, 0, 563, 67), 4886, 1601, 20, False, .5), rzecz(gj, (454, 0, 563, 67), 4918, 1598, 18, True, .48)): kladz(q, q[..., 3]/255, j)
# woda: pełny kafel (struga rozciągnięta w pionie, niżej piana), maska osobno
fala = wo[104:196, 1150:1226]; paski = np.concatenate([fala, fala[::-1], fala, fala[::-1]]); woda = cv2.resize(paski, (round(40*K), H), interpolation=cv2.INTER_AREA); wd = np.zeros((H, W, 3), np.float32); u = np.clip((X-osx)/(pol*2.4)+.5, 0, 1)*(woda.shape[1]-1)
wd = cv2.remap(woda, u.astype(np.float32), yy, cv2.INTER_LINEAR); piana = cv2.resize(wo[206:284, 1070:1300], (W, round(74*K)), interpolation=cv2.INTER_AREA); py = round((1592-Y0)*K); pel = np.zeros_like(wd); pel[py:] = np.concatenate([piana, piana[::-1]])[:H-py]
dol = ss(1594, 1608, Y+n2*8); wd = wd*(1-dol[..., None])+(pel*.52+np.array([46, 58, 62])*.48)*dol[..., None]*.80; wd *= (.62+.38*ss(1508, 1550, Y))[..., None]
ms = ss(1.05, .62, np.abs(X-osx)/pol+n2*.34)*ss(1507, 1518, Y+n2*7)*ss(1613, 1602, Y); kal = ss(1.06, .74, np.hypot((X-4908)/33, (Y-1611)/14)+n1*.5+n2*.22); od = ss(1.0, .5, np.abs(X-(4908+(Y-1611)*.30))/22+n1*.4)*ss(1610, 1618, Y)*ss(1660, 1636, Y); mw = np.maximum(np.maximum(ms, kal), od)
kladz(np.full((H, W, 3), (30, 27, 21), np.float32), ss(1.45, .85, np.hypot((X-4908)/40, (Y-1611)/19)+n1*.5)*.85); kladz(wd, mw)
for q, j in (rzecz(gm, (320, 0, 433, 54), 4874, 1621, 26, False, .74), rzecz(gm, (188, 0, 316, 68), 4945, 1622, 30, True, .60), rzecz(gm, (435, 0, 499, 38), 4897, 1609, 11, False, .7), rzecz(gj, (0, 169, 159, 314), 4850, 1616, 30, False, .62), rzecz(gj, (566, 40, 675, 148), 4962, 1618, 26, True, .6), rzecz(gm, (435, 0, 499, 38), 4929, 1631, 12, True, .7)):
    kladz(q, q[..., 3]/255, j); mw = mw*(1-q[..., 3]/255)
Image.fromarray(np.clip(im, 0, 255).round().astype(np.uint8)).save(WY+'wz-zrodlo.webp', quality=92, alpha_quality=100, method=6); Image.fromarray(np.clip(wd, 0, 255).astype(np.uint8)).save(WY+'wz-zrodlo-woda.webp', quality=90, method=6)
fx = np.where(Y < 1604, 0, np.clip((X-4906)/60, -.25, .3)); fy = np.where(Y < 1604, .5, .16); g = np.dstack([(.5+fx/3.2)*255, (.5+fy/3.2)*255, mw*255]); d = np.dstack([ms*ss(1606, 1596, Y)*255]*3); m = lambda q: cv2.resize(q.astype(np.float32), (W//2, H//2), interpolation=cv2.INTER_AREA)
Image.fromarray(np.vstack([m(g), m(d)]).round().clip(0, 255).astype(np.uint8)).save(WY+'wz-zrodlo-nurt.webp', lossless=True, method=6); print(W, H, 'x', X0, 'y', Y0, 'k', 1/K)
