# v698 (Sal: duchy „jak płaskie wycinanki”): dół całunu rozwiany w strzępy, głębszy tusz w rdzeniu.
# Bierze klatki z gita (można puszczać wiele razy): python3 narzedzia/upior-rozwiany.py
import re, json, io, subprocess, numpy as np, cv2
from PIL import Image
BAZA = '9ef5814'; git = lambda p: np.asarray(Image.open(io.BytesIO(subprocess.check_output(['git', 'show', f'{BAZA}:{p}']))).convert('RGBA')).astype(np.float32).copy()
def rozwiej(p, od, do, ziarno, reszta):
    h, w = p.shape[:2]; r = np.random.default_rng(ziarno); v = np.arange(h)[:, None]/h*np.ones((1, w))
    s = cv2.GaussianBlur(cv2.resize(r.random((5, max(3, w//7))).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), 1.2)   # pionowe pasma
    s = (s-s.min())/(s.max()-s.min()+1e-5); q = np.clip((v-od)/(do-od), 0, 1); m = np.clip(1-q*1.45+(s-.5)*1.5*np.sqrt(q)*(q < 1), 0, 1); m = m*m*(3-2*m)
    p[..., 3] *= reszta+(1-reszta)*m
    lum = p[..., :3].mean(2, keepdims=True)/255; gora = np.clip(1-(v[..., None]-.1)/.8, 0, 1)
    p[..., :3] = np.clip(p[..., :3]*(0.6+0.46*np.clip(lum*2.4, 0, 1))*(1+.12*gora), 0, 255)                                              # ciemne głębiej, jasne krawędzie zostają
    return p
s = open('gra/klatki-wrogow.js', encoding='utf8').read(); i = s.find('"KLATKI"', s.find('"upior": {"SKALA"')); K = json.JSONDecoder().raw_decode(s[s.find('{', i):])[0]
a = git('grafika/upior.webp')
for n, k in K.items():
    if 'smierc' in n and int(re.findall(r'\d+', n)[-1]) > 20: continue                                                                    # śmierć sama się rozwiewa
    x, y, w, h = (int(k[q]) for q in 'xywh'); a[y:y+h, x:x+w] = rozwiej(a[y:y+h, x:x+w], .6, 1.0, 7, .04)
Image.fromarray(a.round().astype(np.uint8)).save('grafika/upior.webp', quality=92, method=6)
d = git('grafika/vfx/upior-dym.webp')
for k in range(d.shape[1]//256): d[:, k*256:k*256+256] = rozwiej(d[:, k*256:k*256+256], .5, .82, 11, .22)
Image.fromarray(d.round().astype(np.uint8)).save('grafika/vfx/upior-dym.webp', quality=92, method=6)
