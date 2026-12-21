import sys, numpy as np
from PIL import Image
sys.path.insert(0,'/tmp/claude-0/-home-user/272255e6-9db2-57c5-83c6-200a2d7f510c/scratchpad/g547')
from scipy.ndimage import label, map_coordinates
src='/mnt/user-data/uploads/sal/materialy/grafika gemini/nowe/02_grobowiec_A3/grobowiec-taras.png'
im=Image.open(src).convert('RGBA'); a=np.asarray(im).astype(np.float32)
L,n=label(a[...,3]>40); sz=np.bincount(L.ravel()); sz[0]=0; a[...,3]*= (L==sz.argmax())
ys,xs=np.where(a[...,3]>40); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; a=a[y0:y1,x0:x1]; print('kadr',x0,x1,y0,y1,a.shape)
a[...,:3]*=a[...,3:]/255
W=1400; k=a.shape[1]/W; H0=a.shape[0]/k
B=float(sys.argv[1]) if len(sys.argv)>1 else 0.30
H=int(H0+B*W)+2
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
sy=(Y-B*X)*k; sx=X*k
from PIL import ImageFilter
out=np.stack([map_coordinates(a[...,c],[sy,sx],order=1,cval=0) for c in range(4)],-1)
al=np.maximum(out[...,3:],1e-3); out[...,:3]=np.clip(out[...,:3]*255/al,0,255)
o=Image.fromarray(np.clip(out,0,255).astype(np.uint8)); bb=o.getchannel('A').getbbox(); print(o.size,bb); o=o.crop((0,bb[1],W,bb[3])); o.save('taras.png'); print(o.size)
