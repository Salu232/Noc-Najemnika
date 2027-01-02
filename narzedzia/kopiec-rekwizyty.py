# Rekwizyty kopca od Atiego w jednym arkuszu (opublikowana gra ma limit plików): grafika/kopiec/rekwizyty.webp i gra/rekwizyty-kopca.js.
# Uruchom: python3 narzedzia/kopiec-rekwizyty.py <folder z png>
import sys, json
from PIL import Image
SRC = sys.argv[1]
N = ['sarkofag-poziomy', 'sarkofag-uchylony', 'sarkofag-pionowy', 'oltarz-front', 'kolumna-krypta', 'grobowiec-runa', 'filar-pekniety', 'filar-caly', 'schody-dol',
     'skala-granica-1', 'skala-granica-2', 'skala-korzenie', 'krata',
     'mur-prosty', 'mur-nisza', 'mur-pekniety', 'mur-pionowy', 'mur-naroznik', 'mur-dolny',   # 5 XII: proste mury 2.5D (Patryk i Ati)
     'urna', 'skrzynia-zamknieta', 'skrzynia-otwarta', 'plyta-runa-off', 'plyta-runa-on',
     'dywan-podarty', 'kaluza-wosku', 'kosci-gruz', 'pekniecie-podlogi', 'plama-wilgoci', 'podest-kamienny',   # 5 XII: nakładki podłogi (Ati)
     'krypta-korzenie-sciana', 'krypta-monolit', 'krypta-lancuchy-fg', 'vfx-snop-swiatla']   # 6 XII: paczka 2 (Patryk)
ANIM = {'vfx-swieca-anim': 'swieca', 'vfx-pochodnia-anim': 'pochodnia'}   # paski 8 klatek 256×256 -> klatki <nazwa>-0..7 (przycięte wspólnie, pół rozmiaru)
ims = []
for n in N:
    im = Image.open(f'{SRC}/kopiec-{n}.png').convert('RGBA'); im = im.crop(im.getbbox())
    LIM = 460 if n.startswith('mur-') else (300 if n in ('dywan-podarty','kaluza-wosku','kosci-gruz','pekniecie-podlogi','plama-wilgoci','podest-kamienny') else 420)   # mury bez zmniejszania: wszystkie w tej samej skali
    if max(im.size) > LIM: s = LIM / max(im.size); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    ims.append((n, im))
for n, k in ANIM.items():
    im = Image.open(f'{SRC}/kopiec-{n}.png').convert('RGBA'); fw = im.height; bb = None
    for i in range(im.width // fw):
        b = im.crop((i * fw, 0, i * fw + fw, fw)).getbbox(); bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    for i in range(im.width // fw):
        fr = im.crop((i * fw + bb[0], bb[1], i * fw + bb[2], bb[3])); ims.append((f'{k}-{i}', fr.resize((fr.width // 2, fr.height // 2), Image.LANCZOS)))
W = 2048; x = y = rh = 0; pos = {}
for n, im in sorted(ims, key=lambda t: -t[1].height):
    if x + im.width > W: x = 0; y += rh + 2; rh = 0
    pos[n] = [x, y, im.width, im.height]; x += im.width + 2; rh = max(rh, im.height)
H = y + rh
at = Image.new('RGBA', (W, H))
for n, im in ims: at.alpha_composite(im, tuple(pos[n][:2]))
at.save('grafika/kopiec/rekwizyty.webp', quality=88, method=6)
fl = Image.open(f'{SRC}/kopiec-podloga-krypta.png').convert('RGB').resize((512, 512), Image.LANCZOS); fl.save('grafika/kopiec/podloga-krypta.webp', quality=86)
with open('gra/rekwizyty-kopca.js', 'w') as o:
    o.write('// Plik z narzedzia/kopiec-rekwizyty.py. Miejsce rekwizytu w arkuszu grafika/kopiec/rekwizyty.webp: x, y, w, h.\n')
    o.write('export const ARKUSZ_KOPCA = ' + json.dumps(pos) + ';\n')
print(W, H)
