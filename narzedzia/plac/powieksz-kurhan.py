# Kurhan większy o 40% (Sal, 26.12: „trzeba zwiększyć mapę na Kurhanie, bo widać te wtopienia i to się nie mieści, tylko gryzie ze sobą”).
# Każde miejsce przesuwa się sztywno o swoje PRZES, a to, co leży między miejscami (droga, strumień, tropy, światła), rozciąga się płynnie.
# Jednorazowo: python3 narzedzia/plac/powieksz-kurhan.py   (czyta wersję sprzed zmiany z git: BAZA, zapisuje gotowe pliki w gra/)
import json,re,subprocess,sys,math
BAZA=sys.argv[1] if len(sys.argv)>1 else 'na-urzadzeniu'
git=lambda p:subprocess.run(['git','show',f'{BAZA}:{p}'],capture_output=True,check=True).stdout.decode('utf8')
PRZES=dict(kopalnia=(0,1600),chata=(600,1360),karawana=(350,2300),mlyn=(1300,2400),jezioro=(1300,2400),wisielec=(300,650),miasto=(1088,976),straznica=(1864,400),
  kopiec=(2540,608),menhiry=(2888,1236),mostek=(1604,1426),grobowiec=(2168,1632),cmentarz=(2592,1968))
W0=git('gra/rozdzialy/kurhan-wzorce.js');WZ=[json.loads(m[1]) for m in re.finditer(r'^  (\{"id":.*\}),$',W0,re.M)]
STREFY={w['id']:w['obszar'] for w in WZ}
c=(2720,2440);STREFY['miasto']=[(c[0]+(x-c[0])*1.05,c[1]+(y-c[1])*1.09) for x,y in[(681,2427),(1690,3010),(2714,3371),(3750,3010),(4740,2448),(2720,1462)]]
STREFY['jezioro']=[(2150,4960),(2600,4960)]+[q for q in STREFY['jezioro'][1:9]]+[(4460,5500),(4460,6100),(2150,6100)]
def wew(p,W):
    x,y=p;o=False
    for (x1,y1),(x2,y2) in zip(W,W[1:]+W[:1]):
        if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1:o=not o
    return o
def odl(p,W):
    b=1e9
    for (x1,y1),(x2,y2) in zip(W,W[1:]+W[:1]):
        dx,dy=x2-x1,y2-y1;t=max(0,min(1,((p[0]-x1)*dx+(p[1]-y1)*dy)/((dx*dx+dy*dy) or 1)));b=min(b,math.hypot(p[0]-x1-t*dx,p[1]-y1-t*dy))
    return b
SR={k:(sum(q[0] for q in v)/len(v),sum(q[1] for q in v)/len(v)) for k,v in STREFY.items()}
R={k:sum(math.hypot(q[0]-SR[k][0],q[1]-SR[k][1]) for q in v)/len(v) for k,v in STREFY.items()}
def strefa(p):
    L=[k for k in STREFY if wew(p,STREFY[k])];return min(L,key=lambda k:math.hypot(p[0]-SR[k][0],p[1]-SR[k][1])/R[k]) if L else None
def przes(x,y,st=None):
    s=st or strefa((x,y))
    if s:return PRZES[s]
    w=[(1/max(1,odl((x,y),v))**2.2,PRZES[k]) for k,v in STREFY.items()];S=sum(a for a,_ in w)
    return tuple(sum(a*d[i] for a,d in w)/S for i in(0,1))
def f(v,d):
    r=round(float(v)+d,1 if '.' in str(v) else 0);return str(int(r)) if r==int(r) else str(r)
