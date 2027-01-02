# Skleja wz-*.json w gra/rozdzialy/kurhan-wzorce.js. Użycie: python3 wzorce-js.py [--mapa polana] <katalog z json> <id> [<id> ...]   (v585: --mapa: gra/rozdzialy/<mapa>-wzorce.js)
import sys, json, re, os
MAPA = 'kurhan'
if sys.argv[1] == '--mapa': MAPA = sys.argv[2]; del sys.argv[1:3]
D, P = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), f'../../gra/rozdzialy/{MAPA}-wzorce.js')
W = {}
if os.path.exists(P):
    for l in open(P, encoding='utf8'):
        m = re.match(r'  (\{"id":.*\}),$', l.rstrip('\n'))
        if m: q = json.loads(m[1]); W[q['id']] = q
for i in sys.argv[2:]: W[i] = json.load(open(f'{D}/wz-{i}.json'))
W = dict(sorted(W.items(), key=lambda q: {'jezioro': 0, 'mlyn': 1, 'mostek': 2}.get(q[0], 3)))   # v563: mostek leży pod brzegiem Grobowca, v564: jezioro pod ujściem strumienia, v565: młyn na brzegu jeziora
open(P, 'w', encoding='utf8', newline='\n').write('// Plik z narzędzia (narzedzia/plac/wzorzec.py + wzorce-js.py), nie edytować ręcznie. Lokacje przeniesione 1:1 z wzorców Sala:\n// tło (rys), paski zasłon [ax, ay, w, h, x, y, głębia], ściany [x0, y0, x1, y1, grubość], koła [x, y, r], wielokąty, światła [x, y ziemi, wysokość ognia, siła], mgły.\n// v555: ósma liczba paska to numer wnętrza (wnetrza: wielokąt i przezroczystość, gdy ktoś jest w środku), gestosc: mapa żywej mgły (mgla.js).\nexport default [\n' + ''.join('  ' + json.dumps(W[k], separators=(',', ':')) + ',\n' for k in W) + '];\n'); print(P, list(W))
