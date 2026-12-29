// Dziennik zadań (Jozz, 28 XI: „to, co masz na górze, co ci mówi, co już wykonałeś i ile ci zostało w tym poziomie,
// aby gracz, który się zgubił i nie wie, co gdzie ma kliknąć, miał tam wskazówki … typowy quest log w grach”).
// Tu tylko liczenie: co jest do zrobienia teraz, co już zrobione i gdzie to jest względem bohatera. Okno składa main.js.
// Nic nie zmienia w grze, więc da się to sprawdzić w Node (testy/dziennik.mjs).
import { SKRZYNIA_KAPLICY, KRATA, KR_SCHODY_DOL, ZNAKI, SALA } from './krypta.js';
import { HANDLARZ, PRZED_ZMROKIEM, ETAPY, KARTKI, WSTEP, ZIOLA, OGIEN, BOHATER } from './dane.js';
import { powrotDoBossa, ostatniaPowtorka, nazwaFali, rozmowaCzeka, cenaMikstury, przygotowania, stanZastawu, mozeZastaw } from './walka.js';
import { ROZDZIAL, KAMIEN_RYT, WEJSCIE_KOPCA, NOC_KURHANU, OBOZY, MIEJSCA, KRYPTA_STAN, CHATA, CHATA_WIEDZMY, OGNISKO, STOS_DREWNA, MIEJSCA_SWIEC, MIEJSCE_HANDLARZA, LATARNIE, DROGA_POLNOC, KARTKA_START, KONIEC_GROBLI } from './swiat.js';

// Kierunek na mapie: góra ekranu to północ (droga na bagno idzie w górę mapy).
const STRONY = ['na wschód', 'na północny wschód', 'na północ', 'na północny zachód', 'na zachód', 'na południowy zachód', 'na południe', 'na południowy wschód'];
export function kierunek(b, cel) {
  const dx = cel.x - b.x, dy = cel.y - b.y, d = Math.hypot(dx, dy);
  if (d < 110) return 'tuż obok';
  const a = Math.atan2(-dy, dx), i = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8;
  const jak = d < 500 ? 'blisko' : d < 1100 ? 'kawałek dalej' : 'daleko';
  return `${jak}, ${STRONY[i]}`;
}

const KA = ROZDZIAL.kamien;   // v631: scena przy kamieniu
const duza = s => s.charAt(0).toUpperCase() + s.slice(1);
// Miejsca w izbie: trzeba wiedzieć, że do środka wchodzi się drzwiami
const DZ = ROZDZIAL.dziennik;   // E0.3bf: teksty i zadania dziennika z pliku rozdziału
const zE = (t, dotyk) => t.replace('{E}', dotyk ? 'napis na dole' : 'E');
const wIzbie = (id, dotyk) => DZ.izba.miejsca.includes(id) ? zE(DZ.izba.tekst, dotyk) : '';

