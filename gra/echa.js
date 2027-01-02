// v624 (ECHA_SNY_WYBORY §1): echa jednej nocy. Od zmierzchu do pierwszej fali, w walce nigdy. Scena rusza, gdy bohater jest w pobliżu, trwa około 10 s, bez napisów.
// Kto podejdzie za blisko, rozsypuje ją w popiół; wraca następnego wieczoru. Po całej scenie jedna myśl. Gdzie i której nocy: rozdzialy/kurhan.js (echa).
// Tu są ruchy postaci (czas w sekundach) i zegar. Rysuje echa-obraz.js.
import { ARKUSZE } from './echa-klatki.js';   // v710
const lerp = (a, b, q) => a + (b - a) * q, z01 = q => Math.max(0, Math.min(1, q)), gl = q => { q = z01(q); return q * q * (3 - 2 * q); }, od = (t, a, b) => gl((t - a) / (b - a));
export const ECHA_LICZBY = { blisko: 58, rusza: 370, gubi: 640, wejscie: 0.9, rozsypka: 1.1 };

// ---- pozy (jednostki jak w echa-obraz.js: 0, 0 to stopy)
const STOI = { bok: 0.85, by: 36, prawa: [10, -33], lewa: [-10, -33], nogaP: [4.5, 0], nogaL: [-4.5, 0] };
const TYLEM = { ...STOI, tyl: true };
const chod = (f, o = {}) => { const s = Math.sin(f), c = Math.cos(f); return { bok: 0, by: 35.5 + Math.abs(c) * 0.9, sklon: 0.07, nogaP: [s * 9.5, -Math.max(0, c) * 4], nogaL: [-s * 9.5, -Math.max(0, -c) * 4], prawa: [3 - s * 8, -34], lewa: [3 + s * 8, -34], ...o }; };
const KLECZY = { bok: 0.55, tyl: true, by: 17, sklon: 0.1, nogaP: [-9, 0], nogaL: [-12, 0], prawa: [5, -36], lewa: [2, -37], kolano: -1 };
const miesz = (a, b, q) => { const w = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k], y = b[k]; w[k] = typeof x === 'number' && typeof y === 'number' ? lerp(x, y, q) : Array.isArray(x) && Array.isArray(y) ? [lerp(x[0], y[0], q), lerp(x[1], y[1], q)] : q < 0.5 ? (x ?? y) : (y ?? x); } return w; };
// pada: kolana, potem bok. q 0…1
const pada = (p, q, w = 1) => { const a = gl(q / 0.55), b = z01((q - 0.42) / 0.58) ** 2; const k = miesz(p, { ...p, by: 15, sklon: 0.3 * w, nogaP: [-5 * w, 0], nogaL: [-9 * w, 0], prawa: [9 * w, -18], lewa: [-3 * w, -18], glowa: [2 * w, 3] }, a); return { ...k, pada: b * 1.38 * w, padaX: -b * 6 * w }; };

const MLYNARZ = { stroj: 'fartuch', glowa: 'czapka', tega: 1.2 }, CHLOPAK = { stroj: 'tunika', glowa: 'wlosy', skala: 0.8 }, KOBIETA = { stroj: 'suknia', glowa: 'chusta' }, DZIECKO = { stroj: 'tunika', glowa: 'wlosy', skala: 0.56 };
const PIECZETARZ = { stroj: 'szata', glowa: 'wlosy', reka: true, tega: 1.2, plaszcz: 25 }, ZBROJNY = { stroj: 'zbroja', glowa: 'wlosy', plaszcz: 14, tega: 1.12 };
const LUD = [{ stroj: 'tunika', glowa: 'wlosy' }, { stroj: 'suknia', glowa: 'chusta', skala: 0.95 }, { stroj: 'fartuch', glowa: 'wlosy', tega: 1.1 }, { stroj: 'suknia', glowa: 'dlugie', skala: 0.93 }, { stroj: 'tunika', glowa: 'czapka' }, { stroj: 'tunika', glowa: 'wlosy', skala: 0.72 }];

