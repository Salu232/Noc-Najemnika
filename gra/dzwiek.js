import { ROZDZIAL } from './swiat.js';   // E0.3: odgłosy, ambient i zestaw dźwięków z opisu rozdziału (gra/rozdzialy/)
import { glosnoscZ } from './opcje.js';   // v640: suwaki głośności z pauzy
// Dźwięki składane w przeglądarce (Web Audio), bez plików. Prowizorka, dopóki nie wybierzemy prawdziwych.
// v640: calosc (cisza przy parowaniu przygasza wszystko) ← glosnosc (reszta dźwięków) i muzG (muzyka); głosy idą osobno, elementem audio
let ac = null, calosc = null, glosnosc = null, otG = null, cel = null, muzG = null, szumBufor = null, wlaczony = true;

const WALKA = 0.8;   // v796 (Sal: „walka już jest dobra, minimalnie te dźwięki przyciszyć”): 2 dB ciszej niż dotąd
// cel: dokąd idą dźwięki z kodu i próbki; na czas otoczenie() to otG, więc wiatr, ogień i las mają swój suwak

export function obudzDzwiek() {
  try {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); calosc = ac.createGain(); calosc.gain.value = 0.55; calosc.connect(ac.destination);
      glosnosc = cel = ac.createGain(); glosnosc.connect(calosc); otG = ac.createGain(); otG.connect(calosc); muzG = ac.createGain(); muzG.connect(calosc); ustawGlosnosci();
      szumBufor = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
      const d = szumBufor.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      wczytajUtwor(); wczytajProbki();
    }
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { ac = null; }
}

// v640: wołane po ruszeniu suwaka w pauzie; działa od razu, także na muzykę i kwestię, które już grają
export function ustawGlosnosci() {
  if (glosTeraz) glosTeraz.volume = glosnoscZ('glosy');
  if (!ac) return;
  glosnosc.gain.value = WALKA * glosnoscZ('reszta'); otG.gain.value = glosnoscZ('otoczenie'); muzG.gain.value = glosnoscZ('muzyka'); if (stalG) stalG.gain.value = 0.55 * WALKA * glosnoscZ('reszta');
}

export function przelaczDzwiek() { wlaczony = !wlaczony; if (!wlaczony) uciszGlos(); return wlaczony; }
export const dzwiekWlaczony = () => wlaczony;
// v216: gra przeszła na nową mapę w ramce (pełny ekran zostaje), więc stara strona milknie na dobre
export function wyciszWszystko() { wlaczony = false; uciszGlos(); try { if (ac) ac.suspend(); } catch (e) { /* */ } }

function obwiednia(g, t, szczyt, atak, zanik) {
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(szczyt, t + atak); g.gain.exponentialRampToValueAtTime(0.0001, t + atak + zanik);
}
function szum(t, czas, filtr, od, doHz, szczyt, q = 1) {
  const z = ac.createBufferSource(); z.buffer = szumBufor;
  const f = ac.createBiquadFilter(); f.type = filtr; f.Q.value = q; f.frequency.setValueAtTime(od, t); f.frequency.exponentialRampToValueAtTime(doHz, t + czas);
  const g = ac.createGain(); obwiednia(g, t, szczyt, 0.01, czas);
  z.connect(f); f.connect(g); g.connect(cel); z.start(t, Math.random() * 0.2); z.stop(t + czas + 0.05);
}
function ton(t, czas, typ, od, doHz, szczyt) {
  const o = ac.createOscillator(); o.type = typ; o.frequency.setValueAtTime(od, t); o.frequency.exponentialRampToValueAtTime(doHz, t + czas);
  const g = ac.createGain(); obwiednia(g, t, szczyt, 0.005, czas);
  o.connect(g); g.connect(cel); o.start(t); o.stop(t + czas + 0.05);
}

// v593: stal o stal. Kilka nieharmonicznych tonów (jak w prawdziwej klindze), wysokie gasną szybciej. Idzie obok wspólnej głośności, żeby cisza przy parowaniu go nie przygasiła
let stalG = null;
const STOPNIE = [1, 1.122, 1.335];   // v594: każda kolejna wymiana brzmi wyżej
function stal(t, baza, czas, szczyt, jasna = 1) {
  if (!stalG) { stalG = ac.createGain(); stalG.gain.value = 0.55 * WALKA * glosnoscZ('reszta'); stalG.connect(ac.destination); }
  const st = 1 + (Math.random() - 0.5) * 0.05;
  for (const [m, g, d] of [[1, 1, 1], [1.483, 0.62, 0.8], [2.09, 0.5 * jasna, 0.62], [2.756, 0.34 * jasna, 0.42], [3.91, 0.2 * jasna, 0.26]]) {
    const o = ac.createOscillator(), w = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(baza * m * st * 1.012, t); o.frequency.exponentialRampToValueAtTime(baza * m * st, t + 0.05);
    obwiednia(w, t, szczyt * g, 0.002, czas * d); o.connect(w); w.connect(stalG); o.start(t); o.stop(t + czas * d + 0.05);
  }
}
function cisza(t, dno, trwa, wraca) { const g = calosc.gain; g.cancelScheduledValues(t); g.setValueAtTime(0.55, t); g.linearRampToValueAtTime(0.55 * dno, t + 0.012); g.setValueAtTime(0.55 * dno, t + trwa); g.linearRampToValueAtTime(0.55, t + trwa + wraca); }

