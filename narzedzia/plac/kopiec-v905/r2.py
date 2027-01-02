# wejście bez mgły, zbocze bez mgły, obóz bez malowanego ogniska (px oryginału)
import numpy as np,cv2
from PIL import Image
from quilt import quilt
import r1; from r1 import mp,bl,u8,H,W,xx,yy
K=np.asarray(Image.open('r1.png').convert('RGB')).astype(np.float32).copy()
def kop(P,dx,dy,r=3,z=None,lus=None,j=1.,gl=0):
    """wielokąt P dostaje malunek z miejsca przesuniętego o (dx,dy); lus: oś odbicia w poziomie"""
    Z=K if z is None else z; X=(2*lus-xx if lus else xx)+dx; q=cv2.remap(Z,X.astype(np.float32),(yy+dy).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)*j
    k=mp(P,r)[...,None]; K[:]=K*(1-k)+q*k
def odmgl(P,r,g,cel,ab=None,s=18,moc=1.):   # ta sama farba, tylko z kontrastem, który zabrała mgła
    k=mp(P,r)[...,None]*moc; L=cv2.cvtColor((K/255).astype(np.float32),cv2.COLOR_RGB2LAB); o=L.copy(); lo=bl(L[...,0],s); o[...,0]=cel+(lo-cel)*.35+(L[...,0]-lo)*g
    if ab: 
        for c in(1,2): lc=bl(L[...,c],s); o[...,c]=ab[c-1]+(L[...,c]-lc)*1.1
    q=np.clip(cv2.cvtColor(o,cv2.COLOR_LAB2RGB),0,1)*255; K[:]=K*(1-k)+q*k
Z0=K.copy()
# --- zbocze na prawo od murów: mgła i zamglone drzewko zastąpione tą samą malowaną trawą
def zbocze():
    F=mp([(2150,690),(2165,640),(2185,612),(2199,580),(2206,540),(2212,470),(2282,462),(2290,530),(2302,560),(2296,578),(2306,598),(2296,622),(2274,650),(2288,668),(2312,676),(2300,692),(2285,705),(2262,728),(2250,741),(2200,741),(2150,733)])>.5
    Z=K.copy(); k0=bl(F.astype(np.float32),2.2)[...,None]
    kop([(2150,680),(2232,660),(2232,745),(2150,742)],0,103,7,Z)
    kop([(2222,655),(2312,655),(2312,745),(2222,745)],-515,270,7,Z,lus=2260)
    kop([(2160,600),(2312,592),(2312,672),(2222,690),(2160,690)],-515,328,8,Z)
    kop([(2196,535),(2310,535),(2310,606),(2196,612)],-300,-48,7,Z)
    kop([(2200,455),(2300,455),(2300,545),(2200,548)],-448,36,7,Z)
    N=K.copy(); K[:]=Z*(1-k0)+N*k0
    odmgl([(2280,530),(2480,560),(2500,650),(2440,700),(2330,690),(2270,660)],14,1.45,35,(-.8,10.5))
# --- wejście
def wejscie():
    global Z0
    Z=Z0
    # drobny bruk przed progiem: odbity kawałek ostrych płyt tuż poniżej i obok
    kop([(1492,772),(1560,748),(1604,727),(1662,727),(1664,790),(1640,806),(1560,808),(1500,806)],0,60,4,Z,lus=1560-20)
    kop([(1385,775),(1420,770),(1500,770),(1512,806),(1440,806),(1400,800)],80,44,5,Z)
    odmgl([(1510,640),(1610,640),(1612,720),(1560,752),(1505,752)],8,1.5,38,(-1.,9.)); odmgl([(1650,690),(1690,690),(1690,790),(1648,790)],6,1.4,39,(-1.,9.)); odmgl([(1430,690),(1505,690),(1505,745),(1425,745)],7,1.4,38,(-.5,9.))
    # kępy trawy u podstawy lewych głazów
    kop([(1408,752),(1420,715),(1440,728),(1452,705),(1470,722),(1500,712),(1512,735),(1508,772),(1470,783),(1415,778)],-352,-26,2.5,Z)
    kop([(1498,760),(1505,735),(1530,728),(1560,735),(1585,735),(1590,752),(1560,768),(1510,775)],92,112,2.5,Z)
    kop([(1612,800),(1622,772),(1645,768),(1675,780),(1690,800),(1680,822),(1620,826)],-22,62,3,Z)
    # wnętrze za progiem: ciemno jak w kopcu, bez fioletowej mgły
    k=mp([(1601,612),(1640,622),(1656,632),(1655,690),(1653,732),(1600,732)],1.2)[...,None]; g=np.clip((yy-610)/125,0,1)[...,None]; gr=bl(np.random.default_rng(2).standard_normal((H,W)).astype(np.float32),3); gr=(gr/gr.std())[...,None]
    K[:]=K*(1-k)+(np.array([15,14,12])+np.array([20,18,14])*g**2+gr*2.2)*k
