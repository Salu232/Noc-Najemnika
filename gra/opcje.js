// v640: ustawienia gracza z pauzy (głośność trzech grup i wstrząsy ekranu). Zostają w przeglądarce, nie w zapisie kampanii.
const KLUCZ = 'noc-opcje-v1';
export const opcje = { muzyka: 100, glosy: 100, reszta: 100, wstrzasy: true };
try {
  const z = JSON.parse(localStorage.getItem(KLUCZ) || '{}') || {};
  for (const k of ['muzyka', 'glosy', 'reszta']) if (Number.isFinite(z[k])) opcje[k] = Math.min(100, Math.max(0, z[k]));
  if (typeof z.wstrzasy === 'boolean') opcje.wstrzasy = z.wstrzasy;
} catch (e) { /* bez zapisu zostają domyślne */ }
export function zapiszOpcje() { try { localStorage.setItem(KLUCZ, JSON.stringify(opcje)); } catch (e) { /* */ } }
// Do kwadratu, bo ucho słyszy głośność nierówno: 50% na suwaku brzmi mniej więcej jak połowa. 100% to głośność sprzed v640.
export const glosnoscZ = co => (opcje[co] / 100) ** 2;