export function zagraj(z) {
  if (!ac || !wlaczony || ac.state !== 'running') return;
  const t = ac.currentTime;
  if (z.wiedzma) {                                                      // wiedźma bagna: głos z jej filmów
    // v194 (nagrania Patryka głosem Gacrux, 1 XII): przy czarze czasem pada słowo, co najmniej 7 s przerwy między kwestiami;
    // poza tym zostaje dźwięk czaru z kodu
    if (z.typ === 'rzut' && t - (ostatnio.kwestia ?? -9) > 7 && Math.random() < 0.45) {
      const n = ['wiedzma-rzut-1', 'wiedzma-rzut-2', 'wiedzma-rzut-3'][(Math.random() * 3) | 0];
      if (probki[n]) { ostatnio.kwestia = t; probka(n, 1, 0); }
    }
    if (z.typ === 'jek' && t - (ostatnio.kwestia ?? -9) > 1.5 && probka('wiedzma-jek', 0.8, 5)) return;   // nie wchodzi w słowa
    // v194c (Antigravity, bagno 4: „Powstańcie z mułu” 7 razy w 2 minuty): ta sama kwestia najwyżej co 30 s, inna co 6 s
    if (z.typ === 'glos' && z.kwestia) { if (t - (ostatnio.kwestia ?? -9) > 6 && t - (ostatnio['k:' + z.n] ?? -99) > 30) { ostatnio.kwestia = t; ostatnio['k:' + z.n] = t; probka(z.n, 1, 0); } return; }
    if (z.typ === 'bossPadl') { ostatnio.kwestia = t + 3; if (!filmPrzemiany(t, 'wiedzma-kleka')) probka('wiedzma-upadek', 1, 2); }
    if (z.typ === 'glos') { ostatnio.kwestia = t + Math.max(0, (probki[z.n]?.duration ?? 3) - 4); probka(z.n, 1, 1); return; }   // długie kwestie: inne czekają, aż skończy
  }
  // v254: handel i kartka z plików od Atiego; bez pliku zostaje dźwięk z kodu
  if (z.typ === 'grosze' && probka('monety-handel', 0.7, 0.25)) return;
  if (z.typ === 'kartka' && probka('notatka-papier', 0.42, 0.5)) return;   // audyt_v348 (01_Polana #6): ściszono o ~58%
  if (z.typ === 'wir_wybuch' && z.bomba && probka('bomba-wybuch', 1, 0.1)) return;   // v268: pliki Patryka
  if (z.typ === 'rzut' && z.id && probka('noz-rzut', z.id === 'bomba' ? 0.6 : 0.8, 0.05)) return;   // jeden świst do noży i bomby
  if (z.typ === 'trucizna_ostrze' && probka('trucizna-naloz', 0.9, 0.3)) return;
  if (z.typ === 'pochodnia' && probka('piolun-syk', 0.8, 0.3)) return;   // v791
  if (z.typ === 'sol' && probka('notatka-papier', 0.5, 0.3)) return;
  if (z.typ === 'sol_pekla' && probka('posag-rozpad', 0.22, 0.3)) return;
  if (z.typ === 'wypal' && probka('piolun-syk', 1, 0.5)) return;   /* v311: piołun syczy w żarze; v318: syk z pliku Atiego */
  if (z.typ === 'napar' && probka('mikstura-lyk', 0.7, 0.5)) return;
  // v318 (dźwięki Atiego pod gify, 5 XII 01:35 i 02:35)
  if (z.typ === 'mikstura' && probka('mikstura-lyk', 0.85, 0.3)) return;
  if (z.typ === 'pasek_pekl' && probka('awans-dzwiek', 0.8, 1)) return;
  if (z.typ === 'ulepszenie' && z.id !== 'talizman' && probka('kowal-mlot', 0.85, 0.3)) { if (probki['monety-handel']) probka('monety-handel', 0.5, 0.25, 0.15); return; }
  if (z.typ === 'przemiana_pominieta') { uciszPrzemiane(); return; }   // v831
  if (z.typ === 'bicie_serca') { serceDwa(t); return; }   // v621
  if (z.typ === 'sen') { dzwiekSnu(t + 0.9, z.co); return; }   // v626
  if (z.typ === 'echo') { if (z.co === 'wchodzi') { szum(t, 2.4, 'bandpass', 300, 880, 0.07, 2.2); ton(t + 0.1, 2.2, 'sine', 392, 385, 0.022); } else szum(t, 1.2, 'highpass', 2200, 5200, 0.05); return; }   // v624: tchnienie, gdy echo wstaje; suchy szelest, gdy się sypie
  if (z.typ === 'probka' && z.n === 'krok') { krok(0.09); return; }   // drobne kroki w gardzie
  if (z.typ === 'probka') { if (!z.szansa || Math.random() < z.szansa) probka(z.n, z.glos ?? 0.8, z.odstep ?? 1, z.po || 0); return; }
  // v807 (Rana Sala): las milknie, krew szeleści w powietrzu, potem trzy szarpnięcia dartego mięsa; przy zamykaniu sześć szwów. v814: nagrania Sala (rana-rozdarcie, rana-zszycie); bez plików zostają dźwięki z kodu
  // v815 (Krąg Topielców, Bagno): bulgot i ręce, mokra masa w dwóch pchnięciach, źrenica pęka jak szkło; na koniec plusk, długi bulgot i drapanie paznokci. Pliki krag-*.mp3, gdy będą, zastąpią dźwięki z kodu
  // v817 (pomysł i nagranie Sala: „ktoś szepcze imię, którego gracz jeszcze nie zna”): tuż przed bramą, raz na falę, bez napisu
  if (z.typ === 'portal' && !ROZDZIAL.bezPortali && t - (ostatnio.szeptImienia ?? -99) > 20) { const n = `szept-borut-${1 + (Math.random() * 3 | 0)}`; if (probki[n] && probka(n, 0.75, 0, 0.1)) ostatnio.szeptImienia = t; }
  if (ROZDZIAL.rysunek.portal?.krag && !ROZDZIAL.bezPortali && (z.typ === 'portal' || z.typ === 'portal_zamkniety')) {
    const babel = (d, f, g) => { ton(t + d, 0.07 + 30 / f, 'sine', f, f * 1.9, g); };
    if (z.typ === 'portal') {
      const g = otG.gain, v = glosnoscZ('otoczenie'); g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(v * 0.12 + 0.0001, t + 0.5); g.setValueAtTime(v * 0.12 + 0.0001, t + 2.6); g.linearRampToValueAtTime(v, t + 4.8);
      ton(t, 1.1, 'sine', 52, 40, 0.16); for (let i = 0; i < 9; i++) babel(0.45 + Math.random() * 1.3, 90 + Math.random() * 170, 0.10);
      if (!(probki['krag-wstaje'] && probkaTlum('krag-wstaje', 0.9, 0.4, 0.75))) for (const [d, c, m] of [[1.0, 0.45, 0.6], [1.48, 0.6, 1]]) { szum(t + d, c, 'lowpass', 240, 900, 0.36 * m); szum(t + d + c * 0.5, c, 'bandpass', 1300, 500, 0.12 * m, 0.8); ton(t + d, c, 'sine', 48, 74, 0.22 * m); }
      if (!(probki['krag-gardlo'] && probkaTlum('krag-gardlo', 0.9, 0.4, 2.15))) for (const [d, m] of [[2.25, 0.7], [2.55, 1]]) { for (let i = 0; i < 8; i++) szum(t + d + i * 0.02 + Math.random() * 0.02, 0.03, 'bandpass', 1900 + Math.random() * 2600, 900, 0.26 * m, 3); szum(t + d, 0.24, 'lowpass', 700, 140, 0.34 * m); ton(t + d + 0.05, 0.3, 'sine', 120, 42, 0.22 * m); }
    } else if (!(probki['krag-zapada'] && probkaTlum('krag-zapada', 0.9, 0.4, 1.35))) {   // sekunda zapasu: łuk czeka, aż ostatni potwór wyjdzie
      szum(t + 1.3, 0.9, 'lowpass', 320, 1000, 0.3); szum(t + 2.15, 0.7, 'lowpass', 1500, 180, 0.42); ton(t + 2.1, 0.6, 'sine', 80, 34, 0.3); for (let i = 0; i < 16; i++) babel(2.2 + Math.random() * 1.3, 70 + Math.random() * 150, 0.12);
      for (let i = 0; i < 7; i++) szum(t + 2.6 + i * 0.16 + Math.random() * 0.08, 0.09, 'bandpass', 2600, 1700, 0.05, 6);
    }
    return;
  }
  if (ROZDZIAL.rysunek.portal?.rana && !ROZDZIAL.bezPortali && (z.typ === 'portal' || z.typ === 'portal_zamkniety')) {
    if (z.typ === 'portal') {
      const g = otG.gain, v = glosnoscZ('otoczenie'); g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(v * 0.12 + 0.0001, t + 0.5); g.setValueAtTime(v * 0.12 + 0.0001, t + 2.4); g.linearRampToValueAtTime(v, t + 4.6);
      szum(t + 0.1, 0.9, 'bandpass', 500, 1700, 0.05, 3); ton(t, 1.0, 'sine', 58, 44, 0.16);
      if (probki['rana-rozdarcie'] && probkaTlum('rana-rozdarcie', 0.95, 0.4, 1.0)) return;
      for (const [d, c, m] of [[0.95, 0.22, 0.6], [1.45, 0.3, 0.85], [2.0, 0.42, 1]]) { for (let i = 0; i < 7; i++) szum(t + d + i * c / 7 + Math.random() * 0.02, 0.05 + Math.random() * 0.04, 'bandpass', 900 + Math.random() * 900, 260, 0.34 * m, 1.6); szum(t + d, c + 0.12, 'lowpass', 620, 130, 0.36 * m); ton(t + d, c, 'triangle', 92, 48, 0.13 * m); }
    } else {
      if (probki['rana-zszycie'] && probkaTlum('rana-zszycie', 0.85, 0.4, 0.35)) return;
      for (let i = 0; i < 6; i++) { const d = 0.35 + i * 0.22; szum(t + d, 0.13, 'bandpass', 1500 + i * 120, 3300, 0.13, 4); szum(t + d + 0.12, 0.05, 'lowpass', 800, 200, 0.22); }
    }
    return;
  }
  if (z.typ === 'klab') {   // v812: mokre przeciskanie się przez ranę, stopy w błocie, krótki trzask stawów i spływająca czerń
    if (probki['rana-klab'] && probkaTlum('rana-klab', 0.7, 0.2, 0.4, 1.2)) return;
    const m = z.duzy ? 1.35 : 1, o = z.duzy ? 0.3 : 0; szum(t + 0.4, 0.42 * m, 'lowpass', 460 / m, 130, 0.3 * m); for (let i = 0; i < 4; i++) szum(t + 0.45 + i * 0.09 * m, 0.06, 'bandpass', 700 + Math.random() * 500, 300, 0.13, 2);
    szum(t + 1.02 + o, 0.16, 'lowpass', 520 / m, 110, 0.34 * m); ton(t + 1.02 + o, 0.15, 'sine', 84 / m, 38, 0.22 * m); for (let i = 0; i < 5; i++) szum(t + 1.25 + o + i * 0.09 + Math.random() * 0.04, 0.03, 'bandpass', 1500 + Math.random() * 700, 700, 0.05, 5);
    for (const d of [0, 0.055, 0.15, 0.19]) { const q = t + 1.14 + o + d + Math.random() * 0.015; szum(q, 0.018, 'bandpass', (2300 + Math.random() * 900) / m, 1300, 0.3, 3.5); ton(q, 0.022, 'square', (620 + Math.random() * 380) / m, 300, 0.06); }   // Sal: „krótki trzask stawów”
    return;
  }
  // v249 (Patryk, 3 XII): Kurhan ma własny portal i uderzenie posągu; bez pliku zostaje dźwięk z kodu
  if (z.typ === 'portal' && probki['portal-kurhan'] && probka('portal-kurhan', 0.8, 0.6)) return;
  if (z.typ === 'tapniecie' && z.kto === 'posag' && probki['posag-uderzenie']) { probka('posag-uderzenie', 0.9, 0.3); return; }   // v245: dźwięk z pliku (dzwon, drzwi grobowca, posąg)
  switch (z.typ) {
    case 'doskok_obrot': szum(t, 0.35, 'bandpass', 260, 1300, 0.5, 1); szum(t + 0.12, 0.3, 'bandpass', 380, 1700, 0.35, 1); ton(t, 0.2, 'sine', 90, 50, 0.12); break;   // v280: Doskok wędrowca
    case 'zamach_bossa': szum(t, 0.4, 'bandpass', 220, 1000, 0.55, 1); szum(t + 0.15, 0.3, 'bandpass', 300, 1400, 0.4, 1); ton(t, 0.3, 'sawtooth', 100, 55, 0.08); break;   // v272: młynek i wypad wędrowca
    case 'zamach':
      if (z.rodzaj !== 'ciezki' && miecz('miecz-swist', z.mocny || z.rodzaj === 'szeroki' ? 0.5 : z.ciezki ? 0.4 : 0.32, z.mocny || z.rodzaj === 'szeroki' ? 0.72 : z.rodzaj === 'pchniecie' ? 1.25 : z.rodzaj === 'obrot' ? 0.8 : z.ciezki ? 0.86 : z.rodzaj === 'oddolu' ? 1.08 : 1)) break;
      if (z.rodzaj === 'szeroki') { szum(t, 0.3, 'bandpass', 260, 1300, 0.5, 1); szum(t + 0.05, 0.2, 'bandpass', 700, 2100, 0.18, 1.4); ton(t, 0.22, 'sawtooth', 120, 70, 0.06); }   // v745: niski, długi świst dookoła
      else if (z.rodzaj === 'ciezki' && miecz('miecz-ciezki', 0.62)) ton(t + 0.12, 0.38, 'sine', 92, 34, 0.35);   // v766: nagranie od gorka, pod spodem ciche tąpnięcie
      else if (z.rodzaj === 'ciezki') { szum(t, 0.15, 'bandpass', 1500, 320, 0.42, 1.1); ton(t + 0.12, 0.42, 'sine', 92, 34, 0.55); szum(t + 0.12, 0.3, 'lowpass', 900, 140, 0.55, 0.8); szum(t + 0.15, 0.4, 'bandpass', 1900, 700, 0.1, 1.2); }   // v745: spada w dół i tąpnięcie w ziemię
      else if (z.mocny) { szum(t, 0.32, 'bandpass', 250, 1100, 0.5, 1); ton(t, 0.25, 'sawtooth', 110, 60, 0.08); }
      else if (z.rodzaj === 'pchniecie') { szum(t, 0.11, 'bandpass', 1300, 3600, 0.26, 2); ton(t + 0.02, 0.09, 'triangle', 1500, 900, 0.03); }   // v739: krótki, wysoki świst
      else if (z.rodzaj === 'obrot') { szum(t, 0.3, 'bandpass', 420, 1500, 0.32, 1.2); szum(t + 0.12, 0.2, 'bandpass', 700, 2300, 0.22, 1.3); }   // v739: długi świst dookoła
      else if (z.rodzaj === 'oddolu') { szum(t, 0.17, 'bandpass', 420, 2900, 0.3, 1.4); ton(t, 0.12, 'triangle', 240, 620, 0.03); }   // v742: świst idący w górę
      else if (z.ciezki) szum(t, 0.22, 'bandpass', 350, 1300, 0.35, 1.2); else szum(t, 0.13, 'bandpass', 700, 2200, 0.25, 1.3);
      break;
    case 'szal': if (z.pierwszy && miecz('ghul-warkot', 0.6, 0.86)) { ton(t, 0.55, 'sawtooth', 74, 132, 0.07); break; } if (z.pierwszy) { ton(t, 0.55, 'sawtooth', 74, 132, 0.16); ton(t + 0.04, 0.5, 'sawtooth', 79, 121, 0.12); szum(t, 0.6, 'bandpass', 320, 900, 0.34, 2.2); } break;   // v671: warkot watahy
    case 'szal_koniec': ton(t + 0.05, 0.35, 'sawtooth', 210, 95, 0.07); szum(t + 0.05, 0.35, 'bandpass', 900, 380, 0.16, 2); break;   // v671: skowyt i odskok
    case 'nic': miecz('guslarz-czar', 0.42); ton(t, 0.7, 'sine', 392, 523, 0.09); ton(t + 0.12, 0.6, 'sine', 587, 784, 0.06); szum(t, 0.7, 'bandpass', 1400, 2400, 0.07, 5); break;   // v674: nić się wiąże
    case 'nic_pekla': ton(t, 0.12, 'triangle', 1500, 420, 0.26); ton(t + 0.02, 0.4, 'sine', 784, 196, 0.14); szum(t, 0.12, 'highpass', 3600, 2200, 0.2); break;   // v674: struna pęka
    case 'trzesienie': miecz('kolos-krok', 0.5 * z.moc, 0.8); ton(t, 0.5, 'sine', 62, 30, 0.75 * z.moc); szum(t, 0.45, 'lowpass', 260, 60, 0.4 * z.moc); break;   // v676: daleki krok
    case 'utkwila': ton(t, 0.16, 'sine', 120, 48, 0.4); szum(t, 0.14, 'lowpass', 900, 260, 0.36); for (let i = 1; i < 4; i++) szum(t + 0.16 * i, 0.1, 'bandpass', 620 + 90 * i, 380, 0.14, 2.4); break;   // v673: łapy w ziemi i drapanie
    case 'naladowany': ton(t, 0.2, 'sine', 520, 980, 0.18); break;
    case 'trafienie': if (miecz('miecz-cialo', z.mocny ? 1 : 0.85, z.mocny ? 0.86 : 1)) { if (z.mocny) ton(t, 0.14, 'sine', 120, 42, 0.4); break; } ton(t, 0.12, 'sine', 140, 45, 0.6); szum(t, 0.08, 'lowpass', 2200, 500, 0.35); break;
    case 'grzeznie': ton(t, 0.18, 'square', 190, 120, 0.12); szum(t, 0.16, 'bandpass', 1800, 900, 0.3, 3); break;
    case 'blok': if (miecz('blok', 0.6)) { ton(t, 0.12, 'sine', 150, 62, 0.22); break; } ton(t, 0.14, 'sine', 150, 62, 0.5); stal(t, 610 + Math.random() * 90, 0.2, 0.13, 0.7); szum(t, 0.05, 'highpass', 3200, 2000, 0.24); szum(t + 0.03, 0.14, 'lowpass', 500, 180, 0.22); break;   // v593: tępe uderzenie i but w ziemi
    case 'garda_blysk': szum(t, 0.18, 'highpass', 5200, 3200, 0.14); ton(t, 0.16, 'sine', 2600, 3100, 0.05); break;   // v478: szelest stali przy wejściu w gardę
    case 'postawa': if (z.niska) { stal(t, 392, 0.55, 0.06, 0.5); szum(t, 0.3, 'bandpass', 900, 380, 0.16, 1.4); } else { stal(t, 1480, 0.4, 0.045, 1); szum(t, 0.16, 'highpass', 3400, 5600, 0.1); } break;   // v594: niska postawa brzmi nisko, wysoka wysoko
    case 'ciecie_szermierza': szum(t, 0.17, 'bandpass', z.niska ? 480 : 800, z.niska ? 1500 : 2600, 0.36, 1.3); stal(t, z.niska ? 880 : 1318, 0.16, 0.03, 1); break;   // v595: świst jego ostrza
    case 'zwarcie': cisza(t, 0.3, 0.1, 0.6); stal(t, 740, 0.9, 0.2, 1); stal(t + 0.02, 787, 0.9, 0.12, 0.8); for (let k = 1; k < 4; k++) szum(t + 0.16 * k, 0.2, 'bandpass', 2600 + 300 * (k % 2), 1900, 0.09, 5); break;   // v594: ostrza zgrzytają o siebie
    case 'zwarcie_blysk': stal(t, 2217, 0.5, 0.17, 1); break;
    case 'zwarcie_koniec': stal(t, z.wygral ? 1318 : 523, 0.8, 0.2, z.wygral ? 1.15 : 0.6); ton(t, 0.22, 'sine', 130, 48, 0.5); szum(t, 0.12, 'highpass', 3600, 2000, 0.22); break;
    case 'garda_klang': if (z.n) { stal(t, 880 * STOPNIE[z.n - 1], 0.7, 0.2, 1); szum(t, 0.05, 'highpass', 4200, 2400, 0.24); break; } ton(t, 0.5, 'triangle', 1250, 1150, 0.32); ton(t, 0.4, 'sine', 2480, 2300, 0.16); szum(t, 0.08, 'highpass', 4200, 2400, 0.35); break;   // v478: KLANG parowania
    case 'pancerz_pek': for (const [d, f, m] of [[0, 1500, 0.5], [0.035, 2300, 0.34], [0.085, 1250, 0.42], [0.15, 2700, 0.2], [0.23, 1900, 0.13]]) szum(t + d, 0.045, 'bandpass', f, f * 0.5, m, 3.5); ton(t, 0.2, 'triangle', 240, 70, 0.42); szum(t + 0.02, 0.3, 'lowpass', 900, 160, 0.34); break;   // v713: suchy trzask skorupy, za nim sypią się odpryski
    case 'nastawienie': case 'bestia_poznana': stal(t, 880, 0.9, 0.09, 0.9); stal(t + 0.13, 1318, 0.9, 0.08, 0.9); break;   // v719
    case 'riposta': szum(t, 0.09, 'highpass', 3000, 5200, 0.2); stal(t + 0.02, 1480, 0.5, 0.12, 0.9); break;   // v714: krótki świst i czysty dźwięk stali
    case 'dobicie': ton(t, 0.26, 'sine', 120, 38, 0.55); szum(t, 0.16, 'lowpass', 1300, 260, 0.36); stal(t + 0.03, 660, 0.8, 0.14, 0.8); break;   // v714: głuche uderzenie z niskim brzękiem
    case 'malo_zycia': ton(t, 0.13, 'sine', 62, 40, 0.5); ton(t + 0.2, 0.15, 'sine', 54, 36, 0.36); szum(t + 0.36, 0.42, 'bandpass', 520, 900, 0.045, 1.6); szum(t + 0.86, 0.5, 'bandpass', 760, 330, 0.06, 1.4); break;   // v713: dwa głuche uderzenia, wdech i wydech
    case 'garda_pek': stal(t, 1180, 0.5, 0.2, 1.7); stal(t + 0.05, 690, 0.4, 0.12, 1.2); for (const [d, f] of [[0.12, 2093], [0.19, 2637], [0.29, 1760]]) stal(t + d, f, 0.14, 0.05, 1.4);   /* v713: pęknięcie stali i brzęk okruchów */ ton(t, 0.35, 'sawtooth', 420, 120, 0.18); szum(t, 0.3, 'bandpass', 2200, 500, 0.5, 2); ton(t, 0.4, 'sine', 110, 45, 0.5); break;   // v478: garda rozbita
    case 'sidla': { const mocno = z.co === 'zatrzask' ? 1 : 0.35;   // v604: żelazne szczęki
      stal(t, 620, 0.16, 0.2 * mocno, 1.6); stal(t + 0.012, 1480, 0.1, 0.16 * mocno, 1.8); if (mocno === 1) { stal(t + 0.05, 410, 0.3, 0.1, 0.8); stal(t + 0.11, 930, 0.12, 0.05, 1.2); } break; }
    case 'dzwonek': if (t - (ostatnio.dzwonek ?? -9) < 0.6) break; ostatnio.dzwonek = t; for (const [o, g] of [[0, 1], [0.17, 0.6], [0.42, 0.85], [0.58, 0.45]]) { stal(t + o, 2349, 0.7, 0.13 * g, 1.1); stal(t + o + 0.004, 3136, 0.45, 0.05 * g); } break;   // v603: dzwonek na sznurku
    case 'parowanie': cisza(t, 0.12, 0.17, 0.4); { const w = STOPNIE[(z.n || 1) - 1] || 1; const plik = !!probki.parowanie; stal(t, 1180 * w, 1.05, plik ? 0.06 : 0.2, 1.15); if (plik) miecz('parowanie', 0.95, 1 + (w - 1) * 0.4, stalG); else stal(t + 0.012, 1766 * w, 0.5, 0.07); } break;   // v593: wszystko na mgnienie cichnie i zostaje czysty dźwięk stali
    case 'zastaw': if (z.co === 'przepadl') { ton(t, 0.7, 'triangle', 196, 98, 0.22); szum(t, 0.4, 'lowpass', 500, 160, 0.25); } else if (z.co === 'ocalal') { stal(t, 1568, 0.7, 0.08); stal(t + 0.12, 2093, 0.9, 0.08); } break;   // v609
    case 'talizman_pek': cisza(t, 0.25, 0.5, 0.9); stal(t, 1870, 0.5, 0.2, 1.3); stal(t + 0.05, 2640, 0.9, 0.11); szum(t + 0.02, 0.9, 'highpass', 5200, 2600, 0.16, 0.8); ton(t, 0.9, 'sine', 70, 34, 0.7); break;   // v608: pęka i sypie się w proch
    case 'rana': if (miecz('oberwanie', 0.6)) { ton(t, 0.2, 'sine', 95, 40, 0.3); break; } ton(t, 0.22, 'sine', 95, 40, 0.7); szum(t, 0.12, 'lowpass', 700, 200, 0.35); break;
    case 'szarza': miecz('szarza', 0.55); break;
    case 'glos_potwora': miecz(z.n, z.glos, z.tempo || 1); break;   // v768: glosy.js
    case 'krok_kolosa': miecz('kolos-krok', 0.5 * z.blisko, 0.95); break;
    case 'krok': kamienPod = !!z.kamien; krok(z.biegnie ? 0.17 : 0.12); break;   // v766: rysowanie.js, gdy stopa dotyka ziemi
    case 'smierc': if (z.cialo !== false && miecz('kosci-pek', z.ciezki ? 0.6 : 0.4, z.ciezki ? 0.82 : 1.05)) break; szum(t, 0.2, 'lowpass', 1000, 250, 0.4); break;
    case 'totem_traf': ton(t, 0.16, 'triangle', 420, 260, 0.25); szum(t, 0.1, 'bandpass', 1600, 700, 0.25, 2); break;
    case 'totem_rozbity': ton(t, 0.7, 'sine', 90, 30, 0.9); szum(t, 0.6, 'lowpass', 1800, 120, 0.7); ton(t, 0.6, 'sawtooth', 220, 60, 0.08); break;
    case 'mikstura': ton(t, 0.3, 'sine', 420, 760, 0.2); break;
    case 'podniesione': ton(t, 0.12, 'sine', 880, 1200, 0.12); break;
    case 'punkt_atr': ton(t, 0.08, 'sine', 660, 880, 0.1); ton(t + 0.05, 0.12, 'triangle', 1320, 1320, 0.04); break;   // v273: punkt w atrybut
    case 'zalozone': ton(t, 0.06, 'square', 220, 180, 0.05); ton(t + 0.04, 0.1, 'triangle', 1400, 1100, 0.05); break;   // v274: sprzęt na slot
    case 'sprzet_wypadl': ton(t, 0.25, 'sine', 523, 523, 0.07); ton(t + 0.1, 0.3, 'sine', 784, 784, 0.07); ton(t + 0.2, 0.5, 'triangle', 1568, 1568, 0.03); break;   // v274: przedmiot w snopie światła
    case 'widmo': ton(t, 0.25, 'sawtooth', 900, 300, 0.04); ton(t, 0.3, 'sine', 1800, 600, 0.05); break;   // v274: widmowe ostrze
    case 'naucz': ton(t, 0.3, 'sine', 330, 660, 0.08); ton(t + 0.15, 0.4, 'triangle', 990, 1320, 0.05); break;   // v275: nowa umiejętność
    case 'lancuch': for (let i = 0; i < 5; i++) ton(t + i * 0.04, 0.06, 'sawtooth', 1800 - i * 200, 400, 0.05); break;   // v275: łańcuch klątwy
    case 'reka_umarlych': ton(t, 0.5, 'sawtooth', 90, 60, 0.12); ton(t + 0.05, 0.4, 'triangle', 180, 120, 0.08); break;   // v275
    case 'cien': ton(t, 0.4, 'sine', 600, 200, 0.08); break;   // v275
    case 'kruk_leci': probka('kruk-krakanie', 0.5, 1.5); break;
    case 'krukDzwon': probka('kruk-krakanie', 0.55, 1); break;   // v327
    case 'pomruk': for (let i = 0; i < 3; i++) ton(t + i * 0.5, 1.6, 'sawtooth', 46 + i * 2, 34, 0.07); ton(t, 2.4, 'sine', 38, 30, 0.18); break;   // v327: pomruk z głębi kopca (noc 4)   // v290 (plan 7.15)
    case 'kopiec_otwiera': if (probka('kopiec-otwarcie', 1.0, 2)) break; for (let i = 0; i < 6; i++) ton(t + i * 0.35, 0.5, 'sawtooth', 70 + i * 3, 55, 0.1); ton(t + 2.3, 0.8, 'sine', 50, 35, 0.2); break;   // v276: kamień zgrzyta i osiada
    case 'punkt_ksiegi':
    case 'pasek_pekl': ton(t, 0.18, 'sine', 392, 392, 0.12); ton(t + 0.12, 0.2, 'sine', 523, 523, 0.12); ton(t + 0.24, 0.35, 'sine', 784, 784, 0.12); ton(t + 0.24, 0.5, 'triangle', 1568, 1568, 0.04); break;   // v273: pełny pasek doświadczenia
    case 'do_plecaka': ton(t, 0.1, 'sine', 260, 170, 0.16); ton(t + 0.05, 0.16, 'sine', 990, 1480, 0.1); ton(t + 0.12, 0.12, 'triangle', 1980, 2100, 0.04); break;   // v271: łup ze skrzyni wpada do plecaka
    case 'drewno': szum(t, 0.12, 'bandpass', 600, 300, 0.25, 2); break;
    case 'dorzucone': szum(t, 0.5, 'bandpass', 900, 300, 0.35, 1); ton(t, 0.2, 'sine', 120, 70, 0.3); break;
    case 'przemiana': if (z.film && filmPrzemiany(t, z.film === 'czarownica' ? 'wiedzma-wrzask-film' : 'rycerz-przemiana')) break; if (z.film === 'czarownica' && probka('wiedzma-wrzask', 1, 1)) break; ton(t, 1.6, 'sawtooth', 55, 30, 0.35); szum(t, 1.4, 'lowpass', 900, 60, 0.6); ton(t + 0.2, 1.2, 'sine', 140, 40, 0.5); break;   // klątwa bierze rycerza
    case 'boss': ton(t, 1.2, 'sine', 62, 48, 0.6); ton(t, 1.2, 'triangle', 93, 72, 0.15); break;
    case 'tapniecie': if (z.kto === 'kolos' && miecz('kolos-uderzenie', 0.95)) { ton(t, 0.55, 'sine', 70, 28, 0.6); break; } ton(t, 0.55, 'sine', 70, 28, 0.9); szum(t, 0.35, 'lowpass', 500, 80, 0.5); break;
    case 'drzwi':                                                          // skrzypnięcie zawiasów, przy zamykaniu głuche stuknięcie
      ton(t, 0.35, 'sawtooth', z.otwarte ? 210 : 260, z.otwarte ? 320 : 180, 0.05); szum(t, 0.3, 'bandpass', 900, 1400, 0.08, 6);
      if (!z.otwarte) ton(t + 0.38, 0.14, 'sine', 90, 45, 0.5);
      break;
    case 'brak_tchu': szum(t, 0.32, 'bandpass', 900, 350, 0.3, 1.5); ton(t, 0.16, 'square', 130, 95, 0.08); ton(t + 0.12, 0.14, 'square', 105, 80, 0.06); break;   // ciężki wydech i głuche „nie” (27 XI, Przemek)
    case 'unikniety': szum(t, 0.15, 'bandpass', 1400, 600, 0.15, 2); break;
    case 'klatwa_laduje': ton(t, 0.45, 'sawtooth', 55, 140, 0.12); szum(t, 0.45, 'bandpass', 300, 1600, 0.12, 4); break;
    case 'ostrzezenie':                                                    // róg wojenny z lasu przed falą (27 XI, poprawiony po teście Patryka: „słaby”)
      rog(t, 65, 2.8, 0.9); bum(t, 1);
      if (z.boss) { rog(t + 3.1, 49, 3.6, 1); bum(t + 3.1, 1.3); rog(t + 3.15, 73.5, 3.5, 0.35); }
      break;
    case 'portal': ton(t, 1.4, 'sawtooth', 40, 95, 0.18); szum(t, 1.3, 'bandpass', 200, 2400, 0.3, 5); ton(t + 0.3, 1.1, 'sine', 300, 120, 0.12); szum(t + 1.2, 0.5, 'lowpass', 900, 120, 0.35); break;   // klątwa rozdziera powietrze (27 XI)
    case 'portal_zamkniety': ton(t, 0.35, 'sine', 220, 50, 0.25); szum(t, 0.3, 'bandpass', 2400, 300, 0.2, 3); break;   // rana w powietrzu zrasta się   // klątwa rozdziera powietrze (27 XI)
    case 'grosze': ton(t, 0.09, 'triangle', 2400, 2300, 0.12); ton(t + 0.06, 0.12, 'triangle', 3100, 2900, 0.1); ton(t + 0.13, 0.1, 'triangle', 2700, 2600, 0.07); break;   // brzęk monet u handlarza (27 XI)
    case 'grosze_z': ton(t + 0.05, 0.07, 'triangle', 2600, 2500, 0.05); ton(t + 0.1, 0.09, 'triangle', 3300, 3100, 0.04); break;   // grosz z potwora, cicho
    case 'handel': szum(t, 0.25, 'bandpass', 700, 400, 0.15, 2); break;   // szelest plecaka starca
    // v252: Wir z bagna: miecz wbity w ziemię, wir szumi i ssie, potem wybucha błotem
    case 'wir_laduje': ton(t + 0.3, 0.25, 'sine', 140, 45, 0.6); szum(t + 0.3, 0.2, 'lowpass', 2200, 300, 0.4); break;
    case 'wir_wciaga': szum(t, 1.0, 'bandpass', 180, 900, 0.45, 2); ton(t, 1.0, 'sawtooth', 38, 70, 0.12); szum(t + 0.2, 0.8, 'lowpass', 500, 1600, 0.25); break;
    case 'trucizna_ostrze': szum(t, 0.35, 'bandpass', 500, 1400, 0.2, 3); ton(t, 0.3, 'sine', 300, 180, 0.08); break;   // v267: mlaśnięcie trucizny na ostrzu
    case 'trucizna_tik': szum(t, 0.12, 'bandpass', 1800, 900, 0.06, 4); break;   // v267: cichy syk
    case 'rzut': szum(t, z.id === 'bomba' ? 0.22 : 0.14, 'bandpass', z.id === 'bomba' ? 700 : 2400, z.id === 'bomba' ? 300 : 1200, 0.3, 2); break;   // v262: świst rzutu
    case 'wir_wybuch': if (z.bomba) { ton(t, 0.7, 'sine', 90, 28, 1); szum(t, 0.7, 'lowpass', 3200, 150, 0.9); szum(t, 0.12, 'highpass', 4000, 2000, 0.3); break; }
      ton(t, 0.9, 'sine', 70, 22, 1); szum(t, 0.6, 'lowpass', 1800, 120, 0.8); szum(t + 0.05, 0.5, 'bandpass', 900, 250, 0.4, 2); break;
    case 'klatwa': if (miecz('klatwa-wybuch', 0.9)) { ton(t, 0.8, 'sine', 62, 24, 0.6); break; } ton(t, 0.8, 'sine', 62, 24, 1); szum(t, 0.5, 'lowpass', 1400, 90, 0.7); szum(t, 0.25, 'highpass', 5000, 2500, 0.18); break;
    // audyt_v348 (02_Bagno Paczka 2.6 #3): kroki zależne od podłoża — głuche dudnienie mokrych desek vs. mlaskanie mokrego błota
    case 'krok_bagno':
      if (z.deski) {
        const f = 115 + (Math.random() - 0.5) * 18;
        ton(t, 0.085, 'triangle', f, 58, 0.14);
        szum(t, 0.055, 'bandpass', 430, 240, 0.11, 1.4);
      } else {
        szum(t, 0.085, 'bandpass', 620 + Math.random() * 140, 1450, 0.11, 2.3);
        ton(t, 0.06, 'sine', 150 + Math.random() * 25, 88, 0.07);
      }
      break;
  }
}