def P(x,y,st=None):d=przes(float(x),float(y),st);return f(x,d[0]),f(y,d[1])
# --- lokacje z wzorców: całe sztywno
def rusz(w):
    dx,dy=PRZES[w['id']];X=lambda v:round(v+dx,2);Y=lambda v:round(v+dy,2);pt=lambda q:[X(q[0]),Y(q[1])]+list(q[2:]);wl=lambda L:[pt(q) for q in L]
    w['x'],w['y']=X(w['x']),Y(w['y']);w['srodek']=pt(w['srodek']);w['obszar']=wl(w['obszar'])
    w['paski']=[p[:4]+[X(p[4]),Y(p[5]),Y(p[6])]+p[7:] for p in w['paski']]
    w['sciany']=[[X(a),Y(b),X(c),Y(d)]+r for a,b,c,d,*r in w['sciany']]
    for k in('kola','swiatla','mgly','cokoly','runy'):
        if k in w:w[k]=wl(w[k])
    for k in('wielokaty','linie','woda','kladka'):
        if k in w:w[k]=[wl(l) for l in w[k]]
    for k in('zatoka','poklad'):
        if k in w:w[k]=wl(w[k])
    for q in w['wnetrza']:q['w']=wl(q['w'])
    if 'gestosc' in w:w['gestosc']['x']+=dx;w['gestosc']['y']+=dy
    if 'tafla' in w:w['tafla']={'brzeg':wl(w['tafla']['brzeg']),'poklad':[wl(l) for l in w['tafla']['poklad']],'kregi':wl(w['tafla']['kregi'])}
    if 'splywy' in w:w['splywy']=[[X(a),Y(b),X(c),Y(d),Y(e)] for a,b,c,d,e in w['splywy']]
    if 'splyw' in w:a,b,c,d=w['splyw'];w['splyw']=[X(a),Y(b),X(c),Y(d)]
    if 'plomienie' in w:w['plomienie']=[[X(a),Y(b),c,d,Y(e)]+r for a,b,c,d,e,*r in w['plomienie']]
    if 'blask' in w:a,b,c,d,e=w['blask'];w['blask']=[X(a),Y(b),X(c),Y(d),Y(e)]
    if 'runa' in w:a,b,c,d,e=w['runa'];w['runa']=[X(a),Y(b),c,d,Y(e)]
    if 'zar' in w:w['zar'][0]=X(w['zar'][0]);w['zar'][1]=Y(w['zar'][1]);w['zar'][4]=wl(w['zar'][4])
    if 'bujane' in w:w['bujane']=[q[:6]+[X(q[6]),Y(q[7]),Y(q[8])]+q[9:] for q in w['bujane']]
    if 'opary' in w:w['opary']=[[X(a),Y(b),X(c),Y(d)]+r for a,b,c,d,*r in w['opary']]
    if 'plyta' in w:q=w['plyta'];q['x'],q['y']=X(q['x']),Y(q['y']);q['otwor']=wl(q['otwor']);q['prog']=pt(q['prog'])
    if 'kolo' in w:
        q=w['kolo'];q['x'],q['y'],q['z']=X(q['x']),Y(q['y']),Y(q['z']);q['podpora'][4]=X(q['podpora'][4]);q['podpora'][5]=Y(q['podpora'][5]);q['strugi']=[wl(l) for l in q['strugi']]
    return w
ZNANE={'id','kx','ky','r','tint','przeswit','glazy','x','y','srodek','obszar','paski','sciany','kola','swiatla','mgly','cokoly','runy','wielokaty','linie','woda','kladka','zatoka','poklad','wnetrza','gestosc','tafla','splywy','splyw','plomienie','blask','runa','zar','bujane','opary','plyta','kolo'}
for w in WZ:assert set(w)<=ZNANE,(w['id'],set(w)-ZNANE)
it=iter(WZ);nW=re.sub(r'^  \{"id":.*\},$',lambda m:'  '+json.dumps(rusz(json.loads(m[0].strip()[:-1])),ensure_ascii=False,separators=(',',':'))+',',W0,flags=re.M)
open('gra/rozdzialy/kurhan-wzorce.js','w',encoding='utf8',newline='').write(nW)
# --- pliki z liczbami w kodzie
XY=re.compile(r"(?<![\w])x: (\d+(?:\.\d+)?), y: (\d+(?:\.\d+)?)(?![\d.]| [-+/*])(?:((?:, (?!x:)[a-z]+: [^,{}\[\]]+)*?, z: )(\d+(?:\.\d+)?))?")
AR=re.compile(r"\[(\d+(?:\.\d+)?), ?(\d+(?:\.\d+)?)(?=[,\]])")
def xy(l,st=None):
    def g(m):
        d=przes(float(m[1]),float(m[2]),st);r=f'x: {f(m[1],d[0])}, y: {f(m[2],d[1])}'
        return r+(m[3]+f(m[4],d[1]) if m[3] else '')
    return XY.sub(g,l)
