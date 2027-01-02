# wz-straznica6 (tło), wz-straznica-zaslony6 (paski), wz-straznica-bruk2 (płyty nad koleinami)
import buduj2 as b
from buduj2 import *
from PIL import Image
K,A=b.K,b.A
# v908: dolna skarpa przy źródle: ostrzejszy kamień z malunku Sala, lewy koniec bez pionowego cięcia (płyta i cień)
ton=cv2.imread('ton.png').astype(np.float32)[:H,:W]; ms=np.zeros((H,W),np.float32); cv2.fillPoly(ms,[np.array([(1140,1078),(1215,1068),(1290,1052),(1338,1052),(1352,1100),(1366,1180),(1140,1180)])],1.); ms=cv2.GaussianBlur(ms,(0,0),5)*(A>.85)
wn=ms>.9; d=(K[wn].mean(0)-ton[wn].mean(0))*.6; print('ton skarpy',d.round(1)); K[:]=K*(1-ms[...,None])+(ton+d)*ms[...,None]
kr=np.interp(np.arange(H),[1000,1139,1146,1153,1160,1168,1176],[0,1190.5,1193,1197,1203,1211,1222]); ob=np.clip((xx-kr[:,None])/1.4,0,1); cz=np.clip((xx-1192)/40,0,1); cz=cz*cz*(3-2*cz); st=(A>.97)
dolna=(yy>1138)&(xx>1172)&(xx<1260); A[:]=np.where(dolna,np.where(st,A*ob,A*cz),A)
# górny plac pod schodami: duża płyta była w połowie starta (w malunku wchodził na nią podpis), wraca cała
t2=cv2.imread('ton.png')[:H,:W]; t2=t2.astype(np.float32); R=np.random.default_rng(3); zn=lambda q:(lambda n:n/n.std())(cv2.GaussianBlur(R.normal(0,1,(H,W)).astype(np.float32),(0,0),q))[...,None]
def mw(pts,s):
    m=np.zeros((H,W),np.float32); cv2.fillPoly(m,[np.array(pts)],1.); return cv2.GaussianBlur(m,(0,0),s)
