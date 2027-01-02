import cv2,numpy as np,json
G='/home/user/noc-najemnika/grafika/kurhan/'; J=json.load(open('stare.json')); J=J if isinstance(J,dict) else J[0]
T=cv2.imread(G+'wz-straznica5.webp',-1); Z=cv2.imread(G+'wz-straznica-zaslony5.webp',-1); A=cv2.imread('a6w.png'); H,W=T.shape[:2]
X,Y,KX,KY=J['x'],J['y'],J['kx'],J['ky']
def zloz(T,paski=J['paski'],Z=Z):
    o=T.astype(np.float32).copy(); al=np.zeros((H,W),np.float32); idx=np.full((H,W),-1,int)
    for i,p in sorted(enumerate(paski),key=lambda q:q[1][6]):
        u,v,w,h,x,y=p[:6]; x0=int(round((x-X)/KX)); y0=int(round((y-Y)/KY)); s=Z[v:v+h,u:u+w].astype(np.float32); h,w=s.shape[:2]
        a0,b0=max(0,-x0),max(0,-y0); s=s[b0:min(h,H-y0),a0:min(w,W-x0)]; yy=slice(y0+b0,y0+b0+s.shape[0]); xx=slice(x0+a0,x0+a0+s.shape[1]); a=s[...,3:]/255
        o[yy,xx,:3]=o[yy,xx,:3]*(1-a)+s[...,:3]*a; o[yy,xx,3:]=o[yy,xx,3:]*(1-a)+255*a; al[yy,xx]=al[yy,xx]*(1-a[...,0])+a[...,0]; idx[yy,xx][a[...,0]>.5]=i
    return o,al,idx
if __name__=='__main__':
    o,al,idx=zloz(T); np.savez_compressed('zl.npz',al=al,idx=idx); cv2.imwrite('zlozone.png',np.clip(o,0,255).astype(np.uint8))
    lab=lambda q:cv2.cvtColor((q/255).astype(np.float32),cv2.COLOR_BGR2LAB); L0=lab(A.astype(np.float32)); L1=lab(o[...,:3])
    ok=(o[...,3]>250); ok&=~(((A[...,2].astype(int)-A[...,0])>40)); 
    f=lambda L:np.stack([np.ones_like(L[...,0]),L[...,0]/50,L[...,1]/20,L[...,2]/20,(L[...,0]/50)**2,(L[...,1]/20)**2,(L[...,2]/20)**2,L[...,0]*L[...,1]/1e3,L[...,0]*L[...,2]/1e3],-1)
    F=f(L0); m=ok.copy()
    for k in range(4):
        C,_,_,_=np.linalg.lstsq(F[m][::7],L1[m][::7],rcond=None); P=F@C; e=np.abs(P-L1).sum(-1); m=ok&(e<np.percentile(e[ok],75)); print(e[ok].mean(),e[m].mean())
    w=m.astype(np.float32); B=lambda q:cv2.GaussianBlur(q,(0,0),28); wb=B(w)+1e-3; loc=np.stack([B((L1-P)[...,c]*w)/wb for c in range(3)],-1); loc*=np.clip(wb/.05,0,1)[...,None]; np.save('kmap.npy',C)
    N=np.clip(cv2.cvtColor((P+loc).astype(np.float32),cv2.COLOR_LAB2BGR),0,1)*255; cv2.imwrite('ton.png',N.astype(np.uint8))
    r=np.abs(lab(N)-L1).sum(-1); r=cv2.GaussianBlur(r,(0,0),2); r[o[...,3]<20]=0; cv2.imwrite('roz.png',np.clip(r*4,0,255).astype(np.uint8))
    bg=np.zeros((H,W,3),np.float32)+(255,0,255); a=o[...,3:]/255; cv2.imwrite('zl.jpg',(o[...,:3]*a+bg*(1-a)).astype(np.uint8)); cv2.imwrite('ton.jpg',N.astype(np.uint8))
