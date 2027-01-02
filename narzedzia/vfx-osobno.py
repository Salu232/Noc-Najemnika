#!/usr/bin/env python3
# v780: paski efektów każdy w swoim pliku (grafika/vfx/paski/<nazwa>.webp), żeby karta graficzna dostawała tylko te, które naprawdę widać.
# Duże pakiety 1–5 zajmowały 217 MB pamięci na każdej mapie. Źródła: grafika/vfx/zrodla, a czego tam nie ma, z dawnego pakietu (bezstratnie).
# Uruchom raz z dawnym gra/pakiety-vfx.js (v779). Pakiet-6 (małe rekwizyty) zostaje, jak był.
import re, json, os, shutil
from PIL import Image
G = 'gra/pakiety-vfx.js'; P = json.loads(re.search(r'PASKI_VFX = (\{.*?\});?\s*$', open(G, encoding='utf8').read(), re.M | re.S)[1])
NIEUZYWANE = {'vfx-klatwa', 'vfx-rozplatanie', 'bohater-piolun-anim', 'vfx-blok-anim', 'vfx-klatwa-anim', 'vfx-wir-powietrza-anim', 'vfx-runa-anim12', 'droga-prosta', 'vfx-atak-specjalny', 'vfx-szarza', 'vfx-wir', 'oboz-poslanie', 'upior-idle-anim'}   # upiór ma swój plik upior-dym.webp
os.makedirs('grafika/vfx/paski', exist_ok=True); A = {}; N = {}
for n, (a, x, y, w, h, k) in P.items():
    if n in NIEUZYWANE: continue
    if a == 'pakiet-6': N[n] = [a, x, y, w, h, k]; continue
    z, d = f'grafika/vfx/zrodla/{n}.webp', f'grafika/vfx/paski/{n}.webp'
    if os.path.exists(z): shutil.copy(z, d)
    else:
        if a not in A: A[a] = Image.open(f'grafika/vfx/{a}.webp').convert('RGBA')
        A[a].crop((x, y, x + w, y + h)).save(d, lossless=True, method=6, exact=True)
    assert Image.open(d).size == (w, h), n
    N[n] = ['paski/' + n, 0, 0, w, h, k]
open(G, 'w', encoding='utf8').write('// Plik zrobiony przez narzedzia/vfx-osobno.py (v780). Nie poprawiaj ręcznie.\n// nazwa paska: [plik w grafika/vfx, x, y, szerokość, wysokość, klatki]\nexport const PASKI_VFX = ' + json.dumps(N, ensure_ascii=False) + ';\n')
print(len(N), sum(os.path.getsize('grafika/vfx/paski/' + f) for f in os.listdir('grafika/vfx/paski')) // 1000, 'kB')
