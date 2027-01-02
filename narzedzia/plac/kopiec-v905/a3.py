# zasięg malunku: twarde krawędzie skał po ich własnym konturze, ziemia miękko w trawę gry (px oryginału)
import numpy as np,cv2
from PIL import Image
from r1 import mp,bl,u8,H,W,xx,yy
K=np.asarray(Image.open('r3.png').convert('RGB')).astype(np.float32)
# dół: trawa i głazy kończą się w wierszu 1511, niżej nic malowanego nie ma
LUM=K@np.array([.3,.59,.11],np.float32)
def przyciagnij(P,zas=9):   # obrys z ręki dociągnięty do zewnętrznej krawędzi czarnego konturu
    L=bl(LUM,1.0); P=np.array(P,float); Q=[]; lew=1 if np.sum(P[:,0]*np.roll(P[:,1],-1)-np.roll(P[:,0],-1)*P[:,1])>0 else -1
    for a,b in zip(P,np.roll(P,-1,0)):
        n=max(1,int(np.hypot(*(b-a))//3)); [Q.append((a+(b-a)*i/n,(b-a)/max(np.hypot(*(b-a)),1e-6))) for i in range(n)]
    o=[]
    for p,t in Q:
        nz=np.array([t[1],-t[0]])*lew; s=np.arange(zas+3,-zas-1,-1.); pts=p+nz*s[:,None]; v=L[np.clip(pts[:,1].round().astype(int),0,H-1),np.clip(pts[:,0].round().astype(int),0,W-1)]
        g=v[:-1]-v[1:]; ok=np.where(g>4)[0]; o.append(s[ok[0]]+.3 if len(ok) else np.nan)
    o=np.array(o); i=np.arange(len(o)); m=~np.isnan(o)
    if m.sum()<4: return P
    o=np.interp(i,i[m],o[m]); N=len(o); o=np.array([np.median(o[np.arange(k-3,k+4)%N]) for k in range(N)]); o=np.convolve(np.r_[o[-2:],o,o[:2]],[.15,.2,.3,.2,.15],'valid')
    return np.array([p+np.array([t[1],-t[0]])*lew*d for (p,t),d in zip(Q,o)])
# [skała/menhir] twarde wielokąty; odcinki schowane w środku malunku nie mają znaczenia
TW={
 'polka':[(566,905),(584,880),(600,842),(609,805),(650,780),(690,764),(725,758),(762,766),(801,768),(808,760),(820,727),(840,708),(880,688),(930,682),(968,678),(982,650),(998,620),(1010,570),(1035,556),(1075,541),(1115,534),(1150,537),(1200,538),(1232,538),(1260,640),(1260,900),(900,1060),(700,1000),(640,960),(600,985),(560,990),(552,960)],
 'M1':[(1619,402),(1622,330),(1627,290),(1636,270),(1647,269),(1655,290),(1657,350),(1662,402)],'M2':[(1651,432),(1655,380),(1664,340),(1668,322),(1683,312),(1697,322),(1701,380),(1706,455),(1660,460)],
 'M3':[(1711,352),(1716,280),(1722,242),(1745,228),(1755,235),(1762,290),(1767,345)],'M4':[(1821,352),(1826,260),(1834,210),(1850,196),(1868,197),(1874,225),(1880,290),(1886,352)],
 'M5':[(1941,392),(1945,320),(1950,250),(1958,235),(1972,234),(1985,250),(1992,320),(1994,392)],'M6':[(1995,440),(2003,330),(2010,308),(2018,304),(2029,315),(2034,400),(2030,440)],
 'M7':[(1912,470),(1914,400),(1918,350),(1929,329),(1940,324),(1953,330),(1961,370),(1966,420),(1968,475)],
 'kopiec':[(1500,470),(1512,450),(1540,425),(1575,402),(1600,385),(1622,376),(1700,344),(1716,338),(1770,333),(1820,331),(1886,331),(1942,340),(1994,362),(2034,378),(2060,392),(2090,412),(2112,430),(2132,455),(2155,472),(2178,490),(2192,512),(2200,540),(2200,700),(1700,720),(1500,640)],
 'zbocze':[(2292,530),(2312,536),(2360,540),(2412,546),(2432,568),(2450,605),(2478,622),(2493,640),(2502,680),(2490,700),(2455,735),(2412,790),(2405,838),(2400,868),(2376,900),(2342,925),(2320,900),(2300,800),(2280,650)],
}
def rys(P): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(np.array(P,float)*16).astype(np.int32)],255,cv2.LINE_AA,4); return m.astype(np.float32)/255
# drzewa na tle mgły: to, co ciemniejsze od tła obok
DRZ=[[(1374,426),(1386,426),(1398,450),(1414,520),(1376,520),(1386,500),(1380,460)],[(1408,275),(1440,275),(1480,345),(1500,350),(1490,390),(1460,410),(1490,470),(1447,480),(1438,415),(1425,395),(1405,370),(1400,345),(1425,345)],[(2296,478),(2345,505),(2352,452),(2372,455),(2392,500),(2380,520),(2365,600),(2300,640),(2300,540)],[(2395,600),(2420,560),(2440,505),(2452,505),(2470,535),(2466,545),(2455,585),(2420,615)]]
MIEKKO=[(96,1352),(112,1318),(150,1300),(215,1302),(300,1262),(395,1215),(470,1175),(545,1135),(566,1060),(560,985),(560,930),(600,905),(700,1000),(1200,560),(1262,500),(1300,482),(1350,466),(1400,452),(1470,450),(1540,440),(1560,500),(2150,520),(2212,480),(2285,500),(2300,560),(2440,700),(2402,838),(2394,868),(2340,920),(2330,1040),(2372,1060),(2390,1105),(2384,1146),(2330,1172),(2290,1186),(2260,1172),(2225,1158),(2190,1170),(2160,1158),(2120,1122),(2080,1146),(2010,1174),(1965,1184),(1910,1150),(1882,1120),(1850,1122),(1815,1170),(1800,1200),(1752,1222),(1700,1262),(1650,1302),(1590,1306),(1552,1296),(1540,1330),(1535,1362),(1480,1356),(1420,1338),(1390,1312),(1335,1310),(1330,1390),(1300,1440),(1180,1480),(1060,1508),(900,1530),(520,1532),(480,1505),(452,1470),(440,1420),(300,1420),(210,1412),(160,1402),(150,1372)]
def szum(s,seed): q=bl(np.random.default_rng(seed).standard_normal((H,W)).astype(np.float32),s); return q/q.std()
def alfa(par=dict(a=26)):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(np.array(MIEKKO,float)).astype(np.int32)],1); d=cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5)
    Lo=bl(LUM,.8)-bl(LUM,9); sk=bl(mp([(1320,1100),(2460,1100),(2460,1420),(1320,1420)]),8)   # skała urwiska: węższe przejście niż ziemia
    n=d+szum(13,1)*6*(1-.5*sk)+szum(4,2)*3+np.clip(-Lo if 0 else Lo,-14,14)*.4; w=26-14*sk; a=np.clip((n+5)/w,0,1); a=a*a*(3-2*a)
    k3=cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3)); j=LUM>54; am=a
    for k,P in TW.items():
        q=rys(przyciagnij(P,6 if k[0]=='M' else 8)); o=(z:=q<.5).copy()
        for _ in range(9): o|=(cv2.dilate(o.astype(np.uint8),k3)>0)&j
        o=cv2.morphologyEx((o&~z).astype(np.uint8),cv2.MORPH_OPEN,k3); o=(cv2.dilate(o,np.ones((3,3),np.uint8))>0)&(z|j); a=np.maximum(a,np.minimum(q,1-bl(o.astype(np.float32),.6)))
    t=cv2.morphologyEx(bl(LUM,.5),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))-LUM
    az=a.copy()
    for P in DRZ: a=np.maximum(a,np.clip((t-16)/16,0,1)*rys(P))
    a=a*(1-mp([(530,895),(573,895),(571,915),(562,944),(556,962),(540,975),(530,970)],.6))
    # źdźbła sterczące nad grzbietem kopca
    g=rys(TW['kopiec']); g=cv2.dilate(g,np.ones((29,9),np.uint8)); a=np.maximum(a,np.clip((t-16)/16,0,1)*g*(yy<530)); np.save('rant.npy',a-az>.02)
    return a
if __name__=='__main__':
    a=alfa(); np.save('a3.npy',a.astype(np.float32)); tl=np.array([62,62,42],np.float32); c=K*a[...,None]+tl*(1-a[...,None]); c=255*(u8(c)/255.)**.85; Image.fromarray(u8(c)).save('t_a.png')
