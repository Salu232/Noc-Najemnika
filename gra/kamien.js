// v631 (R3_KURHAN §6): czwarta noc, ostatnia fala. Wędrowiec prowadzi bohatera do kamienia ze znakiem i prosi o dłoń. Teksty i miejsca: rozdzialy/kurhan.js, pole kamien.
// gra.kamien = { krok, t, wybor, linie, i, … }. Kroki: wstaje → idz (idzie do kamienia, gracz za nim, E) → dochodzi → prosba → wybor → scena → gotowe → walka → po → zamkniete (tylko opcja 2) → koniec.
// pom (z walka.js): { powiedz, dl(tekst), spelnia, nowyWrog(typ, p), zderzenia, dodajPoszlake, ranB(ile) }.
import { KAMIEN_RYT } from './swiat.js';
export const KAMIEN_LICZBY = {
  zycie: 100, ciecie: 5, mocny: 14, um: 18, wybuch: 30,          // życie kamienia i ile zabiera zwykłe cięcie, mocny cios, umiejętność, bomba i Wir
  puls: 20, pierwszyPuls: 8, ladowanie: 1.6, zPulsu: [2, 3], zasieg: 250, leczy: 0.005,   // co ile sekund wstają umarli; w kręgu Wędrowiec odzyskuje 0,5% życia na sekundę
  przyKamieniu: 150, krew: 0.10, zar: 1.1,                       // E przy kamieniu; ile życia kosztuje otwarcie płyty własną krwią; Skaza po nakarmieniu rośnie o 10% szybciej
};
const L = KAMIEN_LICZBY, FLAGI = ['KAMIEN_NAKARMIONY', 'KAMIEN_NIERUSZONY', 'SZCZELINA'];
export const nakarmiony = gra => (gra.poszlaki || []).includes('KAMIEN_NAKARMIONY');
const filmowe = ['dochodzi', 'prosba', 'scena'];
export const scenaKamienia = gra => !!gra.kamien && filmowe.includes(gra.kamien.krok);
export const przyKamieniu = gra => !!gra.kamien && ['wstaje', 'idz', 'dochodzi', 'prosba', 'wybor', 'scena', 'gotowe', 'czeka'].includes(gra.kamien.krok);

// koniec ciszy przed ostatnią falą: zamiast walki zaczyna się scena. Zwraca true, dopóki walka ma czekać
export function trzymaFale(gra, D, noc) {
  if (!D || D.noc !== noc || D.etap !== gra.etap) return false;
  if (!gra.kamien) { gra.poszlaki = gra.poszlaki.filter(f => !FLAGI.includes(f)); gra.kamien = { krok: 'wstaje', t: 0, i: -1, linie: D.wstaje, sw: 1, czeka: 0 }; }
  return gra.kamien.krok !== 'gotowe' && gra.kamien.krok !== 'czeka';
}
export function zapomnijKamien(gra) { gra.kamien = null; gra.poszlaki = (gra.poszlaki || []).filter(f => !FLAGI.includes(f)); }   // powtórka nocy: wybór od nowa

// v641: powrót do samej walki po przegranej. Wybór przy kamieniu zostaje, sceny drugi raz nie ma; Wędrowiec stoi przy kamieniu, dopóki nie skończy się cisza
export function kamienDoWalki(gra) {
  const K = gra.kamien; if (!K) return; gra.poszlaki = (gra.poszlaki || []).filter(f => f !== 'SZCZELINA');
  gra.kamien = { krok: 'czeka', wybor: K.wybor, t: 0, i: -1, linie: [], sw: K.wybor === 'KAMIEN_NIERUSZONY' ? 0 : 1.1, czeka: 0 };
}
const punkt = q => ({ x: KAMIEN_RYT.x + q.dx, y: KAMIEN_RYT.y + q.dy });
// dokąd idzie Wędrowiec (walka.js, wedrowiec): od chwili, gdy zawołał
export function celWedrowca(gra, D) { const K = gra.kamien; return D && K && (K.krok !== 'wstaje' || K.i >= 1) && przyKamieniu(gra) ? punkt(D.wedr) : null; }

