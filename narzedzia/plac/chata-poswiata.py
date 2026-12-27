# v783 (Grok: „fioletowa poświata ma proste, ucięte krawędzie”): fiolet na stopniach chaty gaśnie łagodnie przed progiem, belki progu wracają do barwy drewna.
# python3 chata-poswiata.py <wz-chata.webp> <wz-chata-zaslony.webp> (zapis w miejscu)
import sys, numpy as np, cv2
from PIL import Image
st = lambda p, q, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - p) / (q - p), 0, 1))
def neutral(a, k):   # k: ile fioletu zostaje
    c = a[..., :3].astype(np.float32); f = st(4, 26, cv2.GaussianBlur((c[..., 0] + c[..., 2]) / 2 - c[..., 1], (0, 0), 1.5)); l = c @ np.float32([.3, .59, .11]) * .93; m = (f * (1 - k))[..., None]
    a[..., :3] = (c * (1 - m) + l[..., None] * np.float32([1.12, .98, .80]) * m).clip(0, 255).round(); return a
A, Z = [np.asarray(Image.open(p).convert('RGBA')).copy() for p in sys.argv[1:3]]; y, x = np.mgrid[:A.shape[0], :A.shape[1]].astype(np.float32)
d = ((y - 621.7) - (x - 938.3) * .597) / 1.165; r = np.hypot((x - 960) / 104, (y - 684) / 56)
blisko = (np.abs(x - 960) < 190) & (np.abs(y - 680) < 130); k = np.where(blisko, st(4, 26, d) * st(1.25, .55, r), 1)
Image.fromarray(neutral(A, k)).save(sys.argv[1], quality=92, alpha_quality=100, method=6); Image.fromarray(neutral(Z, np.zeros(Z.shape[:2]))).save(sys.argv[2], quality=92, alpha_quality=100, method=6)
