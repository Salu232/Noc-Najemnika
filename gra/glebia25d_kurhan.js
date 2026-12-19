// ============================================================================
// GŁĘBIA 2.5D — KURHAN (Paczka G4)
// v518 (Claude): mocniejsza mgła, opary, iskry klątwy i fale — w v517 przy F6 nie było widać różnicy
// Do wpięcia w glebia25d.js (obsługuje F6 PRZED/PO oraz ?bezglebi)
// Zasada: zero plastikowych gradientów pod wodą, tylko ostry tusz, mikro-fale,
// Y-sortowane iskry obozowe/klątwy i niska mgła z niską alfą.
// ============================================================================

const KURHAN_PUNKTY = {
  // 4 dynamiczne obozy (współrzędne bazowe ognisk; jeśli silnik udostępnia gra.oboz, czytamy z niego)
  obozy: [
    { nazwa: 'Karawana', x: 1250, y: 4000 },
    { nazwa: 'Ruiny', x: 2400, y: 2540 },
    { nazwa: 'Grobowiec', x: 4300, y: 3370 },
    { nazwa: 'Kamien', x: 5250, y: 1610 },
  ],
  bramy: [
    { x: 1511, y: 2642, rx: 95, ry: 28 },   // v524 (Claude): bramy po powiększeniu miasta (było 1686/3114, 2540)
    { x: 3289, y: 2642, rx: 95, ry: 28 },
  ],
  wodaFale: [
    { x: 2415, y: 3845, r: 34 }, // pomost
    { x: 3050, y: 3830, r: 42 }, // łódź
    { x: 2330, y: 4555, r: 18 }, // pal cumowniczy
  ],
  strumyk: [
    { x: 4400, y: 2400, kat: 2.55 },
    { x: 4020, y: 2630, kat: 2.52 },
    { x: 3600, y: 2860, kat: 2.48 }, // pod mostkiem
    { x: 3220, y: 3340, kat: 2.35 },
    { x: 2940, y: 3740, kat: 2.25 },
  ],
  klatwa: [
    { x: 5000, y: 1280, r: 52 }, // Kamień ze znakiem
    { x: 5750, y: 2560, r: 64 }, // Ołtarz w kręgu menhirów
  ],
  oparyProgu: [
    { x: 5010, y: 940, szer: 170, wys: 60 },  // Wejście do Kopca (v518: 885 → 940, na progu; wyżej chowało się w bryle)
    { x: 4300, y: 3165, szer: 110, wys: 42 }, // Uchylone wrota Grobowca
  ],
  mglaStrefy: [
    { x: 4930, y: 3970, rx: 380, ry: 220, ilosc: 7 }, // Cmentarz
    { x: 450, y: 3150, rx: 280, ry: 180, ilosc: 5 },  // Kopalnia
  ],
};

function rngKurhan(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function teksturaMiekkaPlama(P, r, kolorRgb, alfaSrodek) {
  const d = r * 2;
  const c = document.createElement('canvas');
  c.width = d;
  c.height = d;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, `rgba(${kolorRgb},${alfaSrodek})`);
  gr.addColorStop(0.55, `rgba(${kolorRgb},${(alfaSrodek * 0.35).toFixed(3)})`);
  gr.addColorStop(1, `rgba(${kolorRgb},0)`);
  g.fillStyle = gr;
  g.fillRect(0, 0, d, d);
  return P.Texture.from(c);
}

/**
 * Buduje warstwy głębi 2.5D dla Kurhanu.
 * Wywołaj raz przy wejściu na mapę Kurhan.
 */
