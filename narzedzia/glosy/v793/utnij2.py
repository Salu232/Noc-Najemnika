# cięcie: kwestia -> słowa (dopasowanie), a miejsce cięcia = najdłuższy cichy odcinek w przerwie między słowami (próg względem głośności mowy)
import sys,json,re,unicodedata,subprocess,difflib
import numpy as np; from sf import sf
def norm(w):
    w=unicodedata.normalize('NFD',w.lower().replace('ł','l')); return re.sub(r'[^a-z0-9]','',''.join(c for c in w if unicodedata.category(c)!='Mn'))
D='ciete'; wyn=[]
for b in sys.argv[1:]:
    W=json.load(open(f'slowa/{b}.json')); L=json.load(open(f'listy/{b}.json')); x,sr=sf.read(f'wav/{b}.wav'); h=int(sr*.01)
    e=np.sqrt(np.convolve(x**2,np.ones(3*h)/(3*h),'same')[::h]+1e-12); db=20*np.log10(e); mow=np.percentile(db,75)
    A='';ai=[]
    for i,(n,t) in enumerate(L):
        for w in t.split(): A+=norm(w); ai+=[i]*len(norm(w))
    B='';bi=[]
    for j,w in enumerate(W): B+=norm(w[2]); bi+=[j]*len(norm(w[2]))
    zak=[[None,None,0] for _ in L]; prev=-1
    for a,c,k in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
        if k<3: continue
        for q in range(k):
            z=zak[ai[a+q]]; j=bi[c+q]; z[0]=j if z[0] is None else min(z[0],j); z[1]=j if z[1] is None else max(z[1],j); z[2]+=1
    def ciecie(t0,t1):
        a,c=int(max(0,min(t0,t1)-.25)*100),int((max(t0,t1)+.25)*100); s=db[a:c]; cich=s<max(mow-22,s.min()+3); best=(0,int(np.argmin(s))); st=None
        for i,v in enumerate(list(cich)+[False]):
            if v and st is None: st=i
            if not v and st is not None:
                if i-st>best[0]: best=(i-st,(i+st)//2)
                st=None
        return (a+best[1])/100, best[0]*10, round(float(s[best[1]]-mow))
    gr=[]
    for i in range(len(L)-1):
        p,q=zak[i],zak[i+1]
        gr.append(None if p[1] is None or q[0] is None else ciecie(W[p[1]][1],W[q[0]][0]))
    for i,(n,t) in enumerate(L):
        a=(0,999,-99) if i==0 else gr[i-1]; c=(len(x)/sr,999,-99) if i==len(L)-1 else gr[i]; p,k,ile=zak[i]
        if p is None or a is None or c is None: print('!!',b,n,'BRAK',a,c); continue
        sf.write(f'{D}/{n}.wav',x[int(a[0]*sr):int(c[0]*sr)],sr,subtype='PCM_16'); z=ile/max(1,len(norm(t.replace(' ',''))))
        fl=('G' if max(a[2],c[2])>-45 else '')+('Z' if z<.9 else '')+('C' if c[1]<100 or c[2]>-20 else '')
        wyn.append(n); 
        if fl: print(fl,b,n,f'{a[0]:.2f}-{c[0]:.2f} z={z:.2f} cisza={c[1]}ms {c[2]}dB |',t[-40:],'|',' '.join(w[2] for w in W[p:k+1])[-60:])
print('ok',len(wyn))