// Pogłos: wspólny dla rogu i muzyki, z szumu, który wygasa (bez plików).
let poglosN = null;
function poglos() {
  if (poglosN) return poglosN;
  const n = Math.floor(ac.sampleRate * 3), buf = ac.createBuffer(2, n, ac.sampleRate);
  for (let k = 0; k < 2; k++) { const d = buf.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); }
  const c = ac.createConvolver(); c.buffer = buf; const g = ac.createGain(); g.gain.value = 0.55; c.connect(g); g.connect(glosnosc);
  return (poglosN = c);
}
let krzywa = null;
function przester() {
  const w = ac.createWaveShaper();
  if (!krzywa) { krzywa = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; krzywa[i] = Math.tanh(x * 3.2); } }
  w.curve = krzywa; return w;
}
// Róg: kilka rozstrojonych pił przez przester i filtr, który się otwiera; wejście z podciągnięciem tonu, potem drżenie i opadnięcie.
function rog(t0, f, dl, moc) {
  const wej = ac.createGain(); wej.gain.value = 0.5;
  const sh = przester(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2.5;
  lp.frequency.setValueAtTime(250, t0); lp.frequency.linearRampToValueAtTime(1500, t0 + 0.5); lp.frequency.linearRampToValueAtTime(1100, t0 + dl - 0.6); lp.frequency.linearRampToValueAtTime(200, t0 + dl);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.42 * moc, t0 + 0.3); g.gain.setValueAtTime(0.42 * moc, t0 + dl - 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dl);
  wej.connect(sh); sh.connect(lp); lp.connect(g); g.connect(glosnosc); g.connect(poglos());
  const vib = ac.createOscillator(), vg = ac.createGain(); vib.frequency.value = 5.2; vg.gain.setValueAtTime(0, t0); vg.gain.linearRampToValueAtTime(f * 0.012, t0 + 1.2); vib.connect(vg); vib.start(t0); vib.stop(t0 + dl + 0.1);
  for (const [m, typ, a] of [[1, 'sawtooth', 0.5], [1.004, 'sawtooth', 0.4], [0.996, 'sawtooth', 0.4], [2, 'square', 0.15], [0.5, 'sine', 0.5]]) {
    const o = ac.createOscillator(); o.type = typ;
    o.frequency.setValueAtTime(f * m * 0.78, t0); o.frequency.exponentialRampToValueAtTime(f * m, t0 + 0.22); o.frequency.setValueAtTime(f * m, t0 + dl - 0.5); o.frequency.exponentialRampToValueAtTime(f * m * 0.9, t0 + dl);
    vg.connect(o.frequency);
    const og = ac.createGain(); og.gain.value = a; o.connect(og); og.connect(wej); o.start(t0); o.stop(t0 + dl + 0.1);
  }
  szum(t0, 0.35, 'bandpass', 500, 1400, 0.12, 2);                     // oddech na początku
}
function bum(t, moc) { ton(t, 1.4, 'sine', 62, 28, 0.9 * moc); szum(t, 0.6, 'lowpass', 700, 60, 0.6 * moc); }

