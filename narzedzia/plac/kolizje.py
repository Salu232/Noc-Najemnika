# Przepisuje same kolizje (sciany, kola, wielokaty) z <id>.json do gra/rozdzialy/kurhan-wzorce.js, bez ruszania obrazków. Użycie: python3 kolizje.py [<id> ...] (bez id: wszystkie)
# Punkty w pikselach opisu, promienie i grubości w jednostkach świata, ten sam przelicznik co w wzorzec.py.
import sys, json, re, os
D = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(D, '../../gra/rozdzialy/kurhan-wzorce.js'); T = open(P, encoding='utf8', newline='').read().split('\n'); n = 0
for i, l in enumerate(T):
    m = re.match(r'  (\{"id":.*\}),$', l)
    if not m: continue
    q = json.loads(m[1]); O = json.load(open(f"{D}/{q['id']}.json", encoding='utf8'))
    if sys.argv[1:] and q['id'] not in sys.argv[1:]: continue
    s, w = O['srodek'], O['swiat']; f = lambda p: [round(w[0] + (p[0] - s[0]) * O['skX'], 1), round(w[1] + (p[1] - s[1]) * O['skY'], 1)]
    q['sciany'] = [[*f(k[:2]), *f(k[2:4]), k[4]] for k in O.get('sciany', [])]; q['kola'] = [[*f(k[:2]), k[2]] for k in O.get('kola', [])]; q['wielokaty'] = [[f(p) for p in k] for k in O.get('wielokaty', [])]
    if json.dumps(json.loads(m[1])) != json.dumps(q): T[i] = '  ' + json.dumps(q, ensure_ascii=False, separators=(',', ':')) + ','; n += 1; print(q['id'], 'ściany', len(q['sciany']), 'koła', len(q['kola']), 'wielokąty', len(q['wielokaty']))
open(P, 'w', encoding='utf8', newline='').write('\n'.join(T)); print('zmienione lokacje:', n)
