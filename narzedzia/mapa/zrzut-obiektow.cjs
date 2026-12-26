// same obiekty (warstwa aktorow) na bialym i czarnym tle
const { chromium } = require('playwright'); const fs=require('fs'); const [,,S,mapa='polana',W='1600',H='1200',zoom='0.5',min='100']=process.argv;
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:+W,height:+H}}); p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route(/pixi-legacy\.min\.js/,r=>r.fulfill({body:fs.readFileSync(S+'/lib/package/dist/pixi-legacy.min.js'),contentType:'application/javascript'})); await p.route(/fonts\.(googleapis|gstatic)/,r=>r.abort());
 await p.goto(`http://localhost:${process.env.PORT||8773}/?test&mapa=${mapa}&noc=1&podglad=${zoom}&bezobrobki&bezpochyl&bezfali`); await p.waitForSelector('#zacznij:not([hidden])',{timeout:70000}); await p.evaluate(()=>document.querySelector('#zacznij').click()); await p.waitForTimeout(2500);
 console.log(await p.evaluate(min=>{ document.querySelectorAll('body > *').forEach(e=>{ if(!e.querySelector('canvas')&&e.tagName!=='CANVAS') e.style.display='none'; });
  const nad=window.__warstwaTestu, st=nad.parent, s=st.children[0]; for(const c of st.children) if(c!==s) c.renderable=false;
  const ak=s.children.reduce((a,c)=>(c.children||[]).length>(a?a.children.length:0)?c:a,null); for(const c of s.children) if(c!==ak) c.renderable=false;
  const g=window.__gra(); const hx=g.bohater.x, hy=g.bohater.y; let n=0, u=0; const rz={};
  for(const c of ak.children){ const w=c.width,h=c.height; const blisko=Math.hypot(c.x-hx,c.y-hy)<30; if(Math.max(w,h)<min||blisko){ c.renderable=false; u++; } else n++; }
  const r=new PIXI.Graphics(); r.beginFill(0xffffff); r.drawRect(-500,-500,13000,10000); r.endFill(); s.addChildAt(r,0); window.__tlo=r; return `zostalo ${n} ukryte ${u}`; },+min));
 await p.waitForTimeout(500); await p.screenshot({path:`${S}/w616/${mapa}_b.png`}); await p.evaluate(()=>{ window.__tlo.tint=0; }); await p.waitForTimeout(400); await p.screenshot({path:`${S}/w616/${mapa}_c.png`});
 await b.close(); })().catch(e=>{console.log('ZLE',e.message.slice(0,300));process.exit(1)});