// Muzyka walki (27 XI; druga wersja po teście Patryka: „muzyczka taka sobie”). Składana w przeglądarce:
// bęben wojenny i werbel, galopujący bas na pochodzie d-moll (d, d, B, C), smyczkowe akordy w pogłosie.
// moc 0 to cisza, 1 zwykła fala, 2 ostatnia noc z rycerzem (szybciej, gęściej i z głosem rogu na początku taktu).
const POCHOD = [[73.42, [146.8, 174.6, 220]], [73.42, [146.8, 174.6, 220]], [58.27, [116.5, 146.8, 174.6]], [65.41, [130.8, 164.8, 196]]];
let muz = null;
// Utwór Patryka do walki (Suno, „Blood on the Frozen River”, 27 XI). Gdy się wczyta, gra go zamiast muzyki składanej w kodzie.
// Fala zaczyna go od początku (cichy wstęp narasta z falą). Przerwa między potworami do 6 s go nie urywa, tylko ścisza.
// Druga muzyka (Patryk, 28 XI 21:04, Flow Music: „wygenerowałem tak na szybko pod walkę z wiedźmą”): „Starcie z Wiedźmą”, 3:00,
// gra na ostatniej nocy bagna zamiast utworu z polany. Głośność jak walka.mp3 (oba -14,7 LUFS), więc te same poziomy.
let utwor = null, granie = null, opozn = 0;
// Utwory z Flow Music (30 XI, Patryk, z poleceń Claude'a): „Swamp at Night” na noce 1–3 bagna i „Dusk Before the Dark”
// na zmierzch, kiedy bohater ogląda miejsca. Koniec każdego pliku przenika w miejsce startu pętli (3 s), więc pętla
// wraca od `od` bez szwu; bagno ma ciche wejście (20 s), które gra tylko raz. Wszystkie -14,7 LUFS (ebur128).
// v223 (Patryk, 2 XII 11:53, Flow Music z poleceń Claude'a): Kurhan. „Barrow-Wight March” na noce 1–3, „Broken Oath Duel” na walkę
// z wędrowcem, „Friendly Stranger” przy ognisku (rozmowy).  Wczytywane tylko na Kurhanie.
// v778 (Sal, 27 XII: „w tych dźwiękach jest muzyka pod każdy etap, tylko walka Wędrowiec nie zmieniaj”): nowa muzyka z ElevenLabs na Polanę, Bagno, Kurhan, do menu i krypty (narzedzia/muzyka/petla.py: koniec przenika w sekundę `od`, -14,7 LUFS). Stare pliki zostają w dzwiek/.
const UTWORY = { menu: { plik: 'menu-1', od: 3, menu: true },
  wiedzma: { plik: 'wiedzma-boss-3', od: 3, mapa: 'bagno' }, bagno: { plik: 'bagno-walka-5', od: 3, mapa: 'bagno' },   // v512 (Sal, 19 XII): nowa muzyka Bagna (stare: wiedzma-boss, bagno-walka-3)   // plan naprawczy (6 XII): nowa zwykła walka bagna (Rozdział 2)
  polanaWalka: { plik: 'polana-walka-3', od: 3, mapa: 'polana' }, polanaBoss: { plik: 'polana-boss-3', od: 3, mapa: 'polana' },   // v512 (Sal, 19 XII): nowa muzyka Polany (stare: polana-walka, polana-boss)
  // v512: zmierzch (oglądanie), cisza przed falą (noc bez potworów), świt po bossie; koniec każdego pliku przenika w 3. sekundę, -14,7 LUFS
  polanaZmierzch: { plik: 'polana-zmierzch-2', od: 3, mapa: 'polana' }, polanaSwit: { plik: 'polana-swit-2', od: 3, mapa: 'polana', swit: true },
  bagnoZmierzch: { plik: 'bagno-zmierzch-2', od: 3.5, mapa: 'bagno' }, bagnoSwit: { plik: 'bagno-swit-2', od: 7.5, mapa: 'bagno', swit: true },   // plan naprawczy: R1 walka zwykła i boss polany   // v330 (Sal i Ati 5 XII 19:56): nowe fale bagna i walka z wiedźmą, koniec przenika w początek (3 s); stare w bagno-walka.mp3 i wiedzma-walka.mp3
  kurhan: { plik: 'kurhan-walka-4', od: 3, kurhan: true },   // v297: wersja Atiego bez elektroniki (4 XII 21:02); v290 (plan 4.11): nowa walka na noce Kurhanu (Sal, 4 XII); poprzednia w kurhan-walka2.mp3
  wedrowiec: { plik: 'kurhan-wedrowiec', od: 12, kurhan: true }, ognisko: { plik: 'kurhan-ognisko-2', od: 3, kurhan: true },
  zmierzchKurhan: { plik: 'kurhan-ambient-2', od: 3, kurhan: true },   // plan naprawczy: R3 ambient Kurhanu (był kurhan-zmierzch, od 18)
  // v247 (Patryk, 3 XII): walka 2 (klimat grobowców i zrujnowanego miasta; stara walka zostaje w dzwiek/kurhan-walka.mp3),
  // dzień w drodze między obozami (pętla od 20,5 s, po cichym wstępie) i świt po wędrowcu.
  kryptaSpokoj: { plik: 'krypta-ambient', od: 5.5, id: 'krypta' }, kryptaWalka: { plik: 'krypta-walka', od: 3, id: 'krypta' },
  switKurhan: { plik: 'swit-triumf', od: 0 },
  kurhanSwit: { plik: 'kurhan-swit-3', od: 3, kurhan: true, swit: true } };   // v636: świt Sala po wędrowcu (wędrowiec_świt.mp3, 16 XII), koniec przenika w początek jak na Polanie i Bagnie
  // v294: na każdej mapie po bossie   // v290 (plan 4.12): świt po wędrowcu, lutnia i wiolonczela (Sal); stary w kurhan-swit.mp3