def ar(l,st=None):return AR.sub(lambda m:'[%s, %s'%P(m[1],m[2],st) if float(m[2])>=700 else m[0],l)
def linie(p,czy,ro):
    L=git(p).split('\n')
    for i in range(len(L)):
        kod,sep,kom=L[i].partition('   // ') if '   // ' in L[i] else (L[i],'','')
        if L[i].lstrip().startswith('//'):continue
        n=ro(i+1,kod);L[i]=n+sep+kom
    open(p,'w',encoding='utf8',newline='').write('\n'.join(L))
PY=re.compile(r"\{ x: (\d+), pol: (\d+), y0: (\d+), y1: (\d+) \}")
def kurhan(n,l):
    if n in(121,345,392,393,394,433,449,450,465,466,502,503,505,508,513,518,519,534,533,535,536,537,538,539,556,558,559,335):
        if n in(121,433,449,450,465,466,345):return ar(l,'miasto')
        if n==502:return l.replace('[5421, 4079]','[%s, %s]'%P(5421,4079))
        return ar(l,{533:None}.get(n))
    if n==222:return ar(xy(l,'miasto'),'miasto')
    if n==346:return l.replace('5421',P(5421,4079)[0])
    if n==347:x,y=P(6350,1520,'kopiec');return l.replace('6350',x).replace('1500',str(1500+PRZES['kopiec'][1]))
    if n==356:return l.replace('6000','8400')
    if n==359:return l.replace('8000','11200')
    if n==364:return l.replace('ile: 440','ile: 830').replace('prob: 38000','prob: 72000')
    if 374<=n<=386:return PY.sub(lambda m:(lambda d:'{ x: %s, pol: %s, y0: %s, y1: %s }'%(f(m[1],d[0]),m[2],f(m[3],d[1]),f(m[4],d[1])))(przes(float(m[1]),(float(m[3])+float(m[4]))/2)),l)
    if n==390:return ar(l)
    if n==391:return re.sub(r'przestaw: \[.*\],','przestaw: [],',l)
    if n==417:return l.replace('ile: 1650','ile: 3100').replace('prob: 38000','prob: 72000')
    if n in(434,435,436):return re.sub(r'brama: (\d+)',lambda m:'brama: %d'%(int(m[1])+PRZES['miasto'][0]),l)
    if n==454:return l.replace('x: 640, y: 1180','x: %d, y: %d'%(640+PRZES['miasto'][0],1180+PRZES['miasto'][1]))
    if n==472 or n==473:return ar(xy(l))
    if n==496:return l.replace('ile: 320','ile: 600')
    if n==510:return re.sub(r'^(.*?pkt: )(\[\[.*?\]\])',lambda m:m[1]+ar(m[2]),l)
    if n==512:
        d=PRZES['straznica'];return xy(l,'straznica').replace('[4896, 1602, 4920, 1604, 1614,','[%d, %d, %d, %d, %d,'%(4896+d[0],1602+d[1],4920+d[0],1604+d[1],1614+d[1]))
    if n in(515,516):
        dx,dy=PRZES['mostek'];l=re.sub(r'z: \[([^\]]*)\]',lambda m:'z: ['+', '.join(f(v.strip(),dy) for v in m[1].split(','))+']',l);l=re.sub(r'x: \[(\d+), (\d+)\]',lambda m:'x: [%d, %d]'%(int(m[1])+dx,int(m[2])+dx),l)
        return re.sub(r'w: (\[\[.*?\]\])',lambda m:'w: '+ar(m[1],'mostek'),l)
    if n==520:return xy(l,'mlyn')
    if n in(544,545):return re.sub(r'\[(\d), (\d+), (\d+),',lambda m:'[%s, %s, %s,'%(m[1],*P(m[2],m[3],'jezioro')),l)
    if n==553:return l.replace('x: 820, y: 2440','x: %d, y: %d'%(820+PRZES['miasto'][0],2440+PRZES['miasto'][1]))
    if n==556:return ar(l)
    if n==560:return re.sub(r'x: (\d+), y: (\d+), zx: (\d+), zy: (\d+)',lambda m:(lambda d:'x: %s, y: %s, zx: %s, zy: %s'%(f(m[1],d[0]),f(m[2],d[1]),f(m[3],d[0]),f(m[4],d[1])))(przes(float(m[1]),float(m[2]))),l)
    if n==582:return l.replace('3088, 2466','%d, %d'%(3088+PRZES['miasto'][0],2466+PRZES['miasto'][1]))
    if n==603:return l.replace('x: 320, y: 780','x: 320, y: 900')
    if n==604:return l.replace('x: 7680, y: 4200','x: 10880, y: 5900')
    if n==648:return xy(l.replace('x: 960, y: WYS + 60','x: %d, y: WYS + 60'%(960+PRZES['karawana'][0])))
    if n==375:return '          { x: %s, y: %s, r: 30 },'%P(4803,1989)
    return xy(l)