function linia(gra, pom) {   // następna kwestia; true, gdy były wszystkie
  const K = gra.kamien; do K.i++; while (K.linie[K.i] && K.linie[K.i].gdy && !pom.spelnia(gra, K.linie[K.i].gdy));
  const l = K.linie[K.i]; if (!l) return true;
  gra.kolejkaMysli = []; gra.mysl.czas = 0; gra.mysl.mowiDo = 0; K.ef = l.ef || K.ef; K.lt = 0;
  if (l.ef) { gra.zdarzenia.push({ typ: 'kamien', co: l.ef, x: KAMIEN_RYT.x, y: KAMIEN_RYT.y }); if (l.dzwiek) gra.zdarzenia.push({ typ: 'probka', n: l.dzwiek, glos: l.glos || 0.8 }); if (l.wstrzas) gra.wstrzas = Math.max(gra.wstrzas, l.wstrzas); }
  if (l.t) { const d = pom.dl(l.t); K.trwa = (d || Math.max(2.4, l.t.length * 0.062)) + (l.po ?? 0.45); pom.powiedz(l.t, K.trwa + 0.2, l.kto === 'w' ? 'wedrowiec' : null); } else K.trwa = l.czas || 1.5;
  return false;
}
// raz na krok gry, przed ruchem bohatera. W scenie gracz tylko przewija kwestie (E albo cios).
export function krokKamienia(gra, dt, w, D, pom) {
  const K = gra.kamien; if (!K || !D) return; const b = gra.bohater, wd = gra.wedr; K.t += dt; K.lt = (K.lt || 0) + dt;
  const dalej = w.akcja || w.atakStart, nast = (krok, linie) => { K.krok = krok; K.t = 0; K.lt = 0; K.i = -1; if (linie) K.linie = linie; };
  const mowi = () => { if (K.i < 0 || K.lt >= K.trwa || (dalej && K.lt > 0.35 && K.linie[K.i].t)) return linia(gra, pom); return false; };
  const cel = (sw, v = 1.2) => { K.sw += Math.max(-v * dt, Math.min(v * dt, sw - K.sw)); };
  if (K.krok === 'wstaje') {
    if (!wd) { nast('gotowe'); return; }
    if ((wd.nieMa || wd.zw || (wd.widac ?? 1) < 0.9) && (K.czeka += dt) < 6) { K.t = 0; return; }   // wraca ze zwiadu
    if (wd.nieMa) { wd.nieMa = false; wd.zw = null; wd.widac = 1; }
    if (K.i < 0 || K.lt >= K.trwa) { if (linia(gra, pom)) nast('idz'); }
  } else if (K.krok === 'idz') {
    const q = punkt(D.wedr), czeka = Math.hypot(wd.x - q.x, wd.y - q.y) < 26; K.czekaPrzy = czeka;
    if (b.stan === 'wolny' && !b.spi && !b.siedzi && Math.hypot(b.x - KAMIEN_RYT.x, (b.y - KAMIEN_RYT.y) * 1.15) < L.przyKamieniu && czeka) { gra.kamienAkcja = 'kamien'; if (w.akcja) { w.akcja = false; nast('dochodzi'); } }
  }
  if (K.krok === 'dochodzi') {
    const q = punkt(D.bohater), dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy); pusty(w);
    if (d > 9 && K.t < 2.2) { w.ruchX = dx / d * 0.7; w.ruchY = dy / d * 0.7; } else { b.x = d < 30 ? q.x : b.x; b.y = d < 30 ? q.y : b.y; nast('prosba', D.prosba); }
  } else if (K.krok === 'prosba') { if (mowi()) { nast('wybor'); gra.decyzja = D.wybor; } pusty(w, b, D); }
  else if (K.krok === 'wybor') {
    const f = FLAGI.slice(0, 2).find(q => gra.poszlaki.includes(q)); pusty(w, b, D);
    if (f) { K.wybor = f; nast('scena', D.sceny[f]); } else if (!gra.decyzja) gra.decyzja = D.wybor;
  } else if (K.krok === 'scena') { if (mowi()) nast('gotowe'); pusty(w, b, D); }
  else if (K.krok === 'gotowe') pusty(w, b, D);
  // światło kamienia: 1 = jak co noc
  if (K.krok === 'scena') cel(K.wybor === 'KAMIEN_NIERUSZONY' ? (K.ef === 'gasnie' ? 0 : 1) : K.ef === 'biala' ? 1.8 : K.ef === 'huk' ? 1.1 : 1.35, K.ef === 'biala' ? 2.4 : 0.9);
  if (K.ef === 'ciagnie' || K.ef === 'biala') gra.wstrzas = Math.max(gra.wstrzas, 1.6);
  K.film = Math.max(0, Math.min(1, (K.film || 0) + (scenaKamienia(gra) || K.krok === 'wybor' ? dt / 0.7 : -dt / 0.6)));
}
function pusty(w, b, D) { for (const k in w) if (typeof w[k] === 'boolean') w[k] = false; w.ruchX = w.ruchY = 0; w.kat = null; w.atakKat = null; w.um = null; if (b) b.kat = D.bohater.kat ?? -Math.PI / 2; }

