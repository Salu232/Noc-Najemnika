# v625 (ECHA_SNY_WYBORY §2): rekwizyty do trzech wyborów, złożone z grafik, które już są w grze (bez nowych źródeł).
# grafika/bagno/czolno-czlowiek.webp, czolno-czlowiek-pusto.webp (nakładka na bagno-czolno.png, to samo płótno), grafika/kurhan/kopczyk.webp, grafika/polana/miska-srebro.webp, miska-pusta.webp, miska-swieca.webp
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import os
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'grafika')
o = lambda p: Image.open(os.path.join(G, p)).convert('RGBA')
def wytnij(im, pol, pioro=1.2):
    m = Image.new('L', (im.width * 4, im.height * 4), 0); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in pol], fill=255)
    m = m.resize(im.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(pioro)); r = im.copy(); r.putalpha(ImageChops.multiply(im.getchannel('A'), m)); return r
def zapisz(im, p, q=88): im.save(os.path.join(G, p), quality=q, method=6); print(p, im.size, os.path.getsize(os.path.join(G, p)))

# --- człowiek w czółnie
sz = o('kurhan/szkielet.webp'); lodz = o('bagno-czolno.png')
CIALO = [(177,128),(174,104),(182,87),(200,78),(219,84),(228,102),(230,122),(233,132),(221,142),(217,150),(238,155),(252,168),(258,190),(247,202),(251,225),(257,240),(249,262),(238,282),(224,276),(228,252),(200,268),(170,270),(140,262),(131,250),(123,262),(124,284),(110,293),(95,282),(97,262),(117,255),(130,238),(146,212),(153,196),(150,176),(157,160),(172,152),(184,150),(178,139)]
SAKWA = [(240,266),(262,256),(290,254),(304,276),(316,292),(310,308),(286,315),(256,312),(242,300),(246,282)]
DLON = [(204,288),(222,276),(234,282),(230,298),(216,316),(198,312)]
K = 0.8; dx, dy = 168, 176
def wklej(cel, im, k, ox, oy, px, py, obrot=0):   # punkt (ox, oy) źródła trafia w (px, py)
    m = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    if obrot: m = m.rotate(obrot, Image.BICUBIC, center=(ox * k, oy * k))
    w = Image.new('RGBA', cel.size, (0, 0, 0, 0)); w.paste(m, (round(px - ox * k), round(py - oy * k))); return Image.alpha_composite(cel, w)
def czlowiek(z_sakwa):
    c = Image.new('RGBA', lodz.size, (0, 0, 0, 0)); c = wklej(c, wytnij(sz, CIALO), K, 195, 262, dx, dy)
    if z_sakwa: c = wklej(c, wytnij(sz, SAKWA), 0.72, 278, 286, 214, 142); c = wklej(c, wytnij(sz, DLON), K, 216, 296, 206, 128, 18)
    # burta z przodu zasłania ciało od pasa w dół, prawa dłoń leży na niej
    burta = Image.new('L', lodz.size, 255); d = ImageDraw.Draw(burta)
    d.polygon([(0,166),(40,172),(90,172),(150,170),(176,176),(204,160),(240,150),(262,131),(300,118),(430,60),(430,256),(0,256)], fill=0)
    d.ellipse((78,160,112,204), fill=255); burta = burta.filter(ImageFilter.GaussianBlur(0.9))
    c.putalpha(ImageChops.multiply(c.getchannel('A'), burta)); r, g, b, a = c.split()
    zi = Image.merge('RGB', (r.point(lambda v: int(v * 0.74)), g.point(lambda v: int(v * 0.8)), b.point(lambda v: int(v * 0.72)))); zi.putalpha(a); return zi
for p, s in (('bagno/czolno-czlowiek.webp', True), ('bagno/czolno-czlowiek-pusto.webp', False)): zapisz(czlowiek(s), p)

# --- kopczyk ziemi (płytki grób)
m = o('mogila_rozkopana.png'); k = wytnij(m, [(150,112),(166,92),(196,82),(232,74),(262,82),(300,92),(336,112),(368,142),(376,162),(340,166),(300,152),(236,146),(190,128)], 2.2).crop((140, 66, 384, 176))
zapisz(k, 'kurhan/kopczyk.webp')

# --- miska pod kapliczką (8 pikseli na 1 piksel świata, potem w dół do 4)
W, H = 256, 176; sk = o('kurhan/skrzynia-otwarta.webp'); monety = sk.crop((92, 128, 214, 206))
def miska(srebro, swieca):
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); T = (24, 18, 14, 255)
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(c).ellipse((26, 132, 236, 172), fill=(0, 0, 0, 120)); im = Image.alpha_composite(im, c.filter(ImageFilter.GaussianBlur(7))); d = ImageDraw.Draw(im)
    d.polygon([(30, 104), (44, 134), (74, 156), (128, 162), (182, 156), (212, 134), (226, 104)], fill=(96, 62, 42, 255), outline=T)
    for i, (x0, x1, kol) in enumerate(((36, 92, (128, 86, 58)), (52, 74, (150, 104, 72)), (176, 214, (66, 43, 30)))): d.polygon([(x0, 112), (x1, 114), (x1 + (10 if i < 2 else -22), 152 if i < 2 else 138), (x0 + (22 if i < 2 else -8), 138 if i < 2 else 156)], fill=kol + (255,))
    d.ellipse((28, 78, 228, 130), fill=(120, 80, 55, 255), outline=T, width=5); d.ellipse((42, 86, 214, 124), fill=(38, 25, 18, 255), outline=T, width=4)
    if srebro:
        q = monety.resize((168, 60), Image.LANCZOS); mk = Image.new('L', (168, 60), 0); ImageDraw.Draw(mk).ellipse((2, 4, 166, 58), fill=255)
        q = Image.merge('RGBA', [k.point(lambda v, f=f: int(v * f)) for k, f in zip(q.convert('RGB').split(), (0.66, 0.68, 0.72))] + [ImageChops.multiply(q.getchannel('A'), mk.filter(ImageFilter.GaussianBlur(2)))]); w = Image.new('RGBA', (W, H), (0, 0, 0, 0)); w.paste(q, (44, 72)); im = Image.alpha_composite(im, w); d = ImageDraw.Draw(im)
    d.arc((28, 78, 228, 130), 0, 180, fill=(150, 106, 76, 255), width=5); d.line([(70, 128), (62, 148), (74, 154)], fill=(40, 26, 18, 255), width=3)
    if swieca:   # świeca dostawiona obok miski
        d.polygon([(226, 84), (246, 84), (248, 150), (224, 150)], fill=(196, 178, 140, 255), outline=T); d.polygon([(238, 86), (246, 86), (248, 148), (239, 148)], fill=(140, 120, 90, 255)); d.ellipse((224, 78, 248, 91), fill=(226, 208, 168, 255), outline=T, width=3); d.line([(236, 84), (236, 71)], fill=(20, 14, 10, 255), width=4)
    r, g, b, a = im.split(); im = Image.merge('RGBA', (r.point(lambda v: int(v * 0.8)), g.point(lambda v: int(v * 0.84)), b.point(lambda v: int(v * 0.88)), a))   # przygaszone jak cała kapliczka
    return im.resize((W // 2, H // 2), Image.LANCZOS)
zapisz(miska(True, False), 'polana/miska-srebro.webp', 92); zapisz(miska(False, False), 'polana/miska-pusta.webp', 92); zapisz(miska(True, True), 'polana/miska-swieca.webp', 92)
