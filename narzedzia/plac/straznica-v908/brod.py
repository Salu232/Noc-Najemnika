# wz-straznica-brod: płaskie kamienie w wodzie i błotne zejścia po obu stronach brodu
import cv2,numpy as np,json
from PIL import Image
K=np.load('k_fin.npy'); rng=np.random.default_rng(8); S=2; KX,KY=.83333,.90774; X0,Y0=7270,2462; W,H=300,170
O=np.zeros((H*S,W*S,4),np.float32); bl=lambda q,s:cv2.GaussianBlur(q,(0,0),s); yy,xx=np.mgrid[:H*S,:W*S].astype(np.float32)
px=lambda x,y:((x-X0)/KX*S,(y-Y0)/KY*S); szum=lambda s:(lambda n:n/n.std())(bl(rng.standard_normal((H*S,W*S)).astype(np.float32),s))
def na(rgb,a):
    a=a[...,None]; A=O[...,3:]; n=a+A*(1-a); O[...,:3]=(rgb*a+O[...,:3]*A*(1-a))/np.maximum(n,1e-4); O[...,3:]=n
# błoto
t=np.asarray(Image.open('/tmp/v908/grafika/kurhan/bloto-droga.webp').convert('RGB')).astype(np.float32); tw,th=int(610/KX*S),int(655/KY*S); t=cv2.resize(t,(tw,th),interpolation=cv2.INTER_AREA); oy,ox=180,260
bl_=t[oy:oy+H*S,ox:ox+W*S]*np.array([1,206/183,230/184])*.80; n=szum(13)*.5+szum(5)*.35+szum(2)*.25
for cx,cy,rx,ry,kat in ((7343,2521,34,17,10),(7449,2549,32,17,14)):
    u,v=px(cx,cy); c,s=np.cos(np.radians(kat)),np.sin(np.radians(kat)); a=((xx-u)*c+(yy-v)*s)/(rx/KX*S); b=(-(xx-u)*s+(yy-v)*c)/(ry/KY*S); r=np.sqrt(a*a+b*b)+n*.16; na(bl_,np.clip((1.12-r)/.5,0,1)**1.3*.92)
# drobny żwir na zejściach
for i in range(30):
    b=i%2; u,v=px(*( (7343,2521) if b else (7449,2549))); u+=rng.normal(0,26*S/2); v+=rng.normal(0,12*S/2); r=rng.uniform(1.2,2.6)*S/2; m=np.zeros((H*S,W*S),np.float32); cv2.ellipse(m,((float(u),float(v)),(2*r*1.5,2*r),float(rng.uniform(-20,20))),1,-1,cv2.LINE_AA); g=rng.uniform(62,96); na(np.array([12,12,11],np.float32),np.roll(bl(m,.8),2,0)*.5); na(np.array([g*1.02,g,g*.93],np.float32)*(1.12-.35*np.clip((yy-v)/r,0,1))[...,None],bl(m,.5))
# kamienie: obrys w malunku-wzorcu, miejsce, skala, odbicie
KA=[([(345,1133),(358,1124),(375,1125),(389,1138),(360,1144),(348,1141)],7352,2519,.72,0),([(463,1030),(478,1024),(505,1023),(520,1036),(520,1046),(500,1056),(483,1058),(470,1046)],7377,2530,.56,0),
 ([(531,1036),(547,1025),(573,1021),(579,1031),(575,1038),(545,1047)],7403,2532,.62,1),([(521,1006),(532,1001),(550,1004),(552,1008),(535,1014),(525,1012)],7422,2545,.85,0),([(444,1016),(462,1009),(470,1017),(462,1027),(450,1028)],7444,2547,.75,1),
 ([(354,1100),(366,1094),(384,1092),(393,1104),(388,1116),(368,1118),(358,1112)],7391,2547,.42,0),([(521,1006),(532,1001),(550,1004),(552,1008),(535,1014),(525,1012)],7364,2538,.5,1)]
for q,cx,cy,sk,od in KA:
    q=np.array(q,np.float32); c=(q.min(0)+q.max(0))/2; u,v=px(cx,cy); k=sk*S; M=np.float32([[-k if od else k,0,u-(-k if od else k)*c[0]],[0,k,v-k*c[1]]])
    im=cv2.warpAffine(K,M,(W*S,H*S),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); g=(q@M[:,:2].T)+M[:,2]; m=np.zeros((H*S,W*S),np.uint8); cv2.fillPoly(m,[np.round(g*16).astype(np.int32)],255,cv2.LINE_AA,4); m=bl(m.astype(np.float32)/255,.7)
    cien=np.roll(np.roll(bl(m,3),5,0),2,1); na(np.array([20,21,19],np.float32),cien*.55)
    # bez jasnej piany dookoła: z bliska wyglądała jak biała obwódka
    dol=np.clip((yy-g[:,1].mean())/(np.ptp(g[:,1])*.5),0,1); sz=im.mean(-1,keepdims=True)*np.array([.97,1.0,.985],np.float32); mok=(im*.35+sz*.65)*(.86-.18*dol)[...,None]; na(mok[...,::-1],m)
o=np.dstack([O[...,:3]*O[...,3:],O[...,3]]); o=cv2.resize(o,(W,H),interpolation=cv2.INTER_AREA); o[...,:3]/=np.maximum(o[...,3:],1e-3); o=np.clip(np.dstack([o[...,:3],o[...,3]*255]),0,255).astype(np.uint8); o[o[...,3]<3]=0
Image.fromarray(o).save('wz-straznica-brod.webp',quality=93,method=5); json.dump({'x':X0,'y':Y0},open('brod.json','w')); b=Image.new('RGBA',(W,H),(85,95,90,255)); b.alpha_composite(Image.fromarray(o)); b.resize((W*4,H*4),3).convert('RGB').save('br.jpg')
