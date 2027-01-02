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
import { ARKUSZE_ATI, zaladujAti } from './arkuszeAti.js';   // v529: wycinki Atiego w katalogu „Dodaj”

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
  if (ob.kat === 'dodany' && szablony.has(ob.dane.zrodlo)) {   // v529: kopia nowego obiektu to ten sam szablon obok
    const k = postaw(szablony.get(ob.dane.zrodlo), ob.cur.x + 48, ob.cur.y + 24, { szer: ob.cur.szer, lustro: ob.cur.lustro, plaski: ob.dane.plaski });
    if (ob.cur.tint !== 0xffffff) ustawTintObiektu(k, ob.cur.tint);
    zaznaczony = k; odswiezPanel(); komunikat('Skopiowano: ' + ob.label); return k;
  }
  const noweSpr = [];
  const offX = 48, offY = 24;
  for (const sp of ob.sprites) {
    const cp = klonujDisplayObj(sp, offX, offY);
    if (cp) noweSpr.push(cp);
  }
  if (!noweSpr.length) return null;
  const nowyDane = { rys: ob.dane.rys || ob.label, zrodlo: 'klon:' + ob.label, x: ob.cur.x + offX, y: ob.cur.y + offY, szer: ob.cur.szer, lustro: ob.cur.lustro };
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

  // v529: blokady ruchu (czerwone elipsy, wybrana żółta) i podgląd obiektu pod kursorem przy stawianiu
  for (const b of blokady) {
    const sel = b === zazBlok;
    overlayG.lineStyle(sel ? 3 : 2, sel ? 0xffe484 : 0xff5a4a, 0.95);
    overlayG.beginFill(0xff5a4a, sel ? 0.22 : 0.16);
    overlayG.drawEllipse(b.x, b.y, b.rx, b.ry);
    overlayG.endFill();
  }
  overlayG.lineStyle(0);
  if (szablonStawiany) {
    if (!duch) { duch = new P.Sprite(); duch.alpha = 0.6; nad.addChild(duch); }
    const sz = szablonStawiany, szer = (DOMYSL_SZER[sz.kat] || 120) * mnoznikNowych, k = szer / sz.tex.frame.width;
    duch.texture = sz.tex; duch.anchor.set(sz.ax, sz.ay); duch.scale.set(k, k); duch.position.set(mysz.x, mysz.y); duch.visible = true;
  } else if (duch) duch.visible = false;
  if (trybBlokady) { overlayG.lineStyle(2, 0xff5a4a, 0.8); overlayG.drawEllipse(mysz.x, mysz.y, 70, 40); overlayG.lineStyle(0); }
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
  const wlasneUzyte = {};

  const jsonOut = {
    mapa: MAPA,
    tinty: Object.fromEntries(Object.entries(grupyTint).map(([k, v]) => [k, hexStr(v)])),
    obiekty: [],
    kolizje: blokady.map(b => ({ x: Math.round(b.x), y: Math.round(b.y), rx: Math.round(b.rx), ry: Math.round(b.ry) })),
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
    if (ob.dane.zrodlo) { wpis.zrodlo = ob.dane.zrodlo; if (ob.dane.plaski != null) wpis.plaski = !!ob.dane.plaski; if (ob.dane.kategoria) wpis.kategoria = ob.dane.kategoria; }
    if (wpis.zrodlo && wpis.zrodlo.startsWith('W:') && wlasneDane[wpis.zrodlo.slice(2)]) wlasneUzyte[wpis.zrodlo.slice(2)] = wlasneDane[wpis.zrodlo.slice(2)];
    if (akcja === 'USUN' && ob.dodane) continue;   // dodany i potem usunięty: nie ma czego zgłaszać
    jsonOut.obiekty.push(wpis);
    linie.push(`  [${akcja}] (${ob.kat}) ${ob.label}: x=${wpis.x}, y=${wpis.y}, szer=${wpis.szer}, lustro=${wpis.lustro}, tint=${wpis.tint}` + (wpis.zrodlo ? `, grafika=${wpis.zrodlo}${wpis.plaski ? ' (płasko)' : ''}` : '') + (akcja === 'DODAJ' ? '' : `  (było: x=${wpis.przed.x}, y=${wpis.przed.y}, szer=${wpis.przed.szer})`));
  }
  if (blokady.length) {
    linie.push('', `3. BLOKADY RUCHU (elipsy, ${blokady.length}):`);
    for (const b of jsonOut.kolizje) linie.push(`  x=${b.x}, y=${b.y}, rx=${b.rx}, ry=${b.ry}`);
  }
  if (Object.keys(wlasneUzyte).length) {
    jsonOut.wlasne = wlasneUzyte;
    linie.push('', `Własne grafiki (są w pliku JSON): ${Object.keys(wlasneUzyte).join(', ')}`);
  }

  return { tekst: linie.join('\n'), json: JSON.stringify(jsonOut, null, 2) };
}

// v528 (Sal, 19 XII: „bardziej czytelny i prostszy w obsłudze”): większe litery, 3 kroki na górze, duże przyciski
// do przesuwania i skali, cofanie (Ctrl+Z), kolory i rzadkie opcje schowane pod „Więcej”.
const KAT_NAZWA = { budowla: 'Budynek / mur', drzewo: 'Drzewo', cmentarz: 'Grób', plot: 'Płot cmentarza', rzecz: 'Rzecz z obozu', detal: 'Detal na ziemi', dodany: 'Nowy obiekt' };
let krok = 10;

