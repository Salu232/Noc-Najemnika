# v765: siedzi tyłem do nas na kłodzie, więc podudzie i but są za kłodą. Uruchomić raz, po posrednie.py.
import sys; sys.argv=['x','kb0_kb1_33']; import posrednie as p, numpy as np
from PIL import Image
A={}
for k in ('kg4','kg3_kg4_67','kg3_kg4_91','kg3_kg4_94','kg3_kg4_97'):
    pl,(x,y,w,h,ax,ay,m)=p.ARK[k]; x,y,w,h=map(int,(x,y,w,h))
    if pl not in A: A[pl]=np.array(Image.open('../../grafika/'+pl).convert('RGBA')).astype(np.float32)
    Y,X=np.mgrid[0:h,0:w]; dy=ay*h-157.7; dx=ax*w-60.6; lin=119+dy+.45*(X-95-dx); M=np.clip((lin-Y)/2+.5,0,1); M=np.where(X-dx>81,M,1); A[pl][y:y+h,x:x+w,3]*=M
for pl,a in A.items(): Image.fromarray(a.clip(0,255).astype(np.uint8)).save('../../grafika/'+pl,quality=92,method=6)
