# v710: klatki pozostałych ech (jezioro, brama, kościół, rynek, chata). python3 sceny.py <scena> → robocze klatki w $ECHA/k_<scena>.npz; potem atlas.py składa arkusze.
import sys, os, math, numpy as np
from PIL import Image, ImageDraw, ImageChops
import importlib; U=importlib.import_module('mlyn-4-upadek'); from pozy import cele, S
CW,CH=330,320; arr=lambda im:np.asarray(im).astype(float)
def pkt(s): return {w.split(':')[0]:tuple(float(q) for q in w.split(':')[1].split(',')) for w in s.split()}
def zbiez(a,b,y0,y1,z=14):
    """przesuń b tak, by w pasie y0…y1 leżał na a (ta sama poza narysowana drugi raz)"""
    A,B=arr(a)[...,3],arr(b)[...,3]; A=A[y0:y1]; w=min(((np.abs(A-np.roll(np.roll(B,dx,1),dy,0)[y0:y1]).mean(),dx,dy) for dx in range(-z,z+1) for dy in range(-5,6))); return ImageChops.offset(b,w[1],w[2]),w
def przej(a,b,P,Q,ile,tempo=1,miks=(.3,.7),os='pas',opoz={},obroc=True,konce=False):
    """klatki pośrednie z a do b; punkty P, Q (cele 330×320); konce: dołóż też skrajne"""
    nz=[n for n in P if n in Q]; p=np.array([P[n] for n in nz]); q=np.array([Q[n] for n in nz]); op=np.array([opoz.get(n,0) for n in nz]); o=nz.index(os); ka,kb=p[o],q[o]; pp,qq=p-ka,q-kb
    th=np.arctan2((pp[:,0]*qq[:,1]-pp[:,1]*qq[:,0]).sum(),(pp*qq).sum()) if obroc else 0; R=lambda t:np.array([[np.cos(t),np.sin(t)],[-np.sin(t),np.cos(t)]]); q0=qq@R(-th); A,B=U.prem(arr(a)),U.prem(arr(b)); out=[a] if konce else []
    for i in range(1,ile+1):
        u=i/(ile+1); f=np.clip(u*(1+op.max())-op,0,1); f=f**tempo if tempo!=1 else f*f*(3-2*f); X=np.stack([(pp[k]*(1-f[k])+q0[k]*f[k])@R(th*f[k]) for k in range(len(nz))])+ka+(kb-ka)*f[o]; m=U.gl(np.clip((u-miks[0])/(miks[1]-miks[0]),0,1)); C=0
        if m<1: C=C+(1-m)*U.ugnij(A,p,X)
        if m>0: C=C+m*U.ugnij(B,q,X)
        out.append(wyj(C))
    return out+([b] if konce else [])
