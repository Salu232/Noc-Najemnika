# Nagrania od Sala (pocięte WAV-y/MP3) -> dzwiek/glos/<nazwa>.mp3 i czasy słów do podświetlania napisów.
# python3 glosy.py <lista.json> <folder na mp3> <wynik.json>      lista: [[ścieżka źródła, nazwa w grze, tekst napisu], …]
# Głośność -17,5 LUFS, limiter, cisza na końcu najwyżej 0,25 s, 24 kHz mono 96k. Słowa: faster-whisper (small, pl) dopasowane do tekstu po spacjach.
# wynik: { nazwa: { tekst, dl, slowa | null, slyszy } }. slowa = null, gdy rozpoznanie zbyt odbiega od tekstu (wtedy trzeba posłuchać).
import subprocess, json, re, unicodedata, sys, os
import numpy as np
from faster_whisper import WhisperModel
L = json.load(open(sys.argv[1], encoding='utf8')); DST = sys.argv[2]; WYN = sys.argv[3]
def norm(w):
    w = unicodedata.normalize('NFD', w.lower()); w = ''.join(c for c in w if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]', '', w.replace('ł', 'l'))
def lev(a, b):
    d = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, cb in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (ca != cb))
    return d[len(b)]
def dopasuj(A, B):   # A słowa tekstu, B słowa z nagrania; zwraca {indeks A: indeks B} i średni koszt
    n, k = len(A), len(B); D = [[1e9] * (k + 1) for _ in range(n + 1)]; D[0][0] = 0; P = {}
    for a in range(n + 1):
        for b in range(k + 1):
            if a < n and D[a][b] + 1 < D[a + 1][b]: D[a + 1][b] = D[a][b] + 1; P[(a + 1, b)] = (a, b, None)
            if b < k and D[a][b] + 1 < D[a][b + 1]: D[a][b + 1] = D[a][b] + 1; P[(a, b + 1)] = (a, b, None)
            if a < n and b < k:
                c = lev(A[a], B[b]) / max(len(A[a]), len(B[b]), 1) * 1.2
                if D[a][b] + c < D[a + 1][b + 1]: D[a + 1][b + 1] = D[a][b] + c; P[(a + 1, b + 1)] = (a, b, (a, b))
    m = {}; cur = (n, k)
    while cur != (0, 0):
        a, b, para = P[cur]
        if para: m[para[0]] = para[1]
        cur = (a, b)
    return m, D[n][k] / max(n, 1)
model = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=3); wyn = {}
for src, nazwa, tekst in L:
    mp3 = os.path.join(DST, nazwa + '.mp3')
    m = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', src, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1]); zysk = max(-12, min(14, -17.5 - I)) if I > -60 else 0
    tnij = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence='
    af = f'volume={zysk:.2f}dB,alimiter=limit=0.84:attack=2:release=50:level=false,{tnij}0.1,areverse,{tnij}0.25,areverse'
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', src, '-af', af, '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '96k', mp3], check=True)
    dl = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3], capture_output=True, text=True).stdout)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    seg, _ = model.transcribe(np.frombuffer(raw, np.float32).copy(), language='pl', word_timestamps=True, initial_prompt=tekst, beam_size=5)
    ww = [(w.word.strip(), w.start) for s in seg for w in s.words]; sl = tekst.split(' ')
    mp, koszt = dopasuj([norm(x) for x in sl], [norm(w[0]) for w in ww]); cz = [ww[mp[i]][1] if i in mp else None for i in range(len(sl))]
    if cz and cz[0] is None: cz[0] = 0.0
    zn = [i for i, c in enumerate(cz) if c is not None]
    for a, b in zip(zn, zn[1:] + [len(cz)]):   # brakujące słowa równo między sąsiadami
        k = ww[-1][1] + 0.3 if b == len(cz) and ww else cz[b] if b < len(cz) else dl
        for j in range(a + 1, b): cz[j] = cz[a] + (k - cz[a]) * (j - a) / (b - a)
    wyn[nazwa] = dict(tekst=tekst, dl=round(dl, 2), koszt=round(koszt, 2), slowa=[round(float(c), 2) for c in cz] if koszt < 0.45 else None, slyszy=' '.join(w[0] for w in ww))
    json.dump(wyn, open(WYN, 'w', encoding='utf8'), ensure_ascii=False, indent=0); print(nazwa, wyn[nazwa]['dl'], wyn[nazwa]['koszt'], flush=True)
