# łatanie małych miejsc (kreski podpisów, iskry) kawałkiem z sąsiedztwa, który najlepiej pasuje do brzegu dziury
import numpy as np, cv2
def lat(K,m,zakaz,r0=9,r1=46,ring=5,pas=1.4,step=1):
    """m: maska dziury (bool), zakaz: skąd nie wolno brać"""
    ys,xs=np.where(m)
    if not len(ys): return 0
    H,W=m.shape; p=ring+3; y0,y1,x0,x1=max(0,ys.min()-p),min(H,ys.max()+p+1),max(0,xs.min()-p),min(W,xs.max()+p+1)
    mm=m[y0:y1,x0:x1]; rg=cv2.dilate(mm.astype(np.uint8),np.ones((2*ring+1,2*ring+1),np.uint8)).astype(bool)&~zakaz[y0:y1,x0:x1]&~mm
    al=cv2.dilate(mm.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool); T=K[y0:y1,x0:x1]; best=(1e18,0,0)
    for dy in range(-r1,r1+1,step):
        for dx in range(-r1,r1+1,step):
            d=np.hypot(dx,dy)
            if d<r0 or d>r1: continue
            a,b,c,e=y0+dy,y1+dy,x0+dx,x1+dx
            if a<0 or c<0 or b>H or e>W: continue
            if zakaz[a:b,c:e][al].any(): continue
            S=K[a:b,c:e]; v=((S[rg]-T[rg])**2).mean()*(1+d/300)
            if v<best[0]: best=(v,dx,dy)
    v,dx,dy=best
    if v>1e17: return None
    S=K[y0+dy:y1+dy,x0+dx:x1+dx].copy(); f=cv2.GaussianBlur(cv2.dilate(mm.astype(np.uint8),np.ones((3,3),np.uint8)).astype(np.float32),(0,0),pas)[...,None]; f=np.clip(f*1.5,0,1)
    K[y0:y1,x0:x1]=T*(1-f)+S*f; return round(float(v),1),dx,dy
def linia(K,a,b,zakaz,w=11,odc=22,kropka=10,**kw):
    a,b=np.array(a,float),np.array(b,float); n=int(np.hypot(*(b-a))//odc)+1; H,W=zakaz.shape; out=[]
    for i in range(n):
        p=a+(b-a)*i/n; q=a+(b-a)*(i+1)/n; m=np.zeros((H,W),np.uint8); cv2.line(m,tuple(np.round(p).astype(int).tolist()),tuple(np.round(q).astype(int).tolist()),1,w)
        out.append(lat(K,(m>0)&zakaz,zakaz,**kw))
    if kropka: m=np.zeros((H,W),np.uint8); cv2.circle(m,tuple(np.round(b).astype(int).tolist()),kropka,1,-1); out.append(lat(K,m>0,zakaz,**{**kw,'r0':20,'r1':60}))
    return out