const SPOKOJNE = ['menu', 'kryptaSpokoj', 'zmierzch', 'ognisko', 'zmierzchKurhan', 'switKurhan', 'polanaZmierzch', 'polanaSwit', 'bagnoZmierzch', 'bagnoSwit', 'kurhanSwit'];   // ciche tło, nie walka   // v223b: „Burial Land at Dusk” (Patryk, 12:06), własny zmierzch Kurhanu
const PELNE = ['menu', 'polanaBoss', 'wiedzma'];
const NA_KURHANIE = ROZDZIAL.dzwiek.zestaw === 'kurhan';   // krypta (rozdział 4) gra dźwiękami i muzyką Kurhanu, dopóki nie przyjdą własne
const bufory = {};
// Głosy z filmów Patryka (27 XI 22:00, Patryk: „trzeba dźwięk dodawać, fajny jest”): wiedźma bagna rzuca, jęczy i pada.
// Wycięte z dźwięku filmów Veo do dzwiek/wiedzma-*.mp3. Jeśli się nie wczytają, zostają dźwięki z kodu.
const probki = {}, ostatnio = {};
function wczytajProbki() {
  // kwestie wiedźmy (dusza, wejscie, wrzask) czekają na filmy Patryka: bez pliku po prostu ich nie słychać
  for (const n of ['wiedzma-rzut-1', 'wiedzma-rzut-2', 'wiedzma-rzut-3', 'wiedzma-jek', 'wiedzma-upadek', 'wiedzma-dusza', 'wiedzma-wejscie', 'wiedzma-wrzask', 'wiedzma-robaku', 'wiedzma-wezwanie'])
    fetch(new URL(`../dzwiek/${n}.mp3`, import.meta.url).href).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(b => new Promise((ok, zle) => ac.decodeAudioData(b, ok, zle))).then(b => { probki[n] = b; }).catch(() => { /* bez próbki */ });
  // v268 (Patryk, 3 XII): wybuch bomby, świst noża i trucizna na ostrze, na każdej mapie
  for (const n of ['miecz-swist', 'miecz-cialo', 'parowanie', 'miecz-ciezki', 'blok', 'szarza', 'oberwanie', 'kosci-pek', 'klatwa-wybuch', 'krok-ziemia', 'krok-kamien', 'ghul-warkot', 'ghul-atak', 'ghul-smierc', 'bestia-ryk', 'bestia-smierc', 'kolos-krok', 'kolos-uderzenie', 'kolos-ryk', 'guslarz-czar', 'bomba-wybuch', 'noz-rzut', 'trucizna-naloz', ...(NA_KURHANIE ? [] : ['kruk-krakanie', 'notatka-papier'])])   // v325: szelest posłania na każdej mapie   // v290: kruk zrywa się z drzewa na każdej mapie
    fetch(new URL(`../dzwiek/${n}.mp3`, import.meta.url).href).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(b => new Promise((ok, zle) => ac.decodeAudioData(b, ok, zle))).then(b => { probki[n] = b; }).catch(() => { /* bez próbki */ });
  // v245 (Patryk, 3 XII): dźwięki Kurhanu, z czterech wersji każdego wybrana najlepsza (dzwon przyciszony o 4 półtony i z pogłosem katedry). v248: Patryk wybrał uchem: dzwon_1 i dzwon_4, drzwi #3, nowy posąg (pęka, jęk, klątwa)
  if (NA_KURHANIE) for (const n of ['dzwon-1', 'dzwon-2', 'grobowiec-drzwi', 'posag-budzi', 'kurhan-noc-zapada', 'portal-kurhan', 'posag-uderzenie', 'umarlak', 'upior-krzyk',
    'wedrowiec-ciecie-1', 'wedrowiec-ciecie-2', 'wedrowiec-ciecie-3', 'wedrowiec-ciecie-4', 'wedrowiec-trafiony-1', 'wedrowiec-trafiony-2', 'wedrowiec-przyklek',
    // v254: pakiet WOW (Ati i Patryk, 3 XII): świat, sekrety, potwory, handel
    'kruk-krakanie', 'wiatr-ruiny', 'ognisko-trzask', 'skrzynia-otwarcie', 'kapliczka-blask', 'posag-rozpad', 'upior-syk', 'umarlak-jek', 'monety-handel', 'notatka-papier', 'woda-plusk',
    'kopiec-otwarcie'])   // v290 (plan 4.10, Sal przez Atiego): zgrzyt płyty kopca
    fetch(new URL(`../dzwiek/${n}.mp3`, import.meta.url).href).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(b => new Promise((ok, zle) => ac.decodeAudioData(b, ok, zle))).then(b => { probki[n] = b; }).catch(() => { /* bez próbki */ });
  // v318: dźwięki Atiego pod gify (grzmot, żaba, nietoperz, kocioł, kowal, awans, wir wędrowca, mikstura, piołun, serce klątwy, szubienica, szczur)
  for (const n of ['awans-dzwiek', 'blyskawica-grzmot', 'kowal-mlot', 'mikstura-lyk', 'nietoperz-skrzydla', 'piolun-syk', 'serce-klatwa', 'wir-wedrowca', 'sen-noz', 'sen-skrobanie', 'sen-kroki',
    ...ROZDZIAL.dzwiek.odglosy])
    fetch(new URL(`../dzwiek/${n}.mp3`, import.meta.url).href).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(b => new Promise((ok, zle) => ac.decodeAudioData(b, ok, zle))).then(b => { probki[n] = b; }).catch(() => { /* bez próbki */ });
  if (ROZDZIAL.dzwiek.wilk) for (const n of ['wilk-wycie'])   // v308 (Ati i Sal): wilk wyje nocą na polanie i Kurhanie
    fetch(new URL(`../dzwiek/${n}.mp3`, import.meta.url).href).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
      .then(b => new Promise((ok, zle) => ac.decodeAudioData(b, ok, zle))).then(b => { probki[n] = b; }).catch(() => { /* bez próbki */ });
}
// Zwraca true, gdy próbka zagrała. odstep: najkrótszy czas między dwoma odtworzeniami tej samej próbki.
// v821 (Ati, nagranie 29 XII: kilka Ran naraz robi salwę): każde następne to samo nagranie, gdy poprzednie jeszcze gra, jest cichsze (1, 0,55, 0,4, 0,3), a prawie jednoczesne (odstep) łączą się w jedno.
const naraz = {};
function probkaTlum(n, glos, odstep, po, okno = 2.4) {
  const t = ac.currentTime, l = naraz[n] = (naraz[n] || []).filter(x => t - x < okno); if (probki[n] && t - (ostatnio[n] ?? -9) >= odstep) l.push(t);
  return probka(n, glos * [1, 1, 0.55, 0.4, 0.3][Math.min(4, l.length)], odstep, po);
}
function probka(n, glos = 0.8, odstep = 0.3, po = 0) {
  const b = probki[n], t = ac.currentTime; if (!b || t - (ostatnio[n] ?? -9) < odstep) return !!b;
  ostatnio[n] = t;
  const zr = ac.createBufferSource(), g = ac.createGain(); zr.buffer = b; g.gain.value = glos; zr.connect(g); g.connect(cel); zr.start(t + po);
  return true;
}
// v831: dźwięk z filmu przemiany Rycerza (Sal); pominięcie klawiszem E go ścisza
let przemGra = null;
function filmPrzemiany(t, n) {
  const b = probki[n]; if (!b) return false;
  const zr = ac.createBufferSource(), g = ac.createGain(); zr.buffer = b; g.gain.value = 0.9; zr.connect(g); g.connect(glosnosc); zr.start(t); przemGra = g; zr.onended = () => { if (przemGra === g) przemGra = null; }; return true;
}
function uciszPrzemiane() { if (!przemGra) return; przemGra.gain.setTargetAtTime(0.0001, ac.currentTime, 0.12); przemGra = null; }
let kamienPod = false; const krok = g => miecz(kamienPod ? 'krok-kamien' : 'krok-ziemia', g);
// v764 (gork przez ElevenLabs, wybrał Sal 26 XII): nagrany miecz. Jedno nagranie na wiele ciosów, więc wysokość za każdym razem trochę inna.
function miecz(n, glos, tempo = 1, wyjscie = glosnosc) {
  const b = probki[n], t = ac.currentTime; if (!b) return false; if (t - (ostatnio[n] ?? -9) < 0.03) return true;
  ostatnio[n] = t; const zr = ac.createBufferSource(), g = ac.createGain(); zr.buffer = b; zr.playbackRate.value = tempo * (0.94 + Math.random() * 0.12); g.gain.value = glos * (0.9 + Math.random() * 0.2); zr.connect(g); g.connect(wyjscie); zr.start(t); return true;
}
// v626 (ECHA_SNY_WYBORY §3): dźwięki snów z kodu, cicho i z daleka. Gdy przyjdą nagrania (sen-noz, sen-skrobanie, sen-kroki, sen-szept), wystarczy dopisać je do listy próbek.
// v646: sen czyta głos bohatera, więc trwa dłużej: nagranie gra dwa razy na zakładkę, a przebudzenie ścisza je razem z głosem
let senGra = null;
export function uciszSen() { if (!senGra) return; const g = senGra; senGra = null; g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.18); setTimeout(() => g.disconnect(), 1200); }
function dzwiekSnu(t, co) {
  if (probki['sen-' + co]) { uciszSen(); const g = senGra = ac.createGain(); g.gain.value = 0.7; g.connect(glosnosc); for (const od of [0, 6.3]) { const zr = ac.createBufferSource(); zr.buffer = probki['sen-' + co]; zr.connect(g); zr.start(t + od); } return; }
  szum(t, 6.2, 'lowpass', 380, 210, 0.05);   // powietrze w izbie
  if (co === 'noz') for (const [k, d] of [[0.2, 0.34], [1.05, 0.3], [1.8, 0.42], [2.9, 0.3], [3.6, 0.36], [4.6, 0.5]]) { szum(t + k, d, 'bandpass', 1500, 2600, 0.13, 1.4); ton(t + k + d * 0.9, 0.04, 'triangle', 620, 380, 0.03); }
  if (co === 'skrobanie') { for (const k of [0.3, 0.55, 0.95, 1.7, 1.95, 2.2, 3.1, 3.45, 4.2, 4.4]) szum(t + k, 0.17, 'bandpass', 2900, 2100, 0.1, 3.2); szum(t + 0.5, 5.4, 'bandpass', 260, 520, 0.12, 1.6); }
  if (co === 'kroki') for (let i = 0; i < 9; i++) { const k = 0.3 + i * 0.46 + (i % 2) * 0.05; ton(t + k, 0.1, 'sine', 128, 66, 0.15 - i * 0.008); szum(t + k, 0.06, 'lowpass', 640, 240, 0.1 - i * 0.006); }
  if (co === 'szept') { t += 1.8;   /* v646: szept dopiero po zdaniach bohatera; v647: oddech zostaje, słowa mówi nagranie matki */ szum(t + 0.2, 1.6, 'bandpass', 240, 320, 0.08, 6); szum(t + 2.4, 1.7, 'bandpass', 230, 330, 0.07, 6); if (!GLOSY.has('sen-szept')) for (const [k, d] of [[4.15, 0.16], [4.36, 0.2], [4.62, 0.14], [4.8, 0.2], [5.06, 0.14], [5.24, 0.34]]) szum(t + k, d, 'bandpass', 2100, 1500, 0.06, 2.4); }
}
// v621: bicie serca przy miejscach, gdzie chodzi o krew bohatera: dwa uderzenia z nagrania (nagranie ma trzy), cicho i głucho, jakby zza żeber, pod głosem myśli
function serceDwa(t) {
  const b = probki['serce-klatwa']; if (!b) return;
  const zr = ac.createBufferSource(), g = ac.createGain(), lp = ac.createBiquadFilter(); zr.buffer = b; lp.type = 'lowpass'; lp.frequency.value = 420;
  g.gain.setValueAtTime(0.62, t); g.gain.setValueAtTime(0.62, t + 1.9); g.gain.linearRampToValueAtTime(0.0001, t + 2.28); zr.connect(lp); lp.connect(g); g.connect(glosnosc); zr.start(t, 0, 2.3);
}
function wczytajUtwor() {
  fetch(new URL('../dzwiek/walka.mp3', import.meta.url).href).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
    .then(b => new Promise((ok, zle) => ac.decodeAudioData(b, ok, zle))).then(b => { utwor = b; }).catch(() => { /* zostaje muzyka z kodu */ });
  for (const k in UTWORY) if ((!UTWORY[k].kurhan || NA_KURHANIE) && (!UTWORY[k].mapa || UTWORY[k].mapa === ROZDZIAL.dzwiek.zestaw) && (!UTWORY[k].id || UTWORY[k].id === ROZDZIAL.id) && (!UTWORY[k].menu || !document.getElementById('ekran-startu')?.hidden)) fetch(new URL(`../dzwiek/${UTWORY[k].plik}.mp3`, import.meta.url).href).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
    .then(b => new Promise((ok, zle) => ac.decodeAudioData(b, ok, zle))).then(b => { bufory[k] = b; }).catch(() => { /* zostaje walka.mp3 albo cisza */ });
}
function muzykaUtworu(moc, rodzaj) {
  const t = ac.currentTime, bufor = bufory[rodzaj] || (SPOKOJNE.includes(rodzaj) && rodzaj !== 'zmierzch' ? bufory.zmierzch : rodzaj === 'zmierzch' ? null : utwor), gra_ = wlaczony && moc > 0 && !!bufor;
  if (granie && gra_ && granie.zr.buffer !== bufor) {                // inny utwór (fala z wiedźmą): stary gaśnie w 2 s, nowy rusza od początku
    const { zr, g } = granie; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, 0.6); zr.stop(t + 2.5); granie = null;
    opozn = rodzaj === 'switKurhan' || UTWORY[rodzaj]?.swit ? 2 : 0;   // v290 (plan 4.12): po bossie walka gaśnie 2 s, dopiero potem wchodzi świt
  }
  if (gra_ && !granie) {
    const zr = ac.createBufferSource(); zr.buffer = bufor; zr.loop = true; const t0 = t + opozn; opozn = 0;
    if (bufor !== utwor && UTWORY[rodzaj].od) { zr.loopStart = UTWORY[rodzaj].od; zr.loopEnd = bufor.duration; }
    const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = rodzaj === 'wedrowiec' ? 11000 : PELNE.includes(rodzaj) ? 20000 : bufor === utwor || rodzaj === 'switKurhan' ? 5500 : 13000;   // v778 (Grok przez Sala): nowe utwory bez obcinania na 5,5 kHz, menu i bossowie pełnym pasmem; stare pliki po staremu
      // v270: pojedynek z wędrowcem pełnym pasmem (Patryk 4 XII 0:21: „za słabo muzykę słychać”)   // ciszej i ciemniej, żeby siedziała pod ciosami (Patryk, 27 XI 11:41: „wtopić, nie tak głośno”)
    zr.connect(lp); lp.connect(g); g.connect(muzG); zr.start(t0);
    granie = { zr, g, ciszaOd: null };
  }
  if (!granie) return;
  // v328 (Ati): w walce muzyka lekko ustępuje, kiedy bohater albo wędrowiec mówi (ducking)
  const mowi = glosTeraz && !glosTeraz.paused && !glosTeraz.ended ? (SPOKOJNE.includes(rodzaj) ? 0.5 : 0.45) : 1;   // v786 (Sal: „za słabo muzykę słychać”): całość o 3,5–4 dB głośniej, pod głosem przygasa jak przedtem   // plan naprawczy: ducking do 45–50% pod każdą kwestią, także przy eksploracji
  if (gra_) { granie.ciszaOd = null; granie.g.gain.setTargetAtTime((rodzaj === 'menu' ? 0.62 : SPOKOJNE.includes(rodzaj) ? 0.64 : rodzaj === 'wedrowiec' ? 1 : moc > 1 ? 0.95 : 0.8) * mowi, t, mowi < 1 ? 0.25 : rodzaj === 'menu' ? 0.6 : SPOKOJNE.includes(rodzaj) ? 1.2 : 0.5); return; }   // zmierzch cicho, pod głos   // 27 XI 12:00: minimalnie głośniej   // v270: wędrowiec 0,85 (było 0,6), walka 0,5 i 0,66
  if (rodzaj === 'menu') { const { zr, g } = granie; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, 0.55); zr.stop(t + 3); granie = null; delete bufory.menu; return; }   // v778: „Zacznij przygodę”: muzyka menu gaśnie w 2 s i zwalnia pamięć
  if (granie.ciszaOd === null) { granie.ciszaOd = t; granie.g.gain.setTargetAtTime(wlaczony ? 0.16 : 0.0001, t, 0.8); }
  if (t - granie.ciszaOd > 6 || !wlaczony) {                          // fala się skończyła: wygasa i staje
    const { zr, g } = granie; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, 0.9); zr.stop(t + 4); granie = null;
  }
}

