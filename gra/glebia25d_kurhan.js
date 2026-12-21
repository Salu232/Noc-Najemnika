// ============================================================================
// GŁĘBIA 2.5D — KURHAN 8000 × 6000 (v535 — poprawiona jasność bruku i harmonizacja)
// Obsługuje F6 PRZED/PO, ?bezglebi oraz ?beztint.
// Co poprawione względem v530:
// - ZERO zciemniania bruku miasta (brukC: 0xc2c2c8 -> 0xcac6bc, 0xd4d4dc -> 0xd4d0c6 —
//   lekko ocieplony i czytelny przy zmierzchu zamiast czarnej smoły!).
// - Drzewa kd_*, budowle i detale zachowują czytelność tuszu — ściągnięta wyłącznie
//   niebieska dominanta bez zbijania jasności w czerń.
// - Zsynchronizowane współrzędne ze zwartym miastem s=1620, nowym mostkiem (4240, 3585),
//   Grobowcem (5350, 4120), Jeziorem (3420, 5020), Cmentarzem (6480, 4920) i Kopcem (6350, 1100).
// ============================================================================

const KURHAN_PUNKTY = {
  obozy: [
    { nazwa: 'Karawana', x: 1450, y: 5020 },
    { nazwa: 'Ruiny', x: 2720, y: 2550 },
    { nazwa: 'Grobowiec', x: 5350, y: 4120 },
    { nazwa: 'Kamien', x: 6650, y: 1950 },
  ],
  // Subtelne cienie kontaktowe AO pod progami i masywami (bez ciemnych plam na środku placu)
  cienieKontaktowe: [
    { x: 1946, y: 3075, rx: 108, ry: 30, alfa: 0.58 },
    { x: 3494, y: 3075, rx: 108, ry: 30, alfa: 0.58 },
    { x: 520, y: 3860, rx: 185, ry: 48, alfa: 0.68 },
    { x: 290, y: 3630, rx: 160, ry: 50, alfa: 0.56 },
    { x: 530, y: 3570, rx: 195, ry: 52, alfa: 0.58 },
    { x: 770, y: 3670, rx: 145, ry: 46, alfa: 0.54 },
    { x: 4130, y: 3510, rx: 68, ry: 26, alfa: 0.52 },
    { x: 4350, y: 3660, rx: 68, ry: 26, alfa: 0.52 },
    { x: 5350, y: 3915, rx: 118, ry: 32, alfa: 0.62 },
    { x: 7050, y: 4800, rx: 132, ry: 38, alfa: 0.62 },
    { x: 7360, y: 4940, rx: 120, ry: 34, alfa: 0.58 },
    { x: 1730, y: 4930, rx: 175, ry: 44, alfa: 0.54 },
    { x: 1010, y: 4990, rx: 84, ry: 28, alfa: 0.62 },
    { x: 4750, y: 1090, rx: 190, ry: 52, alfa: 0.60 },
    { x: 6360, y: 1055, rx: 145, ry: 38, alfa: 0.66 },
    // K2 (Ati, 20 XII): brakujące cienie kontaktowe AO pod pozostałymi punktami 8000×6000 (młyn, chata, wisielec, łódź, menhiry, koksownik, skrzynie, totem, kamień)
    { x: 2180, y: 3725, rx: 165, ry: 44, alfa: 0.58 },
    { x: 1320, y: 3685, rx: 160, ry: 42, alfa: 0.58 },
    { x: 760, y: 1608, rx: 135, ry: 36, alfa: 0.62 },
    { x: 3710, y: 4855, rx: 108, ry: 34, alfa: 0.54 },
    { x: 7220, y: 3060, rx: 195, ry: 72, alfa: 0.44 },
    { x: 3075, y: 2620, rx: 46, ry: 18, alfa: 0.56 },
    { x: 1820, y: 5090, rx: 95, ry: 30, alfa: 0.54 },
    { x: 480, y: 4906, rx: 52, ry: 18, alfa: 0.60 },
    { x: 6350, y: 1526, rx: 112, ry: 36, alfa: 0.58 },
  ],
  wodaFale: [
    { x: 3075, y: 4865, r: 34 },
    { x: 3225, y: 4960, r: 28 },
    { x: 3710, y: 4850, r: 44 },
    { x: 2990, y: 5575, r: 20 },
    { x: 4240, y: 3615, r: 26 },
  ],
  strumyk: [
    { x: 5280, y: 2940, kat: 2.55 },
    { x: 4940, y: 3150, kat: 2.52 },
    { x: 4590, y: 3365, kat: 2.50 },
    { x: 4240, y: 3585, kat: 2.46 },
    { x: 3980, y: 3835, kat: 2.28 },
    { x: 3850, y: 4140, kat: 2.02 },
    { x: 3745, y: 4450, kat: 1.98 },
    { x: 3640, y: 4680, kat: 2.08 },
    { x: 3540, y: 4860, kat: 2.15 },
  ],
  klatwa: [
    { x: 6350, y: 1520, r: 58, ile: 10 },
    { x: 7220, y: 3100, r: 68, ile: 10 },
    { x: 480, y: 4900, r: 38, ile: 6 },
  ],
  oparyProgu: [
    { x: 6360, y: 1090, szer: 185, wys: 62 },
    // K2b: usunięty jasnoniebieski opar ze schodów Grobowca (5350, 3915) — robił sztuczną niebieską plamę w rogu schodów
    { x: 520, y: 3868, szer: 215, wys: 78 },   // SPEC M1 (B5): dominujący zimny opar bijący z szybu Kopalni
  ],
  mglaStrefy: [
    { x: 6480, y: 4920, rx: 560, ry: 300, ilosc: 9 },
    { x: 520, y: 3910, rx: 320, ry: 185, ilosc: 5 },
    { x: 3420, y: 5140, rx: 460, ry: 220, ilosc: 7 },
    { x: 680, y: 1620, rx: 280, ry: 150, ilosc: 4 },
    { x: 6350, y: 1340, rx: 520, ry: 190, ilosc: 7 },   // K2: niska mgła u podnóża Kopca i Kamienia ze Znakiem
    { x: 5350, y: 4070, rx: 430, ry: 210, ilosc: 8 },   // K3a: warstwowa mgła snująca się po dziedzińcu i schodach Grobowca
    { x: 4820, y: 3985, rx: 380, ry: 185, ilosc: 6 },   // K3a: mgła nad błotnistym dojściem od mostka
    { x: 4245, y: 3590, rx: 340, ry: 175, ilosc: 6 },   // K3a: opary nad strumykiem i mostkiem
  ],
  koksownik: { x: 3075, y: 2615 },
  latarniePylki: [
    { x: 2035, y: 2890, r: 28 },
    { x: 3010, y: 2710, r: 28 },
    { x: 3410, y: 2905, r: 28 },
    { x: 2585, y: 2710, r: 28 },
    { x: 2705, y: 2260, r: 28 },
    // M1 (Krok 1): koksowniki Grobowca tymczasowo ukryte — wrócą w Kroku 3 na nowym placu!
    { x: 7035, y: 4765, r: 22 },
    { x: 7072, y: 4776, r: 22 },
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

// Chirurgiczna harmonizacja palety: zdejmuje WYŁĄCZNIE niebieski zafarb (nie ściemnia w czerń!)
// i pilnuje flagi _kurhanTintDone, żeby nigdy nie nałożyć korekty dwa razy. Wyłączane: ?beztint.
function harmonizujPaleteKurhanu(warstwy) {
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('beztint')) return;
  const swiat = warstwy && warstwy.aktorzy && warstwy.aktorzy.parent;
  if (!swiat) return;

  const tonyDrzew = [0x9c968a, 0x928d82, 0xa29b8e, 0x8d887c, 0x989286];
  let idxDrz = 0;

  const przetworz = (kont, tryb) => {
    if (!kont || !kont.children) return;
    for (const ch of kont.children) {
      if (!ch || ch.oswietl) continue;
      if (ch.texture && !ch._kurhanTintDone) {
        const t = ch.tint;
        if (t === 0xa4a6b0) {
          // Martwe drzewa kd_*: zdjęty niebieski, zachowana jasność i rysunek kory
          ch.tint = tonyDrzew[(idxDrz++) % tonyDrzew.length];
          ch._kurhanTintDone = true;
        } else if (t === 0xb4b4be) {
          // Detale ziemi (k-trawa, k-ciernie, k-krzak, k-kamienie, k-korzen)
          ch.tint = 0xa8a49a;
          ch._kurhanTintDone = true;
        } else if (t === 0xbcbcc6) {
          // Budowle, mury, bramy — ciepło-neutralny kamień, ta sama jasność
          ch.tint = 0xb8b4ac;
          ch._kurhanTintDone = true;
        } else if (tryb === 'bruk' && t === 0xc2c2c8) {
          // 3-warstwowy bruk miasta: lekko JAŚNIEJSZY i ocieplony (koniec z czarną smołą!)
          ch.tint = 0xcac6bc;
          ch._kurhanTintDone = true;
        } else if (tryb === 'bruk' && t === 0xd4d4dc) {
          ch.tint = 0xd4d0c6;
          ch._kurhanTintDone = true;
        } else if (tryb === 'ozdoby' && t === 0xffffff && ch.width < 220 && ch.height < 220) {
          // Płaskie kępy trawy/mchu z Polany: stonowana, zeschła oliwka
          ch.tint = 0x9e9a88;
          ch._kurhanTintDone = true;
        } else if (tryb === 'aktorzy' && t === 0xffffff && ch.width < 115 && ch.height < 115) {
          // Stojące kępy trawy/krzaków z Polany: spójny odcień z trawą na ziemi
          ch.tint = 0xa4a08e;
          ch._kurhanTintDone = true;
        }
      }
      if (tryb !== 'ozdoby' && ch.children && ch.children.length && !ch.oswietl) {
        przetworz(ch, tryb);
      }
    }
  };

  przetworz(warstwy.aktorzy, 'aktorzy');
  if (swiat.children[2]) przetworz(swiat.children[2], 'bruk');
  if (swiat.children[6]) przetworz(swiat.children[6], 'ozdoby');
}

export function zbudujKurhan25D(P, warstwy, dane) {
  const l = rngKurhan(90421);
  const stan = {
    kontenery: [],
    fale: [],
    smugiNurtu: [],
    iskryOboz: [],
    iskryKoks: [],
    iskryKlatwa: [],
    opary: [],
    mgly: [],
    pyl: [],
    pylki: [],
    czas: 0,
  };

  harmonizujPaleteKurhanu(warstwy);

  // 1. Subtelne cienie kontaktowe AO pod bramami, kopalnią, skałami, mostkiem, karawaną i ruinami
  const aoBazaCont = new P.Container();
  const texCien = teksturaMiekkaPlama(P, 64, '5,6,8', 0.72);
  for (const b of KURHAN_PUNKTY.cienieKontaktowe) {
    const sp = new P.Sprite(texCien);
    sp.anchor.set(0.5);
    sp.position.set(b.x, b.y);
    sp.width = b.rx * 2.1;
    sp.height = b.ry * 2.0;
    sp.alpha = b.alfa ?? 0.6;
    aoBazaCont.addChild(sp);
  }
  warstwy.ziemia.addChild(aoBazaCont);
  stan.kontenery.push(aoBazaCont);

  // 2. Woda: mikro-fale przy pomoście/łodzi/palu/mostku + kreskowy nurt strumyka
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
      gr.lineStyle(1.4, 0xb8c6c8, 0.28);
      gr.moveTo(-15, 0);
      gr.lineTo(15, 0);
      gr.rotation = n.kat;
      wodaCont.addChild(gr);
      stan.smugiNurtu.push({
        gr,
        bx: n.x + (l() - 0.5) * 34,
        by: n.y + (l() - 0.5) * 34,
        kat: n.kat,
        faza: l(),
        predkosc: 0.24 + l() * 0.14,
      });
    }
  }
  warstwy.woda.addChild(wodaCont);
  stan.kontenery.push(wodaCont);

  // 3. Y-sortowane iskry obozowe
  for (let i = 0; i < 18; i++) {
    const gr = new P.Graphics();
    gr.beginFill(i % 3 === 0 ? 0xffd27a : 0xff7b29, 0.9);
    gr.drawRect(-1.5, -1.5, 3, 3);
    gr.endFill();
    warstwy.aktorzy.addChild(gr);
    stan.iskryOboz.push({
      gr,
      ox: (l() - 0.5) * 38,
      oy: (l() - 0.5) * 14,
      wys: l() * 80,
      maxWys: 58 + l() * 58,
      vy: 18 + l() * 24,
      faza: l() * 6.28,
    });
  }

  // 3b. Iskry znad koksownika na rynku
  for (let i = 0; i < 8; i++) {
    const gr = new P.Graphics();
    gr.beginFill(i % 2 === 0 ? 0xffc864 : 0xff6e24, 0.85);
    gr.drawRect(-1.3, -1.3, 2.6, 2.6);
    gr.endFill();
    warstwy.aktorzy.addChild(gr);
    stan.iskryKoks.push({
      gr,
      bx: KURHAN_PUNKTY.koksownik.x,
      by: KURHAN_PUNKTY.koksownik.y - 44,
      ox: (l() - 0.5) * 18,
      wys: l() * 55,
      maxWys: 44 + l() * 38,
      vy: 16 + l() * 18,
      faza: l() * 6.28,
    });
  }

  // 4. Fioletowe iskry klątwy przy Kamieniu, Ołtarzu Menhirów i Totemie
  for (const k of KURHAN_PUNKTY.klatwa) {
    for (let i = 0; i < (k.ile || 8); i++) {
      const gr = new P.Graphics();
      gr.beginFill(i % 3 === 0 ? 0xd4a4ff : 0x9b5cf6, 0.85);
      gr.drawCircle(0, 0, 2.5);
      gr.endFill();
      warstwy.aktorzy.addChild(gr);
      stan.iskryKlatwa.push({
        gr,
        bx: k.x,
        by: k.y,
        r: k.r,
        ox: (l() - 0.5) * k.r * 1.4,
        oy: (l() - 0.5) * k.r * 0.6,
        wys: l() * 95,
        vy: 10 + l() * 14,
        faza: l() * 6.28,
      });
    }
  }

  // 5. Zimne opary sączące się z progu Kopca i szybu Kopalni (K2b: stonowany dymno-szary zamiast jasnoniebieskiego)
  const texOpar = teksturaMiekkaPlama(P, 64, '118,128,132', 0.28);
  for (const o of KURHAN_PUNKTY.oparyProgu) {
    for (let i = 0; i < 3; i++) {
      const sp = new P.Sprite(texOpar);
      sp.anchor.set(0.5);
      sp.width = o.szer * (0.85 + i * 0.22);
      sp.height = o.wys * (0.8 + i * 0.16);
      sp.zIndex = o.y + 45;
      warstwy.aktorzy.addChild(sp);
      stan.opary.push({ sp, bx: o.x, by: o.y, faza: i * 2.1 + l() });
    }
  }

  // 6. SPEC M1b: nieregularne, miękkie tumany mgły (zróżnicowane dy, skala Y, obrót i alfa — koniec z prostymi poziomymi kreskami!)
  const texPas = teksturaMiekkaPlama(P, 96, '158,172,176', 0.30);
  for (const st of KURHAN_PUNKTY.mglaStrefy) {
    const ilePasm = st.ilosc >= 7 ? 3 : 2;
    for (let j = 0; j < ilePasm; j++) {
      const by = st.y + (ilePasm === 3 ? (j - 1) * st.ry * 0.58 : (j - 0.5) * st.ry * 0.65) + (l() - 0.5) * 44;
      const pas = new P.Container(); pas.zIndex = by + 30;
      for (let i = 0; i < 6; i++) {
        const sp = new P.Sprite(texPas); sp.anchor.set(0.5);
        sp.position.set((i / 5 - 0.5) * st.rx * 1.85 + (l() - 0.5) * 95, (l() - 0.5) * st.ry * 0.72);
        sp.width = 210 + l() * 195; sp.height = 95 + l() * 115;
        sp.rotation = (l() - 0.5) * 0.38;
        sp.alpha = 0.52 + l() * 0.48;
        pas.addChild(sp);
      }
      pas.position.set(st.x, by);
      warstwy.aktorzy.addChild(pas);
      stan.mgly.push({ sp: pas, bx: st.x, by, faza: l() * 6.28, amp: 34 + l() * 26, par: 0.08 + j * 0.05 });
    }
  }

  // 7. Cień kontaktowy pod nagrobkami, murkami i kapliczkami (dane.ao)
  const aoCont = new P.Container();
  const aoG = new P.Graphics();
  for (const a of (dane && dane.ao) || []) {
    if (a.pkt) {
      aoG.beginFill(0x14100c, a.alfa || 0.38); aoG.drawPolygon(a.pkt.flatMap(q => [q.x, q.y])); aoG.endFill();
    } else if (a.a) {
      aoG.lineStyle(a.gr || 12, 0x14100c, a.alfa || 0.40); aoG.moveTo(a.a.x, a.a.y); aoG.lineTo(a.b.x, a.b.y); aoG.lineStyle(0);
    } else {
      aoG.beginFill(0x14100c, a.alfa || 0.42); aoG.drawEllipse(a.x, a.y, a.rx, a.ry); aoG.endFill();
    }
  }
  aoCont.addChild(aoG);
  warstwy.ziemia.addChild(aoCont);
  stan.kontenery.push(aoCont);

  // 8. Pierwszy plan — rzadki, wolny pył/popiół NAD bohaterem
  if (warstwy.przod) {
    const texPyl = teksturaMiekkaPlama(P, 8, '204,198,186', 0.88);
    const przodCont = new P.Container();
    for (let i = 0; i < 36; i++) {
      const sp = new P.Sprite(texPyl); sp.anchor.set(0.5);
      const r = 2.4 + l() * 3.8; sp.width = r; sp.height = r;
      przodCont.addChild(sp);
      stan.pyl.push({ sp, u: l(), v: l(), vx: -6 - l() * 10, vy: 4 + l() * 8, faza: l() * 6.28, aBaz: 0.25 + l() * 0.28 });
    }
    warstwy.przod.addChild(przodCont);
    stan.kontenery.push(przodCont);
  }

  // 9. Pyłki w świetle latarni miasta, grobowca i świec kaplicy
  const texPylek = teksturaMiekkaPlama(P, 6, '255,204,136', 1);
  const listaSwiatel = [...((dane && dane.swiatla) || []), ...KURHAN_PUNKTY.latarniePylki];
  for (const z of listaSwiatel) {
    for (let i = 0; i < 4; i++) {
      const sp = new P.Sprite(texPylek); sp.anchor.set(0.5); sp.width = sp.height = 2.4 + l() * 2;
      sp.blendMode = P.BLEND_MODES.ADD; sp.zIndex = z.y + 20;
      warstwy.aktorzy.addChild(sp);
      stan.pylki.push({ sp, x: z.x, y: z.y, r: z.r || 28, faza: l() * 6.28, w: 0.3 + l() * 0.5, wys: l() });
    }
  }

  // 10. K2 (Ati, 20 XII): Subtelne poświaty świetlne na gruncie (koksownik, latarnie, Kopiec, Kamień, Menhiry) — wyłączane pod F6
  stan.poswiaty = [];
  const poswCont = new P.Container();
  const texCieploK = teksturaMiekkaPlama(P, 64, '255,156,64', 0.42);
  const texFioletK = teksturaMiekkaPlama(P, 64, '152,86,232', 0.38);
  const dodajPosw = (tex, x, y, w, h, alfa, faza, typ) => {
    const sp = new P.Sprite(tex);
    sp.anchor.set(0.5); sp.position.set(x, y); sp.width = w; sp.height = h;
    sp.blendMode = P.BLEND_MODES.ADD; sp.alpha = alfa;
    poswCont.addChild(sp);
    stan.poswiaty.push({ sp, aBaz: alfa, faza, typ });
  };
  dodajPosw(texCieploK, KURHAN_PUNKTY.koksownik.x, KURHAN_PUNKTY.koksownik.y - 12, 260, 155, 0.28, 0.4, 'ogien');
  for (const z of KURHAN_PUNKTY.latarniePylki) {
    dodajPosw(texCieploK, z.x, z.y + 4, 150, 92, 0.16, l() * 6.28, 'ogien');
  }
  dodajPosw(texFioletK, 6360, 1085, 290, 145, 0.24, 1.1, 'klatwa');
  dodajPosw(texFioletK, 6350, 1520, 240, 125, 0.20, 2.5, 'klatwa');
  dodajPosw(texFioletK, 7220, 3090, 320, 165, 0.17, 4.0, 'klatwa');
  warstwy.ziemia.addChild(poswCont);
  stan.kontenery.push(poswCont);

  // Ponów harmonizację po 900 ms (łapie asynchronicznie wczytywane sp3 bruku miasta)
  setTimeout(() => harmonizujPaleteKurhanu(warstwy), 900);

  return stan;
}

