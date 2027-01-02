import numpy as np, cv2
from PIL import Image
from lat import lat,linia
K=np.asarray(Image.open('kol.png')).astype(np.float32).copy(); H,W=K.shape[:2]; S=lambda p:(p[0]*1.344,p[1]*1.344)
from kolor import LIN,RAM,raw
Z=np.load('podp.npy')>0; Z=cv2.dilate(Z.astype(np.uint8),np.ones((3,3),np.uint8))>0
R=raw.astype(np.float32)
# iskry: małe pomarańczowe i różowe punkty na ciemnym malunku
r,g,b=R[...,0],R[...,1],R[...,2]
isk=((r-b>42)&(r>118))|((np.minimum(r,b)-g>52)&(np.maximum(r,b)>150)); n,l,st,ce=cv2.connectedComponentsWithStats(isk.astype(np.uint8)); IS=np.zeros((H,W),np.uint8); lista=[]
for i in range(1,n):
    x,y,w,h,a=st[i]
    if a<130 and max(w,h)<26 and not ((440<x<800) and (1100<y<1330)) and not (1040<x<1520 and 690<y<1040) and not (x<1150 and y>960): IS[l==i]=1; lista.append((x,y,w,h))
IS=cv2.dilate(IS,np.ones((7,7),np.uint8))
for x,y,q in ((849,937,7),(374,950,6),(410,956,6),(219,1103,7),(974,1349,6),(906,1244,5),(568,802,6)): cv2.circle(IS,(x,y),q,1,-1)
Z0=Z.copy(); Z|=IS>0
if __name__=='__main__':
    for i,(x0,y0,x1,y1) in enumerate(LIN): print(i,linia(K,S((x0,y0)),S((x1,y1)),Z))
    Zl=IS>0; n,l,st,ce=cv2.connectedComponentsWithStats(Zl.astype(np.uint8)); ile=0
    for i in range(1,n):
        x,y,w,h,a=st[i]; 
        if y<150: continue
        v=lat(K,l==i,Z,r0=max(w,h),r1=44); ile+=1
    print('iskry',ile); Image.fromarray(K.clip(0,255).astype(np.uint8)).save('p1.png')
    i=Image.open('p1.png'); i.crop((0,800,1344,1560)).save('m1.jpg',quality=90); i.crop((950,400,2294,1160)).save('m2.jpg',quality=90); i.crop((1344,100,2688,860)).save('m3.jpg',quality=90)