def wyj(C): al=C[...,3:]; C=C.copy(); C[...,:3]=np.where(al>1,C[...,:3]/np.maximum(al,1)*255,0); return Image.fromarray(C.clip(0,255).astype('uint8'),'RGBA')
W={}
def daj(n,l): W[n]=l
bez=lambda p,*n:{k:v for k,v in p.items() if k not in n}   # ręka zmienia stronę ciała: niech tylko przeniknie, bez ciągnięcia za sobą sukni
LUDZIE={
4:('czub:162,86 lewa:147,105 prawa:177,105 broda:160,121 kark:158,128 barkL:138,130 barkP:187,130 mankL:130,170 mankP:201,172 dlonL:130,198 dlonP:193,205 pasL:142,180 pasP:183,182 fart:162,205 kolL:145,235 kolP:180,238 stopaL:143,268 stopaP:182,275',
   'czub:186,102 lewa:170,118 prawa:204,112 broda:180,140 kark:165,125 barkL:140,135 barkP:198,140 mankL:132,168 mankP:203,172 dlonL:172,168 dlonP:186,160 pasL:140,182 pasP:183,182 fart:160,203 kolL:143,235 kolP:187,235 stopaL:142,275 stopaP:192,265',
   'czub:196,146 lewa:183,165 prawa:214,168 broda:196,184 kark:172,170 barkL:148,180 barkP:207,185 mankL:157,228 mankP:212,222 dlonL:175,258 dlonP:203,255 pasL:142,218 pasP:200,225 fart:170,245 kolL:165,275 kolP:203,268 udo:145,240 stopaL:118,265 stopa2:125,245',
   'czub:258,222 lewa:238,214 prawa:250,244 broda:224,236 kark:215,205 barkL:203,203 mankL:185,238 mankP:226,247 dlonL:185,272 dlonP:210,250 pasL:165,205 pasP:178,246 fart:158,243 kolL:150,265 udo:125,235 stopaL:95,265 stopa2:75,250'),
5:('czub:163,96 lewa:148,120 prawa:180,118 broda:162,132 kark:160,140 barkL:142,140 barkP:190,140 mankL:135,190 mankP:202,190 dlonL:134,208 dlonP:193,208 pasL:143,182 pasP:185,182 fart:162,240 kolL:145,250 kolP:183,250 stopaL:145,270 stopaP:183,275',
   'czub:183,112 lewa:165,130 prawa:201,132 broda:190,147 kark:165,140 barkL:143,145 barkP:200,155 mankL:135,180 mankP:201,182 dlonL:172,168 dlonP:186,165 pasL:142,188 pasP:182,188 fart:160,240 kolL:140,250 kolP:190,250 stopaL:145,275 stopaP:193,268',
   'czub:196,152 lewa:178,175 prawa:210,180 broda:196,192 kark:172,185 barkL:147,190 barkP:205,200 mankL:160,235 mankP:207,228 dlonL:173,260 dlonP:200,255 pasL:145,218 pasP:197,222 fart:180,255 kolL:165,277 kolP:205,268 udo:140,245 stopaL:125,268 stopa2:130,248',
   'czub:255,225 lewa:235,213 prawa:250,242 broda:232,240 kark:218,210 barkL:203,208 mankL:185,240 mankP:222,255 dlonL:183,273 dlonP:208,262 pasL:165,210 pasP:175,248 fart:150,250 kolL:150,268 udo:125,235 stopaL:102,265 stopa2:82,252'),
6:('czub:165,94 lewa:148,110 prawa:182,110 broda:165,150 kark:165,128 barkL:142,132 barkP:190,132 mankL:133,197 mankP:201,197 dlonL:138,212 dlonP:196,212 pasL:145,180 pasP:185,180 fart:165,220 kolL:148,238 kolP:186,238 stopaL:145,273 stopaP:187,273',
   'czub:187,100 lewa:172,115 prawa:206,120 broda:187,150 kark:168,125 barkL:142,135 barkP:200,140 mankL:133,170 mankP:203,175 dlonL:172,163 dlonP:186,158 pasL:140,182 pasP:182,182 fart:165,215 kolL:153,235 kolP:192,235 stopaL:145,275 stopaP:192,268',
   'czub:197,148 lewa:183,163 prawa:212,175 broda:193,200 kark:175,170 barkL:150,180 barkP:205,190 mankL:163,240 mankP:208,235 dlonL:173,258 dlonP:202,256 pasL:145,215 pasP:197,220 fart:180,248 kolL:165,275 kolP:205,265 udo:145,240 stopaL:122,268 stopa2:125,248',
   'czub:258,225 lewa:238,216 prawa:250,245 broda:222,245 kark:220,208 barkL:205,205 mankL:188,240 mankP:216,257 dlonL:183,273 dlonP:208,262 pasL:165,208 pasP:178,245 fart:155,245 kolL:150,268 udo:135,235 stopaL:103,265 stopa2:80,252')}
