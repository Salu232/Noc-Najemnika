import numpy as np
from PIL import Image
def tlo(path, lo_t=14, sz=38):
    a=np.asarray(Image.open(path).convert('RGB')).astype(np.float32); H,W,_=a.shape
    smp=np.concatenate([a[:120,:120].reshape(-1,3),a[:120,-120:].reshape(-1,3),a[-120:,:120].reshape(-1,3),a[-120:,-120:].reshape(-1,3)])
    L=smp.mean(1); c0=smp[L<=np.percentile(L,8)].mean(0); c1=smp[L>=np.percentile(L,92)].mean(0)
    v=c1-c0; n=max(np.dot(v,v),1e-3)
    t=np.clip(((a-c0)@v)/n,0,1); B=c0+t[...,None]*v
    d=np.linalg.norm(a-B,axis=2)
    al=np.clip((d-lo_t)/sz,0,1)
    A=al[...,None]; C=np.clip((a-(1-A)*B)/np.maximum(A,0.05),0,255)
    return np.dstack([C,al*255]).astype(np.uint8)
