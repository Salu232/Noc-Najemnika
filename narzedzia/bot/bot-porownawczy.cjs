// E0.1 (Etap 0, 12 XII): bot porównawczy Noc Najemnika.
// Gra ten sam przebieg nocy (ten sam czas, to samo ziarno losowania, te same wejścia) i zapisuje stan gry co 0,5 s do pliku JSON.
// Dwa przebiegi tej samej wersji muszą dać identyczny zapis. Przy przebudowie (E0.2+) porównujemy zapis „przed” i „po”.
//
// Użycie:
//   node bot-porownawczy.cjs graj  <adres_gry> <plik_wyjscia.json> [sekundy_gry=60] [ziarno=1234] [mapa=polana]
//   node bot-porownawczy.cjs porownaj <a.json> <b.json>
// Zmienne: PIXI=ścieżka do pixi-legacy.min.js (gdy brak internetu do CDN), POMIAR=1 dodaje ?pomiar do adresu.
const fs = require('fs');

function porownaj(a, b) {
  const A = JSON.parse(fs.readFileSync(a, 'utf8')), B = JSON.parse(fs.readFileSync(b, 'utf8'));
  const n = Math.min(A.slady.length, B.slady.length); let roznic = 0;
  for (let i = 0; i < n; i++) {
    const x = JSON.stringify(A.slady[i]), y = JSON.stringify(B.slady[i]);
    if (x !== y) { if (roznic < 5) console.log(`RÓŻNICA w próbce ${i}:\n  A ${x}\n  B ${y}`); roznic++; }
  }
  if (A.slady.length !== B.slady.length) { console.log(`Różna liczba próbek: ${A.slady.length} vs ${B.slady.length}`); roznic++; }
  const bledy = [...(A.bledy || []), ...(B.bledy || [])];
  if (bledy.length) console.log('Błędy strony:', bledy);
  console.log(roznic ? `WYNIK: ${roznic} różnych próbek z ${n}` : `WYNIK: identyczne (${n} próbek)`);
  process.exit(roznic ? 1 : 0);
}

