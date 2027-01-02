# wyrównanie światła i barwy malunku Kopca: bez nocnego błękitu, bez blasku ognia i fioletu; px oryginału (2688x1512)
import numpy as np, cv2
from PIL import Image
raw=np.asarray(Image.open('a4.jpeg').convert('RGB')); DOL=70
raw=np.vstack([raw,raw[::-1][:DOL]]); o=raw.astype(np.float32)/255; H,W=o.shape[:2]; KK=1.344
LIN=[(1590,152,1468,219),(965,263,1142,424),(707,365,909,556),(538,490,735,622),(328,645,489,874),(1695,283,1505,398),(1708,655,1578,582),(1625,820,1515,722),(1472,953,1212,567)]
RAM=[(1590,128,1826,177),(727,224,965,300),(471,325,708,402),(277,465,539,514),(118,620,329,668),(1695,245,1917,321),(1708,617,1898,693),(1625,786,1845,862),(1472,917,1656,993),(60,50,1290,165)]
M=np.zeros((H,W),np.uint8); q=lambda x:int(round(x*KK))
for a,b,c,d in RAM: cv2.rectangle(M,(q(a)-4,q(b)-4),(q(c)+4,q(d)+4),1,-1)
for a,b,c,d in LIN: cv2.line(M,(q(a),q(b)),(q(c),q(d)),1,9); cv2.circle(M,(q(c),q(d)),10,1,-1)
if __name__=='__main__':
    np.save('podp.npy',M)
    w=(1-M).astype(np.float32)
    B=lambda q,s:cv2.GaussianBlur(q.astype(np.float32),(0,0),s,borderType=cv2.BORDER_REFLECT)
    wa=lambda s:np.maximum(B(w,s),.02); G=lambda q,s:B(q*w,s)/wa(s)
    l=cv2.cvtColor(np.power(o,.62),cv2.COLOR_RGB2LAB); L=l[...,0]; s1=34; m=G(L,s1); sd=np.sqrt(np.maximum(G((L-m)**2,s1*1.3),.1))
    gain=np.clip((10.5/sd)**.7,.85,2.2); out=l.copy(); out[...,0]=(L-m)*gain+m*.35+33*.65
    for c,t,k in ((1,-.8,.12),(2,10.,.14)):
        z=l[...,c]; lo=G(z,s1); d=(z-lo)*np.minimum(gain,1.5)+lo*k; lim=3.0 if c==1 else 5.5; d=np.where(np.abs(d)>lim,np.sign(d)*(lim+(np.abs(d)-lim)*.3),d); out[...,c]=d+t
    g=np.clip(cv2.cvtColor(out.astype(np.float32),cv2.COLOR_LAB2RGB),0,1); Image.fromarray((g*255).astype(np.uint8)).save('kol.png')
    i=Image.open('kol.png'); i.crop((0,800,1344,1560)).save('m1.jpg',quality=90); i.crop((950,400,2294,1160)).save('m2.jpg',quality=90); i.crop((1344,100,2688,860)).save('m3.jpg',quality=90)
