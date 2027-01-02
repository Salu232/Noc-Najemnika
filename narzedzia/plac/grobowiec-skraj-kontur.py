# v720 (runda 8 Groka, R8-02): resztki malowanej mgły tuż przy konturze Grobowca (wąskie jasne paski przy wschodniej ścianie i przy balustradach) znikają; zostaje równo kontur.
# python3 grobowiec-skraj-kontur.py <wz-grobowiec.webp sprzed v720> <wynik.webp>
import sys, numpy as np, cv2
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); H, W = a.shape[:2]
def wiel(l, b): m = np.zeros((H * 2, W * 2), np.uint8); cv2.fillPoly(m, [np.int32(np.array(l) * 2)], 255); return cv2.GaussianBlur(cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), b)
zach = [(1200, 0), (1553, 0), (1553, 60), (1540, 80), (1543, 104), (1413, 179), (1411, 170), (1401, 130), (1398, 110), (1392, 105), (1386, 110), (1384, 130), (1371, 176), (1373, 203), (1358, 214), (1358, 227), (1363, 232), (1363, 250), (1357, 252), (1339, 247), (1340, 240), (1324, 236), (1308, 243), (1200, 298)]
wsch = [(1780, 50), (1970, 158), (1976, 145), (1983, 100), (1989, 100), (2004, 168), (2004, 196), (2014, 199), (2011, 250), (2001, 262), (1999, 392), (2013, 402), (2190, 451), (2203, 440), (2221, 452), (2221, 505), (2140, 592), (2130, 640), (2250, 660), (2300, 700), (W, 760), (W, 0), (1780, 0)]
zn = np.maximum(wiel(zach, .8), wiel(wsch, .8)); a[..., 3] *= 1 - zn
Image.fromarray(a.clip(0, 255).round().astype(np.uint8)).save(sys.argv[2], quality=92, alpha_quality=100, method=6)
