// Noc Najemnika — Moduł Głębi 2.5D v9 (Polana + Bagno)
// Poprawki v9:
// - twarde skalowanie kowadła (~64 px) z przeszukiwaniem także zagnieżdżonych kontenerów + diagnostyką w konsoli (bez fałszywego „udało się”)
// - twarda kolizja kowadła w RZECZY (r=22)
// - osadzony stos drewna bez lewitacji (ukośne błoto, tight AO, przednie kępki)
// - NOWOŚĆ: Y-sortowane iskry i żar z ogniska / kociołka (przelatują za i przed bohaterem)
// - NOWOŚĆ: reagujący na wiatr / bliskość bohatera oddech mgły i ciepłe smugi żaru na ziemi przy obozie
// - NOWOŚĆ: delikatne pierścienie mikro-fal przy palikach kładek i burcie łodzi na Bagnie (zero kresek!)
// Klawisz F6 przełącza PRZED / PO na żywo.

import { klatkaEdytorLive } from './edytor-live.js';   // v527: edytor map na żywo pod F8 (Ati/Sal, 19 XII)
import {
  ROZDZIAL, MAPA, WYSPY, KLADKI, OGNISKO, CHATA, CHATA_POLANY, CHATA_WIEDZMY,
  DRZEWA, LATARNIE, DROGA, KAPLICZKA_POLANY, SZER, WYS, glebia, RZECZY,
} from './swiat.js';
import { NOC_KURHANU, ZAKATKI, BUDOWLE, swiatPodstawy } from './swiat.js';
import { zbudujKurhan25D, klatkaKurhan25D } from './glebia25d_kurhan.js';   // v517: G4 Ati — głębia Kurhanu

const PERSP = 0.62;
const TAU = Math.PI * 2;
const AKTYWNA_MAPA = MAPA === 'polana' || MAPA === 'bagno';
const KURHAN = MAPA === 'kurhan';
const MA_KOWADLO = !!(ROZDZIAL && ROZDZIAL.rysunek && ROZDZIAL.rysunek.oboz && ROZDZIAL.rysunek.oboz.kowadlo);
const WYLACZ_STARTOWO = typeof location !== 'undefined' && (
  new URLSearchParams(location.search).has('bezglebi') ||
  new URLSearchParams(location.search).has('bezobrobki')
);

let stan = null;
let wlaczone = !WYLACZ_STARTOWO;
let czas = 0;
let ostMs = 0;
let powiadomienie = null;
let powiadomienieTimer = null;
let kowadloKol = null;
let drewnoOsadzone = [];
let kowadloLogowane = false;
let kowadloDebug = { znalezione: false, sciezka: null, szerPrzed: null, szerPo: null };

function pokazKomunikat(tekst) {
  if (typeof document === 'undefined') return;
  if (!powiadomienie) {
    const d = document.createElement('div');
    d.id = 'glebia25d-info';
    d.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99998;padding:6px 14px;border:1px solid rgba(180,155,110,0.45);border-radius:4px;background:rgba(12,10,9,0.88);color:#ebe3d5;font:600 13px/1.3 "Alegreya SC",Georgia,serif;letter-spacing:0.04em;pointer-events:none;transition:opacity 0.35s ease;box-shadow:0 4px 16px rgba(0,0,0,0.6)';
    document.body.appendChild(d);
    powiadomienie = d;
  }
  powiadomienie.textContent = tekst;
  powiadomienie.style.opacity = '1';
  clearTimeout(powiadomienieTimer);
  powiadomienieTimer = setTimeout(() => { if (powiadomienie) powiadomienie.style.opacity = '0'; }, 1900);
}

function rng(ziarno) {
  let q = ziarno | 0 || 1337;
  return () => {
    q = (q * 16807) % 2147483647;
    return (q - 1) / 2147483646;
  };
}

function znajdzKowadloRekurencyjnie(cont, kx, ky, sciezka = 'aktorzy', glebokosc = 0) {
  if (!cont || !cont.children || glebokosc > 4) return null;
  for (let i = 0; i < cont.children.length; i++) {
    const ch = cont.children[i];
    if (!ch) continue;
    const p = `${sciezka}[${i}]`;
    if (ch.texture) {
      const bt = ch.texture.baseTexture;
      const url = (bt && bt.resource && bt.resource.url) || '';
      const cid = (bt && bt.cacheId) || '';
      const poNazwie = url.includes('kowal-kowadlo') || cid.includes('kowal-kowadlo');
      const blisko = !ch.oswietl && Math.hypot((ch.x || 0) - kx, (ch.y || 0) - ky) < 32;
      const w = Math.abs(ch.width || 0);
      const h = Math.abs(ch.height || 0);
      if (poNazwie || (blisko && w >= 74 && w <= 170 && h >= 55 && h <= 170)) {
        return { sp: ch, sciezka: p, w, h };
      }
    }
    if (ch.children && ch.children.length) {
      const traf = znajdzKowadloRekurencyjnie(ch, kx, ky, p, glebokosc + 1);
      if (traf) return traf;
    }
  }
  return null;
}

function pilnujKowadla(aktorzy, swiat) {
  if (!MA_KOWADLO) return;
  const kow = ROZDZIAL.rysunek.oboz.kowadlo;
  const kx = OGNISKO.x + kow.dx;
  const ky = OGNISKO.y + kow.dy;

  if (!kowadloKol && Array.isArray(RZECZY)) {
    kowadloKol = { x: kx, y: ky - 8, promien: 22, _kowadloKolizja: true };
    RZECZY.push(kowadloKol);
  } else if (kowadloKol) {
    kowadloKol.x = kx;
    kowadloKol.y = ky - 8;
  }

  if (MAPA === 'kurhan') return;   // v571: Kowal i kowadło z wzorca A1 mają swój rozmiar (gra/kowal.js)
  let traf = znajdzKowadloRekurencyjnie(aktorzy, kx, ky, 'aktorzy');
  if (!traf && swiat) traf = znajdzKowadloRekurencyjnie(swiat, kx, ky, 'swiat');

  if (!traf) {
    kowadloDebug = { znalezione: false, sciezka: null, szerPrzed: null, szerPo: null, kx, ky };
    if (!kowadloLogowane) {
      kowadloLogowane = true;
      // K2 (Ati, 20 XII): na Kurhanie kowadło ma już docelowy rozmiar w kurhan.js (114), więc nie zaśmiecamy konsoli ostrzeżeniem
      if (MAPA !== 'kurhan') console.warn('[glebia25d] nie znaleziono sprite kowadła w drzewie PixiJS (kolizja RZECZY aktywna)', { kx, ky });
    }
    return;
  }

  const sp = traf.sp;
  const bt = sp.texture && sp.texture.baseTexture;
  if (bt && bt.valid === false) return;

  if (sp.__kowadloBazowaSzer == null) {
    sp.__kowadloBazowaSzer = Math.abs(sp.width) || 118;
    sp.__kowadloBazowaScaleX = sp.scale.x || 1;
    sp.__kowadloBazowaScaleY = sp.scale.y || 1;
    sp.__kowadloBazowaY = sp.y;
  }

  const docelSzer = 88;
  const ratio = docelSzer / sp.__kowadloBazowaSzer;
  const celX = sp.__kowadloBazowaScaleX * ratio;
  const celY = sp.__kowadloBazowaScaleY * ratio;

  if (Math.abs(sp.scale.x - celX) > 0.005) sp.scale.x = celX;
  if (Math.abs(sp.scale.y - celY) > 0.005) sp.scale.y = celY;
  const celPosY = sp.__kowadloBazowaY + 6;
  if (Math.abs(sp.y - celPosY) > 0.5) sp.y = celPosY;

  kowadloDebug = {
    znalezione: true,
    sciezka: traf.sciezka,
    szerPrzed: Math.round(sp.__kowadloBazowaSzer),
    szerPo: Math.round(Math.abs(sp.width)),
  };
  if (!kowadloLogowane) {
    kowadloLogowane = true;
    console.log('[glebia25d] kowadło przeskalowane:', kowadloDebug);
  }
}

