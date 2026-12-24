// v649: dziennik próby. Gra sama notuje przebieg testu, a przycisk w pauzie („Raport z próby”) zapisuje go do pliku dla Brata.
// Tylko czyta stan gry i zdarzenia klatki: niczego w grze nie zmienia i niczego nie wysyła, wszystko leży w pamięci przeglądarki.
// Notuje: fazy i fale (czas, życie, monety, Skaza, klatki), ciosy z podziałem na wrogów, zabitych, upadki, zakupy, naukę, wybory,
// ślad bohatera co 5 s, miejsca, w których bohater stał mimo wciśniętego chodzenia, błędy konsoli i miejsca zaznaczone klawiszem F2.
// Do wydania gry dla graczy: PROBA = false (przycisk, F2 i zapis znikają).
import { MAPA } from './swiat.js';
import { ETAPY, trudnosc } from './dane.js';

export const PROBA = typeof localStorage !== 'undefined' && !new URLSearchParams(location.search).has('bezproby');
const KLUCZ = 'noc-proba', MAKS = 4000;
const teraz = () => Date.now(), z1 = v => Math.round(v * 10) / 10;
let d = null, ost = null, odcinek = null, zapisZa = 0, sladZa = 0, stoi = null, padli = new WeakSet(), bledow = 0, zmiana = false, ostKlatka = 0;

function wczytaj() {
  if (d) return d;
  try { d = JSON.parse(localStorage.getItem(KLUCZ)); } catch (e) { d = null; }
  if (!d || !Array.isArray(d.wpisy)) d = { wersja: 1, od: teraz(), wpisy: [] };
  return d;
}
function wpis(co, dane) {
  const w = wczytaj().wpisy; w.push([Math.round((teraz() - d.od) / 1000), co, dane]); zmiana = true;
  if (w.length > MAKS) w.splice(0, w.length - MAKS);
}
function zapisz() { if (!d || !zmiana) return; zmiana = false; try { let t = JSON.stringify(d); if (t.length > 6e5) { d.wpisy.splice(0, d.wpisy.length >> 2); t = JSON.stringify(d); } localStorage.setItem(KLUCZ, t); } catch (e) { d.wpisy.splice(0, d.wpisy.length >> 1); } }

const stanTeraz = gra => { const b = gra.bohater; return { zycie: Math.round(b.zycie), max: b.zycieMax, monety: gra.grosze || 0, mikstury: b.mikstury || 0, skaza: Math.round((gra.przemiana || 0) * 100), dosw: gra.dosw || 0, umie: (gra.ulepszenia || []).slice() }; };
const nazwa = e => (e.typ && e.typ.nazwa) || '?';
function kto(gra) {   // kto zadał cios: najbliższy wróg w trakcie ataku, a gdy takiego nie ma, najbliższy w ogóle
  const b = gra.bohater; let naj = null, nd = 1e9;
  for (const e of gra.wrogowie) { if (e.zycie <= 0) continue; const q = Math.hypot(e.x - b.x, e.y - b.y) + (/zamach|cios|ciecie|skok|szarza/.test(e.stan || '') ? 0 : 160); if (q < nd) { nd = q; naj = e; } }
  return naj && nd < 420 ? nazwa(naj) : 'coś innego';
}
let zywiOst = [];
function otworz(gra) { odcinek = { faza: gra.faza, etap: gra.etap, od: gra.czas || 0, rany: {}, zabici: {}, parowania: (gra.statystyki || {}).parowania || 0, uniki: 0, umiejetnosci: {}, mikstury: 0, minZycie: 1e9, klatek: 0, ms: 0, ponad50: 0, slad: [] }; }
function zamknij(gra) {
  const o = odcinek; if (!o) return; odcinek = null;
  const czas = z1((gra.czas || 0) - o.od); if (czas < 0.5 && !Object.keys(o.rany).length) return;
  const walka = o.faza === 'walka';
  wpis(walka ? 'fala' : 'faza', { mapa: MAPA, noc: gra.nocKurhanu || gra.noc || 0, faza: o.faza, etap: o.etap, nazwa: walka && ETAPY[o.etap] ? ETAPY[o.etap].nazwa : undefined, czas, ...stanTeraz(gra),
    ...(walka ? { minZycie: o.minZycie < 1e9 ? Math.round(o.minZycie) : undefined, rany: o.rany, zabici: o.zabici, parowania: ((gra.statystyki || {}).parowania || 0) - o.parowania, uniki: o.uniki, umiejetnosci: o.umiejetnosci, mikstury_wypite: o.mikstury } : {}),
    fps: o.ms ? Math.round(o.klatek * 1000 / o.ms) : 0, klatek_ponad50ms: o.ponad50, slad: o.slad });
}

