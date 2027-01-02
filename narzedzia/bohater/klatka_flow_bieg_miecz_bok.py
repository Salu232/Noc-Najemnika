# Klatka startowa do Flow: bieg w bok z mieczem w dłoni (druga poza z arkusza Gemini b1.jpeg), zielone tło 1920 × 1080, wielkość jak w klatkach w górę i w dół.
# python3 klatka_flow_bieg_miecz_bok.py <b1.jpeg> <wynik.png>
import sys, numpy as np, cv2
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); t=np.median(a[:40,:40].reshape(-1,3),0); G=np.array([0,177,64.])
c=a[150:660,900:1440]; f=cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC).clip(0,255)
al=1-np.clip((f[...,1]-np.maximum(f[...,0],f[...,2])-25)/60,0,1); n,lb,st,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8)); g=1+np.argmax(st[1:,4]); al*=cv2.dilate((lb==g).astype(np.uint8),np.ones((5,5),np.uint8))
f[...,1]=np.where(al<1,np.minimum(f[...,1],np.maximum(f[...,0],f[...,2])+8),f[...,1]); y,x=np.where(al>.5); s_=np.s_[y.min()-2:y.max()+3,x.min()-2:x.max()+3]; f=f[s_]; al=al[s_]
s=580/f.shape[0]; f=cv2.resize(f*al[...,None],None,fx=s,fy=s,interpolation=cv2.INTER_AREA); al=cv2.resize(al,(f.shape[1],f.shape[0]),interpolation=cv2.INTER_AREA)
O=np.ones((1080,1920,3),np.float32)*G; x=960-f.shape[1]//2; y=240; h,w=al.shape; O[y:y+h,x:x+w]=O[y:y+h,x:x+w]*(1-al[...,None])+f; Image.fromarray(O.clip(0,255).astype(np.uint8)).save(sys.argv[2]); print(f.shape)
