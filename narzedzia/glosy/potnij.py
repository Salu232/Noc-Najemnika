# Długie nagranie z wieloma kwestiami -> osobne WAV-y. Cięcie w ciszy, a miejsca z dopasowania rozpoznanych słów do tekstów po kolei.
# python3 potnij.py <nagranie.wav> <slowa.json: [[start, koniec, słowo], …]> <lista.json: [[nazwa, tekst], …] w kolejności nagrania> <folder na WAV-y>
# Uwaga: pliki z ElevenLabs/Gemini mają zły nagłówek i skakanie „-ss” przed „-i” trafia w inne miejsce (stąd złe nagrania w v319 i ciche w v339). Dlatego atrim po odkodowaniu.
# Wypisuje zgodność każdej kwestii (1.00 = słowo w słowo). Poniżej 0.7: posłuchać.
import sys, json, re, unicodedata, subprocess, difflib
def norm(w):
    w = unicodedata.normalize('NFD', w.lower().replace('ł', 'l')); return re.sub(r'[^a-z0-9]', '', ''.join(c for c in w if unicodedata.category(c) != 'Mn'))
src, W, L, D = sys.argv[1], json.load(open(sys.argv[2])), json.load(open(sys.argv[3], encoding='utf8')), sys.argv[4]
if isinstance(W, dict): W = W[re.sub(r'.*/|\.wav$', '', src)]
A = ''; ai = []
for i, (n, t) in enumerate(L):
    for w in t.split(): A += norm(w); ai += [i] * len(norm(w))
B = ''; bi = []
for j, w in enumerate(W): B += norm(w[2]); bi += [j] * len(norm(w[2]))
m = difflib.SequenceMatcher(None, A, B, autojunk=False); zak = [[None, None, 0] for _ in L]
for a, b, k in m.get_matching_blocks():
    if k < 3: continue
    for q in range(k):
        z = zak[ai[a + q]]; j = bi[b + q]; z[0] = j if z[0] is None else min(z[0], j); z[1] = j if z[1] is None else max(z[1], j); z[2] += 1
log = subprocess.run(['ffmpeg', '-nostats', '-i', src, '-af', 'silencedetect=n=-42dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
cisze = list(zip([float(v) for v in re.findall(r'silence_start: ([\d.]+)', log)], [float(v) for v in re.findall(r'silence_end: ([\d.]+)', log)]))
dl = float(re.search(r'Duration: \d+:(\d+):([\d.]+)', log).group(1)) * 60 + float(re.search(r'Duration: \d+:(\d+):([\d.]+)', log).group(2))
def ciecie(t0, t1):   # najdłuższa cisza między końcem jednej a początkiem drugiej kwestii
    c = [(b - a, (a + b) / 2) for a, b in cisze if t0 - 0.4 < (a + b) / 2 < t1 + 0.4]; return max(c)[1] if c else (t0 + t1) / 2
for i, (n, t) in enumerate(L):
    p, k, ile = zak[i]
    if p is None: print(n, 'BRAK W NAGRANIU'); continue
    a = ciecie(W[p - 1][1], W[p][0]) if p > 0 else max(0, W[p][0] - 0.3); b = ciecie(W[k][1], W[k + 1][0]) if k + 1 < len(W) else dl
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-af', f'atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS', '-c:a', 'pcm_s16le', f'{D}/{n}.wav'], check=True)
    print(n, f'{a:.2f}-{b:.2f}', round(ile / max(1, len(norm(t.replace(" ", "")))), 2), ' '.join(w[2] for w in W[p:k + 1])[:110])
