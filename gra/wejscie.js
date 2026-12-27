// Sterowanie.
// Komputer: WASD albo strzałki, mysz celuje. Lewy przycisk tnie; przytrzymany ładuje mocny cios, który wychodzi po puszczeniu.
//   Prawy przycisk albo K blokuje, spacja to unik (trzymana: bieg po przewrocie), Shift (albo F) trzymany to bieg od razu, R to klątwa (gdy jej pasek jest pełny), E to czynność (np. sen na posłaniu w chacie).
// Telefon: lewy kciuk chodzi. Prawy kciuk tnie: przycisk Tnij (albo dowolne miejsce po prawej) działa jak drążek.
//   Stuknięcie tnie najbliższego wroga, przeciągnięcie celuje, a przytrzymanie ładuje mocny cios.
//   Przyciski Blok, Unik i Klątwa są obok.

import { kodZ, akcjeKlawisza, klawiszeAkcji } from './klawisze.js';

const CELOWANIE = 16;    // od ilu pikseli przeciągnięcia palec celuje, a nie tylko stuka

export function przygotujWejscie(cv, { ekranNaSwiat, elementy }) {
  const klawisze = new Set();
  const w = { ruchX: 0, ruchY: 0, kat: null, atakStart: false, atakTrzyma: false, atakKat: null, blok: false, unik: false, unikTrzyma: false, sprint: false, klatwa: false, wir: false, akcja: false, mikstura: false, odtrutka: false, bomba: false, noze: false };
  const jednorazowe = { atak: false, unik: false, klatwa: false, wir: false, akcja: false, mikstura: false, odtrutka: false };
  const mysz = { x: 0, y: 0, jest: false, blok: false, atak: false };
  const drazek = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
  const atak = { id: null, ox: 0, oy: 0, x: 0, y: 0, celuje: false };
  let blokPrzyciskiem = false, unikPrzyciskiem = false, blokPalec = null, unikPalec = null, dotyk = false;

  function pokazDotyk() { if (!dotyk) { dotyk = true; elementy.przyciski.hidden = false; } }
  try { if (matchMedia('(pointer: coarse)').matches) pokazDotyk(); } catch (e) { /* stara przeglądarka */ }

  // ---------- klawiatura ----------
  // v296 (plan 2.5): klawisze z mapy w klawisze.js, każdy da się zmienić w pauzie
  const RAZ = { unik: 'unik', atak: 'atak', klatwa: 'klatwa', akcja: 'akcja', mikstura: 'mikstura', odtrutka: 'odtrutka', bomba: 'bomba', noze: 'noze', trucizna: 'trucizna' };
  addEventListener('keydown', e => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = kodZ(e), ak = akcjeKlawisza(k);
    if (ak.length && !((e.ctrlKey || e.metaKey) && !/^(Control|Meta)$/.test(k))) e.preventDefault();
    if (e.repeat) return;
    klawisze.add(k);
    for (const a of ak) {
      if (RAZ[a]) jednorazowe[RAZ[a]] = true;
      else if (/^um[1-8]$/.test(a)) jednorazowe.um = +a[2] - 1;   /* v542: osiem pól */   // v275: umiejętności z księgi; v305: sześć pól paska
    }
  });
  addEventListener('keyup', e => klawisze.delete(kodZ(e)));
  const trzyma = id => klawiszeAkcji(id).some(k => klawisze.has(k));
  addEventListener('blur', () => { klawisze.clear(); mysz.blok = mysz.atak = false; blokPrzyciskiem = false; unikPrzyciskiem = false; drazek.id = null; atak.id = null; pokazDrazki(); });

  // ---------- atak palcem: wspólne dla przycisku Tnij i prawej strony ekranu ----------
  function atakDol(id, x, y) {
    if (atak.id !== null) return;
    atak.id = id; atak.ox = atak.x = x; atak.oy = atak.y = y; atak.celuje = false;
    jednorazowe.atak = true; elementy.tnij.classList.add('wcisniety');
    pokazDrazki();
  }
  function atakRuch(id, x, y) {
    if (id !== atak.id) return;
    atak.x = x; atak.y = y;
    if (Math.hypot(x - atak.ox, y - atak.oy) > CELOWANIE) atak.celuje = true;
    pokazDrazki();
  }
  function atakGora(id) {
    if (id !== atak.id) return;
    atak.id = null; elementy.tnij.classList.remove('wcisniety'); pokazDrazki();
  }

  // ---------- mysz i dotyk na płótnie ----------
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') {
      mysz.x = e.clientX; mysz.y = e.clientY; mysz.jest = true;
      if (e.button === 0) { jednorazowe.atak = true; mysz.atak = true; }
      if (e.button === 2) mysz.blok = true;
      return;
    }
    pokazDotyk();
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* bez przechwycenia */ }
    if (e.clientX < innerWidth * 0.5 && drazek.id === null) {
      drazek.id = e.pointerId; drazek.ox = drazek.x = e.clientX; drazek.oy = drazek.y = e.clientY;
      pokazDrazki();
    } else {
      const p = najblizszy(e.clientX, e.clientY);
      if (p && p !== tnij) wcisnij(p, e.pointerId); else atakDol(e.pointerId, e.clientX, e.clientY);
    }
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') { mysz.x = e.clientX; mysz.y = e.clientY; mysz.jest = true; return; }
    if (e.pointerId === drazek.id) { drazek.x = e.clientX; drazek.y = e.clientY; pokazDrazki(); }
    else atakRuch(e.pointerId, e.clientX, e.clientY);
  });
  const pusc = e => {
    if (e.pointerType === 'mouse') {
      if (e.button === 2 || !(e.buttons & 2)) mysz.blok = false;
      if (e.button === 0 || !(e.buttons & 1)) mysz.atak = false;
      return;
    }
    if (e.pointerId === drazek.id) { drazek.id = null; pokazDrazki(); }
    if (e.pointerId === blokPalec) puscBlok();
    if (e.pointerId === unikPalec) puscUnik();
    atakGora(e.pointerId);
  };
  cv.addEventListener('pointerup', pusc);
  cv.addEventListener('pointercancel', pusc);
  cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') mysz.jest = false; });
  // E0.5b-2 (18 XII): drugi przycisk myszy wciśnięty, gdy pierwszy jest już trzymany (np. LPM w trakcie bloku), nie daje „pointerdown”, tylko „pointermove”,
  // więc gra go nie widziała: klik i przytrzymanie LPM w bloku przepadały. „mousedown” przychodzi dla każdego przycisku osobno; pierwszy przycisk już obsłużył pointerdown.
  cv.addEventListener('mousedown', e => {
    if (e.button === 0 && !mysz.atak) { jednorazowe.atak = true; mysz.atak = true; }
    if (e.button === 2 && !mysz.blok) mysz.blok = true;
  });
  addEventListener('mouseup', e => { if (e.button === 0) mysz.atak = false; if (e.button === 2) mysz.blok = false; });

  // ---------- przyciski na telefonie ----------
  const { tnij, blok, unik, klatwa } = elementy;
  // Palec, który trochę chybi (27 XI 19:37, Przemek: „klikam unik, a zamiast uniku daje mi drugi atak”): Unik stoi tuż nad Tnij,
  // a reszta prawej strony ekranu też tnie, więc dotyk obok Uniku był cięciem. Teraz dotyk idzie do przycisku, do którego
  // palcu najbliżej (licząc w promieniach przycisku, więc mały Unik nie przegrywa z dużym Tnij), jeśli jest w 1,75 promienia.
  const PRZYCISKI = [tnij, unik, blok, klatwa, elementy.mikstura, elementy.odtrutka, elementy.bomba, elementy.noze, elementy.trucizna, ...(elementy.um || [])];   // v277: + umiejętności 1–3
  function najblizszy(x, y, prog = 1.75) {
    let naj = null, ocena = prog;
    for (const p of PRZYCISKI) {
      if (!p || p.offsetParent === null) continue;
      const r = p.getBoundingClientRect(); if (!r.width) continue;
      const o = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) / (r.width / 2);
      if (o < ocena) { ocena = o; naj = p; }
    }
    return naj;
  }
  function wcisnij(p, id) {
    if (p === unik) { jednorazowe.unik = true; unikPrzyciskiem = true; unikPalec = id; unik.classList.add('wcisniety'); }
    else if (p === blok) { blokPrzyciskiem = true; blokPalec = id; blok.classList.add('wcisniety'); }
    else if (p === elementy.mikstura) jednorazowe.mikstura = true;
    else if (p === elementy.odtrutka) jednorazowe.odtrutka = true;
    else if (p === elementy.bomba) jednorazowe.bomba = true;
    else if (p === elementy.noze) jednorazowe.noze = true;
    else if (p === elementy.trucizna) jednorazowe.trucizna = true;
    else if (elementy.um && elementy.um.includes(p)) jednorazowe.um = elementy.um.indexOf(p);   // v277
    else if (p === klatwa) { jednorazowe.klatwa = true; klatwa.classList.add('wcisniety'); setTimeout(() => klatwa.classList.remove('wcisniety'), 120); }
  }
  tnij.addEventListener('pointerdown', e => {
    e.preventDefault(); pokazDotyk();
    try { tnij.setPointerCapture(e.pointerId); } catch (_) { /* bez przechwycenia */ }
    const inny = najblizszy(e.clientX, e.clientY);
    if (inny && inny !== tnij) { wcisnij(inny, e.pointerId); return; }   // brzeg Tnij bliżej środka Uniku: to był unik
    const r = tnij.getBoundingClientRect();
    atakDol(e.pointerId, r.left + r.width / 2, r.top + r.height / 2);
    atakRuch(e.pointerId, e.clientX, e.clientY);
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) tnij.addEventListener(ev, e => { if (e.pointerId === unikPalec) puscUnik(); if (e.pointerId === blokPalec) puscBlok(); });
  // Między przyciskami była martwa strefa (pole przycisków 196 × 196 px łapało dotyk i nic nie robiło). Teraz dotyk tam idzie do najbliższego przycisku.
  const pole = elementy.przyciski;
  pole.addEventListener('pointerdown', e => {
    if (e.target !== pole) return;
    e.preventDefault(); pokazDotyk();
    const p = najblizszy(e.clientX, e.clientY, 9);
    if (!p) return;
    try { pole.setPointerCapture(e.pointerId); } catch (_) { /* */ }
    if (p === tnij) { const r = tnij.getBoundingClientRect(); atakDol(e.pointerId, r.left + r.width / 2, r.top + r.height / 2); atakRuch(e.pointerId, e.clientX, e.clientY); }
    else wcisnij(p, e.pointerId);
  });
  pole.addEventListener('pointermove', e => atakRuch(e.pointerId, e.clientX, e.clientY));
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pole.addEventListener(ev, e => { if (e.pointerId === unikPalec) puscUnik(); if (e.pointerId === blokPalec) puscBlok(); atakGora(e.pointerId); });
  tnij.addEventListener('pointermove', e => atakRuch(e.pointerId, e.clientX, e.clientY));
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) tnij.addEventListener(ev, e => atakGora(e.pointerId));
  blok.addEventListener('pointerdown', e => { e.preventDefault(); pokazDotyk(); blokPrzyciskiem = true; blok.classList.add('wcisniety'); try { blok.setPointerCapture(e.pointerId); } catch (_) { /* */ } });
  function puscBlok() { blokPrzyciskiem = false; blokPalec = null; blok.classList.remove('wcisniety'); }
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) blok.addEventListener(ev, puscBlok);
  unik.addEventListener('pointerdown', e => { e.preventDefault(); pokazDotyk(); jednorazowe.unik = true; unikPrzyciskiem = true; unik.classList.add('wcisniety'); try { unik.setPointerCapture(e.pointerId); } catch (_) { /* */ } });
  function puscUnik() { unikPrzyciskiem = false; unikPalec = null; unik.classList.remove('wcisniety'); }   // trzymany dalej: bieg
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) unik.addEventListener(ev, puscUnik);
  klatwa.addEventListener('pointerdown', e => { e.preventDefault(); pokazDotyk(); jednorazowe.klatwa = true; klatwa.classList.add('wcisniety'); setTimeout(() => klatwa.classList.remove('wcisniety'), 120); });
  if (elementy.odtrutka) elementy.odtrutka.addEventListener('pointerdown', e => { e.preventDefault(); pokazDotyk(); jednorazowe.odtrutka = true; });
  for (const id of ['bomba', 'noze', 'trucizna']) if (elementy[id]) elementy[id].addEventListener('pointerdown', e => { e.preventDefault(); pokazDotyk(); jednorazowe[id] = true; });   // v262
  (elementy.um || []).forEach((p, i) => p && p.addEventListener('pointerdown', e => { e.preventDefault(); pokazDotyk(); jednorazowe.um = i; }));   // v277: umiejętności z księgi
  // v618: klik w pole paska działa jak jego klawisz; v743 (Sal): tym samym lewym przyciskiem przeciąga się pole na inne i zamieniają się miejscami. Umiejętność rusza więc przy puszczeniu przycisku, a nie przy wciśnięciu
  (elementy.pola || []).forEach((p, i) => p && p.addEventListener('pointerdown', e => {
    e.preventDefault(); if (e.pointerType !== 'mouse') { jednorazowe.um = i; return; } if (e.button !== 0) return;
    const x0 = e.clientX, y0 = e.clientY, pelne = !p.classList.contains('pusta'); let duch = null, nad = null;
    const pole = z => { const n = elementy.pola.findIndex(q => { if (!q) return false; const r = q.getBoundingClientRect(); return z.clientX >= r.left && z.clientX <= r.right && z.clientY >= r.top - 14 && z.clientY <= r.bottom + 14; }); return n >= 0 && n !== i && elementy.wolnoZamienic && elementy.wolnoZamienic(i, n) ? n : -1; };
    const rusz = z => {
      if (!duch) { if (!pelne || !elementy.zamienPola || Math.hypot(z.clientX - x0, z.clientY - y0) < 7) return;
        const r = p.getBoundingClientRect(); duch = document.createElement('div'); duch.className = 'duch-pola'; duch.style.cssText = `width:${r.width}px;height:${r.height}px;background-image:${getComputedStyle(p).backgroundImage}`; document.body.append(duch); p.classList.add('niesione'); }
      duch.style.transform = `translate(${z.clientX}px, ${z.clientY}px) translate(-50%, -50%)`; const n = pole(z); if (nad !== null) elementy.pola[nad].classList.remove('nad'); nad = n >= 0 ? n : null; if (nad !== null) elementy.pola[nad].classList.add('nad');
    };
    const koniec = z => { removeEventListener('pointermove', rusz, true); removeEventListener('pointerup', koniec, true); removeEventListener('pointercancel', koniec, true); removeEventListener('blur', koniec);
      if (duch) { duch.remove(); p.classList.remove('niesione'); if (nad !== null) { elementy.pola[nad].classList.remove('nad'); if (z.type === 'pointerup') elementy.zamienPola(i, nad); } } else if (z.type === 'pointerup') jednorazowe.um = i; };
    addEventListener('pointermove', rusz, true); addEventListener('pointerup', koniec, true); addEventListener('pointercancel', koniec, true); addEventListener('blur', koniec);
  }));
  if (elementy.mikstura) elementy.mikstura.addEventListener('pointerdown', e => { e.preventDefault(); pokazDotyk(); jednorazowe.mikstura = true; });
  for (const el of [tnij, blok, unik, klatwa]) el.addEventListener('contextmenu', e => e.preventDefault());
  // przycisk czynności (Odpocznij, Wstań) działa i palcem, i myszą
  if (elementy.akcja) elementy.akcja.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); jednorazowe.akcja = true; });

  function pokazDrazki() {
    const { drazekTlo, drazekGalka, celTlo, celGalka } = elementy;
    const rysuj = (d, tlo, galka, widac) => {
      tlo.hidden = galka.hidden = !widac; if (!widac) return;
      const dx = d.x - d.ox, dy = d.y - d.oy, dl = Math.hypot(dx, dy), m = Math.min(1, 50 / Math.max(dl, 1));
      tlo.style.transform = `translate(${d.ox - 50}px, ${d.oy - 50}px)`;
      galka.style.transform = `translate(${d.ox + dx * m - 20}px, ${d.oy + dy * m - 20}px)`;
    };
    rysuj(drazek, drazekTlo, drazekGalka, drazek.id !== null);
    rysuj(atak, celTlo, celGalka, atak.id !== null && atak.celuje);
  }

  // ---------- odczyt raz na klatkę ----------
  function odczytaj(gra) {
    let ix = 0, iy = 0;
    if (trzyma('lewo')) ix -= 1;
    if (trzyma('prawo')) ix += 1;
    if (trzyma('gora')) iy -= 1;
    if (trzyma('dol')) iy += 1;
    if (drazek.id !== null) {
      const dx = drazek.x - drazek.ox, dy = drazek.y - drazek.oy, d = Math.hypot(dx, dy);
      if (d > 8) { const m = Math.min(1, d / 50); ix = dx / d * m; iy = dy / d * m; }
    }
    w.ruchX = ix; w.ruchY = iy;
    w.kat = null;
    if (mysz.jest && !dotyk) {
      const p = ekranNaSwiat(mysz.x, mysz.y), b = gra.bohater;
      w.kat = Math.atan2(p.y - (b.y - 30), p.x - b.x);
    }
    w.atakKat = atak.id !== null && atak.celuje ? Math.atan2(atak.y - atak.oy, atak.x - atak.ox) : null;
    w.atakTrzyma = mysz.atak || atak.id !== null || trzyma('atak');
    w.blok = mysz.blok || blokPrzyciskiem || trzyma('blok');   // Shift od v162 to sprint (Patryk, 30 XI 17:00)
    w.unikTrzyma = unikPrzyciskiem || trzyma('unik');
    w.sprint = trzyma('sprint');                                      // sprint bez przewrotu (Patryk, 30 XI: „sprincie pomyśleć na jakiś klawisz”)
    w.atakStart = jednorazowe.atak; w.unik = jednorazowe.unik; w.klatwa = jednorazowe.klatwa; w.wir = jednorazowe.wir; jednorazowe.wir = false; w.um = jednorazowe.um ?? null; jednorazowe.um = null; w.akcja = jednorazowe.akcja; w.mikstura = jednorazowe.mikstura; w.odtrutka = jednorazowe.odtrutka; jednorazowe.odtrutka = false; w.bomba = jednorazowe.bomba; w.noze = jednorazowe.noze; w.trucizna = jednorazowe.trucizna; jednorazowe.bomba = jednorazowe.noze = jednorazowe.trucizna = false; w.napar = w.pochodnia = w.sol = false;   /* v791: ustawia je dopiero pasek w walka.js; bez tego jedno naciśnięcie zużywało obie sztuki */
    jednorazowe.atak = false; jednorazowe.unik = false; jednorazowe.klatwa = false; jednorazowe.akcja = false; jednorazowe.mikstura = false;
    return w;
  }

  return { odczytaj, get dotyk() { return dotyk; } };
}
