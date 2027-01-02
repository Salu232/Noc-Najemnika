import { glosnoscZ } from './opcje.js';
// v598 (Sal, 22 XII): kinowy start. W menu stoi klatka 0 filmu „polana-wstep”, a żyje na niej ogień, jego blask, iskry i mgła.
// Klik gasi przyciski, ten sam film rusza z tej samej klatki (bez skoku), potem czarna kurtyna, prolog i odsłona Polany.
// Kurtyna leży nad filmem i prologiem, więc między scenami nigdy nie mignie mapa.
const el = id => document.getElementById(id);

// Boty testowe grają bez kurtyny i filmu (jak dotąd: bez bramy); ?kino włącza im pełny start.
export const KINO = !navigator.webdriver || new URLSearchParams(location.search).has('kino');

let zegarKurtyny = null;
// widac: true zasłania, false odsłania; po ms milisekundach woła potem()
export function kurtyna(widac, ms, potem) {
  const k = el('kurtyna'); clearTimeout(zegarKurtyny);
  if (!KINO || !k) { if (potem) potem(); return; }
  k.style.transition = ms ? `opacity ${ms}ms ${widac ? 'ease-in' : 'ease-out'}` : 'none'; void k.offsetWidth;
  k.style.opacity = widac ? '1' : '0';
  zegarKurtyny = setTimeout(() => { if (potem) potem(); }, ms + 40);
}

// Koniec prologu: czarno, prolog znika pod kurtyną, gra rysuje kilka klatek na zapas i dopiero wtedy mapa powoli się odsłania.
// html.za-kurtyna trzyma pierwszą myśl bohatera (napis i głos, hud.js), aż mapę widać w całości.
export function odslonMape(schowaj, ruszaj, widac) {
  if (!KINO) { schowaj(); ruszaj(); if (widac) widac(); return; }
  const h = document.documentElement; h.classList.add('za-kurtyna');
  kurtyna(true, 600, () => {
    schowaj(); let ile = 0; const od = performance.now();
    const czekaj = () => { if (++ile < 8 && performance.now() - od < 1500) { requestAnimationFrame(czekaj); return; } ruszaj(); kurtyna(false, 1200, () => { h.classList.remove('za-kurtyna'); if (widac) widac(); }); };
    requestAnimationFrame(czekaj);
  });
}

