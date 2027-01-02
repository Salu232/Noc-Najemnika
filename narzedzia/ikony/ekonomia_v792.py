# v792: ikony ekonomii i pochodnia na ziemi z grafik Sala (Gemini, tło magenta). python3 ekonomia_v792.py <folder ze źródłami>
import os, sys
import numpy as np
from PIL import Image, ImageFilter
Z = os.path.abspath(sys.argv[1]); os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
def wytnij(im):   # odejmuje magentę: przezroczystość z tego, ile jej jest w pikselu, a z brzegu zdejmuje róż
    n = np.array(im.convert('RGB')).astype(float); tlo = np.median(n[:40].reshape(-1, 3), axis=0); m = np.minimum(n[..., 0], n[..., 2]) - n[..., 1]; pe = min(tlo[0], tlo[2]) - tlo[1]
    a = 1 - np.clip((m - 45) / (pe - 45 - 22), 0, 1); a[a < 0.06] = 0; c = (n - (1 - a[..., None]) * tlo) / np.maximum(a[..., None], 0.06); c = np.clip(c, 0, 255)
    br = np.array(Image.fromarray(((a < 0.98) * 255).astype('uint8')).filter(ImageFilter.MaxFilter(9))) > 0; nad = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0, None) * br; c[..., 0] -= nad; c[..., 2] -= nad
    return Image.fromarray(np.dstack([c, a * 255]).clip(0, 255).astype('uint8'), 'RGBA')
def maly(a, w, h):   # pomniejszanie z mnożeniem przez alfę, bez jasnych obwódek
    n = np.array(a).astype(float); al = n[..., 3:] / 255; p = [Image.fromarray((n[..., i] * al[..., 0]).astype('float32')).resize((w, h), Image.LANCZOS) for i in range(3)]; q = np.array(Image.fromarray(al[..., 0].astype('float32')).resize((w, h), Image.LANCZOS))
    c = np.dstack([np.array(x) for x in p]) / np.maximum(q[..., None], 1e-3); return Image.fromarray(np.dstack([c, q * 255]).clip(0, 255).astype('uint8'), 'RGBA')
A = wytnij(Image.open(Z + '/ikony_ekonomia.jpeg')); kw, kh = A.width // 4, A.height // 2; N = 160
for i, n in enumerate(['siersc', 'plyta', 'sprzaczka', 'sakiewka-topielca', 'pochodnia', 'sol', 'podszewka']):
    k = A.crop((i % 4 * kw, i // 4 * kh, (i % 4 + 1) * kw, (i // 4 + 1) * kh)); k = k.crop(k.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()); s = (N - 8) / max(k.size); k = maly(k, round(k.width * s), round(k.height * s)); k = k.filter(ImageFilter.UnsharpMask(0.8, 60, 2))
    o = Image.new('RGBA', (N, N)); o.alpha_composite(k, ((N - k.width) // 2, (N - k.height) // 2)); o.save(f'grafika/przedmioty/{n}.webp', quality=92, method=6)
P = wytnij(Image.open(Z + '/pochodnia_ziemia.jpeg')); P = P.crop(P.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()); h = 240; P = maly(P, round(P.width * h / P.height), h).filter(ImageFilter.UnsharpMask(0.8, 50, 2)); P.save('grafika/pochodnia-ziemia.webp', quality=92, method=6); print(P.size)
