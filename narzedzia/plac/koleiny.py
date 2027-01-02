# v560 (Sal: drogi z wzoru chaty „nie pasują”, wyglądały jak moro): pas KOLEIN, bez kolorów. Kolor daje kafel błota z gry (droga-k3a.png),
# a ten plik tylko mówi, gdzie są koleiny i woda: R = cień i kreska, G = nachylenie w poprzek drogi (0.5 = płasko), B = woda (stoi w najniższych miejscach).
# Układ jak na wzorze samotnej chaty: parę długich kolein, które się schodzą i rozchodzą, kałuże rzadkie i wyciągnięte wzdłuż kolein.
# Uruchomienie: python3 narzedzia/plac/koleiny.py grafika/kurhan/koleiny.webp podglad.png
import sys, os, numpy as np, cv2
W, H = 4096, 512; rng = np.random.default_rng(11)
fu, fv = np.fft.fftfreq(W)[None, :], np.fft.fftfreq(H)[:, None]
def szum(du, dv, ziarno=None):   # szum okresowy o długości korelacji du wzdłuż i dv w poprzek (px), znormalizowany do ok. ±1
    n = np.fft.fft2(rng.standard_normal((H, W))); n = np.fft.ifft2(n * np.exp(-2 * np.pi ** 2 * ((fu * du) ** 2 + (fv * dv) ** 2))).real; return (n - n.mean()) / n.std() / 2
def szum1(du): n = np.fft.ifft(np.fft.fft(rng.standard_normal(W)) * np.exp(-2 * np.pi ** 2 * (fu[0] * du) ** 2)).real; return (n - n.mean()) / n.std() / 2
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
Y = np.arange(H)[:, None] + szum(60, 26) * 3.2 + szum(14, 7) * 1.1     # drżenie ręki: żadna kreska nie jest idealnie gładka
h = szum(220, 60) * .16 + szum(70, 16) * .13 + szum(16, 6) * .05       # nierówne błoto
kreska = np.zeros((H, W)); bruzda = np.zeros((H, W))
#        środek  falowanie szer. głęb.  jak często znika
SLADY = [(.335, 12, 13, 1.0, -.9), (.665, 12, 13, 1.0, -.9), (.385, 26, 8, .62, -.1), (.615, 26, 8, .62, -.1), (.29, 22, 7, .5, .0), (.71, 22, 7, .5, .0), (.47, 40, 7, .42, .25), (.55, 44, 6, .38, .3), (.42, 34, 5, .34, .1), (.6, 34, 5, .34, .1)]
for c, fal, sz, gl, prog in SLADY:
    y0 = c * H + szum1(330) * fal * 1.6 + szum1(110) * fal * .35; sila = ss(prog - .35, prog + .35, szum1(210) * 1.5) if prog > -.5 else .72 + .28 * ss(-.4, .4, szum1(170)); w = sz * (1 + .28 * szum1(90))
    d = (Y - y0) / w; h -= np.exp(-d ** 2 * 1.1) * gl * sila; h += (np.exp(-(np.abs(d) - 1.75) ** 2 * 3.2)) * gl * .42 * sila   # rowek i wyciśnięty wał po bokach
    bruzda = np.maximum(bruzda, np.exp(-d ** 2 * .8) * gl * sila)
    for s in (-1, 1):   # kreska na skraju rowka, przerywana
        g = 1.7 * (1 + .5 * szum1(60)); przer = ss(-.35, .15, szum1(48) + sila - .55); kreska = np.maximum(kreska, np.exp(-((Y - y0 - s * w * 1.02) / g) ** 2) * sila * przer * (.55 + .45 * gl))
    if sz > 10:         # w szerokiej koleinie odcisk obręczy: dwie cienkie rysy
        for q in (-.38, .3): kreska = np.maximum(kreska, np.exp(-((Y - y0 - q * w) / 1.1) ** 2) * .5 * sila * ss(-.1, .3, szum1(70)))
rys = szum(120, 3.2); kreska = np.maximum(kreska, ss(.78, 1.05, rys) * .42 * ss(.1, .5, szum(260, 40) + .35))   # luźne pociągnięcia pędzla wzdłuż drogi
poziom = -.92 + .80 * ss(.38, .95, szum1(95) * 1.25 + szum1(28) * .10) + .16 * szum(60, 40)                          # poziom wody wzdłuż drogi: zwykle poniżej dna, miejscami wyżej
V = (np.arange(H)[:, None] / H - .5) * 2; glad = cv2.GaussianBlur(np.tile(h, (1, 3)), (0, 0), 3.0)[:, W:2 * W]
niz = glad + .55 * ss(.44, .62, np.abs(V)) + .20 * szum(30, 11) + .10 * szum(9, 5); woda = ss(-.02, .05, poziom - niz)
brzeg = np.clip(ss(-.13, -.02, poziom - niz) - woda, 0, 1)                                                     # mokra, ciemna obwódka
gv = np.gradient(cv2.GaussianBlur(np.tile(h, (1, 3)), (0, 0), 1.3)[:, W:2 * W], axis=0) * 5.2
R = np.clip(1 - .80 * kreska * (1 - woda) - .30 * np.clip(bruzda, 0, 1) - .10 * np.clip(-h, 0, 1) - .42 * brzeg, 0, 1); G = np.clip(.5 + .5 * np.tanh(gv) * (1 - woda), 0, 1); B = woda
o = np.dstack([B, G, R]); cv2.imwrite(sys.argv[1], (o * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88]); print('woda', round(float(woda[int(.2 * H):int(.8 * H)].mean()), 3), os.path.getsize(sys.argv[1]) // 1024, 'KB')
if len(sys.argv) > 2:
    b = cv2.imread(os.path.join(os.path.dirname(sys.argv[1]) or '.', 'droga-k3a.png'))[:, :, :3].astype(np.float32); b = np.tile(cv2.resize(b, (900, 900), interpolation=cv2.INTER_AREA), (1, 5, 1))[:H, :W]; m = cv2.GaussianBlur(b, (0, 0), 9)
    c = (b * .55 + m * .45) * (R * (1 + (G - .5) * .9))[..., None]; c = c * (1 - B[..., None]) + np.array([62, 58, 52.]) * (1 + .25 * szum(90, 24))[..., None] * B[..., None]
    al = ss(.80, .62, np.abs(V) + szum(40, 14) * .10)[..., None]; c = c * al + np.array([30, 36, 32.]) * (1 - al); p = np.clip(c * 1.5, 0, 255); cv2.imwrite(sys.argv[2], np.vstack([p[:, :W // 2], p[:, W // 2:]]))
