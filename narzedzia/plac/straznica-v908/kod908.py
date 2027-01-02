# wszystkie zmiany w kodzie v908, zawsze liczone od czystego v907
import json,re,numpy as np,math
S='/tmp/v907/gra/'; D='/tmp/v908/gra/'; B='/home/user/str/'
rd=lambda f:open(S+f,encoding='utf8',newline='').read(); wr=lambda f,t:open(D+f,'w',encoding='utf8',newline='').write(t)
def z(t,a,b): assert t.count(a)==1,(t.count(a),a[:80]); return t.replace(a,b)
j=lambda o:json.dumps(o,separators=(',',':'))
# --- wzorzec: tylko paski Strażnicy
w=rd('rozdzialy/kurhan-wzorce.js').split('\n'); i=[k for k,l in enumerate(w) if '"id":"straznica"' in l]; assert len(i)==1; i=i[0]
old=json.loads(w[i].strip().rstrip(',').rstrip('\r,')); a=w[i].index('"paski":'); b=w[i].index('"sciany":'); P=json.load(open(B+'paski6.json')); w[i]=w[i][:a]+'"paski":'+j(P)+','+w[i][b:]; wr('rozdzialy/kurhan-wzorce.js','\n'.join(w))
# --- brzeg potoku: ręczna lista
d=json.load(open(B+'s907.json')); R=d['brzeg']; n=json.load(open(B+'potok.json')); N=json.load(open(B+'s908.json'))['odn'][1]['L'] if __import__('os').path.exists(B+'s908.json') else None
ob=lambda q:6650<q[1]<7560 and 1950<q[2]<2700
A_,B_=R[106:171],R[171:239]
Anew,Bnew=json.load(open(B+'brzegi.json'))
ree=lambda L:sum(q[0]>=4 for q in L)%2
assert ree(Anew)==ree([q for q in A_ if ob(q)]) and ree(Bnew)==ree([q for q in B_ if ob(q)]),(ree(Anew),ree(Bnew))
brz=Anew+[q for q in A_ if not ob(q)]+Bnew+[q for q in B_ if not ob(q)]
# cztery kępy na przednim brzegu za brodem zasłaniały całą wodę („strumyk się urywa”): mniejsze i dalej od koryta
for st,no in {(7246,2786):[5,7255,2797,.38,1],(7180,2846):[5,7193,2861,.45,-1],(7093,2923):[6,7107,2937,.36,-1],(7065,2946):[6,7075,2961,.42,1]}.items():
    i=[i for i,q in enumerate(brz) if (q[1],q[2])==st]; assert len(i)==1 and brz[i[0]][0]==no[0]; brz[i[0]]=no