// rodzaj: 'walka' (polana), 'bagno' (noce 1–3 bagna), 'wiedzma' (ostatnia noc bagna), 'zmierzch' (oglądanie przed nocą)
export function muzyka(moc, rodzaj = 'walka') {
  if (!ac || ac.state !== 'running') return;
  if (utwor) { muzykaUtworu(moc, rodzaj); return; }
  if (SPOKOJNE.includes(rodzaj)) moc = 0;                                  // bez plików zmierzch jest cichy, muzyka z kodu tylko do walki
  if (!muz) { const g = ac.createGain(); g.gain.value = 0.0001; g.connect(muzG); g.connect(poglos()); muz = { g, nast: ac.currentTime + 0.1, krok: 0 }; }
  const cel = wlaczony && moc > 0 ? (moc > 1 ? 0.62 : 0.5) : 0.0001;
  muz.g.gain.setTargetAtTime(cel, ac.currentTime, moc > 0 ? 0.6 : 1.4);
  if (moc <= 0) { muz.nast = ac.currentTime + 0.1; muz.krok = 0; return; }
  const kr = 60 / (moc > 1 ? 132 : 112) / 4;                           // szesnastki
  const BEBEN = moc > 1 ? [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 1] : [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0];
  const WERBEL = moc > 1 ? [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1] : [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1];
  const BAS = [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1];             // galop: dłuższa i dwie krótkie
  while (muz.nast < ac.currentTime + 0.25) {
    const t = muz.nast, i = muz.krok % 16, takt = Math.floor(muz.krok / 16) % 4, [fb, akord] = POCHOD[takt];
    const sinus = (f0, f1, cz, a) => { const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + cz);
      const gg = ac.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(a, t + 0.005); gg.gain.exponentialRampToValueAtTime(0.0001, t + cz);
      o.connect(gg); gg.connect(muz.g); o.start(t); o.stop(t + cz + 0.05); };
    const szumek = (typ, f, cz, a, q = 1) => { const z = ac.createBufferSource(); z.buffer = szumBufor; const fl = ac.createBiquadFilter(); fl.type = typ; fl.frequency.value = f; fl.Q.value = q;
      const gg = ac.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(a, t + 0.004); gg.gain.exponentialRampToValueAtTime(0.0001, t + cz);
      z.connect(fl); fl.connect(gg); gg.connect(muz.g); z.start(t, Math.random() * 0.3); z.stop(t + cz + 0.05); };
    if (BEBEN[i]) { sinus(95, 40, 0.45, 1); szumek('lowpass', 400, 0.12, 0.35); }
    if (WERBEL[i]) { szumek('bandpass', 1500, 0.16, 0.32, 0.8); sinus(200, 150, 0.08, 0.2); }
    if (i % 2 === 0 || moc > 1) szumek('highpass', 7000, 0.04, i % 4 === 2 ? 0.05 : 0.025);
    if (BAS[i] && (moc > 1 || i % 4 !== 3)) {                            // bas: krótkie szarpnięcie piły przez filtr
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fb * (i === 14 && takt === 3 ? 2 : 1);
      const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 6; fl.frequency.setValueAtTime(i % 4 === 0 ? 900 : 600, t); fl.frequency.exponentialRampToValueAtTime(120, t + kr * 1.6);
      const gg = ac.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(i % 4 === 0 ? 0.32 : 0.2, t + 0.006); gg.gain.exponentialRampToValueAtTime(0.0001, t + kr * 1.8);
      o.connect(fl); fl.connect(gg); gg.connect(muz.g); o.start(t); o.stop(t + kr * 2);
    }
    if (i === 0) {                                                      // akord smyczków na cały takt
      const dl = kr * 16;
      for (const f of akord) for (const r of [0.997, 1.003]) {
        const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * r;
        const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(500, t); fl.frequency.linearRampToValueAtTime(moc > 1 ? 1600 : 1100, t + dl * 0.6);
        const gg = ac.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(0.035, t + dl * 0.35); gg.gain.linearRampToValueAtTime(0.0001, t + dl);
        o.connect(fl); fl.connect(gg); gg.connect(muz.g); o.start(t); o.stop(t + dl + 0.05);
      }
      if (moc > 1 && takt === 0 && wlaczony) rog(t, 73.42, kr * 14, 0.35);
    }
    muz.nast += kr; muz.krok++;
  }
}

