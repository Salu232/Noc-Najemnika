# v707: szczelina w ziemi pod Ręką umarłych, z rozpadliny portalu (rysunek od Sala): mniejsza, wyprostowana do poziomu, trawa i światło przygaszone, brzeg rozmyty w ziemię
import numpy as np
from PIL import Image, ImageFilter
im = Image.open('grafika/portal-rozpadlina.webp').convert('RGBA').rotate(-17, resample=Image.BICUBIC, expand=True); im = im.crop(im.getbbox())
A = np.asarray(im).astype(float); rgb, a = A[..., :3], A[..., 3] / 255
l = (rgb * [0.299, 0.587, 0.114]).sum(-1, keepdims=True); zimne = np.clip((rgb[..., 2:3] - rgb[..., 1:2]) / 25, 0, 1)   # fiolet z głębi portalu na czerń
rgb = l + (rgb - l) * 0.45; rgb = rgb * [1.0, 0.95, 0.88] * (1 - 0.75 * zimne)
H, W = a.shape; y, x = np.mgrid[0:H, 0:W]; e = np.hypot((x - W / 2) / (W / 2), (y - H / 2) / (H / 2)); ciemne = np.clip((70 - l[..., 0]) / 40, 0, 1)
a = a * np.clip((1.02 - e) / 0.35, 0, 1) ** np.where(ciemne > 0.5, 0.4, 1.3)
o = Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype('uint8')); o = o.resize((420, round(H * 420 / W)), Image.LANCZOS); o.save('grafika/reka-szczelina.webp', quality=90, method=6); print(o.size)