function stworzPodlozeDrewna(P) {
  const c = document.createElement('canvas');
  c.width = 192; c.height = 128;
  const g = c.getContext('2d');
  const bagienne = MAPA === 'bagno';

  g.save();
  g.translate(94, 68);
  g.rotate(0.28);
  const mud = g.createRadialGradient(0, 0, 8, 0, 0, 62);
  mud.addColorStop(0, bagienne ? 'rgba(14,16,12,0.72)' : 'rgba(16,14,11,0.56)');
  mud.addColorStop(0.52, bagienne ? 'rgba(18,20,15,0.44)' : 'rgba(20,17,13,0.30)');
  mud.addColorStop(1, 'rgba(18,20,15,0)');
  g.save();
  g.scale(1.18, 0.48);
  g.fillStyle = mud;
  g.fillRect(-75, -75, 150, 150);
  g.restore();

  const ao = g.createRadialGradient(-2, 2, 4, -2, 2, 46);
  ao.addColorStop(0, 'rgba(3,5,4,0.88)');
  ao.addColorStop(0.55, 'rgba(4,6,5,0.58)');
  ao.addColorStop(1, 'rgba(4,6,5,0)');
  g.save();
  g.scale(1.12, 0.30);
  g.fillStyle = ao;
  g.fillRect(-60, -60, 120, 120);
  g.restore();
  g.restore();

  g.save();
  g.translate(110, 77);
  g.scale(1.35, 0.42);
  const przod = g.createRadialGradient(0, 0, 2, 0, 0, 22);
  przod.addColorStop(0, 'rgba(3,5,4,0.82)');
  przod.addColorStop(0.65, 'rgba(4,6,5,0.40)');
  przod.addColorStop(1, 'rgba(4,6,5,0)');
  g.fillStyle = przod;
  g.fillRect(-30, -30, 60, 60);
  g.restore();

  return P.Texture.from(c);
}

function stworzKepkiDrewna(P) {
  const c = document.createElement('canvas');
  c.width = 144; c.height = 96;
  const g = c.getContext('2d');
  const bagienne = MAPA === 'bagno';
  const kolWyp = bagienne ? 'rgba(54,60,44,0.92)' : 'rgba(64,58,42,0.88)';
  const kolJas = bagienne ? 'rgba(76,84,62,0.72)' : 'rgba(84,76,56,0.68)';
  const kolTusz = 'rgba(8,10,8,0.94)';

  const rysujZdzblo = (x0, y0, dx, dy, grub) => {
    const mx = x0 + dx * 0.45, my = y0 + dy * 0.55 - 2;
    g.lineCap = 'round';
    g.strokeStyle = kolTusz;
    g.lineWidth = grub + 2.2;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x0 + dx, y0 + dy); g.stroke();
    g.strokeStyle = kolWyp;
    g.lineWidth = grub;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx, my, x0 + dx, y0 + dy); g.stroke();
  };

  const grudki = [
    [44, 62, 7.5, 3.2], [56, 66, 6.0, 2.8], [72, 71, 8.5, 3.5], [90, 74, 7.0, 3.0], [102, 72, 5.5, 2.6],
  ];
  for (const [gx, gy, rx, ry] of grudki) {
    g.fillStyle = kolTusz;
    g.beginPath(); g.ellipse(gx, gy, rx + 1.2, ry + 1.0, 0.15, 0, TAU); g.fill();
    g.fillStyle = bagienne ? 'rgba(34,38,28,0.92)' : 'rgba(42,36,28,0.88)';
    g.beginPath(); g.ellipse(gx, gy - 0.5, rx, ry, 0.15, 0, TAU); g.fill();
  }

  for (const [x0, y0, dx, dy, grub] of [
    [41, 63, -8, -11, 1.8], [45, 64, -3, -14, 2.0], [49, 65, 3, -10, 1.7], [55, 67, -2, -9, 1.6],
    [68, 72, -5, -11, 1.8], [73, 73, 1, -13, 2.0], [77, 73, 6, -9, 1.6],
    [96, 74, -2, -10, 1.7], [101, 73, 5, -12, 1.9], [105, 72, 9, -8, 1.5],
  ]) rysujZdzblo(x0, y0, dx, dy, grub);

  g.strokeStyle = kolJas;
  g.lineWidth = 1.0;
  g.beginPath();
  g.moveTo(45, 58); g.lineTo(42, 51);
  g.moveTo(73, 67); g.lineTo(74, 61);
  g.moveTo(101, 67); g.lineTo(105, 62);
  g.stroke();

  return P.Texture.from(c);
}

function osadzDrewno(P, swiat, aktorzy, aktorzyIdx) {
  if (!Array.isArray(RZECZY) || !swiat || !aktorzy) return;
  const stosy = RZECZY.filter(r => r && r.rys === 'drewno');
  if (!stosy.length) return;

  const texPodloze = stworzPodlozeDrewna(P);
  const texKepki = stworzKepkiDrewna(P);
  const podC = new P.Container();
  swiat.addChildAt(podC, aktorzyIdx);

  for (const r of stosy) {
    if (r.cien) r.cien.visible = false;
    for (let i = 0; i < aktorzyIdx; i++) {
      const warstwa = swiat.children[i];
      if (!warstwa || !warstwa.children || warstwa === podC) continue;
      for (const ch of warstwa.children) {
        if (!ch || !ch.texture || ch === r.sp) continue;
        if (Math.hypot(ch.x - r.x, ch.y - r.y) <= 9 && ch.width > 20 && ch.width < 150 && ch.height < ch.width * 0.65) {
          ch.alpha *= 0.14;
        }
      }
    }
    if (r.sp) { r.sp.y = r.y + 3; r.sp.zIndex = r.y; }
    const skala = (r.szer || 78) / 78;
    const znakX = r.lustro ? -1 : 1;

    const pod = new P.Sprite(texPodloze);
    pod.anchor.set(0.5, 0.56);
    pod.scale.set(skala * znakX, skala);
    pod.position.set(r.x, r.y - 2);
    podC.addChild(pod);

    const kepki = new P.Sprite(texKepki);
    kepki.anchor.set(0.5, 0.76);
    kepki.scale.set(skala * znakX, skala);
    kepki.position.set(r.x, r.y + 4);
    kepki.zIndex = r.y + 4;
    aktorzy.addChild(kepki);

    drewnoOsadzone.push({ r, pod, kepki });
  }
}

function pilnujDrewna() {
  for (const d of drewnoOsadzone) {
    const r = d.r;
    if (r.cien && r.cien.visible) r.cien.visible = false;
    if (r.sp) {
      const celY = r.y + 3;
      if (Math.abs(r.sp.y - celY) > 0.5) r.sp.y = celY;
      r.sp.zIndex = r.y;
    }
    d.pod.position.set(r.x, r.y - 2);
    d.kepki.position.set(r.x, r.y + 4);
    d.kepki.zIndex = r.y + 4;
  }
}

function stworzTekstureMgly(P, ziarno) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const g = c.getContext('2d');
  const l = rng(ziarno);
  for (let i = 0; i < 18; i++) {
    const x = 44 + l() * 168, y = 26 + l() * 44, r = 24 + l() * 34;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.34)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.14)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 96);
  }
  g.globalCompositeOperation = 'destination-in';
  const m = g.createRadialGradient(128, 48, 16, 128, 48, 124);
  m.addColorStop(0, 'rgba(255,255,255,1)');
  m.addColorStop(0.65, 'rgba(255,255,255,0.7)');
  m.addColorStop(1, 'rgba(255,255,255,0)');
  g.save(); g.translate(128, 48); g.scale(1, 96 / 256); g.translate(-128, -48);
  g.fillStyle = m; g.fillRect(0, -140, 256, 400); g.restore();
  return P.Texture.from(c);
}

function stworzTekstureRozlaniaSwiatla(P) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 62, 6, 128, 118, 118);
  gr.addColorStop(0, 'rgba(245,175,92,0.52)');
  gr.addColorStop(0.32, 'rgba(232,148,68,0.28)');
  gr.addColorStop(0.68, 'rgba(205,118,46,0.09)');
  gr.addColorStop(1, 'rgba(180,95,30,0)');
  g.save(); g.translate(128, 118); g.scale(1.08, 0.92); g.translate(-128, -118);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.restore();
  g.globalCompositeOperation = 'destination-in';
  const gv = g.createLinearGradient(0, 0, 0, 256);
  gv.addColorStop(0, 'rgba(255,255,255,0)');
  gv.addColorStop(0.18, 'rgba(255,255,255,0.85)');
  gv.addColorStop(0.55, 'rgba(255,255,255,1)');
  gv.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gv; g.fillRect(0, 0, 256, 256);
  return P.Texture.from(c);
}

function stworzTeksturePromieniaKsiezyca(P) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, 'rgba(185,208,232,0)');
  gr.addColorStop(0.18, 'rgba(185,208,232,0.52)');
  gr.addColorStop(0.62, 'rgba(165,190,218,0.24)');
  gr.addColorStop(1, 'rgba(150,175,205,0)');
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(64, 0); g.lineTo(192, 0); g.lineTo(248, 512); g.lineTo(8, 512); g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-in';
  const gh = g.createLinearGradient(0, 0, 256, 0);
  gh.addColorStop(0, 'rgba(255,255,255,0)'); gh.addColorStop(0.30, 'rgba(255,255,255,1)');
  gh.addColorStop(0.70, 'rgba(255,255,255,1)'); gh.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gh; g.fillRect(0, 0, 256, 512);
  return P.Texture.from(c);
}

function stworzTekstureKropki(P) {
  const c = document.createElement('canvas');
  c.width = 32; c.height = 32;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 15);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.42, 'rgba(255,255,255,0.55)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  return P.Texture.from(c);
}

