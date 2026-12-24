# v693 (Grok + Sal: „kłoda lewituje”): w pien.webp był wmalowany owalny cień obok kłody. Zostaje sama kłoda, a cień idzie wzdłuż jej spodu.
# python3 pien-cien.py <stary pien.webp> <wyjście>
import sys, numpy as np, cv2
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32); H, W = a.shape[:2]
n, lab, s, _ = cv2.connectedComponentsWithStats((a[..., 3] > 215).astype(np.uint8), connectivity=8); k = (lab == 1 + s[1:, 4].argmax()).astype(np.uint8)
al = np.where(k > 0, a[..., 3], np.minimum(a[..., 3], cv2.GaussianBlur(cv2.dilate(k, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8) * 255 * (cv2.dilate(k, np.ones((3, 3), np.uint8)) > 0)))
rgb = a[..., :3]
# spód kłody: maska bez cienkich gałęzi, przesunięta w dół, rozmyta
gr = cv2.morphologyEx(k, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (45, 45))).astype(np.float32); P = 40; D = cv2.copyMakeBorder(gr, 0, P, 0, 0, cv2.BORDER_CONSTANT, value=0)
prz = lambda dx, dy, q: cv2.GaussianBlur(cv2.warpAffine(D, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H + P)), (0, 0), q)[:H]
c = np.maximum(prz(3, 9, 4) * .78, prz(9, 20, 9) * .5); c *= np.clip((H - 1 - np.arange(H)) / 14, 0, 1)[:, None]
b = al / 255; o = b + c * (1 - b); kol = np.where(o[..., None] > 0, rgb * b[..., None] / np.maximum(o, 1e-3)[..., None], 0)
Image.fromarray(np.dstack([kol, o * 255]).clip(0, 255).round().astype(np.uint8)).save(sys.argv[2], quality=93, alpha_quality=100, method=6)
