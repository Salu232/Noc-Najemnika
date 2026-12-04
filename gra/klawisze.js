// v296 (plan 2.5, Patryk 4 XII: „mechanizm całej klawiatury jak się da”): każdą czynność można przypisać do dowolnego klawisza.
// Klawisze trzymamy jako e.code (miejsce na klawiaturze, nie litera), więc działa też numpad, F1–F12, Tab, Ctrl, Alt i reszta.
// Lewy i prawy Shift (Ctrl, Alt) liczą się jako jeden. Każda czynność ma dwa miejsca: główny i zapasowy. Esc (pauza) i mysz są stałe.
// Przypisania zostają w przeglądarce (localStorage).

export const AKCJE = [
  { id: 'gora', nazwa: 'Ruch w górę', grupa: 'Ruch', dom: ['KeyW', 'ArrowUp'] },
  { id: 'dol', nazwa: 'Ruch w dół', grupa: 'Ruch', dom: ['KeyS', 'ArrowDown'] },
  { id: 'lewo', nazwa: 'Ruch w lewo', grupa: 'Ruch', dom: ['KeyA', 'ArrowLeft'] },
  { id: 'prawo', nazwa: 'Ruch w prawo', grupa: 'Ruch', dom: ['KeyD', 'ArrowRight'] },
  { id: 'unik', nazwa: 'Unik (trzymany: bieg)', grupa: 'Ruch', dom: ['Space'] },
  { id: 'sprint', nazwa: 'Sprint', grupa: 'Ruch', dom: ['Shift'] },
  { id: 'atak', nazwa: 'Cięcie (obok lewego przycisku myszy)', grupa: 'Walka', dom: ['KeyJ'] },
  { id: 'blok', nazwa: 'Blok (obok prawego przycisku myszy)', grupa: 'Walka', dom: ['KeyK'] },
  { id: 'klatwa', nazwa: 'Klątwa', grupa: 'Walka', dom: ['KeyR'] },
  { id: 'um1', nazwa: 'Umiejętność 1', grupa: 'Walka', dom: ['Digit1'] },
  { id: 'um2', nazwa: 'Umiejętność 2', grupa: 'Walka', dom: ['Digit2'] },
  { id: 'um3', nazwa: 'Umiejętność 3', grupa: 'Walka', dom: ['Digit3'] },
  { id: 'bomba', nazwa: 'Bomba', grupa: 'Ekwipunek', dom: ['Digit4'] },
  { id: 'noze', nazwa: 'Nóż do rzucania', grupa: 'Ekwipunek', dom: ['Digit5'] },
  { id: 'trucizna', nazwa: 'Trucizna na ostrze', grupa: 'Ekwipunek', dom: ['Digit6'] },
  { id: 'mikstura', nazwa: 'Mikstura', grupa: 'Ekwipunek', dom: ['KeyQ'] },
  { id: 'odtrutka', nazwa: 'Odtrutka', grupa: 'Ekwipunek', dom: ['KeyF'] },
  { id: 'akcja', nazwa: 'Czynność (drzwi, ogień, rozmowa)', grupa: 'Ekwipunek', dom: ['KeyE'] },
  { id: 'plecak', nazwa: 'Plecak', grupa: 'Okna', dom: ['KeyI'] },
  { id: 'ksiega', nazwa: 'Księga umiejętności', grupa: 'Okna', dom: ['KeyU'] },
  { id: 'dziennik', nazwa: 'Dziennik zadań', grupa: 'Okna', dom: ['KeyL'] },
  { id: 'fala', nazwa: 'Wezwij falę od razu', grupa: 'Okna', dom: ['KeyN'] },
  { id: 'pauza', nazwa: 'Pauza i menu', grupa: 'Okna', dom: ['KeyP'] },
  { id: 'pelnyEkran', nazwa: 'Pełny ekran (też zawsze Esc)', grupa: 'Okna', dom: ['F11'] },   // v302: P to pauza, Esc pełny ekran
];
const PO_ID = Object.fromEntries(AKCJE.map(a => [a.id, a]));
const SCHOWEK = 'noc-klawisze-v1';
export const STALE = ['Escape'];   // v302: Esc zostaje pod pełnym ekranem i zamykaniem okien (przeglądarka i tak wyłącza nim pełny ekran)