OP=dict(czub=.22,lewa=.22,prawa=.2,broda=.18,kark=.08,barkL=.06,barkP=.06,mankL=.12,mankP=.12,dlonL=.2,dlonP=.2,fart=.05,stopaL=.05,stopa2=.05)
def rynek_lud(i,n):
    C=cele(i); s,c,k,l=map(pkt,LUDZIE[i]); daj(n+'0',[C[2]]+przej(C[2],C[3],s,c,7,miks=(.25,.6),os='pasL',opoz=dict(dlonL=0,czub=.1,lewa=.1,prawa=.1)))
    daj(n+'1',[C[3]]+przej(C[3],C[4],c,k,10,1.45,(.4,.64),'kolL',OP)); daj(n+'2',[C[4]]+przej(C[4],C[5],k,l,13,1.6,(.42,.68),'kolL',OP)+[C[5]])
def rynek_piecz():
    C=cele(2); a=pkt('czub:161,64 lewa:148,85 prawa:175,85 broda:161,100 kark:161,112 barkL:128,125 barkP:197,125 mankL:125,155 dlonL:122,195 mankP:202,155 dlonP:197,195 pas:160,162 pasL:140,162 pasP:180,162 plL:112,245 plP:214,245 dol:165,262 stL:135,272 stP:187,275')
    b=pkt('czub:170,70 lewa:155,92 prawa:185,90 broda:172,110 kark:170,117 barkL:132,125 barkP:193,128 mankL:133,155 dlonL:172,135 mankP:198,150 dlonP:203,190 pas:165,162 pasL:145,162 pasP:185,162 plL:112,243 plP:205,240 dol:170,262 stL:140,275 stP:195,268')
    c=pkt('czub:167,64 lewa:155,85 prawa:183,85 broda:168,99 kark:168,112 barkL:134,125 barkP:203,125 mankL:133,158 dlonL:168,135 mankP:208,155 dlonP:206,198 pas:166,162 pasL:145,162 pasP:187,162 plL:113,243 plP:213,243 dol:170,262 stL:140,275 stP:195,272')
    daj('P0',[C[3]]+przej(C[3],C[4],a,b,11,miks=(.28,.58),obroc=False,opoz=dict(czub=.25,lewa=.25,prawa=.25,broda=.2))+[C[4]]); daj('P1',przej(C[4],C[5],b,c,7,miks=(.3,.65),obroc=False)+[C[5]])
def fala(im,n,sila,y0,maska,dl=70.):
    """płaszcz na wietrze: im niżej, tym szerzej chodzi; n klatek w pętli"""
    from scipy.ndimage import map_coordinates; A=U.prem(arr(im)); y,x=np.mgrid[0:CH,0:CW].astype(float); w=np.clip((y-y0)/130,0,1)**1.4*maska(x,y); o=[]
    for i in range(n):
        f=2*math.pi*i/n; dx=w*sila*(np.sin(f-(y-y0)/dl*2.2-(x-165)/60)+.35*np.sin(2*f+x/25)); dy=w*sila*.3*np.sin(f+1-(x-165)/40); o.append(wyj(np.stack([map_coordinates(A[...,k],[y-dy,x-dx],order=1) for k in range(4)],-1)))
    return o
gora=lambda v,a,b:np.clip((v-a)/(b-a),0,1)
def brama():
    C=cele(2); m1=lambda x,y:(1-gora(x,192,203))*(1-gora(y,246,262)); 
    a=pkt('czub:168,64 hL:155,80 hP:182,82 wlosL:152,100 wlosP:184,98 barkL:137,112 barkP:195,115 lokL:125,150 lokP:205,152 dlP:207,195 plS:157,180 plL:116,222 plD:150,245 plP:190,238 dol:165,260 stL:143,270 stP:190,275 pas:165,160'); b=pkt('czub:167,64 hL:153,80 hP:182,80 wlosL:152,100 wlosP:203,95 barkL:142,115 barkP:195,112 lokL:135,155 lokP:205,140 dlP:225,170 plS:185,170 plL:178,210 plD:205,235 plP:262,192 dol:170,260 stL:150,273 stP:198,268 pas:165,160')
    c=pkt('czub:187,73 hL:170,90 hP:200,92 wlosL:158,103 wlosP:198,108 barkL:142,115 barkP:198,122 lokL:130,155 lokP:207,155 dlP:208,200 plS:160,182 plL:119,222 plD:153,245 plP:192,238 dol:168,260 stL:146,270 stP:190,275 pas:167,162')
    daj('B0',fala(C[0],14,4.5,120,m1)); daj('B1',przej(C[0],C[1],bez(a,'plL','lokL'),b,9,miks=(.3,.62),obroc=False,konce=True,opoz=dict(plD=.15,plP=.2,plL=.1,plS=.05,wlosP=.1))); daj('B2',fala(C[1],12,6,125,lambda x,y:gora(x,150,185)*(1-gora(y,255,268))))
    daj('B3',przej(C[0],C[2],a,c,8,miks=(.3,.65),obroc=False,konce=True)); daj('B4',fala(C[2],14,4,120,lambda x,y:(1-gora(x,194,205))*(1-gora(y,246,262))))
