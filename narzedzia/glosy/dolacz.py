# python3 dolacz.py <wynik.json z glosy.py> <folder mp3> "<opis wersji>" nazwa[=m] …   (z katalogu gry)
# Kopiuje mp3 do dzwiek/glos/ i dopisuje nazwy do GLOSY (dzwiek.js), czasy słów i długości (glosy-slowa.js). =m: kwestia idzie przez powiedz(), więc też GLOSY_MYSLI.
import sys, json, shutil
W = json.load(open(sys.argv[1], encoding='utf8')); opis = sys.argv[3]; N = [(a.split('=')[0], '=m' in a) for a in sys.argv[4:]]
def zm(p, pary):
    s = open(p, encoding='utf8', newline='').read()
    for a, b in pary: assert s.count(a) == 1, (p, a[:50], s.count(a)); s = s.replace(a, b)
    open(p, 'w', encoding='utf8', newline='').write(s)
for n, _ in N: shutil.copyfile(f'{sys.argv[2]}/{n}.mp3', f'dzwiek/glos/{n}.mp3')
q = lambda t: "'" + t.replace('\\', '\\\\').replace("'", "\\'") + "'"
zm('gra/dzwiek.js', [("export const GLOSY = new Set([\n", "export const GLOSY = new Set([\n  " + ', '.join(q(n) for n, _ in N) + f",   // {opis}\n")])
sl = ''.join(f"  {q(n)}: {json.dumps(W[n]['slowa'])},\n" for n, _ in N if W[n]['slowa']); my = ''.join(f"  {q(W[n]['tekst'])}: {q(n)},\n" for n, m in N if m)
par = [("export const SLOWA_GLOSU = {\n", f"export const SLOWA_GLOSU = {{\n  // {opis}\n{sl}"), ("export const DLUGOSC_GLOSU = {\n", f"export const DLUGOSC_GLOSU = {{\n  // {opis}\n  " + ', '.join(f"{q(n)}: {W[n]['dl']}" for n, _ in N) + ",\n")]
if my: par.append(("export const GLOSY_MYSLI = {\n", f"export const GLOSY_MYSLI = {{\n  // {opis}\n{my}"))
zm('gra/glosy-slowa.js', par); print('dołączone', len(N), 'bez podświetlania:', [n for n, _ in N if not W[n]['slowa']])
