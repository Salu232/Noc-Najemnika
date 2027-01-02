import json,sys
from PIL import Image
import numpy as np
T='/tmp/v905'; Sx='/tmp/v904'; J=float(sys.argv[1]); GA=float(sys.argv[2]); B=[float(x) for x in sys.argv[3].split(',')]; DZ=sys.argv[4] if len(sys.argv)>4 else '0.88'
G=T+'/grafika/kurhan/'
def jas(a,maska=None):
    a=np.asarray(a).astype(np.float32).copy(); q=np.clip(255*(a[...,:3]/255)**GA*J*np.array(B,np.float32),0,255); a[...,:3]=q if maska is None else np.where(maska[...,None],a[...,:3],q); return Image.fromarray(a.astype(np.uint8))
jas(Image.open('plyta.png')).save(G+'wz-kopiec6.webp',quality=90,method=4); jas(Image.open('atlas.png'),np.load('kto.npy')).save(G+'wz-kopiec-zaslony6.webp',quality=92,method=4)
for n in('runa','runak','plyta'): Image.open(n+'6.png').save(G+f'wz-kopiec-{n}6.webp',quality=92,method=4)
f='/gra/rozdzialy/kurhan-wzorce.js'; L=open(Sx+f,encoding='utf-8',newline='').read().split('\n'); l=L[9]; kon=l[l.rindex('}')+1:]; d=json.loads(l[:l.rindex('}')+1]); assert d['id']=='kopiec'
d['paski']=json.load(open('paski.json')); d['mgly']=[]
# dół płyty chowa się w źdźbłach przed progiem
g=np.random.default_rng(9); xs=np.arange(1572,1657,2.); lin=np.interp(xs,[1566,1613,1660],[735,756,775]); zab=np.where(np.arange(len(xs))%2==0,g.uniform(1,4,len(xs)),g.uniform(5,11,len(xs)))
O=[[round(d['x']+a*d['kx'],1),round(d['y']+(b-81)*d['ky'],1)] for a,b in [(1572,596),(1606,608),(1667,627),(1660,645),(1657,699)]+[(x,y-z) for x,y,z in zip(xs,lin,zab)][::-1]+[(1572,672)]]; d['plyta']['otwor']=O
d.pop('gestosc',None)
L[9]=l[:len(l)-len(l.lstrip())]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+kon; open(T+f,'w',encoding='utf-8',newline='').write('\n'.join(L))
f='/gra/rozdzialy/kurhan.js'; s=open(Sx+f,encoding='utf-8',newline='').read()
def z(a,b,n=1):
    global s; assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
i=s.index('nowePliki: {'); j=s.index('\n',i); w=s[i:j]; w2=w.replace("'wz-kopiec5'","'wz-kopiec6'").replace("'wz-kopiec-zaslony5'","'wz-kopiec-zaslony6'"); assert w!=w2
w2=w2.replace('nowePliki: {',"nowePliki: { 'wz-kopiec-runa': 'wz-kopiec-runa6', 'wz-kopiec-runak': 'wz-kopiec-runak6', 'wz-kopiec-plyta': 'wz-kopiec-plyta6',",1); s=s[:i]+w2+s[j:]
z("kopiec: 0.88, straznica","kopiec: "+DZ+", straznica"); open(T+f,'w',encoding='utf-8',newline='').write(s)
f='/gra/glebia25d_kurhan.js'; s=open(Sx+f,encoding='utf-8',newline='').read()
def lin(a,b):
    global s; assert s.count(a)==1,a; i=s.index(a); i=s.rindex('\n',0,i)+1; j=s.index('\n',i); w=s[i:j]; r=w[:len(w)-len(w.lstrip())]; s=s[:i]+r+b+('\r' if w.endswith('\r') else '')+s[j:]
lin("{ x: 9230, y: 1968, szer: 150","// v905 (Sal: „mgła przed wejściem do Kopca”): opar na progu Kopca zdjęty")
lin("{ x: 8990, y: 2078, rx: 480","// v905: mgła u podnóża Kopca i Kamienia ze Znakiem zdjęta")
lin("dodajPosw(texFioletK, 9220, 1970","// v905: fioletowe poświaty na progu Kopca i przy Kamieniu zdjęte (za dnia mleczna plama), runy świecą własnym światłem")
i=s.index("dodajPosw(texFioletK, 8890, 2143"); i0=s.rindex('\n',0,i)+1; j=s.index('\n',i)+1; s=s[:i0]+s[j:]
z("{ x: 8890, y: 2128, r: 58, ile: 10 }","{ x: 8890, y: 2128, r: 58, ile: 10, noca: true }")   # iskry przy kamieniu tylko po zmroku
z("        by: k.y,\n        r: k.r,\n        ox: (l() - 0.5) * k.r * 1.4,","        by: k.y,\n        noca: !!k.noca,   // v905: przy Kamieniu ze Znakiem iskry tylko po zmroku, za dnia były twardą fioletową kropką\n        r: k.r,\n        ox: (l() - 0.5) * k.r * 1.4,")
z("    p.gr.visible = !hordaDuza;\n    if (hordaDuza) continue;\n    p.wys = (p.wys + p.vy * dt) % 95;","    p.gr.visible = !hordaDuza && !(p.noca && (gra.mroczek || 0) < 0.45);\n    if (!p.gr.visible) continue;\n    p.wys = (p.wys + p.vy * dt) % 95;")
open(T+f,'w',encoding='utf-8',newline='').write(s)
f='/gra/licznik.js'; s=open(Sx+f,encoding='utf-8',newline='').read(); z("const WERSJA = 'v904'","const WERSJA = 'v905'"); open(T+f,'w',encoding='utf-8',newline='').write(s)