// raz na klatkę z main.js, po aktualizacji gry; zd = zdarzenia klatki, w = wejście gracza (tylko do odczytu)
export function probaKlatki(gra, zd, w, pauza) {
  if (!PROBA || !gra || !gra.bohater) return;
  try { klatka(gra, zd, w, pauza); } catch (e) { if (bledow++ < 3) console.warn('[próba]', e); }
}
function klatka(gra, zd, w, pauza) {
  const t = teraz(), ms = t - ostKlatka, b = gra.bohater; ostKlatka = t;
  if (t > zapisZa) { zapisZa = t + 10000; zapisz(); }
  if (pauza) { ost = null; stoi = null; return; }
  if (!odcinek) otworz(gra);
  if (odcinek.faza !== gra.faza || odcinek.etap !== gra.etap) { zamknij(gra); otworz(gra); }
  const o = odcinek;
  if (ms > 0 && ms < 1000) { o.klatek++; o.ms += ms; if (ms > 50) o.ponad50++; }
  o.minZycie = Math.min(o.minZycie, b.zycie);
  if (ost && b.stan === 'unik' && ost.stan !== 'unik') o.uniki++;
  for (const e of new Set([...zywiOst, ...gra.wrogowie])) if ((e.zycie <= 0 || e.stan === 'martwy') && !padli.has(e)) {   // v693 (Grok): zwykły potwór znika z listy w tej samej klatce, w której pada, więc patrzymy też na listę z poprzedniej
    padli.add(e); const n = nazwa(e); o.zabici[n] = (o.zabici[n] || 0) + 1; }
  zywiOst = gra.wrogowie.filter(e => e.zycie > 0);
  for (const z of zd) {
    if (z.typ === 'rana') { const n = kto(gra), r = o.rany[n] || (o.rany[n] = [0, 0]); r[0]++; if (ost) r[1] = z1(r[1] + Math.max(0, ost.zycie - Math.max(0, b.zycie))); }
    else if (z.typ === 'umiejetnosc') o.umiejetnosci[z.id] = (o.umiejetnosci[z.id] || 0) + 1;
    else if (z.typ === 'naucz' || z.typ === 'ulepszenie' || z.typ === 'zalozone' || z.typ === 'dar') wpis(z.typ, { id: z.id, monety: gra.grosze || 0 });
    else if (z.typ === 'boss' || z.typ === 'przemiana' || z.typ === 'bossPadl') wpis(z.typ, { czas_fali: z1((gra.czas || 0) - o.od), ...stanTeraz(gra) });
  }
  if (ost && ost.zyje && b.stan === 'upadl') wpis('upadek', { mapa: MAPA, noc: gra.nocKurhanu || gra.noc || 0, etap: ost.etap, x: b.x | 0, y: b.y | 0, kto: kto(gra), pochlonieta: !!gra.pochlonieta, zywi: gra.wrogowie.filter(e => e.zycie > 0).reduce((s, e) => (s[nazwa(e)] = (s[nazwa(e)] || 0) + 1, s), {}), monety: gra.grosze || 0, mikstury: b.mikstury || 0 });
  if (ost) {
    if (b.pije && !ost.pije) o.mikstury++;
    if (gra.grosze < ost.monety) wpis('wydane', { ile: ost.monety - gra.grosze, zostalo: gra.grosze });
    if ((gra.poszlaki || []).length > ost.poszlaki) wpis('wybor', { flaga: gra.poszlaki.slice(ost.poszlaki) });
  }
  // stoi, choć gracz każe iść: ściana, której nie widać, albo za wąskie przejście
  if (w && Math.hypot(w.ruchX || 0, w.ruchY || 0) > 0.3 && b.stan === 'wolny' && !b.siedzi && !gra.rozmowa && !gra.sen) {
    if (!stoi || Math.hypot(b.x - stoi.x, b.y - stoi.y) > 10) stoi = { x: b.x, y: b.y, od: t };
    else if (t - stoi.od > 1500 && !stoi.jest) { stoi.jest = true; wpis('zaciety', { mapa: MAPA, x: b.x | 0, y: b.y | 0, ruch: [z1(w.ruchX || 0), z1(w.ruchY || 0)], faza: gra.faza }); }
  } else stoi = null;
  if (t > sladZa) { sladZa = t + 5000; const q = [b.x | 0, b.y | 0], p = o.slad[o.slad.length - 1]; if ((!p || p[0] !== q[0] || p[1] !== q[1]) && o.slad.length < 240) o.slad.push(q); }
  ost = { pije: !!b.pije, zycie: b.zycie, stan: b.stan, zyje: b.stan !== 'upadl', etap: gra.etap, monety: gra.grosze || 0, mikstury: b.mikstury || 0, poszlaki: (gra.poszlaki || []).length };
}

