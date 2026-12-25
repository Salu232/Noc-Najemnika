import numpy as np, math
from PIL import Image, ImageDraw
import os; S=os.environ.get('ECHA','/mnt/project-files/noc-kopie/echa')  # tu leżą obrazy źródłowe i wynik klucza (m.npz, c.npz)
z=np.load(S+'/m.npz'); X0,Y0,X1,Y1=250,60,850,780
P=Image.fromarray(np.dstack([z['g'][Y0:Y1,X0:X1],z['a'][Y0:Y1,X0:X1]]),'LA').convert('RGBA'); W,H=P.size
def maska(pkt):
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon([(x-X0,y-Y0) for x,y in pkt],fill=255); return m
tyl=maska([(330,462),(412,462),(430,464),(452,466),(454,475),(451,569),(480,572),(484,574),(498,580),(500,760),(325,760)])
przod=maska([(560,585),(575,574),(608,548),(613,536),(620,540),(640,536),(650,543),(662,540),(720,560),(720,760),(560,760)])
def tnij(m): a=np.asarray(P).copy(); a[...,3]=a[...,3]*(np.asarray(m)/255); return Image.fromarray(a)
N={'t':tnij(tyl),'p':tnij(przod)}; q=np.asarray(P).copy(); q[...,3]=q[...,3]*(1-np.maximum(np.asarray(tyl),np.asarray(przod))/255.); cialo=Image.fromarray(q)
# uda pod fartuchem: wycinek spodni odbity w górę
def dopchaj(n,kadr,odb,dokad):
    a=n.copy(); k=n.crop([kadr[0]-X0,kadr[1]-Y0,kadr[2]-X0,kadr[3]-Y0]).transpose(Image.FLIP_TOP_BOTTOM); a2=Image.new('RGBA',n.size); h=k.size[1]
    for i,dx in enumerate(dokad): kk=k if i%2==0 else k.transpose(Image.FLIP_TOP_BOTTOM); a2.alpha_composite(kk,(max(0,kadr[0]-X0+dx),kadr[1]-Y0-h*(i+1)))
    a2.alpha_composite(a); return a2
N['t']=dopchaj(N['t'],(369,466,450,560),0,[14]); N['p']=dopchaj(N['p'],(583,556,648,600),0,[-14,-32,-50])
HIP=(505-X0,425-Y0)
def noga(n,kat,skr):
    im=n.rotate(-kat,center=HIP,resample=Image.BICUBIC)
    if skr<1: a=im.crop((0,HIP[1],W,H)).resize((W,int((H-HIP[1])*skr)),Image.BICUBIC); im=im.copy(); im.paste((0,0,0,0),(0,HIP[1],W,H)); im.paste(a,(0,HIP[1]))
    return im
K=[]
for i in range(16):
    f=i/16*2*math.pi; q=(1-math.cos(f))/2; ps=math.sin(f)   # q: 0 rozkrok jak na rysunku, 1 nogi zamienione
    # rotate dodatni kat = w przód (stopa w prawo)
    pn=noga(N['p'],38*q,1-0.09*max(0,-ps)); tn=noga(N['t'],-36*q,1-0.09*max(0,ps))
    o=Image.new('RGBA',(W,H)); b=int(-9*(1-abs(2*q-1)))
    o.alpha_composite(tn); o.alpha_composite(pn)
    c=Image.new('RGBA',(W,H)); c.paste(cialo,(0,0)); o2=Image.new('RGBA',(W,H)); o2.alpha_composite(o); o2.alpha_composite(c); K.append((o2,b))
if __name__=='__main__':
    m=Image.new('RGBA',(W*4//2,H*2//2),(60,64,70,255))
    for i,(k,b) in enumerate(K): m.alpha_composite(k.resize((W//2,H//2)),((i%4)*W//2,i//4*H//2))
    m.convert('RGB').save(S+'/v.jpg')
