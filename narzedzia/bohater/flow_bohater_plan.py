# v633: bohater z filmów Flow. python3 flow_bohater_plan.py <katalog roboczy z f25/k_*> [ruch,miecz], potem flow_bohater_gen.py <katalog roboczy> → gra/boh-flow.js
import json,subprocess,sys
S=sys.argv[1]; G=2.27   # px arkusza na 1 px świata
F={'rb':'bieg_bok_start','rd':'bieg_dol_start','rg':'bieg_gora_start','cb':'ciecia_bok_start','cd':'ciecia_dol_start','cg':'ciecia_gora','lb':'ladowanie_bok_start','ld':'ladowanie_dol_start','lg':'ladowanie_gora_start','sz':'bohater_szarza','od':'bohater_odbicie','p1':'przewrot_bok_1','p2':'przewrot_bok_2','d1':'przewrot_dol_1','d2':'przewrot_dol_2','g1':'przewrot_gora_1'}
sw={'rb':.2206,'rd':.2206,'rg':.2206,'cb':.2206,'cd':.227,'cg':.2206,'lb':.2206,'ld':.227,'lg':.27,'sz':.2206,'od':.2206,'p1':.2675,'p2':.236,'d1':.476,'d2':.215,'g1':.476}
st={'rb':[632,599],'rd':[642,601],'rg':[639,614],'cb':[640,599],'cd':[637,564],'cg':[642,593],'lb':[644,599],'ld':[640,563],'lg':[641,617],'sz':[592,596],'od':[582,597]}
A={'biegBok':('rb',list(range(48,72,2))),'biegDol':('rd',list(range(48,72,2))),'biegGora':('rg',list(range(48,72,2))),
'przewrotBok':[('p1',[14,18,21,24,28,33,38,43]),('p2',[9,13,16,19,22,25,28,31,34,38,44,50,54,58])],
'przewrotDol':[('d1',[14,18,21,24,27,30,33,36,39]),('d2',[14,16,18,20,22,24,28,32,35,38,42])],
'przewrotGora':[('g1',[8,11,14,17,20,31,33,35,37,55,57,59,62,65,69,24,19,15,12,8])],
'bok1':('cb',[[15,18,21,24],[25,27,28,30],[32,34,36],[38,94]]),'bok2':('cb',[[40,43,46,48],[49,51,52,54],[56,57,58],[92,94]]),'bok3':('cb',[[62,66,70,74],[76,77,79,81],[84,87,89],[92,94]]),
'dol1':('cd',[[8,10,12,14],[17,20,21,23],[24,25,26],[64,70]]),'dol2':('cd',[[25,27,28,29],[31,32,33,35],[36,38,39],[66,70]]),'dol3':('cd',[[40,43,46,48],[50,51,52,54],[56,58,60],[64,68]]),
'gora1':('cg',[[12,16,20,22],[25,27,29,31],[33,35,37],[92,96]]),'gora2':('cg',[[38,41,43,44],[46,47,48,50],[52,54,56],[92,96]]),'gora3':('cg',[[62,68,74,78],[80,81,82,84],[86,88,90],[94,96]]),
'bokM':('lb',[[48,51,54,57],[54,57,59,60,61,63],[66,69,71],[75,79]]),'dolM':('ld',[[48,51,54,57],[54,57,59,60,61,63],[66,69,71],[75,80]]),'goraM':('lg',[[48,51,54,57],[54,57,59,60,61,63],[66,69,71],[75,80]]),
'ladBok':('lb',[[21],[24,29,34,39,44]]),'ladDol':('ld',[[20],[24,29,34,39,44]]),'ladGora':('lg',[[18],[24,29,34,39,44]]),
'szarza':('sz',[52,54,56,60,64,68,140,142,144,147,150,197,205]),'odbicie':('od',[27,29,30,31,33,36,39,42,45,48])}
def pl(o,f=None):
    if isinstance(o,tuple): return pl(o[1],o[0])
    if isinstance(o,list) and o and isinstance(o[0],tuple): return [k for t in o for k in pl(t)]
    if isinstance(o,list) and o and isinstance(o[0],list): return [pl(x,f) for x in o]
    return [f+str(n) for n in o]
def flat(x): return [k for y in x for k in (flat(y) if isinstance(y,list) else [y])]
AN={a:pl(v) for a,v in A.items()}; wy={}
RU=[a for a in AN if a.startswith(('bieg','przewrot'))]
nogB=[[545,452],[600,436],[770,436],[770,600],[545,600]]; nogD=[[552,425],[640,418],[735,425],[745,590],[535,590],[535,480]]
LAT={'cb:27':[[28,[[655,215],[745,215],[745,258],[655,258]]]],'cb:51':[[54,nogB]],'cb:52':[[54,nogB]],'cd:20':[[23,nogD]],'cd:21':[[23,nogD]],'cd:28':[[27,[[668,440],[760,425],[760,580],[668,580]]]],
'cd:29':[[23,[[600,425],[760,425],[760,580],[590,580]]],[23,[[530,480],[592,470],[592,590],[530,590]]]],'cd:31':[[33,[[540,460],[640,460],[640,590],[540,590]]]]}
SR={'rb':[46,43,38.3],'rd':[48.1,44.8,40.7],'rg':[52.6,48.3,44.8],'p1':[46.8,43.2,39.9],'p2':[44.5,40.7,37.3],'d1':[55.9,51.9,48.4],'d2':[41.5,37.8,34.9],'g1':[46.9,42.7,38.8],'cb':[52.1,49.2,45.3],'cd':[48.6,45.9,43.1],'cg':[52.6,48.7,45.4],'lb':[51.3,48.6,45.5],'ld':[47.8,44.8,42.2],'lg':[54,49.3,45.2],'sz':[53.8,50.4,46.2],'od':[53.6,48.2,44.5]}
CO=sys.argv[2].split(',') if len(sys.argv)>2 else ['ruch','miecz']
import os
if os.path.exists(S+'/w633/wy.json'): wy=json.load(open(S+'/w633/wy.json'))
for naz,L in (('ruch',RU),('miecz',[a for a in AN if a not in RU])):
    if naz not in CO: continue
    ks=[]; [ks.append(k) for a in L for k in flat(AN[a]) if k not in ks]
    json.dump({'skala':.5,'stopy':[640,600],'stopyFilmu':st,'skalaFilmu':{k:round(v*G,4) for k,v in sw.items()},'latki':LAT,'ton':{k:[round(max(.92,min(1.18,1+(i/v-1)*.9)),3) for i,v in zip((50.9,48,42.2),m)] for k,m in SR.items()},'iskry':['od'],'kotwica':['p1','p2','d1','d2','g1'],'filmy':{k:f'{S}/f25/k_{v}' for k,v in F.items()},'klatki':[[k[:2],int(k[2:])] for k in ks],'szer':4096 if naz=='miecz' else 2048},open(f'{S}/w633/{naz}.json','w'))
    r=subprocess.run(['python3','/home/user/noc/narzedzia/flow-na-arkusz.py',f'{S}/w633/{naz}.json',f'/home/user/noc/grafika/bohater-flow-{naz}.webp',f'{S}/w633/{naz}-k.json'],capture_output=True,text=True); print(naz,r.stdout,r.stderr[-600:])
    wy[naz]={a.replace(':',''):v for a,v in json.load(open(f'{S}/w633/{naz}-k.json')).items()}
wy['anim']=AN; json.dump(wy,open(S+'/w633/wy.json','w'))
