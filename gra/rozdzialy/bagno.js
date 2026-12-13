// Rozdział 2: Bagno wiedźmy. Opis rozdziału jako dane (E0.3).
export default {
  id: 'bagno', numer: 2, akt: 1,
  nazwa: 'Bagno wiedźmy',
  noce: 1,
  rano: { dalej: 'kurhan', warunki: ['boss', 'rozmowa'] },   // po wiedźmie i rozmowie z nią
  grafika: { ziemia: 'ziemia-bagno.webp', drogaKafel: 'droga-kafel.webp', paralaksa: 'bagno', portal: 'portal-wir' },
  prolog: { tekst: 'prologBagno', glos: 'bagno-', tlo: null },
  dzwiek: { zestaw: 'bagno', ambient: 'bagno-ambient', odglosy: ['zaba-kumkanie', 'kociol-bulgot'], wilk: false },
};
