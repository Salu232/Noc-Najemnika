# krąg z runami i kamień: bez fioletu, zieleni i iskier; runy wyjęte do osobnych masek, kamień pod nimi naprawiony, potem wyryte na nowo
import numpy as np,cv2
from PIL import Image
from lat import lat
K=np.asarray(Image.open('p1.png').convert('RGB')).astype(np.float32).copy(); H,W=K.shape[:2]; yy,xx=np.mgrid[:H,:W].astype(np.float32)
bl=lambda q,s:cv2.GaussianBlur(q,(0,0),s); u8=lambda q:np.clip(q,0,255).astype(np.uint8)
def mp(P,r=0):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(np.array(P,float)*16).astype(np.int32)],255,cv2.LINE_AA,4); m=m.astype(np.float32)/255; return bl(m,r) if r else m
raw=np.asarray(Image.open('a4.jpeg').convert('RGB')).astype(np.float32); raw=np.vstack([raw,raw[::-1][:H-raw.shape[0]]])
c=lambda x,y:(x/3+1020,y/3+640)
RUNY=[(436,636,498,690),(322,660,432,722),(220,720,324,778),(180,766,256,814),(143,878,232,928),(272,1012,374,1082),(633,1098,672,1156),(880,1072,992,1144),(1022,1048,1094,1108),(1126,992,1226,1052),(1194,930,1286,984),(1222,816,1332,866),(1056,658,1152,710)]
ISK=[(435,257,15),(462,383,16),(408,466,14),(406,516,10),(437,560,15),(105,722,18),(415,742,20),(440,778,18),(1012,482,13),(1050,553,16),(963,247,12),(1097,337,11),(1410,838,24),(332,549,9),(283,455,9),(532,97,13),(640,70,12),(570,858,9),(655,853,11),(803,850,10),(848,876,9),(830,1017,13),(440,628,12)]
SMUGI=[([(1040,700),(1055,650),(1068,655),(1048,705)]),([(1062,800),(1120,780),(1142,790),(1128,822),(1068,832)]),([(1050,715),(1085,712),(1130,745),(1120,760),(1060,735)])]
ZNAK=mp([c(*p) for p in [(590,350),(690,345),(770,490),(770,660),(690,720),(640,715),(585,610)]])>.5
def maska_run():
    """kształt świecących linii z oryginału, ostro"""
    cie=np.zeros((H,W),bool); cie[960:1000,1390:1460]=True; cie[940:972,1415:1452]=True; mi=np.minimum(raw[...,0],raw[...,2]); s=np.where(cie,np.clip((mi-118)/45,0,1)*np.clip((raw[...,1]-62)/35,0,1),np.clip((mi-165)/50,0,1)*np.clip((raw[...,1]-95)/45,0,1)); b=np.zeros((H,W),bool)
    for x0,y0,x1,y1 in RUNY: a,d=c(x0,y0),c(x1,y1); b[int(a[1]):int(d[1])+1,int(a[0]):int(d[0])+1]=True
    a_,b_=slice(855,880),slice(1370,1406); s[a_,b_]=np.clip((raw[a_,b_,1]-150)/40,0,1)
    sp=np.zeros((H,W),np.float32); cv2.circle(sp,tuple(int(v) for v in c(440,632)),3,1,-1)
    zn=np.clip((raw[...,1]-120)/40,0,1)*np.clip((raw[...,2]-175)/30,0,1)
    return s*b*(1-sp),zn*ZNAK