// ---------- v529: cofnij / ponów (ostatnie 50 akcji) ----------
const historia = [], ponowienia = [];
const stanOb = ob => ({ x: ob.cur.x, y: ob.cur.y, szer: ob.cur.szer, lustro: ob.cur.lustro, tint: ob.cur.tint, usuniete: ob.usuniete, zmienione: ob.zmienione });
function wHistorie(wpis) { historia.push(wpis); if (historia.length > 50) historia.shift(); ponowienia.length = 0; zapiszAuto(); }
function zapamietaj(ob) { if (ob) wHistorie({ ob, stan: stanOb(ob) }); }
function zapamietajDodanie(ob) { if (ob) wHistorie({ ob, dodanie: true }); }
function przywrocStan(ob, s) {
  przesunObiekt(ob, s.x, s.y);
  if (ob.cur.szer !== s.szer) skalujObiekt(ob, s.szer);
  if (ob.cur.lustro !== s.lustro) odbijObiekt(ob);
  if (ob.cur.tint !== s.tint) ustawTintObiektu(ob, s.tint);
  if (ob.usuniete !== s.usuniete) usunLubPrzywrocObiekt(ob);
  ob.zmienione = s.zmienione;
}
function odepnij(ob) {   // dodany obiekt znika z mapy i z listy (da się go przywrócić „Ponów”)
  ob._rodzice = ob.sprites.map(sp => sp.parent);
  for (const sp of ob.sprites) if (sp.parent) sp.parent.removeChild(sp);
  obiekty = obiekty.filter(o => o !== ob);
  if (zaznaczony === ob) zaznaczony = null;
}
function przypnij(ob) {
  ob.sprites.forEach((sp, i) => { const r = ob._rodzice && ob._rodzice[i]; if (r && !sp.parent) r.addChild(sp); });
  if (!obiekty.includes(ob)) obiekty.push(ob);
  zaznaczony = ob;
}
function cofnij() {
  const h = historia.pop();
  if (!h) { komunikat('Nie ma nic do cofnięcia'); return; }
  if (h.dodanie) { odepnij(h.ob); ponowienia.push(h); }
  else { const teraz = stanOb(h.ob); przywrocStan(h.ob, h.stan); ponowienia.push({ ob: h.ob, stan: teraz }); zaznaczony = h.ob; }
  odswiezPanel(); zapiszAuto(); komunikat('Cofnięto (Ctrl+Y ponawia)');
}
function ponow() {
  const h = ponowienia.pop();
  if (!h) { komunikat('Nie ma nic do ponowienia'); return; }
  if (h.dodanie) { przypnij(h.ob); historia.push(h); }
  else { const teraz = stanOb(h.ob); przywrocStan(h.ob, h.stan); historia.push({ ob: h.ob, stan: teraz }); zaznaczony = h.ob; }
  odswiezPanel(); zapiszAuto(); komunikat('Ponowiono');
}
function przesunOKrok(ob, dx, dy) { zapamietaj(ob); przesunObiekt(ob, ob.cur.x + dx, ob.cur.y + dy); odswiezPanel(); }
function skalujOKrok(ob, q) { zapamietaj(ob); skalujObiekt(ob, Math.max(12, Math.round(ob.cur.szer * q))); odswiezPanel(); }

// ---------- v529: katalog „Dodaj” (miniatury wszystkich wczytanych grafik) ----------
const KATEGORIE = [['budowle', 'Budowle / mury'], ['skaly', 'Skały'], ['drzewa', 'Drzewa'], ['krzaki', 'Krzaki i kępki'], ['detale', 'Detale / rekwizyty'], ['wlasne', 'Własne']];
const DOMYSL_TINT = { 'filar-grob': 0x8a8e96, 'murek-grob': 0x8a8e96, 'filar-niski': 0x8a8e96, 'nisza-grob': 0x8a8e96 };   // v547 (Sal): domyślny tint nowych klocków
const DOMYSL_SZER = { budowle: 420, skaly: 120, drzewa: 230, krzaki: 70, detale: 100, wlasne: 240 };
const RE_PLASKI = /^(ziemia_|mech_|bloto|liscie|kaluza|laty|plytyGrob|plytySciezka|tafla|grob-posadzka|bloto-rozwidlenie|k-plyta|droga-)/;
function kategoriaNazwy(n) {
  if (/^(dom-|mur-|brama|wieza|ruiny|grobowiec|kopalnia|kopiec|studnia|kapliczka|oltarz|stragan|pregierz|mostek|wisielec|karawana|lodz|plot_|grob-ogrodzenie|latarnia|grob-latarnia|drogowskaz|szubienica|chata)/.test(n)) return 'budowle';
  if (/(kamien|skaly|skala|grzbiet|menhir|gruz|podnoze|^plyta$|k-kamienie|k-plyta|prog)/.test(n)) return 'skaly';
  if (/^(kd_|swierk|martwe|sosna|zlamane|mszyste|dab|brzoza|bagno-(wierzba|olcha|swierk|drzewo)|kloda|pien|oboz-pien)/.test(n)) return 'drzewa';
  if (/(trawa|krzak|ciernie|trzcin|korzen|kepki|brzeg|mech_|liscie|paproc)/.test(n)) return 'krzaki';
  return 'detale';
}
const POMIN = /^(drzewa|drzewa-oliwka|bruk-|sciezka-lesna|mgla-warstwa|strumyk|woda-staw|dno-jeziora|trawaWysoka|cien-prop|paralaksa|bryzg|krew|pazury|iskry|krag_|kaluza_|mikstura|vfx|droga-|smuga|status-|blyskawica)/;
const szablony = new Map();   // klucz -> { klucz, nazwa, tex, ax, ay, kat, plaski }
let katalogGotowy = null, wybranaKat = 'budowle', szablonStawiany = null;
let stawiajSeryjnie = false, stawiajPlasko = null, mnoznikNowych = 1;
const wlasneDane = {};   // nazwa pliku -> dataURL (do autozapisu i JSON)
let duch = null, mysz = { x: 0, y: 0 };