// ---- żywe menu ----
const IW = 1280, IH = 720;                                              // wymiary filmu; wszystkie miejsca niżej w jego pikselach
const OGIEN = { x: 540, y: 394, w: 208, h: 278, n: 50, kol: 7, kl: 12 };   // arkusz narzedzia/menu/ogien_z_petli.py
const ZAR = { x: 645, y: 596 }, ZASIEG = 430;                          // środek ogniska i zasięg blasku
export function zyweMenu(ekran, cv) {
  const c = cv.getContext('2d'), obraz = src => { const i = new Image(); i.src = 'grafika/' + src; return i; };
  const ark = obraz('menu-ogien.webp'), tlo = obraz('menu-polana.webp'), maska = obraz('menu-mgla.webp'), jest = i => i.complete && i.naturalWidth > 0;
  let blask = null, koniec = false, ost = performance.now(), iskraZa = 0;
  // v825 (Sal: „widać taki prostokąt wycięty na nieruchomym planie”): arkusz ma teraz sam płomień z miękkim brzegiem, a w kratce za ostatnią klatką łatki na iskry z klatki 0
  const kratka = (g, n, x, y) => g.drawImage(ark, (n % OGIEN.kol) * OGIEN.w, Math.floor(n / OGIEN.kol) * OGIEN.h, OGIEN.w, OGIEN.h, x, y, OGIEN.w, OGIEN.h);
  const pk = document.createElement('canvas'); pk.width = OGIEN.w; pk.height = OGIEN.h; const pg = pk.getContext('2d');
  // blask to ten sam obraz, cieplejszy i wygaszony od ogniska na zewnątrz: dodany do tła rozjaśnia to, na co pada światło, a nie powietrze
  const zrobBlask = () => {
    const k = document.createElement('canvas'); k.width = ZASIEG * 2; k.height = ZASIEG * 2; const g = k.getContext('2d');
    g.drawImage(tlo, ZASIEG - ZAR.x, ZASIEG - ZAR.y);
    kratka(g, OGIEN.n, OGIEN.x - ZAR.x + ZASIEG, OGIEN.y - ZAR.y + ZASIEG);   // v825: bez iskier zastygłych na klatce 0
    g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(255, 176, 96)'; g.fillRect(0, 0, k.width, k.height);
    g.globalCompositeOperation = 'destination-in'; const r = g.createRadialGradient(ZASIEG, ZASIEG, 20, ZASIEG, ZASIEG, ZASIEG);
    r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.45, 'rgba(0,0,0,0.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, k.width, k.height);
    g.globalCompositeOperation = 'destination-out'; kratka(g, 0, OGIEN.x - ZAR.x + ZASIEG, OGIEN.y - ZAR.y + ZASIEG);   // v825: płomień świeci sam, blask go nie dubluje
    return k;
  };
  const mk = document.createElement('canvas'); mk.width = 320; mk.height = 180; const m = mk.getContext('2d');
  const kleby = Array.from({ length: 9 }, (_, i) => ({ x: (i + Math.random() * 0.7) / 9 * 1.4 - 0.2, y: 0.52 + (i % 3) * 0.09, r: 0.13 + Math.random() * 0.12, v: 0.010 + Math.random() * 0.014, f: Math.random() * 6 }));
  const iskry = [];
  const klatka = teraz => {
    if (koniec) return;
    requestAnimationFrame(klatka);
    const dt = Math.max(0, Math.min(0.05, (teraz - ost) / 1000)), t = teraz / 1000; ost = teraz;
    if (ekran.hidden) return;                                           // karta klawiszy albo wczytywanie: menu czeka
    const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(1.25, devicePixelRatio || 1);
    if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    const s = Math.max(W / IW, H / IH);                                 // tak samo układa film object-fit: cover
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(d * s, 0, 0, d * s, d * (W - IW * s) / 2, d * (H - IH * s) / 2);
    // mgła w głębi lasu, dwa kierunki
    if (jest(maska)) {
      m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, 320, 180);
      for (let i = 0; i < kleby.length; i++) { const p = kleby[i];
        p.x += p.v * dt * (i % 4 === 3 ? -0.7 : 1); if (p.x > 1.25) p.x = -0.25; if (p.x < -0.25) p.x = 1.25;
        const x = p.x * 320, y = (p.y + 0.012 * Math.sin(t * 0.25 + p.f)) * 180, r = p.r * 320;
        m.setTransform(1, 0, 0, 0.42, 0, y * 0.58); const g = m.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(176, 196, 206, 0.42)'); g.addColorStop(0.5, 'rgba(176, 196, 206, 0.17)'); g.addColorStop(1, 'rgba(176, 196, 206, 0)'); m.fillStyle = g; m.fillRect(x - r, y - r, 2 * r, 2 * r); }
      m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'destination-in'; m.drawImage(maska, 0, 0, 320, 180);
      c.drawImage(mk, 0, 0, IW, IH);
    }
    // blask ognia: raz jaśniej, raz ciemniej niż na klatce filmu
    const mig = 0.5 * Math.sin(t * 6.7) + 0.32 * Math.sin(t * 11.9 + 1.3) + 0.3 * Math.sin(t * 2.6 + 0.4) + 0.12 * Math.sin(t * 23.1);
    if (jest(tlo) && jest(ark)) {
      if (!blask) blask = zrobBlask();
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.max(0, 0.3 + 0.26 * mig); c.drawImage(blask, ZAR.x - ZASIEG, ZAR.y - ZASIEG); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    // płomień z filmu Sala, klatki przenikają jedna w drugą
    if (jest(ark)) {
      c.globalCompositeOperation = 'destination-over'; kratka(c, OGIEN.n, OGIEN.x, OGIEN.y); c.globalCompositeOperation = 'source-over';   // łatki pod mgłą i blaskiem, żeby nie odcinały się od tła
      const k = t * OGIEN.kl, i = Math.floor(k) % OGIEN.n, j = (i + 1) % OGIEN.n, q = k - Math.floor(k);
      pg.globalCompositeOperation = 'copy'; pg.globalAlpha = 1; kratka(pg, i, 0, 0);
      pg.globalCompositeOperation = 'source-atop'; pg.globalAlpha = q; kratka(pg, j, 0, 0);   // przenikanie bez migania brzegu
      c.drawImage(pk, OGIEN.x, OGIEN.y);
    }
    // iskry ponad płomieniem
    if ((iskraZa -= dt) < 0 && iskry.length < 26) { iskraZa = 0.05 + Math.random() * 0.28; iskry.push({ x: ZAR.x + (Math.random() - 0.5) * 46, y: 548 + Math.random() * 20, vx: (Math.random() - 0.35) * 16, vy: -(42 + Math.random() * 52), z: 0, d: 1.8 + Math.random() * 2.6, r: 0.9 + Math.random() * 1.3, f: Math.random() * 6 }); }
    c.globalCompositeOperation = 'lighter';
    for (let i = iskry.length - 1; i >= 0; i--) {
      const p = iskry[i]; p.z += dt; if (p.z > p.d) { iskry.splice(i, 1); continue; }
      p.vx += Math.sin(t * 2.3 + p.f) * 26 * dt; p.vy *= 1 - 0.12 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const a = Math.min(1, p.z * 5) * (1 - p.z / p.d) * (0.75 + 0.25 * Math.sin(t * 19 + p.f));
      c.fillStyle = `rgba(255, ${120 + 90 * (1 - p.z / p.d) | 0}, 60, ${a})`; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
      c.fillStyle = `rgba(255, 130, 50, ${a * 0.16})`; c.beginPath(); c.arc(p.x, p.y, p.r * 3.4, 0, 7); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  };
  requestAnimationFrame(klatka);
  return { gas() { cv.style.opacity = '0'; setTimeout(() => { koniec = true; }, 500); } };   // ogień z filmu przejmuje w 0,4 s (przejście w css)
}

// Film z menu: przyciski gasną 0,4 s, film rusza od klatki 0, na ostatnie 0,8 s opada kurtyna razem z dźwiękiem filmu.
// Klik, spacja, Enter, E albo Esc pomija. Gdy film się nie wczyta, zostaje obraz i od razu opada kurtyna.
export function filmZMenu(ekran, film, zywe, { glos, zaGlos = 0.4, potem }) {
  let po = false, a = null, tg = null, ruszyl = false; const od = performance.now();
  const koniec = ms => {
    if (po) return; po = true; clearTimeout(tg); removeEventListener('keydown', klaw, true); ekran.removeEventListener('click', klik);
    const v0 = film.volume, t0 = performance.now();
    const cisz = () => { const q = Math.min(1, (performance.now() - t0) / ms); film.volume = v0 * (1 - q); if (a) a.volume = glosnoscZ('glosy') * (1 - q); if (q < 1) requestAnimationFrame(cisz); };
    requestAnimationFrame(cisz);
    kurtyna(true, ms, () => { film.pause(); if (a) a.pause(); ekran.hidden = true; ekran.classList.remove('rusza'); zywe.gas(); film.removeAttribute('src'); film.load(); film.volume = Math.min(1, glosnoscZ('reszta')); potem(); });
  };
  const wolno = () => performance.now() - od > 500;                     // podwójne kliknięcie w „Zacznij przygodę” nie pomija filmu
  const klik = () => { if (wolno()) koniec(400); };
  const klaw = e => { if ([' ', 'enter', 'e', 'escape'].includes(e.key.toLowerCase())) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) klik(); } };
  ekran.classList.add('rusza'); ekran.addEventListener('click', klik); addEventListener('keydown', klaw, true);
  if (document.activeElement) document.activeElement.blur();
  if (film.hidden || film.error) { setTimeout(() => koniec(800), 400); return; }
  film.onerror = () => koniec(800); film.onended = () => koniec(800);
  film.onplaying = () => { if (ruszyl) return; ruszyl = true; zywe.gas();
    if (glos) tg = setTimeout(() => { if (po) return; a = new Audio('dzwiek/glos/' + glos + '.mp3'); a.volume = glosnoscZ('glosy'); a.play().catch(() => {}); }, zaGlos * 1000); };
  const pilnuj = () => { if (po) return;
    if (film.duration && film.currentTime >= film.duration - 0.85) { koniec(800); return; }
    if (!ruszyl && performance.now() - od > 5000) { koniec(800); return; }   // film utknął: nie trzymamy gracza w menu bez przycisków
    requestAnimationFrame(pilnuj); };
  setTimeout(() => { if (po) return; film.muted = false; film.volume = Math.min(1, glosnoscZ('reszta')); const p = film.play(); if (p && p.catch) p.catch(() => { film.muted = true; film.play().catch(() => koniec(800)); }); pilnuj(); }, 400);
}
