// ============================================================================
// Noc Najemnika — Edytor Map NA ŻYWO (Live Overlay w PixiJS)
// Działa bezpośrednio na prawdziwych mapach gry: Kurhan, Bagno, Polana, Krypta.
// Klawisz F8 włącza / wyłącza tryb edycji na żywo.
// v528 (Claude, prośba Sala): czytelniejszy panel, 3 kroki, przyciski przesuwania i skali, strzałki, Ctrl+Z.
// ============================================================================
// Podpięcie (2 linijki w gra/glebia25d.js):
//   import { klatkaEdytorLive } from './edytor-live.js';
//   // wewnątrz klatkaGlebia25D(gra, zd):
//   klatkaEdytorLive(gra);
//
// Opcjonalna 1 linijka w gra/rysowanie.js (dla 100% precyzji pociętych budynków):
//   if (typeof window !== 'undefined') window.__edytorRef = { budowle, drzewa, ozdobyS, brukC, droga, ziemia, wodaG, ciemnosc };
// ============================================================================

import {
  MAPA, ROZDZIAL, SZER, WYS,
  BUDOWLE, DRZEWA, RZECZY, DETALE, ZAKATKI, OBOZY, OGNISKO,
  DROGA, KLADKI, WYSPY, LATARNIE, MIEJSCA, ROMB, BUD_WIEL,
} from './swiat.js';

let aktywny = false;
let zainicjowany = false;
let ui = null;
let overlayG = null;
let zaznaczony = null;
let obiekty = [];
let grupyTint = {};
let ostatniaGra = null;

// Stan kamery / edycji
let trybDzien = true;
let pokazKolizje = false;   // v528: kółka kolizji domyślnie schowane (Więcej opcji)
let pokazPunkty = false;
let pauzaWalki = true;
let wrocPoWyjsciu = true;
let bohaterStart = null;
let edKam = null;
let zamrozeniWrogowie = new Map();
let edZoom = 0.72;
let aktywnaZakladka = 'obiekt'; // 'obiekt' | 'paleta' | 'lista'
let filtrKat = 'wszystkie';

// Referencje sceny PixiJS
let P = null, scena = null, swiat = null, aktorzy = null, nad = null;
let ziemiaRef = null, brukRef = null, drogaRef = null, ciemnoscRef = null, wodaRef = null;

// Przeciąganie
let drag = null;
let spacja = false;

const KAT_KOLOR = {
  budowla: 0x6aa8d8,
  drzewo: 0x6db378,
  cmentarz: 0xc896e8,
  plot: 0xd8a860,
  rzecz: 0xf0c468,
  detal: 0x9aa4b2,
};