def jezioro():
    C=cele(1); a=pkt('czub:135,114 hL:120,128 hP:152,125 broda:135,150 kark:142,155 lokL:128,178 dlL:108,202 bark:165,150 lokP:158,185 dlP:133,208 pasL:150,185 pas:178,175 kok:192,172 faL:140,245 faP:182,245 spP:208,248 spL:140,258 stL:147,270 stP:188,275'); b=pkt('czub:133,117 hL:117,135 hP:152,125 broda:130,152 kark:145,155 lokL:110,155 dlL:72,142 bark:160,150 lokP:127,163 dlP:92,160 pasL:143,190 pas:172,182 kok:185,180 faL:125,240 faP:178,245 spP:210,245 spL:125,262 stL:132,275 stP:212,270')
    c=pkt('czub:160,96 hL:145,115 hP:176,112 broda:155,132 kark:157,138 lokL:118,128 dlL:108,95 bark:178,145 lokP:183,172 dlP:184,205 pasL:142,175 pas:175,175 kok:178,178 faL:130,240 faP:172,245 spP:187,248 spL:130,255 stL:142,270 stP:172,275'); C[3],w=zbiez(C[2],C[3],140,285); print('machanie',w); d=dict(c); dx=w[1]; d['dlL']=(140+dx,97); d['lokL']=(127+dx,130)
    daj('K0',przej(C[0],C[1],a,b,9,miks=(.3,.62),obroc=False,konce=True)); daj('K1',przej(C[1],C[2],bez(b,'lokP','dlP'),c,12,miks=(.28,.55),obroc=False,opoz=dict(dlL=.12))); daj('K2',przej(C[2],C[3],c,d,8,miks=(.3,.7),obroc=False,konce=True)); daj('L0',[C[4]]); daj('L1',[C[5]])