def krag():
    global K
    R,Z=maska_run()
    w=np.clip((1.12-np.sqrt(((xx-1270)/335)**2+((yy-905)/np.where(yy<905,178,205))**2))/.24,0,1); w=np.maximum(w,mp([(1262,668),(1290,680),(1314,702),(1332,780),(1343,850),(1343,960),(1190,960),(1186,850),(1200,760),(1212,712),(1236,682)],2.5)); w=w*w*(3-2*w); w=w[...,None]
    L=cv2.cvtColor((K/255).astype(np.float32),cv2.COLOR_RGB2LAB); ws=(R<.05)&(Z<.05); ww=cv2.erode(ws.astype(np.uint8),np.ones((5,5),np.uint8)).astype(np.float32)+1e-3
    o=L.copy()
    for k,t in ((1,-1.),(2,9.3)): lo=bl(L[...,k]*ww,16)/bl(ww,16); o[...,k]=t+np.clip((L[...,k]-lo)*.45,-2.5,2.5)
    lo=bl(L[...,0]*ww,15)/bl(ww,15); gl=np.clip((lo-42)/12,0,1)*(1-mp([(1262,668),(1314,702),(1332,780),(1343,850),(1343,960),(1190,960),(1186,850),(1212,712)],4)); o[...,0]=L[...,0]+(-(lo-40)*.8+(L[...,0]-lo)*.45)*gl; 
    K2=cv2.cvtColor(o,cv2.COLOR_LAB2RGB)*255; K[:]=K*(1-w)+K2*w
    zk=np.zeros((H,W),np.uint8); zk[(cv2.dilate(R,np.ones((9,9),np.uint8))>.08)]=1
    for x,y,r in ISK: cv2.circle(zk,tuple(int(round(v)) for v in c(x,y)),max(3,int(round(r/3))+1),1,-1)
    for P in SMUGI: zk|=(mp([c(*p) for p in P])>.5).astype(np.uint8)
    zk=zk>0; zz=zk|(cv2.dilate(Z,np.ones((11,11),np.uint8))>.05)
    n,l,st,_=cv2.connectedComponentsWithStats(zk.astype(np.uint8))
    for i in range(1,n):
        x,y,ww_,hh,a=st[i]
        if a<2: continue
        # dużą runę łatam po kawałku, żeby każdy kawałek trafił w swój kamień
        s=12
        for y0 in range(y,y+hh,s):
            for x0 in range(x,x+ww_,s):
                m=np.zeros((H,W),bool); m[y0:y0+s,x0:x0+s]=True; m&=(l==i)
                if m.any(): lat(K,m,zz,r0=6,r1=34,pas=1.1)
    m=(cv2.dilate(Z,np.ones((11,11),np.uint8))>.05); x0,y0,x1,y1=1195,740,1290,890; q=cv2.inpaint(u8(K[y0:y1,x0:x1]),m[y0:y1,x0:x1].astype(np.uint8),5,cv2.INPAINT_TELEA).astype(np.float32); q=bl(q,1.2)
    g=np.random.default_rng(4).standard_normal(q.shape[:2]).astype(np.float32); g=bl(g,1.1); g=g/g.std()*3.2; f=bl(m[y0:y1,x0:x1].astype(np.float32),1.)[...,None]; K[y0:y1,x0:x1]=K[y0:y1,x0:x1]*(1-f)+(q+g[...,None])*f
    return R,Z
def wyryj(R,Z):
    # rowek: ciemne wnętrze, jaśniejsza dolna krawędź jak w innych rysach na tych płytach
    for M,c_,sz in ((R,(30,27,22),1.0),(Z,(24,22,19),1.6)):
        m=np.clip(bl(M,.55)*1.35,0,1); d=cv2.warpAffine(m,np.float32([[1,0,sz*.5],[0,1,sz]]),(W,H)); kr=np.clip(d-m,0,1)[...,None]
        K[:]=K*(1+.30*kr)+6*kr; t=(m*.84)[...,None]; K[:]=K*(1-t)+(np.array(c_)*.75+K*.12)*t
if __name__=='__main__':
    R,Z=krag(); np.savez_compressed('runy.npz',R=R.astype(np.float32),Z=Z.astype(np.float32)); Image.fromarray(u8(K)).save('r1_bez.png'); wyryj(R,Z); Image.fromarray(u8(K)).save('r1.png')
    Image.fromarray(u8(K[640:1060,1020:1540])).resize((1560,1260),3).point(lambda v:int(255*(v/255)**.8)).save('m1.jpg',quality=90)
