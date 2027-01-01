// Pasek życia z „Krwią za krew”, wytrzymałość, klątwa, nazwa etapu i myśl bohatera. Zwykły HTML nad płótnem.
import { NASTAWIENIA, PRZED_ZMROKIEM, BOHATER, UMIEJETNOSCI, PIOLUN, MIEJSCA_KSIEGI } from './dane.js';
import { ROZDZIAL } from './swiat.js';
import { mozeNastawic, przygotowania, etapNazwa, kosztUniku, progPaska, czemuNieMasc, stacNaUm } from './walka.js';
import { dziennik } from './dziennik.js';
import { etykieta } from './klawisze.js';
import { glos, aktualnyGlos, uciszGlos, GLOSY } from './dzwiek.js';
import { GLOSY_MYSLI, SLOWA_GLOSU } from './glosy-slowa.js';

export function przygotujHud() {
  const $ = id => document.getElementById(id);
  const el = {
    zycie: $('zycie'), smuga: $('smuga'), sila: $('sila'), etap: $('etap'), mysl: $('mysl'),
    krew: $('krew-podpowiedz'), info: $('info'), pasekZycia: $('pasek-zycia'), portret: $('rama-portret'), klatwa: $('klatwa'), przyciskKlatwy: $('przycisk-klatwa'), akcja: $('akcja'), wnetrze: $('wnetrze'),
    cel: $('cel'), naglowek: $('naglowek'),
    boss: $('boss'), bossZycie: $('boss-zycie'), bossNazwa: $('boss-nazwa'),
    mikstury: $('zapas-mikstur'), drewno: $('zapas-drewna'), ileMikstur: $('ile-mikstur'), przyciskMikstury: $('przycisk-mikstura'),
  };
  const ostatnie = {};
  const ustaw = (klucz, wartosc, fn) => { if (ostatnie[klucz] !== wartosc) { ostatnie[klucz] = wartosc; fn(wartosc); } };

  // licznik klatek: średnia z ostatniej sekundy
  let klatki = 0, odliczanie = 0, fps = 0, celZa = 0;
  const TEST_HUD = typeof location !== 'undefined' && new URLSearchParams(location.search).has('test');
  let glosMysli = null, tekstGlosu = '', slowaMysli = null, czekaGlos = null, wRozmowie = false;   // głos czytający bieżącą myśl i jej słowa

  const dotykHud = matchMedia && matchMedia('(pointer: coarse)').matches;
  if (dotykHud) {   // v652: na telefonie nie ma paska umiejętności, więc doświadczenie idzie na dolny brzeg ekranu, a monety do rzeczy pod przyciskami
    const d = $('pasek-dosw'), g = $('zapas-groszy'), z = $('zapasy'); if (d) document.body.append(d); if (g && z) z.prepend(g);
  }
  function aktualizuj(gra, dt, opisRysowania) {
    const b = gra.bohater, max = b.zycieMax || BOHATER.zycie;
    const z = Math.max(0, b.zycie) / max * 100, s = b.smuga / max * 100;
    ustaw('zycie', z.toFixed(1), v => { el.zycie.style.width = v + '%'; });
    ustaw('liczbaZycia', `${Math.ceil(Math.max(0, b.zycie))}/${max}`, v => { const e = document.getElementById('liczba-zycia'); if (e) e.textContent = v; });   // v284
    ustaw('liczbaKondycji', Math.floor(b.sila), v => { const e = document.getElementById('liczba-kondycji'); if (e) e.textContent = v; });
    ustaw('liczbaKlatwy', Math.floor(b.klatwa * 100), v => { const e = document.getElementById('liczba-klatwy'); if (e) e.textContent = v + '%'; });
    ustaw('smuga', `${z.toFixed(1)}|${s.toFixed(1)}`, () => { el.smuga.style.left = z + '%'; el.smuga.style.width = s + '%'; });
    ustaw('smugaZyje', b.smugaCzas > 0 && b.smuga > 0, v => el.smuga.classList.toggle('zywa', v));
    ustaw('sila', (b.sila / BOHATER.sila * 100).toFixed(0), v => { el.sila.style.width = v + '%'; });
    ustaw('slaby', b.sila < gra.bron.koszt, v => el.sila.classList.toggle('pusta', v));
    ustaw('brakTchu', b.sila < kosztUniku(gra, b), v => { const u = document.getElementById('przycisk-unik'); if (u) u.classList.toggle('brak', v); });
    if (gra.dosw) {   // v273: pasek doświadczenia i punkty do rozdania na przycisku plecaka
      ustaw('dosw', (gra.dosw.pkt / progPaska(gra) * 100).toFixed(1), v => { const e = document.getElementById('dosw'); if (e) e.style.width = v + '%'; });
    }
    ustaw('klatwa', (b.klatwa * 100).toFixed(0), v => { el.klatwa.style.width = v + '%'; });
    { const K = gra.ksiega, sl = K ? K.miejsca.map((id, i) => { if (!id || !UMIEJETNOSCI[id]) return ''; const U = UMIEJETNOSCI[id], od = id === 'wir' ? gra.wirOdnowa : (K.odnowy[id] || 0); return `${i + 1}|${U.nazwa}|${od > 0 ? Math.ceil(od) : 0}`; }).filter(Boolean).join(';') : '';
      ustaw('wir', sl, v => { const e = document.getElementById('zapas-wiru'); if (!e) return; e.hidden = !v; e.textContent = '';   // v252 Wir; v275: trzy miejsca z księgi
        for (const x of v ? v.split(';') : []) { const [n, nazwa, od] = x.split('|'), sp = document.createElement('span'); sp.textContent = `${n} ${nazwa}${+od ? ` ${od} s` : ''}`; sp.classList.toggle('gotowy', !+od); e.append(sp); }
        for (let i = 0; i < 3; i++) { const pb = document.getElementById(`przycisk-um${i + 1}`); if (!pb) continue;   // v277: przyciski na telefonie
          const id0 = gra.ksiega && gra.ksiega.miejsca[i], id = UMIEJETNOSCI[id0] ? id0 : null, x = (v ? v.split(';') : []).find(y => y.startsWith(`${i + 1}|`)), od = x ? +x.split('|')[2] : 0;
          pb.classList.toggle('pusta', !id); pb.classList.toggle('odnowa', od > 0); pb.querySelector('b').textContent = od > 0 ? od : '';
          if (id) { pb.style.backgroundImage = `url(grafika/przedmioty/${UMIEJETNOSCI[id].ikona}.webp)`; pb.setAttribute('aria-label', UMIEJETNOSCI[id].nazwa); } } });
      if (gra.mrugUm) { const i = gra.ksiega ? gra.ksiega.miejsca.indexOf(gra.mrugUm) : -1; gra.mrugUm = null;   // v281 (plan 1.6)
        const e = document.getElementById('zapas-wiru'), sp = e && i >= 0 ? [...e.children].find(x => x.textContent.startsWith(`${i + 1} `)) : null, pb = i >= 0 ? document.getElementById(`przycisk-um${i + 1}`) : null;
        for (const x of [sp, pb, i >= 0 ? document.getElementById(`slot-${i + 1}`) : null]) if (x) { x.classList.remove('mrug'); void x.offsetWidth; x.classList.add('mrug'); } }
      if (gra.dosw) ustaw('punktyKsiegi', gra.dosw.wolneKsiegi + gra.dosw.wolne,   /* v281 (plan 2.1): atrybuty też w księdze */ v => { const p = document.getElementById('przycisk-ksiega'); if (p) { if (v > 0) p.dataset.punkty = v; else delete p.dataset.punkty; } }); }
    // v293 (plan 2.12) + audyt_v348 (01_Polana Paczka 3.2 #1): pasek szybkiego dostępu 1–6 (umiejętności, mikstury, piołun, odtrutka i rzuty)
    { const K = gra.ksiega, r = gra.rzuty || {}, NAZWY = { mikstura: 'Mikstura lecznicza', piolun: 'Gorzki piołun', masc: 'Maść z żywicy', sidla: 'Sidła', odtrutka: 'Odtrutka z bandażem', bomba: 'Bomba z prochem', noze: 'Noże do rzucania', trucizna: 'Trucizna na ostrze', napar: 'Gorzki napar', pochodnia: 'Smolna pochodnia', sol: 'Krąg soli' };
      const ileRzeczy = id => id === 'mikstura' ? (b.mikstury || 0) : id === 'piolun' || id === 'masc' || id === 'sidla' ? ((gra.plecak && gra.plecak[id]) || 0) : id === 'odtrutka' ? (gra.odtrutki || 0) : (r[id] || 0);
      const opis = [...Array(MIEJSCA_KSIEGI).keys()].map(i =>   /* v542: 5 + 3 pola */ { const id = K && K.miejsca[i]; if (!id) return ''; if (!UMIEJETNOSCI[id]) return `${id}:${ileRzeczy(id)}${(id === 'masc' && czemuNieMasc(gra)) || (id === 'sidla' && gra.faza !== 'wstep' && gra.faza !== 'przerwa') ? ':nie' : ''}`; const od = id === 'wir' ? gra.wirOdnowa : (K.odnowy[id] || 0); return `${id}:${od > 0 ? Math.ceil(od) : 0}${stacNaUm(gra, id) ? '' : ':nie'}`; }).join(',');
      ustaw('pasekUm', opis, v => v.split(',').forEach((x, i) => { const e = document.getElementById(`slot-${i + 1}`); if (!e) return; const [id, n, nie] = x.split(':'), um = !!UMIEJETNOSCI[id]; e.classList.toggle('nieteraz', !!nie && (um || +n > 0));   // v618: maść i sidła przygasają, gdy nie można ich teraz użyć
        e.classList.toggle('pusta', !id); e.classList.toggle('brak', !!id && !um && !+n); e.classList.toggle('odnowa', um && +n > 0); e.classList.toggle('gotowy', um && !!id && !+n);
        e.style.backgroundImage = id ? `url(grafika/przedmioty/${um ? UMIEJETNOSCI[id].ikona : id}.webp)` : '';
        e.querySelector('.od').textContent = um && +n > 0 ? n : ''; e.querySelector('.ile').textContent = !um && +n > 0 ? `×${n}` : '';
        e.title = id ? (um ? `${UMIEJETNOSCI[id].nazwa}: ${UMIEJETNOSCI[id].opis}` : `${NAZWY[id] || id} (${n})`) : ''; })); }
    ustaw('klatwaGotowa', b.klatwa >= 1, v => { el.klatwa.classList.toggle('gotowa', v); el.przyciskKlatwy.classList.toggle('gotowa', v); });
    const skProc = Math.round(Math.max(0, Math.min(1, gra.przemiana || 0)) * 100);   // audyt_v348 (01_Polana #8): dokładnie ta sama zmienna procentowa co Skaza w karcie postaci
    ustaw('skaza', skProc, v => { const l = document.getElementById('liczba-skazy'); if (l) l.textContent = v + '%'; const p = document.getElementById('pasek-skazy'); if (p) p.style.setProperty('--sk', v); if (p) p.classList.toggle('wysoka', +v >= PIOLUN.prog * 100); });
    ustaw('zar', (gra.przemiana || 0) >= PIOLUN.prog || (gra.pietnoBlysk || 0) > 0, v => { document.body.classList.toggle('zar-klatwy', v); });   // v311: piętno i fiolet na brzegach od 75% żaru
    ustaw('pietno', (gra.przemiana || 0) >= PIOLUN.prog || (gra.pietnoBlysk || 0) > 0 || (gra.serceTrwa || 0) > 0, v => { const p = document.getElementById('pietno'); if (p) p.hidden = !v; });
    ustaw('serce', (gra.serceTrwa || 0) > 0, v => { for (const id of ['pasek-skazy', 'pietno']) { const p = document.getElementById(id); if (p) p.classList.toggle('bije', v); } });   // v621: bicie serca
    ustaw('etap', etapNazwa(gra), v => { el.etap.textContent = v; });
    ustaw('tytulNocy', gra.tytulNocy ? gra.tytulNocy.tekst : '', v => { const t = document.getElementById('tytul-nocy'); if (!t) return; if (v) t.querySelector('span').textContent = v; t.classList.toggle('widac', !!v); });   // v324
    // cel na teraz pod nazwą etapu (dziennik zadań, 28 XI); liczony 4 razy na sekundę, bo sekundy ciszy i liczba potworów i tak skaczą co chwilę
    celZa -= dt;
    if (celZa <= 0) { celZa = 0.25; const d = dziennik(gra, dotykHud); ustaw('cel', d.cel, v => { if (el.cel) el.cel.textContent = v; }); }
    ustaw('zBossem', !!gra.wrogowie.find(e => e.typ.boss && e.zycie > 0), v => { if (el.naglowek) el.naglowek.classList.toggle('z-bossem', v); });
    // pasek bossa u dołu ekranu: widać go, póki rycerz żyje
    const boss = gra.wrogowie.find(e => e.typ.boss && e.zycie > 0 && e.stan !== 'martwy');   // v898 (film 97:30): pasek wisiał po śmierci Wędrowca aż do świtu
    ustaw('boss', !!boss, v => { if (el.boss) el.boss.hidden = !v; });
    if (boss && el.boss) {
      ustaw('bossZycie', (Math.max(0, boss.zycie) / boss.zycieMax * 100).toFixed(1), v => { el.bossZycie.style.width = v + '%'; });
      ustaw('bossNazwa', boss.typ.nazwa === 'wedrowiec' ? 'Wędrowiec' : boss.typ.czary ? (boss.faza === 2 ? 'Wiedźma, wściekła' : 'Wiedźma z bagna') : boss.faza === 2 ? 'To, co zostało z rycerza' : 'Rycerz, który czekał przy ogniu', v => { el.bossNazwa.textContent = v; });
      ustaw('bossFaza', boss.faza, v => el.boss.classList.toggle('druga', v === 2));
      ustaw('bossZnaki', boss.typ.nazwa, v => { const z = document.getElementById('boss-znaki'); if (z) z.innerHTML = (v === 'wedrowiec' ? [60, 50, 30] : []).map(p => `<i style="left:${p}%"></i>`).join(''); });   // v291 (plan 3.10): progi wezwania umarłych (60%, 30%) i młynka (50%)
    }
    // myśl z głosem (30 XI): zostaje na ekranie, póki głos mówi, a słowa podświetlają się jak w prologu.
    // Głos rusza dopiero, gdy nic innego nie mówi (prolog, wiedźma), bo myśl przyjścia pada jeszcze pod prologiem.
    // v188 (Antigravity, nagranie polany 2:12: „Słońce zaszło” weszło na koniec poprzedniego zdania): nowa myśl ucisza głos poprzedniej myśli,
    // zamiast czekać, aż skończy, i mówić pod innym napisem. Prologu i wiedźmy nie przerywa.
    // audyt_v348 (01_Polana domknięcie #1): twarde odcięcie poprzedniego głosu przy KAŻDEJ nowej kwestii (w tym aktywacji posłania przy ognisku)
    if (glosMysli && gra.mysl.tekst !== tekstGlosu && aktualnyGlos() === glosMysli && !glosMysli.ended) uciszGlos();
    if (glosMysli && (glosMysli.ended || glosMysli.paused || aktualnyGlos() !== glosMysli || gra.mysl.tekst !== tekstGlosu)) glosMysli = null;
    // v821 (Ati z nagrania 29 XII: „Starzec powtarza tę samą kwestię 2–3 razy”): okno sklepu, stołu albo osełki chowało napis, a po zamknięciu napis wracał i głos mówił od początku.
    // Teraz kwestia, która już ruszyła, dogrywa do końca pod oknem i nie wraca. Rozmowa ucisza myśl od razu.
    if (gra.rozmowa && !wRozmowie) { if (glosMysli && aktualnyGlos() === glosMysli) uciszGlos(); glosMysli = null; czekaGlos = null; gra.mysl.czas = 0; gra.mysl.mowiDo = 0; }
    else if (gra.handel && glosMysli) { glosMysli = null; gra.mysl.czas = 0; gra.mysl.mowiDo = 0; }
    wRozmowie = !!gra.rozmowa;
    if ((glosMysli || czekaGlos) && gra.mysl.czas < 1) gra.mysl.czas = 1;
    // audyt_v348 (01_Polana Paczka 3.2 #2 i #3): blokada pustego dymka/portretu przy pustym tekście oraz ukrycie dymka przy otwartym oknie Handlarza
    const pokazMysl = (!gra.handel && gra.mysl.czas > 0 && gra.mysl.tekst) ? String(gra.mysl.tekst).trim() : '';
    ustaw('mysl', pokazMysl, v => {
      el.mysl.textContent = ''; el.mysl.hidden = !v; el.mysl.classList.toggle('widac', !!v); el.mysl.classList.toggle('wedrowiec', !!v && gra.mysl.kto === 'wedrowiec'); el.mysl.classList.toggle('wiedzma', !!v && gra.mysl.kto === 'wiedzma'); el.mysl.classList.toggle('rycerz', !!v && gra.mysl.kto === 'rycerz'); el.mysl.classList.toggle('starzec', !!v && gra.mysl.kto === 'starzec');   // v505: kwestie wiedźmy z jej twarzą
      el.mysl.classList.remove('z-glosem'); slowaMysli = null; glosMysli = null;
      if (!v) { czekaGlos = null; tekstGlosu = ''; gra.napisRamka = null; return; }
      const nazwa = v && GLOSY_MYSLI[v], kiedy = nazwa && SLOWA_GLOSU[nazwa], wyrazy = v.split(' ');
      czekaGlos = nazwa && GLOSY.has(nazwa) ? nazwa : null; tekstGlosu = v;
      if (czekaGlos && kiedy && kiedy.length === wyrazy.length) {
        el.mysl.classList.add('z-glosem');
        const wn = document.createElement('span'); el.mysl.append(wn);        // jeden element w środku: na telefonie #mysl jest flexem z portretem
        slowaMysli = { kiedy, sl: wyrazy.map((w, i) => { if (i) wn.append(' '); const sp = document.createElement('span'); sp.className = 'slowo'; sp.textContent = w; wn.append(sp); return sp; }) };
      } else el.mysl.textContent = v;
      document.documentElement.style.setProperty('--mysl-wys', el.mysl.offsetHeight + 'px');   // v821: dymek „E: …” staje nad napisem
      { const q = el.mysl.getBoundingClientRect(); gra.napisRamka = q.width ? [q.left, q.top, q.right, q.bottom] : null; }   // v845 (Sal: „jasne smugi przebijają się przez napis”): za napisem deszcz przygasa (rysowanie.js, klimat.js)
    });
    if (czekaGlos && gra.mysl.tekst !== tekstGlosu) czekaGlos = null;
    if (czekaGlos && document.getElementById('prolog').hidden && document.getElementById('ekran-startu').hidden && document.getElementById('ekran-klawiszy').hidden && !document.documentElement.classList.contains('za-kurtyna')) {   // v215b: nie na karcie klawiszy (Patryk); v598: dopiero gdy mapa się odsłoni
      const inny = aktualnyGlos();
      if (!inny || inny.ended || inny.paused) { glosMysli = glos(czekaGlos); czekaGlos = null; if (!glosMysli) slowaMysli && slowaMysli.sl.forEach(x => x.classList.add('padlo')); }
    }
    if (slowaMysli) {
      const { kiedy, sl } = slowaMysli, po = !glosMysli && !czekaGlos, t = glosMysli ? glosMysli.currentTime + 0.05 : po ? 1e9 : -1;
      let n = -1; for (let i = 0; i < kiedy.length; i++) if (kiedy[i] <= t) n = i;
      sl.forEach((x, i) => { x.classList.toggle('padlo', po || i < n); x.classList.toggle('teraz', !po && i === n); });
      if (po) slowaMysli = null;
    }
    ustaw('krew', b.smugaCzas > 0 && b.smuga > 0 && b.stan !== 'upadl', v => el.krew.classList.toggle('widac', v));
    ustaw('mikstury', b.mikstury, v => {
      if (el.mikstury) { el.mikstury.textContent = ''; el.mikstury.classList.toggle('brak', !v);   // v652: okienko przy pasku umiejętności: rysunek, liczba i klawisz
        const n = document.createElement('b'), k = $('klawisz-mikstury'); n.textContent = `×${v}`; el.mikstury.append(n); if (k) k.textContent = etykieta('mikstura'); }
      if (el.ileMikstur) el.ileMikstur.textContent = v;
      if (el.przyciskMikstury) el.przyciskMikstury.classList.toggle('pusta', !v);
    });
    { const g = gra.grosze || 0; if (ostatnie.grosze != null && g > ostatnie.grosze) { const s = document.getElementById('sakwa'); if (s) { s.classList.remove('graj'); void s.offsetWidth; s.classList.add('graj'); } } }   // v308: monety wpadają do sakwy
    ustaw('grosze', gra.grosze || 0, v => { const e = document.getElementById('zapas-groszy'); if (e) e.textContent = v; });   // v651: przy sakiewce wystarczy liczba
    // v196 (krok 7): ikonki tego, co działa: sprzęt z poziomem, wywary i olej do końca fali, odtrutki, talizmany
    const sp = gra.sprzet || {}, nap = gra.napoj || {};
    const np = [sp.ostrze && `ostrze:${sp.ostrze}`, sp.pancerz && `pancerz:${sp.pancerz}`, sp.pas && `pas:${sp.pas}`, nap.sila && 'sila:', nap.oddech && 'oddech:', gra.olej && `${gra.olej.id || 'olej'}:`,
      gra.odtrutki && `odtrutka:${gra.odtrutki}`, gra.rzuty && gra.rzuty.bomba && `bomba:${gra.rzuty.bomba}`, gra.rzuty && gra.rzuty.noze && `noze:${gra.rzuty.noze}`, gra.rzuty && gra.rzuty.trucizna && `trucizna:${gra.rzuty.trucizna}`, gra.rzuty && gra.rzuty.napar && `napar:${gra.rzuty.napar}`, gra.rzuty && gra.rzuty.pochodnia && `pochodnia:${gra.rzuty.pochodnia}`, gra.rzuty && gra.rzuty.sol && `sol:${gra.rzuty.sol}`, gra.podszewka && 'podszewka:', gra.plecak && gra.plecak.piolun && `piolun:${gra.plecak.piolun}`, gra.plecak && gra.plecak.masc && `masc:${gra.plecak.masc}`, ...(gra.talizmany || []).map(t => `tal-${t}:`)].filter(x => x && (dotykHud || !(gra.ksiega && gra.ksiega.miejsca.includes(x.split(':')[0])))).join(',');   // v652: co leży na pasku 6–8, tego nie pokazujemy drugi raz
    ustaw('napoj', np, v => {
      const e = document.getElementById('zapas-napoju'); if (!e) return;
      e.hidden = !v; e.textContent = '';
      const klR = id => { const i = gra.ksiega ? gra.ksiega.miejsca.indexOf(id) : -1; return i >= 0 ? etykieta('um' + (i + 1)) : 'włóż na pasek w księdze'; };   // v305
      const OPIS = { bomba: `Bomba z prochem (${klR('bomba')})`, noze: `Noże do rzucania (${klR('noze')})`, trucizna: `Trucizna na ostrze (${klR('trucizna')})`, napar: `Gorzki napar (${klR('napar')}): żar klątwy o połowę`, pochodnia: `Smolna pochodnia (${klR('pochodnia')})`, sol: `Krąg soli (${klR('sol')})`, podszewka: 'Gruba podszewka: pierwszy cios w każdej fali rani o połowę lżej', piolun: 'Czarny piołun: wypal przy ognisku', masc: 'Maść z żywicy: leczy 25, tylko w ciszy', ostrze: 'Ostrze od kowala', pancerz: 'Pancerz od kowala', pas: 'Pas na fiolki', sila: 'Wywar z wilczej jagody: cięcia mocniejsze do końca fali', oddech: 'Napar z kory dębu: siły wracają szybciej do końca fali', olej: 'Olej na ostrzu, działa do świtu', 'olej-hart': 'Olej hartowniczy na ostrzu, działa do świtu', 'olej-kosci': 'Olej z popiołu kości na ostrzu, działa do świtu', 'olej-krwi': 'Olej z wilczej krwi na ostrzu, działa do świtu', odtrutka: 'Odtrutka z bandażem (F)', 'tal-rycerz': 'Talizman rycerza', 'tal-wiedzma': 'Kieł wiedźmy' };
      for (const x of v ? v.split(',') : []) {
        const [id, n] = x.split(':'), s2 = document.createElement('span'), im = document.createElement('img'); s2.title = OPIS[id] || id;
        im.src = `grafika/przedmioty/${id}.webp`; im.alt = ''; s2.append(im); if (n) s2.append(Object.assign(document.createElement('i'), { textContent: ['odtrutka', 'bomba', 'noze', 'trucizna', 'napar', 'pochodnia', 'sol', 'piolun', 'masc'].includes(id) ? n : ['', 'I', 'II', 'III'][+n] || n })); e.append(s2);
      }
    });
    for (const id of ['bomba', 'noze', 'trucizna']) ustaw(`rzut-${id}`, (gra.rzuty && gra.rzuty[id]) || 0, v => { const e = document.getElementById(`przycisk-${id}`); if (e) { e.classList.toggle('pusta', !v); const c = e.querySelector('b'); if (c) c.textContent = v; } });   // v262
    ustaw('odtrutki', gra.odtrutki || 0, v => { const e = document.getElementById('przycisk-odtrutka'); if (e) { e.classList.toggle('pusta', !v); const c = e.querySelector('b'); if (c) c.textContent = v; } });
    // v602 (SKLEP_EKONOMIA §2B): dwie rzeczy na noc, licznik od zmierzchu i w ciszy między falami
    { const l = przygotowania(gra), pokazP = !gra.krypta && (gra.faza === 'wstep' || gra.faza === 'przerwa');
      ustaw('przygot', pokazP ? `${gra.faza === 'wstep' ? 'Przed nocą' : 'Na tę noc'} ${l.length}/${PRZED_ZMROKIEM.ile}|${l.map(id => PRZED_ZMROKIEM.nazwy[id]).join(', ')}|${gra.nastawienie ? NASTAWIENIA[gra.nastawienie].nazwa : mozeNastawic(gra) ? '· nastawienie przy ognisku' : ''}` : '', v => {
        const e = document.getElementById('zapas-przygot'); if (!e) return; e.hidden = !v; e.textContent = ''; if (!v) return;
        const [ile, co, nast] = v.split('|'), s = document.createElement('b'); s.textContent = ile.replace(/ \d+\/\d+$/, ''); e.append(s);   // v651: ile rzeczy z dwóch pokazują dwa znaki
        for (let i = 0; i < PRZED_ZMROKIEM.ile; i++) { const q = document.createElement('i'); q.className = i < l.length ? 'znak pelny' : 'znak'; e.append(q); }
        if (nast) { const q = document.createElement('span'); q.className = 'nastaw'; q.textContent = nast; e.append(q); }   // v786: widać, że można się nastawić i co jest wybrane
        e.title = co || 'Dwie rzeczy, które zrobisz przed nocą'; e.classList.toggle('komplet', l.length >= PRZED_ZMROKIEM.ile);
      }); }
    ustaw('drewno', !!b.drewno, v => { if (el.drewno) el.drewno.hidden = !v; });
    ustaw('rana', b.flash > 0.15, v => { el.pasekZycia.classList.toggle('rana', v); if (el.portret) el.portret.classList.toggle('rana', v); });

    // czynność w chacie (posłanie) albo zamknięte drzwi w walce; ekran snu
    const dotyk = matchMedia && matchMedia('(pointer: coarse)').matches;
    const otwarte = gra.faza === 'przerwa' || gra.faza === 'swit' || gra.faza === 'wstep';
    const ktora = `${przygotowania(gra).length + 1} z ${PRZED_ZMROKIEM.ile} na tę noc`;   // v602
    const napisAkcji = gra.akcja === 'wnWejdz' ? `Wejdź do ${gra.wnDrzwi.nazwa}` : gra.akcja === 'wnWalka' ? '!Nie teraz, potwory blisko' : gra.akcja === 'wnWyjdz' ? 'Wyjdź na zewnątrz' : gra.akcja === 'kurhan' ? 'Wejdź do kurhanu' : gra.akcja === 'podnies' ? `Podnieś: ${gra.podnies ? gra.podnies.nazwa : ''}` : gra.akcja === 'wejdz' ? (otwarte ? 'Wejdź do chaty' : '!Nie teraz, potwory blisko') : ({ kamien: 'Podejdź do Wędrowca', plyta: 'Otwórz płytę', otworz: 'Otwórz drzwi', zamknij: 'Zamknij drzwi', odpocznij: 'Odpocznij na posłaniu', rozloz: 'Rozłóż posłanie', zwin: 'Zwiń posłanie', strzezona: '!Strażnik pilnuje skrzyni', schody: 'Zejdź schodami niżej', poslanieNoc: '!Noc trwa. Położysz się dopiero rano', usiadz: mozeNastawic(gra) ? gra.nastawienie ? 'Usiądź (możesz zmienić nastawienie)' : 'Usiądź i nastaw się na noc' : 'Usiądź przy ognisku', wstan: 'Wstań', wypal: 'Wypal piołun w żarze', drewno: 'Weź polano', dorzuc: 'Dorzuć do ognia', opal: `Weź opał na całą noc (${ktora})`, opalDorzuc: `Dołóż opału do świtu (${ktora})`, swieca: `Zapal świecę (${ktora})`, niezdazy: '!Na tę noc zrobiłeś już dwie rzeczy', sidlaZbierz: 'Zbierz sidła', obejrzyj: gra.odkryj && gra.odkryj.id === 'totem' ? 'Dotknij totemu: zacznie się noc' : 'Obejrzyj ' + (gra.odkryj ? gra.odkryj.nazwa : ''), przyjrzyj: 'Przyjrzyj się bliżej', stol: gra.bohater.wChacie ? 'Stół: wywary i łupy' : 'Pniak: wywary i łupy', kowal: 'Kowal', oselka: 'Osełka i kowadło', handlarz: 'Pohandluj ze starcem', latarnia: 'Zapal pochodnię', kociol: 'Kocioł: uwarz miksturę (3 ziela)', kociolMalo: '!Kocioł: potrzeba 3 wiązek ziela', kociolPelne: '!Kocioł: fiolki pełne', kociolWalka: '!Nie teraz, potwory blisko', rozmowa: 'Porozmawiaj z wiedźmą', wedrowiec: 'Porozmawiaj z Wędrowcem', skrzynia: 'Otwórz skrzynię', kapliczka: 'Pomódl się przy kapliczce', oltarz: 'Dotknij runy na ołtarzu', szkielet: 'Przeszukaj poległego', sekretWalka: '!Nie teraz, potwory blisko' }[gra.akcja] || '');
    const wBoju = gra.faza === 'walka' || (gra.faza === 'przerwa' && gra.fazaCzas < 5);   // plan 5.13: w walce i tuż przed falą bez podpowiedzi obozu i łupu (E dalej działa)
    ustaw('akcja', wBoju && ['usiadz', 'odpocznij', 'drewno', 'podnies', 'rozloz', 'zwin', 'wstan', 'sidlaZbierz'].includes(gra.akcja) ? '' : napisAkcji, v => {                                  // „!” na początku: czynność teraz niedostępna
      const zamkniete = v.startsWith('!'), t = zamkniete ? v.slice(1) : v;
      el.akcja.hidden = !v; el.akcja.classList.toggle('zamkniete', zamkniete);
      el.akcja.textContent = !v ? '' : (dotyk || zamkniete ? t : `${etykieta('akcja')}: ${t}`);
    });
    ustaw('wnetrze', !!b.spi, v => {                                   // sen: izba gaśnie; v270: w obozie Kurhanu lżej, bohater leży na posłaniu
      const SO = ROZDZIAL.napisy.spanieWObozie;   // E0.3be: napis w obozie z pliku rozdziału
      if (v && SO && !el.wnetrze.classList.contains('oboz')) { el.wnetrze.classList.add('oboz'); const [a, c] = el.wnetrze.querySelectorAll('p'); a.textContent = SO[0]; c.textContent = SO[1]; }
      el.wnetrze.classList.toggle('widac', v);
    });

    klatki++; odliczanie += dt;
    if (odliczanie >= 1) { fps = Math.round(klatki / odliczanie); klatki = 0; odliczanie = 0; if (TEST_HUD) el.info.textContent = `${fps} kl./s · ${opisRysowania}`; }   // v281 (plan 1.11): licznik klatek tylko z ?test
  }

  return { aktualizuj, get fps() { return fps; } };
}
