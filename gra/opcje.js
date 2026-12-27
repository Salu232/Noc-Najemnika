// v640: ustawienia gracza z pauzy (głośność trzech grup i wstrząsy ekranu). Zostają w przeglądarce, nie w zapisie kampanii.
const KLUCZ = 'noc-opcje-v1';
// v796 (Sal: „dać opcję, że samemu można sobie ściszyć lub zgłośnić i oddzielnie muzykę”): do 150%. Głosy gra element audio, który głośniej niż 100% nie umie
export const maxGlosnosci = k => k === 'glosy' ? 100 : 150;
export const opcje = { muzyka: 100, glosy: 100, reszta: 100, otoczenie: 100, wstrzasy: true };
try {
  const z = JSON.parse(localStorage.getItem(KLUCZ) || '{}') || {};
  if (!Number.isFinite(z.otoczenie)) z.otoczenie = z.reszta;   // v796: walka i otoczenie mają osobne suwaki; kto miał wspólny, zaczyna od swojego
  for (const k of ['muzyka', 'glosy', 'reszta', 'otoczenie']) if (Number.isFinite(z[k])) opcje[k] = Math.min(maxGlosnosci(k), Math.max(0, z[k]));
  if (typeof z.wstrzasy === 'boolean') opcje.wstrzasy = z.wstrzasy;
} catch (e) { /* bez zapisu zostają domyślne */ }
export function zapiszOpcje() { try { localStorage.setItem(KLUCZ, JSON.stringify(opcje)); } catch (e) { /* */ } }
// Do kwadratu, bo ucho słyszy głośność nierówno: 50% na suwaku brzmi mniej więcej jak połowa. 100% to głośność sprzed v640.
export const glosnoscZ = co => (opcje[co] / 100) ** 2;
