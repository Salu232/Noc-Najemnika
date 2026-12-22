# v589: bohater siedzący tyłem na kłodzie, złożony z klatki stojącej tyłem (bohater-nowy-unik-gora.png, klatka 8).
# Zostaje głowa, tułów, miecz i płaszcz; nogi i przedramiona są po drugiej stronie kłody. Strzępy płaszcza przesunięte wyżej, na kłodę.
# python3 -I narzedzia/bohater/siad_tyl.py grafika/bohater-nowy-unik-gora.png grafika/bohater-nowy-siad-tyl.png
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
W, H, N = 320, 256, 4                       # N: maski liczone cztery razy gęściej
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA').crop((7*W, 0, 8*W, H))).astype(float)
def maska(*wiel):
    m = Image.new('L', (W*N, H*N), 0); d = ImageDraw.Draw(m)
    for w in wiel: d.polygon([(x*N, y*N) for x, y in w], fill=255)
    return np.asarray(m.resize((W, H), Image.LANCZOS)).astype(float)/255
HEM = 34                                    # o tyle wyżej kończy się płaszcz
gora = maska([(100, 20), (215, 20), (215, 108), (203, 112), (197, 122), (190, 124), (186, 118), (181, 122), (181, 140), (127, 140), (127, 113), (118, 113), (112, 108), (100, 108)])
plaszcz = maska([(127, 106), (183, 106), (181, 130), (180, 150), (184, 196), (168, 197), (150, 201), (140, 201), (143, 187), (128, 181), (119, 184), (108, 166), (114, 150), (122, 134)])
miecz = maska([(148, 100), (162, 106), (160, 110), (122, 166), (108, 180), (107, 174), (118, 152), (140, 116)])
al = a[..., 3]/255
hem = np.zeros((H, W)); hem[:H-HEM] = (al*plaszcz)[HEM:]        # kształt strzępów podniesiony o HEM
prog = np.clip((np.arange(H)[:, None]-118)/14, 0, 1)
pl = al*plaszcz*(1-prog) + np.minimum(al*plaszcz, hem)*prog
m = np.maximum(np.maximum(al*gora*(np.arange(H)[:, None] < 141), pl), al*miecz)
rgb = a[..., :3].copy()
# ciemny obrys na nowej dolnej krawędzi i cień ku dołowi (płaszcz leży już w cieniu kłody)
im = Image.fromarray((m*255).astype('uint8')); wn = np.asarray(im.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))).astype(float)/255
y = np.arange(H)[:, None]; kr = np.clip((m-wn)*1.3, 0, 1)*(y > 112)
rgb *= (1-0.8*kr)[..., None]; rgb *= (1-0.28*np.clip((y-130)/35, 0, 1))[..., None]
Image.fromarray(np.dstack([rgb, m*255]).clip(0, 255).astype('uint8')).save(sys.argv[2], optimize=True)
