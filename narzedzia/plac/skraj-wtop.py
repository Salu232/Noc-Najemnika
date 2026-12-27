# v783 (Sal: „gryzie się ze sobą podłoże, trzeba wtopić”): malunek lokacji nie kończy się już obrysem, tylko szerokim, postrzępionym pasem, w którym prześwituje trawa gry.
# python3 skraj-wtop.py <miejsce> <wejście: wz-*.webp sprzed v783> <wyjście>. Piksele obrazka: strefy [wielokąt, szerokość pasa], chron: rzeczy przy brzegu, które zostają całe.
import sys, numpy as np, cv2
from PIL import Image
K = {
 'karawana': dict(w=175, chron=[[(120,480),(120,400),(300,290),(400,290),(460,390),(440,425),(210,480)], [(165,740),(165,630),(280,590),(330,700),(365,800),(300,830),(200,790)], [(790,370),(800,240),(850,200),(930,200),(940,60),(1270,60),(1290,250),(1420,260),(1420,410),(1300,420)],
   [(1140,960),(1150,860),(1230,770),(1300,690),(1650,690),(1660,780),(1580,900),(1320,960)]]),
 'kopalnia': dict(w=60, strefy=[([(980,1000),(1500,1030),(1720,1130),(2050,1080),(2050,1337),(700,1337),(760,1230)], 190), ([(1880,560),(2218,560),(2218,1200),(1960,1200),(2000,900)], 70)], chron=[]),
 # niżej współrzędne w podziałce 759 na szerokość obrazka (j)
 'grobowiec': dict(j=1, w=25, strefy=[([(0,210),(60,225),(110,320),(110,400),(260,440),(480,450),(600,420),(640,330),(660,270),(759,280),(759,520),(0,520)], 150)], chron=[]),
 'cmentarz': dict(j=1, w=45, strefy=[([(120,285),(240,290),(300,370),(300,404),(120,404)], 130)], chron=[]),
 'straznica': dict(j=1, w=28, strefy=[([(0,330),(100,330),(170,390),(250,430),(430,410),(430,500),(0,500)], 140)], chron=[]),
 'wisielec': dict(j=1, w=0, strefy=[([(0,130),(759,130),(759,500),(0,500)], 175)], chron=[]),
 'menhiry': dict(j=1, w=0, strefy=[([(0,95),(759,95),(759,520),(0,520)], 150)], chron=[]),
 'kopiec': dict(j=1, w=24, strefy=[([(0,250),(120,270),(330,340),(400,400),(0,400)], 80)], chron=[]),
 'mostek': dict(j=1, w=0, strefy=[([(80,0),(330,0),(330,85),(240,110),(230,250),(110,310),(110,200)], 170), ([(0,250),(130,250),(110,350),(0,350)], 110), ([(330,350),(500,300),(600,240),(640,170),(700,170),(700,400),(320,400)], 150)], chron=[]),
 'chata': dict(j=1, w=26, strefy=[([(360,350),(420,300),(560,300),(620,220),(759,220),(759,440),(360,440)], 130)], chron=[[(505,360),(575,360),(575,440),(505,440)]]),
 'mlyn': dict(w=0, strefy=[([(300,350),(900,350),(900,520),(560,560),(520,760),(620,900),(660,1100),(640,1250),(250,1250)], 170)], chron=[[(470,1000),(560,980),(660,1130),(510,1130)], [(380,1040),(470,1090),(450,1130),(370,1070)]]),
}
n, we, wy = sys.argv[1:4]; k = K[n]; r = np.random.default_rng(783)
a = np.asarray(Image.open(we).convert('RGBA')).copy(); H, W = a.shape[:2]
st = lambda p, q, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - p) / (q - p), 0, 1))
szum = lambda sx, sy: cv2.resize(r.random((H // sy + 3, W // sx + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - .5
J = W / 759 if k.get('j') else 1
def maska(p, b): m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.int32(np.float32(p) * J)], 1); return cv2.GaussianBlur(m, (0, 0), b)
sz = np.full((H, W), float(k['w']), np.float32)
for p, w in k.get('strefy', []): m = maska(p, 30); sz = sz * (1 - m) + w * m
d = cv2.distanceTransform((a[..., 3] > 100).astype(np.uint8), cv2.DIST_L2, 5); g = szum(170, 110) * 1.0 + szum(48, 34) * .62 + szum(17, 14) * .3 + szum(5, 15) * .34
f = st(.10, .92, d / np.maximum(sz, 1) + g * .62 * st(0, .18, d / np.maximum(sz, 1))); f = np.where(sz < 3, 1, f)
for p in k['chron']: f = np.maximum(f, maska(p, 7))
a[..., 3] = (a[..., 3] * f).round().astype(np.uint8)
Image.fromarray(a).save(wy, quality=92, alpha_quality=100, method=6)