function stworzTekstureKaluzy(P, ziarno) {
  const c = document.createElement('canvas');
  c.width = 160; c.height = 96;
  const g = c.getContext('2d');
  const l = rng(ziarno);
  for (let i = 0; i < 6; i++) {
    const x = 42 + l() * 76, y = 30 + l() * 36, r = 22 + l() * 20;
    const gr = g.createRadialGradient(x, y, 2, x, y, r);
    gr.addColorStop(0, 'rgba(12,11,9,0.44)'); gr.addColorStop(0.65, 'rgba(14,13,11,0.22)'); gr.addColorStop(1, 'rgba(14,13,11,0)');
    g.save(); g.translate(x, y); g.scale(1.35, 0.62); g.translate(-x, -y);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  for (let i = 0; i < 4; i++) {
    const x = 52 + l() * 56, y = 36 + l() * 24, r = 15 + l() * 14;
    const gr = g.createRadialGradient(x, y, 2, x, y, r);
    gr.addColorStop(0, 'rgba(20,24,27,0.55)'); gr.addColorStop(0.7, 'rgba(18,21,23,0.34)'); gr.addColorStop(1, 'rgba(18,21,23,0)');
    g.save(); g.translate(x, y); g.scale(1.45, 0.58); g.translate(-x, -y);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  }
  return P.Texture.from(c);
}

function stworzKafelCieniKoron(P) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  const l = rng(9012);
  for (let i = 0; i < 46; i++) {
    const x = l() * 512, y = l() * 512, rx = 38 + l() * 72, ry = rx * (0.48 + l() * 0.25);
    const a = 0.12 + l() * 0.16;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
      if (x + ox < -rx || x + ox > 512 + rx || y + oy < -ry || y + oy > 512 + ry) continue;
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rx);
      gr.addColorStop(0, `rgba(4,7,11,${a})`); gr.addColorStop(0.65, `rgba(4,7,11,${a * 0.45})`); gr.addColorStop(1, 'rgba(4,7,11,0)');
      g.save(); g.translate(x + ox, y + oy); g.scale(1, ry / rx); g.translate(-(x + ox), -(y + oy));
      g.fillStyle = gr; g.fillRect(x + ox - rx, y + oy - rx, rx * 2, rx * 2); g.restore();
    }
  }
  return P.Texture.from(c);
}

function stworzGalazPolany(P, ziarno) {
  const c = document.createElement('canvas');
  c.width = 340; c.height = 220;
  const g = c.getContext('2d');
  const l = rng(ziarno);
  g.filter = 'blur(2px)';
  g.strokeStyle = 'rgba(4,6,7,0.92)';
  g.lineCap = 'round';
  g.lineWidth = 8;
  g.beginPath(); g.moveTo(0, 128); g.quadraticCurveTo(145, 92, 315, 140); g.stroke();
  for (let i = 0; i < 20; i++) {
    const t = 0.08 + (i / 20) * 0.88;
    const px = t * 308, py = 122 + Math.sin(t * 3.1) * 15, len = 34 + l() * 52;
    const ang = (i % 2 ? 0.65 : -0.65) + (l() - 0.5) * 0.5;
    g.lineWidth = 2.8 + l() * 2.4;
    g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len); g.stroke();
  }
  return P.Texture.from(c);
}

function rysujCienOdSwiatla(g, ax, ay, promienBazy, dlugosc, lx, ly, zasieg, moc, drganie) {
  const dx = ax - lx, dy = ay - ly;
  const dist = Math.hypot(dx, dy / PERSP);
  if (dist < 18 || dist > zasieg) return;
  const q = 1 - dist / zasieg;
  const alfa = q * q * moc;
  if (alfa < 0.015) return;
  const inv = 1 / (Math.hypot(dx, dy) || 1);
  const ux = dx * inv, uy = dy * inv, nx = -uy, ny = ux;
  const L = dlugosc * (0.68 + 0.62 * (dist / zasieg)) * (1 + drganie * 0.07);
  const w0 = promienBazy * 0.72, w1 = promienBazy * 1.18;
  const ex = ax + ux * L, ey = ay + uy * L * (0.72 + 0.28 * PERSP);

  g.beginFill(0x040507, alfa * 0.42);
  g.drawPolygon([
    ax + nx * (w0 * 1.25), ay + ny * (w0 * 1.25) * PERSP,
    ex + nx * (w1 * 1.35), ey + ny * (w1 * 1.35) * PERSP,
    ex - nx * (w1 * 1.35), ey - ny * (w1 * 1.35) * PERSP,
    ax - nx * (w0 * 1.25), ay - ny * (w0 * 1.25) * PERSP,
  ]);
  g.endFill();

  g.beginFill(0x030406, alfa * 0.68);
  g.drawPolygon([
    ax + nx * w0, ay + ny * w0 * PERSP,
    ax + ux * (L * 0.72) + nx * (w1 * 0.85), ay + uy * (L * 0.72) * (0.72 + 0.28 * PERSP) + ny * (w1 * 0.85) * PERSP,
    ax + ux * (L * 0.72) - nx * (w1 * 0.85), ay + uy * (L * 0.72) * (0.72 + 0.28 * PERSP) - ny * (w1 * 0.85) * PERSP,
    ax - nx * w0, ay - ny * w0 * PERSP,
  ]);
  g.endFill();
}

function zbudujDnoBagna(P, wodaG, kladkiIdx) {
  const cont = new P.Container();
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'); const l = rng(4411);
  for (let i = 0; i < 32; i++) {
    const x = l() * 512, y = l() * 512, rx = 26 + l() * 64, ry = rx * (0.50 + l() * 0.25), a = 0.22 + l() * 0.24;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
      if (x + ox < -rx || x + ox > 512 + rx || y + oy < -ry || y + oy > 512 + ry) continue;
      const gr = g.createRadialGradient(x + ox, y + oy, 2, x + ox, y + oy, rx);
      gr.addColorStop(0, `rgba(3,9,8,${a})`); gr.addColorStop(0.55, `rgba(7,16,14,${a * 0.45})`); gr.addColorStop(1, 'rgba(7,16,14,0)');
      g.save(); g.translate(x + ox, y + oy); g.scale(1, ry / rx); g.translate(-(x + ox), -(y + oy));
      g.fillStyle = gr; g.fillRect(x + ox - rx, y + oy - rx, rx * 2, rx * 2); g.restore();
    }
  }
  const dno = new P.TilingSprite(P.Texture.from(c), SZER, WYS);
  dno.tileScale.set(1.35); dno.alpha = 0.15;   // v516 (spec. Atiego G3: dno za bardzo „CG”): było tileScale 0,92 i alfa 0,56
  const K = 10, mw = Math.ceil(SZER / K), mh = Math.ceil(WYS / K);
  const mc = document.createElement('canvas'); mc.width = mw; mc.height = mh;
  const mg = mc.getContext('2d'), im = mg.createImageData(mw, mh), dd = im.data;
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    const gl = glebia(x * K + K * 0.5, y * K + K * 0.5);
    const a = Math.max(0, Math.min(1, (gl - 0.18) / 0.55));
    const i4 = (y * mw + x) * 4;
    dd[i4] = dd[i4 + 1] = dd[i4 + 2] = 255; dd[i4 + 3] = Math.round(a * a * 255);
  }
  mg.putImageData(im, 0, 0);
  const maska = new P.Sprite(P.Texture.from(mc)); maska.scale.set(K);
  dno.mask = maska;
  cont.addChild(maska, dno);
  wodaG.addChildAt(cont, kladkiIdx);
  return { cont, dno };
}

function zbudujPaleKladek(P, wodaG, kladkiIdx) {
  const g = new P.Graphics();
  const pale = [];
  for (const k of KLADKI) {
    const dx = k.b.x - k.a.x, dy = k.b.y - k.a.y, L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L, nx = -uy, ny = ux, w = k.szer * 0.95;
    g.beginFill(0x020607, 0.42);
    g.drawPolygon([
      k.a.x + nx * w + 5, k.a.y + ny * w * PERSP + 17, k.b.x + nx * w + 5, k.b.y + ny * w * PERSP + 17,
      k.b.x - nx * w + 5, k.b.y - ny * w * PERSP + 17, k.a.x - nx * w + 5, k.a.y - ny * w * PERSP + 17,
    ]);
    g.endFill();
    const ile = Math.max(2, Math.floor(L / 78));
    for (let i = 1; i < ile; i++) {
      const f = i / ile, cx = k.a.x + dx * f, cy = k.a.y + dy * f;
      for (const sgn of [-1, 1]) {
        const px = cx + nx * (w * 0.92) * sgn, py = cy + ny * (w * 0.92) * PERSP * sgn;
        if (glebia(px, py + 8) < 0.08) continue;
        g.beginFill(0x030809, 0.65); g.drawEllipse(px, py + 12, 9, 4); g.endFill();
        g.beginFill(0x201a14, 0.94); g.drawRect(px - 3.4, py + 1, 6.8, 11); g.endFill();
        pale.push({ x: px, y: py + 12, faza: px * 0.05 + py * 0.03 });
      }
    }
  }
  wodaG.addChildAt(g, kladkiIdx);
  return { g, pale };
}

