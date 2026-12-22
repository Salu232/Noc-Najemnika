# v593: klatki startowe do Google Flow (przewrót i bieg w górę, w dół, w bok). Zielone tło 1920 × 1080, miecz na plecach, ten sam bohater co w spoczynku.
# python3 -I narzedzia/bohater/klatki_flow_ruch.py <bohater_przewrot_gora.png> <grafika/bohater-nowy-idle.png> <folder wyniku>
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
TYL, IDLE, OUT = sys.argv[1:4]
ZIEL = (0, 177, 64)
def tyl(ramka=(2420, 540, 2720, 1080)):
    c = Image.open(TYL).convert('RGB').crop(ramka); a = np.asarray(c).astype(int)
    jasne = (a.max(2) > 88) & (a.max(2)-a.min(2) < 46)
    lab, n = nd.label(jasne); brzeg = set(lab[0])|set(lab[-1])|set(lab[:, 0])|set(lab[:, -1]); brzeg.discard(0)
    m = ~np.isin(lab, list(brzeg)); lab, n = nd.label(nd.binary_opening(m, iterations=1)); m = lab == 1+np.argmax(nd.sum(m, lab, range(1, n+1)))
    m = nd.binary_erosion(m, iterations=1); c.putalpha(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8))); return c.crop(c.getbbox())
def idle():
    c = Image.open(IDLE).convert('RGBA').crop((0, 0, 256, 256)); a = np.asarray(c).copy()
    lab, n = nd.label(a[..., 3] > 40); g = 1+np.argmax(nd.sum(a[..., 3] > 40, lab, range(1, n+1))); a[~nd.binary_dilation(lab == g, iterations=2)] = 0
    # dziury w przezroczystości (naramiennik, futro): małe zamykamy i bierzemy kolor z najbliższego pełnego piksela
    zewn, _ = nd.label(a[..., 3] < 200); duze = np.isin(zewn, 1+np.where(nd.sum(zewn > 0, zewn, range(1, zewn.max()+1)) > 60)[0]); dz = (a[..., 3] < 200) & ~duze
    idx = nd.distance_transform_edt(a[..., 3] < 235, return_distances=False, return_indices=True); a[dz] = a[idx[0][dz], idx[1][dz]]; a[dz, 3] = 255
    c = Image.fromarray(a); return c.crop(c.getbbox())
def wys(c, h):
    # premultiplikacja, żeby przy powiększaniu nie wchodził kolor spod przezroczystości
    a = np.asarray(c).astype(float); a[..., :3] *= a[..., 3:]/255; s = h/c.height; roz = (round(c.width*s), round(h))
    k = [np.asarray(Image.fromarray(a[..., i].astype('float32')).resize(roz, Image.LANCZOS)) for i in range(4)]
    al = np.clip(k[3], 0, 255); rgb = [np.clip(k[i]/np.maximum(al, 1)*255, 0, 255) for i in range(3)]
    r = Image.fromarray(np.dstack(rgb+[al]).astype('uint8')); f = r.convert('RGB').filter(ImageFilter.UnsharpMask(3, 80, 2)); f.putalpha(r.getchannel('A')); return f
def zapisz(nazwa, c, h, cx, stopy):
    b = wys(c, h); t = Image.new('RGBA', (1920, 1080), ZIEL+(255,)); t.alpha_composite(b, (round(cx-b.width/2), round(stopy-b.height))); t.convert('RGB').save(f'{OUT}/{nazwa}.png'); print(nazwa, b.size)
t, i = tyl(), idle()
zapisz('przewrot_bok_start', i, 470, 420, 830)
zapisz('przewrot_gora_start', t, 440, 960, 1020)
zapisz('przewrot_dol_start', i, 470, 960, 540)
zapisz('bieg_bok_start', i, 640, 960, 900)
zapisz('bieg_gora_start', t, 610, 960, 900)
zapisz('bieg_dol_start', i, 640, 960, 900)
