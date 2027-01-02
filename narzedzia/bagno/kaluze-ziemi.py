# v712: kałuże na kaflu ziemi Bagna (ziemia-bagno.webp) były jaśniejsze od błota i w grze wyglądały jak łachy suchego piasku.
# Ciemnieją i chłodną, żeby czytały się jako stojąca woda. Kreska i reszta kafla bez zmian.
import sys, numpy as np
from PIL import Image
we, wy = sys.argv[1:3]; a = np.asarray(Image.open(we).convert('RGB')).astype(float); H, W = a.shape[:2]
SR = [(273, 247, 132, 66, 0), (788, 222, 146, 74, -14), (523, 503, 92, 62, 0), (8, 503, 100, 62, 0), (785, 775, 138, 62, -4), (523, 1015, 92, 58, 0), (1020, 1015, 80, 58, 0)]   # środek, półosie i obrót (piksele kafla 1024); brzegowe przechodzą na drugą stronę
def rozmyj(x, r): fy, fx = np.fft.fftfreq(H)[:, None], np.fft.rfftfreq(W)[None]; return np.fft.irfft2(np.fft.rfft2(x) * np.exp(-2 * (np.pi * r) ** 2 * (fx ** 2 + fy ** 2)), s=x.shape)
Y = a @ [0.30, 0.59, 0.11]; m = np.zeros((H, W)); yy, xx = np.mgrid[0:H, 0:W]
sz = rozmyj(np.random.default_rng(3).normal(size=(H, W)), 9); sz /= np.abs(sz).max()
for x, y, rx, ry, o in SR:
    dx, dy = (xx - x + W / 2) % W - W / 2, (yy - y + H / 2) % H - H / 2; c, q = np.cos(np.radians(o)), np.sin(np.radians(o))
    m = np.maximum(m, np.hypot((dx * c + dy * q) / rx, (dy * c - dx * q) / ry) + sz * 0.05 < 0.97)
print('kałuże zajmują', round(float(m.mean()), 3)); m = np.clip(rozmyj(m.astype(float), 7), 0, 1)
gl = np.clip(rozmyj(m, 16) * 1.25 - 0.25, 0, 1); k = np.stack([0.68 - 0.12 * gl, 0.76 - 0.12 * gl, 0.80 - 0.12 * gl], -1)   # środek głębszy
b = a * (1 - m[..., None]) + a * k * m[..., None]; Image.fromarray(np.clip(b, 0, 255).astype('uint8')).save(wy, quality=90, method=6)
