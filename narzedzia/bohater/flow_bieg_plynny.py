# v686 (Sal, 24 XII: „strasznie widać, jak tą ręką cofa”): pełny cykl biegu z filmów Flow, każda klatka (24 na sekundę), bez miejsca, w którym film przeskakuje.
# python3 flow_bieg_plynny.py <katalog roboczy z f25/k_* i w633/ruch.json> → grafika/bohater-flow-bieg.webp i wpis do gra/boh-flow.js (na wyjściu)
# Pętle dobrane pomiarem: początek i koniec różnią się mniej niż dwie sąsiednie klatki.
import json,subprocess,sys
S=sys.argv[1]; R='/home/user/noc/'
# (film, pierwsza klatka, długość, klatka, w której stopa spada na ziemię)
P={'biegBok':('rb',70,24,72),'biegDol':('rd',33,22,48),'biegGora':('rg',53,24,72)}
p=json.load(open(S+'/w633/ruch.json')); L={a:[(f,s+(z-s+i)%n) for i in range(n)] for a,(f,s,n,z) in P.items()}
p['klatki']=[list(k) for l in L.values() for k in l]; p['szer']=2048; json.dump(p,open(S+'/reka/plan.json','w'))
r=subprocess.run(['python3',R+'narzedzia/flow-na-arkusz.py',S+'/reka/plan.json',R+'grafika/bohater-flow-bieg.webp',S+'/reka/k.json'],capture_output=True,text=True); print(r.stdout,r.stderr[-500:])
J=json.load(open(S+'/reka/k.json')); w=json.dumps({'b'+a.replace(':',''):v for a,v in J.items()},separators=(',',':'))
json.dump({'k':w,'l':{a:['b'+f+str(n) for f,n in l] for a,l in L.items()}},open(S+'/reka/wpis.json','w'))
