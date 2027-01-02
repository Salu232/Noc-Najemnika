# pod płotem Atiego nie ma drugiego płotu; dół malunku dorobiony trawą z tego samego obrazu; resztki fioletu koło kamienia
import numpy as np,cv2
from PIL import Image
import r2; from r2 import mp,bl,u8,H,W,xx,yy
K=r2.K; K[:]=np.asarray(Image.open('r2.png').convert('RGB')).astype(np.float32)
from r2 import kop,odmgl
Z=K.copy()
ZR=[(1893,498,112,80),(2136,776,92,74),(1726,905,70,98),(1758,503,76,74)]   # czysta malowana trawa: zbocze, polana, przy kłodzie
def laka(x0,y0,x1,y1,Z,seed):
    """łąka z kawałków malowanej trawy: każdy rząd inaczej, brzegi miękkie, bez widocznej siatki"""
    g=np.random.default_rng(seed); y=y0-10; i=seed
    while y<y1:
        x=x0-int(g.integers(5,40))
        while x<x1:
            sx,sy,w,h=ZR[i%4]; i+=1; r=8; l=bool(g.integers(0,2)); kop([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],sx-x,sy-y,r,Z) if not l else kop([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],0,sy-y,r,Z,lus=(sx+w+x)/2); x+=w-22
        y+=52
def plot():
    F=mp([(655,1440),(660,1392),(668,1372),(678,1366),(698,1390),(706,1432),(790,1428),(795,1392),(802,1374),(812,1392),(840,1400),(858,1380),(862,1355),(874,1380),(905,1385),(908,1355),(930,1385),(938,1360),(926,1318),(936,1318),(955,1350),(965,1378),(990,1360),(990,1330),(998,1312),(1010,1345),(1030,1335),(1040,1318),(1046,1290),(1056,1288),(1064,1322),(1090,1315),(1100,1330),(1090,1375),(1040,1420),(1005,1445),(990,1470),(955,1500),(850,1512),(826,1508),(790,1468),(757,1441),(736,1436),(706,1455),(682,1480),(668,1462)])
    import rzeczy; gg=np.maximum(mp(rzeczy.R['gl1']['w'][0]),mp(rzeczy.R['gl2']['w'][0]))
    k0=(bl(cv2.dilate(F,np.ones((11,11),np.uint8)),1.8)*(1-bl(gg,.7)))[...,None]
    laka(640,1372,1120,1530,Z,1); laka(800,1342,915,1400,Z,3); kop([(905,1296),(985,1296),(985,1372),(905,1372)],-12,-62,9,Z); kop([(985,1288),(1068,1288),(1068,1362),(985,1362)],-98,-54,7,Z)
    N=K.copy(); K[:]=Z*(1-k0)+N*k0
def dol():
    # wiersze poniżej oryginału: trawa z polany przy pniach
    B=K.copy()
    laka(420,1502,1190,1581,B,2); f=np.clip((yy-1497)/12,0,1)[...,None]; K[:]=B*(1-f)+K*f
    import rzeczy
    g=np.maximum(mp(rzeczy.R['gl1']['w'][0]),mp(rzeczy.R['gl2']['w'][0]))*np.clip((1513-yy)/3,0,1); g=g[...,None]; K[:]=K*(1-g)+B*g
    # kępy u stóp głazów: wycięte źdźbła z tego samego malunku
    for (sx,sy,w,h),poz in (((1600,838,62,52),[(490,1478),(600,1484),(700,1480),(806,1476)]),((1072,702,78,55),[(540,1474),(648,1478),(752,1476)])):
        p=Z[sy:sy+h,sx:sx+w]; l=p.mean(2); yv,xv=np.mgrid[:h,:w].astype(np.float32); kr=np.clip(1-((xv-w/2)/(w*.48))**4,0,1); gora=h*.34+bl(np.random.default_rng(sx).standard_normal((1,w)).astype(np.float32),1.2)[0]*16; a=np.clip((yv-gora[None])/3,0,1)*kr*np.clip((h-yv)/8,0,1)
        for x,y in poz: K[y:y+h,x:x+w]=K[y:y+h,x:x+w]*(1-a[...,None])+p*a[...,None]
PROG=[(1566,739),(1613,760),(1660,779)]
def kepa(x,y,sx=1600,sy=838,w=62,h=52,lus=False,ziarno=1):
    p=Z[sy:sy+h,sx:sx+w]; p=p[:,::-1] if lus else p; yv,xv=np.mgrid[:h,:w].astype(np.float32); kr=np.clip(1-((xv-w/2)/(w*.48))**4,0,1); gora=h*.36+bl(np.random.default_rng(ziarno).standard_normal((1,w)).astype(np.float32),1.1)[0]*17+((np.arange(w)-w/2)/(w/2))**2*10
    a=(np.clip((yv-gora[None])/3,0,1)*kr*np.clip((h-yv)/9,0,1))[...,None]; x=int(x-w/2); y=int(y-h+8); K[y:y+h,x:x+w]=K[y:y+h,x:x+w]*(1-a)+p*a
def prog():   # trawa u stóp głazów i przed płytą, żeby nic nie kończyło się w powietrzu
    for i,(x,y) in enumerate(((1512,762),(1543,760),(1576,763),(1606,774),(1636,786),(1666,797))): kepa(x,y,lus=i%2==1,ziarno=40+i)
def reszta():
    odmgl([(1150,690),(1215,680),(1200,740),(1196,800),(1130,800),(1120,740)],16,1.25,39,(-1.,9.5),moc=.85); odmgl([(1318,690),(1400,680),(1410,800),(1340,815),(1328,760)],16,1.25,39,(-1.,9.5),moc=.85)
    kop([(1341,832),(1372,826),(1392,850),(1386,872),(1352,884),(1342,868)],70,38,4,Z)
    odmgl([(1262,505),(1330,465),(1420,440),(1500,430),(1470,520),(1440,560),(1400,560),(1290,560)],14,1.3,35,(-1.,10.5),moc=.9); odmgl([(1010,560),(1120,540),(1260,540),(1290,590),(1130,620),(1030,650)],14,1.2,37,(-.9,9.8),moc=.7); odmgl([(2200,470),(2290,480),(2300,560),(2200,560)],12,1.3,34,(-.8,11.),moc=.8)
    K2=K.copy(); q=mp([(1348,905),(1346,896),(1355,887),(1363,891),(1361,902)],.8)[...,None]; K[:]=K*(1-q*.35)
if __name__=='__main__': plot(); dol(); reszta(); prog(); Image.fromarray(u8(K)).save('r3.png')
