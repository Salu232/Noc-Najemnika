# v561 (Sal: „efektowniejszy chód”): klatki pośrednie. Z arkusza chodu o n klatkach robi 2n: między każde dwie klatki wkłada ruch w połowie drogi
# (przepływ optyczny w obie strony). Tułów i peleryna mieszają się z obu klatek, nogi idą tylko z wcześniejszej, żeby nigdy nie było ich czworo.
# Uruchomienie: python3 narzedzia/posrednie.py grafika/bohater-nowy-bieg-prawo.png grafika/bohater-plynny-bieg-prawo.webp [biodra 0..1]
import cv2,numpy as np,sys
def srodek(A, B, biodra=.55):   # klatka pośrednia: przepływ w obie strony, każda połowa cofnięta o pół ruchu
    def szary(a): k=a[...,3:]/255.; g=cv2.cvtColor((a[...,:3]*k*1.6+110*(1-k)).clip(0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY); return g
    d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(0); d.setPatchSize(12); d.setPatchStride(3); d.setVariationalRefinementIterations(10)
    ga,gb=szary(A),szary(B); f=d.calc(ga,gb,None); r=d.calc(gb,ga,None); h,w=ga.shape; Y,X=np.mgrid[0:h,0:w].astype(np.float32)
    pa,pb=[np.dstack([q[...,:3]*(q[...,3:]/255.),q[...,3]]).astype(np.float32) for q in (A,B)]
    f=cv2.GaussianBlur(f,(0,0),5); r=cv2.GaussianBlur(r,(0,0),3)
    wa=cv2.remap(pa,X-f[...,0]*.5,Y-f[...,1]*.5,cv2.INTER_LINEAR); wb=cv2.remap(pb,X-r[...,0]*.5,Y-r[...,1]*.5,cv2.INTER_LINEAR)
    roz=np.abs(wa-wb).max(2); roz=cv2.dilate(roz,np.ones((5,5))); m=np.where(roz>60,1.,.5).astype(np.float32); m=np.maximum(m,np.clip((Y/h-biodra)/.06,0,1)); m=cv2.GaussianBlur(m,(0,0),1.5)[...,None]
    o=wa*m+wb*(1-m); al=o[...,3:]; al2=np.clip((al-90)*1.9,0,255); rgb=np.where(al>8,o[...,:3]/np.maximum(al/255.,.05),0); return np.dstack([rgb.clip(0,255),al2]).astype(np.uint8)
if __name__=='__main__':
    a=cv2.imread(sys.argv[1],-1); h=a.shape[0]; n=a.shape[1]//h; bio=float(sys.argv[3]) if len(sys.argv)>3 else .55; K=[a[:,i*h:(i+1)*h] for i in range(n)]; o=[]
    for i in range(n): o+= [K[i],srodek(K[i],K[(i+1)%n],bio)]
    cv2.imwrite(sys.argv[2],np.hstack(o),[cv2.IMWRITE_WEBP_QUALITY,93])
