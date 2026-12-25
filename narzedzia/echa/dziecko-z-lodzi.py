# v723 (Grok R8: „łódka jak miniaturka”): wycina samo dziecko z klatki L0 (łódź z dzieckiem) przez porównanie z pustą łodzią L1, żeby łódź mogła być większa od dziecka.
# Zapisuje je w tym samym miejscu arkusza echo-jezioro.webp; łódź rysuje się odtąd zawsze z L1. Uruchamiać raz, po atlas.py.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
P='/home/user/noc/grafika/kurhan/echo-jezioro.webp'; im=Image.open(P).convert('RGBA'); a=np.asarray(im).copy()
L0,L1=a[203:373,1210:1476].astype(int),a[377:519,319:585].astype(int)
pusta=np.zeros_like(L0); pusta[28:]=L1
r=np.abs(L0*(L0[...,3:]>40)-pusta*(pusta[...,3:]>40))[...,:].max(-1)
m=nd.binary_opening(nd.gaussian_filter((r>26).astype(float),1.2)>0.42,iterations=1); m[:28]|=L0[:28,:,3]>20
l,n=nd.label(m); w=nd.sum(m,l,range(1,n+1)); m=nd.binary_fill_holes(nd.binary_closing(l==1+int(np.argmax(w)),iterations=3)); print('dziecko',int(m.sum()),nd.find_objects(m.astype(int)))
o=L0.copy(); o[...,3]=(o[...,3]*np.clip(nd.gaussian_filter(m.astype(float),0.7)*1.5-0.25,0,1)).astype(int); a[203:373,1210:1476]=o
Image.fromarray(a.astype('uint8')).save(P,quality=92,method=5)
