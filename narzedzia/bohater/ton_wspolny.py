"""v759 (Sal: „musimy zrobić, że bohater przy każdej czynności jest taki sam”).
Starsze klatki bohatera (z filmów Flow i arkusze sprzed przerysowania) są szarsze i jaśniejsze w cieniach niż postać z Gemini.
Dopasowuje im jasność (rozkład kwantylowy) i barwę (średnia i rozrzut w Lab) do nowych rysunków. Kształt i alfa bez zmian.
Użycie: python3 ton_wspolny.py <commit ze starymi plikami> <katalog wyjściowy> plik…   (źródło zawsze z gita, więc można puszczać wiele razy)"""
import sys, io, os, subprocess
import numpy as np, cv2
from PIL import Image
WZOR = ['bohater-dobycie.webp', 'bohater-mocny.webp', 'bohater-serie-bok.webp', 'bohater-plynne-bok.webp']
Q = np.linspace(0, 100, 41)

def lab(a): return cv2.cvtColor(a[..., :3].astype(np.float32) / 255, cv2.COLOR_RGB2LAB)
def wczytaj(b): return np.array(Image.open(io.BytesIO(b)).convert('RGBA'))

if __name__ == '__main__':
    git, out, pliki = sys.argv[1], sys.argv[2], sys.argv[3:]
    zr = lambda f: subprocess.run(['git', 'show', f'{git}:grafika/{f}'], capture_output=True, check=True).stdout
    W = np.concatenate([lab(a)[a[..., 3] > 200] for a in (wczytaj(zr(f)) for f in WZOR)])
    qw = np.percentile(W[:, 0], Q); mw, sw = W.mean(0), W.std(0)
    for f in pliki:
        a = wczytaj(zr(f)); L = lab(a); m = a[..., 3] > 200; X = L[m]
        qx = np.maximum.accumulate(np.percentile(X[:, 0], Q) + np.arange(41) * 1e-4); mx, sx = X.mean(0), X.std(0)
        N = L.copy(); N[..., 0] = np.interp(L[..., 0], np.r_[qx, 100.01], np.r_[qw, 100])
        for i in (1, 2): N[..., i] = (L[..., i] - mx[i]) * np.clip(sw[i] / sx[i], 0.8, 1.35) + mw[i]
        c = np.hypot(L[..., 1], L[..., 2]); u = np.clip((c - 22) / 14, 0, 1)[..., None]   # mikstura, fiolet klątwy i krew zostają swoje
        N = N * (1 - u) + L * u
        r = (np.clip(cv2.cvtColor(N, cv2.COLOR_LAB2RGB), 0, 1) * 255 + .5).astype(np.uint8)
        o = Image.fromarray(np.dstack([r, a[..., 3]])); p = os.path.join(out, f)
        o.save(p, quality=88 if f == 'bohater.webp' else 93, method=4, alpha_quality=100) if f.endswith('.webp') else o.save(p, optimize=False)
        print(f, len(zr(f)) // 1024, '->', os.path.getsize(p) // 1024, 'KB', flush=True)