let mapa = {};
function domyslne() { return Object.fromEntries(AKCJE.map(a => [a.id, [a.dom[0] || null, a.dom[1] || null]])); }
function wczytaj() {
  mapa = domyslne();
  try {
    const z = JSON.parse(localStorage.getItem(SCHOWEK) || 'null');
    if (z && !z.pauza && z.pelnyEkran) delete z.pelnyEkran;   // v302: zapis sprzed pauzy na P (pełny ekran był na P)
    if (z && typeof z === 'object') for (const id in z) if (PO_ID[id] && Array.isArray(z[id])) mapa[id] = [z[id][0] || null, z[id][1] || null];
  } catch (e) { /* brak schowka: domyślne */ }
}
function zapisz() { try { localStorage.setItem(SCHOWEK, JSON.stringify(mapa)); } catch (e) { /* prywatne okno */ } }
wczytaj();

const sluchacze = [];
export function przyZmianie(f) { sluchacze.push(f); f(); }
function ogłos() { for (const f of sluchacze) try { f(); } catch (e) { console.error(e); } }

// kod klawisza z wydarzenia; boczne modyfikatory sklejone w jeden
export function kodZ(e) {
  let k = e.code || '';
  if (/^(Shift|Control|Alt|Meta)(Left|Right)$/.test(k)) k = k.replace(/(Left|Right)$/, '');
  if (!k && e.key) k = 'Znak:' + e.key.toLowerCase();
  return k;
}
export function klawiszeAkcji(id) { return (mapa[id] || []).filter(Boolean); }
export function akcjeKlawisza(kod) { const r = []; for (const id in mapa) if (mapa[id].includes(kod)) r.push(id); return r; }
export function to(e, id) { return klawiszeAkcji(id).includes(kodZ(e)); }
export function zajety(kod) { return akcjeKlawisza(kod).length > 0; }

const NAZWY = { Space: 'Spacja', Shift: 'Shift', Control: 'Ctrl', Alt: 'Alt', Meta: 'Win', Enter: 'Enter', Tab: 'Tab', CapsLock: 'Caps',
  Backspace: '⌫', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'",
  Comma: ',', Period: '.', Slash: '/', IntlBackslash: '<', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Insert: 'Ins', Delete: 'Del', Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn', ContextMenu: 'Menu',
  NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /', NumpadDecimal: 'Num ,', NumpadEnter: 'Num Enter' };
export function nazwaKlawisza(kod) {
  if (!kod) return '—';
  if (NAZWY[kod]) return NAZWY[kod];
  let m;
  if ((m = /^Key([A-Z])$/.exec(kod))) return m[1];
  if ((m = /^Digit(\d)$/.exec(kod))) return m[1];
  if ((m = /^Numpad(\d)$/.exec(kod))) return 'Num ' + m[1];
  if (kod.startsWith('Znak:')) return kod.slice(5).toUpperCase();
  return kod;
}
// pierwszy klawisz czynności, do podpisów w grze („E: drzwi”, „1” na pasku)
export function etykieta(id) { return nazwaKlawisza(klawiszeAkcji(id)[0]); }

// przypisuje klawisz do miejsca (0 główny, 1 zapasowy); zabiera go innym czynnościom i zwraca, komu zabrał
export function przypisz(id, miejsce, kod) {
  if (!PO_ID[id] || STALE.includes(kod)) return [];
  const zabrane = [];
  if (kod) for (const inny in mapa) { const i = mapa[inny].indexOf(kod); if (i >= 0 && !(inny === id && i === miejsce)) { mapa[inny][i] = null; zabrane.push(inny); } }
  mapa[id][miejsce] = kod || null;
  for (const x in mapa) if (!mapa[x][0] && mapa[x][1]) mapa[x] = [mapa[x][1], null];
  zapisz(); ogłos();
  return zabrane;
}
export function przywrocDomyslne() { mapa = domyslne(); zapisz(); ogłos(); }
export function nazwaAkcji(id) { return PO_ID[id] ? PO_ID[id].nazwa : id; }