export function zbudujKurhan25D(P, warstwy, dane) {
  // warstwy: { ziemia, woda, aktorzy, swiatlo }
  const l = rngKurhan(90421);
  const stan = {
    kontenery: [],
    fale: [],
    smugiNurtu: [],
    iskryOboz: [],
    iskryKlatwa: [],
    opary: [],
    mgly: [],
    cmy: [],
    czas: 0,
  };

  // 1. Cienie kontaktowe pod łukami bram miasta (na warstwie ziemi)
  const bramyCont = new P.Container();
  const texCien = teksturaMiekkaPlama(P, 64, '5,7,10', 0.75);
  for (const b of KURHAN_PUNKTY.bramy) {
    const sp = new P.Sprite(texCien);
    sp.anchor.set(0.5);
    sp.position.set(b.x, b.y);
    sp.width = b.rx * 2.2;
    sp.height = b.ry * 2.1;
    bramyCont.addChild(sp);
  }
  warstwy.ziemia.addChild(bramyCont);
  stan.kontenery.push(bramyCont);

  // 2. Woda bez plastikowego dna: mikro-fale przy pomoście/łodzi/palu + kreskowy nurt strumyka
  const wodaCont = new P.Container();
  for (const f of KURHAN_PUNKTY.wodaFale) {
    for (let i = 0; i < 2; i++) {
      const gr = new P.Graphics();
      gr.position.set(f.x, f.y);
      wodaCont.addChild(gr);
      stan.fale.push({ gr, r: f.r, faza: i * 0.5 + l() * 0.25 });
    }
  }
  for (const n of KURHAN_PUNKTY.strumyk) {
    for (let i = 0; i < 3; i++) {
      const gr = new P.Graphics();
      gr.lineStyle(1.4, 0xb8c8cc, 0.26);
      gr.moveTo(-14, 0);
      gr.lineTo(14, 0);
      gr.rotation = n.kat;
      wodaCont.addChild(gr);
      stan.smugiNurtu.push({
        gr,
        bx: n.x + (l() - 0.5) * 34,
        by: n.y + (l() - 0.5) * 34,
        kat: n.kat,
        faza: l(),
        predkosc: 0.22 + l() * 0.14,
      });
    }
  }
  warstwy.woda.addChild(wodaCont);
  stan.kontenery.push(wodaCont);

  // 3. Y-sortowane iskry obozowe (dynamicznie podążają za ogniskiem danej nocy)
  for (let i = 0; i < 16; i++) {
    const gr = new P.Graphics();
    gr.beginFill(i % 3 === 0 ? 0xffd27a : 0xff7b29, 0.9);
    gr.drawRect(-1.5, -1.5, 3, 3);
    gr.endFill();
    warstwy.aktorzy.addChild(gr);
    stan.iskryOboz.push({
      gr,
      ox: (l() - 0.5) * 36,
      oy: (l() - 0.5) * 14,
      wys: l() * 75,
      maxWys: 55 + l() * 55,
      vy: 18 + l() * 22,
      faza: l() * 6.28,
    });
  }

  // 4. Fioletowe iskry klątwy przy Kamieniu i Ołtarzu (Y-sortowane)
  for (const k of KURHAN_PUNKTY.klatwa) {
    for (let i = 0; i < 8; i++) {
      const gr = new P.Graphics();
      gr.beginFill(0xa86bff, 0.85);
      gr.drawCircle(0, 0, 2.6);
      gr.endFill();
      warstwy.aktorzy.addChild(gr);
      stan.iskryKlatwa.push({
        gr,
        bx: k.x,
        by: k.y,
        r: k.r,
        ox: (l() - 0.5) * k.r * 1.4,
        oy: (l() - 0.5) * k.r * 0.6,
        wys: l() * 90,
        vy: 10 + l() * 14,
        faza: l() * 6.28,
      });
    }
  }

  // 5. Zimne opary sączące się z progu Kopca i Grobowca
  const texOpar = teksturaMiekkaPlama(P, 64, '140,172,182', 0.5);
  for (const o of KURHAN_PUNKTY.oparyProgu) {
    for (let i = 0; i < 3; i++) {
      const sp = new P.Sprite(texOpar);
      sp.anchor.set(0.5);
      sp.width = o.szer * (0.85 + i * 0.2);
      sp.height = o.wys * (0.8 + i * 0.15);
      sp.zIndex = o.y + 45;   // v518: przed progiem (wcześniej chowały się za bryłą kopca)
      warstwy.aktorzy.addChild(sp);
      stan.opary.push({ sp, bx: o.x, by: o.y, faza: i * 2.1 + l() });
    }
  }

  // 6. Niska mgła: v520 (Sal) zamiast plam 2–3 wąskie pasma na strefę, przesuwane z lekką paralaksą (wolniej niż kamera)
  const texPas = teksturaMiekkaPlama(P, 96, '160,178,182', 0.42);
  for (const st of KURHAN_PUNKTY.mglaStrefy) {
    const ilePasm = st.ilosc >= 7 ? 3 : 2;
    for (let j = 0; j < ilePasm; j++) {
      const by = st.y + (ilePasm === 3 ? (j - 1) * st.ry * 0.55 : (j - 0.5) * st.ry * 0.6) + (l() - 0.5) * 20;
      const pas = new P.Container(); pas.zIndex = by + 30;
      for (let i = 0; i < 6; i++) {
        const sp = new P.Sprite(texPas); sp.anchor.set(0.5);
        sp.position.set((i / 5 - 0.5) * st.rx * 1.9 + (l() - 0.5) * 40, (l() - 0.5) * 10);
        sp.width = 260 + l() * 120; sp.height = 42 + l() * 18;
        pas.addChild(sp);
      }
      pas.position.set(st.x, by);
      warstwy.aktorzy.addChild(pas);
      stan.mgly.push({ sp: pas, bx: st.x, by, faza: l() * 6.28, amp: 30 + l() * 25, par: 0.08 + j * 0.05 });
    }
  }

  // 7. v520 (Sal): wąski, twardy cień kontaktowy (tusz/ciemny brąz) ściśle pod podstawą nagrobków, murków, kapliczek i drzew z Bagna
  const aoCont = new P.Container();
  const aoG = new P.Graphics();
  for (const a of (dane && dane.ao) || []) {
    if (a.pkt) {   // wielokąt podstawy (mur), przesunięty w dół
      aoG.beginFill(0x1a120c, a.alfa || 0.38); aoG.drawPolygon(a.pkt.flatMap(q => [q.x, q.y])); aoG.endFill();
    } else if (a.a) {   // odcinek u podstawy
      aoG.lineStyle(a.gr || 12, 0x1a120c, a.alfa || 0.4); aoG.moveTo(a.a.x, a.a.y); aoG.lineTo(a.b.x, a.b.y); aoG.lineStyle(0);
    } else {
      aoG.beginFill(0x1a120c, a.alfa || 0.42); aoG.drawEllipse(a.x, a.y, a.rx, a.ry); aoG.endFill();
    }
  }
  aoCont.addChild(aoG);
  warstwy.ziemia.addChild(aoCont);
  stan.kontenery.push(aoCont);

  // 8. v520 (Sal): pierwszy plan — rzadki, wolny pył/popiół NAD bohaterem, z paralaksą szybszą niż kamera
  stan.pyl = [];
  if (warstwy.przod) {
    const texPyl = teksturaMiekkaPlama(P, 8, '205,200,190', 0.9);
    const przodCont = new P.Container();
    for (let i = 0; i < 34; i++) {
      const sp = new P.Sprite(texPyl); sp.anchor.set(0.5);
      const r = 2.5 + l() * 4; sp.width = r; sp.height = r;
      przodCont.addChild(sp);
      stan.pyl.push({ sp, u: l(), v: l(), vx: -6 - l() * 10, vy: 4 + l() * 8, faza: l() * 6.28, aBaz: 0.28 + l() * 0.3 });
    }
    warstwy.przod.addChild(przodCont);
    stan.kontenery.push(przodCont);
  }

  // 9. v520 (Sal): drobne pyłki w świetle zniczy i latarni (krążą powoli w cieple płomienia)
  stan.pylki = [];
  const texPylek = teksturaMiekkaPlama(P, 6, '255,206,140', 1);
  for (const z of (dane && dane.swiatla) || []) {
    for (let i = 0; i < 5; i++) {
      const sp = new P.Sprite(texPylek); sp.anchor.set(0.5); sp.width = sp.height = 2.5 + l() * 2;
      sp.blendMode = P.BLEND_MODES.ADD; sp.zIndex = z.y + 20;
      warstwy.aktorzy.addChild(sp);
      stan.pylki.push({ sp, x: z.x, y: z.y, r: z.r || 34, faza: l() * 6.28, w: 0.3 + l() * 0.5, wys: l() });
    }
  }

  return stan;
}