// Scena: { trwa, sypie: [od, do] (cała scena w popiół), dzwieki: [[t, próbka, głośność]], kto: [{ x, y od środka sceny, s: strój, ruch(t): { poza, dx, dy, odbij, rzeczy: [[nazwa, ...liczby]], sypie, woda, alfa } }] }
const wch = q => z01(q / 0.6), wych = q => 1 - z01((q - 0.4) / 0.6);   // v708: nowa poza wchodzi, zanim stara zniknie, więc duch nie przygasa w połowie
// v709: upadek z klatek pośrednich (narzedzia/echa/mlyn-4-upadek.py): od stania do kolan, chwila na kolanach, od kolan na ziemię. Zwraca klatkę dla chwili t.
const upadek = (t, a, da, b, db, [stoi, k1, n1, kleczy, k2, n2, lezy]) => t < a ? stoi : t < a + da ? k1 + Math.min(n1 - 1, Math.floor((t - a) / da * n1)) : t < b ? kleczy : t < b + db ? k2 + Math.min(n2 - 1, Math.floor((t - b) / db * n2)) : lezy;
// v710: ciąg klatek z arkusza sceny. kd: ułożony w czasie (q 0…1), pt: pętla (okres w sekundach), wa: tam i z powrotem (v −1…1)
const ciag = (s, n) => ARKUSZE[s].ciagi[n], kd = (s, n, q) => { const [a, l] = ciag(s, n); return a + Math.max(0, Math.min(l - 1, Math.floor(q * l))); }, pt = (s, n, t, okres) => { const [a, l] = ciag(s, n); return a + ((Math.floor(t / okres * l) % l) + l) % l; };
const wa = (s, n, v) => { const [a, l] = ciag(s, n); return a + Math.round((v + 1) / 2 * (l - 1)); }, zz = (t, a, b) => z01((t - a) / (b - a));
// v708: obraz: arkusz rysowanych póz (Gemini od Sala, narzedzia/echa). Ruch zwraca wtedy też kl: [[klatka, alfa, dx, dy, obrót, oś x, oś y]]; póki obrazu nie ma, rysuje się dawna postać z kodu (poza, rzeczy).
// Pieczętarz przy bramie: płaszcz lekko chodzi, raz szarpie nim wiatr, na końcu opuszcza głowę
const plaszcz = t => { const B = 'brama', co = [[3, () => pt(B, 'B0', t, 1.9)], [3.42, () => kd(B, 'B1', zz(t, 3, 3.42))], [5.5, () => pt(B, 'B2', t, 1)], [6.05, () => kd(B, 'B1', 0.999 - zz(t, 5.5, 6.05))], [7.6, () => pt(B, 'B0', t, 1.9)], [8.3, () => kd(B, 'B3', zz(t, 7.6, 8.3))], [99, () => pt(B, 'B4', t, 1.9)]];
  const i = co.findIndex(c => t < c[0]), pop = i ? co[i - 1][0] : -9, w = z01((t - pop) / 0.16); return w < 1 ? [[co[i - 1][1](), 1], [co[i][1](), w]] : [[co[i][1](), 1]]; };
