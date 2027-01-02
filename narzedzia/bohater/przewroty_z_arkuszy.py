# Przewroty z gotowych arkuszy Sala (bohater-nowy-unik*.png): brakujące klatki obrotu powstają z pozy zwiniętej, obracanej wokół środka ciała
# i stawianej z powrotem na ziemi. python3 przewroty_z_arkuszy.py <repo> <katalog wyjściowy>
import sys, numpy as np
from PIL import Image
REPO, WY = sys.argv[1:3]
CW, CH, STOPA = 320, 256, 244
# (klatka źródłowa, obrót w stopniach zgodnie z ruchem wskazówek, skala, uniesienie nad ziemię w px)
UKLAD = {
    'bok': ('bohater-nowy-unik.png', 256, [(1, 0, 1, 0), (2, 0, 1, 0), (2, 18, .97, 3), (3, 0, .97, 6), (3, 32, .93, 5), (3, 66, .9, 1), (3, 100, .88, 0), (4, -52, .92, 0), (4, -22, .95, 0), (4, 12, .96, 0), (4, 38, .95, 2), (5, 10, .97, 0), (5, 0, 1, 0), (6, 0, 1, 0), (7, 0, 1, 0)]),
    'gora': ('bohater-nowy-unik-gora.png', 320, [(0, 0, 1, 0), (1, 0, 1, 0), (2, 0, 1, 0), (2, 24, .97, 3), (3, -48, .95, 5), (3, -18, .95, 3), (3, 14, .95, 0), (3, 48, .94, 0), (3, 84, .93, 0), (3, 122, .94, 0), (5, -14, .95, 0), (5, 0, 1, 0), (6, 0, 1, 0), (7, 0, 1, 0)]),
    'dol': ('bohater-nowy-unik-dol.png', 320, [(0, 0, 1, 0), (1, 0, 1, 0), (2, 0, 1, 0), (2, 16, .97, 3), (3, -48, .95, 5), (3, -18, .95, 3), (3, 14, .95, 0), (3, 48, .94, 0), (3, 84, .93, 0), (4, -24, .97, 0), (4, 0, 1, 0), (5, 0, 1, 0), (6, 0, 1, 0), (7, 0, 1, 0)]),
}
for n, (plik, w, kl) in UKLAD.items():
    a = Image.open(f'{REPO}/grafika/{plik}').convert('RGBA'); wy = Image.new('RGBA', (CW * len(kl), CH))
    for j, (i, kat, sk, lift) in enumerate(kl):
        k = a.crop((i * w, 0, (i + 1) * w, 256)); m = np.asarray(k)[..., 3] > 60; ys, xs = np.nonzero(m)
        if kat == 0 and sk == 1:
            wy.paste(k, (j * CW + (CW - w) // 2, 0)); continue
        cx, cy = xs.mean(), ys.mean(); p = Image.new('RGBA', (512, 512)); p.paste(k, (round(256 - cx), round(256 - cy)))
        q = np.asarray(p).astype(float); q[..., :3] *= q[..., 3:] / 255   # obrót na wymnożonym kolorze, bez ciemnych obwódek
        ch = [Image.fromarray(q[..., c].astype('float32')).rotate(-kat, Image.BICUBIC).resize((round(512 * sk),) * 2, Image.LANCZOS) for c in range(4)]
        q = np.stack([np.asarray(c) for c in ch], -1); al = np.clip(q[..., 3:], 0, 255); q[..., :3] = np.where(al > 1, q[..., :3] / np.maximum(al, 1) * 255, 0); q[..., 3:] = al
        o = Image.fromarray(np.clip(q, 0, 255).astype('uint8')); m = np.asarray(o)[..., 3] > 60; ys, _ = np.nonzero(m); dol = np.sort(ys)[-max(20, len(ys) // 400)]
        t = Image.new('RGBA', (CW, CH)); t.alpha_composite(o.crop((o.width // 2 - 160, max(0, dol - STOPA + lift), o.width // 2 + 160, dol + CH - STOPA + lift + max(0, STOPA - lift - dol))) if dol >= STOPA - lift else o.crop((o.width // 2 - 160, 0, o.width // 2 + 160, dol + 12)), (0, max(0, STOPA - lift - dol)))
        wy.paste(t, (j * CW, 0))
    wy.save(f'{WY}/bohater-przewrot-{n}.webp', quality=90, method=6); print(n, len(kl))
