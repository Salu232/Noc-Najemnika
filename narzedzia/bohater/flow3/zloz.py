# Trzecia wersja klatek (Sal, 27.12, film z Flow: „o żeby tak trzymał miecz”): ręka luźno w dół, miecz wzdłuż nogi
from sk import *
def zapisz(f,al,n,stopy,srx,H,h):   # f już zmnożone przez al; h = wysokość postaci (głowa do stóp) w źródle
    s=H/h; M=np.float32([[s,0,960-srx*s],[0,s,985-stopy*s]]); W=cv2.warpAffine(np.dstack([f,al]),M,(1920,1080),flags=cv2.INTER_CUBIC if s>1 else cv2.INTER_AREA)
    a=W[...,3:].clip(0,1); O=W[...,:3]+G*(1-a); Image.fromarray(O.clip(0,255).astype(np.uint8)).save(n); print(n,round(s,2),np.where(a[...,0]>.5)[0].min(),np.where(a[...,0]>.5)[0].max())
for z,n in (('prz','dol'),('bok','bok')):
    d=np.load(z+'.npz'); b,a=d['b'],d['a']; n_,lb,st,_=cv2.connectedComponentsWithStats((a>.5).astype(np.uint8)); g=1+np.argmax(st[1:,4]); a=a*cv2.dilate((lb==g).astype(np.uint8),np.ones((5,5),np.uint8)); y,x=np.where(a>.5)
    zapisz(b*a[...,None],a,f'wy/bieg_miecz_{n}_start.png',y.max(),(x.min()+x.max())/2,780,y.max()-y.min())
im=np.asarray(Image.open('g_czysta.png')).astype(np.float32); f,al=rgba(im); y,x=np.where(al>.5); top=y.min()
zapisz(f*al[...,None],al,'wy/bieg_miecz_gora_start.png',892,985,680,570)
d=np.load('tyl2.npz')
for i in range(3):
    b,a=d[f'b{i}'],d[f'a{i}']; body=np.where(d['a0'][:, :1100]>.5)[0]; zapisz(b,a,f'wy/tyl_{i+1}.png',1400,850,780,body.max()-body.min())