# --- obóz: malowane ognisko zdjęte, zostaje ubita ziemia
def oboz():
    th=np.linspace(0,6.283,40); F=mp([(688+84*np.cos(t),1262+52*np.sin(t)) for t in th])>.5; F|=mp([(640,1240),(655,1190),(668,1130),(700,1130),(716,1185),(735,1240)])>.5
    Z=K.copy(); k0=bl(F.astype(np.float32),5)[...,None]
    # ta sama ręka malarza: ubita ziemia z obrazu Cmentarza Sala, kolor dopasowany do ziemi obozu
    C=cv2.cvtColor((np.asarray(Image.open('/home/user/cmen/kol.png').convert('RGB'))/255).astype(np.float32),cv2.COLOR_RGB2LAB); T=cv2.cvtColor((Z/255).astype(np.float32),cv2.COLOR_RGB2LAB); q=T[1305:1340,635:745].reshape(-1,3).mean(0)
    for (sx,sy,w,h),(dx,dy),r,fl in (((985,932,150,98),(612,1122),9,1),((395,1318,118,86),(688,1198),10,0),((1004,930,132,92),(586,1194),10,0)):
        p=C[sy:sy+h,sx:sx+w]; p=p[:,::-1] if fl else p; o=(p-cv2.GaussianBlur(p,(0,0),30))*[.62,.7,.7]+q-[1.2,0,0]; m=np.zeros((H,W),np.float32); m[dy+r:dy+h-r,dx+r:dx+w-r]=1; m=bl(m,r*.55)[...,None]; N=K.copy(); N[dy:dy+h,dx:dx+w]=np.clip(cv2.cvtColor(o.astype(np.float32),cv2.COLOR_LAB2RGB),0,1)*255; K[:]=K*(1-m)+N*m
    kop([(632,1275),(745,1275),(745,1314),(632,1314)],0,36,4,Z); kop([(585,1275),(640,1275),(640,1314),(585,1314)],62,37,4,Z); kop([(738,1275),(795,1275),(795,1314),(738,1314)],0,37,4,Z,lus=722)
    N=K.copy(); K[:]=Z*(1-k0)+N*k0
def urwisko():   # miejsca po ramkach podpisów: ta sama malowana skała
    Z=K.copy()
    kop([(2288,812),(2414,818),(2412,940),(2288,940)],-300,112,4,Z)
    kop([(2172,1046),(2292,1046),(2292,1192),(2172,1192)],-105,-32,5,Z); kop([(2280,1040),(2410,1040),(2410,1196),(2284,1196)],-284,-52,5,Z)
    from lat import lat
    for x,y,r in ((1023,699,7),(989,804,6),(1980,1122,7),(2413,1036,9),(2390,495,6),(1879,562,6),(681,1138,6),(672,1150,5),(655,1197,6),(852,1227,8),(1800,1180,1)):
        m=np.zeros((H,W),np.uint8); cv2.circle(m,(x,y),r,1,-1); lat(K,m>0,m>0,r0=r*2,r1=40)
if __name__=='__main__':
    zbocze(); wejscie(); oboz(); urwisko(); Image.fromarray(u8(K)).save('r2.png')