// Dźwięki otoczenia (27 XI, Patryk: „w tle muzyczka czy dźwięki pogody?”; Claude: poza walką bez muzyki, sama noc).
// Deszcz i wiatr cały czas, trzask ogniska tym głośniej, im bliżej, w izbie deszcz przytłumiony jak o dach.
// Co kilkanaście sekund coś daleko w lesie: wycie, trzask gałęzi albo sowa; przed falą częściej i bliżej.
let oto = null;
function petlaSzumu(sek) {
  const b = ac.createBuffer(2, Math.floor(ac.sampleRate * sek), ac.sampleRate);
  for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let r = 0; for (let i = 0; i < d.length; i++) { r = 0.97 * r + 0.03 * (Math.random() * 2 - 1); d[i] = (Math.random() * 2 - 1) * 0.6 + r * 4; } }
  const z = ac.createBufferSource(); z.buffer = b; z.loop = true; z.start(); return z;
}
function zbudujOtoczenie() {
  const wyj = ac.createGain(); wyj.gain.value = 0.0001; wyj.connect(otG);
  // deszcz: szum przez filtr; na dworze jasny, w izbie stłumiony
  const dz = petlaSzumu(4), dzF = ac.createBiquadFilter(); dzF.type = 'lowpass'; dzF.frequency.value = 7000;
  const dzH = ac.createBiquadFilter(); dzH.type = 'highpass'; dzH.frequency.value = 400;
  const dzG = ac.createGain(); dzG.gain.value = 0.11; dz.connect(dzH); dzH.connect(dzF); dzF.connect(dzG); dzG.connect(wyj);
  // wiatr: wąskie pasmo, które powoli pływa w górę i w dół
  const wi = petlaSzumu(5), wiF = ac.createBiquadFilter(); wiF.type = 'bandpass'; wiF.Q.value = 3; wiF.frequency.value = 450;
  const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = 0.07; lfoG.gain.value = 220; lfo.connect(lfoG); lfoG.connect(wiF.frequency); lfo.start();
  const lfo2 = ac.createOscillator(), lfo2G = ac.createGain(); lfo2.frequency.value = 0.045; lfo2G.gain.value = 0.05;
  const wiG = ac.createGain(); wiG.gain.value = 0.07; lfo2.connect(lfo2G); lfo2G.connect(wiG.gain); lfo2.start();
  wi.connect(wiF); wiF.connect(wiG); wiG.connect(wyj);
  // ognisko: niski szum płomienia; trzaski dokłada otoczenie() co klatkę
  const og = petlaSzumu(3), ogF = ac.createBiquadFilter(); ogF.type = 'lowpass'; ogF.frequency.value = 320;
  const ogG = ac.createGain(); ogG.gain.value = 0.0001; og.connect(ogF); ogF.connect(ogG); ogG.connect(wyj);
  return { wyj, dzF, dzG, wiG, ogG, ogien: 0, nastepne: ac.currentTime + 8 };
}
function trzask(t, moc) {
  const z = ac.createBufferSource(); z.buffer = szumBufor; const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800 + Math.random() * 2500;
  const g = ac.createGain(); const a = moc * (0.05 + Math.random() * 0.12); g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.01 + Math.random() * 0.03);
  z.connect(f); f.connect(g); g.connect(oto.wyj); z.start(t, Math.random() * 0.5); z.stop(t + 0.06);
}
function zLasu(t, blisko) {                                           // jedno zdarzenie z ciemności, w pogłosie
  const g = ac.createGain(); g.gain.value = blisko ? 0.5 : 0.25; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = blisko ? 2400 : 1200;
  const pan = ac.createStereoPanner ? ac.createStereoPanner() : null; if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; g.connect(pan); pan.connect(lp); } else g.connect(lp);
  lp.connect(oto.wyj); lp.connect(poglos());
  const r = Math.random(), los = (a, b) => a + Math.random() * (b - a);
  if (r < 0.45) {                                                     // wycie: ślizg w górę, drżenie, opadnięcie
    const f0 = los(330, 420), dl = los(2.2, 3.4);
    for (const [m, a] of [[1, 0.22], [2.01, 0.05]]) {
      const o = ac.createOscillator(); o.type = 'sine'; const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 5.5; vg.gain.value = 6 * m; v.connect(vg); vg.connect(o.frequency);
      o.frequency.setValueAtTime(f0 * 0.75 * m, t); o.frequency.linearRampToValueAtTime(f0 * 1.35 * m, t + dl * 0.35); o.frequency.linearRampToValueAtTime(f0 * 1.25 * m, t + dl * 0.75); o.frequency.linearRampToValueAtTime(f0 * 0.8 * m, t + dl);
      const og = ac.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(a, t + 0.5); og.gain.setValueAtTime(a, t + dl * 0.7); og.gain.exponentialRampToValueAtTime(0.0001, t + dl);
      o.connect(og); og.connect(g); o.start(t); v.start(t); o.stop(t + dl + 0.1); v.stop(t + dl + 0.1);
    }
  } else if (r < 0.75) {                                              // trzask gałęzi: dwa, trzy suche pęknięcia
    for (let k = 0, tt = t; k < 2 + (Math.random() * 2 | 0); k++, tt += los(0.06, 0.25)) {
      const z = ac.createBufferSource(); z.buffer = szumBufor; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = los(700, 1600); f.Q.value = 1.5;
      const zg = ac.createGain(); zg.gain.setValueAtTime(0.6, tt); zg.gain.exponentialRampToValueAtTime(0.0001, tt + los(0.05, 0.12));
      z.connect(f); f.connect(zg); zg.connect(g); z.start(tt, Math.random() * 0.4); z.stop(tt + 0.15);
    }
  } else {                                                            // sowa: dwa niskie pohukiwania
    for (const [d, dl] of [[0, 0.35], [0.55, 0.6]]) {
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(390, t + d); o.frequency.linearRampToValueAtTime(350, t + d + dl);
      const og = ac.createGain(); og.gain.setValueAtTime(0.0001, t + d); og.gain.exponentialRampToValueAtTime(0.18, t + d + 0.06); og.gain.exponentialRampToValueAtTime(0.0001, t + d + dl);
      o.connect(og); og.connect(g); o.start(t + d); o.stop(t + d + dl + 0.05);
    }
  }
}
// s: { gra: czy gra trwa (nie pauza), wIzbie, ogien: 0..1 jak blisko i jak mocno pali się ognisko, napiecie: 0..1 przed falą, walka }
export function otoczenie(s) { if (!ac) return; cel = otG; try { otoczenieTo(s); } finally { cel = glosnosc; } }
function otoczenieTo(s) {
  if (!ac || ac.state !== 'running') return;
  if (!oto) oto = zbudujOtoczenie();
  const t = ac.currentTime, on = wlaczony && s.gra;
  oto.wyj.gain.setTargetAtTime(on ? 1.3 : 0.0001, t, 0.6);
  oto.dzF.frequency.setTargetAtTime(s.wIzbie ? 700 : 7000, t, 0.25);
  oto.dzG.gain.setTargetAtTime(s.wIzbie ? 0.13 : (s.pojedynek ? 0.026 : s.walka ? 0.055 : 0.085), t, s.pojedynek ? 0.9 : 0.3);   // 27 XI 12:00: deszcz minimalnie ciszej
  oto.wiG.gain.setTargetAtTime(s.wIzbie ? 0.02 : 0.07, t, 0.4);
  oto.ogG.gain.setTargetAtTime(0.0001 + 0.3 * s.ogien, t, 0.3);
  // v254 (Ati: wiatr-ruiny cicho w pętli, trzask ogniska, kruk co 25–45 s poza walką)
  if (NA_KURHANIE) {
    for (const [n, cel] of [['wiatr-ruiny', s.wIzbie ? 0 : s.walka ? 0.35 : 0.6], ['ognisko-trzask', 1.4 * s.ogien]]) {
      if (!probki[n]) continue;
      let p = oto[n];
      if (!p) { const zr = ac.createBufferSource(), g = ac.createGain(); zr.buffer = probki[n]; zr.loop = true; g.gain.value = 0.0001; zr.connect(g); g.connect(otG); zr.start(t, Math.random() * probki[n].duration); p = oto[n] = { zr, g }; }
      p.g.gain.setTargetAtTime(on ? Math.max(0.0001, cel) : 0.0001, t, 0.8);
    }
    if (on && !s.walka && !s.wIzbie && probki['kruk-krakanie']) { if (oto.kruk === undefined) oto.kruk = t + 12 + Math.random() * 15; if (t >= oto.kruk) { probka('kruk-krakanie', 0.3 + Math.random() * 0.15, 20); oto.kruk = t + 25 + Math.random() * 20; } }
  }
  if (!on) return;
  if (Math.random() < s.ogien * (NA_KURHANIE && probki['ognisko-trzask'] ? 0.12 : 0.35)) trzask(t + Math.random() * 0.05, s.ogien);
  if (t >= oto.nastepne) {
    if (!s.walka && !s.wIzbie || Math.random() < 0.3) zLasu(t, s.napiecie > 0.5);
    oto.nastepne = t + (s.napiecie > 0.5 ? 5 + Math.random() * 6 : 12 + Math.random() * 18);
  }
}