export const SCENY = {
  mlyn: { obraz: 'mlyn', trwa: 10.9, sypie: [9, 10.7], dzwieki: [[4.6, 'dzwon-2', 0.3], [7.3, 'dzwon-2', 0.22]], kto: [
    { x: -8, y: 0, s: MLYNARZ, ruch: t => {   // młynarz wnosi worek
      const q = od(t, 0, 4.2), idzie = t < 4.2, w = od(t, 6.5, 6.95), up = z01((t - 7.15) / 0.9), wst = od(t, 4.9, 5.5);
      const niesie = { sklon: 0.3, prawa: [12, -58], lewa: [10, -55], glowa: [2, 2.5] }, poza = up > 0 ? pada({ ...TYLEM, bok: 0.75 }, up) : wst > 0.5 ? miesz({ ...TYLEM, bok: 0.75, prawa: [10, -58] }, { ...TYLEM, bok: 0.75 }, w) : idzie ? chod(t * 5.2, niesie) : { ...STOI, bok: 0, ...niesie, sklon: lerp(0.3, 0.05, wst) };
      const kl = [], z = (a, b) => z01((t - a) / (b - a)), obr = z(4.9, 5.2), rz = z(6.5, 6.66), pad = z(6.5, 6.92);
      if (t > 6.5) kl.push([20, Math.min(1, pad * 5), lerp(-14, 0, pad), lerp(-46, 0, pad * pad) - Math.sin(z(6.92, 7.12) * Math.PI) * 2.5, lerp(-0.5, 0, pad), 18, -10]);
      if (obr < 1) kl.push([Math.floor(q * 2.25 * 16) % 16, wych(obr)]);
      if (obr > 0 && rz < 1) kl.push([16, Math.min(wch(obr), wych(rz))]);
      if (rz > 0) kl.push([upadek(t, 7.15, 0.55, 7.84, 0.62, [17, 28, 11, 18, 39, 13, 19]), wch(rz)]);
      return { kl, poza, dx: lerp(-92, 0, q), dy: lerp(26, 0, q), rzeczy: [['worek', lerp(-3, -21, w), lerp(wst > 0.5 ? -69 : -70, -8, w * w), lerp(-0.25, 0.1, w), 1.05]] }; } },
    { x: 78, y: 26, s: CHLOPAK, ruch: t => {   // chłopak zamiata mąkę
      const f = Math.sin(t * 3.4), wst = od(t, 4.95, 5.4), up = z01((t - 7.5) / 0.85), m = od(t, 7.35, 7.7);
      const zam = { bok: 0, by: 35, sklon: 0.24, prawa: [11 + f * 2.5, -37], lewa: [8 + f * 2, -50], nogaP: [6, 0], nogaL: [-6, 0], glowa: [2, 1.5] };
      const poza = up > 0 ? pada({ ...TYLEM, bok: 0.75 }, up) : wst > 0.5 ? { ...TYLEM, bok: 0.75, prawa: [11, -36] } : zam;
      const kl = [], z = (a, b) => z01((t - a) / (b - a)), obr = z(4.95, 5.25), pus = z(7.35, 7.5), sp = z(7.35, 7.78), g = z01(0.5 + f * 2.2);
      if (pus > 0) kl.push([27, Math.min(1, pus * 1.6), lerp(-12, 0, sp), 0, (1 - sp * sp) * 1.35, 28, -4]);
      if (obr < 1) kl.push([21, wch(g) * wych(obr), 0, 0, f * 0.025], [22, wch(1 - g) * wych(obr), 0, 0, f * 0.025]);
      if (obr > 0 && pus < 1) kl.push([23, Math.min(wch(obr), wych(pus))]);
      if (pus > 0) kl.push([upadek(t, 7.55, 0.5, 8.18, 0.58, [24, 52, 11, 25, 63, 13, 26]), wch(pus)]);
      return { kl, odbijKl: 1, poza, odbij: wst > 0.5 ? 1 : -1, rzeczy: [wst > 0.5 ? ['miotla', lerp(12, 20, m), lerp(-62, -5, m), lerp(13, -12, m), -2] : ['miotla', 7 + f * 2, -56, 17 + f * 7, -3]] }; } },
  ] },
  jezioro: { obraz: 'jezioro', trwa: 12.4, sypie: [11.4, 12.4], kto: [
    { x: 40, y: -6, s: KOBIETA, ruch: t => {   // sadza dziecko w łodzi, odpycha i macha
      const pch = od(t, 2.3, 3.2) * (1 - od(t, 3.5, 4.2)), sadza = 1 - od(t, 1.6, 2.2), mach = od(t, 4.3, 4.8);
      const poza = { bok: lerp(0, 0.25, mach), by: 37, sklon: 0.08 + sadza * 0.22 + pch * 0.42, prawa: mach > 0.4 ? [13 + Math.sin(t * 5.2) * 4.5, -84] : [lerp(12, 21, Math.max(pch, sadza * 0.7)), lerp(-36, -42, pch)], lokP: mach > 0.4 ? 1 : -1, lewa: [lerp(5, 20, Math.max(pch, sadza * 0.7)), -38], lokL: -1, nogaP: [4 + pch * 5, 0], nogaL: [-5, 0], wiatr: 1.5 };
      const kl = [[t < 2.45 ? kd('jezioro', 'K0', zz(t, 1.9, 2.45)) : t < 4.25 ? (t < 3.55 ? ciag('jezioro', 'K0')[0] + 10 : kd('jezioro', 'K1', zz(t, 3.55, 4.25))) : wa('jezioro', 'K2', -Math.cos((t - 4.25) * 5.4)), 1]];
      return { kl, poza, odbij: -1, dx: -pch * 9, woda: 21, sypie: od(t, 7.6, 9) }; } },
    { x: -51, y: 22, s: DZIECKO, rzecz: true, wiel: 1.6, ruch: t => {   // łódź; dziecko siedzi w niej do mgły; v723: łódź wielkości prawdziwej (wiel), dziecko to osobny rysunek
      const q = z01((t - 2.6) / 6.2), pl = q * q * (2.2 - 1.2 * q), mgla = od(t, 6.6, 8.2), pust = t > 8.5, wr = od(t, 8.6, 9.8);
      const kol = Math.sin(t * 1.7) * 1.1;
      return { kl: [[ciag('jezioro', 'L1')[0], 1, -12, 6 + kol, Math.sin(t * 1.7 + 0.8) * 0.012, 0, 0]], poza: { bok: 0.3, by: 12, sklon: 0.02, prawa: [6, -16], lewa: [-3, -16], nogaP: [9, -4], nogaL: [6, -4] }, bezPostaci: pust, postacDy: -17 + kol, postacDx: 2, rzeczy: [['lodz', 0, kol, 0.92]], dx: pust ? lerp(-330, -372, z01((t - 8.6) / 3.6)) : -pl * 46, dy: pust ? lerp(150, 172, z01((t - 8.6) / 3.6)) : pl * 96, alfa: pust ? wr * 0.9 : 1 - mgla, woda: 0, zanik: 6 }; } },
    { x: -52.6, y: 11, s: DZIECKO, tylko: true, rzecz: true, wiel: 1.1, nad: 14, ruch: t => {   // v723: dziecko na ławce łodzi
      const q = z01((t - 2.6) / 6.2), pl = q * q * (2.2 - 1.2 * q), kol = Math.sin(t * 1.7) * 1.1;
      return { kl: [[ciag('jezioro', 'L0')[0], 1, -12, 6 + kol * 1.45, Math.sin(t * 1.7 + 0.8) * 0.012, 0, 0]], poza: STOI, dx: -pl * 46, dy: pl * 96, alfa: t > 8.5 ? 0 : 1 - od(t, 6.6, 8.2), woda: 0, zanik: 6 }; } },
  ] },
  brama: { obraz: 'brama', trwa: 10.6, sypie: [9, 10.5], okiennice: [2.2, 3.9, 5.6, 7.1], kto: [
    { x: 0, y: 0, s: PIECZETARZ, ruch: t => ({ kl: plaszcz(t), poza: { ...TYLEM, przed: 'tyl', lokP: 1, prawa: [17 + Math.sin(t * 0.9) * 0.6, -31], lewa: [-13, -33], glowa: [0, od(t, 7.6, 8.4) * 2.6], sklon: od(t, 7.6, 8.6) * 0.05, wiatr: 1.5 + Math.sin(t * 1.3), rabek: 3 + Math.sin(t * 1.6) * 0.5 } }) },
  ] },
  kosciol: { obraz: 'kosciol', trwa: 11, sypie: [8.1, 9.3], dzwieki: [[0.9, 'dzwon-1', 0.42], [3.1, 'dzwon-1', 0.42], [5.3, 'dzwon-1', 0.42], [9.4, 'dzwon-1', 0.5]], lina: { x: -84, y: -110, puszcza: 5.7, dlon: t => { const c = Math.sin(t * Math.PI * 2 / 2.2) * (t > 5.5 ? Math.exp(5.5 - t) : 1), p = 1 - c; return p < 1 ? [1 - 4 * p, -76 + 13 * p] : [-3 - 2 * (p - 1), -63 + 19 * (p - 1)]; } }, kto: [
    { x: -72, y: -108, s: { stroj: 'szata', glowa: 'kaptur0' }, ruch: t => {   // dzwonnik
      const c = Math.sin(t * Math.PI * 2 / 2.2), pus = od(t, 5.6, 6.1), h = -72 - c * 13;
      const p = 1 - c, kl = [[t < 5.5 ? ciag('kosciol', 'D0')[0] + Math.round(p < 1 ? p * 7 : 7 + (p - 1) * 9) : kd('kosciol', 'D1', zz(t, 5.5, 6.1)), 1, 6]];
      return { kl, odbij: -1, poza: { bok: 0.1, by: 36 - (1 - pus) * Math.max(0, -c) * 5, sklon: lerp(0.06 - c * 0.07, 0.02, pus), prawa: [lerp(12, 9, pus), lerp(h, -34, pus)], lewa: [lerp(11, 2, pus), lerp(h + 9, -34, pus)], lokP: 1, lokL: 1, nogaP: [5, 0], nogaL: [-5, 0], glowa: [0, -pus * 0.8] } }; } },
    ...[[-56, 0, 0, 1], [-2, -20, 3, 1], [-22, 44, 4, 1], [42, 14, 1, 1], [-92, 42, 5, 1]].map(([x, y, i, o], n) => ({ x, y, s: LUD[i], ruch: t => {
      const q = od(t, 6.6 + n * 0.04, 7.2 + n * 0.04), kol = Math.sin(t * 1.1 + n) * 0.6;
      return { kl: [[kd('kosciol', 'M' + 'CBCBD'[n], zz(t, 6.5 + n * 0.09, 7.05 + n * 0.09)), 1, 0, 0, Math.sin(t * 1.1 + n) * 0.007, 0, 0]], odbijKl: -1, odbij: q > 0.5 ? o : -1, poza: { ...KLECZY, bok: q > 0.5 ? 0.62 : 0.5, sklon: lerp(0.2, 0.02, q) + kol * 0.01, glowa: [lerp(2.6, 0, q), lerp(3.4, -0.6, q)] } }; } })),
  ] },
  rynek: { obraz: 'rynek', trwa: 11, sypie: [9.6, 10.9], kto: [
    ...[[-112, -34, 0, 1.5, 1], [-66, 44, 1, 2.3, -1], [74, 52, 2, 1.9, 1], [118, -22, 3, 3.0, -1], [-66, -78, 4, 2.7, 1], [60, -66, 5, 3.6, -1]].map(([x, y, i, kiedy, str]) => ({ x, y, s: LUD[i], ruch: t => {
      const up = z01((t - kiedy) / 1.05), drzy = t > kiedy - 0.7 && t < kiedy ? Math.sin(t * 40) * 0.5 : 0;
      const kto = 'CBDBCD'[i], kl = [[t < kiedy ? kd('rynek', kto + 0, zz(t, kiedy - 0.6, kiedy - 0.1)) : t < kiedy + 0.55 ? kd('rynek', kto + 1, zz(t, kiedy, kiedy + 0.5)) : kd('rynek', kto + 2, zz(t, kiedy + 0.6, kiedy + 1.2)), 1]];
      return { kl, odbijKl: [1, -1, 1, 1, -1, -1][i], odbij: str, dx: drzy, poza: up > 0 ? pada({ ...STOI, bok: 0.6 }, up) : miesz({ ...STOI, bok: 0.6 }, { ...STOI, bok: 0.6, by: 34, sklon: 0.16, prawa: [5, -52], lewa: [1, -50], glowa: [1.5, 2] }, od(t, kiedy - 1, kiedy)), sypie: od(t, 7 + i * 0.25, 8.6 + i * 0.25) }; } })),
    { x: 0, y: 0, s: PIECZETARZ, ruch: t => {   // stoi jeden, ogląda dłoń, odwraca głowę na bohatera
      const r = od(t, 4, 5.2) * (1 - od(t, 7.7, 8.4) * 0.55), pal = od(t, 5, 5.5), pat = od(t, 7.1, 7.6);
      const kl = [[t < 7.1 ? kd('rynek', 'P0', zz(t, 4, 5)) : kd('rynek', 'P1', zz(t, 7.1, 7.6)), 1]];
      return { kl, poza: { ...STOI, bok: 0.8, czern: 0, palce: pal > 0.5 && pat < 0.9, lokP: r > 0.1 ? 1 : -1, prawa: [lerp(12, 9, r), lerp(-32, -60, r)], glowa: [lerp(0, 1.8, r) * (1 - pat), lerp(0, 2.4, r) * (1 - pat) - pat * 0.6], wzrok: lerp(1.6, 0, pat), wiatr: 1.2 } }; } },
  ] },
  chata: { obraz: 'chata', trwa: 10.6, sypie: [9.2, 10.5], kto: [
    { x: 0, y: 0, s: ZBROJNY, ruch: t => {   // ktoś w zbroi, tyłem, przy kołysce
      const k = Math.sin(t * 2.1), n = Math.sin(t * 5.6) * (Math.sin(t * 0.8) > -0.4 ? 1 : 0);
      const kl = [[ciag('chata', 'Z0')[0] + Math.round(2 + n * (n > 0 ? 4 : 2)), 1, -16], [wa('chata', 'Z1', k), 1, -16]];
      return { kl, zanik: 5, rzeczy: [['pien', 0, 1, 'pod'], ['kolyska', 37, 4, k * 0.13, 'pod'], ['noz', 9 + n * 2.4, -31 - n * 1.5, -0.6]], poza: { bok: 0.88, tyl: true, by: 17, sklon: 0.07, prawa: [9 + n * 2.2, -30 - n * 1.4], lewa: [-3, -29], lokP: -1, nogaP: [22, 1 - k * 1.2], nogaL: [-9, 3], kolano: -1, glowa: [1.4, 2.6 + n * 0.1], wiatr: 0.6 } }; } },
    { x: 38, y: -2, s: ZBROJNY, tylko: true, ruch: t => ({ kl: [[ciag('chata', 'Z2')[0], 1, 0, 0, Math.sin(t * 2.1) * 0.05, -4, 0]], poza: STOI }) },   // kołyska (tylko z arkusza)
  ] },
};

