# v590: klatki startowe do Google Flow (bohater siada na kłodzie). Zielone tło 1920 × 1080, bohater z arkuszy Sala, kłoda z wzoru chaty Polany, skala jak w grze.
# python3 -I narzedzia/bohater/klatki_flow_kloda.py <polana_chata_wzor-2x.png> <bohater_przewrot_gora.png> <bohater_siadanie.png> <folder wyniku>
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
WZ, TYL, PRZOD, OUT = sys.argv[1:5]
ZIEL = (0, 177, 64); SK = 6.45                       # piksele klatki na jednostkę świata (bohater ma około 600 pikseli)
def P(x, y): return ((1180+(x-1495)/0.8)*1.344, (712+(y-1355)/0.86)*1.344)
def kloda(a, b, wiel, k):
    c = Image.open(WZ).convert('RGB').crop([int(v) for v in P(*a)+P(*b)])
    w, h = round(c.width*0.8/1.344*SK), round(c.height*0.86/1.344*SK)
    m = Image.new('L', (w*2, h*2), 0); ImageDraw.Draw(m).polygon([(x/k/c.width*w*2, y/k/c.height*h*2) for x, y in wiel], fill=255)
    r = c.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(5, 90, 2)); r.putalpha(m.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2))); return r
def bohater(plik, ramka, lustro):
    c = Image.open(plik).convert('RGB').crop(ramka); a = np.asarray(c).astype(int)
    jasne = (a.max(2) > 88) & (a.max(2)-a.min(2) < 46)
    lab, n = nd.label(jasne); brzeg = set(lab[0])|set(lab[-1])|set(lab[:, 0])|set(lab[:, -1]); brzeg.discard(0)
    m = ~np.isin(lab, list(brzeg)); lab, n = nd.label(nd.binary_opening(m, iterations=1)); m = lab == 1+np.argmax(nd.sum(m, lab, range(1, n+1)))
    m = nd.binary_erosion(m, iterations=1); ys, xs = np.where(m)
    al = Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.8)); c.putalpha(al)
    c = c.crop((xs.min()-3, ys.min()-3, xs.max()+4, ys.max()+4)); s = 93*SK/(ys.max()-ys.min())
    c = c.resize((round(c.width*s), round(c.height*s)), Image.LANCZOS); print('bohater', c.size)
    return c.transpose(Image.FLIP_LEFT_RIGHT) if lustro else c
def sklad(nazwa, warstwy):
    t = Image.new('RGBA', (1920, 1080), ZIEL+(255,))
    for im, x, y in warstwy: t.alpha_composite(im, (round(x), round(y)))
    t.convert('RGB').save(f'{OUT}/{nazwa}.png')
k1 = kloda((1310, 1330), (1490, 1450), [(163,215),(165,190),(195,160),(240,148),(280,160),(345,210),(400,225),(460,265),(590,318),(620,345),(622,390),(600,425),(560,450),(525,448),(490,430),(480,450),(450,458),(420,445),(413,415),(390,395),(240,325),(215,333),(185,325),(172,300),(175,280),(163,250)], 750/302)
k2 = kloda((1490, 1260), (1650, 1360), [(223,110),(240,85),(300,48),(700,212),(728,230),(732,262),(715,305),(680,335),(650,338),(612,325),(600,350),(575,362),(540,350),(527,325),(530,300),(520,290),(325,205),(310,230),(285,238),(255,228),(238,205),(242,178),(225,155)], 750/269)
bt = bohater(TYL, (2420, 540, 2720, 1080), False); bp = bohater(PRZOD, (40, 520, 360, 1080), True)
def f(cx, dol, y0): return lambda x, y: (960+(x-cx)*SK, 780+(y-dol)*SK+y0)
g = f(1405, 1400, -60); x, y = g(1412, 1397); sklad('kloda_tylem_start', [(bt, x-bt.width/2, y-bt.height), (k1, *g(1310, 1330))])
g = f(1585, 1330, 0); x, y = g(1572, 1338); sklad('kloda_przodem_start', [(k2, *g(1490, 1260)), (bp, x-bp.width/2, y-bp.height)])
