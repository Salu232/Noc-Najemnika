# Starzec i Rycerz do nagrania od nowa (27.12): nagrania z 14.12 powstały na darmowym planie ElevenLabs. Dokleja bloki do pliku bohatera i Wiedźmy.
import re,json,sys
baza,wyn,pod=sys.argv[1:4]
T={}; kol=[]
def daj(n,t):
    if n not in T: kol.append(n)
    assert T.get(n,t)==t,(n,T.get(n),t); T[n]=t
for f in('polana','bagno','kurhan'):
    s=open(f'gra/rozdzialy/{f}.js',encoding='utf8').read()
    for m in re.finditer(r"t: '([^']*)', g: '(starzec-[a-z0-9-]+)'|W\('(starzec-[a-z0-9-]+)', '([^']*)'",s): daj(m[2] or m[3],m[1] or m[4])
# kwestie w walka.js/polana.js zapisane inaczej
for po,n,t in(('starzec-polana-2a','starzec-polana-2b','Nie siadam przy ogniu. Ogień zbiera ciekawskich.'),('starzec-polana-3a','starzec-polana-3b','Co przyjdzie teraz, nie kupuje. Bierze.'),('starzec-koniec-zamk','starzec-polana-wyjscie-1','Idą. Słyszysz? Ja też nie chcę. Wrócę, jak je odeprzesz.')): kol.insert(kol.index(po)+1,n); T[n]=t
r=[k for k in kol if 'reakcja' in k]; g=lambda f:[k for k in kol if k not in r and f(k)]
P=g(lambda k:re.match(r'starzec-(p\d|polana|koniec)',k)); Bg=g(lambda k:re.match(r'starzec-(bagno|r2)',k)); K=g(lambda k:'kurhan' in k)
RY={'rycerz-polana-1':'Nie tędy… Zawróć.','rycerz-polana-2':'Nie sięgaj po nią! Nie sięgaj!','rycerz-polana-3':'Nie poznaję… Cofnij się. Ostatni raz.','rycerz-polana-4':'Nie dawaj… im ręki.'}
T.update(RY); T['sen-szept']='On jest taki mały.'
B=[('starzec_01','Starzec na Polanie. Spokojnie, po handlarsku.',P),('starzec_02','Starzec na Bagnie. Spokojnie, trochę ciszej.',Bg),('starzec_03','Starzec na Kurhanie. Spokojnie, chłodno.',K),
('rycerz_01','Rycerz w walce na Polanie. Z trudem, przez zęby; druga kwestia głośno.',list(RY)),
('starzec_04','NA KOŃCU, tylko jeśli Starter kupiony po 23.12 godz. 13:00. Starzec, reakcje.',r),('matka_01','NA KOŃCU, tylko jeśli Starter kupiony po 23.12 godz. 13:00. Bardzo cichy szept.',['sen-szept'])]
L=[];pl={}
for n,u,ks in B:
    pl[n]=[[k,T[k]] for k in ks]; L+=['='*66,f'Zapisz jako: {n}.mp3  ·  {u}  ·  {len(ks)} kwestii','='*66,'','\n\n'.join(T[k] for k in ks),'']
s=open(baza,encoding='utf-8-sig').read().replace('\r\n','\n').replace('NOWE GŁOSY: BOHATER I WIEDŹMA (ElevenLabs), 26.12','GŁOSY DO NAGRANIA OD NOWA: BOHATER, WIEDŹMA, STARZEC, RYCERZ (ElevenLabs), 27.12\nWędrowca nie ruszasz, jest gotowy.')
open(wyn,'w',encoding='utf-8-sig',newline='').write((s.rstrip('\n')+'\n\n'+'\n'.join(L)).replace('\n','\r\n'))
json.dump(pl,open(pod,'w',encoding='utf8'),ensure_ascii=False,indent=0)
print({k:(len(v),sum(len(t) for _,t in v)) for k,v in pl.items()}); print([k for k in kol if not any(k in b[2] for b in B)])
