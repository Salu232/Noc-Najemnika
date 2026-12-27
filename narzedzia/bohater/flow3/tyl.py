# Klatki startowe biegu z mieczem do Flow, druga wersja (Sal, 26.12: „ta ręka nie pasuje jak biegnie w dół czy w górę”).
# W górę: czwarta poza z b2.jpeg (widać całe lewe ramię), miecz z dłonią obrócony ostrzem w dół. W dół: czwarta poza z b3.jpeg (pięść przed piersią, nie łokieć w bok).
# python3 klatki_flow_bieg_miecz2.py <katalog z b2.jpeg i b3.jpeg> <katalog wyniku>
import sys, numpy as np, cv2
from PIL import Image
B,O_=sys.argv[1:3]; G=np.array([0,177,64.]); K=2000/2240*2   # współrzędne z podglądu: x=100+X/K, y=980+Y/K
def wez(n,x0,y0,x1,y1):
    a=np.asarray(Image.open(f'{B}/{n}.jpeg').convert('RGB')).astype(np.float32); t=np.median(a[:40,:40].reshape(-1,3),0); return cv2.resize(a[y0:y1,x0:x1],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).clip(0,255),t
c,t=wez('b2',100,980,700,1580); q=2/K
def pol(p,r=.8):
    m=np.zeros(c.shape[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(p,float)*q).astype(int)],255); return cv2.GaussianBlur(m,(0,0),r).astype(np.float32)/255
miecz=[(406,509),(413,493),(428,487),(443,493),(450,503),(470,505),(492,512),(496,500),(548,496),(556,508),(556,468),(572,461),(588,472),(582,510),(700,532),(960,594),(1022,628),(960,642),(577,564),(565,607),(548,614),(532,603),(543,566),(500,560),(486,547),(488,536),(450,522),(442,528),(425,532),(410,522)]
m=pol(miecz); mk=pol([(478,440),(1100,440),(1100,700),(478,700)]); ziel=np.clip((c[...,1]-np.maximum(c[...,0],c[...,2])-30)/50,0,1); al=m*(1-ziel); lay=c.copy(); lay[...,1]=np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])+12)
dz=cv2.dilate((m>.05).astype(np.uint8),np.ones((5,5),np.uint8)); b=cv2.inpaint(c.astype(np.uint8),dz*255,5,cv2.INPAINT_TELEA).astype(np.float32)
b[(pol([(478,498),(1060,440),(1060,660),(478,660)])>.5)&(dz>0)]=t
b[pol([(558,455),(596,455),(596,535),(552,535),(552,508),(556,480)],.3)>.5]=t   # obrys starego jelca przy karwaszu
sak=pol([(404,494),(424,497),(446,500),(468,503),(472,532),(440,533),(404,528)],1.5)[...,None]; b=b*(1-sak)+np.array([70,50,37.])*sak   # dół sakwy, gdzie była głowica
for l_ in ([(404,529),(440,534),(472,533)],[(445,500),(470,504)]): cv2.polylines(b,[np.round(np.array(l_,float)*q).astype(int)],False,(12,9,8),max(2,int(3*q)),cv2.LINE_AA)
M=cv2.getRotationMatrix2D((522*q,508*q),-96,1); W=cv2.warpAffine(np.dstack([lay*(al*mk)[...,None],al*mk]),M,(c.shape[1],c.shape[0]),flags=cv2.INTER_CUBIC); A=W[...,3:].clip(0,1); w=b*(1-A)+W[...,:3].clip(0,255)
ram=pol([(486,428),(570,398),(566,430),(560,460),(554,503),(549,520),(506,511),(494,492)])[...,None]*(1-ziel[...,None]); gora=w*(1-ram)+c*ram
d,t2=wez('b3',200,980,650,1500)
for n,im in (('gora',gora),('dol',d)):
    z=im[...,1]-np.maximum(im[...,0],im[...,2]); al=1-np.clip((z-25)/60,0,1); nn,lb,st,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8)); g=1+np.argmax(st[1:,4]); al=al*cv2.dilate((lb==g).astype(np.uint8),np.ones((5,5),np.uint8))
    f=im.copy(); f[...,1]=np.where(al<1,np.minimum(f[...,1],np.maximum(f[...,0],f[...,2])+8),f[...,1]); y,x=np.where(al>.5); s=np.s_[y.min()-2:y.max()+3,x.min()-2:x.max()+3]; f=f[s]; al=al[s]
    H=600; s=H/f.shape[0]; f=cv2.resize(f*al[...,None],None,fx=s,fy=s,interpolation=cv2.INTER_AREA); al=cv2.resize(al,(f.shape[1],f.shape[0]),interpolation=cv2.INTER_AREA)
    P=np.ones((1080,1920,3),np.float32)*G; x=960-f.shape[1]//2; y=240; P[y:y+H,x:x+f.shape[1]]=P[y:y+H,x:x+f.shape[1]]*(1-al[...,None])+f
    Image.fromarray(P.clip(0,255).astype(np.uint8)).save(f'{O_}/bieg_miecz_{n}_start.png'); print(n,f.shape)
