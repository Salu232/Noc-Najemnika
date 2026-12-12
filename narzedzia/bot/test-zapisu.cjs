// E0.2: testy modułu zapis.js (IndexedDB, kopie, uszkodzenia, migracja, localStorage) + podpięcie w grze.
const { chromium } = require('playwright');   // uruchom: ADR=http://localhost:8767 node test-zapisu.cjs  (PIXI=ścieżka, gdy brak CDN)
const ADR = process.env.ADR || 'http://localhost:8767';
const PIXI = process.env.PIXI;
let ok = 0, zle = 0;
const sprawdz = (warunek, opis, info) => { if (warunek) { ok++; console.log('  OK  ', opis); } else { zle++; console.log('  ŹLE ', opis, info !== undefined ? JSON.stringify(info) : ''); } };

async function nowaStrona(b, { bezIDB = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
  if (PIXI) await ctx.route(/pixi.*\.js/, r => r.fulfill({ path: PIXI, contentType: 'application/javascript' }));
  if (bezIDB) await ctx.addInitScript(() => { try { Object.defineProperty(window, 'indexedDB', { value: undefined }); } catch (e) { /* */ } });
  const p = await ctx.newPage();
  const bledy = [];
  p.on('pageerror', e => bledy.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') bledy.push('console: ' + m.text()); if (/\[zapis\]/.test(m.text())) bledy.push('zapis: ' + m.text()); });
  return { ctx, p, bledy };
}

(async () => {
  const b = await chromium.launch();

  // ---------- 1. moduł w IndexedDB ----------
  console.log('1. Moduł zapisu (IndexedDB)');
  { const { ctx, p, bledy } = await nowaStrona(b);
    await p.goto(ADR + '/gra/README.md');
    const w = await p.evaluate(async () => {
      const Z = await import('/gra/zapis.js'); const r = {};
      r.magazyn = await Z.nazwaMagazynu();
      r.puste = await Z.listaSlotow(); r.najnowszyPusty = await Z.najnowszySlot(); r.wczytajPusty = await Z.wczytajSlot(1);
      const post = g => ({ grosze: g, dosw: { napelnienia: 2 }, plecak: { amulet: 1 }, ksiega: { znane: ['pas'] } });
      await Z.zapiszSlot(1, { rozdzial: 'bagno', postac: post(10) }, 'swit');
      await Z.zapiszSlot(1, { rozdzial: 'bagno', postac: post(20) }, 'ognisko');
      await Z.zapiszSlot(1, { rozdzial: 'kurhan', postac: post(30) }, 'rozdzial');
      r.trzy = await Z.wczytajSlot(1);
      // surowy odczyt IndexedDB: kopia1 i kopia2
      const surowy = k => new Promise(ok => { const o = indexedDB.open('noc-najemnika', 1); o.onsuccess = () => { const g = o.result.transaction('zapisy').objectStore('zapisy').get(k); g.onsuccess = () => ok(g.result == null ? null : g.result); }; });
      const pisz = (k, v) => new Promise(ok => { const o = indexedDB.open('noc-najemnika', 1); o.onsuccess = () => { const t = o.result.transaction('zapisy', 'readwrite'); t.objectStore('zapisy').put(v, k); t.oncomplete = ok; }; });
      r.k1 = JSON.parse(await surowy('slot-1-kopia1')).postac.grosze; r.k2 = JSON.parse(await surowy('slot-1-kopia2')).postac.grosze;
      // uszkodzony bieżący -> kopia 1
      await pisz('slot-1', '{"wersja":2,"rozdz'); r.poUszkodzeniu = await Z.wczytajSlot(1);
      // zapis na uszkodzony bieżący nie wypycha dobrych kopii
      await Z.zapiszSlot(1, { rozdzial: 'kurhan', postac: post(40) }, 'reczny');
      r.poNaprawie = { b: (await Z.wczytajSlot(1)).postac.grosze, k1: JSON.parse(await surowy('slot-1-kopia1')).postac.grosze, k2: JSON.parse(await surowy('slot-1-kopia2')).postac.grosze };
      // uszkodzony bieżący i kopia 1 -> kopia 2
      await pisz('slot-1', 'śmieci'); await pisz('slot-1-kopia1', JSON.stringify({ wersja: 2, rozdzial: 5 }));
      r.zKopii2 = await Z.wczytajSlot(1);
      // zapis z nowszej wersji gry nie jest czytany
      await pisz('slot-2', JSON.stringify({ wersja: 99, rozdzial: 'x', postac: {} })); r.nowszaWersja = await Z.wczytajSlot(2);
      // złe wywołania
      r.bledy = [];
      for (const f of [() => Z.zapiszSlot(0, { rozdzial: 'a', postac: {} }), () => Z.zapiszSlot(4, { rozdzial: 'a', postac: {} }), () => Z.zapiszSlot(1, { postac: {} }), () => Z.zapiszSlot(1, { rozdzial: 'a' })])
        try { await f(); r.bledy.push('brak błędu'); } catch (e) { r.bledy.push('błąd'); }
      // sloty niezależne + najnowszy
      await Z.zapiszSlot(3, { rozdzial: 'bagno', postac: post(77) }, 'swit');
      r.lista = await Z.listaSlotow(); r.najnowszy = await Z.najnowszySlot();
      await Z.usunSlot(3); r.poUsunieciu = await Z.wczytajSlot(3);
      return r;
    });
    sprawdz(w.magazyn === 'IndexedDB', 'magazyn = IndexedDB', w.magazyn);
    sprawdz(w.puste.every(s => s.pusty) && w.puste.length === 3 && w.najnowszyPusty === null && w.wczytajPusty === null, 'na starcie 3 puste sloty');
    sprawdz(w.trzy.rozdzial === 'kurhan' && w.trzy.postac.grosze === 30 && w.trzy.wersja === 2 && w.trzy.powod === 'rozdzial' && w.trzy.slot === 1, 'zapis i wczytanie (wersja 2, powód, rozdział, postać)', w.trzy);
    sprawdz(w.k1 === 20 && w.k2 === 10, 'podwójna kopia: kopia1 = poprzedni, kopia2 = przedostatni', [w.k1, w.k2]);
    sprawdz(w.poUszkodzeniu && w.poUszkodzeniu.postac.grosze === 20 && w.poUszkodzeniu.zKopii === 1, 'uszkodzony bieżący -> wczytuje kopię 1', w.poUszkodzeniu);
    sprawdz(w.poNaprawie.b === 40 && w.poNaprawie.k1 === 20 && w.poNaprawie.k2 === 10, 'zapis na uszkodzony nie wypycha dobrych kopii', w.poNaprawie);
    sprawdz(w.zKopii2 && w.zKopii2.postac.grosze === 10 && w.zKopii2.zKopii === 2, 'uszkodzony bieżący i kopia 1 -> kopia 2', w.zKopii2);
    sprawdz(w.nowszaWersja === null, 'zapis z nowszej wersji gry nie jest wczytywany');
    sprawdz(w.bledy.every(x => x === 'błąd'), 'zły slot / brak rozdziału / brak postaci = błąd', w.bledy);
    sprawdz(!w.lista[2].pusty && w.lista[2].poziom === 2 && w.najnowszy === 3 && w.lista[1].pusty, 'lista slotów i najnowszy slot', w.lista);
    sprawdz(w.poUsunieciu === null, 'usunięcie slotu');
    sprawdz(!bledy.length, 'konsola bez błędów', bledy);
    await ctx.close(); }

  // ---------- 2. bez IndexedDB -> localStorage ----------
  console.log('2. Bez IndexedDB (prywatne okno) -> localStorage');
  { const { ctx, p, bledy } = await nowaStrona(b, { bezIDB: true });
    await p.goto(ADR + '/gra/README.md');
    const w = await p.evaluate(async () => {
      const Z = await import('/gra/zapis.js'); const r = { idb: typeof indexedDB };
      r.magazyn = await Z.nazwaMagazynu();
      await Z.zapiszSlot(2, { rozdzial: 'bagno', postac: { grosze: 5 } }, 'swit'); await Z.zapiszSlot(2, { rozdzial: 'bagno', postac: { grosze: 6 } }, 'swit');
      r.w = await Z.wczytajSlot(2); r.klucze = Object.keys(localStorage).sort();
      return r;
    });
    sprawdz(w.idb === 'undefined' && w.magazyn === 'localStorage', 'magazyn zapasowy = localStorage', w);
    sprawdz(w.w && w.w.postac.grosze === 6 && w.klucze.includes('noc-zapis2:slot-2') && w.klucze.includes('noc-zapis2:slot-2-kopia1'), 'zapis, wczytanie i kopia w localStorage', w.klucze);
    sprawdz(!bledy.length, 'konsola bez błędów', bledy);
    await ctx.close(); }

  // ---------- 3. gra: migracja starego „Kontynuuj”, przejście, slot idzie z bohaterem ----------
  console.log('3. Gra: stary zapis „Kontynuuj” -> slot 1, wczytanie, przejście mapy');
  { const { ctx, p, bledy } = await nowaStrona(b);
    await p.goto(ADR + '/gra/README.md');
    await p.evaluate(() => { localStorage.setItem('noc-zapis', JSON.stringify({ mapa: 'bagno', stan: { grosze: 123, mikstury: 2, plecak: { amulet: 1 }, sprzet: {}, trwale: {}, dary: {} }, zapisano: 1000 })); });
    await p.goto(ADR + '/index.html', { waitUntil: 'networkidle' });
    await p.waitForFunction(() => { const k = document.getElementById('kontynuuj'); return k && !k.hidden; }, null, { timeout: 15000 }).catch(() => {});
    const m = await p.evaluate(async () => { const Z = await import('/gra/zapis.js'); return { przycisk: document.getElementById('kontynuuj').hidden ? null : document.getElementById('kontynuuj').textContent, slot1: await Z.wczytajSlot(1), stary: localStorage.getItem('noc-zapis') != null }; });
    sprawdz(m.przycisk === 'Kontynuuj: Bagno wiedźmy', 'przycisk „Kontynuuj: Bagno wiedźmy” w menu', m.przycisk);
    sprawdz(m.slot1 && m.slot1.powod === 'migracja' && m.slot1.rozdzial === 'bagno' && m.slot1.postac.grosze === 123, 'stary zapis przeniesiony do slotu 1', m.slot1);
    sprawdz(m.stary, 'stary klucz noc-zapis zostaje nietknięty');
    await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), p.click('#kontynuuj')]);
    await p.waitForFunction(() => window.__gra && window.__gra() && window.__gra().bohater, null, { timeout: 20000 });
    const po = await p.evaluate(() => ({ stan: window.__nocStan || '', grosze: window.__gra().grosze, adres: location.href }));
    sprawdz(/noc-mapa=bagno/.test(po.stan) && /noc-slot=1/.test(po.stan), 'przejście na bagno niesie slot 1', po.stan.slice(0, 40) + '…' + po.stan.slice(-12));
    sprawdz(po.grosze === 123, 'postać wczytana (monety 123)', po.grosze);
    sprawdz(!bledy.length, 'konsola bez błędów', bledy);
    await ctx.close(); }

  // ---------- 4. gra: koniec nocy po bossie zapisuje do aktywnego slotu ----------
  console.log('4. Gra: świt po bossie -> zapis do aktywnego slotu (slot 2) z kopią');
  { const { ctx, p, bledy } = await nowaStrona(b);
    await p.goto(ADR + '/gra/README.md');
    await p.evaluate(async () => { const Z = await import('/gra/zapis.js');
      await Z.zapiszSlot(1, { rozdzial: 'bagno', postac: { grosze: 1 } }, 'swit');
      await new Promise(r => setTimeout(r, 20));
      await Z.zapiszSlot(2, { rozdzial: 'bagno', postac: { grosze: 222, mikstury: 1, plecak: {}, sprzet: {}, trwale: {}, dary: {} } }, 'swit'); });
    await p.goto(ADR + '/index.html', { waitUntil: 'networkidle' });
    await p.waitForFunction(() => { const k = document.getElementById('kontynuuj'); return k && !k.hidden; }, null, { timeout: 15000 }).catch(() => {});
    await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), p.click('#kontynuuj')]);
    await p.waitForFunction(() => window.__gra && window.__gra() && window.__gra().bohater, null, { timeout: 20000 });
    const s0 = await p.evaluate(() => ({ stan: window.__nocStan || '', grosze: window.__gra().grosze }));
    sprawdz(/noc-slot=2/.test(s0.stan) && s0.grosze === 222, '„Kontynuuj” bierze najnowszy slot (2)', { slot: (/noc-slot=(\d)/.exec(s0.stan) || [])[1], grosze: s0.grosze });
    // świt po wiedźmie: boss padł, rozmowa była -> „Ruszaj do Kurhanu” i zapis
    await p.evaluate(() => { const g = window.__gra(); g.bossPadl = true; g.porozmawiano = true; g.grosze = 333; g.zdarzenia.push({ typ: 'koniec' }); });
    await p.waitForTimeout(2500);
    const s1 = await p.evaluate(async () => { const Z = await import('/gra/zapis.js'); const surowy = k => new Promise(ok => { const o = indexedDB.open('noc-najemnika', 1); o.onsuccess = () => { const g = o.result.transaction('zapisy').objectStore('zapisy').get(k); g.onsuccess = () => ok(g.result == null ? null : JSON.parse(g.result)); }; });
      return { s2: await Z.wczytajSlot(2), k1: await surowy('slot-2-kopia1'), s1: await Z.wczytajSlot(1), stary: JSON.parse(localStorage.getItem('noc-zapis') || 'null'), napis: !document.getElementById('zapis-konca').hidden, przycisk: document.getElementById('na-bagno').textContent }; });
    sprawdz(s1.s2 && s1.s2.rozdzial === 'kurhan' && s1.s2.powod === 'swit' && s1.s2.postac.grosze === 333, 'świt zapisał slot 2: Kurhan, 333 monety', s1.s2 && { r: s1.s2.rozdzial, g: s1.s2.postac.grosze });
    sprawdz(s1.k1 && s1.k1.postac.grosze === 222, 'poprzedni stan slotu 2 w kopii 1');
    sprawdz(s1.s1 && s1.s1.postac.grosze === 1, 'slot 1 nietknięty');
    sprawdz(s1.stary && s1.stary.mapa === 'kurhan' && s1.stary.stan.grosze === 333, 'stary noc-zapis dalej zapisywany (jak dotąd)');
    sprawdz(s1.napis && s1.przycisk === 'Zwiedzaj dalej', 'ekran świtu: napis o zapisie i „Zwiedzaj dalej” (jak dotąd)', s1.przycisk);
    sprawdz(!bledy.length, 'konsola bez błędów', bledy);
    await ctx.close(); }

  await b.close();
  console.log(`\nWYNIK: ${ok} OK, ${zle} ŹLE`);
  process.exit(zle ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
