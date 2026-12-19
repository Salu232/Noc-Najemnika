// ============================================================================
// Noc Najemnika — Edytor Map NA ŻYWO (Live Overlay w PixiJS)
// Działa bezpośrednio na prawdziwych mapach gry: Kurhan, Bagno, Polana, Krypta.
// Klawisz F8 włącza / wyłącza tryb edycji na żywo.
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
let pokazKolizje = true;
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

function zbudujUI() {
  if (ui) return;
  const style = document.createElement('style');
  style.textContent = `
    #edLivePanel {
      position: fixed; right: 12px; top: 12px; bottom: 12px; width: 306px;
      background: rgba(16, 18, 22, 0.94); color: #e2dcd0;
      border: 1px solid rgba(200, 150, 72, 0.55); border-radius: 6px;
      z-index: 99999; display: none; flex-direction: column;
      font: 12.5px/1.35 system-ui, Segoe UI, sans-serif;
      box-shadow: 0 12px 36px rgba(0,0,0,0.75);
    }
    #edLivePanel * { box-sizing: border-box; }
    #edLiveHead {
      padding: 8px 10px; background: #1c1f26; border-bottom: 1px solid #2d323e;
      display: flex; align-items: center; justify-content: space-between;
      font-weight: 700; color: #e5b864; border-radius: 6px 6px 0 0;
    }
    #edLiveTabs { display: flex; border-bottom: 1px solid #2d323e; background: #13151a; }
    .edTab { flex: 1; padding: 7px 4px; text-align: center; cursor: pointer; color: #8c877e; font-weight: 600; border-bottom: 2px solid transparent; }
    .edTab.act { color: #e5b864; border-bottom-color: #e5b864; background: #181b21; }
    #edLiveBody { flex: 1; overflow-y: auto; padding: 10px; }
    #edLiveFoot { padding: 8px 10px; border-top: 1px solid #2d323e; display: flex; flex-direction: column; gap: 5px; background: #13151a; border-radius: 0 0 6px 6px; }
    .edBtn {
      background: #232732; color: #e6dfd2; border: 1px solid #3a404f; border-radius: 4px;
      padding: 5px 8px; cursor: pointer; font-size: 11.5px;
    }
    .edBtn:hover { background: #2e3342; border-color: #5b6378; }
    .edBtn.pri { background: #46351a; border-color: #c89648; color: #fae4be; font-weight: 600; }
    .edBtn.red { border-color: #6b2e2e; color: #f2a4a4; }
    .edBtn.act { background: rgba(200,150,72,0.22); border-color: #c89648; color: #fae4be; }
    .edRow2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 6px; }
    .edField { margin-bottom: 7px; }
    .edField label { display: flex; justify-content: space-between; font-size: 11px; color: #9c968c; margin-bottom: 2px; }
    .edField input[type=number], .edField select {
      width: 100%; background: #0d0f13; color: #ebe4d8; border: 1px solid #323745; border-radius: 3px; padding: 4px 6px; font-size: 12px;
    }
    .edField input[type=range] { width: 100%; accent-color: #c89648; }
    .edSec { font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.06em; color: #8c877e; margin: 10px 0 5px; font-weight: 700; }
    .edHint { font-size: 11px; color: #9b958a; background: #111318; border: 1px solid #272b36; padding: 6px 8px; border-radius: 4px; }
    #edLiveBar {
      position: fixed; left: 12px; bottom: 12px; z-index: 99999; display: none;
      background: rgba(16,18,22,0.92); border: 1px solid rgba(200,150,72,0.5); border-radius: 5px;
      padding: 6px 10px; color: #dfd8cc; font: 12px system-ui, sans-serif; gap: 10px; align-items: center;
    }
    .edListRow {
      padding: 4px 6px; border-radius: 3px; cursor: pointer; font-size: 11.5px;
      display: flex; justify-content: space-between; border: 1px solid transparent;
    }
    .edListRow:hover { background: #222631; }
    .edListRow.act { background: rgba(200,150,72,0.2); border-color: #c89648; }
  `;
  document.head.appendChild(style);

  ui = document.createElement('div');
  ui.id = 'edLivePanel';
  ui.innerHTML = `
    <div id="edLiveHead">
      <span>⚔ EDYTOR LIVE: ${MAPA.toUpperCase()}</span>
      <button class="edBtn" id="edClose" title="Zamknij (F8)">F8 ✕</button>
    </div>
    <div style="padding:7px 10px;border-bottom:1px solid #2d323e;display:flex;flex-wrap:wrap;gap:4px">
      <button class="edBtn act" id="edDzien">☀ Dzień</button>
      <button class="edBtn act" id="edKol">◎ Kolizje</button>
      <button class="edBtn act" id="edPauza">⏸ Pauza</button>
      <button class="edBtn" id="edZoomOut">− Oddal</button>
      <button class="edBtn" id="edZoomIn">+ Przybliż</button>
      <button class="edBtn" id="edScan" title="Przeskanuj obiekty ponownie">↻ Skanuj</button>
    </div>
    <div id="edLiveTabs">
      <div class="edTab act" data-t="obiekt">Obiekt</div>
      <div class="edTab" data-t="paleta">Paleta / Tint</div>
      <div class="edTab" data-t="lista">Zmiany</div>
    </div>
    <div id="edLiveBody"></div>
    <div id="edLiveFoot">
      <div class="edRow2" style="margin:0">
        <button class="edBtn pri" id="edCopy">📋 Kopiuj dla Brata</button>
        <button class="edBtn" id="edSave">💾 Zapisz JSON</button>
      </div>
      <div id="edMsg" style="font-size:11px;color:#e5b864;min-height:14px"></div>
    </div>
  `;
  document.body.appendChild(ui);

  const bar = document.createElement('div');
  bar.id = 'edLiveBar';
  bar.innerHTML = `<span><b>LPM:</b> zaznacz/przesuń · <b>PPM / Spacja+LPM:</b> kamera · <b>F:</b> lustro · <b>Ctrl+D:</b> klonuj · <b>Del:</b> ukryj</span> <b id="edCoords" style="color:#e5b864">0, 0</b>`;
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
  ui.querySelector('#edKol').onclick = e => {
    pokazKolizje = !pokazKolizje;
    e.currentTarget.classList.toggle('act', pokazKolizje);
  };
  ui.querySelector('#edPauza').onclick = e => {
    pauzaWalki = !pauzaWalki;
    e.currentTarget.classList.toggle('act', pauzaWalki);
  };
  ui.querySelector('#edZoomOut').onclick = () => ustawZoom(edZoom * 0.8);
  ui.querySelector('#edZoomIn').onclick = () => ustawZoom(edZoom * 1.25);
  ui.querySelector('#edScan').onclick = () => { zbierzObiekty(); zaznaczony = null; odswiezPanel(); komunikat(`Zeskanowano ${obiekty.length} obiektów`); };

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
    <div style="display:grid;grid-template-columns:22px 1fr;gap:3px;align-items:center;font-size:10.5px">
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
  ui.querySelectorAll('.edTab').forEach(el => el.classList.toggle('act', el.dataset.t === aktywnaZakladka));
  const body = ui.querySelector('#edLiveBody');
  body.innerHTML = '';

  if (aktywnaZakladka === 'obiekt') {
    const filt = document.createElement('div');
    filt.className = 'edField';
    filt.innerHTML = `
      <label>Filtr klikania na mapie</label>
      <select id="edFiltr">
        <option value="wszystkie" ${filtrKat==='wszystkie'?'selected':''}>Wszystkie obiekty (${obiekty.length})</option>
        <option value="budowla" ${filtrKat==='budowla'?'selected':''}>Tylko budowle / mury / bramy</option>
        <option value="drzewo" ${filtrKat==='drzewo'?'selected':''}>Tylko drzewa</option>
        <option value="cmentarz" ${filtrKat==='cmentarz'?'selected':''}>Tylko groby cmentarza</option>
        <option value="plot" ${filtrKat==='plot'?'selected':''}>Tylko płot cmentarza</option>
        <option value="rzecz" ${filtrKat==='rzecz'?'selected':''}>Tylko rzeczy (obóz/kowadło)</option>
        <option value="detal" ${filtrKat==='detal'?'selected':''}>Tylko detale ziemi</option>
      </select>
    `;
    body.appendChild(filt);
    filt.querySelector('#edFiltr').onchange = e => { filtrKat = e.target.value; };

    if (!zaznaczony) {
      const h = document.createElement('div');
      h.className = 'edHint';
      h.innerHTML = `Kliknij dowolny budynek, bramę, wieżę, drzewo, konia, kowadło lub grób prosto na prawdziwej mapie.<br><br>
        • <b>Przeciągnij LPM</b> — przesuń obiekt<br>
        • <b>Przeciągnij PPM</b> — przesuń kamerę<br>
        • <b>Kółko myszy</b> — oddal / przybliż<br>
        • <b>Ctrl+D</b> — sklonuj (np. druga wieża przy bramie)<br>
        • <b>F</b> — odbij lustrzanie<br>
        • <b>Del</b> — ukryj / usuń`;
      body.appendChild(h);
      return;
    }

    const ob = zaznaczony;
    const head = document.createElement('div');
    head.innerHTML = `<div class="edSec">${ob.kat} · ${ob.label}</div>
      <div class="edRow2">
        <div class="edField"><label>X</label><input type="number" id="edX" value="${Math.round(ob.cur.x)}"></div>
        <div class="edField"><label>Y</label><input type="number" id="edY" value="${Math.round(ob.cur.y)}"></div>
      </div>
      <div class="edField">
        <label><span>Szerokość / Wysokość (skala)</span><b>${Math.round(ob.cur.szer)} px</b></label>
        <input type="range" id="edSzR" min="${Math.max(24, Math.round(ob.orig.szer * 0.4))}" max="${Math.round(ob.orig.szer * 2.2)}" value="${Math.round(ob.cur.szer)}">
        <input type="number" id="edSzN" value="${Math.round(ob.cur.szer)}" style="margin-top:4px">
      </div>
      <div class="edRow2">
        <button class="edBtn" id="edFlip">⇄ Lustro (F)</button>
        <button class="edBtn" id="edClone">⧉ Klonuj (Ctrl+D)</button>
      </div>
      <div class="edRow2">
        <button class="edBtn red" id="edDel">${ob.usuniete ? '↩ Przywróć' : '🗑 Ukryj / Usuń'}</button>
        <button class="edBtn" id="edReset">↺ Resetuj</button>
      </div>
    `;
    body.appendChild(head);

    head.querySelector('#edX').onchange = e => przesunObiekt(ob, +e.target.value, ob.cur.y);
    head.querySelector('#edY').onchange = e => przesunObiekt(ob, ob.cur.x, +e.target.value);
    const szR = head.querySelector('#edSzR'), szN = head.querySelector('#edSzN'), szB = head.querySelector('b');
    szR.oninput = e => { szN.value = e.target.value; szB.textContent = e.target.value + ' px'; skalujObiekt(ob, +e.target.value); };
    szN.onchange = e => { szR.value = e.target.value; szB.textContent = e.target.value + ' px'; skalujObiekt(ob, +e.target.value); };
    head.querySelector('#edFlip').onclick = () => odbijObiekt(ob);
    head.querySelector('#edClone').onclick = () => klonujObiekt(ob);
    head.querySelector('#edDel').onclick = () => { usunLubPrzywrocObiekt(ob); odswiezPanel(); };
    head.querySelector('#edReset').onclick = () => {
      przesunObiekt(ob, ob.orig.x, ob.orig.y);
      skalujObiekt(ob, ob.orig.szer);
      if (ob.cur.lustro !== ob.orig.lustro) odbijObiekt(ob);
      ustawTintObiektu(ob, ob.orig.tint);
      if (ob.usuniete) usunLubPrzywrocObiekt(ob);
      ob.zmienione = false;
      odswiezPanel();
    };

    renderRgbSliders(body, 'Kolor / Tint obiektu', ob.cur.tint, hex => ustawTintObiektu(ob, hex));
  } else if (aktywnaZakladka === 'paleta') {
    const info = document.createElement('div');
    info.className = 'edHint';
    info.style.marginBottom = '8px';
    info.textContent = 'Przesuwaj suwaki R/G/B na żywo — dokładne kody hex trafią prosto do raportu dla Brata.';
    body.appendChild(info);

    renderRgbSliders(body, 'Ziemia (podłoże)', grupyTint.ziemia, h => zastosujTintGrupy('ziemia', h));
    renderRgbSliders(body, 'Droga / Trakt', grupyTint.droga, h => zastosujTintGrupy('droga', h));
    renderRgbSliders(body, 'Bruk miasta / plac', grupyTint.bruk, h => zastosujTintGrupy('bruk', h));
    renderRgbSliders(body, 'Mury, bramy, wieże', grupyTint.mury, h => zastosujTintGrupy('mury', h));
    renderRgbSliders(body, 'Domy i ruiny', grupyTint.domy, h => zastosujTintGrupy('domy', h));
    renderRgbSliders(body, 'Martwe drzewa (kd_*, pnie)', grupyTint.drzewaKd, h => zastosujTintGrupy('drzewaKd', h));
    renderRgbSliders(body, 'Drzewa Bagna', grupyTint.drzewaBagno, h => zastosujTintGrupy('drzewaBagno', h));
  } else {
    const zm = obiekty.filter(o => o.zmienione);
    const sec = document.createElement('div');
    sec.className = 'edSec';
    sec.textContent = `Zmodyfikowane obiekty (${zm.length})`;
    body.appendChild(sec);
    if (!zm.length) {
      const h = document.createElement('div');
      h.className = 'edHint';
      h.textContent = 'Jeszcze niczego nie przesunięto. Kliknij obiekt na mapie i przeciągnij myszką.';
      body.appendChild(h);
    }
    for (const ob of zm) {
      const row = document.createElement('div');
      row.className = 'edListRow' + (ob === zaznaczony ? ' act' : '');
      row.innerHTML = `<span>${ob.usuniete ? '🗑 ' : ob.dodane ? '+ ' : '✎ '}${ob.label}</span><span style="color:#9a948a">${Math.round(ob.cur.x)}, ${Math.round(ob.cur.y)}</span>`;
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
    if (e.key.toLowerCase() === 'f' && zaznaczony) { odbijObiekt(zaznaczony); odswiezPanel(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && zaznaczony) { e.preventDefault(); klonujObiekt(zaznaczony); }
    if ((e.key === 'Delete' || e.key === 'Backspace') && zaznaczony) { e.preventDefault(); usunLubPrzywrocObiekt(zaznaczony); odswiezPanel(); }
    if (e.key === 'Escape') { zaznaczony = null; odswiezPanel(); }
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
      przesunObiekt(drag.ob, drag.ox0 + (w.x - drag.wx0), drag.oy0 + (w.y - drag.wy0));
      const xIn = ui && ui.querySelector('#edX');
      const yIn = ui && ui.querySelector('#edY');
      if (xIn) xIn.value = Math.round(drag.ob.cur.x);
      if (yIn) yIn.value = Math.round(drag.ob.cur.y);
    }
  }, true);

  window.addEventListener('mouseup', () => { drag = null; }, true);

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