// boss wstaje (walka.js, kolejka): od razu, w miejscu, gdzie stał
export function startWalki(gra, e, D, pom) {
  const K = gra.kamien; K.krok = 'walka'; K.t = 0; K.ef = null; e.stan = 'odpoczynek'; e.t = 0; e.odpoczynek = 0.9;
  if (K.wybor === 'KAMIEN_NIERUSZONY') { e.odpoczynek = 0.25; e.nozeZa = 3; e.wezwan = 0; e.wypadZa = 0.1; e.mlynekZa = 0; K.sw = 0; }   // atakuje pierwszy, bez słowa wstępu
  else { K.zycie = L.zycie; K.pulsZa = L.pierwszyPuls; }
  pom.powiedz(D.start, 3.2, 'wedrowiec');
}
// kwestie Wędrowca w walce, zależnie od wyboru
export const mowaBossa = (gra, D) => D && gra.kamien && gra.kamien.wybor && D.mowa[gra.kamien.wybor];
export const zywyKamien = gra => !!gra.kamien && gra.kamien.krok === 'walka' && gra.kamien.zycie > 0;
// cel dla ostrza, umiejętności i bomby (obok totemów)
const TARCZA = { x: 0, y: 0, promien: 66, kamien: true };
export const celeKamienia = gra => { if (!zywyKamien(gra)) return []; TARCZA.x = KAMIEN_RYT.x; TARCZA.y = KAMIEN_RYT.y + 10; return [TARCZA]; };
export function zranKamien(gra, ile, D, pom) {
  const K = gra.kamien; if (!zywyKamien(gra)) return; K.zycie -= ile; K.traf = gra.czas; gra.zdarzenia.push({ typ: 'kamien', co: 'traf', x: KAMIEN_RYT.x, y: KAMIEN_RYT.y });
  if (K.zycie > 0) return;
  K.zycie = 0; K.pekl = gra.czas; K.laduje = 0; K.leczy = false; pom.dodajPoszlake(gra, 'SZCZELINA'); gra.wstrzas = Math.max(gra.wstrzas, 18); gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.12);
  gra.zdarzenia.push({ typ: 'kamien', co: 'pekl', x: KAMIEN_RYT.x, y: KAMIEN_RYT.y }, { typ: 'tapniecie' }); pom.powiedz(D.pekl, 3.4);
}
// w walce: puls, wskrzeszanie, leczenie w kręgu
export function walkaKamienia(gra, dt, D, pom, wolne) {
  const K = gra.kamien; if (!K || K.krok !== 'walka') return; const e = gra.wrogowie.find(o => o.typ.boss && o.stan !== 'martwy');
  if (!e) { if (gra.bossPadl) { K.krok = 'po'; K.laduje = 0; K.leczy = false; } return; }
  if (K.zycie == null) { K.sw = Math.max(0, K.sw - dt); return; }
  if (K.zycie <= 0) { K.sw = Math.max(0, K.sw - dt * 0.8); K.leczy = false; return; }
  K.leczy = e.zycie < e.zycieMax && Math.hypot(e.x - KAMIEN_RYT.x, (e.y - KAMIEN_RYT.y) * 1.3) < L.zasieg; if (K.leczy) e.zycie = Math.min(e.zycieMax, e.zycie + e.zycieMax * L.leczy * dt);
  K.pulsZa -= dt; K.laduje = Math.max(0, Math.min(1, 1 - K.pulsZa / L.ladowanie)); K.sw += ((K.laduje > 0 ? 1.2 + 0.7 * K.laduje : 1.1) - K.sw) * Math.min(1, dt * 4);
  if (K.pulsZa > 0) return;
  K.pulsZa = L.puls; const ile = Math.min(wolne, L.zPulsu[(Math.random() * L.zPulsu.length) | 0]), a0 = Math.random() * 0.6;
  gra.wstrzas = Math.max(gra.wstrzas, 7); gra.zdarzenia.push({ typ: 'kamien', co: 'puls', x: KAMIEN_RYT.x, y: KAMIEN_RYT.y }, { typ: 'tapniecie' });
  for (let i = 0; i < ile; i++) { const a = 0.35 + a0 + i * 0.95, p = { x: KAMIEN_RYT.x + Math.cos(a) * 190, y: KAMIEN_RYT.y + Math.sin(a) * 135 }; pom.zderzenia(p, 18); gra.wrogowie.push(pom.nowyWrog('umarlak', p)); gra.zdarzenia.push({ typ: 'wynurza', x: p.x, y: p.y }); }
}
// świt po walce. Opcja 1: płyta schodzi sama. Opcja 2: stoi, trzeba ją otworzyć własną krwią. Zwraca true, gdy kopiec ma jeszcze czekać
export function poWygranej(gra, D, pom) {
  const K = gra.kamien; if (!K || !K.wybor) return false;
  const mow = (l, od = 0.4) => { let t = gra.czas + od; for (const x of l) { gra.poRozmowie.push({ t, tekst: x }); t += 0.5; } };
  if (K.wybor === 'KAMIEN_NIERUSZONY') { K.krok = 'zamkniete'; K.t = 0; mow(D.zamkniete); return true; }
  K.krok = 'koniec'; K.t = 0; mow(D.poOtwarciu.KAMIEN_NAKARMIONY, 1.5); return false;
}
// za dnia: otwarcie płyty i to, co zostało przy kamieniu. otworz() zapala drogę do kopca
export function dzienKamienia(gra, dt, w, D, pom, otworz) {
  const K = gra.kamien; if (!K || gra.faza !== 'wedrowka') return; const b = gra.bohater, d = Math.hypot(b.x - KAMIEN_RYT.x, (b.y - KAMIEN_RYT.y) * 1.15);
  if (K.krok === 'zamkniete' && b.stan === 'wolny' && !b.spi && !b.siedzi && d < L.przyKamieniu) {
    gra.kamienAkcja = 'plyta';
    if (w.akcja) { w.akcja = false; gra.poRozmowie = gra.poRozmowie.filter(m => !D.zamkniete.includes(m.tekst)); gra.kolejkaMysli = []; pom.ranB(L.krew); gra.wstrzas = Math.max(gra.wstrzas, 6);
      gra.zdarzenia.push({ typ: 'kamien', co: 'krew', x: b.x, y: b.y }); gra.mysl.czas = 0; gra.mysl.mowiDo = 0; pom.powiedz(D.krew, 4); K.krok = 'krew'; K.t = 0; }
  } else if (K.krok === 'krew' && K.t > 3.6) { K.krok = 'koniec'; K.t = 0; otworz(); let t = gra.czas + 0.6; for (const x of D.poOtwarciu.KAMIEN_NIERUSZONY) { gra.poRozmowie.push({ t, tekst: x }); t += 0.5; } }
  if (K.krok !== 'koniec' && K.krok !== 'zamkniete') return;
  K.dzien = (K.dzien || 0) + dt; K.widzial = K.widzial || 0;
  if (K.widzial < D.slady.length && K.dzien > 9 && d < 230 && gra.mysl.czas <= 0 && !gra.poRozmowie.length && !(gra.kolejkaMysli || []).length && gra.czas > (K.sladOd || 0)) { pom.powiedz(D.slady[K.widzial++], 5); K.sladOd = gra.czas + 14; }
}
