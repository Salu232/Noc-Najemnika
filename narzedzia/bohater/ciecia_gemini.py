# v670: seria trzech cięć z póz narysowanych przez Gemini na wzór manekinów (manekin_ciecia.py). Zielone tło, układ 3 × 2.
# python3 ciecia_gemini.py <plan.json> <wynik.webp> [podglad.jpg]
# plan: {"kat": 105, "skala": 2.328, "klucz": "sb", "wielkosc": 1.07, "nizej": 10, "ton": [1.1, 1.2], "arkusze": {"A": "a.png", "B": "b.png"}, "poprawki": {"A0": [wielkość, dx, dy]}}
# Kotwica klatki to punkt na ziemi między stopami manekina (0, 0, 0): liczy się go z tej samej kamery, więc bohater nie pływa między klatkami, a wypad naprawdę idzie do przodu.
import sys, json, importlib.util, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
kat = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location('mc', kat+'/manekin_ciecia.py'); mc = importlib.util.module_from_spec(sp); sp.loader.exec_module(mc)
src = open(kat+'/przewrot_gemini.py').read().split('plan = json.load')[0]; exec(src)   # klucz, pozy, skala z przewrotu
plan = json.load(open(sys.argv[1])); mc.kamera(plan['kat']); kier = 'gora' if plan['kat'] < 70 else 'dol' if plan['kat'] > 125 else 'bok'
KOL = [('B', 0), ('A', 0), ('B', 1), ('A', 1), ('B', 2), ('A', 2), ('A', 3), ('B', 3), ('A', 4), ('B', 4), ('A', 5), ('B', 5)]   # kolejność w czasie
def ton(im):   # barwy jak w klatkach z filmów: ciemniejsze cienie i mocniejszy kontrast ([gamma, kontrast])
    g, k = plan.get('ton', [1, 1]); q = np.asarray(im).astype(float).copy(); v = (q[..., :3]/255)**g; q[..., :3] = np.clip((v-.22)*k+.22, 0, 1)*255; return Image.fromarray(q.round().astype('uint8'))
A = {n: pozy(p) for n, p in plan['arkusze'].items()}; kl = []
for n, i in KOL:
    q = (mc.A if n == 'A' else mc.B)[i]; q = {**q, 'm': mc.INACZEJ.get((kier, 'AB'.index(n), i), q['m'])}; C = mc.czesci(q)[0]; pk = np.array([c[0] for c in C]+[c[1] for c in C]); u, v = pk@mc.R0, pk@mc.G
    a, (x, y), kom = A[n][i]; s = plan['skala']*kom/640; ox = kom/2-s*(u.min()+u.max())/2; oy = kom/2+s*(v.min()+v.max())/2
    w, dx, dy = plan.get('poprawki', {}).get(n+str(i), [1, 0, 0]); z = CM/s*w*plan.get('wielkosc', 1); im = ton(skala(a, z)); kl.append((im, ((ox-x)*z-dx)/im.width, ((oy-y)*z-dy+plan.get('nizej', 0))/im.height))
X = 0; W = Image.new('RGBA', (sum(i.width+2 for i, _, _ in kl), max(i.height for i, _, _ in kl)+2)); o = {}
for j, (im, ax, ay) in enumerate(kl): W.paste(im, (X, 0)); o[plan['klucz']+str(j)] = [X, 0, im.width, im.height, round(ax, 4), round(ay, 4), 1]; X += im.width+2
W.save(sys.argv[2], quality=92, method=6, exact=False); print(W.size); print(json.dumps(o, separators=(',', ':')))
if len(sys.argv) > 3:
    P = Image.new('RGB', (330*6, 2*330), (74, 82, 72))
    for j, (im, ax, ay) in enumerate(kl):
        x0, y0 = 330*(j % 6), 330*(j//6); k = Image.new('RGB', (330, 330), (74, 82, 72) if j % 2 else (66, 74, 66)); k.paste(Image.new('RGB', (330, 1), (150, 90, 60)), (0, 290)); k.paste(Image.new('RGB', (1, 330), (150, 90, 60)), (140, 0)); k.paste(im, (int(140-ax*im.width), int(290-ay*im.height)), im); P.paste(k, (x0, y0))
    P.save(sys.argv[3], quality=88)
