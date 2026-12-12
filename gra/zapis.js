// E0.2 (Etap 0, 12 XII, decyzja Sala nr 5): jeden zapis kampanii z numerem wersji, 3 sloty i podwójny backup.
// Cała gra zapisuje i wczytuje postęp tylko przez zapiszSlot / wczytajSlot. Pod spodem jest „magazyn”:
//  - w przeglądarce IndexedDB (baza 'noc-najemnika', magazyn 'zapisy'), a gdy jej nie ma (prywatne okno), localStorage,
//  - w wersji na PC (.exe) wystarczy podmienić magazyn na pliki na dysku (ustawMagazyn), reszta gry się nie zmienia.
// Każdy slot ma trzy wpisy: 'slot-N' (bieżący), 'slot-N-kopia1' (ostatni poprzedni) i 'slot-N-kopia2' (przedostatni).
// Przy każdym zapisie kopie przesuwają się w dół. Gdy bieżący wpis jest uszkodzony, wczytanie bierze kopię 1, potem kopię 2.
// Wszystko w zapisie przez stałe identyfikatory (np. 'amulet', 'pas'), nigdy przez numer na liście.

export const WERSJA_ZAPISU = 2;
export const SLOTY = 3;
export const POWODY = ['swit', 'rozdzial', 'ognisko', 'reczny', 'migracja'];

// ---------- magazyny ----------
function magazynLocalStorage() {
  const P = 'noc-zapis2:';
  return {
    nazwa: 'localStorage',
    async wczytaj(k) { try { return localStorage.getItem(P + k); } catch (e) { return null; } },
    async zapisz(k, v) { localStorage.setItem(P + k, v); },
    async usun(k) { try { localStorage.removeItem(P + k); } catch (e) { /* */ } },
  };
}

