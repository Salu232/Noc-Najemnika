import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
d=sys.argv[1]; i=sys.argv[2]
A=np.asarray(Image.open(f'{d}/z{i}.jpeg').convert('RGB')).astype(float); m=np.maximum(A[...,0],A[...,2]); a=1-np.clip((A[...,1]-m-6)/235,0,1); a=np.where(a<0.06,0,a); g=np.clip(m/np.maximum(a,0.05),0,255)
l,k=nd.label(a>0.3); s=nd.sum(a>0.3,l,range(1,k+1)); ob=nd.find_objects(l); duze=[j for j in np.argsort(-s) if s[j]>20000][:8]
np.savez_compressed(f'{d}/z{i}.npz',g=g.astype('uint8'),a=(a*255).astype('uint8'))
duze.sort(key=lambda j:(ob[j][0].stop>A.shape[0]*.52,ob[j][1].start)); r=[(ob[j][1].start,ob[j][0].start,ob[j][1].stop,ob[j][0].stop) for j in duze]; print(i,r)