function dodajSzablon(klucz, nazwa, tex, ax, ay, kat) {
  if (!tex || !tex.frame || szablony.has(klucz)) return;
  szablony.set(klucz, { klucz, nazwa, tex, ax, ay, kat: kat || kategoriaNazwy(nazwa), plaski: RE_PLASKI.test(nazwa) });
}
function zbudujKatalog() {
  if (katalogGotowy) return katalogGotowy;
  const ref = window.__edytorRef || {};
  for (const [n, im] of Object.entries(ref.obrazyKurhanu || {})) { if (!im || POMIN.test(n)) continue; dodajSzablon('OK:' + n, n, P.Texture.from(im), 0.5, 0.97); }
  if (ref.R) for (const [n, f] of Object.entries(ref.R)) {
    if (!f || !f.t || POMIN.test(n)) continue;
    const m = /^(ogien|totem_[a-z]+)_(\d+)$/.exec(n); if (m && m[2] !== '00') continue;   // z animacji tylko pierwsza klatka
    dodajSzablon('R:' + n, n, f.t, f.ax ?? 0.5, f.ay ?? 0.95);
  }
  if (ref.VT) for (const [n, T] of Object.entries(ref.VT)) {
    if (!T || !T.length || POMIN.test(n)) continue;
    if (T.length > 1 && !/^(pajeczyna|sztandar-wiatr|oboz-)/.test(n)) continue;   // animowane postacie i efekty pomijamy
    dodajSzablon('VT:' + n, n, T[0], 0.5, 0.95);
  }
  katalogGotowy = Promise.all(Object.keys(ARKUSZE_ATI).filter(n => !n.startsWith('wedrGoraDol')).map(n => zaladujAti(P, n).then(T => {
    T.forEach((t, i) => dodajSzablon(`ATI:${n}:${i}`, `${n} ${i + 1}`, t, 0.5, 0.85));
  }).catch(() => {}))).then(() => { if (aktywnaZakladka === 'dodaj') odswiezPanel(); });
  return katalogGotowy;
}
function miniatura(sz) {
  const c = document.createElement('canvas'); c.width = c.height = 76;
  try {
    const t = sz.tex, src = t.baseTexture.resource && t.baseTexture.resource.source, f = t.frame;
    if (src) { const k = Math.min(72 / f.width, 72 / f.height); const w = f.width * k, h = f.height * k;
      c.getContext('2d').drawImage(src, f.x, f.y, f.width, f.height, (76 - w) / 2, (76 - h) / 2, w, h); }
  } catch (e) { /* pusta miniatura */ }
  return c;
}
function wczytajWlasny(plik) {
  if (!plik || !/^image\/(png|webp|jpeg)$/.test(plik.type)) { komunikat('Tylko PNG, WebP albo JPG'); return; }
  const fr = new FileReader();
  fr.onload = () => dodajWlasnyZDanych(plik.name, fr.result, true);
  fr.readAsDataURL(plik);
}
function dodajWlasnyZDanych(nazwa, dataURL, wybierz) {
  return new Promise(ok => {
    const im = new Image();
    im.onload = () => {
      wlasneDane[nazwa] = dataURL;
      szablony.delete('W:' + nazwa);
      dodajSzablon('W:' + nazwa, nazwa, P.Texture.from(im), 0.5, 0.97, 'wlasne');
      if (wybierz) { wybranaKat = 'wlasne'; szablonStawiany = szablony.get('W:' + nazwa); aktywnaZakladka = 'dodaj'; odswiezPanel(); komunikat('Wczytano ' + nazwa + ', kliknij na mapę'); }
      ok();
    };
    im.onerror = () => { komunikat('Nie udało się wczytać ' + nazwa); ok(); };
    im.src = dataURL;
  });
}
// stawia obiekt z szablonu; opcje: szer, lustro, plaski, losowo (seryjnie: odbicie i skala 0,85–1,15)
function postaw(sz, x, y, o = {}) {
  const plaski = o.plaski ?? (stawiajPlasko ?? sz.plaski);
  const ref = window.__edytorRef || {};
  const rodzic = plaski ? (ref.ozdoby || swiat.children[6]) : (ref.aktorzy || aktorzy);
  const los = o.losowo ? 0.85 + Math.random() * 0.3 : 1;
  const szer = Math.round(o.szer || (DOMYSL_SZER[sz.kat] || 120) * mnoznikNowych * los);
  const sp = new P.Sprite(sz.tex); sp.anchor.set(sz.ax, sz.ay);
  const sk = szer / sz.tex.frame.width; sp.scale.set(sk, sk); sp.position.set(Math.round(x), Math.round(y));
  if (!plaski) { sp.zIndex = y; rodzic.addChild(sp); }
  else rodzic.addChildAt(sp, Math.max(0, rodzic.children.length - 1));   // pod ostatnią warstwą ozdób (podłogi budowli), żeby skan budowli jej nie zgubił
  const tint0 = DOMYSL_TINT[sz.nazwa] ?? 0xffffff; sp.tint = tint0;   // v547: klocki A3 (filar, murek) od razu w zimnym kamieniu
  dodajObiekt('dodany', sz.nazwa + ' [NOWY]', { rys: sz.nazwa, zrodlo: sz.klucz, plaski, kategoria: sz.kat, x: sp.x, y: sp.y, szer, h: sz.tex.frame.height / sz.tex.frame.width }, [sp],
    { x: sp.x, y: sp.y, szer, lustro: false, tint: tint0 });
  const ob = obiekty[obiekty.length - 1]; ob.dodane = true; ob.zmienione = true;
  if (o.lustro || (o.losowo && Math.random() < 0.5)) odbijObiekt(ob);
  return ob;
}

