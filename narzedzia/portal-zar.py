# v787 (Sal: „fioletowy nie pasuje, wygląda jak wklejone”): portal w stylu „tusz i żar”. python3 narzedzia/portal-zar.py
#   portal-otchlan-zar, portal-rozpadlina-zar: fiolet w głębi zamieniony w żar (ciemna czerwień → pomarańcz tylko w najjaśniejszych żyłach), brzegi bez zmian
#   portal-dym: 4 kłęby tuszowego dymu (192 px każdy), z nich składa się słup nad szczeliną
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates as mc
for n in ('otchlan', 'rozpadlina'):
    a = np.asarray(Image.open(f'grafika/portal-{n}.webp').convert('RGBA')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    f = np.clip((np.minimum(b, b) - g - 2) / 16, 0, 1) * np.clip((b - r * .92 + 8) / 14, 0, 1); f = gf(f, 1.0); L = np.clip((b - 18) / 130, 0, 1)
    zar = np.stack([np.clip(24 + L * 300, 0, 255), np.clip(8 + L ** 1.7 * 170, 0, 255), np.clip(6 + L ** 2.6 * 70, 0, 255)], -1)
    a[..., :3] = a[..., :3] * (1 - f[..., None]) + zar * f[..., None]; Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'grafika/portal-{n}-zar.webp', quality=90, method=6)
rng = np.random.default_rng(787); S = 192; y, x = np.mgrid[:S, :S].astype(np.float32); at = np.zeros((S, S * 4, 4), np.uint8)
def szum(sk, z): 
    n = gf(rng.standard_normal((S * 2, S * 2)), sk, mode='wrap')[:S, :S]; return (n - n.mean()) / n.std() * z
for k in range(4):
    wx, wy = szum(22, 26) + szum(8, 7), szum(22, 26) + szum(8, 7); baza = gf(rng.standard_normal((S * 2, S * 2)), 11, mode='wrap')
    n = mc(baza, [y * 1.0 + wy + 60, x * 1.0 + wx + 60], order=1, mode='wrap'); n = n / n.std(); smugi = np.sin(n * 5.2) * .5 + .5   # zawijasy jak tusz w wodzie
    d = np.hypot((x - S / 2) / (S * .40), (y - S / 2) / (S * .44)); d = d + szum(16, .10) + szum(6, .04); pole = np.clip((1.0 - d) / .42, 0, 1)
    al = np.clip(pole * 1.25 - .10 + (smugi - .55) * .75 * (1 - pole * .55), 0, 1) * np.clip(pole * 3, 0, 1); al = gf(al, .8); jas = np.clip((smugi - .6) * 2, 0, 1) * pole
    at[:, k * S:(k + 1) * S] = np.dstack([np.full((S, S), 255) * (.52 + .48 * jas)] * 3 + [al * 235]).clip(0, 255).astype(np.uint8)
Image.fromarray(at).save('grafika/portal-dym.webp', quality=88, method=6)
