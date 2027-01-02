# Tył do Flow z rysunku Sala (27.12, 22:32: „tak to ma być brachu”): czyste tło, ta sama wielkość co klatki przodem i bokiem
from sk import *
from PIL import Image
a=np.asarray(Image.open('gora_sal.jpeg').convert('RGB')).astype(np.float32); print(a.shape)
z=a[...,1]-np.maximum(a[...,0],a[...,2]); al=1-np.clip((z-25)/60,0,1); n,lb,st,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8)); al=al*cv2.dilate((lb==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((5,5),np.uint8))
f=a.copy(); f[...,1]=np.where(al<1,np.minimum(f[...,1],np.maximum(f[...,0],f[...,2])+8),f[...,1]); y,x=np.where(al>.5); print(x.min(),x.max(),y.min(),y.max()); q=a.shape[1]/2000
s=680/(y.max()-y.min()); cx=1000*q; M=np.float32([[s,0,960-cx*s],[0,s,208-y.min()*s]]); W=cv2.warpAffine(np.dstack([f*al[...,None],al]),M,(1920,1080),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); A=W[...,3:].clip(0,1)
O=W[...,:3]+G*(1-A); Image.fromarray(O.clip(0,255).astype(np.uint8)).save('wy/bieg_miecz_gora_start.png'); print(round(s,2))
