# v697 (Sal, nagranie 24 XII; Grok): pod kamieniem runicznym w tle został jego czarny obrys, więc postać za kamieniem wyglądała, jakby stała „na” nim.
# Wkleja w to miejsce płyty z tego samego placu. python3 kamien-spod.py <wejście wz-kopiec.webp> <wyjście>
import sys, numpy as np, cv2
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy(); rgb = a[..., :3].copy()
OBRYS = [[1246, 586], [1280, 586], [1312, 606], [1326, 660], [1334, 720], [1344, 765], [1347, 815], [1342, 846], [1318, 850], [1296, 862], [1256, 871], [1226, 862], [1204, 852], [1186, 838], [1184, 790], [1196, 720], [1202, 650], [1218, 614]]
def wklej(rgb, y0, y1, dx, dy, miekko):                                       # płyty z (x+dx, y+dy) na wysokości y0–y1
    m = np.zeros(rgb.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(OBRYS)], 255); m[:y0] = 0; m[y1:] = 0
    ys, xs = np.nonzero(m); ya, yb, xa, xb = ys.min()-4, ys.max()+5, xs.min()-4, xs.max()+5; zr = rgb[ya+dy:yb+dy, xa+dx:xb+dx]; mm = m[ya:yb, xa:xb]
    return cv2.seamlessClone(zr, rgb, mm, ((xa+xb)//2, (ya+yb)//2), cv2.NORMAL_CLONE)
# najpierw gładko zalej obrys, żeby jego czerń nie wsiąkła w brzegi wklejki
m = np.zeros(rgb.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(OBRYS)], 255); x, y, X, Y = 1140, 540, 1400, 910
rgb[y:Y, x:X] = cv2.inpaint(rgb[y:Y, x:X], cv2.dilate(m, np.ones((5, 5)))[y:Y, x:X], 5, cv2.INPAINT_TELEA)
rgb = wklej(rgb, 560, 735, -275, 78, 0); rgb = wklej(rgb, 725, 880, 105, 208, 0)
a[..., :3] = rgb; Image.fromarray(a).save(sys.argv[2], quality=90, method=6)