pk=np.zeros((H,W),np.float32); cv2.circle(pk,(480,968),20,1,-1); cv2.line(pk,(480,967),(430,930),1,19); pk=cv2.GaussianBlur(pk,(0,0),2.5)
licem=mw([(433,974),(446,965),(463,961),(488,960),(505,964),(512,970),(530,977),(498,988),(472,983),(452,984),(436,980)],.7)
kol=t2[972:981,504:520].reshape(-1,3).mean(0); lico=kol+zn(9)*1.8+zn(2.5)*1.1+zn(.7)*1.0+((964-yy)*.25)[...,None]   # lico płyty w miejscu, gdzie w malunku stał podpis
w=(pk*licem)[...,None]; t2=t2*(1-w)+lico*w; kr_=(np.clip(licem-mw([(434,976),(447,967),(464,963),(488,962),(504,966),(511,972),(528,978),(498,987),(472,982),(452,983),(437,979)],.7),0,1)*(yy<973)*pk)[...,None]; t2=t2*(1-kr_*.45)
mg=np.zeros((H,W),np.float32); cv2.fillPoly(mg,[np.array([(395,990),(425,972),(428,958),(452,950),(500,950),(540,948),(590,978),(598,996),(560,1006),(500,1002),(430,1000)])],1.); mg=cv2.GaussianBlur(mg,(0,0),4); mg*=1-np.clip(pk*1.2,0,1)*(1-licem)
pier=mg>.9; d2=(K[pier].mean(0)-t2[pier].mean(0))*.7; print('ton placu',d2.round(1)); K[:]=K*(1-mg[...,None])+(t2+d2)*mg[...,None]
# v908: obrysy rysowane ręcznie; ziemia pod stojakiem B z malunku (bez jasnych smug obok włóczni)
import obrysy as ob_
MO={n:ob_.maska(w,d,H,W) for n,w,d in (('kosz',ob_.KOSZ,[]),('A',ob_.STOJAK_A,[]),('st',ob_.STERTA,ob_.STERTA_DZIURY),('B',ob_.STOJAK_B,[]))}
tn=cv2.imread('ton.png').astype(np.float32)[:H,:W]; g=mw([(940,722),(952,708),(1060,712),(1092,760),(1100,830),(1065,848),(1040,850),(1000,842),(950,822),(922,800),(926,760)],5); wl=g>.9; d3=(np.median(K[wl],0)-np.median(tn[wl],0)); print('ton stojaka',d3.round(1)); ge=(g*(1-np.clip(cv2.dilate(MO['B'],np.ones((2,2),np.uint8)),0,1)))[...,None]; K[:]=K*(1-ge)+(tn+d3)*ge
# cień skałek źródła był ucięty pionowo na brzegu swojego obrazka (x 6611): przedłużenie, które gaśnie w trawie
from PIL import Image as Im_
zr=np.asarray(Im_.open('/tmp/v907/grafika/kurhan/wz-zrodlo.webp').convert('RGBA')).astype(np.float32); kol0=np.interp(yy[:,0],(1852+np.arange(560)/3-Y)/KY,cv2.GaussianBlur(zr[:,1:2,3].astype(np.float32),(1,7),0)[:,0]/255,0,0)
brz=(6611-X)/KX; od=np.clip((brz-xx-.5)/28,0,1); ga=(1-od)**1.8*kol0[:,None]*1.02*np.clip(brz-xx+.14,0,1); ga=np.where(A>.5,0,ga); AN=ga+A*(1-ga); K[:]=np.where(ga[...,None]>0.004,(zr[300:400,2,:3][:,::-1].mean(0)*ga[...,None]+K*(A*(1-ga))[...,None])/np.maximum(AN,1e-3)[...,None],K); A[:]=AN
# ciemna pionowa smuga na ziemi obok progu wieży: ten fragment z malunku
tp=cv2.imread('ton.png').astype(np.float32)[:H,:W]; gp=mw([(876,586),(908,590),(915,602),(960,602),(966,622),(930,636),(900,642),(872,643),(860,632),(868,612)],3.5); wp=gp>.9; d5=np.median(K[wp],0)-np.median(tp[wp],0); print('ton progu',d5.round(1)); K[:]=K*(1-gp[...,None])+(tp+d5)*gp[...,None]
im=np.clip(np.dstack([K,A*255]),0,255).astype(np.uint8); im[im[...,3]<3]=0
# stare paski głazu z wzorca (173–185): co z nich widać
P=[list(p) for p in J['paski']]; ZZ=Z.copy(); H2=ZZ.shape[0]
n0=zloz(T,[P[i] for i in range(224,241)])[1]; stare=zloz(T,[P[i] for i in range(173,186)])[1]; print('stare paski glazu: px',int((stare>.1).sum()),'poza nowym',int(((stare>.1)&(n0<.1)).sum()))
for i in range(173,186):
    u,v,w,h,x,y=P[i][:6]; x0=int(round((x-X)/KX)); y0=int(round((y-Y)/KY)); q=n0[y0:min(H,y0+h),x0:x0+w]; ZZ[v:v+q.shape[0],u:u+w,3]=(ZZ[v:v+q.shape[0],u:u+w,3]*(q>.1)).astype(np.uint8); 
    if q.shape[0]<h: ZZ[v+q.shape[0]:v+h,u:u+w,3]=0
# paski muru za szopą: bohater za murem jest zasłonięty
nowe=[]
def pas(mask,x0,x1,baza,szer=33):
    e=np.linspace(x0,x1,int(round((x1-x0)/szer))+1).round().astype(int)
    for u,v in zip(e[:-1],e[1:]):
        v2=min(x1,v+1); zb=baza((u+v)/2); m=mask[:,u:v2].copy(); yb=np.array([baza(q) for q in range(u,v2)])[None]; m*=np.clip((yb-8-yy[:,u:v2])/3,0,1); ys=np.where(m.max(1)>.03)[0]; a,c=ys[0],ys[-1]+1
        nowe.append((np.clip(np.dstack([K[a:c,u:v2],m[a:c]*255]),0,255).astype(np.uint8),X+u*KX,Y+a*KY,Y+zb*KY))
pas(ml,853,1017,lambda x:385+(950-x)*.5); pas(mr,1377,1484,lambda x:378+(x-1390)*.5)
STARE=[(1242,777),(57,777),(1378,908),(1277,777),(1153,598),(1468,598),(593,908),(176,908),(1789,777),(1172,777),(1824,777),(787,777),(1397,908),(577,777),(1137,777),(497,777),(2013,598)]
wyr=[p for p in P if tuple(p[:2]) in STARE]; assert len(wyr)==17; P=[p for p in P if tuple(p[:2]) not in STARE]
for p in wyr: ZZ[p[1]:p[1]+p[3],p[0]:p[0]+p[2]]=0
ziem,dzi=[ob_.maska([q],[],H,W) for q in (ob_.PROG_ZIEMIA,ob_.PROG_DZIURY)]
for p in P:
    if tuple(p[:2]) in ((702,2),(562,2),(1991,2),(212,598)):
        u,v,w,h,x,y=p[:6]; x0,y0=int(round((x-X)/KX)),int(round((y-Y)/KY)); t=ZZ[v:v+h,u:u+w].astype(np.float32); al=np.maximum(t[...,3]/255,dzi[y0:y0+h,x0:x0+w]); al*=1-ziem[y0:y0+h,x0:x0+w]; t[...,:3]=np.where(dzi[y0:y0+h,x0:x0+w,None]>0,K[y0:y0+h,x0:x0+w],t[...,:3]); t[...,3]=al*255; ZZ[v:v+h,u:u+w]=t.clip(0,255).astype(np.uint8)
