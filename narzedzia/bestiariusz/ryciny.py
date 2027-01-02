"""v719: ryciny potworów do Bestiariusza w Księdze: jedna klatka z arkusza gry, wyostrzona i zabarwiona jak tusz na pergaminie."""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
# typ: (arkusz, środek klatki jako ułamek szerokości i wysokości arkusza)
W = {'ghul': ('ghul.webp', .03, .545), 'bestia': ('bestia.webp', .385, .06), 'wiedzma': ('guslarz-polana.png', .87, .5), 'kolos': ('kolos-nowy.png', .468, .5),
     'topielec': ('topielec.webp', .955, .1), 'utopiec': ('utopiec.webp', .94, .3), 'pelzacz': ('pelzacz.webp', .4, .06), 'upior': ('upior.webp', .86, .62),
     'umarlak': ('umarlak.webp', .05, .1), 'posag': ('posag.webp', .56, .06), 'szermierz': ('szermierz.webp', .055, .06), 'calunnik': ('kopiec-calunnik.webp', .3, .62)}
for typ, (plik, fx, fy) in W.items():
    im = Image.open('grafika/' + plik).convert('RGBA'); a = np.array(im); m = a[..., 3] > 90
    L, n = nd.label(m); S = nd.find_objects(L); H, Wd = m.shape
    pole = [(q[0].stop - q[0].start) * (q[1].stop - q[1].start) for q in S]; sred = np.median([v for v in pole if v > 2500])
    best = min((k for k in range(n) if .6 * sred < pole[k] < 1.7 * sred and S[k][0].start > 0), key=lambda k: ((S[k][1].start + S[k][1].stop) / 2 - fx * Wd) ** 2 + ((S[k][0].start + S[k][0].stop) / 2 - fy * H) ** 2)
    c = a[S[best]].copy(); c[..., 3][L[S[best]] != best + 1] = 0
    c = Image.fromarray(c); k = min(420 / c.width, 380 / c.height); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
    x = np.array(c).astype(float); al = x[..., 3] / 255; l = (x[..., :3] @ [.3, .59, .11]); z = l[al > .6]; lo, hi = np.percentile(z, 3), np.percentile(z, 97); l = np.clip((l - lo) / (hi - lo + 1), 0, 1) ** .8
    l = np.array(Image.fromarray((l * 255).astype('uint8')).filter(ImageFilter.UnsharpMask(3, 130, 2))) / 255.
    ciemny, jasny = np.array([30, 17, 10.]), np.array([186, 150, 104.]); rgb = ciemny + (jasny - ciemny) * l[..., None]
    kr = np.clip((al - .35) / .4, 0, 1); o = np.dstack([rgb, kr * (255 - 70 * l)]).astype('uint8')
    tlo = Image.new('RGBA', (440, 400)); g = Image.fromarray(o); tlo.paste(g, ((440 - g.width) // 2, 392 - g.height)); tlo.save(f'grafika/ui/bestia-{typ}.webp', quality=84)
