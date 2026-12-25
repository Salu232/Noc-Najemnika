// v725 (plan animacji Sala, 25.12, krok 1): nierówny rytm ataku. Czas zamachu i ciosu liczy walka.js i nic się w nim nie zmienia; tu jest tylko to, którą klatkę widać w której części tego czasu:
// szybko do najwyższej pozy, w niej czeka (gracz ma kiedy sparować), 1–2 błyskawiczne klatki uderzenia, klatka trafienia wypada tam, gdzie walka.js zadaje ranę, i na moment zastyga.
// Zapis: [do jakiej części czasu, klatka], klatka: numer z tej samej animacji albo z sąsiedniej (z: zamach, s: cios, o: odpoczynek). n: ile klatek ma mieć animacja (inny arkusz: rysuje się po staremu).
// szczyt: kiedy ciało kończy się odchylać, odp: własny podział odpoczynku. po: ostatnia klatka ciosu trzymana na początku odpoczynku (sekundy). Miara i paski klatek: narzedzia/animacje.
export const RYTM = {
  ghul: { '': { n: [7, 7], szczyt: 0.62, zamach: [[0.1, 0], [0.2, 2], [0.31, 3], [0.44, 4], [0.6, 5], [0.8, 6], [1, 's0']], skok: [[0.13, 0], [0.62, 6], [1, 'o0']], odp: [[0.08, 0], [0.26, 1], [0.44, 2], [0.68, 3], [1, 4]] } },   // klatki 1–5 ciosu mają w filmie uciętą głowę, więc ich nie ma
  utopiec: { '': { n: [5, 7], zamach: [[0.07, 0], [0.14, 'o1'], [0.22, 'o2'], [0.34, 'o3'], [0.62, 'o4'], [0.9, 'o5'], [1, 4]], skok: [[0.1, 0], [0.4, 1], [0.65, 2], [0.85, 3], [1, 4]], po: [0.12, 5] } },   // w filmie zamach prawie stoi: ręce cofa z klatek odpoczynku
  // v733 (krok 1, reszta potworów): ta sama zasada, czasy z dane.js bez zmian
  bestia: { '': { n: [5, 6], szczyt: 0.4, zamach: [[0.12, 0], [0.24, 1], [0.38, 2], [0.86, 3], [1, 4]], skok: [[0.1, 0], [0.24, 1], [0.4, 2], [0.62, 3], [0.86, 4], [1, 5]], po: [0.08, 5] } },   // przypada do ziemi i czeka, potem długi lot
  topielec: { '': { n: [6, 9], szczyt: 0.3, zamach: [[0.08, 0], [0.16, 'o0'], [0.3, 'o1'], [0.78, 'o2'], [0.89, 3], [1, 4]], skok: [[0.2, 'z5'], [0.45, 0], [0.72, 2], [1, 3]], odp: [[0.1, 's5'], [0.2, 's8'], [0.34, 0], [0.5, 1], [0.64, 2], [0.78, 4], [0.9, 6], [1, 7]] } },   // w filmie ręce od razu są z przodu: teraz najpierw je zbiera, potem wyrzuca do chwytu
  kolos: { '': { n: [8, 4], szczyt: 0.4, zamach: [[0.1, 0], [0.22, 1], [0.34, 2], [0.5, 3], [0.75, 5], [1, 7]], skok: [[0.22, 0], [0.48, 1], [1, 2]], po: [0.15, 3] } },
  pelzacz: { '': { n: [5, 6], szczyt: 0.36, zamach: [[0.1, 0], [0.22, 1], [0.36, 2], [0.85, 3], [1, 4]], skok: [[0.12, 0], [0.26, 1], [0.4, 2], [0.66, 3], [0.86, 4], [1, 5]], po: [0.08, 5] } },
  umarlak: { '': { n: [7, 5], szczyt: 0.5, zamach: [[0.1, 0], [0.2, 3], [0.32, 4], [0.5, 5], [0.86, 6], [1, 's0']], skok: [[0.1, 0], [0.6, 1], [1, 2]], odp: [[0.1, 's3'], [0.2, 's4'], [0.34, 0], [0.48, 1], [0.62, 2], [0.8, 3], [1, 6]] } },
  posag: { '': { n: [12, 7], szczyt: 0.44, zamach: [[0.06, 0], [0.12, 1], [0.18, 2], [0.24, 3], [0.3, 4], [0.36, 5], [0.44, 6], [0.64, 7], [0.94, 8], [1, 10]], skok: [[0.12, 0], [0.24, 2], [0.36, 3], [0.47, 4], [1, 5]], po: [0.15, 6] } },
  upior: { '': { n: [6, 5], szczyt: 0.55, zamach: [[0.1, 0], [0.2, 1], [0.32, 2], [0.42, 3], [0.55, 4], [0.88, 5], [0.95, 's0'], [1, 's1']], skok: [[0.1, 1], [0.6, 2], [1, 3]], po: [0.1, 4] } },
  szermierz: { '': { n: [5, 6], szczyt: 0.36, zamach: [[0.1, 0], [0.22, 1], [0.36, 2], [0.6, 3], [1, 4]], skok: [[0.1, 0], [0.2, 1], [0.35, 2], [0.7, 3], [0.9, 4], [1, 5]], po: [0.1, 5] } },
  wiedzma: { '': { n: [8, 3], szczyt: 0.5, zamach: [[0.08, 0], [0.16, 2], [0.28, 3], [0.42, 4], [0.62, 5], [0.8, 6], [1, 7]], skok: [[0.3, 1], [0.65, 2], [1, 0]] } },   // błysk kostura w chwili, gdy kula leci, a nie ułamek po niej
  czarownica: { '': { n: [8, 6], szczyt: 0.54, zamach: [[0.08, 0], [0.16, 1], [0.24, 2], [0.32, 3], [0.42, 4], [0.54, 5], [0.86, 6], [0.93, 7], [1, 's0']], skok: [[0.15, 1], [0.45, 2], [0.72, 3], [1, 4]], po: [0.08, 5] } },
  rycerz: {
    ciecie: { n: [9, 10], zamach: [[0.1, 0], [0.2, 1], [0.3, 2], [0.5, 3], [0.7, 4], [0.9, 5], [1, 6]], skok: [[0.06, 'z7'], [0.12, 'z8'], [0.18, 0], [0.24, 1], [0.38, 4], [0.43, 6], [0.48, 7], [0.82, 8], [1, 9]], po: [0.08, 9] },
    uderzenie: { n: [13, 5], zamach: [[0.06, 0], [0.12, 1], [0.18, 2], [0.24, 3], [0.3, 4], [0.37, 5], [0.55, 6], [0.7, 7], [0.85, 8], [1, 9]], skok: [[0.14, 'z11'], [0.27, 'z12'], [0.38, 0], [0.47, 1], [0.75, 2], [1, 3]], po: [0.12, 4] },
    nisko: { n: [8, 6], zamach: [[0.1, 0], [0.2, 1], [0.3, 2], [0.5, 3], [0.7, 4], [0.85, 5], [1, 7]], skok: [[0.14, 0], [0.24, 1], [0.35, 2], [0.66, 3], [0.8, 4], [1, 5]] },
    kombo: { n: [10, 15], zamach: [[0.08, 0], [0.16, 1], [0.24, 2], [0.32, 3], [0.4, 5], [0.5, 7], [0.75, 8], [1, 9]], skok: [[0.08, 0], [0.13, 1], [0.18, 2], [0.32, 3], [0.38, 4], [0.44, 5], [0.5, 6], [0.56, 7], [0.63, 8], [0.7, 9], [0.745, 10], [0.785, 11], [0.93, 12], [1, 13]], po: [0.08, 14] },
    pazur: { n: [6, 6], zamach: [[0.35, 0], [0.7, 1], [1, 2]], skok: [[0.16, 'z3'], [0.3, 'z4'], [0.45, 'z5'], [0.66, 0], [0.8, 1], [0.9, 2], [1, 3]] },
    wbicie: { n: [13, 6], zamach: [[0.08, 0], [0.15, 1], [0.22, 2], [0.32, 3], [0.42, 4], [0.52, 5], [0.62, 6], [0.72, 7], [0.81, 8], [0.9, 7], [1, 8]], skok: [[0.22, 'z9'], [0.44, 'z10'], [0.62, 'z11'], [0.84, 'z12'], [1, 0]], po: [0.1, 1] },
    miecz: { n: [16, 6], zamach: [[0.05, 0], [0.1, 1], [0.15, 2], [0.2, 3], [0.26, 4], [0.32, 5], [0.38, 6], [0.44, 7], [0.5, 8], [0.56, 9], [0.67, 10], [0.78, 11], [0.89, 10], [1, 11]], skok: [[0.16, 'z12'], [0.3, 'z13'], [0.45, 'z14'], [0.62, 0], [0.75, 2], [0.88, 3], [1, 4]], po: [0.08, 5] },
    seria: { n: [7, 20], zamach: [[0.1, 0], [0.2, 1], [0.3, 2], [0.4, 3], [0.6, 4], [0.8, 5], [1, 6]], skok: [[0.04, 0], [0.085, 1], [0.13, 2], [0.24, 3], [0.29, 4], [0.33, 5], [0.37, 6], [0.41, 7], [0.445, 8], [0.48, 9], [0.59, 10], [0.63, 11], [0.66, 12], [0.7, 13], [0.74, 14], [0.79, 15], [0.83, 16], [0.94, 17], [1, 18]], po: [0.08, 19] },
    doskok: { n: [11, 8], zamach: [[0.07, 0], [0.14, 2], [0.2, 3], [0.27, 4], [0.4, 5], [0.52, 6], [0.65, 7], [0.78, 8], [0.88, 9], [1, 10]], skok: [[0.16, 0], [0.34, 1], [0.5, 2], [0.64, 3], [0.74, 4], [0.8, 5], [0.845, 6], [1, 7]] },
  },
};
const TRAF = { nisko: 0.4, doskok: 0.85 };   // w której części ciosu tabela ma klatkę trafienia (reszta: 0,5)
const FAZY = { z: 'zamach', s: 'skok', o: 'odpoczynek' };
// faza: 'zamach' | 'skok' | 'odpoczynek', at: nazwa ataku bossa albo '', q: część czasu 0…1, T: długość odpoczynku (s), w0: w której części ciosu walka.js zadaje ranę (0: bez poprawki). Zwraca klatkę albo null (wtedy rysuje się równo, jak dotąd)
export function klatkaRytmu(fw, kto, at, faza, q, T = 0, w0 = 0) {
  if (at === 'falaZiemi') at = '';   // v733: fala po ziemi (Kolos, Posąg) gra klatki zwykłego ciosu
  const r = RYTM[kto] && RYTM[kto][at]; if (!r) return null; const k = at ? '_' + at : '', l = f => fw.anim[f + k]; if (!l('zamach') || !l('skok') || l('zamach').length !== r.n[0] || l('skok').length !== r.n[1]) return null;
  const daj = x => { const f = typeof x === 'string' ? FAZY[x[0]] : faza, w = l(f); return w ? fw.k[w[Math.min(w.length - 1, +(typeof x === 'string' ? x.slice(1) : x))]] : null; };
  if (faza === 'odpoczynek' && r.odp) { for (const [do_, x] of r.odp) if (q < do_) return daj(x); return daj(r.odp[r.odp.length - 1][1]); }   // v726: Ghul bez drugiego zastygnięcia (te same klatki stały 0,3 s i wydawał się powolny)
  if (faza === 'odpoczynek') { if (!r.po || !l(faza)) return null; const s = q * T; if (s < r.po[0]) return daj('s' + r.po[1]); const w = l(faza), p = (s - r.po[0]) / Math.max(0.1, T - r.po[0]); return daj(Math.min(w.length - 1, Math.floor(p * w.length))); }
  if (faza === 'skok' && w0 && at) { const a = TRAF[at] ?? 0.5; q = q < w0 ? q * a / w0 : a + (q - w0) * (1 - a) / (1 - w0 || 1); }   // riposta i pchnięcie trafiają później niż zwykłe cięcie: klatka trafienia idzie za raną
  const t = r[faza]; for (const [do_, x] of t) if (q < do_) return daj(x); return daj(t[t.length - 1][1]);
}
export const maRytm = (kto, at) => at === 'falaZiemi' ? maRytm(kto, '') : RYTM[kto] && RYTM[kto][at] ? RYTM[kto][at].szczyt || 0.4 : 0;   // 0: bez rytmu, inaczej: w której części zamachu ciało jest już odchylone do końca
