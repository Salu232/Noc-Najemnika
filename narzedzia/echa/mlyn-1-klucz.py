import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
d=sys.argv[1]
def klucz(p):
    A=np.asarray(Image.open(p).convert('RGB')).astype(float); m=np.maximum(A[...,0],A[...,2]); a=1-np.clip((A[...,1]-m-6)/235,0,1); a=np.where(a<0.06,0,a); g=np.clip(m/np.maximum(a,0.05),0,255)
    return g,a
for n,o in (('3c8d5f19ea06b269','m'),('d8fc5dd4bbd0ef35','c')):
    g,a=klucz(f'{d}/{n}.jpeg'); l,k=nd.label(a>0.3); ob=nd.find_objects(l); s=nd.sum(a>0.3,l,range(1,k+1))
    np.savez_compressed(f'{d}/{o}.npz',g=g.astype('uint8'),a=(a*255).astype('uint8'))
    print(o,[(int(s[i]),ob[i][1].start,ob[i][0].start,ob[i][1].stop,ob[i][0].stop) for i in np.argsort(-s)[:9]])
