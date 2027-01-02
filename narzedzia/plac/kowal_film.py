# v817 (Sal i Ati, 28.12: film z Flow): Kowal z Kurhanu kuje żelazo prosto z filmu. Kowadło z pieńkiem osobno: zostaje na placu, gdy Kowal schodzi na czas walki.
# python3 kowal_film.py <folder z f001.png … f072.png> <folder na webp> <podglad.jpg>   uderzenia: klatki gry 10 i 22
import sys, numpy as np, cv2
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
FI, WY, POD = sys.argv[1:4]; X0, Y0, W, H, Z, N, KOL = 426, 80, 400, 604, 0.5, 36, 9
def kl(p):   # zielone tło na przezroczystość, bez zielonej poświaty; wynik premultiplied
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32)[Y0:Y0 + H, X0:X0 + W]; m = np.maximum(a[..., 0], a[..., 2]); d = a[..., 1] - m
    al = 1 - np.clip((d - 14) / 70, 0, 1); a[..., 1] = np.minimum(a[..., 1], m + 2); al = np.where(al < .04, 0, al); return np.dstack([np.clip(a, 0, 255) * al[..., None], al * 255])
def duze(a):   # tylko największy kształt: bez zielonych śmieci wokół młota
    n, l, s, _ = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype(np.uint8)); k = 1 + s[1:, 4].argmax(); m = cv2.dilate((l == k).astype(np.uint8), np.ones((5, 5), np.uint8)); return a * m[..., None]
with ThreadPoolExecutor(4) as p: K = list(p.map(lambda i: duze(kl(f'{FI}/f{1 + 2 * i:03d}.png')), range(N)))
for j, t in enumerate((.25, .5, .75)): K[N - 3 + j] = K[N - 3 + j] * (1 - t) + K[0] * t   # odpoczynek: prawie ta sama poza, więc koniec przechodzi w początek
S = kl(f'{FI}/f014.png')   # młot w górze: na kowadle leży tylko żelazo i szczypce
pk = lambda L: np.int32([[x / 4 + 560 - X0, y / 4 + 340 - Y0] for x, y in L])
G = [(275, 285), (315, 262), (312, 242), (680, 114), (798, 170)]
ks = pk([(116, 370), (160, 347), (275, 303)] + G + [(797, 215), (705, 300), (644, 370), (636, 402), (740, 427), (832, 498), (860, 560), (860, 640), (845, 720), (853, 940), (985, 1090), (972, 1120), (820, 1124), (760, 1184), (664, 1194), (658, 1220), (560, 1240), (480, 1224), (370, 1275), (310, 1310), (240, 1300), (258, 1180), (200, 1140), (0, 1136), (-40, 1130), (-30, 1090), (108, 1008), (146, 930), (160, 800), (146, 670), (140, 590), (156, 510), (236, 455), (268, 432), (230, 424), (150, 398)])
m = np.zeros((H * 4, W * 4), np.uint8); cv2.fillPoly(m, [ks * 4], 255); S = S * (cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255)[..., None]
g = np.zeros((H, W), np.uint8); cv2.fillPoly(g, [pk([(318, 246), (560, 160), (600, 142), (618, 176), (585, 238), (540, 238), (420, 292), (350, 306), (322, 288)])], 1)   # blat bez żelaza i szczypiec: barwa z czystego kawałka przy dziurze
tlo = np.median(S[pk([(0, 190)])[0][1]:pk([(0, 215)])[0][1], pk([(640, 0)])[0][0]:pk([(700, 0)])[0][0], :3].reshape(-1, 3), 0); sz = np.random.RandomState(3).normal(0, 5, (H, W)).astype(np.float32); sz = cv2.GaussianBlur(sz, (0, 0), 1.2) * 2
gm = cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1)[..., None]; S[..., :3] = S[..., :3] * (1 - gm) + (tlo + sz[..., None]) * gm; S[..., 3] = np.maximum(S[..., 3], gm[..., 0] * 255)
cv2.polylines(S, [pk([(315, 262), (312, 242), (680, 116)])], False, (14, 13, 14, 255), 2, cv2.LINE_AA); S = duze(S)
def mal(a): o = cv2.resize(a, (int(W * Z), int(H * Z)), interpolation=cv2.INTER_AREA); b = cv2.GaussianBlur(o, (0, 0), .8); o = np.clip(o + .35 * (o - b), 0, 255); o[..., :3] = np.minimum(o[..., :3], o[..., 3:]); return o
def pr(o): A = o[..., 3:]; return Image.fromarray(np.dstack([np.where(A > 2, o[..., :3] / np.maximum(A, 1) * 255, 0), A]).clip(0, 255).astype(np.uint8))
w, h = int(W * Z), int(H * Z); A = Image.new('RGBA', (w * KOL, h * (N // KOL)))
for i, a in enumerate(K): A.paste(pr(mal(a)), (i % KOL * w, i // KOL * h))
A.save(f'{WY}/kowal-kuje-film.webp', quality=88, method=6, alpha_quality=92); s = pr(mal(S)); s.save(f'{WY}/kowal-kuznia-film.webp', quality=90, method=6); print('klatka', w, h, 'arkusz', A.size)
C = Image.new('RGB', (w * 7, h * 2), (92, 96, 78))
for j, i in enumerate([-1, 0, 4, 7, 9, 10, 11, 16, 19, 21, 22, 30, 34, 35]): t = s if i < 0 else A.crop((i % KOL * w, i // KOL * h, i % KOL * w + w, i // KOL * h + h)); C.paste(t, (j % 7 * w, j // 7 * h), t)
C.save(POD, quality=88)
