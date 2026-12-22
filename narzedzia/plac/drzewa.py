# Drzewa Kurhanu (v553): z naszych gotowych grafik robi wersje pod wzory Sala (szikce map): kora szaro-brązowa i chłodna jak na A1/B7/B8,
# mech na nasadzie, końce korzeni rozpuszczone w ziemi, u stóp cień i nocna mgła. Do tego podłoże pod drzewo (ziemia, mech, liście).
# użycie: python3 narzedzia/plac/drzewa.py <katalog gry> <katalog wyjściowy>
import sys, json
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom
G, OUT = sys.argv[1], sys.argv[2]
ARK = [[71, 17, 369, 479], [605, 16, 325, 480], [1110, 16, 340, 480]]
# nazwa: plik, wycinek, środek pnia ax, linia ziemi ay, kora (R, G, B średniej), kontrast, zieleń liści zostaje, mech, korzenie znikają
D = {
    'las-dab':      ('grafika/bagno-dab-dziuplasty.png', None, .518, .87, (76, 69, 56), .92, 0, .75),
    'las-suchy':    ('grafika/bagno-dab.png', None, .50, .87, (70, 65, 55), .92, 0, .65),
    'las-mech':     ('grafika/bagno-martwe-mech.png', None, .495, .87, (73, 67, 54), .92, 0, .8),
    'las-wierzba':  ('grafika/bagno-wierzba.png', None, .50, .87, (60, 62, 46), .95, .8, .7),
    'las-olcha':    ('grafika/bagno-olcha.png', None, .62, .87, (62, 60, 46), .92, .75, .8),
    'las-swierk':   ('grafika/zrodla/drzewo_swierk.png', None, .5, .90, (38, 47, 44), 1.0, .4, .5),
    'las-zlamany':  ('grafika/bagno-swierk-zlamany.png', None, .537, .87, (66, 59, 48), .85, .6, .55),
    'las-kikut':    ('grafika/kurhan/drzewa.webp', ARK[2], .547, .95, (62, 57, 47), .95, 0, .8),
    'las-osmalony': ('grafika/bagno-swierk-zlamany.png', None, .537, .87, (44, 41, 39), .75, 0, 0),
}
def szum(h, w, sk, ziarno):
    r = np.random.default_rng(ziarno); a = np.zeros((h, w))
    for s, k in ((sk, 1), (sk / 2, .5), (sk / 4, .25)):
        g = r.random((int(h / s) + 3, int(w / s) + 3)); z = zoom(g, (h / (g.shape[0] - 1), w / (g.shape[1] - 1)), order=1)[:h, :w]
        a[:z.shape[0], :z.shape[1]] += z * k
    a -= a.min(); return a / a.max()
gl = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
wyn = {}
for nr, (n, (plik, wyc, ax, ay, kora, kontr, liscie, mech)) in enumerate(D.items()):
    im = Image.open(f'{G}/{plik}').convert('RGBA')
    if wyc: im = im.crop((wyc[0], wyc[1], wyc[0] + wyc[2], wyc[1] + wyc[3]))
    bb = im.getbbox(); W0, H0 = im.size; im = im.crop(bb); ax = (ax * W0 - bb[0]) / im.width; ay = (ay * H0 - bb[1]) / im.height
    if im.height > 560: im = im.resize((round(im.width * 560 / im.height), 560), Image.LANCZOS)
    a = np.asarray(im).astype(float); rgb, al = a[..., :3], a[..., 3] / 255; h, w = al.shape
    L = rgb @ [.3, .59, .11]; m = al > .6
    ziel = np.clip((rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2]) + 2) / 14, 0, 1); ziel = gaussian_filter(ziel, 1.2)
    # jasność: ścięte światła (białe złamania), średnia taka jak kora na wzorze
    q = np.quantile(L[m], .9); L2 = np.where(L > q, q + (L - q) * .28, L); sr = L2[m & (L2 > 25)].mean(); cel = np.dot(kora, [.3, .59, .11])
    L2 = cel + (L2 - sr) * kontr * (cel / sr) ; L2 = np.clip(L2, 6, 255)
    kol = np.array(kora) / cel; sw = np.clip(L2 / (cel * 1.6), 0, 1)[..., None]
    baza = L2[..., None] * (kol * (.35 + .65 * sw) + np.array([.80, .96, 1.18]) * (.65 - .65 * sw))   # cień chłodny, światło w kolorze kory
    if liscie:   # liście: zieleń zgaszona, ta sama jasność co kora
        zl = L2[..., None] * np.array([.80, 1.05, .82]); k = (ziel * liscie)[..., None]; baza = baza * (1 - k) + zl * k
    yy, xx = np.mgrid[0:h, 0:w]; t = yy / h
    if mech:   # mech od ziemi w górę pnia, płatami, na jaśniejszych miejscach
        k = gl(t, .50, .86) * gl(szum(h, w, 34, nr + 3), .26, .52) * gl(L2, cel * .35, cel * .95) * min(1, mech * 1.2)
        baza = baza * (1 - k[..., None]) + L2[..., None] * np.array([.80, 1.02, .52]) * k[..., None]
    # głębia: dół ciemnieje od ziemi, korona chłodniejsza i trochę ciemniejsza
    baza *= (1 - .34 * gl(t, ay - .10, 1.0))[..., None]
    k = .20 * (1 - gl(t, .0, .55)); baza = baza * (1 - k[..., None]) + np.array([38, 46, 54]) * k[..., None]
    # końce korzeni wchodzą w ziemię: im niżej i im dalej od pnia, tym mniej widać, z postrzępioną granicą
    bok = np.abs(xx / w - ax) * 2; gr = 1.0 - .13 * np.clip(bok, 0, 1) + (szum(h, w, 15, nr + 40) - .5) * .10
    znik = 1 - gl(t, gr - .075, gr + .01); al2 = al * znik
    out = np.dstack([np.clip(baza, 0, 255), al2 * 255]).round().astype(np.uint8)
    Image.fromarray(out).save(f'{OUT}/{n}.webp', quality=88, method=6, exact=False)
    wyn[n] = [round(ax, 3), round(ay, 3), w, h]
