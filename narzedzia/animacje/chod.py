# v734 (plan animacji, krok 2): liczy poprawki chodu do gra/chod.js. python3 chod.py <eks.json z klatki-wrogow.js> <katalog z morf_<potwór>.npy>
# dół: o ile najniższy punkt sylwetki mija linię stóp (piksele arkusza), razy siła poprawki; pętla: od której do której klatki filmu, żeby ostatnia przechodziła w pierwszą; wstawki: klatki pośrednie na szwie
import json,sys,numpy as np
from PIL import Image
W=json.load(open(sys.argv[1]))['W']; D=sys.argv[2]; R='/home/user/noc/'; AX,AY=90,165
Z={'rycerz':{'chod':(6,19,.5,75),'chod2':(18,28,.5,75)},'kolos':{'chod':(0,19,.5,75)},'utopiec':{'chod':(0,23,1,62,1)},'wiedzma':{'chod':(0,19,0,57,3)},'wedrowiec':{'chod':(8,20,1,59)},'bestia':{'chod':(9,16,0,110)},'pelzacz':{'chod':(19,28,0,41)},'szermierz':{'chod':(3,12,0,70)}}
wyn={}; ws=[]
for n,an in Z.items():
    A=np.asarray(Image.open(R+f'grafika/{n}.webp').convert('RGBA'))[...,3]; wyn[n]={}
    for a,(od,do,sila,droga,*ile) in an.items():
        d=[]
        for k in W[n]['ANIMACJE'][a][od:do+1]:
            q=W[n]['KLATKI'][k]; x,y,w,h=[int(q[i]) for i in ('x','y','w','h')]; r=np.where((A[y:y+h,x:x+w]>110).sum(1)>2)[0]; d.append(round(float((r[-1]+1-q['ay']*q['h'])*sila),1))
        e={'od':od,'do':do,'droga':droga}
        if sila: e['dol']=d
        if ile:
            M=np.load(f'{D}/morf_{n}.npy'); assert len(M)==ile[0]; e['wst']=[]
            for m in M:
                im=Image.fromarray(m,'RGBA'); b=im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox(); ws.append((im.crop(b),AX-b[0],AY-b[1])); e['wst'].append(len(ws)-1)
        wyn[n][a]=e
x=0; K=[]; H=max(c.height for c,_,_ in ws)+4
o=Image.new('RGBA',(sum(c.width+4 for c,_,_ in ws),H))
for c,ax,ay in ws: o.paste(c,(x+2,2)); K.append([x+2,2,c.width,c.height,round(ax/c.width,4),round(ay/c.height,4)]); x+=c.width+4
for n in wyn:
    for a in wyn[n]:
        if 'wst' in wyn[n][a]: wyn[n][a]['wst']=[K[i] for i in wyn[n][a]['wst']]
o.save(R+'grafika/chod-wstawki.webp',quality=94,method=6); print(o.size); print(json.dumps(wyn,separators=(',',':')))