linie('gra/rozdzialy/kurhan.js',None,kurhan)
def glebia(n,l):
    if n in(345,346,347):return re.sub(r'(texFioletK, )(\d+), (\d+)',lambda m:m[1]+'%s, %s'%P(m[2],m[3]),l)
    return xy(l) if n<70 else l
linie('gra/glebia25d_kurhan.js',None,glebia)
def rys(n,l):
    if 653<=n<=663 or n in(633,634,648,649) or n==2259:return ar(l,'miasto')
    if n==1872:
        a,b=l.split('.entries()',1);return ar(a,'jezioro')+'.entries()'+b
    if n==1870:return l.replace('y: 5250','y: %d'%(5250+PRZES['jezioro'][1]))
    if n==1925:return l
    if n in(2111,2112):return ar(l,'karawana')
    if n==2115:return l.replace('3895, 4815','%s, %s'%P(3895,4815))
    if 2155<=n<=2244:return ar(l) if re.search(r'\[\d{4}, \d{4}',l) else l
    if n==2287:return l.replace('[2655, 2245]','[%d, %d]'%(2655+PRZES['miasto'][0],2245+PRZES['miasto'][1]))
    return l
linie('gra/rysowanie.js',None,rys)
# --- rozciągnięte odcinki drogi i strumieni dostają łagodne zakola, żeby nie biegły jak od linijki
def zakola(t,wz,pisz,amp,prog=360):
    M=list(wz.finditer(t));o=[];kon=0;zn=1
    for a,b in zip(M,M[1:]):
        o.append(t[kon:a.end()]);kon=a.end();x1,y1,x2,y2=map(float,(a[1],a[2],b[1],b[2]));d=math.hypot(x2-x1,y2-y1)
        if d>prog:
            n=max(2,round(d/260))
            for i in range(1,n):
                u=i/n;s=math.sin(math.pi*u)*(amp*min(d,900)*zn) if d<700 else math.sin(2*math.pi*u)*(amp*min(d,1400)*zn)
                o.append(pisz(round(x1+(x2-x1)*u-(y2-y1)/d*s),round(y1+(y2-y1)*u+(x2-x1)/d*s)))
            zn=-zn
    return ''.join(o)+t[kon:]
p='gra/rozdzialy/kurhan.js';s=open(p,encoding='utf8').read()
for nag in('      droga: [\n','      strumyk: [\n'):
    i=s.index(nag)+len(nag);j=s.index('\n      ],',i);s=s[:i]+zakola(s[i:j],re.compile(r'\{ x: (\d+), y: (\d+) \}'),lambda x,y:', { x: %d, y: %d }'%(x,y),.11 if 'droga' in nag else .09)+s[j:]
i=s.index("        { pkt: [[",s.index('strumykOdnogi'));j=s.index(']],',i);s=s[:i]+zakola(s[i:j+1],re.compile(r'\[(\d+), (\d+)\]'),lambda x,y:', [%d, %d]'%(x,y),.09)+s[j+1:]
open(p,'w',encoding='utf8',newline='').write(s)
p='gra/rysowanie.js';s=open(p,encoding='utf8').read();a='P.RenderTexture.create({ width: SZER, height: WYS, resolution: 0.5 })'
s=s.replace(a,a.replace('0.5','Math.min(0.5, 4096 / SZER, 4096 / WYS)'));open(p,'w',encoding='utf8',newline='').write(s)
