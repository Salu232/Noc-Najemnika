import numpy as np, cv2, os
from PIL import Image
G=np.array([0,177,64.])
def tlo(a):  # zieleń tła z rogu
    return np.median(a[:40,:40].reshape(-1,3),0)
a=np.asarray(Image.open('bieg/b2.jpeg').convert('RGB')).astype(np.float32); t=tlo(a)
Z=2; c=a[60:780,20:720]; X0,Y0=20,60; c=cv2.resize(c,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC).clip(0,255)
def pol(p):
    m=np.zeros(c.shape[:2],np.uint8); cv2.fillPoly(m,[np.round((np.array(p,float)-[X0,Y0])*Z).astype(int)],255); return cv2.GaussianBlur(m,(0,0),.8).astype(np.float32)/255
reka=[(364,466),(372,467),(383,466),(394,461),(400,468),(398,440),(416,440),(418,470),(520,480),(665,530),(660,550),(620,545),(412,505),(402,530),(386,526),(386,500),(372,499),(362,489),(350,482),(336,478),(328,481),(317,475),(318,464),(328,458),(338,464),(345,467),(362,471)]
m=pol(reka); ziel=np.clip((c[...,1]-np.maximum(c[...,0],c[...,2])-30)/50,0,1); al=m*(1-ziel)
lay=c.copy(); nad=np.maximum(c[...,0],c[...,2]); lay[...,1]=np.minimum(c[...,1],nad+12)
# dziura po dłoni i rękojeści
dz=cv2.dilate((m>.05).astype(np.uint8),np.ones((5,5),np.uint8)); b=cv2.inpaint(c.astype(np.uint8),dz*255,5,cv2.INPAINT_TELEA).astype(np.float32)
prawo=pol([(388,436),(690,436),(690,560),(372,560),(376,500),(386,490),(398,466)])>.5; b[prawo&(dz>0)]=t
os_=((np.array([382,467.])-[X0,Y0])*Z); M=cv2.getRotationMatrix2D((float(os_[0]),float(os_[1])),-40,1)
pr=np.dstack([lay*al[...,None],al]); W=cv2.warpAffine(pr,M,(c.shape[1],c.shape[0]),flags=cv2.INTER_CUBIC); A=W[...,3:].clip(0,1); w=b*(1-A)+W[...,:3].clip(0,255)
ram=pol([(352,380),(396,380),(396,458),(384,466),(366,466),(358,440)])[...,None]*(1-ziel[...,None]); w=w*(1-ram)+c*ram   # przedramię na wierzchu
gora=w
a=np.asarray(Image.open('bieg/b3.jpeg').convert('RGB')).astype(np.float32); t2=tlo(a); d=cv2.resize(a[60:700,100+0:760],None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).clip(0,255)
for n,im,tt in (('gora',gora,t),('dol',d,t2)):
    z=im[...,1]-np.maximum(im[...,0],im[...,2]); al=1-np.clip((z-25)/60,0,1); k=(al>.5).astype(np.uint8); nn,lb,st,_=cv2.connectedComponentsWithStats(k); g=1+np.argmax(st[1:,4]); mk=cv2.dilate((lb==g).astype(np.uint8),np.ones((5,5),np.uint8)); al=al*mk
    f=im.copy(); f[...,1]=np.where(al<1,np.minimum(f[...,1],np.maximum(f[...,0],f[...,2])+8),f[...,1]); ys,xs=np.where(al>.5); f=f[ys.min()-2:ys.max()+3,xs.min()-2:xs.max()+3]; al=al[ys.min()-2:ys.max()+3,xs.min()-2:xs.max()+3]
    H=600; s=H/f.shape[0]; f=cv2.resize(f*al[...,None],None,fx=s,fy=s,interpolation=cv2.INTER_AREA); al=cv2.resize(al,(f.shape[1],f.shape[0]),interpolation=cv2.INTER_AREA)
    O=np.ones((1080,1920,3),np.float32)*G; x=960-f.shape[1]//2; y=240; O[y:y+f.shape[0],x:x+f.shape[1]]=O[y:y+f.shape[0],x:x+f.shape[1]]*(1-al[...,None])+f
    Image.fromarray(O.clip(0,255).astype(np.uint8)).save('mb/bieg_miecz_%s_start.png'%n); print(n,f.shape)
i=[Image.open('mb/bieg_miecz_%s_start.png'%n).crop((560,180,1360,900)) for n in('gora','dol')]; o=Image.new('RGB',(1600,720)); o.paste(i[0],(0,0)); o.paste(i[1],(800,0)); o.save('mb/s.jpg')