async function graj(adres, wyjscie, sekundy = 60, ziarno = 1234, mapa = 'polana') {
  const { chromium } = require('playwright');
  try { fs.unlinkSync(wyjscie); } catch (e) { /* nie było */ }
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: +(process.env.SZER || 640), height: +(process.env.WYS || 360) } });
  // Stałe ziarno losowania: Math.random zastąpiony powtarzalnym generatorem. __ziarno(n) zeruje go w chwili przejęcia sterowania.
  // Dwa niezależne strumienie: logika gry (walka.js, swiat.js, dane.js, krypta.js) i reszta (rysowanie, dźwięk, interfejs).
  // Rysowanie zużywa losowanie zależnie od tego, kiedy dojdą obrazki, więc wspólny strumień rozjeżdżałby przebiegi.
  await ctx.addInitScript(z0 => {
    const gen = z => { let s = z >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    let logika = gen(z0), reszta = gen(z0 ^ 0x9E3779B9); const LOGIKA = /\/(walka|swiat|dane|krypta)\.js/;
    Math.random = function () { const l = Error.stackTraceLimit; Error.stackTraceLimit = 2; const st = new Error().stack; Error.stackTraceLimit = l; const linie = st.split('\n'); if (LOGIKA.test(linie[2] || '')) { ileL++; return logika(); } return reszta(); }; let ileL = 0; window.__ileLosowan = () => ileL;
    // Strumień „reszta” (rysowanie: drgania kamery, cząsteczki) dostaje nowe ziarno w każdym wywołaniu klatki.
    // Drgania kamery przesuwają celowanie myszą, więc bez tego doczytany w tle obrazek mógłby zmienić kierunek wypadu.
    let nrKlatki = 0, z0r = z0; const rafOryg = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = cb => rafOryg(t => { reszta = gen((z0r ^ Math.imul(++nrKlatki, 2654435761)) >>> 0); cb(t); });
    window.__ziarno = n => { ileL = 0; nrKlatki = 0; z0r = n; logika = gen(n); reszta = gen(n ^ 0x9E3779B9); }; try { localStorage.clear(); } catch (e) {}
  }, +ziarno);
  const p = await ctx.newPage();
  const bledy = [];
  p.on('pageerror', e => bledy.push('PAGEERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|fonts/.test(m.text())) bledy.push('CONSOLE ' + m.text()); });
  if (process.env.PIXI) await p.route(/pixi-legacy\.min\.js/, r => r.fulfill({ body: fs.readFileSync(process.env.PIXI), contentType: 'application/javascript' }));
  await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await p.clock.install({ time: new Date('2026-01-01T20:00:00') });
  await p.clock.pauseAt(new Date('2026-01-01T20:00:01'));
  const sep = adres.includes('?') ? '&' : '?';
  await p.goto(`${adres}${sep}test&noc=1&mapa=${mapa}${process.env.POMIAR ? '&pomiar' : ''}`, { waitUntil: 'domcontentloaded' });
  const t0 = Date.now(); const log = m => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)} s] ${m}`);
  const czekaj = async (fn, ile = 3000) => { for (let i = 0; i < ile; i++) { if (await p.evaluate(fn).catch(() => false)) return true; await p.clock.runFor(48); await new Promise(r => setTimeout(r, 5)); } return false; };
  if (!await czekaj(() => { const z = document.getElementById('zacznij'); return z && !z.hidden; })) throw new Error('gra nie wystartowała');
  await p.click('#zacznij'); await p.clock.runFor(496); await p.keyboard.press('Enter'); await p.clock.runFor(800);
  for (let i = 0; i < 6; i++) { await p.keyboard.press('Escape'); await p.clock.runFor(304); }
  await p.clock.runFor(1504); if (await p.isVisible('#wroc')) await p.click('#wroc'); await p.clock.runFor(1504);
  await p.waitForLoadState('networkidle').catch(() => {}); await new Promise(r => setTimeout(r, 1500));   // wszystkie obrazki doczytane, zanim przejmiemy sterowanie
  log('menu przeszło');
  // Przejęcie sterowania: stałe miejsce bohatera, zerowane ziarno, start fali za 2 s.
  // Drgania kamery (gra.wstrzas) bot trzyma na zero: są tylko wizualne, ale losowo przesuwają celowanie myszą i rozjeżdżały przebiegi.
  await p.evaluate(z => { const G = window.__gra(), h = G.bohater; window.__ziarno(z); Object.defineProperty(G, 'wstrzas', { get: () => 0, set: () => {}, configurable: true }); Object.assign(G, { faza: 'przerwa', fazaCzas: 2, etap: 0, kwestie: [] }); h.zycie = h.zycieMax; }, +ziarno);
  // KROK to wielokrotność 16 ms (klatka zegara), żeby klatki i wejścia zawsze wypadały w tej samej fazie.
  const slady = []; const KROK = +(process.env.KROK || 496); const vp = p.viewportSize(), CX = vp.width / 2, CY = vp.height / 2 + 20;
  const trzymane = new Set();
  const klawisz = async (k, wcisniety) => { if (wcisniety && !trzymane.has(k)) { await p.keyboard.down(k); trzymane.add(k); } else if (!wcisniety && trzymane.has(k)) { await p.keyboard.up(k); trzymane.delete(k); } };
  for (let t = 0; t <= sekundy * 1000; t += KROK) {
    const s = await p.evaluate(PELNY => {
      const G = window.__gra(), h = G.bohater, zywi = (G.wrogowie || []).filter(e => e.stan !== 'martwy');
      let cel = null, dc = 1e9; for (const e of zywi) { const d = Math.hypot(e.x - h.x, e.y - h.y); if (d < dc) { dc = d; cel = e; } }
      const r = v => Math.round(v * 1000) / 1000;
      return {
        stan: { czas: r(G.czas || 0), faza: G.faza, etap: G.etap, x: r(h.x), y: r(h.y), zycie: r(h.zycie), stanB: h.stan, grosze: G.grosze || 0, skaza: r((G.przemiana || 0) * 1000), zabici: (G.statystyki || {}).zabici || 0, wrogow: zywi.length, zycieWrogow: r(zywi.reduce((a, e) => a + Math.max(0, e.zycie), 0)), kolejka: (G.kolejka || []).length , ...(PELNY ? { wrogowie: zywi.map(e => [e.typ && e.typ.nazwa, r(e.x), r(e.y), r(e.zycie), e.stan]), krew: (G.krew || []).length, rng: window.__ileLosowan ? window.__ileLosowan() : null } : {}) },
        cel: cel ? { dx: cel.x - h.x, dy: cel.y - h.y, d: dc } : null,
      };
    }, !!process.env.PELNY);
    slady.push(s.stan); if (slady.length % 20 === 1) log(`czas gry ${s.stan.czas} s, ${s.stan.faza} ${s.stan.etap + 1}, wrogów ${s.stan.wrogow}`);
    // Proste, powtarzalne sterowanie: idź do najbliższego wroga, tnij z bliska, cofnij się przy małym życiu.
    const c = s.cel;
    const ucieka = s.stan.zycie < 25;
    const ruchX = c ? (Math.abs(c.dx) > 60 ? Math.sign(c.dx) : 0) * (ucieka ? -1 : 1) : 0;
    const ruchY = c ? (Math.abs(c.dy) > 40 ? Math.sign(c.dy) : 0) * (ucieka ? -1 : 1) : 0;
    await klawisz('d', ruchX > 0 && (!c || c.d > 90)); await klawisz('a', ruchX < 0 && (!c || c.d > 90));
    await klawisz('s', ruchY > 0 && (!c || c.d > 90)); await klawisz('w', ruchY < 0 && (!c || c.d > 90));
    if (c && c.d < 140 && !ucieka) { const k = Math.atan2(c.dy, c.dx); await p.mouse.move(CX + Math.cos(k) * 120, CY + Math.sin(k) * 120); await p.mouse.down(); await p.clock.runFor(32); await p.mouse.up(); await p.clock.runFor(KROK - 32); }
    else await p.clock.runFor(KROK);
  }
  const pomiar = process.env.POMIAR ? await p.evaluate(() => window.__pomiar && window.__pomiar.raport()) : null;
  fs.writeFileSync(wyjscie, JSON.stringify({ adres, sekundy, ziarno, mapa, bledy, slady, pomiar }, null, 1));
  console.log(`zapisano ${slady.length} próbek do ${wyjscie}; błędy strony: ${bledy.length ? bledy.join(' | ') : 'brak'}`);
  await b.close();
}

const [tryb, ...arg] = process.argv.slice(2);
if (tryb === 'porownaj') porownaj(arg[0], arg[1]);
else if (tryb === 'graj') graj(arg[0], arg[1], +(arg[2] || 60), +(arg[3] || 1234), arg[4] || 'polana').catch(e => { console.error(e); process.exit(2); });
else console.log('użycie: graj <adres> <wyjscie.json> [sekundy] [ziarno] [mapa] | porownaj <a.json> <b.json>');