// ---------- v529: blokady ruchu (elipsy) do eksportu ----------
let blokady = [], zazBlok = null, trybBlokady = false;
function trafienieBlokady(wx, wy) {
  for (let i = blokady.length - 1; i >= 0; i--) { const b = blokady[i]; if (((wx - b.x) / b.rx) ** 2 + ((wy - b.y) / b.ry) ** 2 <= 1) return b; }
  return null;
}

// ---------- v529: autozapis w przeglądarce i wczytanie JSON ----------
const KLUCZ_AUTO = () => 'edytorLive:' + MAPA;
let autoT = null, wczytanoAuto = false;
function zapiszAuto() {
  clearTimeout(autoT);
  autoT = setTimeout(() => {
    try { localStorage.setItem(KLUCZ_AUTO(), generujRaport(true).json); }
    catch (e) { komunikat('Autozapis się nie zmieścił (za duże własne obrazki?). Użyj „Zapisz raport do pliku”.'); }
  }, 700);
}
function odczytajAuto() { try { const s = localStorage.getItem(KLUCZ_AUTO()); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
const zHex = h => typeof h === 'number' ? h : parseInt(String(h).replace(/^0x|^#/, ''), 16);
async function wczytajJSON(d) {
  if (!d || typeof d !== 'object') { komunikat('To nie jest plik zmian z edytora'); return; }
  if (d.mapa && d.mapa !== MAPA) komunikat(`Uwaga: plik jest z mapy ${d.mapa}, a teraz jest ${MAPA}`);
  await zbudujKatalog();
  for (const [n, url] of Object.entries(d.wlasne || {})) await dodajWlasnyZDanych(n, url, false);
  for (const [g, h] of Object.entries(d.tinty || {})) { const v = zHex(h); if (grupyTint[g] !== undefined && grupyTint[g] !== v) zastosujTintGrupy(g, v); }
  let ok = 0, brak = 0;
  for (const w of d.obiekty || []) {
    let ob = null;
    if (w.akcja === 'DODAJ') {
      if (w.zrodlo && w.zrodlo.startsWith('klon:')) { const src = obiekty.find(o => o.label === w.zrodlo.slice(5)); ob = src ? klonujObiekt(src, true) : null; }
      else { const sz = szablony.get(w.zrodlo); ob = sz ? postaw(sz, w.x, w.y, { szer: w.szer, plaski: w.plaski }) : null; }
      if (ob) { przesunObiekt(ob, w.x, w.y); if (ob.cur.szer !== w.szer) skalujObiekt(ob, w.szer); }
    } else {
      ob = obiekty.find(o => !o.dodane && o.label === w.label && o.kat === w.kat);
      if (ob) { przesunObiekt(ob, w.x, w.y); if (Math.round(ob.cur.szer) !== w.szer) skalujObiekt(ob, w.szer); }
    }
    if (!ob) { brak++; continue; }
    if (!!ob.cur.lustro !== !!w.lustro) odbijObiekt(ob);
    if (w.tint && zHex(w.tint) !== ob.cur.tint) ustawTintObiektu(ob, zHex(w.tint));
    if (w.akcja === 'USUN' && !ob.usuniete) usunLubPrzywrocObiekt(ob);
    ob.zmienione = true; ok++;
  }
  if (Array.isArray(d.kolizje)) blokady = d.kolizje.map(b => ({ x: +b.x, y: +b.y, rx: +b.rx || 60, ry: +b.ry || 35 }));
  historia.length = 0; ponowienia.length = 0;
  zaznaczony = null; aktywnaZakladka = 'lista'; odswiezPanel(); zapiszAuto();
  komunikat(`Wczytano: ${ok} obiektów${brak ? `, nie znaleziono ${brak}` : ''}, blokad ${blokady.length}`);
}
function wczytajPlikJSON(plik) {
  const fr = new FileReader();
  fr.onload = () => { try { wczytajJSON(JSON.parse(fr.result)); } catch (e) { komunikat('Plik JSON jest uszkodzony'); } };
  fr.readAsText(plik);
}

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
    .edGora .edBtn { padding: 7px 2px; font-size: 13px; }
    .edKat { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px; }
    .edKat .edBtn { padding: 5px 8px; font-size: 13px; }
    .edSiatka { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
    .edMini { background: #1b1e26; border: 2px solid #2f3440; border-radius: 6px; cursor: pointer; text-align: center; padding: 3px 2px; }
    .edMini:hover { border-color: #6a7390; }
    .edMini.act { border-color: #f0c46c; background: rgba(220,170,90,0.18); }
    .edMini canvas { display: block; margin: 0 auto; width: 64px; height: 64px; }
    .edMini span { display: block; font-size: 10.5px; color: #c9c3b8; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
    .edChk { display: flex; gap: 8px; align-items: flex-start; font-size: 14px; margin: 6px 0; cursor: pointer; }
    .edChk input { margin-top: 3px; accent-color: #e0a850; width: 16px; height: 16px; }
    .edPas { background: rgba(220,170,90,0.16); border: 1px solid #e0a850; border-radius: 6px; padding: 8px 10px; margin-bottom: 8px; font-size: 14px; }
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
    <div style="padding:9px 12px;border-bottom:1px solid #343a48;display:grid;grid-template-columns:repeat(5,1fr);gap:5px" class="edGora">
      <button class="edBtn act" id="edDzien" title="Rozjaśnia mapę, żeby wszystko było widać">☀ Jasno</button>
      <button class="edBtn" id="edZoomOut" title="Oddal (kółko myszy)">− Oddal</button>
      <button class="edBtn" id="edZoomIn" title="Przybliż (kółko myszy)">+ Bliżej</button>
      <button class="edBtn" id="edUndo" title="Cofnij ostatni ruch (Ctrl+Z)">↶ Cofnij</button>
      <button class="edBtn" id="edRedo" title="Ponów cofnięty ruch (Ctrl+Y)">↷ Ponów</button>
    </div>
    <div id="edLiveTabs">
      <div class="edTab act" data-t="obiekt">Obiekt</div>
      <div class="edTab" data-t="dodaj">Dodaj</div>
      <div class="edTab" data-t="paleta">Kolory</div>
      <div class="edTab" data-t="lista">Zmiany</div>
    </div>
    <div id="edLiveBody"></div>
    <div id="edLiveFoot">
      <button class="edBtn pri" id="edCopy">📋 Skopiuj raport dla brata</button>
      <div style="font-size:13px;color:#b4aea4;text-align:center">Potem wklej go (Ctrl+V) w czacie.</div>
      <div class="edRow2" style="margin:0">
        <button class="edBtn" id="edSave" title="Zapisuje plik zmiany_mapa.json">💾 Zapisz plik</button>
        <button class="edBtn" id="edLoad" title="Wczytuje plik zmiany_mapa.json i odtwarza zmiany">📂 Wczytaj plik</button>
      </div>
      <input type="file" id="edLoadPlik" accept=".json,application/json" style="display:none">
      <input type="file" id="edObrazPlik" accept="image/png,image/webp,image/jpeg" multiple style="display:none">
      <div id="edMsg"></div>
    </div>
  `;
  document.body.appendChild(ui);

  const bar = document.createElement('div');
  bar.id = 'edLiveBar';
  bar.innerHTML = `<span><b>Klik</b> wybierz · <b>przeciągnij</b> przesuń · <b>prawy przycisk / WSAD</b> widok · <b>kółko</b> oddal · <b>strzałki</b> 1 px (Shift 10) · <b>Ctrl+Z/Y</b> cofnij/ponów</span> <b id="edCoords" style="color:#f0c46c">0, 0</b>`;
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
  ui.querySelector('#edRedo').onclick = () => ponow();
  ui.querySelector('#edLoad').onclick = () => ui.querySelector('#edLoadPlik').click();
  ui.querySelector('#edLoadPlik').onchange = e => { const f = e.target.files[0]; if (f) wczytajPlikJSON(f); e.target.value = ''; };
  ui.querySelector('#edObrazPlik').onchange = e => { for (const f of e.target.files) wczytajWlasny(f); e.target.value = ''; };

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

function renderRgbSliders(container, label, hexVal, onChange, onStart) {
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
  inputs.forEach(inp => { inp.oninput = () => { upd(); zapiszAuto(); }; if (onStart) inp.onpointerdown = onStart; });   // v529: autozapis, cofanie koloru obiektu
  container.appendChild(wrap);
}

function odswiezPanel() {
  if (!ui) return;
  const zm = obiekty.filter(o => o.zmienione).length;
  ui.querySelectorAll('.edTab').forEach(el => {
    el.classList.toggle('act', el.dataset.t === aktywnaZakladka);
    if (el.dataset.t === 'lista') el.textContent = zm ? `Zmiany (${zm})` : 'Zmiany';
  });
  const body = ui.querySelector('#edLiveBody');
  body.innerHTML = '';

  if (aktywnaZakladka === 'obiekt') {
    if (zazBlok) {
      const b = zazBlok, d = document.createElement('div');
      d.innerHTML = `<div class="edNazwa">Blokada ruchu (elipsa)</div>
        <div class="edPod">środek ${Math.round(b.x)}, ${Math.round(b.y)}. Przeciągnij ją myszką albo przesuń strzałkami.</div>
        <div class="edField"><label><span>Szerokość (promień w poziomie)</span><b id="edRxB">${Math.round(b.rx)}</b></label><input type="range" id="edRx" min="10" max="600" value="${Math.round(b.rx)}"></div>
        <div class="edField"><label><span>Wysokość (promień w pionie)</span><b id="edRyB">${Math.round(b.ry)}</b></label><input type="range" id="edRy" min="6" max="400" value="${Math.round(b.ry)}"></div>
        <div class="edRow2"><button class="edBtn red" id="edBDel">🗑 Usuń blokadę</button><button class="edBtn" id="edBOk">Gotowe (Esc)</button></div>`;
      body.appendChild(d);
      d.querySelector('#edRx').oninput = e => { b.rx = +e.target.value; d.querySelector('#edRxB').textContent = e.target.value; zapiszAuto(); };
      d.querySelector('#edRy').oninput = e => { b.ry = +e.target.value; d.querySelector('#edRyB').textContent = e.target.value; zapiszAuto(); };
      d.querySelector('#edBDel').onclick = () => { blokady = blokady.filter(q => q !== b); zazBlok = null; zapiszAuto(); odswiezPanel(); };
      d.querySelector('#edBOk').onclick = () => { zazBlok = null; odswiezPanel(); };
      return;
    }
    const auto = !wczytanoAuto && !obiekty.some(o => o.zmienione) ? odczytajAuto() : null;
    if (auto && ((auto.obiekty && auto.obiekty.length) || (auto.kolizje && auto.kolizje.length))) {
      const pas = document.createElement('div'); pas.className = 'edPas';
      pas.innerHTML = `Masz zapis roboczy tej mapy: ${(auto.obiekty || []).length} zmian, ${(auto.kolizje || []).length} blokad.<div class="edRow2" style="margin:6px 0 0"><button class="edBtn pri" id="edAutoT">Wczytaj go</button><button class="edBtn" id="edAutoN">Zacznij od nowa</button></div>`;
      body.appendChild(pas);
      pas.querySelector('#edAutoT').onclick = () => { wczytanoAuto = true; wczytajJSON(auto); };
      pas.querySelector('#edAutoN').onclick = () => { wczytanoAuto = true; try { localStorage.removeItem(KLUCZ_AUTO()); } catch (e) { /* nic */ } odswiezPanel(); };
    }
    if (!zaznaczony) {
      const h = document.createElement('div');
      h.className = 'edHint';
      h.innerHTML = `<ol class="edKroki">
          <li><b>Kliknij</b> budynek, mur, drzewo, grób albo rzecz na mapie.</li>
          <li><b>Przeciągnij</b> go myszką albo dosuń strzałkami (1 px, z Shift 10 px).</li>
          <li>Nowe rzeczy (skały, drzewa, kępki, własne obrazki) stawiasz z zakładki <b>Dodaj</b>.</li>
          <li>Na koniec kliknij na dole <b>„Skopiuj raport dla brata”</b> i wklej go w czacie.</li>
        </ol>
        <div style="margin-top:8px;color:#b4aea4;font-size:13px">Widok przesuwasz prawym przyciskiem myszy albo klawiszami WSAD, oddalasz kółkiem.</div>`;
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
      head.querySelector('#edClone').onclick = () => { zapamietajDodanie(klonujObiekt(ob)); };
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
      renderRgbSliders(dok, 'Kolor obiektu', ob.cur.tint, hex => ustawTintObiektu(ob, hex), () => zapamietaj(ob));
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
    wiecej.querySelector('#edScan').onclick = () => { const nowe = obiekty.filter(o => o.dodane); zbierzObiekty(); obiekty.push(...nowe); zaznaczony = null; odswiezPanel(); komunikat(`Znaleziono ${obiekty.length} obiektów`); };
  } else if (aktywnaZakladka === 'dodaj') {
    zbudujKatalog();
    if (szablonStawiany || trybBlokady) {
      const pas = document.createElement('div'); pas.className = 'edPas';
      pas.innerHTML = trybBlokady ? `Kliknij na mapę, żeby postawić <b>elipsę blokady</b>.` : `Kliknij na mapę, żeby postawić: <b></b>${stawiajSeryjnie ? '<br>Stawiasz seryjnie: każde kliknięcie to nowy obiekt.' : ''}`;
      if (!trybBlokady) pas.querySelector('b').textContent = szablonStawiany.nazwa;
      const st = document.createElement('button'); st.className = 'edBtn'; st.style.cssText = 'width:100%;margin-top:6px'; st.textContent = 'Przestań stawiać (Esc)';
      st.onclick = () => { szablonStawiany = null; trybBlokady = false; odswiezPanel(); };
      pas.appendChild(st); body.appendChild(pas);
    }
    const kat = document.createElement('div'); kat.className = 'edKat';
    for (const [k, n] of KATEGORIE) {
      const ile = [...szablony.values()].filter(z => z.kat === k).length;
      if (k === 'wlasne' && !ile) continue;
      const b = document.createElement('button'); b.className = 'edBtn' + (wybranaKat === k ? ' act' : ''); b.textContent = `${n} (${ile})`;
      b.onclick = () => { wybranaKat = k; odswiezPanel(); }; kat.appendChild(b);
    }
    body.appendChild(kat);
    const siatka = document.createElement('div'); siatka.className = 'edSiatka';
    const lista = [...szablony.values()].filter(z => z.kat === wybranaKat).sort((a, b) => a.nazwa.localeCompare(b.nazwa));
    for (const sz of lista) {
      const m = document.createElement('div'); m.className = 'edMini' + (szablonStawiany === sz ? ' act' : ''); m.title = sz.nazwa + (sz.plaski ? ' (płasko na ziemi)' : '');
      m.appendChild(miniatura(sz)); const nm = document.createElement('span'); nm.textContent = sz.nazwa; m.appendChild(nm);
      m.onclick = () => { szablonStawiany = szablonStawiany === sz ? null : sz; trybBlokady = false; zaznaczony = null; zazBlok = null; stawiajPlasko = null; odswiezPanel(); };
      siatka.appendChild(m);
    }
    if (!lista.length) { const h = document.createElement('div'); h.className = 'edHint'; h.style.gridColumn = '1 / -1'; h.textContent = wybranaKat === 'wlasne' ? 'Wczytaj własny obrazek przyciskiem niżej.' : 'Wczytuję grafiki…'; siatka.appendChild(h); }
    body.appendChild(siatka);

    const opcje = document.createElement('div'); opcje.style.marginTop = '10px';
    const plaskiTeraz = stawiajPlasko ?? (szablonStawiany ? szablonStawiany.plaski : false);
    opcje.innerHTML = `
      <label class="edChk"><input type="checkbox" id="edSeria" ${stawiajSeryjnie ? 'checked' : ''}><span>Stawiaj seryjnie (losowe odbicie i wielkość 0,85–1,15), np. trawa, krzaki, gruz, las</span></label>
      <label class="edChk"><input type="checkbox" id="edPlasko" ${plaskiTeraz ? 'checked' : ''}><span>Płasko na ziemi (pod postaciami, np. łaty, płyty, mech)</span></label>
      <div class="edField"><label><span>Wielkość nowych</span><b id="edMnB">${Math.round(mnoznikNowych * 100)}%</b></label><input type="range" id="edMn" min="30" max="300" value="${Math.round(mnoznikNowych * 100)}"></div>
      <button class="edBtn" id="edWlasny" style="width:100%">🖼 Wczytaj własny PNG / WebP</button>
      <div style="font-size:12.5px;color:#b4aea4;margin:4px 0 10px;text-align:center">albo przeciągnij plik na okno gry</div>
      <div class="edSec">Blokady ruchu</div>
      <div style="font-size:13px;color:#c9c3b8;margin-bottom:6px">Elipsa, przez którą nie da się przejść (np. za plecami kopalni). Trafia do raportu, w grze działa dopiero po wpięciu.</div>
      <button class="edBtn ${trybBlokady ? 'act' : ''}" id="edBlok" style="width:100%">⬭ Postaw elipsę blokady (${blokady.length})</button>`;
    body.appendChild(opcje);
    opcje.querySelector('#edSeria').onchange = e => { stawiajSeryjnie = e.target.checked; odswiezPanel(); };
    opcje.querySelector('#edPlasko').onchange = e => { stawiajPlasko = e.target.checked; };
    opcje.querySelector('#edMn').oninput = e => { mnoznikNowych = +e.target.value / 100; opcje.querySelector('#edMnB').textContent = e.target.value + '%'; };
    opcje.querySelector('#edWlasny').onclick = () => ui.querySelector('#edObrazPlik').click();
    opcje.querySelector('#edBlok').onclick = () => { trybBlokady = !trybBlokady; szablonStawiany = null; zaznaczony = null; odswiezPanel(); };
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
      edKam = { x: ostatniaGra.bohater.x, y: ostatniaGra.bohater.y - 40 };   // v529: tam, gdzie patrzyła kamera gry
      window.__edytorKam = edKam;
      zamrozeniWrogowie.clear();
      for (const w of ostatniaGra.wrogowie || []) zamrozeniWrogowie.set(w, { x: w.x, y: w.y });
    }
    if (ciemnoscRef) ciemnoscRef.visible = !trybDzien;
    window.__oddal = edZoom;
    window.dispatchEvent(new Event('resize'));
    odswiezPanel();
    komunikat('Edytor Live WŁĄCZONY (F8 wyłącza)');
  } else {
    if (ciemnoscRef) ciemnoscRef.visible = true;
    delete window.__oddal;
    window.dispatchEvent(new Event('resize'));
    if (overlayG) overlayG.clear();
    drag = null;
    edKam = null;
    window.__edytorKam = null;   // v529: kamera wraca za bohaterem
    szablonStawiany = null; trybBlokady = false; klawiszeKam.clear();
    if (duch) duch.visible = false;
  }
}

// v529: miniatury w panelu też są <canvas>, więc „na mapie” = canvas spoza panelu edytora
const naMapie = e => e.target instanceof HTMLCanvasElement && !(ui && ui.contains(e.target));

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
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (e.code === 'Space') { spacja = true; e.preventDefault(); }
    const kl = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
    // v529: Ctrl+Z cofa, Ctrl+Y (albo Ctrl+Shift+Z) ponawia
    if (ctrl && (kl === 'y' || (kl === 'z' && e.shiftKey))) { stop(); ponow(); return; }
    if (ctrl && kl === 'z') { stop(); cofnij(); return; }
    // v529: strzałki dosuwają wybrany obiekt albo blokadę o 1 px, z Shift o 10 px
    const strz = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (strz && zazBlok) { stop(); const k = e.shiftKey ? 10 : 1; zazBlok.x += strz[0] * k; zazBlok.y += strz[1] * k; zapiszAuto(); if (!e.repeat) odswiezPanel(); return; }
    if (strz && zaznaczony) { stop(); const k = e.shiftKey ? 10 : 1; przesunOKrok(zaznaczony, strz[0] * k, strz[1] * k); return; }
    if ((e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') && zaznaczony) { stop(); skalujOKrok(zaznaczony, 1.05); return; }
    if ((e.key === '-' || e.code === 'NumpadSubtract') && zaznaczony) { stop(); skalujOKrok(zaznaczony, 0.95); return; }
    if (ctrl && kl === 'd' && zaznaczony) { stop(); const k = klonujObiekt(zaznaczony); zapamietajDodanie(k); return; }
    // v529: WSAD przesuwa widok (wolna kamera), bohater stoi
    if (!ctrl && ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) { stop(); e.stopImmediatePropagation(); klawiszeKam.add(e.code); return; }
    if (strz) { stop(); e.stopImmediatePropagation(); return; }   // bez zaznaczenia strzałki nie ruszają bohatera
    if (kl === 'f' && zaznaczony) { stop(); zapamietaj(zaznaczony); odbijObiekt(zaznaczony); odswiezPanel(); return; }
    if ((e.key === 'Delete' || e.key === 'Backspace') && (zaznaczony || zazBlok)) {
      stop();
      if (zazBlok) { blokady = blokady.filter(q => q !== zazBlok); zazBlok = null; zapiszAuto(); }
      else { zapamietaj(zaznaczony); usunLubPrzywrocObiekt(zaznaczony); }
      odswiezPanel(); return;
    }
    if (e.key === 'Escape') { stop(); if (szablonStawiany || trybBlokady) { szablonStawiany = null; trybBlokady = false; } else { zaznaczony = null; zazBlok = null; } odswiezPanel(); }
  }, true);

  window.addEventListener('keyup', e => {
    if (e.code === 'Space') spacja = false;
    klawiszeKam.delete(e.code);
    if (aktywny && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.stopImmediatePropagation();
  }, true);
  window.addEventListener('blur', () => klawiszeKam.clear());

  window.addEventListener('contextmenu', e => {
    if (aktywny && naMapie(e)) e.preventDefault();
  }, true);

  // v529: własny PNG/WebP przeciągnięty na okno gry trafia do katalogu, JSON z edytora wczytuje zmiany
  window.addEventListener('dragover', e => { if (aktywny) e.preventDefault(); }, true);
  window.addEventListener('drop', e => {
    if (!aktywny || !e.dataTransfer || !e.dataTransfer.files.length) return;
    e.preventDefault(); e.stopPropagation();
    for (const f of e.dataTransfer.files) { if (/\.json$/i.test(f.name)) wczytajPlikJSON(f); else wczytajWlasny(f); }
  }, true);

  window.addEventListener('mousedown', e => {
    if (!aktywny || !naMapie(e)) return;
    e.stopImmediatePropagation();
    e.preventDefault();

    const w = ekranNaSwiat(e.clientX, e.clientY, e.target);
    if (e.button === 2 || e.button === 1 || (e.button === 0 && spacja)) {
      const b = edKam || (ostatniaGra && ostatniaGra.bohater) || { x: 0, y: 0 };
      drag = { kind: 'pan', sx: e.clientX, sy: e.clientY, bx0: b.x, by0: b.y };
      return;
    }
    if (e.button !== 0) return;

    if (trybBlokady) {   // v529: nowa elipsa blokady
      const b = { x: Math.round(w.x), y: Math.round(w.y), rx: 70, ry: 40 };
      blokady.push(b); zazBlok = b; zaznaczony = null; trybBlokady = false;
      aktywnaZakladka = 'obiekt'; zapiszAuto(); odswiezPanel(); komunikat('Blokada postawiona'); return;
    }
    if (szablonStawiany) {   // v529: stawianie z katalogu (seryjnie: losowe odbicie i wielkość)
      const ob = postaw(szablonStawiany, w.x, w.y, { losowo: stawiajSeryjnie });
      zapamietajDodanie(ob);
      if (!stawiajSeryjnie) { szablonStawiany = null; zaznaczony = ob; aktywnaZakladka = 'obiekt'; }
      odswiezPanel(); return;
    }

    const blok = trafienieBlokady(w.x, w.y);
    if (blok) {
      zazBlok = blok; zaznaczony = null;
      drag = { kind: 'blok', b: blok, wx0: w.x, wy0: w.y, ox0: blok.x, oy0: blok.y };
      aktywnaZakladka = 'obiekt'; odswiezPanel(); return;
    }
    const traf = trafienieObiektu(w.x, w.y);
    zaznaczony = traf; zazBlok = null;
    if (traf) drag = { kind: 'move', ob: traf, wx0: w.x, wy0: w.y, ox0: traf.cur.x, oy0: traf.cur.y, przed: stanOb(traf) };   // v529: do historii dopiero, gdy naprawdę ruszył
    aktywnaZakladka = 'obiekt';
    odswiezPanel();
  }, true);

  window.addEventListener('mousemove', e => {
    if (!aktywny) return;
    const cvEl = naMapie(e) ? e.target : document.querySelector('canvas');
    const w = ekranNaSwiat(e.clientX, e.clientY, cvEl);
    mysz = w;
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
    } else if (drag.kind === 'blok') {
      drag.b.x = Math.round(drag.ox0 + (w.x - drag.wx0)); drag.b.y = Math.round(drag.oy0 + (w.y - drag.wy0)); drag.ruszyl = true;
    } else if (drag.kind === 'move') {
      drag.ruszyl = true;
      przesunObiekt(drag.ob, drag.ox0 + (w.x - drag.wx0), drag.oy0 + (w.y - drag.wy0));
      const xIn = ui && ui.querySelector('#edX');
      const yIn = ui && ui.querySelector('#edY');
      if (xIn) xIn.value = Math.round(drag.ob.cur.x);
      if (yIn) yIn.value = Math.round(drag.ob.cur.y);
    }
  }, true);

  window.addEventListener('mouseup', () => {
    const d = drag; drag = null;
    if (!d || !aktywny) return;
    if (d.kind === 'move' && d.ruszyl) { wHistorie({ ob: d.ob, stan: d.przed }); odswiezPanel(); }
    if (d.kind === 'blok' && d.ruszyl) { zapiszAuto(); odswiezPanel(); }
  }, true);

  window.addEventListener('wheel', e => {
    if (!aktywny || !naMapie(e)) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    ustawZoom(edZoom * (e.deltaY > 0 ? 0.9 : 1.12));
  }, { capture: true, passive: false });
}

const klawiszeKam = new Set();
let ostatniCzas = 0;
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

  // v529: wolna kamera (rysowanie.js celuje w window.__edytorKam), WSAD przesuwa widok; bohater stoi tam, gdzie był
  const t = performance.now(), dt = Math.min(0.05, ostatniCzas ? (t - ostatniCzas) / 1000 : 0); ostatniCzas = t;
  if (edKam && klawiszeKam.size) {
    const zz = (window.__ekran && window.__ekran.zz) || 1, v = 900 / zz * dt;
    const dx = (klawiszeKam.has('KeyD') ? 1 : 0) - (klawiszeKam.has('KeyA') ? 1 : 0), dy = (klawiszeKam.has('KeyS') ? 1 : 0) - (klawiszeKam.has('KeyW') ? 1 : 0);
    edKam = { x: Math.max(40, Math.min(SZER - 40, edKam.x + dx * v)), y: Math.max(80, Math.min(WYS - 40, edKam.y + dy * v)) };
  }
  if (edKam) window.__edytorKam = edKam;

  if (gra && gra.bohater) {
    gra.bohater.nietykalny = 2;   // v529 (Sal): bohatera nie ruszamy, stoi tam, gdzie był przed F8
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