function zbudujKaluzePolany(P, swiat, idx) {
  const cont = new P.Container(), flashG = new P.Graphics(), l = rng(3141), kaluze = [];
  const texK = [stworzTekstureKaluzy(P, 501), stworzTekstureKaluzy(P, 502)];
  const kandydaci = [];
  if (DROGA && DROGA.length >= 4) {
    let dyst = 240;
    for (let i = 1; i < DROGA.length; i++) {
      const p0 = DROGA[i - 1], p1 = DROGA[i];
      if (!p0 || !p1) continue;
      dyst += Math.hypot(p1.x - p0.x, p1.y - p0.y);
      if (dyst < 480) continue;
      dyst = 0;
      const mx = p1.x + (l() - 0.5) * 28, my = p1.y + (l() - 0.5) * 14;
      if (my < 180 || my > WYS - 220) continue;
      if (Math.hypot(mx - OGNISKO.x, my - OGNISKO.y) < 310) continue;
      if (CHATA && CHATA.drzwi && Math.hypot(mx - CHATA.drzwi.x, my - CHATA.drzwi.y) < 230) continue;
      kandydaci.push({ x: mx, y: my, rx: 32 + l() * 14, ry: 13 + l() * 5, rot: (l() - 0.5) * 0.35 });
      if (kandydaci.length >= 4) break;
    }
  }
  if (KAPLICZKA_POLANY && !KAPLICZKA_POLANY.wzorzec) kandydaci.push({ x: KAPLICZKA_POLANY.x + 56, y: KAPLICZKA_POLANY.y + 38, rx: 34, ry: 14, rot: -0.15 });
  for (let i = 0; i < kandydaci.length; i++) {
    const k = kandydaci[i]; kaluze.push(k);
    const sp = new P.Sprite(texK[i % texK.length]);
    sp.anchor.set(0.5); sp.position.set(k.x, k.y);
    sp.width = k.rx * 2.5; sp.height = k.ry * 2.5; sp.rotation = k.rot; sp.alpha = 0.85;
    cont.addChild(sp);
  }
  cont.addChild(flashG);
  swiat.addChildAt(cont, idx);
  return { cont, flashG, kaluze, kregi: [], blysk: 0 };
}

function zastosujPerspektyweLasu(aktorzy) {
  const zmienione = [], CX = 1600, CY = 1260, RX = 920, RY = 660;
  const mapaDrzew = new Map();
  for (const d of DRZEWA) mapaDrzew.set(`${Math.round(d.x)}_${Math.round(d.y)}`, d);
  for (const sp of aktorzy.children) {
    if (!sp || !sp.texture || sp.oswietl) continue;
    const d = mapaDrzew.get(`${Math.round(sp.x)}_${Math.round(sp.y)}`);
    if (!d || d.niski) continue;
    const elDist = Math.hypot((d.x - CX) / RX, (d.y - CY) / RY);
    if (elDist <= 0.92) continue;
    const q = Math.min(1, (elDist - 0.92) / 0.52);
    const staryTint = sp.tint ?? 0xffffff;
    const r = Math.round(((staryTint >> 16) & 255) * (1 - 0.34 * q));
    const g = Math.round(((staryTint >> 8) & 255) * (1 - 0.28 * q));
    const b = Math.round((staryTint & 255) * (1 - 0.16 * q));
    const nowyTint = (r << 16) | (g << 8) | b;
    zmienione.push({ sp, staryTint, nowyTint });
    if (wlaczone) sp.tint = nowyTint;
  }
  return zmienione;
}

// v521 (Sal): „wkopanie” drzew z Bagna w podłoże (Bagno i Kurhan). Ciasny cień mułu tuż przy nasadzie korzeni
// (bez wielkiej plamy pod koroną) + 2–3 kępki trawy przed końcówkami korzeni, które w Y-sortingu zasłaniają przejście korzeń → ziemia.
const wkopObiekty = [];
let wkopZrobione = 0;
function wkopDrzewo(P, warstwaPod, warstwaY, d, kepki) {
  const w = d.w || 240;
  if (!d.bezCienia) {   // v522: martwe drzewa Kurhanu mają już swój cień, dostają tylko kępki
  const cien = new P.Graphics();
  cien.beginFill(0x0d0e0a, 0.45);
  cien.drawEllipse(0, 0, w * 0.375, Math.max(8, Math.min(11, w * 0.04)));
  cien.endFill();
  cien.position.set(d.x, d.y - 4);
  cien.visible = wlaczone;
  warstwaPod.addChild(cien); wkopObiekty.push(cien);
  }
  if (!kepki || !kepki.length) return;
  const seed = Math.abs(Math.imul(d.x | 0, 73856093) ^ Math.imul(d.y | 0, 19349663));
  const ile = 2 + (seed % 2);
  for (let i = 0; i < ile; i++) {
    const h = (seed >> (i * 5)) & 255, kt = kepki[h % kepki.length];
    const kepka = new P.Sprite(kt.t);
    kepka.anchor.set(kt.ax, kt.ay);
    const ox = ((i / (ile - 1 || 1)) - 0.5) * w * 0.55 + ((h % 19) - 9);
    const oy = 4 + (h % 7);
    const sk = (52 * (0.75 + (h % 30) / 100)) / kt.w;
    kepka.scale.set(h & 1 ? -sk : sk, sk);
    kepka.position.set(d.x + ox, d.y + oy);
    kepka.zIndex = d.y + oy;
    kepka.tint = d.tint || 0x8a8e86;
    kepka.visible = wlaczone;
    warstwaY.addChild(kepka); wkopObiekty.push(kepka);
  }
}
function wkopNoweDrzewa(P, warstwaPod, warstwaY) {   // drzewa Bagna wczytują się asynchronicznie, więc dokładamy nowe co klatkę
  const L = window.__drzewaWkop;
  if (!L || !warstwaPod || !warstwaY) return;
  while (wkopZrobione < L.length) { try { wkopDrzewo(P, warstwaPod, warstwaY, L[wkopZrobione], window.__teksturyKepek); } catch (e) {} wkopZrobione++; }
}

// v520 (Sal): punkty dla G4 Kurhanu — twarde cienie kontaktowe (nagrobki, murki, kapliczki, drzewa z Bagna) i światła zniczy/latarni do pyłków
function daneKurhanu() {
  const ao = [], swiatla = [];
  const cm = (ZAKATKI || []).find(z => z.id === 'cmentarz');
  if (cm) for (const k of cm.kamienie || []) {
    const sk = k.sk || 1, x = cm.x + k.dx, y = cm.y + k.dy;
    if (k.typ === 'kamienny') { ao.push({ x, y: y + 2, rx: 30 * sk, ry: 7 * sk, alfa: 0.44 }); swiatla.push({ x: x - (k.fl || 1) * 112 * sk * 0.16, y: y - 112 * sk * 0.30 + 12, r: 22 }); }
    else if (k.typ) ao.push({ x, y: y + 3, rx: 38 * sk, ry: 8 * sk, alfa: 0.4 });
    else ao.push({ x, y: y + 2, rx: (k.w || 28) * 0.55, ry: 6, alfa: 0.4 });
  }
  for (const b of BUDOWLE || []) {
    if (b.rys === 'mur-prosty' || b.rys === 'mur-wyrwa') {
      try { for (const w of swiatPodstawy(b)) ao.push({ pkt: w.map(q => ({ x: q.x, y: q.y + 5 })), alfa: 0.38 }); } catch (e) {}   // podstawa muru przesunięta o 5 w dół: spod muru wystaje wąski pas cienia
    } else if (b.rys === 'kapliczka') ao.push({ x: b.x, y: b.y + 2, rx: b.szer * 0.34, ry: 7, alfa: 0.44 });
    else if (b.rys === 'latarnia') swiatla.push({ x: b.x, y: b.y - b.szer * (b.h || 1) * 0.78 + 20, r: 26 });
  }
  swiatla.push({ x: 5285, y: 3845, r: 18 }, { x: 5322, y: 3856, r: 18 });   // świece na ołtarzu w ruinach kaplicy
  return { ao, swiatla };
}

function dodajF6() {
  if (typeof addEventListener === 'undefined' || window.__glebia25dKey) return;
  window.__glebia25dKey = true;
  addEventListener('keydown', e => {
    if (e.code !== 'F6' || e.repeat) return;
    e.preventDefault();
    wlaczone = !wlaczone;
    for (const o of wkopObiekty) o.visible = wlaczone;   // v521
    if (stan && !stan.tylkoKowadlo) {
      for (const w of stan.warstwyDoPrzelaczania) w.visible = wlaczone;
      for (const t of stan.drzewaTint) t.sp.tint = wlaczone ? t.nowyTint : t.staryTint;
    }
    if (AKTYWNA_MAPA && typeof window.__pochyl === 'function') window.__pochyl(wlaczone ? 1.85 : 1.0);
    pokazKomunikat(wlaczone ? 'Głębia 2.5D v9: WŁĄCZONA (F6)' : 'Głębia 2.5D v9: WYŁĄCZONA (F6)');
  });
}

