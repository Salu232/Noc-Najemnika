# Kurhan teraz i po powiększeniu (propozycja 26.12): miejsca z wzorców w tej samej skali, odstępy razy S. python3 plan-powiekszenia.py out.png
import json,re,sys
from PIL import Image,ImageDraw,ImageFont
s=open('gra/rozdzialy/kurhan-wzorce.js',encoding='utf8').read();s=s[s.index('export default')+15:];s=re.sub(r',\s*\]$',']',s[:s.rindex(']')+1]);W=json.loads(s)
S=1.4;k=.085;F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
N=dict(jezioro='Jezioro',mlyn='Młyn',mostek='Mostek',cmentarz='Cmentarz',grobowiec='Grobowiec',kopiec='Kopiec',straznica='Strażnica',chata='Chata',wisielec='Wisielec',menhiry='Menhiry',kopalnia='Kopalnia',karawana='Karawana')
MI=[(1500,2300),(2720,3150),(4000,2300),(2760,1500)];SR=(2750,2320)
def rys(D,im,ox,oy,m):
    D.rectangle([ox,oy,ox+8000*m*k,oy+6000*m*k],fill=(38,44,35),outline=(150,140,110),width=2)
    prz=lambda c:(c[0]*(m-1),c[1]*(m-1))
    P=lambda x,y,d:(ox+(x+d[0])*k,oy+(y+d[1])*k)
    d=prz(SR);D.polygon([P(x,y,d) for x,y in MI],fill=(74,70,66),outline=(170,160,140));D.text(P(*SR,d),'Miasto',font=F(17),fill=(240,225,190),anchor='mm')
    for w in W:
        c=w['srodek'];d=prz(c)
        if w['id']=='kopalnia':d=(0,d[1])
        g=Image.open('grafika/kurhan/wz-%s.webp'%w['id']).convert('RGBA');g=g.resize((int(g.width*w['kx']*k),int(g.height*w['ky']*k)));g=Image.blend(g,Image.merge('RGBA',[Image.new('L',g.size,v) for v in(200,190,170)]+[g.getchannel('A')]),.18)
        q=P(w['x'],w['y'],d);im.paste(g,(int(q[0]),int(q[1])),g)
        pg=[P(x,y,d) for x,y in w['obszar']];D.line(pg+[pg[0]],fill=(255,190,60),width=2)
    for w in W:
        c=w['srodek'];d=prz(c);d=(0,d[1]) if w['id']=='kopalnia' else d
        D.text(P(*c,d),N[w['id']],font=F(15),fill=(255,245,200),anchor='mm',stroke_width=3,stroke_fill=(20,20,20))
im=Image.new('RGB',(1720,860),(18,18,20));D=ImageDraw.Draw(im)
D.text((30,20),'TERAZ',font=F(26),fill=(240,225,190));D.text((752,20),'PO POWIĘKSZENIU',font=F(26),fill=(240,225,190))
rys(D,im,30,70,1);rys(D,im,752,70,S)
D.text((30,610),'8000 × 6000',font=F(20),fill=(190,180,160));D.text((752,800),'11 200 × 8400, każde miejsce tej samej wielkości, między nimi las, droga i rzeka',font=F(20),fill=(190,180,160))
im.save(sys.argv[1])
