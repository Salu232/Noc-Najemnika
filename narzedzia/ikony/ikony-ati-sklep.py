# v615: cztery ikony sklepu od Atiego (dzwonek, sidła, latarnia z błędnym ogniem, pęknięty talizman) do 160 × 160. Białe prześwity (uchwyt latarni) robią się przezroczyste.
# python3 -I narzedzia/ikony/ikony-ati-sklep.py <folder „nowe”> <folder wyniku>
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
WE, OUT = sys.argv[1:3]
for n, g in (('ikona_dzwonek', 'dzwonek'), ('ikona_sidla', 'sidla'), ('ikona_latarnia_ogien', 'latarnia-ogien'), ('ikona_pekniety_talizman', 'pekniety-talizman')):
    a = np.asarray(Image.open(f'{WE}/{n}.png').convert('RGBA')).copy()
    lab, k = nd.label((a[..., :3].min(2) > 243) & (a[..., 3] > 200)); r = nd.sum(lab > 0, lab, range(1, k+1)) if k else []
    b = np.isin(lab, [i+1 for i in range(k) if r[i] > 250]); a[nd.binary_dilation(b, iterations=2)] = 0; print(g, 'białych dziur', int(sum(x > 250 for x in r)))
    if g in ('dzwonek', 'sidla'): a[..., :3] = np.clip(255*(a[..., :3]/255)**.8*1.06, 0, 255)   # ciemne żelazo na ciemnym polu paska: odrobinę jaśniej
    f = a.astype(float); f[..., :3] *= f[..., 3:]/255; c = Image.fromarray(a); w, h = c.size; s = 150/max(w, h); roz = (round(w*s), round(h*s))
    p = [np.asarray(Image.fromarray(f[..., i].astype('float32')).resize(roz, Image.LANCZOS)) for i in range(4)]; al = np.clip(p[3], 0, 255)
    m = Image.fromarray(np.dstack([np.clip(p[i]/np.maximum(al, 1)*255, 0, 255) for i in range(3)]+[al]).astype('uint8'))
    t = Image.new('RGBA', (160, 160)); t.alpha_composite(m, ((160-roz[0])//2, (160-roz[1])//2)); t.save(f'{OUT}/{g}.webp', quality=92, method=6)
