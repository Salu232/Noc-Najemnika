# v774 (Sal, 26.12: „ten mały wodospad nie pasuje do tego jak wychodzisz z miasta”): próg i wodospad znikają z obrazu mostka, pod spodem płynie potok gry (strumykOdnogi) i spokojnie wpada do rzeki.
# python3 mostek-bez-wodospadu.py <wz-mostek.webp> <wz-mostek-nurt.webp> <katalog wyniku>
import sys, numpy as np, cv2
from PIL import Image
K=2419/900; C=[(296,0),(600,0),(606,62),(560,86),(500,83),(470,92),(452,113),(438,112),(421,105),(408,112),(406,128),(385,122),(362,98),(334,88),(300,62)]
a=np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy(); H,W=a.shape[:2]; m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.int32(np.array(C)*K)],255)
mur=np.zeros((H,W),np.uint8); cv2.fillPoly(mur,[np.int32(np.array([(407,102),(421,94.5),(436,101),(437,111),(452,114),(640,165),(640,240),(407,240)])*K)],255)
r=np.random.default_rng(5); sz=cv2.resize(r.random((H//30+3,W//30+3)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)-.5
q=np.clip((cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),9)+sz*.5-.38)/.22,0,1); q[mur>0]=0
a[...,3]=(a[...,3]*(1-q)).astype(np.uint8); Image.fromarray(a).save(sys.argv[3]+'/wz-mostek.webp',quality=92,alpha_quality=100,method=4)
n=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32).copy(); h=n.shape[0]//2; qq=cv2.resize(cv2.dilate(q,np.ones((25,25))),(n.shape[1],h),interpolation=cv2.INTER_AREA)
n[:h,:,2]*=1-qq; n[h:]*=(1-qq)[...,None]; Image.fromarray(n.round().astype(np.uint8)).save(sys.argv[3]+'/wz-mostek-nurt.webp',lossless=True,method=6)