const CZYJE = ROZDZIAL.kartkiOpis ? ROZDZIAL.kartkiOpis.czyje : 'dziennika rycerza', KARTKA_LEZY = `Kartka ${ROZDZIAL.kartkiOpis ? CZYJE : 'z ' + CZYJE} leży na ziemi. Podejdź do niej, podniesie się sama.`;
// Zadania na teraz. dotyk: telefon (przycisk zamiast klawisza E).
export function dziennik(gra, dotyk = false) {
  const b = gra.bohater, E = dotyk ? 'dotknij napisu na dole ekranu' : 'naciśnij E';
  const zadania = [], zrobione = [];
  const dodaj = (tekst, opis, gdzie, extra = {}) => zadania.push({ tekst, opis, gdzie: gdzie ? { x: gdzie.x, y: gdzie.y } : null, kierunek: gdzie ? kierunek(b, gdzie) : '', ...extra });
  const rozdzial = ROZDZIAL.naglowek + (ROZDZIAL.noce > 1 ? ` · noc ${NOC_KURHANU} z ${ROZDZIAL.noce}` : '');   // E0.3ay: nagłówek w pliku rozdziału
  let tytul = '', cel = '', licznik = null, noc = null;   // v662: licznik obejrzanych i rzeczy na tę noc rysuje okno (romby), więc nie ma ich w każdym zdaniu

  // co już za tobą: obejrzane miejsca, odparte fale, kartki
  for (const id of gra.odkryte) { const m = MIEJSCA.find(x => x.id === id); if (m) zrobione.push(duza(`obejrzyj ${m.nazwa}`)); }
  for (let i = 0; i < Math.min(gra.etap, ETAPY.length); i++) zrobione.push(`${NOC_KURHANU ? 'Fala' : 'Noc'} ${i + 1} odparta: ${ETAPY[i].nazwa}`);
  if (gra.kartki && KARTKI.length) zrobione.push(`Kartki ${CZYJE}: ${Math.min(gra.kartki, KARTKI.length)} z ${KARTKI.length}`);   // v662: jedna linia zamiast osobnej na kartkę

  if (gra.krypta) {   // E0.3ay: trwa przebieg krypty. Rozdział 4: zadania krypty zamiast nocy
    const K = gra.krypta, walka = gra.wrogowie.some(w => w.stan !== 'martwy');
    tytul = K.schody ? 'Krypta · schody w dół' : K.kondukt ? 'Krypta · Kondukt Pogrzebowy' : K.zagadka ? 'Krypta · krata otwarta' : 'Krypta pod kopcem';
    cel = gra.faza === 'upadek' ? 'Upadłeś. Za chwilę wstaniesz przy ognisku, a to starcie zacznie się od nowa.' : walka ? `Walcz: ${gra.wrogowie.filter(w => w.stan !== 'martwy').length} wrogów` : K.schody ? 'Zejdź schodami niżej.' : 'Przejdź kryptę aż do schodów w dół.';
    for (const m of MIEJSCA) if (!gra.odkryte.includes(m.id) && m.id !== 'k1') dodaj(`Obejrzyj ${m.nazwa}`, m.notatka ? `Przy rozbitym sarkofagu w prawej odnodze. ${E}.` : `Na miejscu ${E}.`, m, { opcja: true });
    if (!K.skrzynia) dodaj('Otwórz skrzynię w kaplicy', `Lewa odnoga sali sarkofagów. ${E}.`, SKRZYNIA_KAPLICY);
    if (!K.zagadka) dodaj('Ustaw urny na znakach', 'W grobowcu trzy urny i trzy znaki w posadzce. Urnę pchasz, idąc w nią. Który symbol na który znak? Ktoś to zapisał.', SALA.grobowiec ? { x: (SALA.grobowiec.x0 + SALA.grobowiec.x1) / 2, y: (SALA.grobowiec.y0 + SALA.grobowiec.y1) / 2 } : ZNAKI[0]);
    else if (!K.kondukt) dodaj('Przejdź za kratę', 'Krata w kącie grobowca jest podniesiona.', KRATA);
    if (K.schody) dodaj('Zejdź schodami', `Na dole sali konduktu. ${E}.`, KR_SCHODY_DOL);
    void KRYPTA_STAN;
  } else if (gra.faza === 'wstep') {
    const totem = MIEJSCA.find(m => m.id === 'totem');
    const reszta = MIEJSCA.filter(m => m !== totem && !m.opcja);              // v222: zakątki Kurhanu dziennik przemilcza
    const ile = gra.odkryte.filter(id => reszta.some(m => m.id === id) || id === 'totem').length + (DZ.pierwszaKartka ? Math.min(1, gra.kartki) : 0), wszystkie = reszta.length + (totem ? 1 : 0) + (DZ.pierwszaKartka ? 1 : 0);
    licznik = { ile, z: wszystkie }; tytul = `Zmierzch · obejrzane ${ile} z ${wszystkie}`; cel = 'Rozejrzyj się, zanim zapadnie noc';
    if (!totem && wszystkie > 1 && ile === wszystkie - 1) cel = 'Zostało jedno miejsce. Gdy je obejrzysz, zapadnie noc';   // v602: Kurhan nie ma totemu, a opał i świeca tylko o zmierzchu
    if (gra.wracaT > 0) cel = 'Obejrzane. Wróć do ognia, zanim zapadnie noc';   // v749: noc czeka na powrót do obozu, najwyżej minutę
    const starzec = gra.handlarz && gra.handlarz.widac > 0.5;   // v600: przed nocą, taniej niż między falami
    if (starzec && totem && ile === wszystkie - 1 && !gra.odkryte.includes('totem')) cel = 'Starzec stoi przy drodze. Dotknięcie totemu budzi noc';
    if (gra.odkryte.includes('totem')) cel = 'Totem zbudził noc. Zaraz przyjdą';   // v693 (Grok): po dotknięciu totemu wracało „Rozejrzyj się, zanim zapadnie noc”
    if (starzec) dodaj('Pohandluj ze starcem', `Przed nocą sprzedaje taniej, między falami weźmie o jedną trzecią więcej. Masz ${gra.grosze || 0} monet.`, MIEJSCE_HANDLARZA, { dodatkowe: true });
    { const p = przygotowania(gra), zostalo = PRZED_ZMROKIEM.ile - p.length; noc = { ile: p.length, z: PRZED_ZMROKIEM.ile };   // v602 (SKLEP_EKONOMIA §2B)
      if (zostalo > 0) {
        if (!p.includes('opal')) dodaj('Przygotuj opał na noc', b.drewno ? `Niesiesz opał. Przy ognisku ${E}.` : `Ognisko${LATARNIE.length ? ' i zapalone pochodnie nie zgasną' : ' nie zgaśnie'} do świtu. Drewno weź ze stosu (${E}) i zanieś do ognia.`, b.drewno ? OGNISKO : STOS_DREWNA, { dodatkowe: true });
        if (!p.includes('swieca') && MIEJSCA_SWIEC.length) { const naj = MIEJSCA_SWIEC.reduce((a, c) => Math.hypot(c.x - b.x, c.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? c : a); dodaj('Zapal świecę', `Do świtu Skaza rośnie o ${Math.round((1 - PRZED_ZMROKIEM.swieca) * 100)}% wolniej. ${ROZDZIAL.id === 'kurhan' ? 'Przy kapliczce albo na cmentarzu' : 'Przy kapliczce'} ${E}.`, naj, { dodatkowe: true }); }
        if (ROZDZIAL.handel && ROZDZIAL.handel.sidla && !p.includes('sidla')) dodaj('Rozstaw sidła', gra.plecak.sidla ? `Stań na drodze, którą przyjdą, i rozstaw je z paska albo z plecaka. Najwyżej dwa.` : `Sprzedaje je starzec. Pierwszy potwór, który wejdzie, stoi 2 sekundy i krwawi.`, null, { dodatkowe: true });
        if (mozeZastaw(gra)) dodaj('Zostaw zastaw u starca', `${HANDLARZ.zastaw.kwota} monet. Dożyjesz świtu bez upadku: odda je i dorzuci jedną rzecz z wozu. Upadniesz: przepada.`, MIEJSCE_HANDLARZA, { dodatkowe: true });   // v609
        if (!p.includes('olej') || !p.includes('wywar')) dodaj('Olej albo wywar', `Olej na ostrze sprzedaje starzec, wywar za Skazę wypijesz przy Stole. Możesz to zrobić także w ciszy między falami.`, null, { dodatkowe: true });
      } }
    for (const m of reszta) {
      if (gra.odkryte.includes(m.id)) continue;
      const zagadka = m.wsk || WSTEP.wskazowki[m.id] || '';
      dodaj(`Obejrzyj ${m.nazwa}`, zagadka || wIzbie(m.id, dotyk), m, { izba: DZ.izba.miejsca.includes(m.id) });
    }
    if (gra.kartki < 1 && DZ.pierwszaKartka) {
      const k = gra.kartka || KARTKA_START || CHATA.palenisko;
      dodaj('Znajdź pierwszą kartkę', zE(DZ.pierwszaKartka, dotyk), k, { izba: /izbie/.test(DZ.pierwszaKartka) });
    }
    if (totem && !gra.odkryte.includes('totem')) {
      const gotowy = gra.kartki >= 1 && reszta.every(m => gra.odkryte.includes(m.id));
      dodaj(`Na koniec: obejrzyj ${totem.nazwa}`, gotowy ? `${totem.wsk || WSTEP.wskazowki.totem} Na miejscu ${E}. Dotknięcie budzi noc, więc przygotuj się do walki.` : 'Czeka, aż obejrzysz resztę i przeczytasz pierwszą kartkę. Jego dotknięcie budzi noc.', totem, { czeka: !gotowy });
    }
    if (!zadania.length) cel = DZ.obejrzane;
  } else if (gra.faza === 'przerwa' || gra.faza === 'walka' || gra.faza === 'upadek') {
    const e = Math.min(gra.etap, ETAPY.length - 1), boss = gra.wrogowie.find(w => w.typ.boss && w.stan !== 'martwy');   // v208 (Ati, bagno 5 9:49): martwy boss nie miga już „7% życia”
    tytul = `${NOC_KURHANU ? 'Fala' : 'Noc'} ${e + 1} z ${ETAPY.length}${nazwaFali(gra, e)}`;
    if (gra.faza === 'upadek') cel = powrotDoBossa(gra) ? `Upadłeś. Za chwilę wstaniesz przy ogniu i staniesz do tej walki jeszcze raz.${ostatniaPowtorka() ? ' To jedyna powtórka tej nocy.' : ''}` : 'Upadłeś. Za chwilę wstaniesz przy ogniu i noc zacznie się od nowa.';   // v599: od E0.8b wraca cała noc, nie fala
    else if (gra.faza === 'walka' && DZ.wiedzmaKleczy && gra.kleczy && !gra.porozmawiano) { cel = 'Wiedźma klęczy w błocie. Porozmawiaj z nią.'; dodaj('Porozmawiaj z wiedźmą', `Podejdź do niej i ${E}.`, gra.kleczy); }
    else if (gra.faza === 'walka') {
      const zostalo = gra.wrogowie.filter(w => w.stan !== 'martwy').length + gra.kolejka.length;
      cel = boss ? `Pokonaj: ${boss.typ.czary ? 'wiedźma z bagna' : 'rycerz'} (${Math.max(0, Math.round(boss.zycie / boss.zycieMax * 100))}% życia)` : `Przetrwaj falę: zostało ${zostalo} ${zostalo === 1 ? 'potwór' : zostalo % 10 >= 2 && zostalo % 10 <= 4 && (zostalo % 100 < 10 || zostalo % 100 >= 20) ? 'potwory' : 'potworów'}`;
    } else if (gra.kamien && gra.kamien.krok !== 'czeka' && KA) { tytul = 'Kamień'; cel = KA.zadanie[0] + '.'; dodaj(KA.zadanie[0], KA.zadanie[1], KAMIEN_RYT);   // v631
    } else cel = b.wChacie ? 'Cisza. W izbie noc czeka, aż wyjdziesz.' : `Cisza przed falą: ${Math.max(0, Math.ceil(gra.fazaCzas))} s${gra.zaplacone && gra.zaplacone[gra.etap] && gra.zaplacone[gra.etap].fala ? ' · powtórka: połowa monet' : ''}`;   // v599: fala płaci raz

    const ranny = b.zycie < (b.zycieMax || BOHATER.zycie) * 0.7;
    if (ranny && b.mikstury > 0) dodaj('Wypij miksturę', `Ranny jesteś. Mikstura leczy od razu (${dotyk ? 'przycisk z fiolką' : 'Q'}). Masz ${b.mikstury}.`, null);
    if (gra.faza !== 'walka' && ranny && DZ.poslanie && !b.wChacie) dodaj('Odpocznij na posłaniu', 'W ciszy między falami sen w izbie leczy rany, a noc czeka, aż wyjdziesz. ' + wIzbie('poslanie', dotyk), CHATA.poslanie);
    if (gra.ogien < OGIEN.przygasa + 0.15) dodaj('Dorzuć do ognia', b.drewno ? `Niesiesz polano. Przy ognisku ${E}.` : `Ogień przygasa, a w ciemności gorzej widać potwory. Weź polano ze stosu drewna (${E}), potem dorzuć przy ognisku.`, b.drewno ? OGNISKO : STOS_DREWNA);
    if (gra.kartka) dodaj('Podnieś kartkę', KARTKA_LEZY, gra.kartka);
    if (gra.nowe && gra.nowe.length) dodaj('Przeczytaj nową kartkę', `Czeka w plecaku (${dotyk ? 'przycisk plecaka u góry' : 'I'}).`, null);
    if (gra.faza === 'przerwa' && gra.etap >= 1 && !(gra.handlarz && (gra.handlarz.zDala || gra.handlarz.odszedl === gra.etap))) dodaj('Pohandluj ze starcem', `${DZ.starzec} tylko w ciszy między falami. Kupisz mikstury (${cenaMikstury(gra)} monet) i wywary, sprzedasz łup. Masz ${gra.grosze || 0} monet.`, MIEJSCE_HANDLARZA, { dodatkowe: true });
    if (gra.faza === 'przerwa' && gra.etap === ETAPY.length - 1 && gra.wedr && !gra.wedr.nieMa && !gra.wedr.zw && rozmowaCzeka(gra)) dodaj('Porozmawiaj z Wędrowcem', `Wrócił do ognia. Podejdź do niego i ${E}.`, gra.wedr, { dodatkowe: true });   // v628
    if (DZ.kociolIPochodnie) {
      const ziele = gra.plecak.ziele || 0, lezy = gra.lup.filter(l => l.typ === 'ziele');
      if (ziele >= ZIOLA.naMiksture && gra.faza !== 'walka') dodaj('Uwarz miksturę w kotle', `Masz ${ziele} wiązek ziela, kocioł z trzech robi miksturę. Kocioł stoi na pomoście przed chatą, ${E}.`, CHATA_WIEDZMY.kociol, { dodatkowe: true });
      else if (lezy.length && gra.faza !== 'walka') {
        const naj = lezy.reduce((a, c) => Math.hypot(c.x - b.x, c.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? c : a);
        dodaj(`Zbierz ziele (${ziele} z ${ZIOLA.naMiksture})`, 'Rośnie na wyspach dookoła, po kładkach. Wystarczy przejść obok. Trzy wiązki w kotle to mikstura.', naj, { dodatkowe: true });
      }
      const zgasle = LATARNIE.map((l, i) => ({ ...l, o: gra.latarnie[i].ogien })).filter(l => l.o < 0.6);
      if (zgasle.length && gra.etap < ETAPY.length - 1) {
        const naj = zgasle.reduce((a, c) => Math.hypot(c.x - b.x, c.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? c : a);
        dodaj(`Zapal pochodnie (zgasłe: ${zgasle.length} z ${LATARNIE.length})`, `Topielce nie wychodzą z wody tam, gdzie płonie ogień. Przy pochodni na palu ${E}.`, naj, { dodatkowe: true });
      }
    }
  } else if (gra.faza === 'swit' || gra.faza === 'koniec') {
    tytul = 'Świt';
    if (DZ.wiedzmaKleczy && gra.kleczy && !gra.porozmawiano) { cel = 'Wiedźma klęczy w błocie. Porozmawiaj z nią.'; dodaj('Porozmawiaj z wiedźmą', `Podejdź do niej i ${E}.`, gra.kleczy); }
    else cel = 'Przetrwałeś noc.';
  } else if (gra.faza === 'wedrowka' || gra.faza === 'odchodzi') {
    if (stanZastawu(gra) === 'wygrany' && gra.faza === 'wedrowka') dodaj('Odbierz zastaw u starca', `Oddaje ${HANDLARZ.zastaw.kwota} monet i jedną rzecz z wozu do wyboru.`, MIEJSCE_HANDLARZA, { dodatkowe: true });   // v609
    if (gra.wedr && !gra.wedr.nieMa && !gra.wedr.zw && rozmowaCzeka(gra)) dodaj('Porozmawiaj z Wędrowcem', `${gra.wedr.marsz ? 'Idzie z Tobą.' : 'Siedzi przy ogniu.'} Podejdź do niego i ${E}.`, gra.wedr, { dodatkowe: true });   // v628
    const R = DZ.rano, KP = DZ.kopiec;   // E0.3bf: droga dalej po świcie z pliku rozdziału
    if (KP && gra.kopiec) { tytul = KP.tytul; cel = KP.cel; dodaj(KP.zadanie, KP.opis, WEJSCIE_KOPCA); }
    else if (KP && gra.kamien && KA) { tytul = KP.tytul; cel = KA.zadaniePlyta[0] + '.'; dodaj(KA.zadaniePlyta[0], KA.zadaniePlyta[1], KAMIEN_RYT); }   // v631
    else if (R.obozy) { const c = OBOZY[NOC_KURHANU], gdzie = R.obozy[NOC_KURHANU];
      tytul = R.tytul; cel = 'Idź ' + gdzie + '. Tam rozbijesz obóz na noc.'; dodaj('Idź do następnego obozu', 'Rozbij obóz ' + gdzie + '.', c); }
    else { tytul = R.tytul; cel = R.cel;
      const kon = R.dokad === 'koniecGrobli' ? KONIEC_GROBLI : DROGA_POLNOC.length ? DROGA_POLNOC[DROGA_POLNOC.length - 2] : null;
      dodaj(R.zadanie, R.opis, kon); }
  }
  if (gra.kartka && ROZDZIAL.kartkiPoNocy && ['wstep', 'swit', 'wedrowka'].includes(gra.faza)) dodaj('Podnieś kartkę', KARTKA_LEZY, gra.kartka);   // v622
  // najbliższe najpierw (to, co czeka na resztę, zawsze na końcu)
  const odl = z => (z.czeka ? 1e9 : 0) + (z.gdzie ? Math.hypot(z.gdzie.x - b.x, z.gdzie.y - b.y) : -1);
  if (gra.faza === 'wstep') zadania.sort((a, c) => odl(a) - odl(c));
  for (const z of zadania) z.tekst = duza(z.tekst);
  return { rozdzial, tytul, cel, zadania, zrobione, licznik, noc };
}
