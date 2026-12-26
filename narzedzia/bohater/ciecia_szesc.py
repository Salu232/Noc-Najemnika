# v742: klatki pchnięcia, cięcia od dołu i obrotu z pięciu arkuszy Gemini (wzory: manekin_piec.py). Układ 3 × 2, zielone tło.
# python3 ciecia_szesc.py <plan.json> <wynik.webp> [podglad.png]
# plan: {"skala": 2.0, "wielkosc": 1, "nizej": 10, "ton": [1.12, 1.15], "arkusze": [["pchDol", 105, "bok.jpeg", ["pb0", …6 kluczy]], …], "poprawki": {"pb0": [wielkość, dx, dy]}}
import sys, json, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
kat = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, kat)
import manekin_piec as mp; mc = mp.mc
import manekin_dobycie as md; mp.ZEST.update({'dob' + k.capitalize(): md.pozy(k) for k in md.KAM}); import manekin_chod_laduje as cl; mp.ZEST.update({'chod' + k.capitalize(): [{**q, 'm': cl.OSTRZE[k]} for q in cl.KROKI] for k in cl.KAM}); import manekin_blok as mb; mp.ZEST['blok'] = mb.BLOK; import manekin_bieg as bg; mp.ZEST.update({'bieg' + k.capitalize(): bg.pozy(k) for k in bg.KAM}); import manekin_bieg_plecy as bp; mp.ZEST.update({'plecy' + k.capitalize(): bp.pozy(k) for k in bg.KAM}); import manekin_akcje as ma; mp.ZEST.update({'akcje' + k.capitalize(): ma.pozy(k) for k in ma.KAM})   # v757: wyciąganie miecza zza pleców; v762: oberwanie, rzut, mikstura
import manekin_moce as mv; mp.ZEST.update({'moce' + k.capitalize(): mv.pozy(k) for k in mv.KAM})   # v763
import manekin_ognisko as mo; mp.ZEST.update({'ogn' + k.capitalize(): mo.POZY for k in mo.KAM})   # v765
import manekin_upadek as mu; mp.ZEST.update({'upa' + k.capitalize(): mu.pozy(k) for k in mu.KAM})   # v767
exec(open(kat+'/przewrot_gemini.py').read().split('plan = json.load')[0])   # klucz, pozy, skala z przewrotu
plan = json.load(open(sys.argv[1])); kl = []
def ton(im):
    g, k = plan.get('ton', [1, 1]); q = np.asarray(im).astype(float).copy(); v = (q[..., :3]/255)**g; q[..., :3] = np.clip((v-.22)*k+.22, 0, 1)*255; return Image.fromarray(q.round().astype('uint8'))
for zest, kam, plik, klucze in plan['arkusze']:
    A = pozy(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), plik))
    for i, n in enumerate(klucze):
        if not n: continue   # poza odrzucona
        mc.kamera(kam[i] if isinstance(kam, list) else kam); C = mc.czesci(mp.ZEST[zest][i])[0]; pk = np.array([c[0] for c in C]+[c[1] for c in C]); u, v = pk@mc.R0, pk@mc.G
        a, (x, y), kom = A[i]; s = plan['skala']*kom/640; ox = kom/2-s*(u.min()+u.max())/2; oy = kom/2+s*(v.min()+v.max())/2
        w, dx, dy = plan.get('poprawki', {}).get(n, [1, 0, 0]); z = CM/s*w*plan.get('wielkosc', 1); im = ton(skala(a, z)); kl.append((n, im, ((ox-x)*z-dx)/im.width, ((oy-y)*z-dy+plan.get('nizej', 0))/im.height))
X = 0; W = Image.new('RGBA', (sum(i.width+2 for _, i, _, _ in kl), max(i.height for _, i, _, _ in kl)+2)); o = {}
for n, im, ax, ay in kl: W.paste(im, (X, 0)); o[n] = [X, 0, im.width, im.height, round(ax, 4), round(ay, 4), 1]; X += im.width+2
W.save(sys.argv[2], quality=92, method=6, exact=False); print(json.dumps(o, separators=(',', ':')))
