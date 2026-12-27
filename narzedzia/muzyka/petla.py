#!/usr/bin/env python3
# v778: utwór z ElevenLabs → plik do gry: ucina wyciszenie na końcu, koniec przenika w początek (3 s), głośność -14,7 LUFS jak reszta muzyki.
# Użycie: python3 petla.py <wejscie.mp3> <wynik.mp3>   (wypisuje sekundę powrotu pętli „od” do UTWORY w gra/dzwiek.js)
import re, subprocess, sys
import numpy as np
SR = 44100; we, wy = sys.argv[1:3]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', we, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, 'float32').reshape(-1, 2).astype(float)
def db(a): return 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-7)
P = SR // 2; r = np.array([db(x[i * P:(i + 1) * P]) for i in range(len(x) // P)]); med = np.median(r); g = np.array([db(x[max(0, i - 2) * P:(i + 3) * P]) for i in range(len(r))])
k = max(i for i in range(len(g)) if g[i] > med - 5.5)              # ostatnie miejsce z pełną muzyką
p = min(i for i in range(len(g)) if g[i] > med - 6.5)              # pierwsze takie miejsce
F = 3 * SR; T = (k + 1) * P; od = p * P + F                        # F: przenikanie
y = x[:T].copy(); t = np.linspace(0, 1, F)[:, None]; y[T - F:] = x[T - F:T] * np.cos(t * np.pi / 2) + x[od - F:od] * np.sin(t * np.pi / 2)
def lufs(a):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=a.astype('float32').tobytes(), capture_output=True).stderr.decode(); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])
L0 = lufs(y); y *= 10 ** ((-14.7 - L0) / 20)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'alimiter=limit=0.89:attack=5:release=80:level=false', '-c:a', 'libmp3lame', '-b:a', '128k', wy], input=y.astype('float32').tobytes(), check=True)
e = subprocess.run(['ffmpeg', '-hide_banner', '-i', wy, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode()
print('%-22s od %.1f, z %.1f s na %.1f s, było %.1f LUFS, jest %s LUFS, szczyt %s' % (wy.split('/')[-1], od / SR, len(x) / SR, T / SR, L0, re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1], re.findall(r'Peak:\s+(-?[\d.]+)', e)[-1]))
