# nowy bieg strumyka spod Strażnicy: zakola i zmienna szerokość do brodu, niżej bez zmian
import json,numpy as np,re
d=json.load(open('/home/user/str/s907.json')); O=np.array(d['odn'][1]['L'])
G=[(6775,2020),(6820,2045),(6882,2058),(6940,2082),(6972,2124),(7004,2170),(7066,2194),(7138,2202),(7198,2232),(7238,2276),(7298,2304),(7364,2322),(7420,2362),(7437,2418),(7412,2474)]
SZ=[30,19,23,16,24,18,27,20,30,20,28,22,32,26,36]
R=[[7386,2534],[7332,2660],[7162,2827],[6941,2999],[6674,3083],[6453,3122],[6251,3207],[6070,3340],[5905,3463],[5782,3548],[5629,3626],[5485,3717],[5369,3828],[5253,3936],[5211,4086],[5291,4308],[5418,4545],[5398,4626],[5404,4684],[5452,4738],[5536,4782],[5610,4822]]
def stara(x,y): i=np.argmin(np.hypot(O[:,0]-x,O[:,1]-y)); return O[i,2]
P=[list(q) for q in G]+R; p=SZ+[44]+[round(float(stara(*q)),1) for q in R[1:]]
A=np.array(P,float); s=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(A,axis=0).T))]); pol=[[round(float(a/s[-1]),4),round(float(b),1)] for a,b in zip(s,p)]
print(json.dumps(P).replace(' ','')); print(json.dumps(pol).replace(' ',''))
json.dump({'pkt':P,'pol':pol},open('/home/user/str/potok.json','w'))
