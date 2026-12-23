# python3 podmien.py <folder mp3> <wynik.json> [<wynik2.json> …]   (z katalogu gry): nowe pliki dla kwestii, które już są w grze: mp3, czasy słów, długości, a gdy zmienił się tekst, też klucz w GLOSY_MYSLI
import sys, json, re, shutil
p = 'gra/glosy-slowa.js'; s = open(p, encoding='utf8', newline='').read(); W = {}
for f in sys.argv[2:]: W.update(json.load(open(f, encoding='utf8')))
q = lambda t: "'" + t.replace('\\', '\\\\').replace("'", "\\'") + "'"
for n, w in W.items():
    assert w['slowa'] and w['koszt'] < 0.35, (n, w['koszt'], w['slyszy'])
    N = re.escape(n)
    s, a = re.subn(rf"^(\s*)'{N}': \[[^\]]*\]", lambda m: f"{m[1]}'{n}': {json.dumps(w['slowa'])}", s, flags=re.M)
    if not a: s = s.replace("export const SLOWA_GLOSU = {\n", f"export const SLOWA_GLOSU = {{\n  '{n}': {json.dumps(w['slowa'])},\n", 1)
    s, b = re.subn(rf"'{N}': [\d.]+", f"'{n}': {w['dl']}", s)
    if q(w['tekst']) + f": '{n}'" not in s and not w['tekst'] in s:
        s, c = re.subn(rf"^  '(?:[^'\\]|\\.)*': '{N}',", lambda m: f"  {q(w['tekst'])}: '{n}',", s, flags=re.M); print('nowy tekst', n, c)
    shutil.copyfile(f'{sys.argv[1]}/{n}.mp3', f'dzwiek/glos/{n}.mp3'); print(n, 'słowa', a, 'długość', b)
open(p, 'w', encoding='utf8', newline='').write(s)
