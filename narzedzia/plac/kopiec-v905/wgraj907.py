import json,sys,shutil,os
import numpy as np
from PIL import Image
S,T='/tmp/v906','/tmp/v907'; G=T+'/grafika/kurhan/'
if not os.path.exists(T): shutil.copytree(S,T)
def jas(a,m=None):
    a=np.asarray(a).astype(np.float32).copy(); q=np.clip(255*(a[...,:3]/255)**1.22*1.13*np.array([1.02,1,.94],np.float32),0,255); a[...,:3]=q if m is None else np.where(m[...,None],a[...,:3],q); return Image.fromarray(a.astype(np.uint8))
jas(Image.open('plyta8.png')).save(G+'wz-kopiec8.webp',quality=90,method=4); jas(Image.open('atlas7.png'),np.load('kto7.npy')).save(G+'wz-kopiec-zaslony7.webp',quality=92,method=4)
f='/gra/rozdzialy/kurhan-wzorce.js'; L=open(S+f,encoding='utf-8',newline='').read().split('\n'); l=L[9]; kon=l[l.rindex('}')+1:]; d=json.loads(l[:l.rindex('}')+1]); assert d['id']=='kopiec' and d['paski']==json.load(open('paski.json')); d['paski']=json.load(open('paski7.json'))
L[9]=l[:len(l)-len(l.lstrip())]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+kon; open(T+f,'w',encoding='utf-8',newline='').write('\n'.join(L))
def zm(f,Z):
    s=open(S+f,encoding='utf-8',newline='').read()
    for a,b in Z: assert s.count(a)==1,a; s=s.replace(a,b)
    open(T+f,'w',encoding='utf-8',newline='').write(s)
zm('/gra/rozdzialy/kurhan.js',[("'wz-kopiec7'","'wz-kopiec8'"),("'wz-kopiec-zaslony6'","'wz-kopiec-zaslony7'")]+([("teren: { bez: ['jezioro', 'mlyn', 'mostek']","teren: { bez: ['jezioro', 'mlyn', 'mostek', 'kopiec']")] if sys.argv[1:]==['bez'] else []))
zm('/gra/licznik.js',[("const WERSJA = 'v906'","const WERSJA = 'v907'")])
