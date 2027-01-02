import numpy as np, cv2
from PIL import Image
G=np.array([0,177,64.])
def kom(n,i,x0,y0): 
    a=Image.open('../'+n+'.jpeg').convert('RGB').crop((i%3*832,i//3*832,i%3*832+832,i//3*832+832)).crop((x0-60,y0-60,x0+440,y0+590)); a=a.resize((1000,1300),Image.BICUBIC); a=np.asarray(a).astype(np.float32); return a
def rgba(a,near=25):
    z=a[...,1]-np.maximum(a[...,0],a[...,2]); al=1-np.clip((z-near)/60,0,1); f=a.copy(); f[...,1]=np.minimum(f[...,1],np.maximum(f[...,0],f[...,2])+10); return f,al
def pol(p,r=1.2):
    m=np.zeros((1300,1000),np.uint8); cv2.fillPoly(m,[np.round(np.array(p,float)*2).astype(int)],255); return cv2.GaussianBlur(m,(0,0),r).astype(np.float32)/255
def warp(f,al,c,do,kat,sk):
    # kat dodatni = zgodnie z zegarem na ekranie
    M=cv2.getRotationMatrix2D((c[0]*2,c[1]*2),-kat,sk); M[0,2]+=(do[0]-c[0])*2; M[1,2]+=(do[1]-c[1])*2
    W=cv2.warpAffine(np.dstack([f*al[...,None],al]),M,(1000,1300),flags=cv2.INTER_CUBIC); return W[...,:3],W[...,3:].clip(0,1)
def nad(f,al,w): return w[0]+f*(1-w[1]), np.maximum(al,w[1][...,0])