export function klatkaKurhan25D(stan, gra, dt, aktywna) {
  if (!stan) return;

  const pokaz = !!aktywna;
  for (const c of stan.kontenery) c.visible = pokaz;
  for (const p of stan.iskryOboz) p.gr.visible = pokaz;
  for (const p of stan.iskryKoks) p.gr.visible = pokaz;
  for (const p of stan.iskryKlatwa) p.gr.visible = pokaz;
  for (const o of stan.opary) o.sp.visible = pokaz;
  for (const m of stan.mgly) m.sp.visible = pokaz;
  for (const p of stan.pylki || []) p.sp.visible = pokaz;
  if (!pokaz) return;

  stan.czas += dt;
  const t = stan.czas;
  const gracz = gra.bohater || gra.gracz || { x: -9999, y: -9999 };
  const hordaDuza = (gra.wrogowie && gra.wrogowie.length >= 14);

  for (const f of stan.fale) {
    f.faza = (f.faza + dt * 0.28) % 1;
    const rad = f.r * (0.75 + f.faza * 0.55);
    const alfa = (1 - f.faza) * 0.48;
    f.gr.clear();
    f.gr.lineStyle(1.2, 0xc2d2d4, alfa);
    f.gr.drawEllipse(0, 0, rad, rad * 0.45);
  }

  for (const n of stan.smugiNurtu) {
    n.faza = (n.faza + dt * n.predkosc) % 1;
    const przes = (n.faza - 0.5) * 44;
    n.gr.position.set(
      n.bx + Math.cos(n.kat) * przes,
      n.by + Math.sin(n.kat) * przes
    );
    n.gr.alpha = Math.sin(n.faza * Math.PI) * 0.52;
  }

  const oboz = (gra.oboz && gra.oboz.ognisko)
    ? gra.oboz.ognisko
    : KURHAN_PUNKTY.obozy[Math.max(0, Math.min(3, (gra.noc || 1) - 1))];

  for (const p of stan.iskryOboz) {
    p.gr.visible = !hordaDuza;
    if (hordaDuza) continue;
    p.wys += p.vy * dt;
    if (p.wys > p.maxWys) p.wys = 0;
    const postep = p.wys / p.maxWys;
    p.gr.position.set(oboz.x + p.ox + Math.sin(t * 2.4 + p.faza) * 9, oboz.y + p.oy - p.wys);
    p.gr.zIndex = oboz.y + p.oy + 2;
    p.gr.alpha = Math.sin(postep * Math.PI) * 0.86;
  }

  for (const p of stan.iskryKoks) {
    const blisko = Math.hypot(gracz.x - p.bx, gracz.y - p.by) < 1300;
    p.gr.visible = !hordaDuza && blisko;
    if (!p.gr.visible) continue;
    p.wys += p.vy * dt;
    if (p.wys > p.maxWys) p.wys = 0;
    const postep = p.wys / p.maxWys;
    p.gr.position.set(p.bx + p.ox + Math.sin(t * 2.8 + p.faza) * 6, p.by - p.wys);
    p.gr.zIndex = p.by + 48;
    p.gr.alpha = Math.sin(postep * Math.PI) * 0.82;
  }

  const mnoznikKlatwy = (gra.noc >= 4) ? 1 : 0.78;
  for (const p of stan.iskryKlatwa) {
    p.gr.visible = !hordaDuza;
    if (hordaDuza) continue;
    p.wys = (p.wys + p.vy * dt) % 95;
    const postep = p.wys / 95;
    p.gr.position.set(p.bx + p.ox + Math.sin(t * 1.5 + p.faza) * 6, p.by + p.oy - p.wys);
    p.gr.zIndex = p.by + p.oy;
    p.gr.alpha = Math.sin(postep * Math.PI) * mnoznikKlatwy;
  }

  for (const o of stan.opary) {
    const przes = Math.sin(t * 0.55 + o.faza);
    o.sp.position.set(o.bx + przes * 18, o.by + 10 + Math.abs(przes) * 10);
    o.sp.alpha = 0.44 + (1 - Math.abs(przes)) * 0.32;
  }

  const kam = gra.kamera || null;
  for (const m of stan.mgly) {
    const px = kam ? Math.max(-160, Math.min(160, (kam.kx - m.bx) * m.par)) : 0;
    const py = kam ? Math.max(-40, Math.min(40, (kam.ky - m.by) * m.par * 0.5)) : 0;
    const mx = m.bx + Math.sin(t * 0.18 + m.faza) * m.amp + px;
    m.sp.position.set(mx, m.by + py);
    const dx = mx - gracz.x, dy = m.by - gracz.y, d = Math.hypot(dx * 0.35, dy);
    m.sp.alpha = 0.50 * (d < 120 ? 0.32 + 0.68 * d / 120 : 1);
  }

  for (const pw of stan.poswiaty || []) {
    const puls = pw.typ === 'ogien'
      ? (0.86 + 0.14 * Math.sin(t * 6.2 + pw.faza) * Math.cos(t * 2.9 + pw.faza))
      : ((gra.noc >= 4 ? 1.25 : 0.92) * (0.78 + 0.22 * Math.sin(t * 2.1 + pw.faza)));
    pw.sp.alpha = Math.min(0.65, pw.aBaz * puls);
  }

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

  for (const p of stan.pylki || []) {
    p.wys = (p.wys + dt * 0.12 * p.w) % 1;
    const a = t * p.w + p.faza;
    p.sp.position.set(p.x + Math.cos(a) * p.r * 0.7, p.y - 10 - p.wys * 46 + Math.sin(a * 1.7) * 5);
    p.sp.alpha = Math.sin(p.wys * Math.PI) * 0.76;
  }
}
