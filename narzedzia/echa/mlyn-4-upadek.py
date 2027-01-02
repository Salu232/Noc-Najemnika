# v709: klatki pośrednie upadku. Bierze gotowe pozy z echo-mlyn.webp (stoi, klęczy, leży) i przeprowadza jedną w drugą:
# punkty ciała jadą każdy swoim torem (głowa i ręce spóźnione), obraz ugina się za nimi (MLS, sztywno), a w najszybszej chwili jedna poza przechodzi w drugą.
import sys, numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
CW,CH=330,320; PLIK='/home/user/noc/grafika/kurhan/echo-mlyn.webp'
A=Image.open(PLIK).convert('RGBA'); KOL=A.width//CW
kom=lambda i:np.asarray(A.crop((i%KOL*CW,i//KOL*CH,i%KOL*CW+CW,i//KOL*CH+CH))).astype(float)
def prem(a): a=a.copy(); a[...,:3]*=a[...,3:]/255; return a
# nazwa: (stoi, klęczy, leży, spóźnienie); None = punkt nie bierze udziału w tym przejściu
MLY={'czub':((177,71),(124,129),(62,215),.22),'lewa':((159,92),(110,160),(72,241),.22),'prawa':((194,92),(142,145),(95,207),.2),'broda':((170,108),(134,172),(98,234),.18),
 'kark':((168,114),(150,156),(108,197),.08),'barkL':((137,122),(116,184),(102,232),.06),'barkP':((197,122),(181,168),(126,192),.06),'mankL':((130,155),(113,208),(100,244),.12),'mankP':((205,158),(178,208),(143,222),.12),
 'dlonL':((131,192),(120,250),(118,256),.2),'dlonP':((208,198),(153,255),(145,268),.2),'pasL':((140,170),(135,215),(142,244),0),'pasP':((188,170),(193,208),(163,196),0),'fart':((162,212),(143,255),(168,266),.06),
 'kolP':((181,232),(165,275),(185,268),0),'kolL':((148,228),(118,262),None,0),'udo':(None,(187,238),(200,226),0),'stopa':((182,277),(208,262),(240,266),.05),'stopa2':(None,(206,240),(262,250),.05),'stopaL':((143,268),(152,264),None,0)}
CHL={'czub':((170,116),(134,167),(85,234),.22),'lewa':((154,135),(121,187),(96,253),.22),'prawa':((184,130),(149,180),(107,223),.2),'broda':((168,148),(139,200),(112,248),.18),
 'kark':((165,152),(152,184),(121,218),.08),'barkL':((145,162),(138,206),(118,246),.06),'barkP':((182,162),(173,188),(132,214),.06),'mankL':((140,195),(138,233),(119,256),.12),'mankP':((187,198),(168,236),(145,240),.12),
 'dlonL':((141,215),(139,258),(128,264),.2),'dlonP':((188,220),(162,262),(152,274),.2),'pasL':((144,193),(152,226),(150,250),0),'pasP':((178,193),(187,222),(166,217),0),'fart':((161,214),(170,242),(172,246),.06),
 'kolP':((175,248),(168,274),(182,268),0),'kolL':((150,245),(127,262),None,0),'udo':(None,(190,240),(197,230),0),'stopa':((175,277),(206,267),(230,268),.05),'stopa2':(None,(206,250),(245,257),.05),'stopaL':((148,272),(150,266),None,0)}
yy,xx=np.mgrid[0:CH,0:CW].astype(float); V=np.stack([xx,yy],-1).reshape(-1,2)
def ugnij(img,skad,dokad):
    """obraz img z punktami skad → tak, by leżały w dokad (odwrotnie: dla piksela wyniku szukamy źródła)"""
    p,q=dokad,skad; w=1/(((V[:,None]-p[None])**2).sum(-1)+6)**1.15; W=w.sum(1,keepdims=True); ps=w@p/W; qs=w@q/W
    ph=p[None]-ps[:,None]; qh=q[None]-qs[:,None]; c=(w*(ph*qh).sum(-1)).sum(1); s=(w*(ph[...,0]*qh[...,1]-ph[...,1]*qh[...,0])).sum(1); mu=(w*(ph**2).sum(-1)).sum(1)
    n=np.hypot(c,s)+1e-9; sk=np.clip(n/mu,.72,1.4); c,s=c/n*sk,s/n*sk; d=V-ps; src=np.stack([c*d[:,0]-s*d[:,1],s*d[:,0]+c*d[:,1]],-1)+qs
    return np.stack([map_coordinates(img[...,k],[src[:,1],src[:,0]],order=1,mode='constant').reshape(CH,CW) for k in range(4)],-1)
gl=lambda q:q*q*(3-2*q)
def przejscie(pkt,a,b,ia,ib,ile,tempo,miks,os):
    nz=[n for n in pkt if pkt[n][a] and pkt[n][b]]; P=np.array([pkt[n][a] for n in nz],float); Q=np.array([pkt[n][b] for n in nz],float); op=np.array([pkt[n][3] for n in nz])
    ka,kb=P[nz.index(os)],Q[nz.index(os)]; p,q=P-ka,Q-kb; th=np.arctan2((p[:,0]*q[:,1]-p[:,1]*q[:,0]).sum(),(p*q).sum()); R=lambda t:np.array([[np.cos(t),np.sin(t)],[-np.sin(t),np.cos(t)]]); q0=q@R(-th)
    A1,B1=prem(kom(ia)),prem(kom(ib)); out=[]
    for i in range(1,ile+1):
        u=i/(ile+1); f=np.clip((u*(1+op.max())-op),0,1); f=np.minimum(1,f)**tempo; X=np.stack([((p[k]*(1-f[k])+q0[k]*f[k])@R(th*f[k])) for k in range(len(nz))])+ka+(kb-ka)*(f[nz.index(os)])
        m=gl(np.clip((u-miks[0])/(miks[1]-miks[0]),0,1)); C=0
        if m<1: C=C+(1-m)*ugnij(A1,P,X)
        if m>0: C=C+m*ugnij(B1,Q,X)
        al=C[...,3:]; C[...,:3]=np.where(al>1,C[...,:3]/np.maximum(al,1)*255,0); out.append(Image.fromarray(C.clip(0,255).astype('uint8'),'RGBA'))
    print(ia,ib,'obrót',round(np.degrees(th))); return out
if __name__=='__main__':
    N1,N2=11,13; W=[]
    for pkt,s in ((MLY,17),(CHL,24)): W+=przejscie(pkt,0,1,s,s+1,N1,1.45,(.42,.64),'kolP')+przejscie(pkt,1,2,s+1,s+2,N2,1.6,(.42,.68),'kolP')
    stare=[A.crop((i%KOL*CW,i//KOL*CH,i%KOL*CW+CW,i//KOL*CH+CH)) for i in range(28)]; WSZ=stare+W; K=10; o=Image.new('RGBA',(CW*K,CH*-(-len(WSZ)//K)))
    for i,p in enumerate(WSZ): o.paste(p,(i%K*CW,i//K*CH))
    wy=sys.argv[1] if len(sys.argv)>1 else PLIK; o.save(wy,quality=86,method=4); print(len(WSZ),o.size)