function hexStr(n) {
  return '0x' + ((n >>> 0) & 0xffffff).toString(16).padStart(6, '0');
}
function hexToRgb(n) {
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex(r, g, b) {
  const cl = v => Math.max(0, Math.min(255, Math.round(v)));
  return (cl(r) << 16) | (cl(g) << 8) | cl(b);
}
function ekranNaSwiat(clientX, clientY, targetEl) {
  const rect = targetEl && targetEl.getBoundingClientRect ? targetEl.getBoundingClientRect() : { left: 0, top: 0 };
  const px = clientX - rect.left;
  const py = clientY - rect.top;
  const ek = window.__ekran || { ox: swiat ? swiat.x : 0, oy: swiat ? swiat.y : 0, zz: swiat ? (swiat.scale.x || 1) : 1 };
  const zz = ek.zz || 1;
  return { x: (px - ek.ox) / zz, y: (py - ek.oy) / zz };
}

function znajdzScene() {
  P = window.PIXI;
  nad = window.__warstwaTestu;
  if (!P || !nad || !nad.parent) return false;
  scena = nad.parent;
  swiat = scena.children[0];
  if (!swiat || !swiat.children || swiat.children.length < 6) return false;
  aktorzy = swiat.children.find(c => c && c.sortableChildren === true);
  if (!aktorzy) return false;

  const ref = window.__edytorRef || {};
  ziemiaRef = ref.ziemia || swiat.children[0] || null;
  brukRef = ref.brukC || swiat.children[2] || null;
  drogaRef = ref.droga || swiat.children[3] || null;
  wodaRef = ref.wodaG || swiat.children[5] || null;
  ciemnoscRef = ref.ciemnosc || scena.children[1] || null;
  return true;
}

function odczytajTint(obj) {
  if (!obj) return 0xffffff;
  if (obj.texture) return obj.tint ?? 0xffffff;
  if (obj.children && obj.children.length) {
    const ch = obj.children.find(c => c && c.texture && Math.abs(c.width || 0) > 25);
    if (ch) return ch.tint ?? 0xffffff;
  }
  return 0xffffff;
}

function zbierzObiekty() {
  obiekty = [];
  const uzyte = new Set();
  const ref = window.__edytorRef || {};
  const ozdobyCont = swiat.children[6] || null;
  const podlogaCont = ozdobyCont && ozdobyCont.children ? ozdobyCont.children[ozdobyCont.children.length - 1] : null;

  // 1. BUDOWLE
  if (Array.isArray(ref.budowle) && ref.budowle.length) {
    ref.budowle.forEach(([pl, bd], idx) => {
      const sprs = (pl && pl.lista) ? pl.lista.filter(Boolean) : [];
      sprs.forEach(s => uzyte.add(s));
      dodajObiekt('budowla', `${bd.rys} #${idx + 1}`, bd, sprs, {
        x: bd.x, y: bd.y, szer: bd.szer, lustro: !!bd.lustro,
        tint: odczytajTint(sprs[0]),
      });
    });
  } else if (Array.isArray(BUDOWLE)) {
    BUDOWLE.forEach((bd, idx) => {
      if (bd.plaskie) {
        const sp = ozdobyCont && ozdobyCont.children
          ? ozdobyCont.children.find(c => c && c.texture && !uzyte.has(c) && Math.hypot(c.x - bd.x, c.y - bd.y) < 3)
          : null;
        if (sp) uzyte.add(sp);
        dodajObiekt('budowla', `${bd.rys} #${idx + 1}`, bd, sp ? [sp] : [], {
          x: bd.x, y: bd.y, szer: bd.szer, lustro: !!bd.lustro,
          tint: odczytajTint(sp),
        });
        return;
      }
      // Paski z plastry() mają anchor (0,0) i Y0 = bd.y - bd.szer * bd.h
      const y0Ocz = bd.y - bd.szer * (bd.h || 1);
      const xMin = bd.x - bd.szer * 0.55 - 30;
      const xMax = bd.x + bd.szer * 0.55 + 30;
      const sprs = [];
      for (const ch of aktorzy.children) {
        if (!ch || !ch.texture || uzyte.has(ch) || ch.oswietl) continue;
        if (ch.anchor && ch.anchor.x === 0 && ch.anchor.y === 0) {
          if (ch.x >= xMin && ch.x <= xMax && Math.abs(ch.y - y0Ocz) < 6) {
            sprs.push(ch);
            uzyte.add(ch);
          }
        }
      }
      if (podlogaCont && podlogaCont.children) {
        for (const ch of podlogaCont.children) {
          if (!ch || !ch.texture || uzyte.has(ch)) continue;
          if (ch.x >= xMin && ch.x <= xMax && ch.y >= y0Ocz - 10 && ch.y <= bd.y + 30) {
            sprs.push(ch);
            uzyte.add(ch);
          }
        }
      }
      dodajObiekt('budowla', `${bd.rys} #${idx + 1}`, bd, sprs, {
        x: bd.x, y: bd.y, szer: bd.szer, lustro: !!bd.lustro,
        tint: odczytajTint(sprs[0]),
      });
    });
  }

  // 2. RZECZY (stos drewna, beczki, pochodnie)
  if (Array.isArray(RZECZY)) {
    RZECZY.forEach((r, idx) => {
      if (!r || r._kowadloKolizja) return;
      const sprs = [];
      if (r.sp) { sprs.push(r.sp); uzyte.add(r.sp); }
      if (r.cien) sprs.push(r.cien);
      dodajObiekt('rzecz', `${r.rys || 'rzecz'} #${idx + 1}`, r, sprs, {
        x: r.x, y: r.y, szer: r.szer || 60, lustro: !!r.lustro,
        tint: odczytajTint(r.sp),
      });
    });
  }

  // Kowadło, pień, kociołek z obozu
  if (ROZDZIAL && ROZDZIAL.rysunek && ROZDZIAL.rysunek.oboz) {
    const obz = ROZDZIAL.rysunek.oboz;
    const punktyObozu = [];
    if (obz.kowadlo) punktyObozu.push(['kowadlo (obóz)', OGNISKO.x + obz.kowadlo.dx, OGNISKO.y + obz.kowadlo.dy, obz.kowadlo.szer || 84]);
    if (obz.pien) punktyObozu.push(['pien (obóz)', OGNISKO.x + obz.pien.dx, OGNISKO.y + obz.pien.dy, 78]);
    punktyObozu.push(['kociolek (obóz)', OGNISKO.x + 118, OGNISKO.y - 58, 74]);
    for (const [nm, ox, oy, defSz] of punktyObozu) {
      const cont = aktorzy.children.find(c => c && !uzyte.has(c) && c.children && c.children.length >= 2 && Math.hypot(c.x - ox, c.y - oy) < 28);
      if (!cont) continue;
      uzyte.add(cont);
      const sp = cont.children.find(ch => ch && ch.texture && Math.abs(ch.width || 0) > 25);
      const sz = sp ? Math.round(Math.abs(sp.width)) : defSz;
      dodajObiekt('rzecz', nm, { rys: nm, x: cont.x, y: cont.y, szer: sz }, [cont], {
        x: cont.x, y: cont.y, szer: sz, lustro: false, tint: odczytajTint(cont),
      });
    }
  }

  // 3. CMENTARZ (groby + przęsła płotu)
  const cm = (ZAKATKI || []).find(z => z.id === 'cmentarz');
  if (cm) {
    (cm.kamienie || []).forEach((k, idx) => {
      const gx = cm.x + k.dx, gy = cm.y + k.dy;
      const sp = aktorzy.children.find(c => c && !uzyte.has(c) && !c.oswietl && Math.hypot(c.x - gx, c.y - gy) < 3);
      if (sp) uzyte.add(sp);
      dodajObiekt('cmentarz', `grób (${k.typ || 'stary'}) #${idx + 1}`, { _cm: cm, _kam: k, x: gx, y: gy, szer: Math.round(96 * (k.sk || 1)), lustro: (k.fl || 1) < 0 }, sp ? [sp] : [], {
        x: gx, y: gy, szer: Math.round(96 * (k.sk || 1)), lustro: (k.fl || 1) < 0,
        tint: odczytajTint(sp),
      });
    });
    (cm.plot || []).forEach((pl, idx) => {
      const px = cm.x + pl[0], py = cm.y + pl[1];
      const sp = aktorzy.children.find(c => c && !uzyte.has(c) && !c.oswietl && Math.hypot(c.x - px, c.y - py) < 3);
      if (sp) uzyte.add(sp);
      dodajObiekt('plot', `płot cmentarza #${idx + 1}`, { _cm: cm, _plot: pl, x: px, y: py, szer: 118, lustro: (pl[2] || 1) < 0 }, sp ? [sp] : [], {
        x: px, y: py, szer: 118, lustro: (pl[2] || 1) < 0,
        tint: odczytajTint(sp),
      });
    });
  }

  // 4. DRZEWA
  if (Array.isArray(ref.drzewa) && ref.drzewa.length === DRZEWA.length) {
    DRZEWA.forEach((d, idx) => {
      const sp = ref.drzewa[idx];
      if (sp) uzyte.add(sp);
      dodajObiekt('drzewo', `${d.rys || 'drzewo'} #${idx + 1}`, d, sp ? [sp] : [], {
        x: d.x, y: d.y, szer: Math.round(d.h || 220), lustro: !!d.lustro,
        tint: odczytajTint(sp),
      });
    });
  } else if (Array.isArray(DRZEWA)) {
    DRZEWA.forEach((d, idx) => {
      const sp = aktorzy.children.find(c => c && c.texture && !uzyte.has(c) && !c.oswietl && Math.hypot(c.x - d.x, c.y - d.y) < 2 && Math.abs((c.zIndex || 0) - d.y) < 2);
      if (sp) uzyte.add(sp);
      dodajObiekt('drzewo', `${d.rys || 'drzewo'} #${idx + 1}`, d, sp ? [sp] : [], {
        x: d.x, y: d.y, szer: Math.round(d.h || 220), lustro: !!d.lustro,
        tint: odczytajTint(sp),
      });
    });
  }

  // 5. DETALE
  if (Array.isArray(DETALE)) {
    DETALE.forEach((d, idx) => {
      const kont = d.stoi ? aktorzy : ozdobyCont;
      const sp = kont && kont.children ? kont.children.find(c => c && c.texture && !uzyte.has(c) && Math.hypot(c.x - d.x, c.y - d.y) < 2) : null;
      if (sp) uzyte.add(sp);
      dodajObiekt('detal', `${d.rys} #${idx + 1}`, d, sp ? [sp] : [], {
        x: d.x, y: d.y, szer: Math.round(d.szer || 80), lustro: !!d.lustro,
        tint: odczytajTint(sp),
      });
    });
  }

  // Wyjściowe tinty grup
  grupyTint = {
    ziemia: ziemiaRef ? (ziemiaRef.tint ?? 0xffffff) : 0xffffff,
    droga: (drogaRef && drogaRef.children && drogaRef.children[0]) ? (drogaRef.children[0].tint ?? 0xffffff) : (drogaRef ? (drogaRef.tint ?? 0xffffff) : 0xffffff),
    bruk: (brukRef && brukRef.children && brukRef.children[0]) ? (brukRef.children[0].tint ?? 0xffffff) : 0xffffff,
    mury: 0x8e9198,
    domy: 0xbcbcc6,
    drzewaKd: 0xa4a6b0,
    drzewaBagno: 0x9a9ea6,
  };
}

function dodajObiekt(kat, label, dane, sprites, orig) {
  const baseScales = sprites.map(s => ({ sx: s.scale ? s.scale.x : 1, sy: s.scale ? s.scale.y : 1 }));
  obiekty.push({
    id: obiekty.length + 1,
    kat, label, dane, sprites,
    baseScales,
    orig: { ...orig },
    cur: { ...orig },
    zmienione: false,
    dodane: false,
    usuniete: false,
  });
}

function przesunObiekt(ob, nx, ny) {
  const dx = Math.round(nx) - ob.cur.x;
  const dy = Math.round(ny) - ob.cur.y;
  if (!dx && !dy) return;
  ob.cur.x += dx;
  ob.cur.y += dy;
  ob.zmienione = true;

  for (const sp of ob.sprites) {
    sp.x += dx;
    sp.y += dy;
    if (typeof sp.zIndex === 'number' && sp.parent === aktorzy) sp.zIndex += dy;
  }

  if (ob.kat === 'cmentarz' && ob.dane._kam) {
    ob.dane._kam.dx = ob.cur.x - ob.dane._cm.x;
    ob.dane._kam.dy = ob.cur.y - ob.dane._cm.y;
  } else if (ob.kat === 'plot' && ob.dane._plot) {
    ob.dane._plot[0] = ob.cur.x - ob.dane._cm.x;
    ob.dane._plot[1] = ob.cur.y - ob.dane._cm.y;
  } else if (ob.dane) {
    ob.dane.x = ob.cur.x;
    ob.dane.y = ob.cur.y;
  }
}

function skalujObiekt(ob, nowaSzer) {
  const s0 = ob.orig.szer || 100;
  const ratio = Math.max(0.25, Math.min(3.0, nowaSzer / s0));
  ob.cur.szer = Math.round(nowaSzer);
  ob.zmienione = true;

  if (ob.sprites.length === 1) {
    const sp = ob.sprites[0], bs = ob.baseScales[0];
    const fl = ob.cur.lustro !== ob.orig.lustro ? -1 : 1;
    sp.scale.set(bs.sx * ratio * fl, bs.sy * ratio);
  } else if (ob.sprites.length > 1) {
    const prevRatio = ob._lastRatio || 1;
    const step = ratio / prevRatio;
    for (const sp of ob.sprites) {
      sp.x = ob.cur.x + (sp.x - ob.cur.x) * step;
      sp.y = ob.cur.y + (sp.y - ob.cur.y) * step;
      sp.scale.x *= step;
      sp.scale.y *= step;
    }
    ob._lastRatio = ratio;
  }
  if (ob.kat === 'drzewo') ob.dane.h = ob.cur.szer;
  else if (ob.dane) ob.dane.szer = ob.cur.szer;
}

function odbijObiekt(ob) {
  ob.cur.lustro = !ob.cur.lustro;
  ob.zmienione = true;
  if (ob.sprites.length === 1) {
    ob.sprites[0].scale.x *= -1;
  } else {
    for (const sp of ob.sprites) {
      const dx = sp.x - ob.cur.x;
      sp.x = ob.cur.x - dx;
      sp.scale.x *= -1;
    }
  }
  if (ob.kat === 'cmentarz' && ob.dane._kam) ob.dane._kam.fl = ob.cur.lustro ? -1 : 1;
  else if (ob.kat === 'plot' && ob.dane._plot) ob.dane._plot[2] = ob.cur.lustro ? -1 : 1;
  else if (ob.dane) ob.dane.lustro = ob.cur.lustro;
}

function ustawTintObiektu(ob, hex) {
  ob.cur.tint = hex;
  ob.zmienione = true;
  for (const sp of ob.sprites) {
    if (sp.children && sp.children.length) {
      for (const ch of sp.children) if (ch.texture && Math.abs(ch.width || 0) > 25) ch.tint = hex;
    } else if (sp.texture) {
      sp.tint = hex;
    }
  }
}

function usunLubPrzywrocObiekt(ob) {
  ob.usuniete = !ob.usuniete;
  ob.zmienione = true;
  for (const sp of ob.sprites) sp.visible = !ob.usuniete;
}

function klonujDisplayObj(obj, offX, offY) {
  if (!obj || !obj.parent) return null;
  if (obj.texture) {
    const cp = new P.Sprite(obj.texture);
    if (obj.anchor) cp.anchor.copyFrom(obj.anchor);
    cp.scale.copyFrom(obj.scale);
    cp.position.set(obj.x + offX, obj.y + offY);
    cp.tint = obj.tint;
    cp.alpha = obj.alpha;
    cp.rotation = obj.rotation;
    if (typeof obj.zIndex === 'number') cp.zIndex = obj.zIndex + offY;
    obj.parent.addChild(cp);
    return cp;
  }
  if (obj.children && obj.children.length) {
    const cont = new P.Container();
    cont.position.set(obj.x + offX, obj.y + offY);
    cont.scale.copyFrom(obj.scale);
    if (typeof obj.zIndex === 'number') cont.zIndex = obj.zIndex + offY;
    for (const ch of obj.children) {
      if (!ch || !ch.texture) continue;
      const cs = new P.Sprite(ch.texture);
      if (ch.anchor) cs.anchor.copyFrom(ch.anchor);
      cs.scale.copyFrom(ch.scale);
      cs.position.copyFrom(ch.position);
      cs.tint = ch.tint;
      cs.alpha = ch.alpha;
      cs.rotation = ch.rotation;
      cont.addChild(cs);
    }
    obj.parent.addChild(cont);
    return cont;
  }
  return null;
}

function klonujObiekt(ob) {
  if (!ob || !ob.sprites.length) return null;
  const noweSpr = [];
  const offX = 48, offY = 24;
  for (const sp of ob.sprites) {
    const cp = klonujDisplayObj(sp, offX, offY);
    if (cp) noweSpr.push(cp);
  }
  if (!noweSpr.length) return null;
  const nowyDane = { rys: ob.dane.rys || ob.label, x: ob.cur.x + offX, y: ob.cur.y + offY, szer: ob.cur.szer, lustro: ob.cur.lustro };
  dodajObiekt(ob.kat, ob.label.replace(/#\d+/, '').trim() + ' [KLON]', nowyDane, noweSpr, { ...ob.cur, x: ob.cur.x + offX, y: ob.cur.y + offY });
  const klon = obiekty[obiekty.length - 1];
  klon.dodane = true;
  klon.zmienione = true;
  zaznaczony = klon;
  odswiezPanel();
  komunikat('Sklonowano: ' + ob.label);
  return klon;
}

function zastosujTintGrupy(grupa, hex) {
  grupyTint[grupa] = hex;
  if (grupa === 'ziemia' && ziemiaRef) {
    ziemiaRef.tint = hex;
  } else if (grupa === 'droga' && drogaRef) {
    if (drogaRef.children && drogaRef.children.length) {
      for (const ch of drogaRef.children) if (ch.texture) ch.tint = hex;
    } else drogaRef.tint = hex;
  } else if (grupa === 'bruk' && brukRef) {
    for (const ch of brukRef.children || []) if (ch.texture) ch.tint = hex;
  } else if (grupa === 'mury') {
    for (const ob of obiekty) {
      if (ob.kat === 'budowla' && (ob.dane.mur || ob.dane.rys === 'brama-miasta' || ob.dane.rys === 'wieza-ruina')) ustawTintObiektu(ob, hex);
    }
  } else if (grupa === 'domy') {
    for (const ob of obiekty) {
      if (ob.kat === 'budowla' && (/^dom-|^ruiny-|^grobowiec|^kopalnia/.test(ob.dane.rys || ''))) ustawTintObiektu(ob, hex);
    }
  } else if (grupa === 'drzewaKd') {
    for (const ob of obiekty) {
      if (ob.kat === 'drzewo' && /^kd_|^martwe|^zlamane|^pien|^kloda/.test(ob.dane.rys || '')) ustawTintObiektu(ob, hex);
    }
  } else if (grupa === 'drzewaBagno') {
    for (const ob of obiekty) {
      if (ob.kat === 'drzewo' && !/^kd_|^martwe|^zlamane|^pien|^kloda/.test(ob.dane.rys || '')) ustawTintObiektu(ob, hex);
    }
  }
}

function trafienieObiektu(wx, wy) {
  const kand = [];
  for (const ob of obiekty) {
    if (ob.usuniete) continue;
    if (filtrKat !== 'wszystkie' && ob.kat !== filtrKat) continue;
    const w = Math.max(44, ob.cur.szer || 80);
    const h = ob.kat === 'drzewo' ? Math.max(120, ob.cur.szer) : Math.max(56, w * (ob.dane.h || 0.75));
    if (wx >= ob.cur.x - w * 0.52 && wx <= ob.cur.x + w * 0.52 && wy >= ob.cur.y - h && wy <= ob.cur.y + 18) {
      kand.push({ ob, dist: Math.hypot(wx - ob.cur.x, wy - (ob.cur.y - h * 0.35)), y: ob.cur.y });
    }
  }
  if (!kand.length) return null;
  kand.sort((a, b) => (a.dist - b.dist) * 0.6 + (b.y - a.y) * 0.4);
  return kand[0].ob;
}

function rysujNakladke() {
  if (!overlayG) return;
  overlayG.clear();
  if (!aktywny) return;

  if (pokazKolizje) {
    if (ROMB) {
      overlayG.lineStyle(3, 0x6aa8d8, 0.7);
      overlayG.moveTo(ROMB.W.x, ROMB.W.y);
      overlayG.lineTo(ROMB.N.x, ROMB.N.y);
      overlayG.lineTo(ROMB.E.x, ROMB.E.y);
      overlayG.lineTo(ROMB.S.x, ROMB.S.y);
      overlayG.lineTo(ROMB.W.x, ROMB.W.y);
      overlayG.lineStyle(0);
    }
    if (Array.isArray(BUD_WIEL)) {
      overlayG.lineStyle(2, 0xe85a5a, 0.75);
      for (const q of BUD_WIEL) {
        if (!q.w || q.w.length < 3) continue;
        overlayG.beginFill(0xe85a5a, 0.14);
        overlayG.drawPolygon(q.w.flatMap(pt => [pt.x, pt.y]));
        overlayG.endFill();
      }
      overlayG.lineStyle(0);
    }
    for (const d of DRZEWA || []) {
      if (!d.promien) continue;
      overlayG.lineStyle(1.5, 0x6db378, 0.65);
      overlayG.drawCircle(d.x, d.y, d.promien);
    }
    if (DROGA && DROGA.length > 1) {
      overlayG.lineStyle(2, 0xf0c468, 0.45);
      overlayG.moveTo(DROGA[0].x, DROGA[0].y);
      for (let i = 1; i < DROGA.length; i += 3) overlayG.lineTo(DROGA[i].x, DROGA[i].y);
      overlayG.lineStyle(0);
    }
  }

  for (const ob of obiekty) {
    if (ob.usuniete) continue;
    if (filtrKat !== 'wszystkie' && ob.kat !== filtrKat) continue;
    const kol = KAT_KOLOR[ob.kat] || 0xffffff;
    const isSel = ob === zaznaczony;
    if (isSel) {
      const w = Math.max(44, ob.cur.szer || 80);
      const h = ob.kat === 'drzewo' ? Math.max(120, ob.cur.szer) : Math.max(56, w * (ob.dane.h || 0.75));
      overlayG.lineStyle(2.5, 0xffe484, 1);
      overlayG.beginFill(0xffe484, 0.08);
      overlayG.drawRect(ob.cur.x - w / 2, ob.cur.y - h, w, h);
      overlayG.endFill();
      overlayG.beginFill(0xffe484, 1);
      overlayG.drawCircle(ob.cur.x, ob.cur.y, 7);
      overlayG.endFill();
    } else if (ob.zmienione || pokazPunkty) {
      overlayG.lineStyle(0);
      overlayG.beginFill(ob.zmienione ? 0xff9a3c : kol, 0.85);
      overlayG.drawCircle(ob.cur.x, ob.cur.y, ob.zmienione ? 5 : 3.5);
      overlayG.endFill();
    }
  }
}

function generujRaport() {
  const zmienione = obiekty.filter(o => o.zmienione);
  const linie = [
    `=== RAPORT ZMIAN Z EDYTORA LIVE (${MAPA.toUpperCase()}) ===`,
    `Data: ${new Date().toLocaleString('pl-PL')}`,
    '',
    '1. TINTY / PALETA:',
    `  ziemiaTint: ${hexStr(grupyTint.ziemia)}`,
    `  drogaTint: ${hexStr(grupyTint.droga)}`,
    `  brukTint: ${hexStr(grupyTint.bruk)}`,
    `  muryTint: ${hexStr(grupyTint.mury)}`,
    `  domyTint: ${hexStr(grupyTint.domy)}`,
    `  drzewaKdTint: ${hexStr(grupyTint.drzewaKd)}`,
    `  drzewaBagnoTint: ${hexStr(grupyTint.drzewaBagno)}`,
    '',
    `2. ZMIENIONE OBIEKTY (${zmienione.length}):`,
  ];

  const jsonOut = {
    mapa: MAPA,
    tinty: Object.fromEntries(Object.entries(grupyTint).map(([k, v]) => [k, hexStr(v)])),
    obiekty: [],
  };

  for (const ob of zmienione) {
    const akcja = ob.usuniete ? 'USUN' : ob.dodane ? 'DODAJ' : 'ZMIEN';
    const wpis = {
      akcja, kat: ob.kat, label: ob.label, rys: ob.dane.rys || '',
      x: Math.round(ob.cur.x), y: Math.round(ob.cur.y),
      szer: Math.round(ob.cur.szer),
      lustro: ob.cur.lustro,
      tint: hexStr(ob.cur.tint),
      przed: { x: Math.round(ob.orig.x), y: Math.round(ob.orig.y), szer: Math.round(ob.orig.szer), tint: hexStr(ob.orig.tint) },
    };
    jsonOut.obiekty.push(wpis);
    linie.push(`  [${akcja}] (${ob.kat}) ${ob.label}: x=${wpis.x}, y=${wpis.y}, szer=${wpis.szer}, lustro=${wpis.lustro}, tint=${wpis.tint}  (było: x=${wpis.przed.x}, y=${wpis.przed.y}, szer=${wpis.przed.szer})`);
  }

  return { tekst: linie.join('\n'), json: JSON.stringify(jsonOut, null, 2) };
}

// v528 (Sal, 19 XII: „bardziej czytelny i prostszy w obsłudze”): większe litery, 3 kroki na górze, duże przyciski
// do przesuwania i skali, cofanie (Ctrl+Z), kolory i rzadkie opcje schowane pod „Więcej”.
const KAT_NAZWA = { budowla: 'Budynek / mur', drzewo: 'Drzewo', cmentarz: 'Grób', plot: 'Płot cmentarza', rzecz: 'Rzecz z obozu', detal: 'Detal na ziemi' };
let krok = 10;
const historia = [];

function zapamietaj(ob) {
  if (!ob) return;
  historia.push({ ob, x: ob.cur.x, y: ob.cur.y, szer: ob.cur.szer, lustro: ob.cur.lustro, tint: ob.cur.tint, usuniete: ob.usuniete, zmienione: ob.zmienione });
  if (historia.length > 200) historia.shift();
}
function cofnij() {
  const h = historia.pop();
  if (!h) { komunikat('Nie ma nic do cofnięcia'); return; }
  const ob = h.ob;
  if (h.klon) {   // cofnięcie kopii: kopia znika z mapy i z listy
    for (const sp of ob.sprites) if (sp.parent) sp.parent.removeChild(sp);
    obiekty = obiekty.filter(o => o !== ob);
    if (zaznaczony === ob) zaznaczony = null;
  } else {
    przesunObiekt(ob, h.x, h.y);
    if (ob.cur.szer !== h.szer) skalujObiekt(ob, h.szer);
    if (ob.cur.lustro !== h.lustro) odbijObiekt(ob);
    if (ob.cur.tint !== h.tint) ustawTintObiektu(ob, h.tint);
    if (ob.usuniete !== h.usuniete) usunLubPrzywrocObiekt(ob);
    ob.zmienione = h.zmienione;
    zaznaczony = ob;
  }
  odswiezPanel();
  komunikat('Cofnięto');
}
function przesunOKrok(ob, dx, dy) { zapamietaj(ob); przesunObiekt(ob, ob.cur.x + dx, ob.cur.y + dy); odswiezPanel(); }
function skalujOKrok(ob, q) { zapamietaj(ob); skalujObiekt(ob, Math.max(24, Math.round(ob.cur.szer * q))); odswiezPanel(); }

function zbudujUI() {
  if (ui) return;
  const style = document.createElement('style');
  style.textContent = `
    #edLivePanel {
      position: fixed; right: 12px; top: 12px; bottom: 12px; width: 380px;
      background: rgba(14, 15, 19, 0.96); color: #f1ece2;
      border: 1px solid rgba(220, 170, 90, 0.7); border-radius: 8px;
      z-index: 99999; display: none; flex-direction: column;
      font: 15px/1.45 system-ui, Segoe UI, sans-serif;
      box-shadow: 0 12px 36px rgba(0,0,0,0.75);
    }
    #edLivePanel * { box-sizing: border-box; }
    #edLiveHead {
      padding: 10px 12px; background: #1c1f26; border-bottom: 1px solid #343a48;
      display: flex; align-items: center; justify-content: space-between;
      font-weight: 700; font-size: 16px; color: #f0c46c; border-radius: 8px 8px 0 0;
    }
    #edLiveTabs { display: flex; border-bottom: 1px solid #343a48; background: #13151a; }
    .edTab { flex: 1; padding: 10px 4px; text-align: center; cursor: pointer; color: #b4aea4; font-weight: 600; font-size: 14px; border-bottom: 3px solid transparent; }
    .edTab:hover { color: #f1ece2; }
    .edTab.act { color: #f0c46c; border-bottom-color: #f0c46c; background: #1a1d24; }
    #edLiveBody { flex: 1; overflow-y: auto; padding: 12px; }
    #edLiveFoot { padding: 10px 12px; border-top: 1px solid #343a48; display: flex; flex-direction: column; gap: 6px; background: #13151a; border-radius: 0 0 8px 8px; }
    .edBtn {
      background: #262b37; color: #f1ece2; border: 1px solid #454c5e; border-radius: 6px;
      padding: 8px 10px; cursor: pointer; font-size: 14px; font-family: inherit;
    }
    .edBtn:hover { background: #313748; border-color: #6a7390; }
    .edBtn.pri { background: #5a4220; border-color: #e0a850; color: #ffeacb; font-weight: 700; font-size: 15px; padding: 11px 10px; }
    .edBtn.red { border-color: #8a3a3a; color: #ffb4b4; }
    .edBtn.act { background: rgba(220,170,90,0.25); border-color: #e0a850; color: #ffeacb; }
    .edBtn.duzy { font-size: 20px; padding: 6px 0; }
    .edRow2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
    .edRow3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; margin-bottom: 8px; }
    .edPad { display: grid; grid-template-columns: repeat(3, 54px); grid-template-rows: repeat(3, 44px); gap: 5px; justify-content: center; margin: 6px 0 10px; }
    .edField { margin-bottom: 9px; }
    .edField label { display: flex; justify-content: space-between; font-size: 13px; color: #c9c3b8; margin-bottom: 3px; }
    .edField input[type=number], .edField select {
      width: 100%; background: #0d0f13; color: #f4eee4; border: 1px solid #3c4252; border-radius: 5px; padding: 6px 8px; font-size: 14px; font-family: inherit;
    }
    .edField input[type=range] { width: 100%; accent-color: #e0a850; }
    .edSec { font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: #c9c3b8; margin: 12px 0 6px; font-weight: 700; }
    .edNazwa { font-size: 17px; font-weight: 700; color: #f0c46c; margin-bottom: 2px; }
    .edPod { font-size: 13px; color: #b4aea4; margin-bottom: 10px; }
    .edHint { font-size: 14px; color: #ddd7cc; background: #15171d; border: 1px solid #2f3440; padding: 10px 12px; border-radius: 6px; }
    .edKroki { margin: 0; padding-left: 22px; }
    .edKroki li { margin-bottom: 6px; }
    #edLivePanel details { margin-top: 10px; border: 1px solid #2f3440; border-radius: 6px; padding: 6px 10px; background: #121419; }
    #edLivePanel summary { cursor: pointer; color: #c9c3b8; font-size: 14px; font-weight: 600; }
    #edLiveBar {
      position: fixed; left: 12px; bottom: 12px; z-index: 99999; display: none;
      background: rgba(14,15,19,0.94); border: 1px solid rgba(220,170,90,0.6); border-radius: 6px;
      padding: 8px 12px; color: #f1ece2; font: 14px system-ui, sans-serif; gap: 12px; align-items: center;
    }
    .edListRow {
      padding: 8px 8px; border-radius: 5px; cursor: pointer; font-size: 14px;
      display: flex; justify-content: space-between; border: 1px solid transparent;
    }
    .edListRow:hover { background: #222631; }
    .edListRow.act { background: rgba(220,170,90,0.2); border-color: #e0a850; }
    #edMsg { font-size: 14px; color: #f0c46c; min-height: 18px; text-align: center; }
  `;
  document.head.appendChild(style);

  ui = document.createElement('div');
  ui.id = 'edLivePanel';
  ui.innerHTML = `
    <div id="edLiveHead">
      <span>EDYTOR MAPY: ${MAPA.toUpperCase()}</span>
      <button class="edBtn" id="edClose" title="Zamknij edytor (F8)">Zamknij (F8)</button>
    </div>
    <div style="padding:9px 12px;border-bottom:1px solid #343a48;display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px">
      <button class="edBtn act" id="edDzien" title="Rozjaśnia mapę, żeby wszystko było widać">☀ Jasno</button>
      <button class="edBtn" id="edZoomOut" title="Oddal (kółko myszy)">− Oddal</button>
      <button class="edBtn" id="edZoomIn" title="Przybliż (kółko myszy)">+ Bliżej</button>
      <button class="edBtn" id="edUndo" title="Cofnij ostatni ruch (Ctrl+Z)">↶ Cofnij</button>
    </div>
    <div id="edLiveTabs">
      <div class="edTab act" data-t="obiekt">Obiekt</div>
      <div class="edTab" data-t="paleta">Kolory mapy</div>
      <div class="edTab" data-t="lista">Moje zmiany</div>
    </div>
    <div id="edLiveBody"></div>
    <div id="edLiveFoot">
      <button class="edBtn pri" id="edCopy">📋 Skopiuj raport dla brata</button>
      <div style="font-size:13px;color:#b4aea4;text-align:center">Potem wklej go (Ctrl+V) w czacie.</div>
      <button class="edBtn" id="edSave">💾 Zapisz raport do pliku</button>
      <div id="edMsg"></div>
    </div>
  `;
  document.body.appendChild(ui);

  const bar = document.createElement('div');
  bar.id = 'edLiveBar';
  bar.innerHTML = `<span><b>Klik</b> wybierz · <b>przeciągnij</b> przesuń · <b>prawy przycisk</b> przesuń widok · <b>kółko</b> oddal · <b>strzałki</b> przesuń wybrany · <b>Ctrl+Z</b> cofnij</span> <b id="edCoords" style="color:#f0c46c">0, 0</b>`;
  document.body.appendChild(bar);
  ui._bar = bar;

  ['mousedown', 'mouseup', 'wheel', 'click', 'keydown'].forEach(ev => {
    ui.addEventListener(ev, e => e.stopPropagation());
  });

  ui.querySelector('#edClose').onclick = () => przelaczEdytor(false);
  ui.querySelector('#edDzien').onclick = e => {
    trybDzien = !trybDzien;
    e.currentTarget.classList.toggle('act', trybDzien);
    if (ciemnoscRef) ciemnoscRef.visible = !trybDzien;
  };
  ui.querySelector('#edZoomOut').onclick = () => ustawZoom(edZoom * 0.8);
  ui.querySelector('#edZoomIn').onclick = () => ustawZoom(edZoom * 1.25);
  ui.querySelector('#edUndo').onclick = () => cofnij();

  ui.querySelectorAll('.edTab').forEach(el => {
    el.onclick = () => { aktywnaZakladka = el.dataset.t; odswiezPanel(); };
  });

  ui.querySelector('#edCopy').onclick = () => {
    const r = generujRaport();
    navigator.clipboard?.writeText(r.tekst).then(() => komunikat('Skopiowano raport do schowka!')).catch(() => {
      prompt('Skopiuj raport:', r.tekst);
    });
  };
  ui.querySelector('#edSave').onclick = () => {
    const r = generujRaport();
    const blob = new Blob([r.json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `zmiany_${MAPA}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    komunikat(`Zapisano zmiany_${MAPA}.json`);
  };
}

function komunikat(txt) {
  const el = ui && ui.querySelector('#edMsg');
  if (!el) return;
  el.textContent = txt;
  clearTimeout(komunikat._t);
  komunikat._t = setTimeout(() => { if (el) el.textContent = ''; }, 3000);
}

function ustawZoom(z) {
  edZoom = Math.max(0.22, Math.min(2.2, z));
  window.__oddal = edZoom;
  window.dispatchEvent(new Event('resize'));
  komunikat(`Zoom: ${Math.round(edZoom * 100)}%`);
}

function renderRgbSliders(container, label, hexVal, onChange) {
  const rgb = hexToRgb(hexVal);
  const wrap = document.createElement('div');
  wrap.className = 'edField';
  wrap.innerHTML = `
    <label><span>${label}</span><code style="color:#e5b864">${hexStr(hexVal)}</code></label>
    <div style="display:grid;grid-template-columns:22px 1fr;gap:4px;align-items:center;font-size:13px">
      <span style="color:#e08080">R</span><input type="range" min="40" max="255" value="${rgb.r}" data-c="r">
      <span style="color:#80d090">G</span><input type="range" min="40" max="255" value="${rgb.g}" data-c="g">
      <span style="color:#80a8e8">B</span><input type="range" min="40" max="255" value="${rgb.b}" data-c="b">
    </div>
  `;
  const codeEl = wrap.querySelector('code');
  const inputs = wrap.querySelectorAll('input');
  const upd = () => {
    const h = rgbToHex(+inputs[0].value, +inputs[1].value, +inputs[2].value);
    codeEl.textContent = hexStr(h);
    onChange(h);
  };
  inputs.forEach(inp => inp.oninput = upd);
  container.appendChild(wrap);
}

function odswiezPanel() {
  if (!ui) return;
  const zm = obiekty.filter(o => o.zmienione).length;
  ui.querySelectorAll('.edTab').forEach(el => {
    el.classList.toggle('act', el.dataset.t === aktywnaZakladka);
    if (el.dataset.t === 'lista') el.textContent = zm ? `Moje zmiany (${zm})` : 'Moje zmiany';
  });
  const body = ui.querySelector('#edLiveBody');
  body.innerHTML = '';

  if (aktywnaZakladka === 'obiekt') {
    if (!zaznaczony) {
      const h = document.createElement('div');
      h.className = 'edHint';
      h.innerHTML = `<ol class="edKroki">
          <li><b>Kliknij</b> budynek, mur, drzewo, grób albo rzecz na mapie.</li>
          <li><b>Przeciągnij</b> go myszką albo użyj strzałek i przycisków tutaj.</li>
          <li>Na koniec kliknij na dole <b>„Skopiuj raport dla brata”</b> i wklej go w czacie.</li>
        </ol>
        <div style="margin-top:8px;color:#b4aea4;font-size:13px">Widok przesuwasz prawym przyciskiem myszy, oddalasz kółkiem.</div>`;
      body.appendChild(h);
    } else {
      const ob = zaznaczony;
      const head = document.createElement('div');
      head.innerHTML = `
        <div class="edNazwa">${KAT_NAZWA[ob.kat] || ob.kat}${ob.usuniete ? ' (usunięty)' : ''}</div>
        <div class="edPod">${ob.label} · miejsce ${Math.round(ob.cur.x)}, ${Math.round(ob.cur.y)} · szerokość ${Math.round(ob.cur.szer)}</div>
        <div class="edSec">Przesuń</div>
        <div class="edPad">
          <span></span><button class="edBtn duzy" data-m="0,-1" title="W górę (strzałka)">↑</button><span></span>
          <button class="edBtn duzy" data-m="-1,0" title="W lewo (strzałka)">←</button>
          <span style="display:flex;align-items:center;justify-content:center;font-size:12px;color:#b4aea4">o ${krok}</span>
          <button class="edBtn duzy" data-m="1,0" title="W prawo (strzałka)">→</button>
          <span></span><button class="edBtn duzy" data-m="0,1" title="W dół (strzałka)">↓</button><span></span>
        </div>
        <div class="edRow3">
          <button class="edBtn ${krok === 2 ? 'act' : ''}" data-k="2">Lekko (2)</button>
          <button class="edBtn ${krok === 10 ? 'act' : ''}" data-k="10">Średnio (10)</button>
          <button class="edBtn ${krok === 50 ? 'act' : ''}" data-k="50">Mocno (50)</button>
        </div>
        <div class="edSec">Wielkość</div>
        <div class="edRow2">
          <button class="edBtn" id="edMniej" title="Mniejszy o 5% (klawisz −)">− Mniejszy</button>
          <button class="edBtn" id="edWiecej" title="Większy o 5% (klawisz +)">+ Większy</button>
        </div>
        <div class="edSec">Inne</div>
        <div class="edRow2">
          <button class="edBtn" id="edFlip" title="Odbij lustrzanie (F)">⇄ Odbij</button>
          <button class="edBtn" id="edClone" title="Zrób kopię obok (Ctrl+D)">⧉ Zrób kopię</button>
        </div>
        <div class="edRow2">
          <button class="edBtn red" id="edDel" title="Ukryj obiekt (Delete)">${ob.usuniete ? '↩ Przywróć' : '🗑 Usuń'}</button>
          <button class="edBtn" id="edReset" title="Wraca do stanu z gry">↺ Jak było</button>
        </div>
        <button class="edBtn" id="edOdznacz" style="width:100%">Gotowe, odznacz (Esc)</button>
      `;
      body.appendChild(head);
      head.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { const [mx, my] = b.dataset.m.split(',').map(Number); przesunOKrok(ob, mx * krok, my * krok); }; });
      head.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { krok = +b.dataset.k; odswiezPanel(); }; });
      head.querySelector('#edMniej').onclick = () => skalujOKrok(ob, 0.95);
      head.querySelector('#edWiecej').onclick = () => skalujOKrok(ob, 1.05);
      head.querySelector('#edFlip').onclick = () => { zapamietaj(ob); odbijObiekt(ob); odswiezPanel(); };
      head.querySelector('#edClone').onclick = () => { const k = klonujObiekt(ob); if (k) historia.push({ ob: k, klon: true }); };
      head.querySelector('#edDel').onclick = () => { zapamietaj(ob); usunLubPrzywrocObiekt(ob); odswiezPanel(); };
      head.querySelector('#edOdznacz').onclick = () => { zaznaczony = null; odswiezPanel(); };
      head.querySelector('#edReset').onclick = () => {
        zapamietaj(ob);
        przesunObiekt(ob, ob.orig.x, ob.orig.y);
        skalujObiekt(ob, ob.orig.szer);
        if (ob.cur.lustro !== ob.orig.lustro) odbijObiekt(ob);
        ustawTintObiektu(ob, ob.orig.tint);
        if (ob.usuniete) usunLubPrzywrocObiekt(ob);
        ob.zmienione = false;
        odswiezPanel();
      };

      const dok = document.createElement('details');
      dok.innerHTML = `<summary>Dokładnie: liczby i kolor obiektu</summary>
        <div class="edRow2" style="margin-top:8px">
          <div class="edField"><label>X</label><input type="number" id="edX" value="${Math.round(ob.cur.x)}"></div>
          <div class="edField"><label>Y</label><input type="number" id="edY" value="${Math.round(ob.cur.y)}"></div>
        </div>
        <div class="edField"><label>Szerokość</label><input type="number" id="edSzN" value="${Math.round(ob.cur.szer)}"></div>`;
      body.appendChild(dok);
      dok.querySelector('#edX').onchange = e => { zapamietaj(ob); przesunObiekt(ob, +e.target.value, ob.cur.y); };
      dok.querySelector('#edY').onchange = e => { zapamietaj(ob); przesunObiekt(ob, ob.cur.x, +e.target.value); };
      dok.querySelector('#edSzN').onchange = e => { zapamietaj(ob); skalujObiekt(ob, Math.max(24, +e.target.value)); };
      renderRgbSliders(dok, 'Kolor obiektu', ob.cur.tint, hex => ustawTintObiektu(ob, hex));
    }

    const wiecej = document.createElement('details');
    wiecej.innerHTML = `<summary>Więcej opcji</summary>
      <div class="edField" style="margin-top:8px">
        <label>Co da się kliknąć na mapie</label>
        <select id="edFiltr">
          <option value="wszystkie" ${filtrKat === 'wszystkie' ? 'selected' : ''}>Wszystko (${obiekty.length})</option>
          <option value="budowla" ${filtrKat === 'budowla' ? 'selected' : ''}>Tylko budynki, mury, bramy</option>
          <option value="drzewo" ${filtrKat === 'drzewo' ? 'selected' : ''}>Tylko drzewa</option>
          <option value="cmentarz" ${filtrKat === 'cmentarz' ? 'selected' : ''}>Tylko groby</option>
          <option value="plot" ${filtrKat === 'plot' ? 'selected' : ''}>Tylko płot cmentarza</option>
          <option value="rzecz" ${filtrKat === 'rzecz' ? 'selected' : ''}>Tylko rzeczy z obozu</option>
          <option value="detal" ${filtrKat === 'detal' ? 'selected' : ''}>Tylko detale na ziemi</option>
        </select>
      </div>
      <div class="edRow2">
        <button class="edBtn ${pokazKolizje ? 'act' : ''}" id="edKol" title="Pokazuje kółka i obrysy kolizji">◎ Kolizje</button>
        <button class="edBtn ${pauzaWalki ? 'act' : ''}" id="edPauza" title="Wrogowie stoją w miejscu">⏸ Wrogowie stoją</button>
      </div>
      <button class="edBtn" id="edScan" style="width:100%" title="Gdy czegoś nie da się kliknąć">↻ Szukaj obiektów jeszcze raz</button>`;
    body.appendChild(wiecej);
    wiecej.querySelector('#edFiltr').onchange = e => { filtrKat = e.target.value; };
    wiecej.querySelector('#edKol').onclick = e => { pokazKolizje = !pokazKolizje; e.currentTarget.classList.toggle('act', pokazKolizje); };
    wiecej.querySelector('#edPauza').onclick = e => { pauzaWalki = !pauzaWalki; e.currentTarget.classList.toggle('act', pauzaWalki); };
    wiecej.querySelector('#edScan').onclick = () => { zbierzObiekty(); zaznaczony = null; odswiezPanel(); komunikat(`Znaleziono ${obiekty.length} obiektów`); };
  } else if (aktywnaZakladka === 'paleta') {
    const info = document.createElement('div');
    info.className = 'edHint';
    info.style.marginBottom = '10px';
    info.textContent = 'Przesuwaj suwaki i patrz na mapę. Liczby same trafią do raportu.';
    body.appendChild(info);

    renderRgbSliders(body, 'Ziemia', grupyTint.ziemia, h => zastosujTintGrupy('ziemia', h));
    renderRgbSliders(body, 'Droga', grupyTint.droga, h => zastosujTintGrupy('droga', h));
    renderRgbSliders(body, 'Bruk w mieście', grupyTint.bruk, h => zastosujTintGrupy('bruk', h));
    renderRgbSliders(body, 'Mury, bramy, wieże', grupyTint.mury, h => zastosujTintGrupy('mury', h));
    renderRgbSliders(body, 'Domy i ruiny', grupyTint.domy, h => zastosujTintGrupy('domy', h));
    renderRgbSliders(body, 'Martwe drzewa i pnie', grupyTint.drzewaKd, h => zastosujTintGrupy('drzewaKd', h));
    renderRgbSliders(body, 'Drzewa Bagna', grupyTint.drzewaBagno, h => zastosujTintGrupy('drzewaBagno', h));
  } else {
    const lista = obiekty.filter(o => o.zmienione);
    const sec = document.createElement('div');
    sec.className = 'edSec';
    sec.textContent = `Zmienione obiekty: ${lista.length}`;
    body.appendChild(sec);
    if (!lista.length) {
      const h = document.createElement('div');
      h.className = 'edHint';
      h.textContent = 'Jeszcze nic nie zmieniłeś. Kliknij obiekt na mapie i przeciągnij go myszką.';
      body.appendChild(h);
    }
    for (const ob of lista) {
      const row = document.createElement('div');
      row.className = 'edListRow' + (ob === zaznaczony ? ' act' : '');
      row.innerHTML = `<span>${ob.usuniete ? '🗑 ' : ob.dodane ? '+ ' : '✎ '}${KAT_NAZWA[ob.kat] || ob.kat}: ${ob.label}</span><span style="color:#b4aea4">${Math.round(ob.cur.x)}, ${Math.round(ob.cur.y)}</span>`;
      row.title = 'Pokaż na mapie';
      row.onclick = () => {
        zaznaczony = ob;
        edKam = { x: ob.cur.x, y: ob.cur.y };
        aktywnaZakladka = 'obiekt';
        odswiezPanel();
      };
      body.appendChild(row);
    }
  }
}

function przelaczEdytor(stan) {
  aktywny = stan != null ? stan : !aktywny;
  if (!ui) zbudujUI();
  ui.style.display = aktywny ? 'flex' : 'none';
  ui._bar.style.display = aktywny ? 'flex' : 'none';

  if (aktywny) {
    if (!obiekty.length) zbierzObiekty();
    if (ostatniaGra && ostatniaGra.bohater) {
      bohaterStart = { x: ostatniaGra.bohater.x, y: ostatniaGra.bohater.y };
      edKam = { x: ostatniaGra.bohater.x, y: ostatniaGra.bohater.y };
      zamrozeniWrogowie.clear();
      for (const w of ostatniaGra.wrogowie || []) zamrozeniWrogowie.set(w, { x: w.x, y: w.y });
    }
    if (ciemnoscRef) ciemnoscRef.visible = !trybDzien;
    window.__oddal = edZoom;
    window.dispatchEvent(new Event('resize'));
    odswiezPanel();
    komunikat('Edytor Live WŁĄCZONY (F8 wyłącza)');
  } else {
    if (wrocPoWyjsciu && bohaterStart && ostatniaGra && ostatniaGra.bohater) {
      ostatniaGra.bohater.x = bohaterStart.x;
      ostatniaGra.bohater.y = bohaterStart.y;
    }
    if (ciemnoscRef) ciemnoscRef.visible = true;
    delete window.__oddal;
    window.dispatchEvent(new Event('resize'));
    if (overlayG) overlayG.clear();
    drag = null;
    edKam = null;
  }
}

function podepnijZdarzenia() {
  if (window.__edytorLiveEvents) return;
  window.__edytorLiveEvents = true;

  window.addEventListener('keydown', e => {
    if (e.code === 'F8' && !e.repeat) {
      e.preventDefault();
      if (!zainicjowany && !znajdzScene()) return;
      przelaczEdytor();
      return;
    }
    if (!aktywny) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
    if (e.code === 'Space') { spacja = true; e.preventDefault(); }
    // v528: Ctrl+Z cofa; strzałki przesuwają wybrany obiekt (Shift: o 50, Alt: o 2); + i − zmieniają wielkość. Gra tych klawiszy nie dostaje.
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.stopPropagation(); cofnij(); return; }
    const strz = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (strz && zaznaczony) { e.preventDefault(); e.stopPropagation(); const k = e.shiftKey ? 50 : e.altKey ? 2 : krok; przesunOKrok(zaznaczony, strz[0] * k, strz[1] * k); return; }
    if ((e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') && zaznaczony) { e.preventDefault(); e.stopPropagation(); skalujOKrok(zaznaczony, 1.05); return; }
    if ((e.key === '-' || e.code === 'NumpadSubtract') && zaznaczony) { e.preventDefault(); e.stopPropagation(); skalujOKrok(zaznaczony, 0.95); return; }
    if (e.key.toLowerCase() === 'f' && zaznaczony) { zapamietaj(zaznaczony); odbijObiekt(zaznaczony); odswiezPanel(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && zaznaczony) { e.preventDefault(); const k = klonujObiekt(zaznaczony); if (k) historia.push({ ob: k, klon: true }); }
    if ((e.key === 'Delete' || e.key === 'Backspace') && zaznaczony) { e.preventDefault(); zapamietaj(zaznaczony); usunLubPrzywrocObiekt(zaznaczony); odswiezPanel(); }
    if (e.key === 'Escape') { e.stopPropagation(); zaznaczony = null; odswiezPanel(); }
  }, true);

  window.addEventListener('keyup', e => {
    if (e.code === 'Space') spacja = false;
  }, true);

  window.addEventListener('contextmenu', e => {
    if (aktywny && e.target instanceof HTMLCanvasElement) e.preventDefault();
  }, true);

  window.addEventListener('mousedown', e => {
    if (!aktywny || !(e.target instanceof HTMLCanvasElement)) return;
    e.stopImmediatePropagation();
    e.preventDefault();

    const w = ekranNaSwiat(e.clientX, e.clientY, e.target);
    if (e.button === 2 || e.button === 1 || (e.button === 0 && spacja)) {
      const b = edKam || (ostatniaGra && ostatniaGra.bohater) || { x: 0, y: 0 };
      drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, bx0: b.x, by0: b.y };
      return;
    }
    if (e.button !== 0) return;

    const traf = trafienieObiektu(w.x, w.y);
    zaznaczony = traf;
    if (traf) {
      zapamietaj(traf);   // v528: przeciągnięcie da się cofnąć (Ctrl+Z)
      drag = { kind: 'move', ob: traf, wx0: w.x, wy0: w.y, ox0: traf.cur.x, oy0: traf.cur.y };
    }
    aktywnaZakladka = 'obiekt';
    odswiezPanel();
  }, true);

  window.addEventListener('mousemove', e => {
    if (!aktywny) return;
    const cvEl = e.target instanceof HTMLCanvasElement ? e.target : document.querySelector('canvas');
    const w = ekranNaSwiat(e.clientX, e.clientY, cvEl);
    const cEl = ui && ui._bar && ui._bar.querySelector('#edCoords');
    if (cEl) cEl.textContent = `${Math.round(w.x)}, ${Math.round(w.y)}`;

    if (!drag) return;
    if (drag.kind === 'pan') {
      const ek = window.__ekran || { zz: 1 };
      const zz = ek.zz || 1;
      edKam = {
        x: Math.max(40, Math.min(SZER - 40, drag.bx0 - (e.clientX - drag.sx) / zz)),
        y: Math.max(80, Math.min(WYS - 40, drag.by0 - (e.clientY - drag.sy) / zz)),
      };
    } else if (drag.kind === 'move') {
      drag.ruszyl = true;
      przesunObiekt(drag.ob, drag.ox0 + (w.x - drag.wx0), drag.oy0 + (w.y - drag.wy0));
      const xIn = ui && ui.querySelector('#edX');
      const yIn = ui && ui.querySelector('#edY');
      if (xIn) xIn.value = Math.round(drag.ob.cur.x);
      if (yIn) yIn.value = Math.round(drag.ob.cur.y);
    }
  }, true);

  window.addEventListener('mouseup', () => { const by = drag && drag.kind === 'move'; if (by && !drag.ruszyl) historia.pop(); drag = null; if (by && aktywny) odswiezPanel(); }, true);

  window.addEventListener('wheel', e => {
    if (!aktywny || !(e.target instanceof HTMLCanvasElement)) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    ustawZoom(edZoom * (e.deltaY > 0 ? 0.9 : 1.12));
  }, { capture: true, passive: false });
}

export function klatkaEdytorLive(gra) {
  ostatniaGra = gra;
  if (!zainicjowany) {
    if (!znajdzScene()) return;
    overlayG = new P.Graphics();
    nad.addChild(overlayG);
    podepnijZdarzenia();
    zainicjowany = true;
    console.log('[edytor-live] gotowy — naciśnij F8, aby włączyć edytor na żywo');
  }
  if (!aktywny) return;

  if (ciemnoscRef && ciemnoscRef.visible === trybDzien) ciemnoscRef.visible = !trybDzien;

  if (gra && gra.bohater) {
    gra.bohater.nietykalny = 2;
    if (edKam) {
      gra.bohater.x = edKam.x;
      gra.bohater.y = edKam.y;
    }
    if (pauzaWalki) {
      gra.bohater.vx = 0;
      gra.bohater.vy = 0;
      for (const w of gra.wrogowie || []) {
        if (!zamrozeniWrogowie.has(w)) zamrozeniWrogowie.set(w, { x: w.x, y: w.y });
        const pos = zamrozeniWrogowie.get(w);
        w.x = pos.x; w.y = pos.y;
      }
    }
  }
  rysujNakladke();
}
