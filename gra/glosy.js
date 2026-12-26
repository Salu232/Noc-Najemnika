// v768 (gork przez ElevenLabs, wybrał Sal 26 XII): głosy potworów. Tylko patrzy na stan wrogów i wkłada zdarzenia głos_potwora; niczego w walce nie zmienia.
// Każdy gatunek ma przerwę między głosami, więc wataha warczy na zmianę, a nie wszyscy naraz.
import { ROZDZIAL } from './swiat.js';
const byl = new WeakMap(), po = {}; let mruknie = 3;
const PRZERWA = { ghul: 0.45, ghulSmierc: 0.35, bestia: 2.6, bestiaSmierc: 0.3, kolos: 5.5, guslarz: 7 };
export function glosyPotworow(gra) {
  const b = gra.bohater, t = gra.czas; if (!b || !gra.wrogowie.length) return;
  const mow = (grupa, n, e, glos, tempo = 1) => {
    if (t < (po[grupa] || 0) && t > (po[grupa] || 0) - 20) return;   // drugi warunek: nowa gra zaczyna zegar od zera
    const d = Math.hypot(e.x - b.x, e.y - b.y), blisko = Math.max(0, Math.min(1, 1 - (d - 160) / 800)); if (blisko <= 0.05) return;
    po[grupa] = t + PRZERWA[grupa]; gra.zdarzenia.push({ typ: 'glos_potwora', n, glos: glos * blisko, tempo });
  };
  for (const e of gra.wrogowie) {
    const s = e.stan, p = byl.get(e), k = e.typ.nazwa; byl.set(e, s); if (p === undefined || s === p) continue;
    if (s === 'zamach') {
      if (k === 'ghul') mow('ghul', 'ghul-atak', e, 0.42);
      else if (k === 'bestia') mow('bestia', 'bestia-ryk', e, 0.42);
      else if (k === 'kolos') mow('kolos', 'kolos-ryk', e, 0.4);
      else if (k === 'wiedzma' && ROZDZIAL.id === 'polana') mow('guslarz', 'guslarz-czar', e, 0.3);
    } else if (s === 'martwy') {
      if (k === 'ghul') mow('ghulSmierc', 'ghul-smierc', e, 0.42);
      else if (k === 'bestia') mow('bestiaSmierc', 'bestia-smierc', e, 0.5);
      else if (k === 'kolos') { po.kolos = 0; mow('kolos', 'kolos-ryk', e, 0.5, 0.72); }   // ten sam ryk, niżej i wolniej
    }
  }
  if (t > mruknie || mruknie > t + 20) {   // co kilka sekund najbliższy ghul warknie sam z siebie
    mruknie = t + 4 + Math.random() * 5; let naj = null, dn = 620;
    for (const e of gra.wrogowie) if (e.typ.nazwa === 'ghul' && e.stan !== 'martwy' && e.stan !== 'zamach') { const d = Math.hypot(e.x - b.x, e.y - b.y); if (d < dn) { dn = d; naj = e; } }
    if (naj) mow('ghul', 'ghul-warkot', naj, 0.26);
  }
}
