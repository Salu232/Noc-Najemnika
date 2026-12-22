# v584: kafel wysp Bagna (1024 px, bez szwów): mokry torf z mchem i rzadką, niską trawą, z ziemia-bagno.webp i rekwizyty.webp. Pomocnicze funkcje z kafle.py Polany.
#   torf.webp   wyspy        rzesa.webp   kożuch rzęsy na wodzie (sam mech, gęsto)
# python3 -I kafle.py <katalog gry> <katalog wyjściowy>
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../polana/kafle.py'), encoding='utf-8').read().split('sz = Z.mean')[0])
Z = np.asarray(Image.open(G + 'grafika/ziemia-bagno.webp').convert('RGB').resize((N, N))).astype(np.float32); sz = Z.mean(2, keepdims=True); r = np.random.default_rng(584)
o = Z * .6 + sz * .4; o *= np.array([.72, .70, .56]) * (1 + .6 * szum(6)[..., None] + .35 * szum(17)[..., None])
for p in punkty(46, 104): stempel(o, r.choice(['bloto', 'ziemia_a', 'ziemia_b', 'ziemia_d']), p[0], p[1], .8 + r.random() * .5, .5, (.80, .80, .78), r.random() * 40 - 20, .8)
for p in punkty(170, 56): stempel(o, r.choice(['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e']), p[0], p[1], .5 + r.random() * .7, .66, (.92, 1.04, .84), r.random() * 30 - 15, .8)
for p in punkty(420, 33): stempel(o, r.choice(['trawa_a', 'trawa_c', 'trawa_d', 'trawa_f', 'trawa_g']), p[0], p[1], .22 + r.random() * .26, .60, (1.0, 1.10, .86), 0, .8)
zapisz(o, 'torf.webp', (66, 66, 47))
o = np.ones((N, N, 3), np.float32) * np.array([30, 38, 24]) * (1 + .5 * szum(9)[..., None])
for p in punkty(150, 62): stempel(o, r.choice(['mech_a', 'mech_b', 'mech_c', 'mech_e']), p[0], p[1], .4 + r.random() * .4, .34, (.9, 1.0, .8), r.random() * 360, .9)
gs = szum(5) + .5 * szum(23)   # listki gęściej tam, gdzie kożuch grubszy
for _ in range(85000):
    x, y = int(r.random() * N), int(r.random() * N)
    if r.random() > .75 + gs[y, x]: continue
    k = np.array([88, 104, 62]) * (.55 + .75 * r.random()) * (1 + .25 * r.standard_normal(3) * .3); w, h = (3, 2) if r.random() < .55 else (2, 2) if r.random() < .6 else (4, 3)
    ix = np.ix_((y + np.arange(h)) % N, (x + np.arange(w)) % N); o[ix] = o[ix] * .25 + k * .75; o[(y + h) % N, (x + np.arange(w)) % N] *= .72
zapisz(o, 'rzesa.webp', (62, 72, 44))