function magazynIndexedDB() {
  let baza = null;
  const otworz = () => baza || (baza = new Promise((ok, zle) => {
    const r = indexedDB.open('noc-najemnika', 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('zapisy')) r.result.createObjectStore('zapisy'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => zle(r.error); r.onblocked = () => zle(new Error('IndexedDB zablokowana'));
  }));
  const tx = async (tryb, fn) => { const db = await otworz(); return new Promise((ok, zle) => { const t = db.transaction('zapisy', tryb), m = t.objectStore('zapisy'); const r = fn(m); t.oncomplete = () => ok(r && r.result); t.onerror = () => zle(t.error); t.onabort = () => zle(t.error); }); };
  return {
    nazwa: 'IndexedDB',
    async wczytaj(k) { const v = await tx('readonly', m => m.get(k)); return v == null ? null : v; },
    async zapisz(k, v) { await tx('readwrite', m => m.put(v, k)); },
    async usun(k) { await tx('readwrite', m => m.delete(k)); },
  };
}

let magazyn = null;
// Wybór magazynu: IndexedDB, jeśli działa (test zapisu i odczytu), inaczej localStorage.
// Wybór robi się raz: równoległe wywołania czekają na tę samą obietnicę (inaczej testy '_test' gryzły się i część trafiała do localStorage).
function wybierzMagazyn() {
  return magazyn || (magazyn = (async () => {
    if (typeof indexedDB !== 'undefined') {
      try { const m = magazynIndexedDB(); await m.zapisz('_test', '1'); if ((await m.wczytaj('_test')) === '1') { await m.usun('_test'); return m; } } catch (e) { /* prywatne okno albo brak zgody */ }
    }
    return magazynLocalStorage();
  })());
}
// Na przyszłość (.exe) i do testów: własny magazyn { nazwa, wczytaj, zapisz, usun } (wszystkie async, wartości jako tekst).
export function ustawMagazyn(m) { magazyn = Promise.resolve(m); }
export async function nazwaMagazynu() { return (await wybierzMagazyn()).nazwa; }

// ---------- wersje i migracja ----------
// v1 = stary „Kontynuuj” (klucz localStorage 'noc-zapis'): { mapa, stan, zapisano }.
// v2 = { wersja, slot, zapisano, powod, rozdzial, nocKurhanu, postac, talizmany }.
export function migruj(r) {
  if (!r || typeof r !== 'object') return null;
  let w = r.wersja || 1;
  if (w === 1) {
    if (!r.mapa || typeof r.stan !== 'object') return null;
    r = { wersja: 2, slot: 1, zapisano: r.zapisano || 0, powod: 'migracja', rozdzial: r.mapa, nocKurhanu: +(r.stan && r.stan.nocKurhanu) || 0, postac: r.stan, talizmany: null };
    w = 2;
  }
  // tu dopisujemy kolejne kroki: if (w === 2) { ...; w = 3; }
  if (w !== WERSJA_ZAPISU) return null;                      // zapis z nowszej wersji gry albo śmieci: nie ruszamy
  if (typeof r.rozdzial !== 'string' || !r.postac || typeof r.postac !== 'object') return null;
  return r;
}

const klucz = (n, kopia) => `slot-${n}${kopia ? '-kopia' + kopia : ''}`;
const dobrySlot = n => Number.isInteger(n) && n >= 1 && n <= SLOTY;
async function czytajRekord(m, k) {
  const t = await m.wczytaj(k); if (t == null) return null;
  try { return migruj(JSON.parse(t)); } catch (e) { return null; }
}

// ---------- API dla gry ----------
// dane: { rozdzial, postac, nocKurhanu?, talizmany? }, powod: jeden z POWODY.
export async function zapiszSlot(n, dane, powod = 'reczny') {
  if (!dobrySlot(n)) throw new Error('zły numer slotu: ' + n);
  if (!dane || typeof dane.rozdzial !== 'string' || !dane.postac) throw new Error('zapis bez rozdziału albo postaci');
  const m = await wybierzMagazyn();
  const rekord = { wersja: WERSJA_ZAPISU, slot: n, zapisano: Date.now(), powod: POWODY.includes(powod) ? powod : 'reczny', rozdzial: dane.rozdzial, nocKurhanu: +dane.nocKurhanu || 0, postac: dane.postac, talizmany: dane.talizmany || null };
  const tekst = JSON.stringify(rekord);
  // podwójny backup: kopia1 -> kopia2, bieżący -> kopia1 (tylko gdy bieżący jest zdrowy, żeby nie wypchnąć dobrej kopii śmieciem)
  const biezacy = await m.wczytaj(klucz(n));
  if (biezacy != null && czytelny(biezacy)) {
    const k1 = await m.wczytaj(klucz(n, 1));
    if (k1 != null) await m.zapisz(klucz(n, 2), k1);
    await m.zapisz(klucz(n, 1), biezacy);
  }
  await m.zapisz(klucz(n), tekst);
  if ((await m.wczytaj(klucz(n))) !== tekst) throw new Error('zapis nie przeszedł sprawdzenia');   // odczyt kontrolny
  return rekord;
}
function czytelny(t) { try { return !!migruj(JSON.parse(t)); } catch (e) { return false; } }

// Zwraca rekord z bieżącego wpisu, a gdy jest uszkodzony, z kopii 1 albo 2 (pole zKopii mówi, skąd). null, gdy slot pusty.
export async function wczytajSlot(n) {
  if (!dobrySlot(n)) return null;
  const m = await wybierzMagazyn();
  const rek = await Promise.all([0, 1, 2].map(kopia => czytajRekord(m, klucz(n, kopia))));   // trzy odczyty naraz (wolny komputer: jeden po drugim trwało)
  for (const kopia of [0, 1, 2]) if (rek[kopia]) return kopia ? { ...rek[kopia], zKopii: kopia } : rek[kopia];
  return null;
}

// Krótki opis wszystkich slotów do menu: [{ slot, pusty, rozdzial, zapisano, powod, poziom, zKopii }]
export async function listaSlotow() {
  const out = [], wszystkie = await Promise.all(Array.from({ length: SLOTY }, (_, i) => wczytajSlot(i + 1)));
  for (let n = 1; n <= SLOTY; n++) {
    const r = wszystkie[n - 1];
    out.push(r ? { slot: n, pusty: false, rozdzial: r.rozdzial, nocKurhanu: r.nocKurhanu, zapisano: r.zapisano, powod: r.powod, poziom: (r.postac.dosw && r.postac.dosw.napelnienia) || 0, zKopii: r.zKopii || 0 } : { slot: n, pusty: true });
  }
  return out;
}

export async function najnowszySlot(lista) {
  const l = (lista || await listaSlotow()).filter(s => !s.pusty).sort((a, b) => b.zapisano - a.zapisano);
  return l.length ? l[0].slot : null;
}

export async function usunSlot(n) {
  if (!dobrySlot(n)) return;
  const m = await wybierzMagazyn();
  for (const kopia of [0, 1, 2]) await m.usun(klucz(n, kopia));
}

// Jednorazowo: stary „Kontynuuj” z localStorage ('noc-zapis') trafia do slotu 1, jeśli wszystkie sloty są puste.
// Stary klucz zostaje nietknięty (na wszelki wypadek), więc nic się nie gubi.
export async function migrujStareZapisy() {
  let stary = null; try { stary = JSON.parse(localStorage.getItem('noc-zapis') || 'null'); } catch (e) { return false; }
  if (!stary) return false;
  if ((await listaSlotow()).some(s => !s.pusty)) return false;
  const r = migruj(stary); if (!r) return false;
  await zapiszSlot(1, r, 'migracja');
  return true;
}

// Aktywny slot tej gry: niesiony przy przejściach map w window.name ('noc-slot=N'; swiat.js przepisuje nazwę ramki
// do window.__nocStan i czyści ją), domyślnie 1. „Kontynuuj” ustawia slot, z którego wczytuje.
let slotGry = null;
export function aktywnySlot() {
  if (slotGry) return slotGry;
  try { const m = /noc-slot=(\d)/.exec((typeof window !== 'undefined' && (window.__nocStan || window.name)) || ''); const n = m ? +m[1] : 1; slotGry = dobrySlot(n) ? n : 1; } catch (e) { slotGry = 1; }
  return slotGry;
}
export function ustawAktywnySlot(n) { if (dobrySlot(n)) slotGry = n; }
