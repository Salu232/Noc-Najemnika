# v786 (Sal: „kociołek lepiej wtopić”): jasny popiół i kamienie pod kociołkiem w kolorze błota, krawędź popiołu miękko gaśnie. python3 kociolek.py <stary.webp> <nowy.webp>
import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(np.float32) ; H, W = a.shape[:2]; y, x = np.mgrid[:H, :W]; c = a[..., :3]; al = a[..., 3] / 255
sat = (c.max(-1) - c.min(-1)) / (c.max(-1) + 1); zar = np.clip((c[..., 0] - c[..., 2] - 70) / 60, 0, 1) * (c[..., 0] > 120); lum = c.mean(-1)
dol = np.clip((y - 104) / 14, 0, 1); kociol = np.clip(1 - np.hypot((x - 104) / 60, (y - 90) / 50) ** 6, 0, 1); d = np.hypot((x - 108) / 106, (y - 142) / 56)
popiol = dol * (1 - kociol) * (1 - gf(zar, 1.2)) * np.clip((lum - 55) / 60, 0, 1) * np.clip(1 - sat * 2.4, 0, 1); popiol = gf(popiol, .7)[..., None]
ziemia = np.stack([lum * .50 + 14, lum * .40 + 10, lum * .30 + 7], -1); c2 = c * (1 - popiol * .92) + ziemia * popiol * .92
reszta = (dol * (1 - kociol) * (1 - zar))[..., None]; c2 = c2 * (1 - reszta * .3 * np.array([.7, .9, 1.1]))
c2 = c2 * (1 - (1 - dol[..., None]) * np.array([.10, .15, .22]))   # kocioł cieplejszy i trochę ciemniejszy
zanik = np.clip((1.02 - d) / .34, 0, 1); zanik = zanik * zanik * (3 - 2 * zanik); klocki = gf(((lum < 70) | (sat > .22)).astype(np.float32), 1.5); m = np.maximum(zanik, np.clip(klocki * 1.5 - .55, 0, 1) * (d < .97)); al2 = al * np.where(dol > 0, m * dol + (1 - dol), 1)
Image.fromarray(np.dstack([c2, al2 * 255]).clip(0, 255).astype(np.uint8)).save(sys.argv[2], quality=92, method=6)
