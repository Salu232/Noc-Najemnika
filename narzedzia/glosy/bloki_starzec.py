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
B=[('starzec_01','Starzec na Polanie. Spokojnie, po handlarsku.',P),('starzec_02','Starzec na Bagnie. Spokojnie, trochę ciszej.',Bg),('starzec_03','Starzec na Kurhanie. Spokojnie, chłodno.',K+r),
('rycerz_01','Rycerz w walce na Polanie. Z trudem, przez zęby; druga kwestia głośno.',list(RY))]
OP="""%s
OPISY NOWYCH GŁOSÓW (Voice Design). Tego nie nagrywasz jako kwestii.
%s

STARZEC, zapisz jako: Starzec_Nowy_Noc_Najemnika

An old Polish travelling trader in his late sixties who walks from camp to camp with a lantern. Thin, dry, slightly nasal male voice, a bit higher than average, with a light rasp. Shrewd and unhurried, he weighs every word like a coin. Polite but distant, faint dry humour, a quiet fear he never admits. Speaks calmly in short sentences. Not a deep narrator, not a warm grandfather, no theatrical acting. Perfect native Polish pronunciation. Studio quality, close microphone, no echo, no music.

Tekst próbny:
Spokojnie. Ja tylko sprzedaję. Mam tyle czasu, ile mgła mi da. Żyjesz. Dobrze. Martwi nie kupują. Srebro nie pamięta. Oni tak. Nie siadam przy ogniu. Ogień zbiera ciekawskich.

RYCERZ, zapisz jako: Rycerz_Noc_Najemnika

A Polish knight in his late forties, wounded and exhausted, a human being trapped inside a cursed body. Heavy, deep, broken male voice, words come out with effort and are cut by breath. Under the roughness there is pain and care, not hatred. Not a monster, no growling, no demonic effects. Perfect native Polish pronunciation. Studio quality, close microphone, no echo, no music.

Tekst próbny:
Nie tędy… Zawróć. Nie sięgaj po nią! Nie sięgaj! Nie poznaję… Cofnij się. Ostatni raz. Nie dawaj… im ręki. Nie tędy… Zawróć.
""" % ('='*66,'='*66)
L=[];pl={}
for n,u,ks in B:
    pl[n]=[[k,T[k]] for k in ks]; L+=['='*66,f'Zapisz jako: {n}.mp3  ·  {u}  ·  {len(ks)} kwestii','='*66,'','\n\n'.join(T[k] for k in ks),'']
s=open(baza,encoding='utf-8-sig').read().replace('\r\n','\n').replace('NOWE GŁOSY: BOHATER I WIEDŹMA (ElevenLabs), 26.12','GŁOSY DO NAGRANIA OD NOWA: BOHATER, WIEDŹMA, STARZEC, RYCERZ (ElevenLabs), 27.12\nGotowe, nie ruszasz: Wędrowiec i szept matki.\nStarzec i Rycerz: najpierw stwórz nowe głosy (opisy na końcu pliku), stare powstały na darmowym planie.')
open(wyn,'w',encoding='utf-8-sig',newline='').write((s.rstrip('\n')+'\n\n'+'\n'.join(L).rstrip()+'\n\n'+OP).replace('\n','\r\n'))
json.dump(pl,open(pod,'w',encoding='utf8'),ensure_ascii=False,indent=0)
print({k:(len(v),sum(len(t) for _,t in v)) for k,v in pl.items()}); print([k for k in kol if not any(k in b[2] for b in B)])