// Głosy czytane (28 XI, Patryk: „zamiast czytać wstęp możemy dodać głos, który wygeneruje nam Flow Music”). Pliki dzwiek/glos/<nazwa>.mp3.
// GLOSY wymienia te, które już są, żeby gra nie pytała serwera o brakujące. Tekst zostaje na ekranie jako napisy.
export const GLOSY = new Set([
  'pol-101', 'pol-102', 'pol-103', 'pol-104', 'pol-105', 'pol-106', 'pol-107', 'pol-108', 'pol-109', 'pol-201', 'pol-202', 'pol-203', 'pol-204', 'pol-205', 'pol-206', 'pol-301', 'pol-302', 'pol-303', 'pol-304', 'pol-305', 'pol-401', 'pol-402', 'pol-403', 'pol-404', 'pol-405', 'pol-406', 'pol-407',   // v824 (Sal i Ati 29 XII): 27 kwestii z Polany
  'wedrowiec-reakcja-1', 'wedrowiec-reakcja-2', 'wedrowiec-reakcja-3', 'wedrowiec-reakcja-4',   // v650 (23 XII): Wędrowiec, reakcje przy ognisku, nowy głos
  'fala-kurhan-1', 'fala-kurhan-2', 'fala-kurhan-3',   // v648: bohater, fale na Kurhanie (nagrania Sala z 23 XII)
  'sen-szept',   // v647: szept matki (ElevenLabs, głos 1.1 wybrany przez Sala 23 XII)
  'fala-polana-1', 'fala-polana-2', 'fala-polana-3', 'fala-polana-4', 'fala-bagno-1', 'fala-bagno-2', 'fala-bagno-3', 'fala-bagno-4', 'fala-bagno-5', 'wybor-miska-1', 'wybor-miska-2', 'wybor-czolno-1', 'wybor-czolno-2', 'wybor-kupcy-1', 'wybor-kupcy-2', 'echo-1', 'echo-2', 'echo-3', 'echo-4', 'echo-5', 'sen-1', 'sen-2', 'sen-3', 'sen-4', 'kamien-krew',   // v646: bohater, okrzyki fal, wybory, echa, sny (nagrania Sala z 23 XII)
  'starzec-reakcja-1', 'starzec-reakcja-2', 'starzec-reakcja-3', 'starzec-reakcja-4',   // v645: reakcje Starca na kupców i Skazę (nagrania Sala z 23 XII)
  'mysl-stygnie',   // v636: było nagrane 5 XII, a nie grało
  'starzec-p1', 'starzec-p2', 'starzec-p3a', 'starzec-p3b', 'starzec-p4', 'starzec-p5', 'starzec-p6', 'starzec-koniec', 'starzec-koniec-nikt', 'starzec-koniec-zamk', 'starzec-bagno-1b', 'starzec-bagno-1c', 'starzec-polana-1', 'starzec-polana-2', 'starzec-polana-2a', 'starzec-polana-2b', 'starzec-polana-3a', 'starzec-polana-3b', 'starzec-polana-wyjscie-1', 'mysl-starzec-1', 'mysl-starzec-2', 'mysl-starzec-3',   // v637: Starzec na Polanie (R1 §4.3, nagrania z 14 XII)
  'wed-n4-1', 'wed-n4-2', 'wed-n4-o1-a', 'wed-n4-o1-b', 'wed-n4-o1-c', 'wed-n4-o1-d', 'wed-n4-o1-e', 'wed-n4-o2-60', 'wed-n4-o2-80', 'wed-n4-o2-a', 'wed-n4-o2-b', 'wed-n4-o2-c', 'wedrowiec-6b', 'wedrowiec-13b', 'boh-n4-o1-1', 'boh-n4-o1-2', 'boh-n4-o1-3', 'boh-n4-o1-4', 'boh-n4-o2-1', 'boh-n4-o2-1b', 'boh-n4-o2-2', 'mysl-n4-o1-m1', 'mysl-n4-o1-m2', 'mysl-n4-o1-m3', 'mysl-n4-o2-m1', 'mysl-n4-o2-m2', 'mysl-n4-o2-m3', 'mysl-77b', 'mysl-77c', 'mysl-kamien-nakarmiony', 'mysl-kamien-nieruszony', 'mysl-kamien-pekl', 'mysl-wedrowiec-po-smierci', 'mysl-starzec-latarnia',   // v631: scena przy kamieniu (R3 §6)
  'wed-n1-2', 'wed-n1-p1', 'wed-n1-p2', 'wed-n1-p3', 'wed-n1-p4', 'wed-n1-p5', 'wed-n1-p6', 'wed-n2-4a', 'wed-n2-4b', 'wed-n2-8', 'wed-n2-p1', 'wed-n2-p2', 'wed-n2-p3', 'wed-n2-p4', 'wed-n2-p5', 'wed-n3-4', 'wed-n3-p1', 'wed-n3-p2', 'wed-n3-p3a', 'wed-n3-p3b', 'wed-n3-p4', 'wed-n3-k3', 'wed-wd-reka-a', 'wed-wd-reka-b', 'wedrowiec-2b', 'wedrowiec-3b', 'boh-n1-2', 'boh-n2-4', 'wedrowiec-zwiad-1', 'wedrowiec-zwiad-2',   // v628: rozmowy z Wędrowcem (R3 §5)
  'mysl-starzec-4',   // v627: światło na skraju mgły
  'starzec-kurhan-1', 'starzec-kurhan-2', 'starzec-kurhan-3', 'starzec-kurhan-4', 'starzec-kurhan-5', 'starzec-kurhan-6', 'starzec-kurhan-7', 'starzec-kurhan-8', 'starzec-kurhan-9', 'starzec-kurhan-10', 'starzec-kurhan-11', 'starzec-kurhan-12', 'starzec-kurhan-13', 'starzec-kurhan-pyt',   // v627: Starzec na Kurhanie (R3 §7)
  'mysl-95b', 'grobowiec-wejdz',   // v622: Kurhan, R3 §3 (nagrania z 14 XII)
  'mysl-l1486', 'mysl-l1571', 'mysl-l2459', 'mysl-l2554', 'mysl-polana-amulet', 'mysl-polana-boss-1', 'mysl-polana-boss-2', 'mysl-polana-k2', 'mysl-polana-k3', 'mysl-polana-swit-1', 'mysl-polana-swit-2', 'kon-zabierz', 'kon-zostaw', 'rycerz-polana-1', 'rycerz-polana-2', 'rycerz-polana-3', 'rycerz-polana-4',   // v511: Polana, paczka A
  'wi-p3a', 'wi-p3b', 'wi-p3c', 'wi-p3d', 'wi-p4', 'wi-p5', 'wi-p5b', 'wi-p6', 'wi-p8', 'ksiega-wyrwij', 'ksiega-zostaw', 'mysl-starzec-bagno', 'starzec-bagno-1a', 'starzec-bagno-2a', 'starzec-bagno-3a', 'starzec-bagno-3b', 'starzec-r2-s1', 'starzec-r2-s2', 'starzec-r2-s3', 'starzec-r2-s4',   // v506: Bagno, paczka B
  'mysl-bagno-daleko', 'mysl-bagno-k3', 'mysl-bagno-ostrzezenie', 'mysl-bagno-utopiec', 'mysl-bagno-wyjscie', 'mysl-bagno-wyruszenie', 'wi-bagno-1', 'wi-bagno-2', 'wi-bagno-3', 'wi-bagno-daleko-1', 'wi-bagno-daleko-2', 'wi-bagno-daleko-3', 'wi-bagno-daleko-4', 'wi-bagno-daleko-5', 'wi-bagno-daleko-6', 'wi-bagno-wir', 'wi-p1', 'wi-p2', 'wi-p7a', 'wi-p7b', 'wi-p7c', 'wi-rozmowa-2', 'wi-rozmowa-3', 'wi-rozmowa-4', 'wi-rozmowa-5',   // v505: Bagno, rozmowa i kwestie wiedźmy, nowe myśli
  'kopiec-k01', 'kopiec-k02', 'kopiec-k03', 'kopiec-k04', 'kopiec-k05', 'kopiec-k06', 'kopiec-k07', 'kopiec-k08', 'kopiec-k09', 'kopiec-k10', 'kopiec-k11', 'kopiec-k12', 'kopiec-k13', 'kopiec-k14', 'kopiec-k15', 'kopiec-k16', 'kopiec-k17', 'kopiec-k18', 'kopiec-k19', 'kopiec-k20', 'mysl-kopiec',   // v339: Kopiec
  'prolog-1', 'prolog-2', 'prolog-3', 'prolog-4', 'bagno-1', 'bagno-2', 'bagno-3', 'bagno-4', 'wiedzma-1', 'wiedzma-2', 'wiedzma-3', 'wiedzma-4', 'wiedzma-5', 'mysl-1', 'mysl-2', 'mysl-3', 'mysl-4', 'mysl-5', 'mysl-6', 'mysl-7', 'mysl-8', 'mysl-9', 'mysl-10', 'mysl-11', 'mysl-12', 'mysl-13', 'mysl-14', 'mysl-15', 'mysl-16', 'mysl-17', 'mysl-18', 'mysl-19', 'mysl-20', 'mysl-21', 'mysl-22', 'mysl-23', 'mysl-24', 'mysl-25', 'mysl-26', 'mysl-27', 'mysl-28',
  // v244: głosy Kurhanu (nagrania Patryka z 3 XII): myśli bohatera, prolog Kurhanu i wędrowiec.
  'mysl-29', 'mysl-30', 'mysl-31', 'mysl-32', 'mysl-33', 'mysl-34', 'mysl-35', 'mysl-36', 'mysl-37', 'mysl-38', 'mysl-39', 'mysl-40', 'mysl-41', 'mysl-42', 'mysl-43', 'mysl-44', 'mysl-45', 'mysl-46', 'mysl-47', 'mysl-48', 'mysl-49', 'mysl-50', 'mysl-51', 'mysl-52', 'mysl-53', 'mysl-54', 'mysl-55', 'mysl-56', 'mysl-57', 'mysl-58', 'mysl-59', 'mysl-60', 'mysl-61', 'mysl-62', 'mysl-63', 'mysl-64', 'mysl-65', 'mysl-66', 'mysl-67', 'mysl-68', 'mysl-69', 'mysl-70', 'mysl-71', 'mysl-72', 'mysl-73', 'mysl-74', 'mysl-75', 'mysl-76', 'mysl-76b', 'mysl-77', 'mysl-78', 'mysl-79', 'mysl-80', 'kurhan-prolog-1', 'kurhan-prolog-2', 'kurhan-prolog-3', 'kurhan-prolog-4', 'wedrowiec-1', 'wedrowiec-2', 'wedrowiec-3', 'wedrowiec-4', 'wedrowiec-5', 'wedrowiec-6', 'rozmowa-1', 'rozmowa-2', 'rozmowa-3', 'rozmowa-4', 'rozmowa-5', 'rozmowa-6', 'rozmowa-7', 'rozmowa-8', 'rozmowa-9', 'rozmowa-10', 'rozmowa-11', 'rozmowa-12', 'rozmowa-13', 'mysl-81', 'mysl-82', 'mysl-83', 'mysl-84', 'mysl-85', 'mysl-86', 'mysl-87', 'mysl-88', 'mysl-89', 'mysl-90', 'mysl-91', 'mysl-92', 'mysl-93', 'mysl-94', 'mysl-95', 'mysl-96', 'mysl-97', 'mysl-98', 'mysl-99', 'mysl-100', 'wedrowiec-7', 'wedrowiec-8', 'wedrowiec-9', 'wedrowiec-10', 'wedrowiec-11', 'wedrowiec-12', 'wedrowiec-13']);
let glosTeraz = null;
export const aktualnyGlos = () => glosTeraz;
export const maGlos = nazwa => wlaczony && GLOSY.has(nazwa);   // v646
export function uciszGlos() { if (glosTeraz) { glosTeraz.pause(); glosTeraz = null; } }
// Zwraca element audio, gdy głos ruszył (dla 'ended'), albo null.
export function glos(nazwa) {
  uciszGlos();
  if (!wlaczony || !GLOSY.has(nazwa)) return null;
  const a = new Audio(new URL(`../dzwiek/glos/${nazwa}.mp3`, import.meta.url).href); a.volume = glosnoscZ('glosy');
  a.play().catch(() => a.dispatchEvent(new Event('error'))); glosTeraz = a; return a;   // v205: przeglądarka nie puściła (bez kliknięcia po przejściu na bagno): jak brak głosu
}
// do testów: co teraz gra i jak głośno (window.__muzyka w main.js)
export const stanMuzyki = () => granie && { utwor: Object.keys(bufory).find(k => bufory[k] === granie.zr.buffer) || 'walka', glosnosc: +granie.g.gain.value.toFixed(2) };