palz=ob_.maska(ob_.PALISADA_ZIEMIA,[],H,W)
for p in P:
    u,v,w,h,x,y,z=p[:7]; x0,y0=int(round((x-X)/KX)),int(round((y-Y)/KY))
    if x0>=1270 and x0<1440 and 1510<z<1570 and y0<665: ZZ[v:v+h,u:u+w,3]=(ZZ[v:v+h,u:u+w,3]*(1-palz[y0:y0+h,x0:x0+w])).astype(np.uint8); print('pal',x0,round(z))
for m,kol in ((MO['kosz'],[(667,700,752.6),(700,733,752.6)]),(MO['A'],[(924,952,557.2),(952,984,566.9),(984,1016,576.7),(1016,1048,586.4),(1048,1069,586.4)]),(MO['st'],[(1043,1079,602.2),(1079,1111,610.2),(1111,1143,605),(1143,1160,598.1)]),(MO['B'],[(926,955,821.3),(955,987,832.4),(987,1019,843.6),(1019,1052,854.8),(1052,1086,850)])):
    c0,c1=kol[0][0],kol[-1][1]; assert m[:,:c0].max()==0 and m[:,c1:].max()==0
    for u,v,zb in kol:
        v2=min(c1,v+1); q=m[:,u:v2]; ys=np.where(q.max(1)>.01)[0]; a,c=ys[0],ys[-1]+1; nowe.append((np.clip(np.dstack([K[a:c,u:v2],q[a:c]*255]),0,255).astype(np.uint8),X+u*KX,Y+a*KY,Y+zb*KY))
# dwa rzędy na dole arkusza
AW=ZZ.shape[1]; xs=0; hh=max(q[0].shape[0] for q in nowe); ZZ=np.vstack([ZZ,np.zeros((hh+2,AW,4),np.uint8)])
for q,x,y,z in nowe:
    h,w=q.shape[:2]; assert xs+w<=AW; ZZ[H2+1:H2+1+h,xs:xs+w]=q; P.append([xs,H2+1,w,h,round(float(x),1),round(float(y),1),round(float(z),1)]); xs+=w+2
P.sort(key=lambda p:p[6]); json.dump(P,open('paski6.json','w')); print('paski',len(J['paski']),'->',len(P),ZZ.shape)
ZZ[ZZ[...,3]<3]=0
# płyty na drodze
BR=PLY[:3]+[[(204,1066),(214,1060),(248,1057),(262,1053),(285,1061),(312,1070),(326,1075),(341,1096),(330,1108),(303,1111),(280,1104),(265,1099),(235,1097),(224,1085)],[(214,1120),(232,1108),(246,1103),(266,1105),(292,1115),(301,1121),(303,1126),(314,1141),(310,1147),(290,1146),(268,1150),(240,1147),(222,1139)],[(301,1120),(322,1117),(333,1124),(330,1131),(317,1140),(311,1136)],[(321,1056),(345,1048),(372,1054),(390,1073),(383,1083),(350,1090),(339,1082)],[(345,1133),(358,1124),(375,1125),(389,1138),(360,1144),(348,1141)],[(354,1100),(366,1094),(384,1092),(393,1104),(388,1116),(368,1118),(358,1112)]]
m=np.zeros((H,W),np.float32)
for q in BR: m=np.maximum(m,mp(q,.5))
ys,xs_=np.where(m>.02); a,c,u,v=ys.min()-2,ys.max()+3,xs_.min()-2,xs_.max()+3; br=np.clip(np.dstack([K,m*255]),0,255).astype(np.uint8)[a:c,u:v]; br[br[...,3]<3]=0
json.dump({'x':round(float(X+u*KX),1),'y':round(float(Y+a*KY),1)},open('bruk.json','w')); print(open('bruk.json').read(),br.shape)
for n,q in (('wz-straznica6',im),('wz-straznica-zaslony6',ZZ),('wz-straznica-bruk2',br)): Image.fromarray(q[...,[2,1,0,3]]).save(n+'.webp',quality=93,method=5)
o,_,_=zloz(im,P,ZZ); a_=o[...,3:]/255; cv2.imwrite('b3.jpg',(o[...,:3]*a_+np.array([38,62,68])*(1-a_)).clip(0,255).astype(np.uint8),[1,95])
np.save('/home/user/str/k_fin.npy',K)
