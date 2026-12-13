// Rozdział 3: Kurhan, 4 noce w 4 obozach. Opis rozdziału jako dane (E0.3).
export default {
  id: 'kurhan', numer: 3, akt: 1,
  nazwa: 'Kurhan',                       // z numerem nocy od drugiej: „Kurhan, noc 2”
  noce: 4,
  rano: { dalej: null, warunki: [] },    // między nocami zostaje w Kurhanie (następna noc), po 4. nocy dalej nie ma
  grafika: { ziemia: 'kurhan/ziemia-2.webp', drogaKafel: 'kurhan/droga.webp', paralaksa: 'kurhan', portal: 'portal-ziemia' },
  prolog: { tekst: 'prologKurhan', glos: 'kurhan-prolog-', tlo: 'kurhan' },
  dzwiek: { zestaw: 'kurhan', ambient: 'polana-ambient', odglosy: ['szczur-pisk', 'szubienica-skrzyp'], wilk: true },
};
