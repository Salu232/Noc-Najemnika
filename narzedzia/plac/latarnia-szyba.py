# v783 (Sal: „te lampy niech świecą”): zapalone szybki latarni na Rynku, wycięte z rysunku latarni (latarnia.webp), pęknięcia i ramki zostają.
import numpy as np, cv2
from PIL import Image
a = np.asarray(Image.open('grafika/kurhan/latarnia.webp').convert('RGBA')).astype(np.float32); H, W = a.shape[:2]; y, x = np.mgrid[:H, :W]
m = ((a[..., 2] > 120) & (a[..., 3] > 200) & (x > 70) & (y > 125) & (y < 192)).astype(np.float32); m = cv2.GaussianBlur(m, (0, 0), .7)
t = np.clip(1 - np.hypot((x - 91) / 20, (y - 163) / 30), 0, 1)[..., None]; c = np.float32([238, 132, 44]) * (1 - t) + np.float32([255, 236, 176]) * t
Image.fromarray(np.dstack([c, m * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save('grafika/kurhan/latarnia-szyba.webp', lossless=True)