// ---- zegar (walka.js, raz na krok). pom: { powiedz, serce, noc }. gra.echo: { id, x, y, t, stan: 'gra' | 'rozsypka', q }
export function krokEcha(gra, dt, lista, pom) {
  if (!lista || !lista.length) return; const b = gra.bohater, L = ECHA_LICZBY;
  let e = gra.echo;
  if (!e) {
    if (gra.faza !== 'wstep' || gra.krypta || gra.decyzja || gra.rozmowa) return;
    const s = lista.find(s => s.noc <= pom.noc && !gra.echaWidziane.includes(s.id) && !gra.echaRozsypane.includes(s.id) && Math.hypot(b.x - s.x, (b.y - s.y) * 1.25) < (s.rusza || L.rusza));
    if (s) { gra.echo = { id: s.id, x: s.x, y: s.y, t: 0, stan: 'gra', q: 0 }; gra.zdarzenia.push({ typ: 'echo', x: s.x, y: s.y, co: 'wchodzi' }); }
    return;
  }
  const S = SCENY[e.id], opis = lista.find(s => s.id === e.id); if (!S || !opis) { gra.echo = null; return; }
  if (e.stan === 'rozsypka') { e.t += dt * 0.35; if ((e.q += dt / L.rozsypka) >= 1) gra.echo = null; return; }
  const t0 = e.t; e.t += dt;
  for (const [t, n, g] of S.dzwieki || []) if (t0 < t && e.t >= t) gra.zdarzenia.push({ typ: 'probka', n, glos: g });
  const blisko = S.kto.some(k => { if (k.tylko) return false; const r = k.ruch(e.t); return !((r.sypie || 0) > 0.7) && (r.alfa ?? 1) > 0.3 && Math.hypot(b.x - e.x - k.x - (r.dx || 0), (b.y - e.y - k.y - (r.dy || 0)) * 1.3) < L.blisko; });
  if (gra.faza !== 'wstep' || (blisko && e.t < S.sypie[0])) { e.stan = 'rozsypka'; e.q = 0; if (blisko) gra.echaRozsypane.push(e.id); gra.zdarzenia.push({ typ: 'echo', x: e.x, y: e.y, co: 'rozsypka' }); return; }
  if (Math.hypot(b.x - e.x, b.y - e.y) > L.gubi) { e.stan = 'rozsypka'; e.q = 0; return; }   // odszedł w połowie: może wrócić jeszcze tego wieczoru
  if (e.t >= S.trwa) { gra.echo = null; gra.echaWidziane.push(e.id); if (opis.mysl) pom.powiedz(opis.mysl); if (opis.serce) pom.serce(opis.serce); }
}
