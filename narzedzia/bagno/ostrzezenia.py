# v667: trująca maź Wiedźmy (kałuża) i dwa małe znaki ostrzegawcze nad bohaterem. Malowane tuszem jak reszta gry.
#   python3 narzedzia/bagno/ostrzezenia.py <katalog wyjściowy>
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
wy = sys.argv[1]; rng = np.random.default_rng(667); random.seed(667)

def szum(w, h, oktawy=((6, 1.0), (13, .5), (29, .28), (61, .16))):
    s = np.zeros((h, w))
    for n, a in oktawy:
        m = Image.fromarray((rng.random((max(2, round(n*h/w)), n))*255).astype('uint8')).resize((w, h), 3)
        s += np.asarray(m, float)/255*a
    s -= s.min(); return s/s.max()

def maz():
    W, H = 768, 496; yy, xx = np.mgrid[0:H, 0:W]; cx, cy = W/2, H/2
    a = np.arctan2((yy-cy)/(H/2), (xx-cx)/(W/2)); r = np.hypot((xx-cx)/(W/2), (yy-cy)/(H/2))
    fale = .83+.045*np.sin(3*a+.7)+.035*np.sin(5*a+2.1)+.028*np.sin(9*a+.4)+.02*np.sin(17*a+1.9)
    n = szum(W, H); d = fale+(n-.5)*.12-r                    # odległość od brzegu (dodatnia w środku)
    w = np.clip(d/.03, 0, 1)                                    # krycie
    n2 = szum(W, H, ((9, 1), (21, .6), (47, .4), (97, .25)))
    kol = np.zeros((H, W, 3))
    ciem, sred, jasn = np.array([22, 30, 10.]), np.array([74, 98, 26.]), np.array([150, 178, 52.])
    m = np.clip(.25+n2*.95-.35*np.clip(1-d*3.2, 0, 1), 0, 1)[..., None]
    kol[:] = ciem*(1-m)+sred*m
    pas = np.exp(-((d-.055)/.022)**2)*(.55+.6*n)               # jaśniejsza, nierówna krawędź pod czarnym konturem
    kol = kol*(1-np.clip(pas, 0, 1)[..., None])+jasn*np.clip(pas, 0, 1)[..., None]
    smugi = np.clip((np.sin((r*9+n2*5+a*1.2)*2.2)-.72)*3, 0, 1)*np.clip(d*5, 0, 1)*.55
    kol = kol*(1-smugi[..., None])+np.array([112, 140, 40.])*smugi[..., None]
    kont = np.exp(-((d-.012)/.013)**2)                         # czarny kontur jak w rycinach
    kol = kol*(1-.9*kont[..., None])
    im = Image.fromarray(np.dstack([np.clip(kol, 0, 255), w*255*(.80+.2*np.clip(d*6, 0, 1))]).astype('uint8'), 'RGBA')
    dr = ImageDraw.Draw(im, 'RGBA')
    for _ in range(26):                                         # pęcherze z cieniem i błyskiem
        k = random.random()*math.tau; q = math.sqrt(random.random())*.66; x = cx+math.cos(k)*q*W/2; y = cy+math.sin(k)*q*H/2; R = random.choice([5, 7, 9, 12, 16, 21])
        dr.ellipse([x-R*1.08, y-R*.78, x+R*1.08, y+R*.86], fill=(12, 17, 5, 235)); dr.ellipse([x-R*.86, y-R*.62, x+R*.86, y+R*.6], fill=(96, 122, 36, 245))
        dr.arc([x-R*.7, y-R*.5, x+R*.7, y+R*.5], 190, 300, fill=(206, 224, 120, 255), width=max(2, R//5)); dr.ellipse([x-R*.42, y-R*.36, x-R*.12, y-R*.14], fill=(236, 244, 176, 255))
    im = im.resize((W//2, H//2), Image.LANCZOS); im.save(f'{wy}/wiedzma-maz.webp', quality=86, method=6)

def znak(nazwa, ostrze, blask, plama):
    N = 384; c = N/2; im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    gl = Image.new('L', (N, N), 0); ImageDraw.Draw(gl).ellipse([c-128, c-140, c+128, c+140], fill=150); gl = gl.filter(ImageFilter.GaussianBlur(34))
    im.paste(Image.new('RGBA', (N, N), blask+(255,)), (0, 0), gl)
    m = Image.new('L', (N, N), 0); d = ImageDraw.Draw(m); pk = []
    for i in range(90):                                         # poszarpana plama tuszu
        a = i/90*math.tau; r = 1+.07*math.sin(3*a+1)+.05*math.sin(7*a+2)+random.uniform(-.045, .045)+(.16 if i % 13 == 4 else 0)
        pk.append((c+math.cos(a)*98*r, c+math.sin(a)*128*r))
    d.polygon(pk, fill=255)
    for _ in range(14): a = random.random()*math.tau; q = random.uniform(1.12, 1.3); R = random.uniform(3, 7); d.ellipse([c+math.cos(a)*98*q-R, c+math.sin(a)*128*q-R, c+math.cos(a)*98*q+R, c+math.sin(a)*128*q+R], fill=255)
    im.paste(Image.new('RGBA', (N, N), plama+(255,)), (0, 0), m.filter(ImageFilter.GaussianBlur(1.2)))
    d = ImageDraw.Draw(im, 'RGBA'); ob = tuple(int(v*.36) for v in ostrze)
    if nazwa == 'znak-blok':                                    # v669: tarcza z ćwiekami i rysą po ciosie
        t = [(c-58, 84), (c, 66), (c+58, 84), (c+55, 190), (c+34, 246), (c, 284), (c-34, 246), (c-55, 190)]; d.polygon(t, fill=ostrze+(255,)); d.polygon([(c, 66), (c+58, 84), (c+55, 190), (c+34, 246), (c, 284)], fill=ob+(120,))
        d.line(t+[t[0]], fill=ob+(255,), width=9, joint='curve'); d.line([(c, 78), (c, 270)], fill=ob+(235,), width=6); d.line([(c-50, 150), (c+50, 150)], fill=ob+(235,), width=6)
        for x, y in ((-34, 112), (34, 112), (-32, 190), (32, 190)): d.ellipse([c+x-7, y-7, c+x+7, y+7], fill=ob+(255,))
        d.line([(c-44, 214), (c-6, 118), (c+4, 96)], fill=plama+(200,), width=5)
    else:
        miecz = [(c, 292-20), (c-37, 250-34), (c-31, 118), (c-25, 100), (c+25, 100), (c+31, 118), (c+37, 250-34)]   # wykrzyknik: klinga sztychem w dół
        miecz = [(x, y-14) for x, y in miecz]; d.polygon(miecz, fill=ostrze+(255,))
        d.polygon([miecz[0], miecz[1], miecz[2], miecz[3], (c, 86)], fill=ob+(150,))
        for k in range(9): y = 104+k*15; d.line([(c+6, y), (c+22, y+9)], fill=ob+(95,), width=3)
        d.line([(c, 90), (c, 246)], fill=ob+(230,), width=4); d.polygon([(c-58, 94), (c+58, 94), (c+48, 74), (c-48, 74)], fill=ostrze+(255,)); d.line([(c-56, 93), (c+56, 93)], fill=ob+(255,), width=4)
        d.ellipse([c-23, 272, c+23, 318], fill=ostrze+(255,))
    im.resize((128, 128), Image.LANCZOS).save(f'{wy}/{nazwa}.webp', quality=92, method=6)

maz(); znak('znak-unik', (238, 214, 170), (196, 40, 20), (44, 8, 6)); znak('znak-trucizna', (214, 232, 140), (110, 160, 40), (18, 28, 8))
znak('znak-blok', (214, 222, 232), (84, 130, 196), (14, 24, 40))   # v669
