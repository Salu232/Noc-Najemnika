# v787 (Sal: „fioletowy nie pasuje, wygląda jak wklejone”): portal w stylu „tusz i żar”. python3 narzedzia/portal-zar.py
#   portal-otchlan-zar, portal-rozpadlina-zar: fiolet w głębi zamieniony w żar (ciemna czerwień → pomarańcz tylko w najjaśniejszych żyłach), brzegi bez zmian
#   portal-dym: od v797 osobno, narzedzia/portal-dym.py (symulacja)
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
for n in ('otchlan', 'rozpadlina'):
    a = np.asarray(Image.open(f'grafika/portal-{n}.webp').convert('RGBA')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    f = np.clip((np.minimum(b, b) - g - 2) / 16, 0, 1) * np.clip((b - r * .92 + 8) / 14, 0, 1); f = gf(f, 1.0); L = np.clip((b - 18) / 130, 0, 1)
    zar = np.stack([np.clip(24 + L * 300, 0, 255), np.clip(8 + L ** 1.7 * 170, 0, 255), np.clip(6 + L ** 2.6 * 70, 0, 255)], -1)
    a[..., :3] = a[..., :3] * (1 - f[..., None]) + zar * f[..., None]; Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'grafika/portal-{n}-zar.webp', quality=90, method=6)
