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

# paczki do 27 s: kwestie sklejone z 0,9 s ciszy, żeby rozpoznawanie szło kilka razy szybciej; słowa wracają do kwestii po czasie
import pickle
G=[x for x in pickle.load(open('g.pkl','rb')) if x[0] in {a[1] for a in L}]; T={n:t for _,n,t in L}; ktory,ile=int(sys.argv[4]),int(sys.argv[5]); PA=[];ak=[];d=0
for n,dl,x in G:
    if ak and (len(sys.argv)>6 or d+dl+.9>27): PA.append(ak); ak=[]; d=0
    ak.append((n,dl,x)); d+=dl+.9
PA.append(ak); model=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3); wyn={}
for ak in PA[ktory::ile]:
    c=[np.zeros(4800,np.float32)]; od=[]; t=.3
    for n,dl,x in ak: od.append((n,t,t+len(x)/16000,dl)); c+=[x,np.zeros(14400,np.float32)]; t+=len(x)/16000+.9
    seg,_=model.transcribe(np.concatenate(c),language='pl',word_timestamps=True,initial_prompt=' '.join(T[n] for n,*_ in ak)[:600],beam_size=5,condition_on_previous_text=False)
    W=[(w.word.strip(),float(w.start),float(w.end)) for s in seg for w in s.words]
    for nazwa,a,b,dl in od:
        ww=[(w,max(0,s-a)) for w,s,e in W if a-.45<=(s+e)/2<b+.45]; tekst=T[nazwa]; sl=tekst.split(' ')
        mp, koszt = dopasuj([norm(x) for x in sl], [norm(w[0]) for w in ww]); cz = [ww[mp[i]][1] if i in mp else None for i in range(len(sl))]
        if cz and cz[0] is None: cz[0] = 0.0
        zn = [i for i, c in enumerate(cz) if c is not None]
        for a, b in zip(zn, zn[1:] + [len(cz)]):   # brakujące słowa równo między sąsiadami
            k = ww[-1][1] + 0.3 if b == len(cz) and ww else cz[b] if b < len(cz) else dl
            for j in range(a + 1, b): cz[j] = cz[a] + (k - cz[a]) * (j - a) / (b - a)
        wyn[nazwa] = dict(tekst=tekst, dl=round(dl, 2), koszt=round(koszt, 2), slowa=[round(float(c), 2) for c in cz] if koszt < 0.45 else None, slyszy=' '.join(w[0] for w in ww))
        json.dump(wyn, open(WYN, 'w', encoding='utf8'), ensure_ascii=False, indent=0); print(nazwa, wyn[nazwa]['dl'], wyn[nazwa]['koszt'], flush=True)