function inicjalizuj() {
  if ((!AKTYWNA_MAPA && !MA_KOWADLO && !KURHAN) || typeof window === 'undefined') return false;
  const P = window.PIXI, nad = window.__warstwaTestu;
  if (!P || !nad || !nad.parent) return false;
  const scena = nad.parent, swiat = scena.children[0];
  if (!swiat || !swiat.children || swiat.children.length < 8) return false;
  const aktorzyIdx = swiat.children.findIndex(c => c && c.sortableChildren === true);
  if (aktorzyIdx < 0) return false;
  const aktorzy = swiat.children[aktorzyIdx];

  pilnujKowadla(aktorzy, swiat);
  osadzDrewno(P, swiat, aktorzy, aktorzyIdx);

  if (!AKTYWNA_MAPA) {
    stan = { aktorzy, swiat, tylkoKowadlo: true };
    if (KURHAN) {   // v517: G4 — cienie bram (ziemia pod aktorami), fale/nurt (woda), iskry/opary/mgła (Y-sort)
      try {
        const ziemiaK = new P.Container(); swiat.addChildAt(ziemiaK, swiat.children.indexOf(aktorzy));
        const przodK = new P.Container(); swiat.addChildAt(przodK, swiat.children.indexOf(aktorzy) + 1);   // v520: pył nad bohaterem
        stan.wkopPod = ziemiaK; stan.wkopY = aktorzy;
        stan.kurhan = zbudujKurhan25D(P, { ziemia: ziemiaK, woda: swiat.children[5] || ziemiaK, aktorzy, przod: przodK }, daneKurhanu());
        dodajF6();
        console.log('[glebia25d] G4 aktywna na Kurhanie (F6 PRZED/PO)');
      } catch (e) { console.warn('[glebia25d] G4 Kurhan:', e); }
    }
    return true;
  }

  const aktorzyIdxPo = swiat.children.indexOf(aktorzy);
  const wkopPodB = new P.Container(); swiat.addChildAt(wkopPodB, swiat.children.indexOf(aktorzy));   // v521: cienie przy nasadach drzew Bagna
  const wodaG = swiat.children[5], blaski = nad.children[2] || nad;
  const texMgly = [stworzTekstureMgly(P, 101), stworzTekstureMgly(P, 202)];
  const texKropka = stworzTekstureKropki(P);

  const statyczneCienie = [], pochodniePolany = [];
  for (const r of RZECZY || []) {
    if (r._kowadloKolizja) continue;
    if (r.rys === 'pochodnia' || r.swiatlo) pochodniePolany.push({ x: r.x, y: r.y });
    else if (r.rys === 'beczka') statyczneCienie.push({ x: r.x, y: r.y, r: 19, dl: 44 });
    else if (r.rys === 'drewno') statyczneCienie.push({ x: r.x, y: r.y - 2, r: 24, dl: 40 });
  }
  if (MAPA === 'polana') {
    statyczneCienie.push(
      { x: OGNISKO.x - 190, y: OGNISKO.y + 60, r: 22, dl: 36 },
      { x: OGNISKO.x + 118, y: OGNISKO.y - 62, r: 24, dl: 46 },
      { x: OGNISKO.x + 175, y: OGNISKO.y + 70, r: 18, dl: 30 },
    );
  } else if (MAPA === 'bagno' && ROZDZIAL && ROZDZIAL.rysunek && ROZDZIAL.rysunek.oboz) {
    const ob = ROZDZIAL.rysunek.oboz;
    if (ob.pien) statyczneCienie.push({ x: OGNISKO.x + ob.pien.dx, y: OGNISKO.y + ob.pien.dy, r: 22, dl: 36 });
    if (ob.kowadlo) statyczneCienie.push({ x: OGNISKO.x + ob.kowadlo.dx, y: OGNISKO.y + ob.kowadlo.dy - 6, r: 18, dl: 30 });
  }

  const s = {
    P, scena, swiat, nad, aktorzy, wodaG, blaski,
    warstwyDoPrzelaczania: [], mgly: [], przodGalezie: [], przodPyly: [], promienieKsiezyca: [],
    drzewaTint: [], koronyCien: null, kaluzePolany: null, snopyChaty: null, krawedzieOgnia: [],
    pylkiSnopu: [], cienieOgniaG: null, statyczneCienie, pochodniePolany,
    dnoBagna: null, odbiciaBagnaG: null, drzewaBrzegBagna: [], paleBagna: [], iskry: [],
  };

  // 0. Dynamiczne cienie + mikro-AO obozu
  const cg = new P.Graphics(); cg.visible = wlaczone;
  swiat.addChildAt(cg, aktorzyIdxPo); s.cienieOgniaG = cg; s.warstwyDoPrzelaczania.push(cg);

  // 1. Niska mgła Y-sortowana
  {
    const l = rng(MAPA === 'bagno' ? 7701 : 5501), ile = MAPA === 'bagno' ? 62 : 56;
    const kolor = MAPA === 'bagno' ? 0x9ab3a6 : 0xb2c0d0;
    for (let i = 0; i < ile; i++) {
      const x = 140 + l() * (SZER - 280), y = 180 + l() * (WYS - 300);
      const dOg = Math.hypot(x - OGNISKO.x, (y - OGNISKO.y) * 1.3);
      if (MAPA === 'polana' && dOg < 220 && l() < 0.72) continue;
      const sp = new P.Sprite(texMgly[i % 2]);
      sp.anchor.set(0.5, 0.72); const w = (MAPA === 'bagno' ? 360 : 400) + l() * 340;
      sp.width = w; sp.height = w * (0.20 + l() * 0.07); sp.tint = kolor;
      sp.position.set(x, y); sp.zIndex = y; sp.alpha = 0; sp.visible = wlaczone;
      aktorzy.addChild(sp); s.warstwyDoPrzelaczania.push(sp);
      s.mgly.push({ sp, x0: x, y, amp: 55 + l() * 85, v: (0.045 + l() * 0.055) * (i % 2 ? 1 : -1), faza: l() * TAU, aBaz: (MAPA === 'bagno' ? 0.28 : 0.23) + l() * 0.14 });
    }
  }

  // 1b. NOWOŚĆ: Y-sortowane iskry / żar z ogniska i kociołka (przelatują przed i za bohaterem)
  {
    const l = rng(3399);
    const zrodlaIskier = [
      { x: OGNISKO.x, y: OGNISKO.y - 10, spreadX: 34, maxH: 135, tint: 0xffa848, a: 0.75 },
      { x: OGNISKO.x + 114, y: OGNISKO.y - 68, spreadX: 22, maxH: 72, tint: 0xff8c38, a: 0.55 },
    ];
    for (let i = 0; i < 18; i++) {
      const z = zrodlaIskier[i % zrodlaIskier.length];
      const sp = new P.Sprite(texKropka);
      sp.anchor.set(0.5); sp.blendMode = P.BLEND_MODES.ADD; sp.tint = z.tint;
      const sz = 2.4 + l() * 3.2; sp.width = sp.height = sz; sp.visible = wlaczone;
      aktorzy.addChild(sp); s.warstwyDoPrzelaczania.push(sp);
      s.iskry.push({ sp, z, t: l() * 4, dur: 1.8 + l() * 2.1, ox: (l() - 0.5) * z.spreadX, drift: (l() - 0.5) * 42, aMax: z.a * (0.6 + l() * 0.4) });
    }
  }

  // 2. Pierwszy plan
  {
    const przod25 = new P.Container(); przod25.visible = wlaczone; const l = rng(6123);
    if (MAPA === 'polana') {
      const texProm = stworzTeksturePromieniaKsiezyca(P);
      for (const [i, pc] of [[0.22, -0.34, 290, 1.35, 0.045], [0.58, -0.32, 340, 1.42, 0.050], [0.86, -0.35, 260, 1.30, 0.040]].entries()) {
        const sp = new P.Sprite(texProm); sp.anchor.set(0.5, 0); sp.blendMode = P.BLEND_MODES.ADD; sp.tint = 0xadc2dc; sp.rotation = pc[1];
        przod25.addChild(sp); s.promienieKsiezyca.push({ sp, bx: pc[0], rot: pc[1], w: pc[2], h: pc[3], a: pc[4], faza: i * 2.1 });
      }
      const tGal = stworzGalazPolany(P, 404);
      for (const p of [
        { bx: 0.02, by: 0.05, sx: 1.15, sy: 0.95, rot: 0.16 }, { bx: 0.98, by: 0.06, sx: -1.15, sy: 0.95, rot: -0.18 },
        { bx: 0.04, by: 0.95, sx: 1.25, sy: -0.92, rot: -0.08 }, { bx: 0.96, by: 0.95, sx: -1.25, sy: -0.92, rot: 0.08 },
      ]) {
        const sp = new P.Sprite(tGal); sp.anchor.set(0.10, 0.5); sp.scale.set(p.sx, p.sy); sp.rotation = p.rot; sp.alpha = 0.54;
        przod25.addChild(sp); s.przodGalezie.push({ sp, ...p, faza: l() * TAU });
      }
    }
    for (let i = 0; i < 26; i++) {
      const sp = new P.Sprite(texKropka); sp.anchor.set(0.5); sp.blendMode = P.BLEND_MODES.ADD;
      sp.tint = MAPA === 'bagno' ? (i % 3 === 0 ? 0x90e8b8 : 0xc0d4c8) : (i % 2 === 0 ? 0xffbe6b : 0xdad0be);
      const sz = 3.0 + l() * 4.5; sp.width = sp.height = sz; przod25.addChild(sp);
      s.przodPyly.push({ sp, x: l() * SZER, y: l() * WYS, vx: -14 - l() * 20, vy: MAPA === 'bagno' ? (l() - 0.5) * 11 : -11 - l() * 16, faza: l() * TAU, aBaz: 0.24 + l() * 0.28 });
    }
    scena.addChildAt(przod25, Math.max(0, scena.children.length - 1));
    s.przod25 = przod25; s.warstwyDoPrzelaczania.push(przod25);
  }

  // 3. POLANA
  if (MAPA === 'polana') {
    s.drzewaTint = zastosujPerspektyweLasu(aktorzy);
    {
      const korC = new P.Container(); korC.visible = wlaczone;
      const tile = new P.TilingSprite(stworzKafelCieniKoron(P), SZER, WYS); tile.tileScale.set(1.15, 1.15 * PERSP); tile.alpha = 0.68;
      const mc = document.createElement('canvas'); mc.width = 256; mc.height = 192;
      const mg = mc.getContext('2d'); mg.fillStyle = '#fff'; mg.fillRect(0, 0, 256, 192);
      mg.globalCompositeOperation = 'destination-out';
      const cx = (1520 / SZER) * 256, cy = (1280 / WYS) * 192;
      const gr = mg.createRadialGradient(cx, cy, 18, cx, cy, 68);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      mg.save(); mg.translate(cx, cy); mg.scale(1.12, 0.80); mg.translate(-cx, -cy); mg.fillStyle = gr; mg.fillRect(0, 0, 256, 192); mg.restore();
      const maskaKor = new P.Sprite(P.Texture.from(mc)); maskaKor.width = SZER; maskaKor.height = WYS; tile.mask = maskaKor;
      korC.addChild(maskaKor, tile); swiat.addChildAt(korC, 5);
      s.koronyCien = { cont: korC, tile }; s.warstwyDoPrzelaczania.push(korC);
    }
    s.kaluzePolany = zbudujKaluzePolany(P, swiat, 5); s.kaluzePolany.cont.visible = wlaczone; s.warstwyDoPrzelaczania.push(s.kaluzePolany.cont);

    if (CHATA_POLANY && CHATA) {
      const ziemiaSwiatlo = new P.Container(); ziemiaSwiatlo.visible = wlaczone;
      const texRozlanie = stworzTekstureRozlaniaSwiatla(P);
      const oknoPlama = new P.Sprite(texRozlanie); oknoPlama.anchor.set(0.5, 0.12); oknoPlama.blendMode = P.BLEND_MODES.ADD; oknoPlama.tint = 0xe89c4a;
      oknoPlama.position.set(CHATA.okno.x + 4, CHATA.okno.y + 34); oknoPlama.width = 165; oknoPlama.height = 108;
      const drzwiPlama = new P.Sprite(texRozlanie); drzwiPlama.anchor.set(0.5, 0.10); drzwiPlama.blendMode = P.BLEND_MODES.ADD; drzwiPlama.tint = 0xe49244;
      drzwiPlama.position.set(CHATA.drzwi.x, CHATA.drzwi.y + 10); drzwiPlama.width = 148; drzwiPlama.height = 115; drzwiPlama.alpha = 0;
      ziemiaSwiatlo.addChild(oknoPlama, drzwiPlama); swiat.addChildAt(ziemiaSwiatlo, swiat.children.indexOf(aktorzy));
      s.warstwyDoPrzelaczania.push(ziemiaSwiatlo);

      const blaskC = new P.Container(); blaskC.visible = wlaczone; const l = rng(9911);
      for (let i = 0; i < 8; i++) {
        const sp = new P.Sprite(texKropka); sp.anchor.set(0.5); sp.blendMode = P.BLEND_MODES.ADD; sp.tint = 0xffcf84;
        const sz = 1.8 + l() * 1.8; sp.width = sp.height = sz; blaskC.addChild(sp);
        s.pylkiSnopu.push({ sp, ox: (l() - 0.5) * 84, d: 20 + l() * 76, v: 0.35 + l() * 0.55, faza: l() * TAU });
      }
      for (const p of [{ x: OGNISKO.x - 186, y: OGNISKO.y + 44, r: 64 }, { x: OGNISKO.x + 170, y: OGNISKO.y + 52, r: 58 }, { x: OGNISKO.x + 114, y: OGNISKO.y - 68, r: 66 }]) {
        const bl = new P.Sprite(texKropka); bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD; bl.tint = 0xe88a38;
        bl.position.set(p.x, p.y); bl.width = p.r; bl.height = p.r * 0.72; bl.alpha = 0.14;
        blaskC.addChild(bl); s.krawedzieOgnia.push({ sp: bl, faza: p.x * 0.03 });
      }
      blaski.addChild(blaskC);
      s.snopyChaty = { cont: ziemiaSwiatlo, oknoPlama, drzwiPlama }; s.warstwyDoPrzelaczania.push(blaskC);
    }
  }

  // 4. BAGNO
  if (MAPA === 'bagno' && wodaG && wodaG.children) {
    let kladkiIdx = wodaG.children.findIndex(c => c && c.scale && Math.abs(c.scale.y - PERSP) < 0.015);
    if (kladkiIdx < 0) kladkiIdx = wodaG.children.length;

    s.dnoBagna = zbudujDnoBagna(P, wodaG, kladkiIdx); s.dnoBagna.cont.visible = wlaczone; s.warstwyDoPrzelaczania.push(s.dnoBagna.cont); kladkiIdx++;
    const odbG = new P.Graphics(); odbG.visible = wlaczone; wodaG.addChildAt(odbG, kladkiIdx); s.odbiciaBagnaG = odbG; s.warstwyDoPrzelaczania.push(odbG); kladkiIdx++;
    const paleObj = zbudujPaleKladek(P, wodaG, kladkiIdx); paleObj.g.visible = wlaczone; s.warstwyDoPrzelaczania.push(paleObj.g); s.paleBagna = paleObj.pale;

    for (const d of DRZEWA) {
      if (d.niski || (d.h || 0) < 110) continue;
      if (glebia(d.x, d.y + 34) > 0.14 || glebia(d.x, d.y + 62) > 0.24) {
        s.drzewaBrzegBagna.push({ x: d.x, y: d.y, h: d.h, faza: d.x * 0.03 + d.y * 0.02 });
      }
    }
  }

  if (typeof window.__pochyl === 'function') window.__pochyl(wlaczone ? 1.85 : 1.0);

  dodajF6();

  window.__glebia25d = {
    wersja: 9,
    get wlaczona() { return wlaczone; },
    get kowadloInfo() { return { ...kowadloDebug }; },
    przelacz: () => {
      wlaczone = !wlaczone;
      for (const o of wkopObiekty) o.visible = wlaczone;
      for (const w of s.warstwyDoPrzelaczania) w.visible = wlaczone;
      for (const t of s.drzewaTint) t.sp.tint = wlaczone ? t.nowyTint : t.staryTint;
      if (typeof window.__pochyl === 'function') window.__pochyl(wlaczone ? 1.85 : 1.0);
      return wlaczone;
    },
  };

  s.wkopPod = wkopPodB; s.wkopY = aktorzy;
  stan = s;
  console.log(`[glebia25d] v9 aktywna na mapie "${MAPA}" (F6 PRZED/PO; __glebia25d.kowadloInfo)`);
  return true;
}

