from sk import *
b,ba=rgba(kom('dobg/a1',0,200,100)); s,sa=rgba(kom('akc1/a3',4,170,130))
# plecy: rękojeść i jelec precz (kafel ma x przesunięty o 1500 w podglądzie)
ba=ba*(1-pol([(170,85),(262,85),(262,160),(246,168),(238,180),(226,190),(212,196),(202,204),(196,212),(170,215)],.8))
sk=.93; nadg=(163,384); 
miecz=pol([(108,345),(130,345),(150,378),(172,378),(200,382),(212,392),(196,418),(335,605),(322,610),(180,440),(152,452),(143,440),(160,415),(147,418),(146,395),(118,372)])
import sys
kat=float(sys.argv[1]); cx,cy=float(sys.argv[2]),float(sys.argv[3])
W=warp(s,sa*miecz,nadg,(cx,cy),kat,sk)
b,ba=nad(b,ba,W)
if len(sys.argv)>4: pass
np.savez('bok.npz',b=b,a=ba); O=b*ba[...,None]+G*(1-ba[...,None]) ; Image.fromarray(O.clip(0,255).astype(np.uint8)).save('bok.png')
