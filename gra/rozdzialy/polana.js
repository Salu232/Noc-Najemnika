// Rozdział 1: Polana we mgle. Opis rozdziału jako dane (E0.3): kod pyta o to, co tu jest, a nie „czy to Polana”.
export default {
  id: 'polana', numer: 1, akt: 1,
  nazwa: 'Polana',                       // slot zapisu, „Kontynuuj”, mapa pod M
  noce: 1,
  rano: { dalej: 'bagno', warunki: ['boss'] },   // dokąd prowadzi zapis o poranku i po czym
  grafika: { ziemia: 'ziemia.webp', drogaKafel: 'droga-kafel.webp', paralaksa: 'polana', portal: 'portal-ziemia' },
  prolog: { tekst: 'prolog', glos: 'prolog-', tlo: null },
  dzwiek: { zestaw: 'polana', ambient: 'polana-ambient', odglosy: [], wilk: true },
};
