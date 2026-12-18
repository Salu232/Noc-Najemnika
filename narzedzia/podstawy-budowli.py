# Podstawy budowli Kurhanu (v253, mapa w 2.5D, ustalenia z Atim 3 XII): podstawa bryły na ziemi w pikselach obrazu .webp.
# Z podstawy gra liczy zderzenia (wielokąty zamiast kółek), głębię każdego pionowego paska obrazu (przednia krawędź podstawy
# w miejscu paska) i cień rzucony na SE (rysowanie.js, swiat.js). Wszystko w obrazie poniżej przedniej krawędzi leży na ziemi.
# Domy: romb fundamentu L, P, R, T. Wykrywanie: dolny obrys płyty (najniższy pełny piksel w każdej kolumnie), dwie proste
# dopasowane RANSAC-iem (schody, beczki i kamienie przed płytą ich nie psują), P to przecięcie, L i R skrajne punkty na prostych,
# T = L + R − P. Mury: przednia krawędź A–B przy ziemi i grubość w głąb (wzdłuż drugiej osi izometrii).
# Wynik: gra/podstawy-budowli.js ({ nazwa: { w, h, p: [wielokąt, …] } }) i podgląd z narysowanymi podstawami.
#   python3 narzedzia/podstawy-budowli.py [podglad.png]
import sys, json, math
import numpy as np
from PIL import Image, ImageDraw

DOMY = ['dom-chata', 'dom-kupiec', 'dom-mlyn', 'dom-spalony', 'dom-stajnia', 'dom-zbrojownia',   # 12 domów miasta od Atiego (v2, 3 XII 14:10)
        'dom-kamienica', 'dom-karczma', 'dom-kosciol', 'dom-ratusz', 'dom-kuznia', 'dom-piekarnia',
        'ruiny-kosciol', 'ruiny-dom-2-omszaly', 'studnia']
# ręczne poprawki narożników (piksele .webp): {nazwa: {'L': (x, y), 'P': ..., 'R': ...}}
RECZNIE = {}

def wzdluz(a, k, t):                       # punkt a przesunięty o t pikseli w głąb, po prostej o nachyleniu k (w górę ekranu)
    d = math.hypot(1, k); return (a[0] - t / d * (1 if k > 0 else -1), a[1] - t * abs(k) / d)

def pas(a, b, t, kg):                      # pas muru: przednia krawędź a–b, grubość t w głąb po prostej o nachyleniu kg
    a2, b2 = wzdluz(a, kg, t), wzdluz(b, kg, t)
    return [a, b, b2, a2]

# mury z arkusza ruiny-mury-dlugie (Ati, 2 XII), odczytane z dolnego obrysu (ten plik, funkcja obrys):
#   mur-prosty i mur-wyrwa biegną „/” (nachylenie −0,61 i −0,64); grubość w głąb po drugiej osi (+0,58, w lewo-górę)
#   mur-wyrwa: przejście w gruzie między x 160 a 270 (na obrazie wyrwa jest węższa, ale gruz jest niski i da się po nim przejść)
#   mur-naroznik: narożnik wypukły (L, P, R płyty), ściany z tyłu płyty; mur-baszta: baszta na rombie i mur „/” w prawo
def mury():
    m = {}
    m['mur-prosty'] = [pas((40, 457), (444, 214), 70, 0.58)]
    m['mur-wyrwa'] = [pas((40, 461), (160, 384), 68, 0.58), pas((270, 314), (476, 182), 68, 0.58)]
    L, P, R = (2, 288), (288, 458), (586, 276)
    m['mur-naroznik'] = [pas(L, P, 110, -0.61), pas(P, R, 110, 0.59)]
    L, P, R = (2, 323), (224, 459), (466, 309)
    m['mur-baszta'] = [[L, P, R, (L[0] + R[0] - P[0], L[1] + R[1] - P[1])], pas((430, 245), (600, 142), 46, 0.58)]
    m['grobowiec'] = [[(60, 690), (390, 860), (1000, 555), (670, 385)]]   # v350: izometryczna bryła od Atiego, romb ścian bez schodów
    return m

def obrys(n):
    im = np.array(Image.open(f'grafika/kurhan/{n}.webp').convert('RGBA'))
    a = im[:, :, 3] > 200
    H, W = a.shape
    xs = np.arange(W); e = np.full(W, -1.0)
    for x in range(W):
        c = np.nonzero(a[:, x])[0]
        if len(c): e[x] = c.max()
    ok = e >= 0
    return xs[ok].astype(float), e[ok], W, H