function rysujMikroAOIOboz(cg, OGNISKO, ROZDZIAL, MAPA, czas, ogS, skalaSwitu) {
  if (!cg || skalaSwitu <= 0.05) return;
  const puls = 0.85 + 0.15 * Math.sin(czas * 8.2);
  const punkty = [
    { x: OGNISKO.x + 114, y: OGNISKO.y - 62, rx: 28, ry: 12 },
    { x: OGNISKO.x + 175, y: OGNISKO.y + 66, rx: 24, ry: 10 },
  ];
  if (MAPA === 'bagno' && ROZDZIAL && ROZDZIAL.rysunek && ROZDZIAL.rysunek.oboz && ROZDZIAL.rysunek.oboz.pien) {
    const p = ROZDZIAL.rysunek.oboz.pien;
    punkty.push({ x: OGNISKO.x + p.dx, y: OGNISKO.y + p.dy + 4, rx: 26, ry: 11 });
  }
  for (const pt of punkty) {
    cg.beginFill(0x020304, 0.42 * skalaSwitu); cg.drawEllipse(pt.x, pt.y, pt.rx, pt.ry); cg.endFill();
    if (ogS > 0.1) {
      const dx = pt.x - OGNISKO.x, dy = pt.y - OGNISKO.y, dist = Math.hypot(dx, dy) || 1;
      cg.beginFill(0xff9b42, 0.14 * ogS * puls * skalaSwitu);
      cg.drawEllipse(pt.x - (dx / dist) * 10, pt.y - (dy / dist) * 6, pt.rx * 0.55, pt.ry * 0.45); cg.endFill();
    }
  }
}