/**
 * Aktualizacja co klatkę dla Kurhanu.
 * aktywna: wynik przełącznika F6 (false = ukrywa wszystkie warstwy 2.5D).
 */
export function klatkaKurhan25D(stan, gra, dt, aktywna) {
  if (!stan) return;

  const pokaz = !!aktywna;
  for (const c of stan.kontenery) c.visible = pokaz;
  for (const p of stan.iskryOboz) p.gr.visible = pokaz;
  for (const p of stan.iskryKlatwa) p.gr.visible = pokaz;
  for (const o of stan.opary) o.sp.visible = pokaz;
  for (const m of stan.mgly) m.sp.visible = pokaz;
  for (const p of stan.pylki || []) p.sp.visible = pokaz;
  if (!pokaz) return;

  stan.czas += dt;
  const t = stan.czas;
  const gracz = gra.bohater || gra.gracz || { x: -9999, y: -9999 };
  const hordaDuza = (gra.wrogowie && gra.wrogowie.length >= 14);

  // Mikro-fale w wodzie
  for (const f of stan.fale) {
    f.faza = (f.faza + dt * 0.28) % 1;
    const rad = f.r * (0.75 + f.faza * 0.55);
    const alfa = (1 - f.faza) * 0.5;
    f.gr.clear();
    f.gr.lineStyle(1.2, 0xc8d8dc, alfa);
    f.gr.drawEllipse(0, 0, rad, rad * 0.45);
  }

  // Nurt strumyka
  for (const n of stan.smugiNurtu) {
    n.faza = (n.faza + dt * n.predkosc) % 1;
    const przes = (n.faza - 0.5) * 44;
    n.gr.position.set(
      n.bx + Math.cos(n.kat) * przes,
      n.by + Math.sin(n.kat) * przes
    );
    n.gr.alpha = Math.sin(n.faza * Math.PI) * 0.55;
  }

  // Dynamiczne ognisko bieżącej nocy
  const oboz = (gra.oboz && gra.oboz.ognisko)
    ? gra.oboz.ognisko
    : KURHAN_PUNKTY.obozy[Math.max(0, Math.min(3, (gra.noc || 1) - 1))];

  for (const p of stan.iskryOboz) {
    p.gr.visible = !hordaDuza;
    if (hordaDuza) continue;
    p.wys += p.vy * dt;
    if (p.wys > p.maxWys) p.wys = 0;
    const postep = p.wys / p.maxWys;
    const x = oboz.x + p.ox + Math.sin(t * 2.4 + p.faza) * 9;
    const y = oboz.y + p.oy - p.wys;
    p.gr.position.set(x, y);
    p.gr.zIndex = oboz.y + p.oy + 2;
    p.gr.alpha = Math.sin(postep * Math.PI) * 0.85;
  }

  // Iskry klątwy (mocniejsze w 4. nocy)
  const mnoznikKlatwy = (gra.noc >= 4) ? 1 : 0.75;
  for (const p of stan.iskryKlatwa) {
    p.gr.visible = !hordaDuza;
    if (hordaDuza) continue;
    p.wys = (p.wys + p.vy * dt) % 95;
    const postep = p.wys / 95;
    p.gr.position.set(
      p.bx + p.ox + Math.sin(t * 1.5 + p.faza) * 6,
      p.by + p.oy - p.wys
    );
    p.gr.zIndex = p.by + p.oy;
    p.gr.alpha = Math.sin(postep * Math.PI) * mnoznikKlatwy;
  }

  // Opary z Kopca i Grobowca
  for (const o of stan.opary) {
    const przes = Math.sin(t * 0.55 + o.faza);
    o.sp.position.set(o.bx + przes * 18, o.by + 10 + Math.abs(przes) * 10);
    o.sp.alpha = 0.5 + (1 - Math.abs(przes)) * 0.35;
  }

  // Niska mgła: pasma z paralaksą (kamera.kx/ky — środek widoku w świecie), rozstępują się przy bohaterze
  const kam = gra.kamera || null;
  for (const m of stan.mgly) {
    const px = kam ? Math.max(-160, Math.min(160, (kam.kx - m.bx) * m.par)) : 0;
    const py = kam ? Math.max(-40, Math.min(40, (kam.ky - m.by) * m.par * 0.5)) : 0;
    const mx = m.bx + Math.sin(t * 0.18 + m.faza) * m.amp + px;
    m.sp.position.set(mx, m.by + py);
    const dx = mx - gracz.x, dy = m.by - gracz.y, d = Math.hypot(dx * 0.35, dy);   // pasmo jest szerokie: liczy się głównie odległość w pionie
    m.sp.alpha = 0.5 * (d < 110 ? 0.35 + 0.65 * d / 110 : 1);
  }

  // Pył na pierwszym planie (współrzędne w oknie, przesuwany o 30% szybciej niż kamera)
  if (kam && stan.pyl && stan.pyl.length) {
    const W = kam.szer || 1600, H = kam.wys || 900;
    if (stan.kamPrev) {
      const dX = kam.kx - stan.kamPrev.x, dY = kam.ky - stan.kamPrev.y;
      for (const p of stan.pyl) { p.u -= (dX * 0.3) / W; p.v -= (dY * 0.3) / H; }
    }
    stan.kamPrev = { x: kam.kx, y: kam.ky };
    for (const p of stan.pyl) {
      p.u += (p.vx * dt) / W; p.v += (p.vy * dt) / H;
      p.u -= Math.floor(p.u); p.v -= Math.floor(p.v);
      p.sp.position.set(kam.kx + (p.u - 0.5) * W + Math.sin(t * 0.7 + p.faza) * 6, kam.ky + (p.v - 0.5) * H);
      p.sp.alpha = p.aBaz * (0.6 + 0.4 * Math.sin(t * 1.3 + p.faza));
    }
  }

  // Pyłki w świetle zniczy i latarni
  for (const p of stan.pylki || []) {
    p.wys = (p.wys + dt * 0.12 * p.w) % 1;
    const a = t * p.w + p.faza;
    p.sp.position.set(p.x + Math.cos(a) * p.r * 0.7, p.y - 10 - p.wys * 46 + Math.sin(a * 1.7) * 5);
    p.sp.alpha = Math.sin(p.wys * Math.PI) * 0.8;
  }
}