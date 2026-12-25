# v710: z arkuszy Gemini (z1…z7.npz, wynik klucza) do cel 330×320: stopy na y=280, środek x=165. Ta sama szarość co w młynie.
import os, numpy as np
from PIL import Image
S=os.environ.get('ECHA','/mnt/project-files/noc-kopie/echa'); CW,CH,BX,BY=330,320,165,280
def arkusz(i): z=np.load(f'{S}/z{i}.npz'); return Image.fromarray(np.dstack([z['g'],z['a']]),'LA').convert('RGBA')
def pole(im,kadr,cx,dol,sk):
    im=im.crop(kadr); cx-=kadr[0]; dol-=kadr[1]; w,h=round(CW/sk),round(CH/sk); o=Image.new('RGBA',(w,h)); o.paste(im,(round(BX/sk-cx),round(BY/sk-dol))); a=np.asarray(o).astype(float); p=a[...,3:]/255
    b=np.asarray(Image.fromarray(np.dstack([a[...,:3]*p,a[...,3]]).clip(0,255).astype('uint8')).resize((CW,CH),Image.LANCZOS)).astype(float); q=np.maximum(b[...,3:]/255,1e-3); g=(b[...,:3]/q).clip(0,255)*0.8*np.array([0.94,0.975,1.02])+6
    return Image.fromarray(np.dstack([g.clip(0,250),b[...,3]]).astype('uint8'))
K=(500,1332,2150)
# arkusz: [(kadr x0,y0,x1,y1, środek, linia stóp, skala)]
M=lambda l,sk,d=0:[((x0-8,y0-8,x1+8,y1+8),(K[i%3] if c is None else c),y1-d,sk) for i,(x0,y0,x1,y1,c) in enumerate(l)]
POZY={
1:M([(336,153,733,740,570),(1089,149,1627,726,1430),(1973,76,2301,757,2200),(387,802,667,1479,545)],.29,8)+[((985,940,1737,1426),1360,1412,.36),((1795,1020,2547,1426),2170,1412,.36)],
2:M([(340,66,654,739,None),(1191,67,1648,739,1318),(2010,94,2308,739,2160),(350,794,685,1466,520),(1161,811,1486,1466,1345),(2000,790,2339,1462,2170)],.327,8),
3:M([(362,54,660,751,530),(1175,114,1489,753,1375),(1986,157,2334,750,2200),(413,814,628,1480,520),(1246,804,1464,1481,1355),(2039,802,2304,1474,2170)],.293,8),
4:M([(360,132,710,739,520),(1166,125,1516,738,1326),(1995,70,2274,750,2135),(376,824,651,1450,510),(1150,962,1512,1438,1330),(1803,1149,2469,1444,2130)],.294,8),
5:M([(364,142,720,748,530),(1180,132,1535,748,1345),(2016,73,2301,759,2155),(360,838,658,1467,510),(1164,974,1520,1456,1345),(1824,1161,2486,1462,2150)],.274,8),
6:M([(368,133,706,735,530),(1169,126,1517,734,1335),(2000,73,2285,744,2140),(377,807,666,1459,515),(1150,960,1507,1438,1325),(1803,1149,2457,1444,2125)],.283,8),
7:M([(286,102,764,747,460),(1096,102,1621,747,1270),(1900,102,2430,747,2074),(286,836,766,1456,460)],.256,8)+[((1061,964,1629,1442),1345,1420,.205),((1953,1162,2337,1445),2145,1429,.256)]}
def cele(i): A=arkusz(i); return [pole(A,*p) for p in POZY[i]]
if __name__=='__main__':
    import sys; from PIL import ImageDraw
    i=int(sys.argv[1]); ks=[int(c)-1 for c in sys.argv[2]]; C=cele(i); W=len(ks); y0=int(sys.argv[4]) if len(sys.argv)>4 else 40; o=Image.new('RGBA',(330*W,300-y0),(50,55,60,255))
    for j,k in enumerate(ks): o.alpha_composite(C[k].crop((0,y0,330,300)),(330*j,0))
    k=1.9 if W<4 else 1.5; o=o.resize((int(o.width*k),int(o.height*k)),3); d=ImageDraw.Draw(o)
    for j in range(W):
        for x in range(0,330,20): X=(j*330+x)*k; d.line([(X,0),(X,o.height)],fill=(255,200,0) if x%100==0 else (90,120,90)); d.text((X+2,0),str(x),fill=(255,255,0))
        for y in range(-(-y0//20)*20,300,20): d.text((j*330*k+2,(y-y0)*k),str(y),fill=(255,255,0))
    for y in range(-(-y0//20)*20,300,20): d.line([(0,(y-y0)*k),(o.width,(y-y0)*k)],fill=(255,200,0) if y%100==0 else (90,120,90))
    o.convert('RGB').save(sys.argv[3],quality=86)