def kosciol():
    C=cele(3); a=pkt('czub:168,92 hL:155,110 hP:190,108 broda:165,125 dlG:123,85 lokG:133,115 dlD:127,115 rek:138,143 bark:180,138 pasL:147,175 pas:180,175 spL:140,245 spP:195,240 stL:148,270 stP:183,275'); b=pkt('czub:165,98 hL:147,115 hP:183,105 broda:158,130 dlG:113,118 lokG:125,140 dlD:127,145 rek:143,163 bark:183,138 pasL:147,180 pas:182,180 spL:138,245 spP:195,245 stL:142,270 stP:182,275')
    c=pkt('czub:142,112 hL:128,130 hP:157,115 broda:143,150 dlG:108,165 lokG:122,176 dlD:123,185 rek:140,195 bark:175,142 pasL:157,185 pas:190,180 spL:130,245 spP:198,245 stL:142,270 stP:192,275'); d=pkt('czub:162,87 hL:150,105 hP:183,100 broda:158,127 dlG:137,195 lokG:140,165 dlD:180,205 rek:183,195 bark:185,130 pasL:147,170 pas:182,170 spL:138,245 spP:192,245 stL:148,270 stP:177,275')
    daj('D0',[C[0]]+przej(C[0],C[1],a,b,6,miks=(.3,.7),obroc=False)+[C[1]]+przej(C[1],C[2],b,c,8,miks=(.3,.68),obroc=False)+[C[2]]); daj('D1',przej(C[1],C[4],bez(b,'dlG','dlD','lokG','rek'),d,9,miks=(.25,.55),obroc=False)+[C[4]])
    for i,n in ((4,'C'),(5,'B'),(6,'D')):
        E=cele(i); E[1],w=zbiez(E[0],E[1],170,285); print('klęczy',n,w); h={4:('czub:181,106 lewa:165,125 prawa:199,120 broda:190,143','czub:183,104 lewa:167,125 prawa:201,125 broda:186,145'),5:('czub:181,106 lewa:165,125 prawa:199,120 broda:190,143','czub:183,104 lewa:167,125 prawa:201,125 broda:186,145'),6:('czub:181,106 lewa:165,125 prawa:199,120 broda:190,143','czub:183,104 lewa:167,125 prawa:201,125 broda:186,145')}[i]
        st=pkt('a:140,155 pas:140,200 c:195,165 d:210,195 e:205,155 f:135,230 g:210,245 h:130,260 i:160,270'); x,y=pkt(h[0]),pkt(h[1]); y={k:((v[0]+x[k][0])/2+ (w[1] if 0 else 0),(v[1]+x[k][1])/2) for k,v in y.items()}
        daj('M'+n,[E[0]]+przej(E[0],E[1],{**st,**x},{**st,**y},6,miks=(.15,.85),obroc=False)+[E[1]])
def chata():
    C=cele(7); A=U.prem(arr(C[2])); p=pkt('a:200,165 b:193,195 c:212,167 d:150,150 e:190,125 f:205,205 g:150,230 h:228,205 i:200,262 dl:231,172 noz:229,152 lok:206,190 drw:240,152 kos:233,250 pal:252,243 pie:238,264'); N=list(p); P=np.array([p[n] for n in N])
    def r(u,v):
        q=dict(p); q['dl']=(231+7*u,172+3.5*u); q['noz']=(229+8*u,152+2.5*u); q['lok']=(206+2*u,190+u); q['kos']=(233+1.5*v,250+2.4*v); q['pal']=(252+1.2*v,243+3.4*v); q['pie']=(238+1.5*v,264+2.2*v); return U.ugnij(A,P,np.array([q[n] for n in N]))
    m=Image.new('L',(CW,CH),0); ImageDraw.Draw(m).polygon([(206,212),(262,198),(262,275),(206,275)],fill=255); m=np.asarray(m)[...,None]/255.; baza=[r(u,0) for u in np.linspace(-.5,1,7)]; nogi=[r(0,v) for v in np.linspace(-1,1,7)]
    daj('Z0',[wyj(b*(1-m)) for b in baza]); from scipy.ndimage import binary_dilation; md=binary_dilation(m[...,0]>0,iterations=2)[...,None]; daj('Z1',[wyj(n*md) for n in nogi]); daj('Z2',[C[4]])
if __name__=='__main__':
    n=sys.argv[1]; {'rynekC':lambda:rynek_lud(4,'C'),'rynekB':lambda:rynek_lud(5,'B'),'rynekD':lambda:rynek_lud(6,'D'),'rynekP':rynek_piecz}.get(n,globals().get(n))()
    np.savez_compressed(f'{S}/k_{n}.npz',**{k:np.stack([np.asarray(i) for i in v]) for k,v in W.items()}); print(n,{k:len(v) for k,v in W.items()})
    L=[i for v in W.values() for i in v]; K=11; o=Image.new('RGBA',(K*160,-(-len(L)//K)*150),(50,55,60,255))
    for j,i in enumerate(L): o.alpha_composite(i.crop((55,50,295,275+10)).resize((160,150),3),(j%K*160,j//K*150))
    o.convert('RGB').save(f'{S}/p_{n}.jpg',quality=88)