export function probaStart(gra, dotyk) {
  if (!PROBA) return;
  wpis('start', { mapa: MAPA, noc: gra.nocKurhanu || gra.noc || 0, trudnosc: trudnosc(), dotyk: !!dotyk, okno: [innerWidth, innerHeight], plik: document.lastModified, kiedy: new Date().toLocaleString('pl-PL'), ...stanTeraz(gra) }); zapisz();
}
// F2: gracz zaznacza miejsce, w którym coś jest nie tak
export function zaznacz(gra) {
  if (!PROBA || !gra || !gra.bohater) return 0;
  const b = gra.bohater, ekran = document.querySelector('.ekran:not([hidden])');
  wpis('znak', { mapa: MAPA, noc: gra.nocKurhanu || gra.noc || 0, faza: gra.faza, etap: gra.etap, x: b.x | 0, y: b.y | 0, stan: b.stan, ekran: ekran ? ekran.id : null, mysl: gra.mysl && gra.mysl.czas > 0 ? gra.mysl.tekst : null, wrogowie: gra.wrogowie.filter(e => e.zycie > 0 && Math.hypot(e.x - b.x, e.y - b.y) < 700).map(e => [nazwa(e), e.x | 0, e.y | 0, e.stan]) }); zapisz();
  return d.wpisy.filter(w => w[1] === 'znak').length;
}
export function pobierzRaport(gra) {
  if (gra && odcinek) { zamknij(gra); }
  zapisz(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(wczytaj())], { type: 'application/json' }));
  const k = new Date(), dw = n => String(n).padStart(2, '0'); a.download = `raport-z-proby-${dw(k.getDate())}-${dw(k.getMonth() + 1)}-${dw(k.getHours())}${dw(k.getMinutes())}.json`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); return a.download;
}
if (PROBA && typeof window !== 'undefined') {
  let n = 0; const blad = (co, gdzie) => { if (n++ < 20) { wpis('blad', { co: String(co).slice(0, 300), gdzie: String(gdzie || '').slice(0, 300) }); zapisz(); } };
  addEventListener('error', e => { if (e.message) blad(e.message, (e.filename || '').split('/').pop() + ':' + e.lineno); });
  addEventListener('unhandledrejection', e => blad((e.reason && e.reason.message) || e.reason, 'obietnica'));
  addEventListener('pagehide', zapisz); document.addEventListener('visibilitychange', () => { if (document.hidden) zapisz(); });
}
