# v592: siadanie na kłodzie z filmów Sala z Google Flow. Wycina samego bohatera (zielone tło i kłoda znikają) i składa arkusze klatek.
# python3 -I klatki_z_flow.py <film.mp4> <plyta: sama kłoda na zieleni, 1920×1080, klatki_flow_kloda.py bez bohatera> <tyl|przod> <wynik.webp>
# Kłoda w filmie stoi w miejscu, więc bohater nad nią = to, co różni się od samej kłody. Świat = środek + (piksel 1920 − 960) / 6.45.
import sys, subprocess, json, tempfile, cv2, numpy as np
from scipy import ndimage as nd
FILM, PLYTA, KT, OUT = sys.argv[1:5]; SK = 0.7; KOL = 8; PR = (52,98) if KT == 'przod' else (42,82)
P, KADR, SIAD, PETLA = {
 'tyl': (np.array([(163,215),(165,190),(195,160),(240,148),(280,160),(345,210),(400,225),(460,265),(590,318),(620,345),(622,390),(600,425),(560,450),(525,448),(490,430),(480,450),(450,458),(420,445),(413,415),(390,395),(240,325),(215,333),(185,325),(172,300),(175,280),(163,250)],float)*[1.548,1.662]+[347.25,268.5], (470,50,850,540), list(range(3,59,2)), list(range(59,96,3))),
 'przod': (np.array([(223,110),(240,85),(300,48),(700,212),(728,230),(732,262),(715,305),(680,335),(650,338),(612,325),(600,350),(575,362),(540,350),(527,325),(530,300),(520,290),(325,205),(310,230),(285,238),(255,228),(238,205),(242,178),(225,155)],float)*[1.376,1.480]+[347.25,328.5], (420,135,800,575), list(range(3,50,2)), list(range(50,120,4)))}[KT]
T = tempfile.mkdtemp(); subprocess.run(['ffmpeg','-v','error','-i',FILM,T+'/%03d.png'],check=True)
f1 = cv2.imread(T+'/001.png').astype(np.float32); H, W = f1.shape[:2]
def log(g): m = np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(P/1.5).astype(int)],255); return cv2.dilate(m,np.ones((g,g),np.uint8)) > 0
pl = cv2.resize(cv2.imread(PLYTA),(W,H),interpolation=cv2.INTER_AREA).astype(np.float32); l = log(5); w = nd.binary_erosion(log(1),iterations=2)
ok = w & (cv2.GaussianBlur(np.linalg.norm(cv2.GaussianBlur(pl-f1,(0,0),2),axis=2),(0,0),3) < 18)
for c in range(3): A = np.polyfit(pl[...,c][ok],f1[...,c][ok],1); pl[...,c] = np.clip(pl[...,c]*A[0]+A[1],0,255)
ok = nd.binary_opening(ok,iterations=3); pl[ok] = f1[ok]
def klatka(i):
    f = cv2.imread(f'{T}/{i:03d}.png').astype(np.float32); B, G, R = f[...,0], f[...,1], f[...,2]
    a = np.where(l, np.clip((np.linalg.norm(cv2.GaussianBlur(f-pl,(0,0),1.3),axis=2)-22)/22,0,1), np.clip((95-(G-np.maximum(B,R)))/60,0,1))
    t = a > .5
    if KT == 'przod': t = nd.binary_opening(t,iterations=3) | (t & (f.min(2) > 95))   # bez wystającej kreski obrysu kłody; jasne ostrze zostaje
    kol = cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25) if KT == 'przod' else (11,11)); lz = l | nd.binary_dilation(log(1),iterations=6)
    c = cv2.morphologyEx(t.astype(np.uint8),cv2.MORPH_CLOSE,kol) > 0     # ciemny płaszcz na ciemnym obrysie kłody: przerwy zszyte
    n, lb = cv2.connectedComponents((c & lz | t).astype(np.uint8)); s = np.bincount(lb.ravel()); s[0] = 0; z = nd.binary_fill_holes(lb == s.argmax())
    z = np.where(lz, z & ~(~t & ((G-np.maximum(B,R)) > 40)), t & z)
    fb = cv2.GaussianBlur(f,(0,0),1.2); drewno = l & (fb[...,2]-fb[...,0] > PR[0]) & (fb[...,2] > PR[1])                     # resztki kłody na brzegu: zdejmowane od zewnątrz
    for _ in range(26 if KT == 'tyl' else 40): z = z & ~(drewno & nd.binary_dilation(~z))
    z = np.where(l, nd.binary_opening(z,iterations=2) | (z & (f.min(2) > 95)), z)
    n, lb = cv2.connectedComponents(z.astype(np.uint8)); s = np.bincount(lb.ravel()); s[0] = 0; z = lb == s.argmax()
    m = cv2.GaussianBlur(nd.binary_erosion(z).astype(np.float32),(0,0),.9); a = np.where(lz, np.where(l,m,np.maximum(m*np.clip((95-(G-np.maximum(B,R)))/60,0,1),0)), np.where(nd.binary_dilation(z,iterations=2),a,0))
    f[...,1] = np.minimum(G, np.maximum(B,R)+2)
    return np.dstack([f*a[...,None], a*255])
x0,y0,x1,y1 = KADR; cw, ch = round((x1-x0)*SK), round((y1-y0)*SK); N = SIAD+PETLA; K = []
if len(sys.argv) > 5: N = [N[int(v)] for v in sys.argv[5].split(',')]   # próba na kilku klatkach
for i in N:
    q = cv2.resize(klatka(i)[y0:y1,x0:x1],(cw,ch),interpolation=cv2.INTER_AREA); a = np.clip(q[...,3:]/255,1e-3,1); K.append(np.dstack([np.clip(q[...,:3]/a,0,255),np.clip(q[...,3:],0,255)]).astype(np.uint8))
wi = -(-len(K)//KOL); A = np.zeros((wi*ch,KOL*cw,4),np.uint8)
for j,q in enumerate(K): A[j//KOL*ch:(j//KOL+1)*ch, j%KOL*cw:(j%KOL+1)*cw] = q
cv2.imwrite(OUT.replace('.webp','.png'),A); subprocess.run(['python3','-I','-c','import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=90,method=6,exact=False)',OUT.replace('.webp','.png'),OUT],check=True)
sr = (1405,1400,-60) if KT=='tyl' else (1585,1330,0)
print(json.dumps(dict(cw=cw,ch=ch,kol=KOL,siad=len(SIAD),petla=len(PETLA),x=round(sr[0]+(x0*1.5-960)/6.45,2),y=round(sr[1]+(y0*1.5-780-sr[2])/6.45,2),skala=round(1.5/6.45/SK,5))),A.shape)
