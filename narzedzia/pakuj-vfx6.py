import sys,json,numpy as np,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from tlo import tlo;from PIL import Image
D='/mnt/user-data/uploads/sal/grafika gemini/Paczka Materiałów 3 — Grobowiec i drogi 2.5D/'
wej=[('bagno-drzewo-korzenie','bagno_drzewo_korzenie_01',340),('bagno-trzciny','bagno_trzciny_01',260),('droga-prosta','droga_prosta_01',300),
 ('droga-rozstaj','droga_rozstaj_01',300),('grob-latarnia','grobowiec_latarnia_01',300),('grob-mogila-1','grobowiec_mogila_01',260),
 ('grob-mogila-2','grobowiec_mogila_02',260),('grob-ogrodzenie','grobowiec_ogrodzenie_01',260),('grob-posadzka','grobowiec_posadzka_01',340)]
rz=[]
for n,f,h in wej:
    r=tlo(D+f+'.jpg',10,26) if n=='droga-prosta' else tlo(D+f+'.jpg')
    al=r[...,3]>24; ys=np.flatnonzero(al.any(1)); xs=np.flatnonzero(al.any(0))
    im=Image.fromarray(r[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1],'RGBA'); w=round(im.width*h/im.height); rz.append((n,im.resize((w,h),Image.LANCZOS)))
SW=max(i.width for _,i in rz); x=y=0; out={}; wiersz=0; pos=[]
SW=2048
for n,i in rz:
    if x+i.width>SW: x=0; y+=wiersz+4; wiersz=0
    pos.append((n,i,x,y)); out[n]=['pakiet-6',x,y,i.width,i.height,1]; x+=i.width+4; wiersz=max(wiersz,i.height)
ark=Image.new('RGBA',(SW,y+wiersz),(0,0,0,0))
for n,i,x,y in pos: ark.paste(i,(x,y))
ark.save('/home/user/noc/grafika/vfx/pakiet-6.webp','WEBP',quality=86,method=6); print(ark.size); json.dump(out,open(os.path.dirname(os.path.abspath(__file__))+'/p6.json','w'))
ark2=Image.new('RGBA',ark.size,(60,100,60,255)); ark2.alpha_composite(ark); ark2.thumbnail((1000,1000)); ark2.convert('RGB').save(os.path.dirname(os.path.abspath(__file__))+'/t6.jpg')