# podłoże: ciemna ziemia z mchem i drobną trawą, brzeg postrzępiony; 2 odmiany w jednym pliku
kaf = []
for z in (1, 2):
    h, w = 200, 460; yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2)); s1, s2, s3 = szum(h, w, 60, z), szum(h, w, 18, z + 9), szum(h, w, 5, z + 19)
    al = (1 - gl(r + (s1 - .5) * .5 + (s2 - .5) * .25, .30, .92)) * .92
    k = gl(s1 * .6 + s2 * .4, .42, .62)[..., None]; ziem, zie = np.array([50, 46, 38]), np.array([52, 62, 38])
    c = (ziem * (1 - k) + zie * k) * (.62 + .55 * s3[..., None] + .15 * s2[..., None]) * (.62 + .38 * gl(r, .05, .6))[..., None]
    a = np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8); im = Image.fromarray(a)
    rr = np.random.default_rng(z + 70); from PIL import ImageDraw; d = ImageDraw.Draw(im)
    for _ in range(260):   # źdźbła
        x, y = rr.random() * w, rr.random() * h; q = np.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2))
        if not .22 < q < .78: continue
        dl = 5 + rr.random() * 9; b = .7 + rr.random() * .6; d.line([(x, y), (x + (rr.random() - .5) * 7, y - dl)], fill=(int(58 * b), int(68 * b), int(42 * b), int(200 * (1 - q * .7))), width=1)
    kaf.append(im)
o = Image.new('RGBA', (460, 400)); o.paste(kaf[0], (0, 0)); o.paste(kaf[1], (0, 200)); o.save(f'{OUT}/las-podloze.webp', quality=88, method=6)
# mgła między drzewami: 6 kłębów Sala (nowe/03_kurhan/mgla-kleby.png, czarne tło → przezroczystość), pas 6 × 340 × 130
if len(sys.argv) > 3:
    m = np.asarray(Image.open(sys.argv[3]).convert('RGB')).astype(float).max(2); H, W = m.shape; o = Image.new('RGBA', (340 * 6, 130))
    for i in range(6):
        x0, y0 = i % 3 * W // 3, i // 3 * H // 2; k = m[y0:y0 + H // 2, x0:x0 + W // 3]; k = np.clip((k - 7) / 175, 0, 1); ys, xs = np.where(k > .04)
        k = k[max(0, ys.min() - 6):ys.max() + 6, max(0, xs.min() - 6):xs.max() + 6]; a = Image.fromarray((k * 255).astype(np.uint8)).resize((340, 130), Image.LANCZOS)
        a = Image.merge('RGBA', [Image.new('L', a.size, 255)] * 3 + [a]); o.paste(a, (340 * i, 0))
    o.save(f'{OUT}/las-mgla.webp', quality=86, method=6)
print(json.dumps(wyn))
