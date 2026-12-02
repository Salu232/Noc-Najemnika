from PIL import Image
import numpy as np, json
B={'karawana':(380,85),'karawana-skrzynie':(200,40),'karawana-kon':(220,50),'ruiny-1':(300,30),'ruiny-3':(270,30),'ruiny-2':(260,45),'ruiny-4':(300,120),'ruiny-dom':(380,150),'ruiny-dom-2':(290,115)}
out={}
for n,(szer,D) in B.items():
  im=np.array(Image.open(f'grafika/kurhan/{n}.webp').convert('RGBA'))[:,:,3]>110
  H,W=im.shape; s=szer/W; krok=int(round(18/s))
  st=[]
  for x0 in range(0,W,krok):
    cols=im[:,x0:x0+krok]; rows=np.where(cols.sum(1)>=max(1,cols.shape[1]//4))[0]
    if len(rows)==0: st.append(None); continue
    st.append(((x0+krok/2-W/2)*s,(rows.max()-H)*s,(rows.min()-H)*s))
  kola=[]
  for i,v in enumerate(st):
    if not v: continue
    dx,sy,top=v
    sas=[st[j][1] for j in (i-1,i+1) if 0<=j<len(st) and st[j]]
    if sas and sy < min(sas)-45: continue   # otwór (łuk)
    r=min(D/2,14); y=sy-r
    while True:
      kola.append([round(dx),round(y),round(r)])
      if y-r <= sy-D or y-2*r<top: break
      y-=r*1.4
  out[n]=kola
  print(n,len(kola))
json.dump(out,open('/tmp/claude-0/-home-user/272255e6-9db2-57c5-83c6-200a2d7f510c/scratchpad/kola.json','w'))
