# v807: pętla „rana żyje” z filmu Sala. Flow dorysował oczom źrenice i powieki, a Sal chciał oczy bez powiek patrzące na bohatera,
# więc wnętrze (oczy) zostaje z pierwszej klatki, a z filmu bierzemy brzegi, palce i krople. python3 rana_zyje.py <folder klatek> <folder grafika>
import sys, cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
import rana; from rana_klatki import klatka
we, wy = sys.argv[1:3]; K0 = cv2.imread(f'{we}/f001.png')
hsv = cv2.cvtColor(K0, cv2.COLOR_BGR2HSV); oko = ((hsv[..., 2] > 118) & (hsv[..., 1] < 75)).astype(np.uint8); oko[:, :190] = 0; oko[:, 505:] = 0
czern = (K0.max(2) < 78).astype(np.uint8); W = cv2.morphologyEx(oko, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61)))
W = cv2.morphologyEx(((W > 0) & ((oko > 0) | (czern > 0) | (hsv[..., 1] < 120))).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))); W = cv2.erode(W, np.ones((5, 5))); M0 = cv2.GaussianBlur(W.astype(np.float32), (0, 0), 2.5)[..., None]
def jedna(i):
    q = cv2.imread(f'{we}/f{i:03d}.png').astype(np.float32); return rana.zmniejsz(klatka(q * (1 - M0) + K0 * M0))
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as e: L = list(e.map(jedna, range(1, 97, 3)))
    rana.wy = wy; rana.arkusz(L, 'rana-zyje.webp', quality=86, alpha_quality=90)
