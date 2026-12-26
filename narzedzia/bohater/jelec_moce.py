# v763: mosiężny jelec z obrazu z przodu na stalowy
import sys; sys.argv=['x','xb0_xb1_33']; sys.path.insert(0,'.')
import posrednie as p, numpy as np; from PIL import Image
f='../../grafika/bohater-moce.webp'; A=np.array(Image.open('../../grafika/bohater-moce.webp').convert('RGBA')).astype(np.float32); Wj={'xd0':(52,83),'xd1':(109,59),'xd2':(36.5,108.5),'xd3':(36.5,88),'xd4':(74,44),'xd5':(108,78)}
Y,X=np.mgrid[0:A.shape[0],0:A.shape[1]]
for k,J in Wj.items():
    x,y,w,h=map(int,p.ARK[k][1][:4]); m=np.array(p.UKL[k]['m'],float).reshape(2,2); d=(m[1]-m[0])/np.linalg.norm(m[1]-m[0]); P=np.dstack([X-x,Y-y])-np.array(J); al,po=P@d,np.abs(P@np.array([-d[1],d[0]]))
    c=A[...,:3]; M=(np.abs(al)<6)&(po<17)&((c[...,0]-c[...,2]>14)&(c.mean(-1)>34)|(c.mean(-1)>70)); M&=(X>=x)&(X<x+w)&(Y>=y)&(Y<y+h); print(k,int(M.sum()))
    g=c.mean(-1,keepdims=True); n=g*np.array([1.03,1.0,.96])*1.35; A[M,:3]=(c*.12+n*.88)[M]
Image.fromarray(A.clip(0,255).astype(np.uint8)).save(f,quality=92,method=6)
im=Image.open(f).convert('RGBA'); x0=int(p.ARK['xd0'][1][0]); t=Image.new('RGB',(im.width-x0,im.height),(74,82,72)); q=im.crop((x0,0,im.width,im.height)); t.paste(q,(0,0),q); t.resize((t.width*2,t.height*2)).save('/tmp/jelec.jpg')
