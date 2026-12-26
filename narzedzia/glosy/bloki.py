# Teksty bohatera i Wiedźmy z gry w blokach do ElevenLabs (26.12). Wejście: teksty_glosow.json (nazwa: tekst). Wynik: plik dla Sala i podzial.json do cięcia.
import json,re,os,glob
S='/tmp/claude-0/-home-user/272255e6-9db2-57c5-83c6-200a2d7f510c/scratchpad/'
W={k:v.replace("\\'","'") for k,v in json.load(open(S+'teksty_glosow.json')).items()}
d=open('gra/dane.js',encoding='utf8').read()
def pro(n,p):
    b=d[d.index(n+': ['):]; b=b[:b.index('],')]; 
    for i,t in enumerate(re.findall(r"^\s+'([^'\n]*)',",b,re.M),1): W[f'{p}-{i}']=t
i=d.index("'Od trzech tygodni prawa"); 
for j,t in enumerate(re.findall(r"^\s+'([^'\n]*)',",d[i-6:i+900],re.M)[:4],1): W[f'prolog-{j}']=t
pro('prologBagno','bagno');pro('prologKurhan','kurhan-prolog')
W.update({'boh-n1-2':'Kim jesteś?','boh-n2-4':'Nie znałem. Obcy mnie chowali.','czas-w-droge':'Ogień dogasa. Czas w drogę.'})
poza={'mysl-'+x for x in '14 21 23 25 26 28 40 6 76b 95 kopiec'.split()}|{f'kopiec-k{i:02}' for i in range(5,21)}
m=lambda *a:['mysl-'+str(x) for r in a for x in (r if hasattr(r,'__iter__') and not isinstance(r,str) else [r])]
kl=lambda p:sorted([k for k in W if k.startswith(p)],key=lambda x:[int(q) if q.isdigit() else q for q in re.split(r'(\d+)',x)])
B=[
('bohater_01','Prologi. Opowiada spokojnie, cicho, z pauzami.',['czas-w-droge']+[f'{p}-{i}' for p in('prolog','bagno','kurhan-prolog') for i in(1,2,3,4)]),
('bohater_02','Myśli na Polanie. Cicho, do siebie.',m(range(1,9),82,83,'stygnie',84,87,89,98,97,100,'starzec-1','starzec-2','starzec-3','starzec-4','polana-amulet','polana-boss-1','polana-boss-2','polana-k2','polana-k3','polana-swit-1','polana-swit-2','l1486','l1571','l2459','l2554')),
('bohater_03','Myśli na Bagnie. Cicho, do siebie.',m(range(9,18),99,85,'bagno-daleko','bagno-k3','bagno-ostrzezenie','bagno-utopiec','bagno-wyjscie','bagno-wyruszenie','starzec-bagno')+kl('ksiega')),
('bohater_04','Myśli na Kurhanie, karawana i miasto. Cicho, do siebie.',m(range(18,25),27,range(29,33),range(35,45),46,47,49,50,88,90,91,92,93,94,'95b',96)+['kon-zabierz','kon-zostaw']),
('bohater_05','Myśli na Kurhanie, grobowiec i kopiec. Cicho, do siebie.',m(range(51,56),range(58,60),range(61,66),70,72,73,76,77,'77b','77c',79,80,86,'starzec-latarnia','wedrowiec-po-smierci','kamien-nakarmiony','kamien-nieruszony','kamien-pekl','n4-o1-m1','n4-o2-m1','n4-o2-m2','n4-o2-m3')+['grobowiec-wejdz','kamien-krew']),
('bohater_06','Walka i napięcie. Ciszej niż krzyk, ale ostro i czujnie.',kl('fala-')+m(33,34,45,48,56,57,60,66,67,68,69,71,74,75,78,'n4-o1-m2','n4-o1-m3')),
('bohater_07','Rozmowy z Wędrowcem, echa i wybory. Normalny głos, krótko i sucho.',['boh-n1-2','boh-n2-4']+['rozmowa-%d'%i for i in(2,4,6,8,10,12)]+['boh-n4-o1-3','boh-n4-o1-4','boh-n4-o2-1','boh-n4-o2-1b','boh-n4-o2-2']+kl('echo-')+kl('wybor-')),
('bohater_08','Szok i złość, głośno.',['boh-n4-o1-1','boh-n4-o1-2','mysl-81']),
('bohater_09','Sny. Bardzo cicho i powoli, jak przez sen.',kl('sen-')),
('bohater_10','Wejście do Krypty. Cicho, do siebie.',['kopiec-k0%d'%i for i in(1,2,3,4)]),
('wiedzma_01','Rozmowa w chacie. Spokojnie, z ironią.',[k for k in kl('wi-p')]+kl('wi-rozmowa')+['wiedzma-1','wiedzma-5','wi-bagno-wir']),
('wiedzma_02','Walka i wołanie z daleka. Ostrzej, głośniej.',[k for k in kl('wi-bagno') if k!='wi-bagno-wir']),
]
uz=[];L=['NOWE GŁOSY: BOHATER I WIEDŹMA (ElevenLabs), 26.12','','Jak: Text to Speech, wybrany głos, wklej jeden blok i zapisz pod podaną nazwą. Zostaw w Pobranych.','Pustych linii między zdaniami nie usuwaj, po nich tnę nagranie.','Uwaga do bloku (po „·”) jest dla Ciebie, nie wklejaj jej.','']
suma=0;pl={}
for n,u,ks in B:
    ks=[k for k in ks if k not in poza]; ks=list(dict.fromkeys(ks)); br=[k for k in ks if k not in W]; assert not br,(n,br)
    cz=[ks[i:i+22] for i in range(0,len(ks),22)]
    if len(cz)>1: h=(len(ks)+len(cz)-1)//len(cz); cz=[ks[i:i+h] for i in range(0,len(ks),h)]
    for i,c in enumerate(cz):
        nn=n+('abcd'[i] if len(cz)>1 else ''); t='\r\n\r\n'.join(W[k] for k in c); suma+=len(t.replace('\r','')); pl[nn]=[[k,W[k]] for k in c]
        L+=['='*66,f'Zapisz jako: {nn}.mp3  ·  {u}  ·  {len(c)} kwestii','='*66,'',t.replace('\r\n','\n'),'']; uz+=c
assert len(uz)==len(set(uz)),[k for k in uz if uz.count(k)>1]
rez={'wed','wedrowiec','starzec','rycerz','rozmowa','menu'}
nazwy={f[:-4] for f in os.listdir('dzwiek/glos')}
print('pominiete:',sorted(k for k in nazwy-set(uz)-poza if k.split('-')[0] not in rez)); print(len(uz),suma,{k:len(v) for k,v in pl.items()})
o='/mnt/project-files/noc-kopie/glosy_nowe/';os.makedirs(o,exist_ok=True)
open(o+'NOWE_GLOSY_DO_WKLEJENIA.txt','w',encoding='utf-8-sig',newline='').write('\r\n'.join('\n'.join(L).split('\n')));json.dump(pl,open(o+'podzial.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
