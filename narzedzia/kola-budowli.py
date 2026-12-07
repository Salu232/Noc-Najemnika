from PIL import Image
import numpy as np, json, sys
# v234: [szerokość w świecie, głębokość bryły D, lift (pomiń pasy, których podstawa jest wyżej niż tyle nad najniższą, np. gałęzie), niski (przewrót przeskakuje)]
B={'karawana':(380,85),'karawana-skrzynie':(200,40),'karawana-kon':(240,55),'ruiny-1':(300,30),'ruiny-3':(270,30),'ruiny-2':(260,45),'ruiny-4':(300,120),'ruiny-dom':(380,150),'ruiny-dom-2':(290,115),
  'studnia':(170,80),'mur-prosty':(300,35),'mur-wyrwa':(300,35),'mur-naroznik':(340,40),'mur-baszta':(340,60),'mur-poziomy':(700,35),'wieza-ruina':(420,170),'kopalnia':(400,110),
'lodz':(220,70,None,True),'gruz':(200,60,None,True),'wozek':(170,50),'beczki':(120,45),'belki':(150,40,None,True),'posag-rozbity':(170,40,None,True),'skrzynie':(120,50),'szyld':(70,15,20),
  'ruiny-kamienica':(330,150),'ruiny-katedra':(500,190),'ruiny-dom-2-omszaly':(240,110),'ruiny-karczma':(280,130),'ruiny-karczma-duza':(440,170),'ruiny-piekarnia':(380,160),'ruiny-ratusz':(460,180),'ruiny-kuznia-duza':(400,160),'ruiny-dom-spalony':(340,140),'ruiny-kuznia':(300,130),'ruiny-kosciol':(260,120),
  'k-kamienie':(90,40,None,True),'menhir-lezy':(120,30,None,True),
  'nagrobek-1':(52,20),'nagrobek-2':(53,20),'nagrobek-3':(77,20),'nagrobek-4':(76,20),'nagrobek-5':(62,20),'nagrobek-6':(91,20),'nagrobek-7':(90,20),'nagrobek-8':(71,20),'menhir-1':(77,30),'menhir-2':(71,30),'menhir-3':(76,30)}
out={}
for n,v in B.items():
  szer,D=v[0],v[1]; lift=v[2] if len(v)>2 else None; niski=len(v)>3 and v[3]
  im=np.array(Image.open(f'grafika/kurhan/{n}.webp').convert('RGBA'))[:,:,3]>110
  H,W=im.shape; s=szer/W; krok=max(1,int(round(18/s)))
  st=[]
  for x0 in range(0,W,krok):
    cols=im[:,x0:x0+krok]; rows=np.where(cols.sum(1)>=max(1,cols.shape[1]//4))[0]
    if len(rows)==0: st.append(None); continue
    st.append(((x0+krok/2-W/2)*s,(rows.max()-H)*s,(rows.min()-H)*s))
  dno=max(v[1] for v in st if v)
  kola=[]
  for i,v in enumerate(st):
    if not v: continue
    dx,sy,top=v
    if lift is not None and sy < dno-lift: continue
    sas=[st[j][1] for j in (i-1,i+1) if 0<=j<len(st) and st[j]]
    if lift is None and sas and sy < min(sas)-45: continue   # otwór (łuk)
    r=min(D/2,14); y=sy-r
    while True:
      kola.append([round(dx),round(y),round(r)]+([1] if niski else []))
      if y-r <= sy-D or y-2*r<top: break
      y-=r*1.4
  out[n]=kola
with open('gra/kola-budowli.js','w') as f:
  f.write('// v229: zderzenia budowli Kurhanu policzone z obrazów (narzedzia/kola-budowli.py). Co ~18 jednostek szerokości: najniższy kryjący piksel\n')
  f.write('// = przód podstawy, od niego w górę łańcuch kół na głębokość bryły. [dx, dy, promień, niski] od środka podstawy, przy szerokości SZER_KOL.\n')
  f.write('// v234: też studnia, mury miejskie, drobne rzeczy miasta, zakątki, nagrobki i menhiry (grafiki Patryka i Atiego, 2 XII wieczorem).\n')
  f.write('export const KOLA_BUDOWLI = {\n')
  for n,k in out.items(): f.write(f"  '{n}': {json.dumps(k,separators=(',',':'))},\n")
  f.write('};\n')
  f.write('export const SZER_KOL = '+json.dumps({n:v[0] for n,v in B.items()},separators=(', ',': '))+';\n')
print(len(out))