export function klatkaGlebia25D(gra, zd) {
  if (gra) klatkaEdytorLive(gra);   // v527: przed warunkami mapy, działa na każdej mapie
  if ((!AKTYWNA_MAPA && !MA_KOWADLO && !KURHAN) || !gra) return;
  if (!stan && !inicjalizuj()) return;

  pilnujKowadla(stan.aktorzy, stan.swiat);
  pilnujDrewna();
  if (stan.wkopPod && typeof window !== 'undefined' && window.PIXI) wkopNoweDrzewa(window.PIXI, stan.wkopPod, stan.wkopY);   // v521
  if (stan.kurhan) {   // v517: G4 — klatka Kurhanu (F6 ukrywa)
    const tMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dtK = ostMs ? Math.min(0.05, Math.max(0.001, (tMs - ostMs) / 1000)) : 1 / 60; ostMs = tMs;
    const vwK = typeof innerWidth !== 'undefined' ? innerWidth : 1280, vhK = typeof innerHeight !== 'undefined' ? innerHeight : 720;
    const ekK = window.__ekran || { ox: stan.swiat.x, oy: stan.swiat.y, zz: stan.swiat.scale.x || 1 }, zzK = ekK.zz || 1;
    const kamera = { kx: (vwK * 0.5 - ekK.ox) / zzK, ky: (vhK * 0.5 - ekK.oy) / zzK, szer: vwK / zzK + 80, wys: vhK / zzK + 80 };
    try { klatkaKurhan25D(stan.kurhan, { bohater: gra.bohater, wrogowie: gra.wrogowie, oboz: { ognisko: OGNISKO }, noc: NOC_KURHANU, kamera }, dtK, wlaczone); } catch (e) {}
    return;
  }
  if (stan.tylkoKowadlo || !wlaczone) return;

  const terazMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const dt = ostMs ? Math.min(0.05, Math.max(0.001, (terazMs - ostMs) / 1000)) : 1 / 60;
  ostMs = terazMs; czas += dt;

  const s = stan, b = gra.bohater;
  const vw = typeof innerWidth !== 'undefined' ? innerWidth : 1280;
  const vh = typeof innerHeight !== 'undefined' ? innerHeight : 720;
  const ek = (typeof window !== 'undefined' && window.__ekran) || { ox: s.swiat.x, oy: s.swiat.y, zz: s.swiat.scale.x || 1 };
  const zz = ek.zz || 1, kx = (vw * 0.5 - ek.ox) / zz, ky = (vh * 0.5 - ek.oy) / zz;
  const noc = Math.min(1, (gra.mroczek || 0) / 0.65), swit = Math.min(1, gra.slonce || 0), ogS = gra.ogien == null ? 1 : gra.ogien;
  const horda = (gra.wrogowie && gra.wrogowie.length >= 14);
  const drg = Math.sin(czas * 9.4) * 0.6 + Math.sin(czas * 17.2) * 0.4;

  // 0. Dynamiczne cienie + mikro-AO
  if (s.cienieOgniaG) {
    const cg = s.cienieOgniaG; cg.clear();
    const wChacie = !!(b && b.wChacie);
    if (!wChacie && swit < 0.85) {
      const skalaSwitu = 1 - swit * 0.9, zrodla = [];
      if (ogS > 0.08) zrodla.push({ x: OGNISKO.x, y: OGNISKO.y, r: 440, moc: 0.52 * ogS * skalaSwitu });
      for (const p of s.pochodniePolany) zrodla.push({ x: p.x, y: p.y, r: 320, moc: 0.48 * skalaSwitu });
      if (MAPA === 'bagno' && LATARNIE && gra.latarnie) {
        for (let i = 0; i < LATARNIE.length; i++) {
          const og = gra.latarnie[i] ? gra.latarnie[i].ogien : 0;
          if (og > 0.05) zrodla.push({ x: LATARNIE[i].x, y: LATARNIE[i].y, r: 310, moc: 0.46 * Math.min(1, og * 1.3) * skalaSwitu });
        }
      }
      if (b && !b.spi) for (const z of zrodla) rysujCienOdSwiatla(cg, b.x, b.y, 16, 62, z.x, z.y, z.r, z.moc, drg);
      for (const st of s.statyczneCienie) for (const z of zrodla) rysujCienOdSwiatla(cg, st.x, st.y, st.r, st.dl, z.x, z.y, z.r, z.moc * 0.85, drg);
      if (gra.wrogowie && gra.wrogowie.length) {
        let n = 0;
        for (const w of gra.wrogowie) {
          if (!w || w.martwy || w.stan === 'smierc') continue;
          if (++n > 16) break;
          for (const z of zrodla) rysujCienOdSwiatla(cg, w.x, w.y, 18, 56, z.x, z.y, z.r, z.moc * 0.9, drg);
        }
      }
      rysujMikroAOIOboz(cg, OGNISKO, ROZDZIAL, MAPA, czas, ogS, skalaSwitu);
    }
  }

  // 1. Niska mgła Y-sortowana
  const mglaSkalaPory = (0.76 + 0.34 * noc) * (1 - 0.72 * swit);
  for (const m of s.mgly) {
    const mx = m.x0 + Math.sin(czas * m.v + m.faza) * m.amp;
    if (Math.abs(mx - kx) > vw / zz * 0.85 || Math.abs(m.y - ky) > vh / zz * 0.85) { m.sp.visible = false; continue; }
    m.sp.visible = true; m.sp.x = mx;
    const dB = b ? Math.hypot(mx - b.x, (m.y - b.y) * 1.5) : 999;
    const qB = Math.min(1, Math.max(0.32, (dB - 75) / 200));
    const dOg = Math.hypot(mx - OGNISKO.x, (m.y - OGNISKO.y) * 1.4);
    const qOg = Math.min(1, Math.max(0.22, (dOg - 120) / 210));
    m.sp.alpha = m.aBaz * mglaSkalaPory * qB * qOg * (0.82 + 0.18 * Math.sin(czas * 0.45 + m.faza));
  }

  // 1b. Iskry / żar z ogniska i kociołka (Y-sortowane)
  for (const ik of s.iskry) {
    ik.t += dt;
    if (ik.t >= ik.dur) ik.t %= ik.dur;
    const q = ik.t / ik.dur;
    const px = ik.z.x + ik.ox + Math.sin(czas * 3.1 + ik.drift) * 12 + ik.drift * q;
    const py = ik.z.y - q * ik.z.maxH;
    ik.sp.position.set(px, py);
    ik.sp.zIndex = py + 12;
    ik.sp.alpha = ik.aMax * Math.sin(q * Math.PI) * Math.min(1, ogS * 1.2);
  }

  // 2. Pierwszy plan
  if (s.przod25) {
    s.przod25.visible = !horda;
    if (!horda) {
      if (s.promienieKsiezyca.length) {
        const parX = -(kx - SZER * 0.5) * 0.14;
        for (const pr of s.promienieKsiezyca) {
          pr.sp.position.set(((pr.bx * vw + parX) % (vw + 360) + (vw + 360)) % (vw + 360) - 180, -40);
          pr.sp.width = pr.w; pr.sp.height = vh * pr.h;
          pr.sp.alpha = pr.a * (0.72 + 0.28 * Math.sin(czas * 0.35 + pr.faza)) * (1 - 0.65 * swit);
        }
      }
      if (s.przodGalezie.length) {
        const offX = -(kx - SZER * 0.5) * 0.12, offY = -(ky - WYS * 0.5) * 0.085;
        for (const g of s.przodGalezie) {
          g.sp.position.set(g.bx * vw + (offX % 110) * 0.55, g.by * vh + (offY % 70) * 0.55);
          g.sp.rotation = g.rot + Math.sin(czas * 1.25 + g.faza) * 0.03;
        }
      }
      const PZ = 1.32;
      for (const p of s.przodPyly) {
        p.x += (p.vx + Math.sin(czas * 1.7 + p.faza) * 10) * dt; p.y += p.vy * dt;
        if (p.x < 0) p.x += SZER; else if (p.x > SZER) p.x -= SZER;
        if (p.y < 0) p.y += WYS; else if (p.y > WYS) p.y -= WYS;
        const ex = vw * 0.5 + (p.x - kx) * zz * PZ, ey = vh * 0.5 + (p.y - ky) * zz * PZ;
        if (ex < -20 || ex > vw + 20 || ey < -20 || ey > vh + 20) { p.sp.visible = false; continue; }
        p.sp.visible = true; p.sp.position.set(ex, ey);
        p.sp.alpha = p.aBaz * (0.55 + 0.45 * Math.sin(czas * 2.4 + p.faza)) * (1 - 0.5 * swit);
      }
    }
  }

  // 3. POLANA
  if (MAPA === 'polana') {
    if (s.koronyCien) { s.koronyCien.tile.tilePosition.set(czas * 7.5, czas * 3.0); s.koronyCien.tile.alpha = (0.54 + 0.24 * noc) * (1 - 0.5 * swit); }
    if (s.snopyChaty) {
      const mig = 0.90 + 0.10 * Math.sin(czas * 7.5) * Math.sin(czas * 2.9);
      const wChacie = !!(b && b.wChacie), otw = gra.drzwi ? gra.drzwi.o : 0;
      const skalaPory = (0.62 + 0.38 * noc) * (1 - 0.88 * swit);
      s.snopyChaty.oknoPlama.alpha = wChacie ? 0 : 0.34 * skalaPory * mig;
      s.snopyChaty.drzwiPlama.alpha = wChacie ? 0 : 0.40 * otw * skalaPory * mig;
      for (const pk of s.pylkiSnopu) {
        if (wChacie || skalaPory < 0.05) { pk.sp.visible = false; continue; }
        pk.sp.visible = true;
        const dd = (pk.d + czas * 7 * pk.v) % 88 + 16;
        pk.sp.position.set(CHATA.okno.x + 4 + pk.ox + Math.sin(czas * 1.1 + pk.faza) * 10, CHATA.okno.y + 18 + dd);
        pk.sp.alpha = 0.28 * skalaPory * Math.sin(((dd - 16) / 88) * Math.PI);
      }
      for (const k of s.krawedzieOgnia) k.sp.alpha = 0.16 * ogS * (0.88 + 0.12 * Math.sin(czas * 8.6 + k.faza)) * skalaPory;
    }
    if (s.kaluzePolany) {
      const kp = s.kaluzePolany;
      if (zd && zd.some(z => z.typ === 'probka' && z.n === 'blyskawica-grzmot')) kp.blysk = 0.42;
      if (kp.blysk > 0) kp.blysk = Math.max(0, kp.blysk - dt);
      kp.flashG.clear();
      if (kp.blysk > 0) {
        const q = kp.blysk / 0.42;
        const fl = q > 0.55 ? Math.sin(((q - 0.55) / 0.45) * Math.PI) : 0.55 * Math.sin((q / 0.55) * Math.PI);
        if (fl > 0.02) for (const k of kp.kaluze) { kp.flashG.beginFill(0xc6dcf4, 0.42 * fl); kp.flashG.drawEllipse(k.x, k.y, k.rx * 0.85, k.ry * 0.80); kp.flashG.endFill(); }
      }
      if (kp.kregi.length < 8 && swit < 0.7 && Math.random() < dt * 5) {
        const k = kp.kaluze[(Math.random() * kp.kaluze.length) | 0];
        if (k && Math.abs(k.x - kx) < vw / zz * 0.65 && Math.abs(k.y - ky) < vh / zz * 0.65) {
          kp.kregi.push({ x: k.x + (Math.random() - 0.5) * k.rx, y: k.y + (Math.random() - 0.5) * k.ry * 0.8, t: 0, d: 0.45 + Math.random() * 0.25, r1: 5 + Math.random() * 4 });
        }
      }
      for (let i = kp.kregi.length - 1; i >= 0; i--) {
        const kr = kp.kregi[i]; kr.t += dt;
        if (kr.t >= kr.d) { kp.kregi.splice(i, 1); continue; }
        const q = kr.t / kr.d, r = 1.5 + (kr.r1 - 1.5) * q;
        kp.flashG.lineStyle(0.9, 0x9ab0c4, 0.22 * (1 - q) * (1 - swit));
        kp.flashG.drawEllipse(kr.x, kr.y, r, r * PERSP); kp.flashG.lineStyle(0);
      }
    }
  }

  // 4. BAGNO
  if (MAPA === 'bagno') {
    if (s.dnoBagna) s.dnoBagna.dno.tilePosition.set(-(kx - SZER * 0.5) * 0.02 + czas * 0.35, -(ky - WYS * 0.5) * 0.02 - czas * 0.15);   // v516 (G3): słabsze pływanie, było 0,068 i czas × 1,1 / 0,5
    if (s.odbiciaBagnaG) {
      const g = s.odbiciaBagnaG; g.clear();
      const zasX = vw / zz * 0.65 + 160, zasY = vh / zz * 0.65 + 160;

      // NOWOŚĆ: delikatne pierścienie mikro-fal wokół palików kładek (zero kresek!)
      for (const p of s.paleBagna) {
        if (Math.abs(p.x - kx) > zasX || Math.abs(p.y - ky) > zasY) continue;
        const f = (czas * 0.55 + p.faza) % 1;
        g.lineStyle(0.8, 0x9db4a8, (1 - f) * 0.14);
        g.drawEllipse(p.x, p.y, 7 + f * 14, (7 + f * 14) * PERSP);
        g.lineStyle(0);
      }

      for (const d of s.drzewaBrzegBagna) {
        if (Math.abs(d.x - kx) > zasX || Math.abs(d.y - ky) > zasY) continue;
        const pW = Math.min(72, d.h * 0.24);
        for (let seg = 0; seg < 4; seg++) {
          const ry = d.y + 14 + seg * 13; if (glebia(d.x, ry) < 0.08) continue;
          g.beginFill(0x050a0b, 0.26 - seg * 0.045);
          g.drawEllipse(d.x + Math.sin(czas * 2.1 + seg * 1.4 + d.faza) * (2.5 + seg * 0.8), ry, pW * (0.65 + seg * 0.16), 5.2 + seg * 1.1);
          g.endFill();
        }
      }
      if (LATARNIE && LATARNIE.length) {
        for (let i = 0; i < LATARNIE.length; i++) {
          const L = LATARNIE[i], og = gra.latarnie && gra.latarnie[i] ? gra.latarnie[i].ogien : 0;
          if (og <= 0.01 || Math.abs(L.x - kx) > zasX || Math.abs(L.y - ky) > zasY) continue;
          const moc = Math.min(1, og * 1.4) * (0.85 + 0.15 * Math.sin(czas * 9.5 + i * 2.1));
          for (let seg = 0; seg < 5; seg++) {
            const ry = L.y + 18 + seg * 11; if (glebia(L.x, ry) < 0.05) continue;
            g.beginFill(seg < 2 ? 0xffb860 : 0xd87a34, (0.24 - seg * 0.036) * moc * (0.65 + 0.35 * noc));
            g.drawEllipse(L.x + Math.sin(czas * 3.4 + seg * 1.6 + i) * (3 + seg * 1.1), ry, 22 - seg * 2.4, 3.8);
            g.endFill();
          }
        }
      }
      const ogniki = (ROZDZIAL.rysunek && ROZDZIAL.rysunek.ognikiStale) || [];
      for (let i = 0; i < ogniki.length; i++) {
        const [bx, by, kol] = ogniki[i], faza = bx * 0.017 + by * 0.011;
        const ox = bx + Math.sin(czas * 0.55 + faza) * 38, oy = by + Math.cos(czas * 0.42 + faza * 1.3) * 20;
        if (Math.abs(ox - kx) > zasX || Math.abs(oy - ky) > zasY) continue;
        const pO = 0.58 + 0.42 * Math.sin(czas * 2.1 + faza);
        for (let seg = 0; seg < 3; seg++) {
          const ry = oy + 14 + seg * 8; if (glebia(ox, ry) < 0.1) continue;
          g.beginFill(kol, (0.22 - seg * 0.05) * pO);
          g.drawEllipse(ox + Math.sin(czas * 2.9 + seg * 1.8 + faza) * 3.2, ry, 20 - seg * 3.5, 4.4);
          g.endFill();
        }
      }
      if (b && !b.wChacie && !b.spi && (glebia(b.x, b.y + 22) > 0.08 || glebia(b.x, b.y + 42) > 0.16)) {
        for (let seg = 0; seg < 4; seg++) {
          const ry = b.y + 14 + seg * 11; if (glebia(b.x, ry) < 0.04) continue;
          g.beginFill(0x060b0d, 0.28 - seg * 0.048);
          g.drawEllipse(b.x + Math.sin(czas * 3.8 + seg * 1.5) * (2.2 + seg * 0.7), ry, [13, 15, 12, 8][seg], 4.6);
          g.endFill();
        }
      }
    }
  }
}