def wykryj(n):
    X, Y, W, H = obrys(n)
    rng = np.random.default_rng(1)
    def ransac(zn):
        best = None
        for _ in range(4000):
            i, j = rng.choice(len(X), 2, replace=False)
            if abs(X[j] - X[i]) < 40: continue
            k = (Y[j] - Y[i]) / (X[j] - X[i])
            if not (0.45 < zn * k < 0.7): continue
            b = Y[i] - k * X[i]; inl = np.abs(Y - (k * X + b)) < 2.5
            if best is None or inl.sum() > best[2].sum(): best = (k, b, inl)
        k, b, inl = best; k, b = np.polyfit(X[inl], Y[inl], 1)
        return k, b, np.abs(Y - (k * X + b)) < 3
    k1, b1, in1 = ransac(1); k2, b2, in2 = ransac(-1)
    px = (b2 - b1) / (k1 - k2); P = (px, k1 * px + b1)
    xl = X[in1 & (X < px)].min(); xr = X[in2 & (X > px)].max()
    # płyta bywa lekko wygięta przy końcach (kościół: do 20 px nad prostą na ostatnich 160 px), więc od skrajnego punktu prostej
    # idziemy dalej na zewnątrz, póki dolny obrys trzyma się jej w pasie −25…+15 px (dziury do 6 kolumn przeskakujemy)
    E = dict(zip(X.astype(int), Y))
    def dalej(x, k, b, kier):
        ost, luka = x, 0
        while 0 <= x + kier < W:
            x += kier; y = E.get(x)
            if y is None or not (-25 <= y - (k * x + b) <= 15):
                luka += 1
                if luka > 6: break
                continue
            luka = 0; ost = x
        return ost
    xl = dalej(int(xl), k1, b1, -1); xr = dalej(int(xr), k2, b2, 1)
    return {'L': (xl, k1 * xl + b1), 'P': P, 'R': (xr, k2 * xr + b2)}

def main():
    wynik = {}
    for n in DOMY:
        d = wykryj(n); d.update(RECZNIE.get(n, {}))
        L, P, R = d['L'], d['P'], d['R']; T = (L[0] + R[0] - P[0], L[1] + R[1] - P[1])
        wynik[n] = [[L, P, R, T]]
    wynik.update(mury())
    out = {}
    for n, polys in wynik.items():
        w, h = Image.open(f'grafika/kurhan/{n}.webp').size
        out[n] = {'w': w, 'h': h, 'p': [[[round(x), round(y)] for x, y in p] for p in polys]}
    with open('gra/podstawy-budowli.js', 'w') as f:
        f.write('// Wygenerowane przez narzedzia/podstawy-budowli.py (v253): podstawy brył Kurhanu na ziemi, w pikselach obrazu .webp.\n')
        f.write('// w, h: rozmiar obrazu; p: wypukłe wielokąty (domy: romb L, P, R, T fundamentu; mury: pasy wzdłuż przedniej krawędzi).\n')
        f.write('export const PODSTAWY = {\n' + ',\n'.join(f'  {json.dumps(n)}: {json.dumps(v, separators=(",", ":"))}' for n, v in out.items()) + ',\n};\n')
    if len(sys.argv) > 1:
        S = 300; naz = list(out)
        cols = 5; rows = (len(naz) + cols - 1) // cols
        sheet = Image.new('RGB', (S * cols, S * rows), (60, 70, 60)); dr = ImageDraw.Draw(sheet)
        for i, n in enumerate(naz):
            im = Image.open(f'grafika/kurhan/{n}.webp').convert('RGBA'); k = S / max(im.size)
            im2 = im.resize((round(im.width * k), round(im.height * k))); x0, y0 = (i % cols) * S, (i // cols) * S
            sheet.paste(im2, (x0, y0), im2)
            for p in out[n]['p']:
                pts = [(x0 + x * k, y0 + y * k) for x, y in p]
                dr.line(pts + [pts[0]], fill=(255, 60, 60), width=2)
                for x, y in pts: dr.ellipse((x - 2, y - 2, x + 2, y + 2), fill=(255, 220, 0))
            dr.text((x0 + 4, y0 + 4), n, fill=(255, 255, 255))
        sheet.save(sys.argv[1])

main()
