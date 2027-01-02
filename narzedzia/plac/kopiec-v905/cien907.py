# v906: cienie pod trzema skałami obozu, każda osobno, według własnego dolnego brzegu (zamiast pasów z v905)
import json,numpy as np,cv2,sys
from PIL import Image
from r1 import bl,H,W
d=json.load(open('stare.json')); X,Y,kx,ky=d['x'],d['y'],d['kx'],d['ky']
K=np.asarray(Image.open('r3.png').convert('RGB')).astype(np.float32); a=np.load('a3.npy')
ra=bl(np.load('rant.npy').astype(np.float32),.8)[...,None]; K=K*(1-ra)+cv2.erode(K,np.ones((3,3),np.uint8))*ra
yy,xx=np.mgrid[:H,:W].astype(np.float32)
K0=K.copy()
def trawa(poly,dx,dy,lustro=None):
    """przykrywa resztki starego malunku (drzewca i kamień spod skały z halabardą) trawą spod płotu obok; y w układzie płyty 2688x1501"""
    global K
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array([(x,y+81) for x,y in poly],np.int32)],255); m=bl(m.astype(np.float32)/255,1.1)[...,None]
    sx=(xx+dx) if lustro is None else (lustro-xx); z=cv2.remap(K0,sx,yy+dy,cv2.INTER_LINEAR); K=K*(1-m)+z*m
if '--bez' not in sys.argv:
    trawa([(668,1014),(701,1014),(701,1031),(697,1041),(684,1042),(674,1036),(664,1038)],-37,15)
    trawa([(696,1026),(714,1026),(726,1030),(730,1048),(716,1051),(706,1048),(695,1048)],0,8,1357)
def pasy(LL):
    sh=np.zeros((H,W),np.float32)
    for L,g,m in LL:
        t=np.zeros((H,W),np.uint8); cv2.polylines(t,[np.array(L,np.int32)],False,255,g,cv2.LINE_AA); sh=np.maximum(sh,bl(t.astype(np.float32)/255,4)*m*1.25)
    return sh
SK=[([(190,1338),(225,1349),(300,1352),(345,1342),(385,1330)],9,.5),([(108,1256),(180,1280),(260,1262)],8,.4),([(645,1122),(700,1134),(770,1134),(835,1118)],9,.5),([(962,1265),(1010,1290),(1080,1293),(1150,1290),(1200,1262)],9,.5)]
ZOST=[([(345,1170),(400,1206),(440,1210),(500,1180),(575,1142)],8,.45),([(735,876),(790,886),(850,868)],7,.4),([(672,1478),(712,1480)],7,.5),([(790,1480),(870,1480),(930,1470),(990,1452),(1050,1422),(1094,1392)],8,.5)]
def zloz(sh):
    na=1-(1-a)*(1-sh); c=(K*(a*(1-sh))[...,None]+np.array([13,13,9])*(na-a*(1-sh))[...,None])/np.maximum(na,1e-3)[...,None]
    im=np.dstack([np.clip(c,0,255),na*255]).astype(np.uint8); im[im[...,3]<3]=0; return im[81:]
at=Image.open('/tmp/v904/grafika/kurhan/wz-kopiec-zaslony5.webp').convert('RGBA')
def skala(war):
    im=Image.new('RGBA',(W,H))
    for p in d['paski']:
        if war(p): im.alpha_composite(at.crop((p[0],p[1],p[0]+p[2],p[1]+p[3])),(round((p[4]-X)/kx),round((p[5]-Y)/ky)+81))
    return np.asarray(im)[...,3].astype(np.float32)/255
M={'wlocznie_tyl':skala(lambda p:p[1]==926 and p[0]<270),'wlocznie':skala(lambda p:p[1]==926 and 270<p[0]<530),'halabarda':skala(lambda p:p[1]==686 and p[4]<8500)}   # v907: w v906 przez pomyłkę wzięty był namiot
if __name__=='__main__':
    '--bez' in sys.argv and print('odtwarza v905:',(zloz(pasy(SK+ZOST))==np.asarray(Image.open('plyta.png'))).all()); print(sorted({p[1] for p in d['paski'] if p[3] in(234,196)}),{k:float(v.sum()) for k,v in M.items()})
M['korzenie']=skala(lambda p:p[1]==686 and p[4]>8500)
def przes(m,dx,dy): return cv2.warpAffine(m,np.float32([[1,0,dx],[0,1,dy]]),(W,H))
def styk(m,mocB,mocS,dx,od,do_):
    """wąski styk tuż pod brzegiem + szerszy, bardzo słaby; od..do_: wysokość, na której cień narasta (bok skały bez cienia)"""
    # wąskie drzewce broni nie rzuca cienia skały
    m=cv2.morphologyEx((m>.5).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))).astype(np.float32)
    s=np.maximum(bl(przes(m,dx*.4,2.5),2.2)*mocB,bl(przes(m,dx,6),5)*mocS)
    return s*np.clip((yy-od)/(do_-od),0,1)
def nowe():
    C={'wlocznie_tyl':styk(M['wlocznie_tyl'],.36,.16,2,1215,1262),
       'wlocznie':styk(M['wlocznie'],.42,.18,2,1275,1322),
       'halabarda':styk(M['halabarda'],.44,.18,2,1075,1112),
       'korzenie':styk(M['korzenie'],.42,.17,2,1205,1250)}
    s=pasy(ZOST)
    for c in C.values(): s=np.maximum(s,c)
    return s
if __name__=='__main__':
    im=zloz(nowe()); Image.fromarray(im).save('plyta7.png')
    at6=Image.open('atlas.png'); P=json.load(open('paski.json'))
    def wid(pl):
        b=Image.new('RGBA',(W,H-81),(62,62,42,255)); b.alpha_composite(Image.fromarray(pl))
        for p in P: b.alpha_composite(at6.crop((p[0],p[1],p[0]+p[2],p[1]+p[3])),(max(0,round((p[4]-X)/kx)),max(0,round((p[5]-Y)/ky))))
        return b.convert('RGB').point(lambda v:int(255*(v/255)**.85))
    A,B=wid(np.asarray(Image.open('plyta.png'))),wid(im)
    o=Image.new('RGB',(1640,1560))
    for i,(x,y,w,h) in enumerate([(70,1120,410,195),(615,930,410,195),(925,1060,410,195)]):
        for j,q in enumerate((A,B)): o.paste(q.crop((x,y,x+w,y+h)).resize((816,390),3),(j*822,i*520//1))
    o.save('/tmp/pop/c906.jpg',quality=92)
    r=(np.asarray(im).astype(int)!=np.asarray(Image.open('plyta.png')).astype(int)).any(2); ys,xs=np.where(r); print('zmienione piksele',r.sum(),xs.min(),xs.max(),ys.min(),ys.max())
