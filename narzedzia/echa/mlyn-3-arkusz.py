import sys; sys.path.insert(0,sys.path[0])  # katalog roboczy z kluczami: zmienna S w mlyn_2_marsz.py
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import mlyn_2_marsz as marsz
S=marsz.S; CW,CH,BX,BY=330,320,165,280
def wczytaj(o): z=np.load(f'{S}/{o}.npz'); return Image.fromarray(np.dstack([z['g'],z['a']]),'LA').convert('RGBA')
M,C=wczytaj('m'),wczytaj('c')
def wiel(im,pkt,neg=False):
    m=Image.new('L',im.size,0); [ImageDraw.Draw(m).polygon(p,fill=255) for p in pkt]; a=np.asarray(im).copy(); q=np.asarray(m)/255.; a[...,3]=a[...,3]*((1-q) if neg else q); return Image.fromarray(a)
def czysc(im,ile=60):
    a=np.asarray(im).copy(); l,n=nd.label(a[...,3]>40); s=nd.sum(a[...,3]>40,l,range(1,n+1)); zle=np.isin(l,[i+1 for i in range(n) if s[i]<ile]); a[zle]=0; return Image.fromarray(a)
def pole(im,cx,dol,sk,lustro=False):
    """cx, dol: środek i linia stóp w obrazie źródłowym"""
    w,h=int(CW/sk),int(CH/sk); o=Image.new('RGBA',(w,h)); o.paste(im,(int(BX/sk-cx),int(BY/sk-dol))); a=np.asarray(o).astype(float); p=a[...,3:]/255; pm=Image.fromarray(np.dstack([a[...,:3]*p,a[...,3]]).clip(0,255).astype('uint8')).resize((CW,CH),Image.LANCZOS)
    b=np.asarray(pm).astype(float); q=np.maximum(b[...,3:]/255,1e-3); g=(b[...,:3]/q).clip(0,255); g=g*0.8*np.array([0.94,0.975,1.02])+6   # popiół: lekko chłodna biel, bez czystej bieli
    r=Image.fromarray(np.dstack([g.clip(0,250),b[...,3]]).astype('uint8')); return r.transpose(Image.FLIP_LEFT_RIGHT) if lustro else r
km,kc=0.318,0.254; P=[]
for k,b in marsz.K:
    k=czysc(k,120); dol=k.getbbox()[3]; P.append(pole(k,505-marsz.X0,dol,km))
P.append(pole(M.crop((1900,50,2450,770)),2146-1900,755-50-6,km))                                # 8 tyłem z workiem
W=M.crop((340,780,820,1490)); d=lambda l:[(x-340,y-780) for x,y in l]
worek=[d([(617,1266),(640,1262),(705,1275),(775,1325),(805,1370),(805,1435),(700,1445),(620,1425),(577,1409),(584,1386),(592,1350),(588,1325),(610,1311),(617,1300)]),d([(474,1362),(508,1328),(515,1345),(519,1390),(519,1402),(488,1388)])]
P.append(pole(wiel(W,worek,True),500-340,1464-780,km))                                            # 9 tyłem bez worka
sam=wiel(W,worek); zat=W.crop((588-340,1312-780,655-340,1409-780)).transpose(Image.FLIP_LEFT_RIGHT).resize((78,90)); q=Image.new('L',zat.size,0); ImageDraw.Draw(q).ellipse((0,4,150,86),fill=255); zat.putalpha(Image.fromarray(np.minimum(np.asarray(q),np.asarray(zat)[...,3]))); t=Image.new('RGBA',W.size); t.paste(zat,(512-340,1314-780)); t.alpha_composite(sam)
P.append(pole(M.crop((1100,900,1600,1490)),1335-1100,1450-900,km,True))                           # 10 klęczy
P.append(pole(M.crop((1800,1100,2560,1490)),2150-1800,1455-1100,km,True))                         # 11 leży
P.append(pole(t,500-340,1464-780,km))                                                             # 12 worek
P.append(pole(C.crop((150,100,820,760)),640-150,718-100,kc))                                      # 13 zamiata
P.append(pole(C.crop((1040,100,1600,760)),1418-1040,726-100,kc))                                  # 14 zamiata bliżej
P.append(pole(C.crop((1950,60,2420,770)),2134-1950,732-60,kc))                                    # 15 tyłem z miotłą
Q=C.crop((290,770,880,1470)); d=lambda l:[(x-290,y-770) for x,y in l]; y=lambda x:1318+(x-320)*0.157
pas=lambda a,b,g=15:[(a,y(a)-g),(b,y(b)-g),(b,y(b)+g),(a,y(a)+g)]
mi=[d(pas(300,421)),d(pas(457,512)),d(pas(558,630)),d([(600,1335),(870,1320),(870,1455),(740,1455),(690,1440),(605,1400)])]
P.append(pole(wiel(Q,mi,True),505-290,1438-770,kc))                                               # 16 tyłem bez miotły
br=wiel(Q,mi); 
for a,b,dx in ((378,421,40),(458,511,51)):
    k=wiel(Q,[d(pas(a,b))]); t=Image.new('RGBA',Q.size); t.paste(k,(dx,round(dx*0.157))); t.alpha_composite(br); br=t
P.append(pole(C.crop((1100,900,1600,1460)),1340-1100,1432-900,kc,True))                           # 17 klęczy
P.append(pole(C.crop((1780,1100,2520,1470)),2140-1780,1438-1100,kc,True))                         # 18 leży
P.append(pole(br,505-290,1438-770,kc))                                                            # 19 miotła
A=Image.new('RGBA',(CW*7,CH*4)); [A.paste(p,((i%7)*CW,i//7*CH)) for i,p in enumerate(P)]
A.save('/home/user/noc/grafika/kurhan/echo-mlyn.webp',quality=88,method=6); v=Image.new('RGBA',A.size,(60,64,70,255)); v.alpha_composite(A); d=ImageDraw.Draw(v)
for i in range(28): d.text(((i%7)*CW+5,i//7*CH+5),str(i),fill=(255,255,0))
v.convert('RGB').resize((1320,1024)).save(S+'/v.jpg')
