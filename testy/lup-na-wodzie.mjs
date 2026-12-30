// losowa śmierć potworów w wodzie i na lądzie; czy łup da się zebrać
globalThis.MAPA_NOCY='bagno';const D0=process.argv[2];const W=await import(D0+'/walka.js'),S=await import(D0+'/swiat.js'),D=await import(D0+'/dane.js');
// dojście bohatera: siatka 10 px z prawdziwych zderzeń
const K=10,GW=Math.ceil(S.SZER/K),GH=Math.ceil(S.WYS/K),st=new Int8Array(GW*GH);const moze=(x,y)=>{const q={x,y,mimoKlina:true};S.zderzenia(q,D.BOHATER.promien,false,S.PROG_BOHATERA);return Math.hypot(q.x-x,q.y-y)<4};
const s0=Math.round(S.START.x/K)+Math.round(S.START.y/K)*GW,kol=[s0];st[s0]=1;for(let h=0;h<kol.length;h++){const c=kol[h],x=c%GW,y=c/GW|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,n=Y*GW+X;if(X<2||Y<2||X>=GW-2||Y>=GH-2||st[n])continue;if(moze(X*K,Y*K)){st[n]=1;kol.push(n)}else st[n]=-1}}
console.log('pola',kol.length);const zas=D.LUP.zasiegPodniesienia+D.BOHATER.promien;
const zbierze=l=>{const R=l.typ==='sprzet'?70:zas,n=Math.ceil(R/K),X=Math.round(l.x/K),Y=Math.round(l.y/K);for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)if(st[(Y+b)*GW+X+a]===1&&Math.hypot((X+a)*K-l.x,(Y+b)*K-l.y)<R)return true;return false};
const T={};let N=0,maxd=0;const g=W.nowaGra();const typy=Object.keys(D.WROGOWIE).filter(k=>['topielec','utopiec','ghul','bestia','topielica','wiedzma'].includes(k));
export const wynik=(typ,lupy,x,y)=>{for(const l of lupy){const t=T[typ]||(T[typ]={sztuk:0,nie:0,woda:0});t.sztuk++;if(!zbierze(l))t.nie++;if(S.glebia(l.x,l.y)>0)t.woda++;maxd=Math.max(maxd,Math.hypot(l.x-x,l.y-y))}};
if(W.__probaLup){const L=W.__probaLup;let i=0;while(i<1500){const x=200+Math.random()*(S.SZER-400),y=200+Math.random()*(S.WYS-400),d=S.glebia(x,y);if(d>3.5)continue;i++;g.lup=[];L(g,{typ:'sprzaczka',x,y,t:0});wynik(d>0?'woda':'ląd',g.lup,x,y)}}
console.log(JSON.stringify(T),'najdalej',maxd|0);
