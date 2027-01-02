# python3 podmien.py <wynik.json z glosy.py> <folder mp3> [nazwa …]   (z katalogu gry; bez nazw: wszystkie z wyniku)
# Podmiana ISTNIEJĄCYCH nagrań (nowy głos tej samej postaci): mp3 w dzwiek/glos/, czasy słów i długości w glosy-slowa.js. Nazwy i teksty zostają.
# Nazwa, której jeszcze nie ma w GLOSY, nie jest ruszana: takie dołącza dolacz.py. Bez dopasowanych słów wpis czasów znika (napis bez podświetlania).
import sys, json, re, shutil
W = json.load(open(sys.argv[1], encoding='utf8')); N = sys.argv[3:] or list(W)
dz = open('gra/dzwiek.js', encoding='utf8', newline='').read(); p = 'gra/glosy-slowa.js'; s = open(p, encoding='utf8', newline='').read()
i = s.index('export const SLOWA_GLOSU = {'); j = s.index('\n}', i); k = s.index('export const DLUGOSC_GLOSU = {'); l = s.index('\n}', k)
assert i < j < k < l or k < l < i < j, 'inny układ pliku'
def czesc(a, b, f):
    global s; blok = s[a:b]; n = f(blok); s = s[:a] + n + s[b:]
nowe, bez = [], []
def slowa(b):
    for n in N:
        if f"'{n}'" not in dz: nowe.append(n); continue
        wz = re.compile(r"'" + re.escape(n) + r"': \[[^\]]*\]"); c = W[n]['slowa']; ile = len(wz.findall(b)); assert ile <= 1, (n, ile)
        if c: b = wz.sub(lambda m: f"'{n}': {json.dumps(c)}", b) if ile else b.replace('{\n', '{\n  ' + f"'{n}': {json.dumps(c)},\n", 1)
        else: bez.append(n); b = re.sub(r"[ \t]*'" + re.escape(n) + r"': \[[^\]]*\],[ \t]*\n?", '', b)
    return b
def dlugosc(b):
    for n in N:
        if n in nowe: continue
        wz = re.compile(r"'" + re.escape(n) + r"': [\d.]+"); ile = len(wz.findall(b)); assert ile <= 1, (n, ile)
        b = wz.sub(f"'{n}': {W[n]['dl']}", b) if ile else b.replace('{\n', '{\n  ' + f"'{n}': {W[n]['dl']},\n", 1)
    return b
for a, b, f in sorted([(i, j, slowa), (k, l, dlugosc)], reverse=True) if i > k else [(k, l, dlugosc), (i, j, slowa)]:
    if f is dlugosc and not nowe: nowe.extend(n for n in N if f"'{n}'" not in dz)
    czesc(a, b, f)
open(p, 'w', encoding='utf8', newline='').write(s); nowe = sorted(set(nowe))
for n in N:
    if n not in nowe: shutil.copyfile(f'{sys.argv[2]}/{n}.mp3', f'dzwiek/glos/{n}.mp3')
print('podmienione', len(N) - len(nowe), '| nie ma w grze (użyj dolacz.py):', nowe, '| bez podświetlania:', bez)