k=rd('rozdzialy/kurhan.js')
k=z(k,"'wz-straznica': 'wz-straznica5'","'wz-straznica': 'wz-straznica6'"); k=z(k,"'wz-straznica-zaslony': 'wz-straznica-zaslony5'","'wz-straznica-zaslony': 'wz-straznica-zaslony6', 'wz-straznica-bruk': 'wz-straznica-bruk2'")
m=re.search(r"\{ pkt: \[\[6775, 2020\].*?brzegi: true \}\]",k,re.S); assert m
k=k[:m.start()]+"{ pkt: "+json.dumps(n['pkt'])+",   // v908: do brodu potok idzie zakolami i raz się zwęża, raz rozlewa (narzedzia/plac/straznica-v908/potok.py), niżej bez zmian\n          pol: "+json.dumps(n['pol'])+", start: 26, koniec: 130, brzegi: true, lista: "+j(brz)+",\n          zasiew: "+re.sub(r'(, start: 26.*$)',' }',m.group(0)[:-1].strip(),flags=re.S).replace('\n          ',' ')+" }]"+k[m.end():]
br=json.load(open(B+'bruk.json'))
k=z(k,"{ rys: 'wz-straznica-bruk', x: 5679.8, y: 1649.7, kx: 0.83333, ky: 0.90774, tint: 0xb6b6b8 }","{ rys: 'wz-straznica-bruk', x: %s, y: %s, kx: 0.83333, ky: 0.90774, tint: 0xb6b7b8, lok: 'straznica' }%s"%(br['x'],br['y'],", { rys: 'wz-straznica-brod', x: %s, y: %s, kx: 0.83333, ky: 0.90774, tint: 0xb6b7b8 }"%tuple(json.load(open(B+'brod.json')).values()) if __import__('os').path.exists(B+'brod.json') else ''))
k=z(k,"['straznica', [5961, 2104], [5786, 1975], 90, 110]","['straznica', [5961, 2104], [5782, 1948], 90, 150]")
k=z(k,"'wz-grobowiec-bruk', 'wz-straznica-bruk',","'wz-grobowiec-bruk', 'wz-straznica-bruk', 'wz-straznica-brod',")
k=z(k,"[2, 7350, 2568, 0.55, 1], [1, 7380, 2577, 0.42, -1], [3, 7406, 2580, 0.58, 1], [2, 7434, 2586, 0.5, -1], [3, 7368, 2482, 0.55, 1], [2, 7398, 2486, 0.55, -1], [1, 7428, 2492, 0.42, 1]]",json.load(open(B+'brzegi.json.brod')) if 0 else "[2, 7330, 2574, 0.5, 1], [1, 7436, 2594, 0.46, -1], [3, 7452, 2580, 0.5, 1], [2, 7361, 2487, 0.45, -1], [3, 7449, 2503, 0.55, 1]]")
k=z(k,"stopy: [...stopy, ...skraj],","stopy: [...stopy, ...skraj,\n        ['k-trawa', 5729, 1640, 0.15, 0], ['k-trawa', 5752, 1664, 0.19, 1], ['k-kamienie', 5771, 1676, 0.11, 0], ['k-trawa', 5789, 1683, 0.17, 0], ['k-trawa', 5812, 1694, 0.14, 1]],   // v908: kępy pod lewą skarpą Strażnicy")
wr('rozdzialy/kurhan.js',k)
# --- swiat.js: potok z listą nie losuje roślin
s=rd('swiat.js'); s=z(s,"start: o.start, koniec: o.koniec, brzegi: o.brzegi });","start: o.start, koniec: o.koniec, brzegi: o.brzegi, lista: o.lista, zasiew: o.zasiew && (Z => { polWody(Z, o.zasiew.pol); return Z; })(gladka(o.zasiew.pkt.map(([x, y]) => ({ x, y })))) });")   # zasiew: dawna linia potoku, od niej liczy się las i detale całej mapy
s=z(s,"for (const L of ODNOGI) for (const p of L) m = Math.min(m, Math.hypot(p.x - x, p.y - y) - p.p + 46); return m; };","for (const L of ODNOGI) for (const p of L.zasiew || L) m = Math.min(m, Math.hypot(p.x - x, p.y - y) - p.p + 46); return m; };   // v908: zasiew: dawna linia potoku, żeby las i drobiazgi reszty mapy zostały dokładnie na swoich miejscach")
s=z(s,"ODNOGI.some(L => L.brzegi && L.some(p =>","ODNOGI.some(L => L.brzegi && (L.zasiew || L).some(p =>")
s=z(s,"if (M.drogaCzysta) for (const L of [OZDOBY, DETALE])","for (const S of ODNOGI) if (S.zasiew) for (const L of [OZDOBY, DETALE]) for (let i = L.length - 1; i >= 0; i--) if (S.some(p => Math.hypot(p.x - L[i].x, p.y - L[i].y) < p.p + 18)) L.splice(i, 1);   // v908: nic nie leży w nowym korycie\nif (M.drogaCzysta) for (const L of [OZDOBY, DETALE])")
s=z(s,"for (const S of [STRUMYK, ...ODNOGI.filter(L => L.brzegi)])","for (const S of [STRUMYK, ...ODNOGI.filter(L => L.brzegi && !L.lista)])")
s=z(s,"BRZEG_STRUMYKA.push(...(M.brzegMostka || []));","BRZEG_STRUMYKA.push(...ODNOGI.flatMap(L => L.lista || []), ...(M.brzegMostka || []));   // v908: lista: rośliny i kamienie potoku spod Strażnicy ułożone ręcznie\n//"); wr('swiat.js',s)
r=rd('rysowanie.js'); r=z(r,"s.tint = q.tint; droga.addChild(s); }   // v690","s.tint = q.tint; droga.addChild(s); if (q.lok && jasneWz[q.lok]) dzienWz.push({ s, b: q.tint, j: jasneWz[q.lok] }); }   // v908: lok: nakładka ciemnieje w dzień razem z placem swojej lokacji. v690"); wr('rysowanie.js',r)
wr('licznik.js',z(rd('licznik.js'),"'v907'","'v908'")); print('ok',len(brz))
