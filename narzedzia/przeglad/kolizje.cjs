// obrys kolizji bohatera na zrzutach: node kolizje.cjs <mapa> <przedrostek> x,y x,y …  (środki kafli)
const pol=require('./pol.cjs');const S=__dirname;(async()=>{const [,,mapa,pre,...pk]=process.argv;const{p,koniec}=await pol({mapa});
const src=await p.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name).find(n=>/gra\/swiat\.js/.test(n)));
await p.addStyleTag({content:'.pasek,#naglowek,#pasek-um,#mysl,#info,#akcja,button,.podpowiedz,#tytul-nocy{opacity:0!important}'});
await p.evaluate(()=>{const st=document.getElementById('kol');if(st)st.remove();const c=document.createElement('canvas');c.id='kol';c.width=innerWidth;c.height=innerHeight;c.style.cssText='position:fixed;inset:0;z-index:99;pointer-events:none';document.body.append(c)});
await p.evaluate(k=>{window.__K=k},+process.env.K||6);
console.log(await p.evaluate(async([s,sx,sy])=>{const m=await import(s),K=+(new URLSearchParams("")).get("k")||window.__K||6,n=Math.floor(m.SZER/K),k=Math.floor(m.WYS/K),B=new Uint8Array(n*k),D=new Uint8Array(n*k);
for(let j=0;j<k;j++){for(let i=0;i<n;i++){const x=i*K,y=j*K,q={x,y};m.zderzenia(q,14,false,m.PROG_BOHATERA);B[j*n+i]=Math.hypot(q.x-x,q.y-y)>0.4?1:0}if(j%20===0)await new Promise(r=>setTimeout(r))}
const g=window.__gra();let X=Math.round((sx||g.bohater.x)/K),Y=Math.round((sy||g.bohater.y)/K);const st=[Y*n+X];while(st.length){const a=st.pop();if(B[a]||D[a])continue;D[a]=1;const i=a%n;if(i>0)st.push(a-1);if(i<n-1)st.push(a+1);if(a>=n)st.push(a-n);if(a<n*(k-1))st.push(a+n)}
window.__siatka={B,D,n,k,K};const V=new Uint8Array(n*k),L=[];for(let a=0;a<n*k;a++)if(!B[a]&&!D[a]&&!V[a]){let c=0,xs=0,ys=0;const q=[a];V[a]=1;while(q.length){const b=q.pop();c++;xs+=b%n;ys+=b/n|0;const i=b%n;for(const d of[i>0?b-1:-1,i<n-1?b+1:-1,b-n,b+n])if(d>=0&&d<n*k&&!B[d]&&!D[d]&&!V[d]){V[d]=1;q.push(d)}}if(c>6)L.push([Math.round(xs/c*K),Math.round(ys/c*K),c])}
return m.SZER+'x'+m.WYS+' osiagalne '+D.reduce((a,b)=>a+b,0)+' z '+(n*k-B.reduce((a,b)=>a+b,0))+' kieszenie '+JSON.stringify(L.sort((a,b)=>b[2]-a[2]).slice(0,40))},[src,+process.env.SX||0,+process.env.SY||0]));
for(const t of pk){const[x,y]=t.split(',').map(Number);await p.evaluate(([x,y])=>{const g=window.__gra();g.bohater.x=x;g.bohater.y=y;document.getElementById('kol').getContext('2d').clearRect(0,0,3000,3000)},[x,y]);
let o='';for(let i=0;i<25;i++){await p.waitForTimeout(150);const q=await p.evaluate(()=>{const e=window.__ekran;return e.ox.toFixed(1)+','+e.oy.toFixed(1)});if(q===o)break;o=q}
await p.evaluate(()=>{const{B,D,n,k,K}=window.__siatka,e=window.__ekran,c=document.getElementById('kol').getContext('2d');
const i0=Math.max(1,Math.floor(-e.ox/e.zz/K)),i1=Math.min(n-1,i0+Math.ceil(innerWidth/e.zz/K)),j0=Math.max(1,Math.floor(-e.oy/e.zz/K)),j1=Math.min(k-1,j0+Math.ceil(innerHeight/e.zz/K));
for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const a=j*n+i;if(B[a]&&!(B[a-1]&&B[a+1]&&B[a-n]&&B[a+n])){c.fillStyle='#ff2a2a';c.fillRect(i*K*e.zz+e.ox-1,j*K*e.zz+e.oy-1,2.5,2.5)}else if(!B[a]&&!D[a]&&(i+j)%3===0){c.fillStyle='#22d0ff';c.fillRect(i*K*e.zz+e.ox-1,j*K*e.zz+e.oy-1,2,2)}}
c.fillStyle='#ffe000';c.font='12px sans-serif';for(let X=Math.ceil(i0*K/100)*100;X<i1*K;X+=100)c.fillText(X,X*e.zz+e.ox,12);for(let Y=Math.ceil(j0*K/100)*100;Y<j1*K;Y+=100)c.fillText(Y,2,Y*e.zz+e.oy)});
await p.screenshot({path:`${S}/${pre}-${x}-${y}.jpg`,type:'jpeg',quality:90})}
await koniec()})().catch(e=>{console.log(String(e).slice(0,300));process.exit(1)})
