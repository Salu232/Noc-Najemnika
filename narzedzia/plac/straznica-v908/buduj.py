# wz-straznica6: naprawa tła z malunku-wzorca (a6w.png, ton.png). Każda łata ma własną, ręcznie obrysowaną maskę
import cv2,numpy as np,sys
sys.path.insert(0,'/home/user/kop')
from baza import *
from lat import lat
bl=lambda q,s:cv2.GaussianBlur(q,(0,0),s); yy,xx=np.mgrid[:H,:W].astype(np.float32); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def mp(P,r=0):
    m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(np.array(P,float)*16).astype(np.int32)],255,cv2.LINE_AA,4); m=m.astype(np.float32)/255; return bl(m,r) if r else m
def szum(s,z): n=bl(np.random.default_rng(z).standard_normal((H,W)).astype(np.float32),s); return n/n.std()
al=np.load('zl.npz')['al']; N=cv2.imread('ton.png').astype(np.float32); K=T[...,:3].astype(np.float32); A0=T[...,3].astype(np.float32)/255
# ostrość wzorca wyrównana do planszy z gry
ok=(A0>.99)&(al<.05); hf=lambda q:q-bl(q,2.5); ok[1000:]=0; g=np.sqrt((hf(K)[ok]**2).mean()/(hf(N)[ok]**2).mean()); print('ostrosc x',round(float(g),2)); N=np.clip(N+(g-1)*hf(N),0,255)
widac=1-np.clip(al*1.0,0,1)
def wstaw(m):
    global K
    m=m[...,None]; K=K*(1-m)+N*m
A=A0.copy()
# ---- 1. mur za szopą: cały, z górnym rzędem kamieni i końcem
ML=[(852,339),(867,331),(867,312),(902,295.5),(925,306),(925,313),(931.5,311),(932,304),(935,302),(934,284),(971,266.5),(975,267),(990,260.5),(1000,255),(1018,247),(1040,247),(1040,420),(852,420)]
MP=[(1370,262),(1386,264),(1402,254.5),(1445,273),(1446,292),(1467,303),(1467,317),(1470,326),(1483,331),(1500,345),(1500,400),(1370,420)]
wez=lambda m:cv2.erode(m,np.ones((3,3),np.uint8))
ml,mr=wez(mp(ML)),wez(mp(MP))
# wyrwa po kamieniu i włóczni z wzorca: cegły z dwóch rzędów wyżej
D=mp([(1402,341),(1411,341),(1425,372),(1434,360),(1474,350),(1480,352),(1462,385),(1452,412),(1438,404),(1396,385),(1400,380),(1414,380)],1.)[...,None]; N=N*(1-D)+np.roll(N,31,0)*D
D=mp([(1418,372),(1436,372),(1470,372),(1462,400),(1452,414),(1438,405),(1410,391),(1404,383)],1.)[...,None]; N=N*(1-D)+np.roll(N,31,0)*D
wstaw(np.maximum(ml*(xx>850),mr*(xx>1376))*(1-mp([(1376,395),(1392,378),(1440,404),(1466,418),(1466,440),(1376,440)],2)))
stopa=mp([(1390,376),(1440,401),(1470,418),(1470,430),(1438,412),(1390,386)],3)[...,None]; K*=1-.35*stopa
# trawa między murem a skałą ze szkieletem (rozmyta mgła zamiast podłoża)
from quilt import quilt
F=mp([(1386,396),(1402,393),(1440,411),(1470,427),(1470,447),(1418,452),(1396,446),(1386,428)])>.5; F&=al<.6
q=quilt(np.clip(K,0,255).astype(np.uint8),F,(mp([(1050,470),(1135,470),(1140,500),(1120,545),(1070,535)])>.9)&(al<.05),blok=18,ov=7,seed=6).astype(np.float32); f=bl(F.astype(np.float32),1.5)[...,None]; K=K*(1-f)+q*f
np.save('etap.npy',K); cv2.imwrite('b1.png',np.clip(K,0,255).astype(np.uint8))
A=np.maximum(A*(yy>240)*(1-mp([(850,200),(1018,200),(1018,300),(1000,300),(850,345)])*(ml<.5))*(1-mp([(1376,200),(1500,200),(1500,330),(1376,330)])*(mr<.5)),0)
A=np.maximum(A,ml); A=np.maximum(A,mr)
if __name__=='__main__':
    o,_,_=zloz(np.dstack([np.clip(K,0,255),A*255])); a=o[...,3:]/255; bg=np.array([38,62,68],np.float32); cv2.imwrite('b.jpg',(o[...,:3]*a+bg*(1-a)).astype(np.uint8),[1,95]); cv2.imwrite('b.png',np.clip(np.dstack([K,A*255]),0,255).astype(np.uint8))
