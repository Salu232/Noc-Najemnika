# Tył na stojąco: ciało z akc1/a2 nr 4 (prawa ręka luźno), lewa ręka z dobg/a2 nr 0, miecz osobno w trzech ustawieniach
import numpy as np, cv2, sys
from PIL import Image
G=np.array([0,177,64.]); Z=2; N=832*Z
def kom(n,i):
    a=Image.open('../'+n+'.jpeg').convert('RGB').crop((i%3*832,i//3*832,i%3*832+832,i//3*832+832)).resize((N,N),Image.BICUBIC); a=np.asarray(a).astype(np.float32)
    z=a[...,1]-np.maximum(a[...,0],a[...,2]); al=1-np.clip((z-25)/60,0,1); a[...,1]=np.minimum(a[...,1],np.maximum(a[...,0],a[...,2])+10); return a,al
def pol(p,r=1.2):
    m=np.zeros((N,N),np.uint8); cv2.fillPoly(m,[np.round(np.array(p,float)*Z).astype(int)],255); return cv2.GaussianBlur(m,(0,0),r).astype(np.float32)/255
def warp(f,al,A):
    A=np.float32(A).copy(); A[:,2]*=Z; W=cv2.warpAffine(np.dstack([f*al[...,None],al]),A,(N,N),flags=cv2.INTER_CUBIC); return W[...,:3],W[...,3].clip(0,1)
def nad(d,g): return g[0]+d[0]*(1-g[1][...,None]), np.maximum(d[1],g[1])
f,al=kom('akc1/a2',4); d,da=kom('dobg/a2',0)
# ciało bez flaszki, lewej ręki i miecza
reka_l=pol([(270,200),(330,200),(352,236),(392,232),(376,262),(366,292),(352,318),(334,350),(322,362),(270,362)],.8)
miecz=pol([(498,428),(520,428),(536,448),(556,468),(572,470),(578,434),(594,434),(594,446),(590,464),(850,580),(850,656),(575,496),(566,516),(550,518),(548,504),(562,482),(545,470),(520,452),(498,452)],.8)
miecz=cv2.GaussianBlur(cv2.dilate((miecz>.4).astype(np.uint8),np.ones((13,13),np.uint8)).astype(np.float32),(0,0),1)
c=(f*al[...,None]*(1-reka_l)[...,None]*(1-miecz)[...,None], al*(1-reka_l)*(1-miecz))
g_=pol([(565,455),(585,436),(585,482),(557,482),(561,467)],.8); c=(c[0]*(1-g_)[...,None],c[1]*(1-g_))
# lewa ręka z drugiego rysunku
m=pol([(280,215),(380,215),(388,226),(376,250),(368,282),(356,300),(350,340),(346,385),(280,385)],.8)
s=1.07; L=warp(d,da*m,[[s,0,381-s*379],[0,s,239-s*226]]); c=nad(L,c)
fist=pol([(513,412),(550,410),(561,440),(564,456),(561,466),(557,483),(540,483),(528,474),(526,461),(534,455),(527,441),(521,431)],.8)
cv2.polylines(f,[np.round(np.array([(564,457),(561,467),(557,482),(552,484)],float)*Z).astype(int)],False,(12,9,8),4,cv2.LINE_AA)
reka=(f*(al*fist)[...,None],al*fist)
leb=pol([(556,468),(572,470),(578,434),(594,434),(594,446),(590,464),(850,580),(850,656),(575,496),(566,516),(550,518),(548,504),(562,482)],.8)  # jelec i ostrze
def sword(kat,dl):   # kat ekranowy docelowy; ostrze w źródle idzie pod 27 stopni od punktu (556,472)
    a0=np.deg2rad(27); a1=np.deg2rad(kat); u=np.array([np.cos(a0),np.sin(a0)]); v=np.array([-u[1],u[0]]); U=np.array([np.cos(a1),np.sin(a1)]); V=np.array([-U[1],U[0]])
    A=dl*np.outer(U,u)+np.outer(V,v)*(1 if dl>.9 else .95); p=np.array([556,474.]); q=np.array([546,474.]); t=q-A@p; return warp(f,al*leb,[[A[0,0],A[0,1],t[0]],[A[1,0],A[1,1],t[1]]])
W=[]
for kat,dl,tylem in ((104,.8,1),(-62,.85,1),(92,1,0)):
    x=sword(kat,dl); r=nad(x,c) if tylem else nad(c,x); r=nad(r,reka); W.append(r)
if __name__=='__main__':
    o=[]
    for i,(b,a) in enumerate(W):
        n,lb,st,_=cv2.connectedComponentsWithStats((a>.4).astype(np.uint8)); k=cv2.dilate((lb==1+np.argmax(st[1:,4])).astype(np.uint8),np.ones((5,5),np.uint8)); W[i]=(b*k[...,None],a*k)
    np.savez('tyl2.npz',**{f'b{i}':r[0] for i,r in enumerate(W)},**{f'a{i}':r[1] for i,r in enumerate(W)})
    for r in W: o.append((r[0]+G*(1-r[1][...,None]))[300:1480,420:1300].clip(0,255).astype(np.uint8))
    Image.fromarray(np.hstack(o)).resize((1980,885),Image.LANCZOS).save('t3.png'); Image.fromarray(np.hstack([x[540:740,560:760] for x in o])).resize((1980,660),3).save('t3z.png')
