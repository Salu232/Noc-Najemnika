# Potwory kopca z pasków Atiego (8 klatek 256×256, przodem w prawo): atlas grafika/kopiec-<nazwa>.webp i gra/klatki-kopca.js
# w formacie WROGOWIE_FILM (klatki-wrogow.js). Uruchom: python3 narzedzia/kopiec-potwory.py <folder z paskami>
import sys, json
from PIL import Image
SRC = sys.argv[1]
# wysokość w świecie (jednostki) dla stojącej klatki chodu
POTWORY = {'woskowy': 96, 'calunnik': 98, 'zebozer': 72, 'bosakowiec': 104}
def paski(n):
    out = {}
    for a in ['idle', 'chod', 'atak', 'smierc']:
        try: out[a] = Image.open(f'{SRC}/kopiec-{n}-{a}-anim.png').convert('RGBA')
        except FileNotFoundError: pass
    return out
def klatki(im): return [im.crop((j * 256, 0, j * 256 + 256, 256)) for j in range(8)]
def wys(fr): b = fr.getbbox(); return b[3] - b[1]
res = {}
for n, cel in POTWORY.items():
    P = {a: klatki(im) for a, im in paski(n).items()}
    ref = sorted(wys(f) for f in P['chod'])[4]
    b0 = P['chod'][0].getbbox(); px, py = (b0[0] + b0[2]) / 2, 247
    for a in P:   # pasek narysowany w innej skali: wyrównać do chodu (pierwsze klatki, gdy postać jeszcze stoi)
        h = sorted(wys(f) for f in P[a][:2])[0] if a == 'smierc' else sorted(wys(f) for f in P[a])[4]
        s = ref / h if a in ('idle', 'smierc') and abs(ref / h - 1) > 0.12 else 1
        if s != 1:
            print(n, a, 'skala', round(s, 3))
            nowe = []
            for f in P[a]:
                g = f.resize((round(256 * s), round(256 * s)), Image.LANCZOS)
                c = Image.new('RGBA', (256, 256)); c.alpha_composite(g, (round(px - px * s), round(py - py * s))) if s < 1 else c.paste(g.crop((round(px * s - px), round(py * s - py), round(px * s - px) + 256, round(py * s - py) + 256)), (0, 0))
                nowe.append(c)
            P[a] = nowe
    lista = [(a, i, f) for a in ['chod', 'atak', 'idle', 'smierc'] if a in P for i, f in enumerate(P[a])]
    U = None
    for _, _, f in lista:
        b = f.getbbox()
        U = b if U is None else (min(U[0], b[0]), min(U[1], b[1]), max(U[2], b[2]), max(U[3], b[3]))
    U = (max(0, U[0] - 2), max(0, U[1] - 2), min(256, U[2] + 2), min(256, U[3] + 2))
    cw, ch = U[2] - U[0], U[3] - U[1]
    kol = max(1, 2040 // cw); rz = (len(lista) + kol - 1) // kol
    atlas = Image.new('RGBA', (kol * cw, rz * ch))
    K = {}
    for k, (a, i, f) in enumerate(lista):
        x, y = (k % kol) * cw, (k // kol) * ch
        atlas.alpha_composite(f.crop(U), (x, y))
        K[f'{n}-{a}{i}'] = {'w': cw, 'h': ch, 'ax': round((px - U[0]) / cw, 4), 'ay': round((py - U[1]) / ch, 4), 'x': x, 'y': y}
    atlas.save(f'grafika/kopiec-{n}.webp', quality=88, method=6)
    nm = lambda a, r: [f'{n}-{a}{i}' for i in r]
    stoi = 'idle' if 'idle' in P else 'chod'
    A = {'chod': nm('chod', range(8)), 'zamach': nm('atak', range(4)), 'skok': nm('atak', range(4, 8)), 'odpoczynek': nm(stoi, range(8)),
         'trafienie': nm(stoi, [0, 1, 2]) if stoi == 'idle' else nm('chod', [0, 1]), 'smierc': nm('smierc', range(8)), 'trup': nm('smierc', [7]), 'stoi': nm(stoi, range(8)),
         'wstaje': nm('smierc', [7, 6, 5, 4, 3, 2, 1, 0])}
    res[n] = {'SKALA': round(cel / ref, 4), 'PATRZY': 1, 'ANIMACJE': A, 'KLATKI': K}
    print(n, atlas.size, 'skala', res[n]['SKALA'])
with open('gra/klatki-kopca.js', 'w') as o:
    o.write('// Plik z narzedzia/kopiec-potwory.py (paski Atiego, 5 XII). Nie poprawiaj ręcznie. Format jak WROGOWIE_FILM w klatki-wrogow.js.\n')
    o.write('export const KOPIEC_FILM = ' + json.dumps(res, ensure_ascii=False) + ';\n')
