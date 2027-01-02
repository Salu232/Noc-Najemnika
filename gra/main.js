// Wejście do gry: ładuje PixiJS i obraz chaty, składa logikę, rysowanie, sterowanie i pasek.
import { glosyPotworow } from './glosy.js';
import { rysujMape, nazwaMiejsca } from './mapa.js';
import { bezKamienia, daneDecyzji, bestiaPoznana, leczyMikstura, opcjaDostepna, spelnia, ranaUm, ileNaPasku, stanZastawu, mozeZastaw, dajZastaw, rzeczyZaZastaw, maPodszewke, mozeKupicPodszewke, kupPodszewke, zamowienie, zaIle, cenaSkupuSprzetu, sprzetNaSprzedaz, sprzedajSprzet, odbierzZastaw, maPekniety, mozeKupicPekniety, kupPekniety, cenaSkupu, okuwka, jestOkuwka, mozeOkuwka, wtopSrebro, stylMiecza, trofeumNaStyl, mozeStyl, wybierzStyl, maLatarnie, mozeKupicLatarnie, kupLatarnie, sidlaStoja, mozeKupicSidla, kupSidla, czemuNieSidla, rozstawSidla, maDzwonek, mozeKupicDzwonek, kupDzwonek, przygotowania, zdazyPrzygotowac, cenaStarca, mozeKupicMasc, kupMasc, uzyjMasci, czemuNieMasc, cenaMikstury, kosztRytualu, pasujeDoPola, POLA_UM, mozeRytual, rytualOczyszczenia, trofeaWPlecaku, mozeKupicPiolun, kupPiolun, uzyjPiolunu, odswiezWymagane, nowaGra, aktualizuj, ustawBron, wybierzUlepszenie, zamknijKartke, zapiszPlecak, kosztStolu, mozeZrobic, zrobNaStole, sprzedaj, kupMiksture, mozeKupic, odejdzOdHandlarza, kupTowar, mozeKupicTowar, maxMikstur, stanDoPrzeniesienia, przeniesStan, oslonaPancerza, ruszajDalej, dalejRozmowa, liniaRozmowy, pytaniaRozmowy, zadajPytanie, zrodloRozmowy, wybierzDecyzje, koniecSnu, kosztSprzetu, mozeKupicSprzet, kupSprzet, mozeKupicOdtrutke, kupOdtrutke, mozeKupicTalizman, kupTalizman, wczytajTalizmany, zalozTalizman, mozeKupicRzut, kupRzut, progPaska, zmienAtrybut, cecha, zalozSprzet, zdejmijSprzet, statystykiRazem, powiedz, spelniaWymog, wymogTekst, cenaSprzetu, MAPA_TERAZ, kartkiZebrane, mozeKupicSprzetStarca, kupSprzetStarca, lupNaSprzedaz, sprzedajWszystko, olejNaOstrzu, wywarSkazy, mozeWypicWywar, wypijWywar, mozePrzekuc, przekuj, znaUm, mozeNauczyc, naucz, wlozPod } from './walka.js';
import { nazwaRzadkosci, BESTIARIUSZ, BESTIA_CIOS, SLADY, WIR, OKUWKA, STYL_MIECZA, PRZED_ZMROKIEM, SKAZA_PROGI, WYWARY_SKAZY, PIOLUN, BRONIE, DOMYSLNA_BRON, BOHATER, MOCNY, ULEPSZENIA, KARTKI, PRZEMIANA, WSTEP, PRZEDMIOTY, STOL, HANDLARZ, LUP, ROZMOWA_WIEDZMY, DARY, SPRZET, PAKTY, PAKT, TALIZMANY, MIEJSCA_TALIZMANOW, ATRYBUTY, efektPunktow, EKWIPUNEK, RZADKOSC, SLOTY, LUP_SPRZETU, UMIEJETNOSCI, ROZDZIALY, MIEJSCA_KSIEGI, NA_PASEK, KARTKI_ROZDZIALOW } from './dane.js';
import { przygotujRysowanie } from './rysowanie.js';
import { przygotujWejscie } from './wejscie.js';
import { przygotujHud } from './hud.js';
import { dziennik } from './dziennik.js';
import { AKCJE, to, etykieta, przyZmianie, przypisz, przywrocDomyslne, klawiszeAkcji, nazwaKlawisza, nazwaAkcji, kodZ, STALE } from './klawisze.js';
import { opcje, zapiszOpcje, glosnoscZ } from './opcje.js';
import { ustawGlosnosci, obudzDzwiek, wyciszWszystko, zagraj, przelaczDzwiek, muzyka, otoczenie, glos, uciszGlos, aktualnyGlos, maGlos, uciszSen, stanMuzyki } from './dzwiek.js';
import { GLOSY_MYSLI, SLOWA_GLOSU, DLUGOSC_GLOSU } from './glosy-slowa.js';
import { ROZDZIAL, MAPA, OGNISKO, KRYPTA_STAN, NOC_KURHANU, ustawNocKurhanu, SZER, WYS, DROGA, ROMB, OBOZY, JEZIORA, TAFLA, WYSPY, KLADKI, KOPIEC, MIEJSCA, CHATA, CHATA_WIEDZMY, STRUMYK, ODNOGI, KAMIEN_RYT, MIEJSCE_HANDLARZA } from './swiat.js';
import { ustawEtapyKurhanu, TRUDNOSCI, trudnosc, ustawTrudnosc } from './dane.js';
import { nazwaRozdzialu, PIERWSZY, ROZDZIALY as ROZDZIALY_GRY } from './rozdzialy/index.js';   // E0.3: nazwy rozdziałów do slotów i „Kontynuuj” z opisu rozdziału
import { PASKI_VFX } from './pakiety-vfx.js';
import { pojedynkuje } from './pojedynek.js';   // v594
import { KINO, kurtyna, odslonMape, zyweMenu, filmZMenu } from './kino.js';   // v598: kinowy start
import { probaKlatki, probaStart, zaznacz as zaznaczMiejsce, pobierzRaport, PROBA } from './proba.js';   // v649: dziennik próby, tylko odczyt
import { zrobLicznik } from './licznik.js';   // v864: licznik płynności pod F3
import { pomiarKlatki } from './pomiar.js';   // E0.1 (12 XII): tryb pomiarowy, działa tylko z ?pomiar, niczego nie zmienia
import { sprawdzZdarzenia } from './zdarzenia.js';   // E0.4a (16 XII): kontrakt zdarzeń; tylko z ?test ostrzega w konsoli o zdarzeniu spoza spisu
import { TROPY, tropGotowy } from './tropy.js';   // v635: strona śladów w Księdze
import { zapiszSlot, wczytajSlot, najnowszySlot, listaSlotow, migrujStareZapisy, aktywnySlot, ustawAktywnySlot } from './zapis.js';   // E0.2 (12 XII): jeden zapis kampanii z wersją, sloty i backup

// Wersja „legacy” umie rysować także bez karty graficznej (decyzja 002: PixiJS).
const PIXI_ADRESY = [
  new URL('./lib/pixi-legacy.min.js', import.meta.url).href,   // v640: z folderu gry, żeby działała bez internetu; adresy z sieci tylko na zapas
  'https://cdn.jsdelivr.net/npm/pixi.js-legacy@7.4.2/dist/pixi-legacy.min.js',
  'https://unpkg.com/pixi.js-legacy@7.4.2/dist/pixi-legacy.min.js',
];

const $ = id => document.getElementById(id);

function zaladujSkrypt(src) {
  return new Promise((ok, zle) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => zle(new Error(src)); document.head.appendChild(s); });
}
async function zaladujPixi() {
  for (const a of PIXI_ADRESY) { try { await zaladujSkrypt(a); if (window.PIXI) return; } catch (e) { /* następny adres */ } }
  throw new Error('nie udało się pobrać biblioteki PixiJS');
}
function zaladujObraz(url, co) {
  return new Promise((ok, zle) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => zle(new Error('brak obrazu: ' + co)); i.src = url; });
}

function pokaz(id, widac) { const e = $(id); if (e) e.hidden = !widac; }   // v898: po przejściu na nową mapę stara strona bywa już pusta

async function start() {
  const cv = $('gra');
  const obrazyKurhanu = {}, obrazyVfx = {};
  const jestTu = n => !(ROZDZIAL.grafika.bezWrogow || []).includes(n);   // v780: potwory, które na tej mapie nigdy nie wychodzą, nie zajmują pamięci
  let obrazPortaluZiemi = null, obrazPortaluSzczeliny = null, obrazTopielca = null, obraz, obrazBohatera, obrazBohateraWielki, obrazGhula, obrazKolosa, obrazWiedzmy, obrazRycerza, obrazBestii, obrazBezDachu, obrazDrzwi, obrazRekwizytow, obrazZiemi, obrazDrogi, obrazKaflaDrogi, obrazKartki, obrazHandlarza, obrazWody = null, obrazKladki = null, obrazCzarownicy = null, obrazPelzacza = null, obrazUtopca = null;
  try {
    [, obraz, obrazBohatera, obrazBohateraWielki, obrazGhula, obrazKolosa, obrazWiedzmy, obrazRycerza, obrazBestii, obrazBezDachu, obrazDrzwi, obrazRekwizytow, obrazZiemi, obrazDrogi, obrazKaflaDrogi, obrazKartki, obrazHandlarza] = await Promise.all([
      zaladujPixi(), zaladujObraz(new URL('../grafika/chata.webp', import.meta.url).href, 'chata'),
      zaladujObraz(new URL('../grafika/bohater.webp', import.meta.url).href, 'bohater').catch(() => null),   // bez niego gra rysuje bohatera kodem
      zaladujObraz(new URL('../grafika/bohater-wielki.webp', import.meta.url).href, 'bohater z dwuręcznym').catch(() => null),   // cięcie, garda, bieg i blok z mieczem dwuręcznym
      jestTu('ghul') ? zaladujObraz(new URL('../grafika/ghul.webp', import.meta.url).href, 'ghul').catch(() => null) : null,         // potwory z filmów Przemka; bez nich rysowane kodem
      jestTu('kolos') ? zaladujObraz(new URL('../grafika/kolos.webp', import.meta.url).href, 'kolos').catch(() => null) : null,
      jestTu('wiedzma') ? zaladujObraz(new URL('../grafika/wiedzma.webp', import.meta.url).href, 'wiedzma').catch(() => null) : null,
      jestTu('rycerz') ? zaladujObraz(new URL('../grafika/rycerz.webp', import.meta.url).href, 'rycerz').catch(() => null) : null,   // boss ostatniej nocy
      jestTu('bestia') ? zaladujObraz(new URL('../grafika/bestia.webp', import.meta.url).href, 'bestia').catch(() => null) : null,   // czworonożny skoczek (26 XI)
      zaladujObraz(new URL('../grafika/chata-bez-dachu.webp', import.meta.url).href, 'chata bez dachu').catch(() => null),   // izba jak w Tibii (docs/chata.md)
      zaladujObraz(new URL('../grafika/chata-drzwi-zamkniete.webp', import.meta.url).href, 'drzwi').catch(() => null),   // zamknięte drzwi widziane z izby
      zaladujObraz(new URL('../grafika/rekwizyty.webp', import.meta.url).href, 'rekwizyty').catch(() => null),   // drzewa, kępy, krew i ognisko z arkuszy Przemka; bez nich rysowane kodem
      /ziemia=stara/.test(location.search) ? null : zaladujObraz(new URL('../grafika/' + ROZDZIAL.grafika.ziemia, import.meta.url).href, 'ziemia').catch(() => null),   // ziemia z Gemini (Patryk, 25 XI); ?ziemia=stara pokazuje dawny kafel
      /droga=(farba|kafel)/.test(location.search) ? null : zaladujObraz(new URL('../grafika/droga.webp', import.meta.url).href, 'droga').catch(() => null),   // łata drogi z rysunku ziemi Przemka (v39; ?droga=laty); ?droga=farba pokazuje drogę z v38
      /droga=(farba|laty)/.test(location.search) ? null : zaladujObraz(new URL('../grafika/' + ROZDZIAL.grafika.drogaKafel, import.meta.url).href, 'droga-kafel').catch(() => null),   // kafel drogi z Gemini (Patryk, 25 XI)
      zaladujObraz(new URL('../grafika/kartka-lezy.webp', import.meta.url).href, 'kartka').catch(() => null),   // kartka z dziennika rycerza na ziemi (Gemini, 25 XI)
      zaladujObraz(new URL('../grafika/handlarz.webp', import.meta.url).href, 'handlarz').catch(() => null),   // handlarz przy drodze (filmy Patryka, 27 XI)
    ]);
    const OW = ROZDZIAL.grafika.obrazyWiedzmy;   // E0.3ba: chata i wnętrze wiedźmy, woda, kładka i potwory Bagna (pliki w rozdzialy/bagno.js)
    if (OW) [obrazWody, obrazTopielca, obrazKladki, obrazCzarownicy, obrazPelzacza, obrazUtopca] = await Promise.all([OW.woda, OW.topielec, OW.kladka, OW.czarownica, OW.pelzacz, OW.utopiec].map(n =>   // bagno z Gemini (Patryk, 27 XI 16:55)
      zaladujObraz(new URL(`../grafika/${n}.webp`, import.meta.url).href, n).catch(() => null)));
    // v222: Kurhan (grafiki Ati, 2 XII): kopiec z dolmenem i kamień ze znakiem
    if (ROZDZIAL.grafika.kopiec) { const K = Object.entries(ROZDZIAL.grafika.kopiec);   // E0.3ba: pliki kopca w rozdzialy/kurhan.js
      (await Promise.all(K.map(([, n]) => zaladujObraz(new URL(`../grafika/${n}.webp`, import.meta.url).href, n).catch(() => null)))).forEach((im, i) => { obrazyKurhanu[K[i][0]] = im; }); }
    // v224: drzewa, karawana, ruiny i grobowiec od Ati (2 XII 12:20)
    // v253: miasto w rombie (12 domów od Atiego, bruk-ruin-izo); stare ruiny-1–4, ruiny-dom, mur-poziomy, ulica-ruin już nie stoją na mapie
    if (ROZDZIAL.grafika.obrazyKurhanu) { const N = ROZDZIAL.grafika.obrazyKurhanu, NOWE = ROZDZIAL.grafika.nowePliki || {};   // v876: poprawiony obrazek dostaje nową nazwę pliku, więc przeglądarka nie pokazuje starego z pamięci; E0.3ba: lista rekwizytów i domów w rozdzialy/kurhan.js
      (await Promise.all(N.map(n => zaladujObraz(new URL(`../grafika/kurhan/${NOWE[n] || n}.webp`, import.meta.url).href, n).catch(() => zaladujObraz(new URL(`../grafika/kurhan/${n}.png`, import.meta.url).href, n).catch(() => null))))).forEach((im, i) => { obrazyKurhanu[N[i]] = im; }); }
    // v323 (Patryk: „postaw, będzie miało klimat”): na Polanie kapliczka i zwalony obóz rycerza z pakietu Kurhanu
    if (ROZDZIAL.grafika.obrazyRekwizytow) { const N = ROZDZIAL.grafika.obrazyRekwizytow, NOWE = ROZDZIAL.grafika.nowePliki || {};   // Rozdział 4: rekwizyty krypty od Atiego w jednym arkuszu (E0.3ay: lista w rozdzialy/krypta.js)
      (await Promise.all(N.map(n => zaladujObraz(new URL(`../grafika/${NOWE[n] || n}.webp`, import.meta.url).href, n).catch(() => null)))).forEach((im, i) => { obrazyKurhanu[N[i].split('/')[1]] = im; }); }
    if (ROZDZIAL.rysunek.kapliczka) for (const n of ['kapliczka', 'pobojowisko', 'kapliczka-kolnierz', 'kapliczka-mech'])   // E0.3ay: tam, gdzie rozdział ma kapliczkę (Polana). Polana P2: kępki wtapiające
      obrazyKurhanu[n] = await zaladujObraz(new URL(`../grafika/kurhan/${n}.webp`, import.meta.url).href, n).catch(() => null);
    if (ROZDZIAL.grafika.trawaWysoka)   // Polana P3: wysokie kępy trawy od Sala w jednym arkuszu (rysowanie.js robi z nich trawa_w0…w7)
      obrazyKurhanu.trawaWysoka = await zaladujObraz(new URL(`../grafika/${ROZDZIAL.grafika.trawaWysoka}.webp`, import.meta.url).href, 'trawa-wysoka').catch(() => null);
    // v180: portale z rysunków Antigravity (Patryk, 30 XI): pęknięta ziemia z korzeniami i poszarpana szczelina
    // v289: efekty z gifów Gemini (Ati, 4 XII 20:03): arkusze 8×1 i pojedyncze obrazy
    { /* v312: paski efektów w kilku arkuszach (narzedzia/pakuj-vfx.py), bo opublikowana gra mieści najwyżej 512 plików */
      // v780: każdy pasek w swoim pliku (narzedzia/vfx-osobno.py); karta graficzna dostaje tylko te, które widać
      const pliki = [...new Set(Object.values(PASKI_VFX).map(q => q[0]))], ark = {};
      await Promise.all(pliki.map(async p => { ark[p] = await zaladujObraz(new URL(`../grafika/vfx/${p}.webp`, import.meta.url).href, p).catch(() => null); }));
      for (const [n, [p, x, y, w, h, k]] of Object.entries(PASKI_VFX)) if (ark[p]) obrazyVfx[n] = { arkusz: ark[p], x, y, w, h, k };
      { const im = await zaladujObraz(new URL('../grafika/vfx/upior-dym.webp', import.meta.url).href, 'upior-dym').catch(() => null); if (im) obrazyVfx['upior-idle-anim'] = { arkusz: im, x: 0, y: 0, w: 2048, h: 256, k: 8 }; }   // v561: miękki dym zamiast białych plam (narzedzia/upior-dym.py)
      obrazyVfx.paralaksa = !ROZDZIAL.grafika.paralaksa ? null : await zaladujObraz(new URL(`../grafika/vfx/paralaksa-${ROZDZIAL.grafika.paralaksa}.webp`, import.meta.url).href, 'paralaksa').catch(() => null); }   // v290 (plan 7.1)
    if (ROZDZIAL.handel?.sidla) await Promise.all(['sidla-otwarte', 'sidla-zamkniete'].map(async n => { const im = await zaladujObraz(new URL(`../grafika/przedmioty/${n}.webp`, import.meta.url).href, n).catch(() => null); if (im) obrazyVfx[n] = im; }));   // v604
    [obrazPortaluZiemi, obrazPortaluSzczeliny] = await Promise.all([ROZDZIAL.grafika.portal, 'portal-szczelina'].map(n => zaladujObraz(new URL(`../grafika/${n}.webp`, import.meta.url).href, n).catch(() => null)));
  } catch (e) {
    document.documentElement.classList.remove('przejscie');   // v666: przy błędzie widać ekran z opisem, a nie obraz wczytywania bez końca
    $('ladowanie').textContent = 'Nie udało się wczytać gry: ' + e.message + '. Odśwież stronę.';
    return;
  }

  let rys;
  // bohater: obraz z Gemini albo rysowany kodem; wybór zapamiętany w tej przeglądarce (do porównania)
  let wyglad = 'gemini';
  try { if (localStorage.getItem('noc-bohater') === 'rysowany') wyglad = 'rysowany'; } catch (e) { /* bez pamięci */ }
  if (/bohater=rysowany/.test(location.search)) wyglad = 'rysowany';
  const obrazyKurhanuW = {};
  if (ROZDZIAL.grafika.potwory) { const N = Object.keys(ROZDZIAL.grafika.potwory);   // potwory kopca z pasków Atiego (narzedzia/kopiec-potwory.py) i Kurhanu z filmów Patryka (v232); E0.3ay/ba: pliki w rozdzialy/krypta.js i kurhan.js
    (await Promise.all(N.map(n => zaladujObraz(new URL(`../grafika/${ROZDZIAL.grafika.potwory[n]}.webp`, import.meta.url).href, n).catch(() => null)))).forEach((im, i) => { obrazyKurhanuW[N[i]] = im; }); }
  try { rys = przygotujRysowanie(cv, obraz, { wymusProcesor: /procesor/.test(location.search), obrazBohatera, obrazBohateraWielki, bohater: wyglad, obrazyWrogow: { ghul: obrazGhula, kolos: obrazKolosa, wiedzma: obrazWiedzmy, rycerz: obrazRycerza, bestia: obrazBestii, topielec: obrazTopielca, czarownica: obrazCzarownicy, pelzacz: obrazPelzacza, utopiec: obrazUtopca, ...obrazyKurhanuW }, obrazBezDachu, obrazDrzwi, obrazRekwizytow, obrazZiemi, obrazDrogi, obrazKaflaDrogi, obrazKartki, obrazHandlarza, obrazWody, obrazKladki, obrazPortaluZiemi, obrazPortaluSzczeliny, obrazyKurhanu, obrazyVfx }); }
  catch (e) { document.documentElement.classList.remove('przejscie'); $('ladowanie').textContent = 'Ta przeglądarka nie umie narysować gry: ' + (e && e.message || e); return; }
  await rys.rozgrzej();   // v897: cieniowanie mapy liczy się na boku, zanim gra narysuje pierwszą klatkę

  const wejscie = przygotujWejscie(cv, {
    ekranNaSwiat: rys.ekranNaSwiat,
    elementy: { przyciski: $('przyciski'), tnij: $('przycisk-tnij'), blok: $('przycisk-blok'), unik: $('przycisk-unik'), klatwa: $('przycisk-klatwa'), mikstura: $('przycisk-mikstura'), odtrutka: $('przycisk-odtrutka'), bomba: $('przycisk-bomba'), noze: $('przycisk-noze'), trucizna: $('przycisk-trucizna'), um: [$('przycisk-um1'), $('przycisk-um2'), $('przycisk-um3')], wolnoZamienic: (i, j) => pasujeDoPola(gra.ksiega.miejsca[i], j) && pasujeDoPola(gra.ksiega.miejsca[j], i), zamienPola: (i, j) => { const m = gra.ksiega.miejsca; [m[i], m[j]] = [m[j], m[i]]; zagraj({ typ: 'punkt_atr' }); if (ksiegaOtwarta) pokazKsiege(); }, /* v743 */ pola: [1, 2, 3, 4, 5, 6, 7, 8].map(i => $('slot-' + i)), akcja: $('akcja'), drazekTlo: $('drazek-tlo'), drazekGalka: $('drazek-galka'), celTlo: $('cel-tlo'), celGalka: $('cel-galka') },
  });
  const hud = przygotujHud();

  // wybór miecza: waga to gust; zapamiętany w tej przeglądarce
  let bron = DOMYSLNA_BRON;
  try { const z = localStorage.getItem('noc-bron'); if (z && BRONIE[z]) bron = z; } catch (e) { /* bez pamięci */ }
  try { ustawTrudnosc(localStorage.getItem('noc-trudnosc')); } catch (e) { /* bez pamięci: Zwykła */ }   // v575: ostatni wybór; postać z zapisu niesie swoją trudność (przeniesStan)
  let gra = nowaGra(bron), pauza = true, zaczeta = false;
  function pokazBronie() {
    for (const grupa of document.querySelectorAll('.bronie')) {
      if (!grupa.children.length) for (const k in BRONIE) {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.bron = k; b.textContent = BRONIE[k].nazwa;
        b.addEventListener('click', () => { bron = k; ustawBron(gra, k); try { localStorage.setItem('noc-bron', k); } catch (e) { /* */ } pokazBronie(); });
        grupa.appendChild(b);
      }
      for (const b of grupa.children) b.setAttribute('aria-pressed', String(b.dataset.bron === bron));
    }
    for (const o of document.querySelectorAll('.opis-broni')) o.textContent = `${BRONIE[bron].nazwa}. ${BRONIE[bron].opis}`;
  }
  pokazBronie();
  // v575 (Sal, 22 XII): trudność w menu startu (nowa gra) i w pauzie (ta podróż, od potworów, które dopiero przyjdą)
  function pokazTrudnosc() {
    for (const grupa of document.querySelectorAll('.trudnosc')) {
      const p = grupa.querySelector('.wybor-trudnosci');
      if (!p.children.length) for (const k in TRUDNOSCI) {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.trudnosc = k; b.textContent = TRUDNOSCI[k].nazwa;
        b.addEventListener('click', () => { ustawTrudnosc(k); try { localStorage.setItem('noc-trudnosc', k); } catch (e) { /* */ } pokazTrudnosc(); });
        p.appendChild(b);
      }
      for (const b of p.children) b.setAttribute('aria-pressed', String(b.dataset.trudnosc === trudnosc()));
      grupa.querySelector('.opis-trudnosci').textContent = TRUDNOSCI[trudnosc()].opis;
    }
  }
  pokazTrudnosc();
  window.__gra = () => gra;                       // do testów: podgląd stanu z konsoli
  window.__kr = () => KRYPTA_STAN;               // do testów krypty: urny i zamknięte przejścia
  window.__muzyka = stanMuzyki;

  addEventListener('resize', () => rys.rozmiar());
  await rys.grzanie;   // v849: arkusze ruchów trafiają na kartę jeszcze na ekranie wczytywania, nie w pierwszych sekundach gry
  $('ladowanie').hidden = true;
  pokaz('zacznij', true);
  // v211 (Ati i Patryk): bez wyboru rozdziału w menu, cała podróż po kolei (bagno do testów: ?mapa=bagno albo pauza)
  // v208 (Ati): w menu iskry unoszą się znad ogniska z obrazu, a po lewej płynie mgła. Działa tylko, gdy menu jest widać.
  (() => {
    const ekr = document.getElementById('ekran-startu'), cv = document.getElementById('menu-iskry');
    if (!cv || MAPA === PIERWSZY || document.documentElement.classList.contains('przejscie')) return;   // v598: menu pierwszego rozdziału żyje w kino.js
    const c = cv.getContext('2d'), IW = 1376, IH = 768, OG = { x: 690, y: 615 };
    const iskry = [], mgla = Array.from({ length: 5 }, (_, i) => ({ x: Math.random(), y: 0.55 + i * 0.09, r: 0.25 + Math.random() * 0.2, v: 0.006 + Math.random() * 0.01 }));
    let ost = performance.now();
    const klatka = (t) => {
      if (ekr.hidden) return;
      const dt = Math.max(0, Math.min(0.05, (t - ost) / 1000)); ost = t;
      const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {   // v209b: także zmiana wysokości (inaczej iskry rozciągało w dół ekranu)
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const sk = Math.max(W / IW, H / IH), ox = (W - IW * sk) * 0.7, oy = (H - IH * sk) * 0.5;
      const fx = ox + OG.x * sk, fy = oy + OG.y * sk;
      for (const m of mgla) {
        m.x += m.v * dt; if (m.x > 0.75) m.x = -0.25;
        const g = c.createRadialGradient(m.x * W, m.y * H, 0, m.x * W, m.y * H, m.r * W);
        g.addColorStop(0, 'rgba(150, 160, 175, 0.10)'); g.addColorStop(1, 'rgba(150, 160, 175, 0)');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
      }
      if (iskry.length < 40 && Math.random() < dt * 14) iskry.push({ x: fx + (Math.random() - 0.5) * 60 * sk, y: fy - 30 * sk, vx: (Math.random() - 0.5) * 18, vy: -(40 + Math.random() * 60), z: 0, d: 1.6 + Math.random() * 2, r: 0.8 + Math.random() * 1.4 });
      c.globalCompositeOperation = 'lighter';
      for (let i = iskry.length - 1; i >= 0; i--) {
        const p = iskry[i]; p.z += dt; if (p.z > p.d) { iskry.splice(i, 1); continue; }
        p.vx += Math.sin(t / 400 + i) * 12 * dt; p.x += p.vx * dt * sk * 1.5; p.y += p.vy * dt * sk * 1.5;
        const a = 1 - p.z / p.d;
        c.fillStyle = `rgba(255, ${150 + 80 * a | 0}, 70, ${a * 0.9})`; c.beginPath(); c.arc(p.x, p.y, p.r * sk * 1.4, 0, 7); c.fill();
      }
      c.globalCompositeOperation = 'source-over';
      requestAnimationFrame(klatka);
    };
    requestAnimationFrame(klatka);
  })();
  // v207/v210 (Patryk): głos w menu „Zacznij przygodę, mroczny najemniku” (dzwiek/glos/menu.mp3, gdy będzie nagrany).
  // Przed menu czarna brama: kliknięcie albo klawisz otwiera menu i puszcza głos (przeglądarka pozwala na dźwięk dopiero po kliknięciu).
  {
    const brama = document.getElementById('brama');
    if (document.documentElement.classList.contains('przejscie') || document.getElementById('ekran-startu').hidden || navigator.webdriver) brama.remove();   // boty testowe bez bramy
    else {
      const g = new Audio('dzwiek/glos/menu.mp3'); g.volume = 0.9 * glosnoscZ('glosy'); g.preload = 'auto';
      const wejdz = (e) => {
        if (e) { e.preventDefault(); e.stopImmediatePropagation(); }
        removeEventListener('keydown', wejdz, true); brama.removeEventListener('pointerdown', wejdz);
        brama.classList.add('znika'); setTimeout(() => brama.remove(), 1300);
        obudzDzwiek();
        setTimeout(() => { if (!document.getElementById('ekran-startu').hidden) g.play().catch(() => {}); }, 500);
      };
      brama.addEventListener('pointerdown', wejdz); addEventListener('keydown', wejdz, true);
      // v213b (Patryk: „w tabliczce z klawiszami nie powinno być głosu”): głos gra tylko, dopóki widać menu; znika menu, cichnie głos
      const ucisz = () => { const es = document.getElementById('ekran-startu'); if (es.hidden || es.classList.contains('rusza')) { try { g.pause(); g.currentTime = 0; } catch (e) { /* */ } } };
      g.addEventListener('playing', ucisz);   // głos mógł ruszyć z opóźnieniem (wczytywanie), już po wyjściu z menu
      new MutationObserver(ucisz).observe(document.getElementById('ekran-startu'), { attributes: true, attributeFilter: ['hidden', 'class'] });
    }
  }


  function wznow() {
    obudzDzwiek();
    pokaz('ekran-startu', false); pokaz('ekran-pauzy', false); pokaz('ekran-plecaka', false); plecakOtwarty = false;
    if (!zaczeta) probaStart(gra, wejscie.dotyk);
    pauza = false; zaczeta = true;
  }
  // v537: film na cały ekran (grafika/filmy/<plik>.mp4). Klik, spacja, Enter, E albo Esc pomija; koniec albo błąd filmu idzie dalej.
  // wycisz: bez dźwięku filmu. v598: film po „Zacznij przygodę” ma własną drogę (kino.js), tu zostaje świt po rycerzu.
  function grajFilm(plik, potem, { wycisz = false } = {}) {
    const fs = $('film-pelny'), fw = $('film-pelny-wideo');
    if (!fs || !fw) { potem(); return; }
    let po = false;
    const dalej = () => { if (po) return; po = true; removeEventListener('keydown', klaw, true); fw.pause();
      fs.classList.add('gasnie'); setTimeout(() => { pokaz('film-pelny', false); fs.classList.remove('gasnie'); fw.removeAttribute('src'); fw.load(); potem(); }, 900); };
    const klaw = e => { if ([' ', 'enter', 'e', 'escape'].includes(e.key.toLowerCase())) { e.preventDefault(); e.stopImmediatePropagation(); dalej(); } };
    fw.muted = wycisz; fw.volume = Math.min(1, glosnoscZ('reszta')); fw.onended = dalej; fw.onerror = dalej; fs.onclick = dalej; addEventListener('keydown', klaw, true);
    fw.src = 'grafika/filmy/' + plik + '.mp4'; fw.currentTime = 0; pokaz('film-pelny', true);
    const p = fw.play(); if (p && p.catch) p.catch(() => { fw.muted = true; fw.play().catch(dalej); });
  }
  $('zacznij').addEventListener('click', () => {
    try { if (matchMedia('(pointer: coarse)').matches && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); } catch (e) { /* bez pełnego ekranu */ }
    obudzDzwiek();
    // v598 (Sal, 22 XII): w menu najemnik siedzi przy żywym ogniu, po „Zacznij przygodę” przyciski gasną, on wstaje i mówi „Czas w drogę.”
    // (dzwiek/glos/czas-w-droge.mp3; v646: „Ogień dogasa” pada, gdy sięga po miecz, „Czas w drogę”, gdy już stoi i patrzy na polanę), czarna kurtyna, prolog i odsłona Polany. Karta klawiszy już nie staje na drodze: jest pod „Sterowanie” w menu i w pauzie.
    if ($('ekran-startu').classList.contains('rusza')) return;
    if (!KINO) { pokaz('ekran-startu', false); prolog(wznow); return; }
    if (zywe) filmZMenu($('ekran-startu'), $('menu-film'), zywe, { glos: 'czas-w-droge', zaGlos: 0.8, potem: () => { prolog(wznow); kurtyna(false, 500); } });
    else kurtyna(true, 800, () => { pokaz('ekran-startu', false); prolog(wznow); kurtyna(false, 500); });
  });
  // v598: menu pierwszego rozdziału: klatka 0 filmu wstępu (ten sam film rusza po kliknięciu, więc nie ma skoku), na niej ogień, blask, iskry i mgła (nie po przejściu z innego rozdziału)
  let zywe = null;
  { const mf = $('menu-film'), es = $('ekran-startu');
    if (mf && es && MAPA === PIERWSZY && !es.hidden) {
      es.classList.add('z-filmem'); zywe = zyweMenu(es, $('menu-iskry'));
      mf.onerror = () => { mf.hidden = true; }; mf.src = 'grafika/filmy/polana-wstep.mp4'; mf.hidden = false;
    } }
  // v211: ta sama karta otwiera się z menu i z pauzy; wtedy przycisk wraca tam, skąd przyszedłeś
  let kartaZ = null;
  const otworzKarte = (skad) => { kartaZ = skad; $('ruszam').innerHTML = 'Wróć <span class="podp">(Esc)</span>'; pokaz('ekran-klawiszy', true); $('ruszam').focus(); };
  const ruszaj = () => {
    if ($('ekran-klawiszy').hidden) return;
    pokaz('ekran-klawiszy', false);
    if (kartaZ) { pokaz(kartaZ, true); kartaZ = null; }
  };
  $('ruszam').addEventListener('click', ruszaj);
  $('sterowanie-menu').addEventListener('click', () => { pokaz('ekran-startu', false); otworzKarte('ekran-startu'); });
  $('sterowanie-pauza').addEventListener('click', () => { pokaz('ekran-pauzy', false); otworzKarte('ekran-pauzy'); });
  // v300 (Patryk 4 XII 21:25): wielkość paska umiejętności i paska życia z portretem, suwaki w pauzie, zapis w przeglądarce
  { const KL = 'noc-wielkosci-v1'; let z = {}; try { z = JSON.parse(localStorage.getItem(KL) || '{}') || {}; } catch (e) { /* */ }
    for (const id of ['skala-um', 'skala-hud']) {
      const s = $(id), o = $(id + '-w'), ustaw = v => { v = Math.min(160, Math.max(60, +v || 100)); s.value = v; o.textContent = v + '%'; document.documentElement.style.setProperty('--' + id, v / 100); };
      ustaw(z[id]);
      s.addEventListener('input', () => { ustaw(s.value); z[id] = +s.value; try { localStorage.setItem(KL, JSON.stringify(z)); } catch (e) { /* */ } });
      s.addEventListener('keydown', e => e.stopPropagation());
    }
  }
  // v640: trzy suwaki głośności i wyłącznik wstrząsów ekranu, zapis w przeglądarce
  for (const co of ['muzyka', 'glosy', 'reszta', 'otoczenie']) {
    const s = $('gl-' + co), o = $('gl-' + co + '-w'); s.value = opcje[co]; o.textContent = opcje[co] + '%';
    s.addEventListener('input', () => { opcje[co] = +s.value; o.textContent = s.value + '%'; zapiszOpcje(); ustawGlosnosci(); });
    s.addEventListener('keydown', e => e.stopPropagation());
  }
  { const b = $('przycisk-wstrzasy'), napisz = () => { b.textContent = opcje.wstrzasy ? 'Wstrząsy ekranu: włączone' : 'Wstrząsy ekranu: wyłączone'; }; napisz();
    b.addEventListener('click', () => { opcje.wstrzasy = !opcje.wstrzasy; zapiszOpcje(); napisz(); }); }
  // v296 (plan 2.5, Patryk: „mechanizm całej klawiatury”): ekran zmiany klawiszy z pauzy i z Rzemiosła miecza
  { let klZ = null, czeka = null;
    const lista = $('lista-klawiszy'), kom = $('kl-komunikat');
    const rysuj = () => {
      lista.replaceChildren(); let grupa = null;
      for (const a of AKCJE) {
        if (a.grupa !== grupa) { grupa = a.grupa; const h = document.createElement('h3'); h.textContent = grupa; lista.append(h); }
        const k = klawiszeAkcji(a.id), w = document.createElement('div'); w.className = 'wiersz' + (k.length ? '' : ' brak');
        const n = document.createElement('span'); n.textContent = a.nazwa; w.append(n);
        for (const m of [0, 1]) {
          const kod = k[m] || null, b = document.createElement('button'); b.type = 'button'; b.className = 'kpole' + (kod ? '' : ' puste');
          b.textContent = czeka && czeka.id === a.id && czeka.m === m ? 'naciśnij…' : kod ? nazwaKlawisza(kod) : (m ? 'zapasowy' : 'brak');
          if (czeka && czeka.id === a.id && czeka.m === m) b.classList.add('czeka');
          b.addEventListener('click', ev => { if (ev.target.classList.contains('usun')) return; czeka = { id: a.id, m: Math.min(m, k.length) }; kom.textContent = `${a.nazwa}: naciśnij klawisz (Esc anuluje).`; rysuj(); });
          if (m === 1 && kod) { const x = document.createElement('i'); x.className = 'usun'; x.textContent = '×'; x.title = 'usuń zapasowy'; x.addEventListener('click', ev => { ev.stopPropagation(); czeka = null; przypisz(a.id, 1, null); kom.textContent = ''; }); b.append(x); }
          w.append(b);
        }
        lista.append(w);
      }
    };
    const otworz = skad => { klZ = skad; czeka = null; kom.textContent = ''; pokaz(skad, false); rysuj(); pokaz('ekran-zmiany-klawiszy', true); };
    const zamknij = () => { czeka = null; pokaz('ekran-zmiany-klawiszy', false); if (klZ) pokaz(klZ, true); if (klZ === 'ekran-klawiszy') $('ruszam').focus(); klZ = null; };
    $('klawisze-pauza').addEventListener('click', () => otworz('ekran-pauzy'));
    $('klawisze-karta').addEventListener('click', () => otworz('ekran-klawiszy'));
    $('kl-wroc').addEventListener('click', zamknij);
    $('kl-domyslne').addEventListener('click', () => { czeka = null; przywrocDomyslne(); kom.textContent = 'Przywrócono domyślne klawisze.'; });
    addEventListener('keydown', e => {
      if ($('ekran-zmiany-klawiszy').hidden) return;
      if (!czeka) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); zamknij(); } else if (!['Enter', 'Tab', ' '].includes(e.key)) e.stopImmediatePropagation(); return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.key === 'Escape') { czeka = null; kom.textContent = ''; rysuj(); return; }
      const kod = kodZ(e), c = czeka; czeka = null;
      if (STALE.includes(kod)) { kom.textContent = 'Esc zostaje pod pauzą.'; rysuj(); return; }
      const zabrane = przypisz(c.id, c.m, kod).filter(x => x !== c.id);
      kom.textContent = `${nazwaAkcji(c.id)}: ${nazwaKlawisza(kod)}.` + (zabrane.length ? ` Zabrany z: ${zabrane.map(nazwaAkcji).join(', ')}, przypisz tam inny.` : '');
    }, true);
    addEventListener('keyup', e => { if (!$('ekran-zmiany-klawiszy').hidden && e.key !== ' ' && e.key !== 'Enter') e.stopImmediatePropagation(); }, true);
    // podpisy klawiszy w grze: Rzemiosło miecza, pauza, pasek umiejętności
    przyZmianie(() => {
      for (const el of document.querySelectorAll('[data-ak]')) el.textContent = etykieta(el.dataset.ak);
      $('naglowek-klawisz').textContent = `Dziennik · ${etykieta('dziennik')}`; $('przycisk-ksiega').textContent = `Księga (${etykieta('ksiega')})`;
      $('zamknij-plecak').textContent = `Zamknij (${etykieta('plecak')})`; $('zamknij-ksiege').textContent = `Zamknij (${etykieta('ksiega')})`; $('zamknij-dziennik').textContent = `Zamknij (${etykieta('dziennik')})`;
      ['um1', 'um2', 'um3', 'um4', 'um5', 'um6', 'um7', 'um8'].forEach((id, i) => { const k = document.querySelector(`#slot-${i + 1} .klw`); if (k) k.textContent = etykieta(id); });
      if (!$('ekran-zmiany-klawiszy').hidden) rysuj();
    });
  }
  addEventListener('keydown', e => { if (!$('ekran-klawiszy').hidden && (e.key === 'Enter' || e.key === ' ' || (e.key === 'Escape' && kartaZ))) { e.preventDefault(); e.stopImmediatePropagation(); ruszaj(); } }, true);
  // Prolog (26 XI): zdania na czarnym tle, każde po kilku sekundach albo po dotknięciu; potem bohater przychodzi na polanę.
  const PROLOG = WSTEP[ROZDZIAL.prolog.tekst];   // E0.3: tekst, głos i tło prologu z opisu rozdziału
  if (ROZDZIAL.prolog.tlo) $('prolog').classList.add(ROZDZIAL.prolog.tlo);   // v243: tło prologu Kurhanu
  // v536 (Sal, 19 XII: „prologi wpiąć animacji”): film pod tekstem prologu (grafika/filmy). Krypta nie ma filmu: zostaje obraz tła.
  const FILMY_PROLOGU = { prologBagno: 'bagno-prolog', prologKurhan: 'kurhan-prolog' };   // v537 (Sal): Polana bez filmu w prologu, jej film idzie po „Zacznij przygodę”
  function prolog(potem) {
    const el = $('prolog'), tekst = $('prolog-tekst'); tekst.textContent = ''; pokaz('prolog', true);
    const film = $('prolog-film'), nazwaFilmu = FILMY_PROLOGU[ROZDZIAL.prolog.tekst];
    if (film && nazwaFilmu) {
      el.classList.add('z-filmem'); film.classList.remove('gra');
      film.onplaying = () => film.classList.add('gra');
      film.onerror = () => el.classList.remove('z-filmem');
      film.src = 'grafika/filmy/' + nazwaFilmu + '.mp4'; film.currentTime = 0;
      const p = film.play(); if (p && p.catch) p.catch(() => {});   // wyciszony film przeglądarka puszcza bez kliknięcia
    }
    let i = 0, czekaj = null, koniec = false;
    const zdania = PROLOG.map(z => { const p = document.createElement('p'); p.textContent = z; tekst.append(p); return p; });   // v743 (Sal: „w prologach ekran się rusza”): wszystkie zdania mają miejsce od początku, więc nowe nie przesuwa poprzednich
    const zakoncz = () => { if (koniec) return; koniec = true; clearTimeout(czekaj); uciszGlos(); removeEventListener('keydown', klawisz, true);
      // v598: prolog gaśnie w czerń, mapa odsłania się przez 1,2 s i dopiero wtedy bohater mówi pierwszą myśl
      odslonMape(() => { pokaz('prolog', false); if (film) { film.pause(); film.removeAttribute('src'); film.load(); } }, potem, () => { if (gra.mysl && gra.mysl.tekst) gra.mysl.czas = Math.max(gra.mysl.czas, 6); }); };
    const nastepne = () => {
      clearTimeout(czekaj);
      if (i >= PROLOG.length) { zakoncz(); return; }
      for (let k = 0; k < i; k++) zdania[k].classList.add('minione');
      const p = zdania[i], zdanie = PROLOG[i++]; p.textContent = '';
      // słowa w osobnych spanach: z głosem podświetla się to, które właśnie pada (Patryk, 28 XI 23:52: „fajnie podkreślać słowa”)
      const nazwaGlosu = ROZDZIAL.prolog.glos + i, kiedy = SLOWA_GLOSU[nazwaGlosu], wyrazy = zdanie.split(' ');
      if (kiedy && kiedy.length === wyrazy.length) wyrazy.forEach((w, k) => { if (k) p.append(' '); const sp = document.createElement('span'); sp.className = 'slowo'; sp.textContent = w; p.append(sp); });
      else p.textContent = zdanie;
      requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('widac')));
      if (i === 1) { $('prolog-dalej').textContent = DOTYK ? 'dotknij, żeby czytać dalej' : 'naciśnij spację albo kliknij'; setTimeout(() => $('prolog-dalej').classList.add('widac'), 2500); }
      czekaj = setTimeout(nastepne, 1800 + p.textContent.length * 55);
      // z głosem (dzwiek/glos/prolog-N.mp3 albo bagno-N.mp3) następne zdanie wchodzi chwilę po tym, jak głos skończy
      const a = glos(nazwaGlosu);
      if (a && p.children.length) {
        p.classList.add('z-glosem'); const sl = [...p.children];
        const krok = () => {
          if (koniec || a.paused && a.currentTime > 0 && a.ended) { sl.forEach(x => x.classList.add('padlo')); sl.forEach(x => x.classList.remove('teraz')); return; }
          const t = a.currentTime + 0.05; let n = -1; for (let k = 0; k < kiedy.length; k++) if (kiedy[k] <= t) n = k;
          sl.forEach((x, k) => { x.classList.toggle('padlo', k < n); x.classList.toggle('teraz', k === n); });
          if (!a.ended && p.isConnected && !p.classList.contains('minione')) requestAnimationFrame(krok); else sl.forEach(x => { x.classList.add('padlo'); x.classList.remove('teraz'); });
        };
        requestAnimationFrame(krok);
      }
      if (a) { clearTimeout(czekaj); const nr = i; const dalej = () => { if (!koniec && i === nr) { clearTimeout(czekaj); czekaj = setTimeout(nastepne, 700); } }; a.addEventListener('ended', dalej); a.addEventListener('error', () => { if (!koniec && i === nr) { clearTimeout(czekaj); czekaj = setTimeout(nastepne, 1800 + p.textContent.length * 55); } });   /* v205: bez głosu czas na przeczytanie, nie 0,7 s */ czekaj = setTimeout(nastepne, 30000); }
    };
    const klawisz = e => { if ([' ', 'enter', 'e'].includes(e.key.toLowerCase())) { e.preventDefault(); e.stopImmediatePropagation(); nastepne(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); zakoncz(); } };
    el.onclick = e => { if (e.target.id === 'prolog-pomin') zakoncz(); else nastepne(); };
    addEventListener('keydown', klawisz, true);
    nastepne();
  }
  $('wroc').addEventListener('click', wznow);
  const zatrzymaj = () => { if (zaczeta && !pauza && gra.faza !== 'koniec') { pauza = true; pokaz('ekran-pauzy', true); } };
  $('przycisk-pauza').addEventListener('click', zatrzymaj);
  // v683: ustawienia pauzy na osobnej karcie; Esc wraca z nich do pauzy
  { const kp = document.querySelector('#ekran-pauzy .karta'), ust = tak => { kp.classList.toggle('ustawienia', tak); kp.scrollTop = 0; };
    $('ustawienia-pauza').addEventListener('click', () => ust(true)); $('ustawienia-wroc').addEventListener('click', () => ust(false));
    $('przycisk-pauza').addEventListener('click', () => ust(false), true);
    addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ekran-pauzy').hidden && kp.classList.contains('ustawienia')) { e.preventDefault(); e.stopImmediatePropagation(); ust(false); } }, true); }
  // v683 (tester: „brak podpowiedzi sterowania na starcie”): cztery wiersze na polanie, gasną, gdy gracz użyje klawisza; znikają z nadejściem nocy
  { const el = $('podp-startu'), umie = new Set(), WIERSZE = [['ruch', ['gora', 'lewo', 'dol', 'prawo'], 'chodzenie'], ['akcja', ['akcja'], 'obejrzyj, użyj'], ['mapa', ['mapa'], 'mapa'], ['dziennik', ['dziennik'], 'zadania']]; let koniec = 0;
    if (el && MAPA === 'polana' && !document.documentElement.classList.contains('dotyk')) {
      const rysuj = () => { el.classList.toggle('ruch', !umie.has('ruch')); el.replaceChildren(...WIERSZE.filter(([id]) => !umie.has(id)).map(([id, kl, co]) => { const p = document.createElement('p'), k = document.createElement('span'); k.className = 'kle'; for (const a of kl) { const q = document.createElement('kbd'); q.textContent = etykieta(a); k.append(q); } p.append(k, co); return p; })); };
      addEventListener('keydown', e => { if (el.hidden || pauza) return; for (const [id, kl] of WIERSZE) if (!umie.has(id) && kl.some(a => to(e, a))) { umie.add(id); rysuj(); if (umie.size === WIERSZE.length) koniec = Date.now(); } }, true);
      setInterval(() => { const widac = zaczeta && gra.faza === 'wstep' && $('prolog').hidden && !(koniec && Date.now() > koniec) && umie.size < 9; if (widac === el.hidden) { if (widac) rysuj(); el.hidden = !widac; } }, 300);
    } }
  // v179: pełny ekran przyciskiem albo klawiszem P (drugi raz wraca do okna)
  // v216: w ramce nowej mapy pełnym ekranem rządzi strona, która ją otworzyła
  const dokEkranu = () => { try { if (window.parent !== window && window.parent.__nocOdeszla) return window.parent.document; } catch (e) { /* */ } return document; };
  // v281 (plan 1.12, „Esc wychodzi z pełnego ekranu i jednocześnie pauzuje”): w pełnym ekranie Esc zostaje w grze (blokada klawisza w Chrome i Edge):
  // krótkie Esc to pauza, przytrzymane Esc wychodzi z pełnego ekranu. P przełącza pełny ekran i już nie pauzuje.
  const zablokujEsc = () => { try { const k = navigator.keyboard; if (k && k.lock) k.lock(['Escape']).catch(() => {}); } catch (e) { /* */ } };
  const pelnyEkran = () => { const d = dokEkranu(); try { if (d.fullscreenElement) d.exitFullscreen(); else d.documentElement.requestFullscreen().then(zablokujEsc).catch(() => {}); } catch (e) { /* bez pełnego ekranu */ } };
  $('przycisk-ekran').addEventListener('click', e => { pelnyEkran(); e.currentTarget.blur(); });
  addEventListener('keydown', e => { if (to(e, 'pelnyEkran') && !e.repeat && $('ekran-zmiany-klawiszy').hidden) pelnyEkran(); });
  addEventListener('keydown', e => { if (dziennikOtwarty && e.key === 'Escape') { przelaczDziennik(false); return; } if (e.key === 'Escape' && !e.repeat) { if (dziennikOtwarty) return; if (pauza && zaczeta && gra.faza !== 'koniec') wznow(); else zatrzymaj(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) zatrzymaj(); });
  // v281 (plan 1.9–1.11): przyciski prób, wybór bohatera i licznik klatek tylko pod adresem z ?test. Napisy tylko dla urządzenia, na którym grasz.
  const TEST = new URLSearchParams(location.search).has('test'), DOTYK = matchMedia && matchMedia('(pointer: coarse)').matches;
  document.documentElement.classList.toggle('tryb-testu', TEST); document.documentElement.classList.toggle('dotyk', !!DOTYK);
  const napisBohatera = () => { for (const x of document.querySelectorAll('.przycisk-bohater')) { x.hidden = !TEST || !rys.maBohateraZGemini; x.textContent = rys.bohater === 'gemini' ? 'Bohater: z Gemini' : 'Bohater: rysowany kodem'; } };
  napisBohatera();
  // Bagno to drugi rozdział (27 XI, Patryk: „musi być połączone ze sobą”): wchodzi się tam tylko po świcie nad polaną,
  // przyciskiem „Idź na bagno”. Bohater zabiera monety, mikstury, plecak, pas i ulepszenia ze stołu.
  // Przeładowanie strony niesie mapę i stan w window.name (działa też tam, gdzie przeglądarka nie daje pamięci).
  function przejdz(mapa, stan, dodatek = '') {
    let n = 'noc-mapa=' + mapa;
    if (stan) n += ';noc-stan=' + encodeURIComponent(JSON.stringify(stan));
    n += ';noc-slot=' + aktywnySlot() + dodatek;                        // E0.2: slot kampanii idzie z bohaterem na następną mapę (E0.2b: ';noc-wczytano=1' z „Kontynuuj”)
    try { window.name = n; } catch (e) { /* */ }
    try { localStorage.setItem('noc-przejscie', mapa); if (stan) localStorage.setItem('noc-stan', JSON.stringify(stan)); else localStorage.removeItem('noc-stan'); } catch (e) { /* bez pamięci */ }
    // v216 (Patryk: „nie może mnie wywalać z dużego ekranu”): przeładowanie strony zawsze zamyka pełny ekran, więc na pełnym ekranie
    // nowa mapa wczytuje się w ramce na tej samej stronie; stara gra staje i milknie, a pełny ekran zostaje.
    // v897 (film Sala z 1.01, 48:16 i 98:46: 19 i 17 s czerni): najpierw obraz nowej mapy z napisem „Wczytuję…”, dopiero po jego narysowaniu przeładowanie. Cokolwiek potem trzyma kartę, nie ma czerni.
    const naCzym = pilnujMapy(mapa); let poszlo = false; const idz = () => { if (poszlo) return; poszlo = true; naCzym.start(); };
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(idz, 30))); setTimeout(idz, 400);
    if (document.fullscreenElement) naCzym.start = () => {
      const f = document.createElement('iframe');
      f.name = n; f.src = location.href.split('#')[0]; f.allow = 'fullscreen; autoplay'; f.title = 'Noc najemnika';
      f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483647;background:#000';
      window.__nocOdeszla = true; wyciszWszystko();
      f.style.visibility = 'hidden'; document.body.append(f); naCzym.pilnuj(() => { f.src = location.href.split('#')[0]; }, () => { try { return f.contentWindow.location.href !== 'about:blank'; } catch (e) { return true; } }, f);
      f.addEventListener('load', () => { for (const el of [...document.body.children]) if (el !== f) el.remove(); try { f.contentWindow.focus(); } catch (e) { /* */ } });
    };
    else naCzym.start = () => { naCzym.pilnuj(() => location.reload(), () => false); location.reload(); };
  }
  // v838 (nagranie Sala: 17 s czerni po wejściu do Kopca, dźwięk grał dalej): nowa mapa zwykle przychodzi w sekundę i stara strona znika.
  // Gdy nie przychodzi, po 2,5 s zamiast czerni jest napis, a po 9 s wiadomość i przycisk. Stan postaci czeka już w pamięci przeglądarki.
  const obrazPrzejscia = mapa => new URL(`../grafika/prolog-${mapa === 'polana' ? 'tlo' : mapa === 'bagno' ? 'bagno' : 'kurhan'}.webp`, import.meta.url).href;
  function pilnujMapy(mapa) {
    const e = document.createElement('div'); e.id = 'czekam-na-mape'; e.innerHTML = '<b>Wczytuję…</b>';
    e.style.backgroundImage = `radial-gradient(ellipse at 50% 50%, rgba(5, 5, 7, 0.45), rgba(5, 5, 7, 0.88) 80%), url("${obrazPrzejscia(mapa)}")`; document.body.append(e);
    return { start() {}, pilnuj(jeszczeRaz, przyszla, ramka) {
    const koniec = setInterval(() => { if (przyszla()) { clearInterval(koniec); e.remove(); if (ramka) ramka.style.visibility = ''; } }, 200);
    setTimeout(() => { if (przyszla()) return;
      const p = document.createElement('p'), b = document.createElement('button'); p.textContent = 'Nowa mapa nie przychodzi. Twoja postać jest zapisana. Sprawdź, czy okno z serwerem gry jest otwarte (albo czy działa internet), i spróbuj jeszcze raz.';
      b.type = 'button'; b.className = 'glowny'; b.textContent = 'Spróbuj jeszcze raz'; b.addEventListener('click', jeszczeRaz); e.append(p, b); b.focus(); }, 12000);
    } };
  }
  const STAN_TESTOWY = ROZDZIALY_GRY.bagno.wejscie.stanNaProbe;   // przycisk „od bagna” (próby): rzeczy jak po polanie (E0.3ba: w rozdzialy/bagno.js)
  let stanZPolany = null, zPolany = false;
  // E0.3ba: wejście w rozdział (Bagno, każda noc Kurhanu, Krypta) z rzeczami z poprzedniego, opis w pliku rozdziału (wejscie). Dawniej 3 bloki:
  // bagno (27 XI: bez stanu od razu na bagnie z rzeczami jak po polanie), Kurhan (v231/v281: rzeczy z poprzedniego obozu albo z bagna),
  // krypta (5 XII: z Kurhanu schodami w dół, z całą postacią; bez stanu (próby) z rzeczami jak po Kurhanie).
  const WR = ROZDZIAL.wejscie;
  if (WR) {
    try { const m = /noc-stan=([^;]*)/.exec(window.__nocStan || ''); if (m) stanZPolany = JSON.parse(decodeURIComponent(m[1])); } catch (e) { /* */ }
    if (!stanZPolany) try { const z = localStorage.getItem('noc-stan'); if (z) stanZPolany = JSON.parse(z); } catch (e) { /* bez pamięci */ }
    try { localStorage.removeItem('noc-stan'); } catch (e) { /* */ }
    const naProbe = !stanZPolany; zPolany = !naProbe;
    if (naProbe && WR.stanNaProbe) stanZPolany = { ...structuredClone(WR.stanNaProbe), trudnosc: trudnosc() };
    if (stanZPolany) przeniesStan(gra, stanZPolany);
    pokazTrudnosc();
    const ES = WR.ekranStartu;
    if (ES) {
      document.title = ES.tytulStrony;
      if (ES.klasaPrologu) document.getElementById('prolog').classList.add(ES.klasaPrologu);   // v212: tło przejścia na bagno
      const h = document.querySelector('#ekran-startu h1') || document.querySelector('h1'); if (h) h.textContent = ES.naglowek;
      const w = h && h.nextElementSibling; if (w) w.textContent = naProbe && ES.opisProby ? ES.opisProby : ES.opis;
    }
    if (WR.opisChaty) {   // na bagnie nie ma posłania (28 XI): opis chaty z polany mylił
      const cp = document.getElementById('chata-pc'), ct = document.getElementById('chata-tel');
      if (cp) cp.textContent = etykieta('akcja') + ': ' + WR.opisChaty.pc;
      if (ct) ct.textContent = WR.opisChaty.tel;
    }
  }
  // v205 (Patryk: „jak przechodzimy na bagno nie może nas wywalać do menu”): z polany od razu prolog bagna na czarnym tle,
  // bez ekranu startu i bez „Zacznij”. Dźwięk przeglądarka puści dopiero po pierwszym kliknięciu albo klawiszu.
  // E0.2b: autozapis przy wejściu w rozdział (bagno, każda noc Kurhanu, krypta). Nie po „Kontynuuj”: ten stan już jest w slocie.
  if (zPolany && !/noc-wczytano=1/.test(window.__nocStan || '')) autozapis(MAPA, ROZDZIAL.noce > 1 ? { ...stanZPolany, nocKurhanu: NOC_KURHANU } : stanZPolany, 'rozdzial');
  if (zPolany) {
    pokaz('ekran-startu', false); document.documentElement.classList.remove('przejscie');
    const budz = () => { obudzDzwiek(); removeEventListener('pointerdown', budz, true); removeEventListener('keydown', budz, true); };
    addEventListener('pointerdown', budz, true); addEventListener('keydown', budz, true);
    if (NOC_KURHANU > 1) setTimeout(wznow, 0); else { $('prolog').classList.add('z-mostu'); prolog(wznow); }   // E0.3ba: noc z obozów (Kurhan) od drugiej. v281: z bagna prolog Kurhanu. v231: między nocami Kurhanu bez prologu (po zainicjowaniu reszty main.js)
  } else document.documentElement.classList.remove('przejscie');
  // „Ruszaj na bagno”: ekran końca znika, bohater idzie drogą przez las; na skraju mapy ściemnia się i wczytuje bagno
  $('na-bagno').addEventListener('click', () => { ruszajDalej(gra); pokaz('ekran-konca', false); pauza = false; });   // v272: z bagna do Kurhanu. E0.3bb: myśl na wyruszenie z pliku rozdziału
  // v241 (Patryk, 2 XII 23:35: „6–10 s czarnego ekranu przy przejściach między obozami, tak nie może być”): kolejna noc Kurhanu
  // w tej samej grze. Bez ściemnienia i bez przeładowania: obóz przenosi się pod bohatera, który właśnie doszedł, słońce zachodzi
  // na żywo i na chwilę pojawia się napis nocy. Rzeczy przechodzą jak dotąd (stanDoPrzeniesienia).
  function nastepnaNocKurhanu() {
    if (NOC_KURHANU >= ROZDZIAL.noce) return;   // E0.3bb: rozdział z kilkoma nocami (Kurhan), nie po ostatniej
    const stary = gra, b = stary.bohater, stan = stanDoPrzeniesienia(stary);
    const przes = ustawNocKurhanu(NOC_KURHANU + 1); ustawEtapyKurhanu(NOC_KURHANU); odswiezWymagane(); rys.przestawObozy(przes);
    gra = nowaGra(bron); przeniesStan(gra, stan); Object.assign(gra.dary, stary.dary);
    const nb = gra.bohater; nb.x = b.x; nb.y = b.y; nb.kat = b.kat; nb.strona = b.strona;
    gra.mroczek = Math.min(stary.mroczek ?? 0.12, WSTEP.zmierzch); gra.slonce = stary.slonce || 0;   // v869: po dojściu dalej dzień, słońce chowa się powoli
    if (gra.wedr && stary.wedr && !stary.wedr.nieMa) { const w = stary.wedr; Object.assign(gra.wedr, { x: w.x, y: w.y, strona: w.strona, stan: 'idzie', t: 0 }); }
    rys.wyczysc();
    const nazwa = ROZDZIAL.napisy.nazwyNocy[NOC_KURHANU - 1];   // E0.3bb: nazwy nocy z pliku rozdziału
    const n = document.createElement('div'); n.className = 'napis-nocy';
    n.innerHTML = `<small>Przed nocą ${NOC_KURHANU} z ${ROZDZIAL.noce}</small><b>${nazwa}</b>`;
    document.body.append(n); setTimeout(() => n.classList.add('znika'), 3200); setTimeout(() => n.remove(), 5200);
    autozapis(MAPA, { ...stan, nocKurhanu: NOC_KURHANU }, 'rozdzial');   // E0.2b: autozapis na początku nocy Kurhanu
  }
  function odejdzNaBagno(dokad = 'bagno') {   // v231: też do następnego obozu Kurhanu (kolejna noc)
    const z = document.createElement('div');
    z.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;transition:opacity 1.6s ease;z-index:50;pointer-events:none';
    document.body.append(z); requestAnimationFrame(() => requestAnimationFrame(() => { z.style.opacity = '1'; })); { const o = new Image(); o.src = obrazPrzejscia(dokad); }
    setTimeout(() => przejdz(dokad, ROZDZIALY_GRY[dokad].noce > 1 ? { ...stanDoPrzeniesienia(gra), nocKurhanu: NOC_KURHANU + 1 } : stanDoPrzeniesienia(gra)), 1800);
  }
  // skrót do prób, póki bagno się buduje: w pauzie, nie na ekranie startu
  const PR = ROZDZIAL.proby;   // E0.3bb: przyciski prób z pliku rozdziału
  $('przeskocz-mapa').textContent = PR.przeskok.napis;
  $('przeskocz-mapa').addEventListener('click', () => przejdz(PR.przeskok.cel, null));
  // v222: podgląd mapy Kurhanu (etap 1: sama mapa do chodzenia, bez nocy)
  pokaz('do-kurhanu', TEST && MAPA !== 'kurhan');   // E0.3bb: przycisk znika tam, dokąd prowadzi
  pokaz('przeskocz-mapa', TEST); $('do-kurhanu').addEventListener('click', () => przejdz('kurhan', null));
  if ($('do-krypty')) { pokaz('do-krypty', !ROZDZIAL.przebiegKrypty); $('do-krypty').addEventListener('click', () => przejdz('krypta', null)); }
  // Patryk, 28 XI 11:49: „ani razu nie przeszedłem do wiedźmy”: na bagnie w pauzie skok do ciszy przed ostatnią nocą
  if (PR.skokDoKonca) { pokaz('do-wiedzmy', TEST); $('do-wiedzmy').addEventListener('click', () => {
    Object.assign(gra, { faza: 'przerwa', etap: PR.skokDoKonca.etap, fazaCzas: 8, przerwaT: 0, kwestie: [], ostrzezono: false, wrogowie: [], kolejka: [], portale: [], odkryj: null });
    gra.mroczek = Math.max(gra.mroczek, 0.75); gra.bohater.zycie = Math.max(gra.bohater.zycie, 100); wznow();
  }); }
  // v732 (runda 8 Groka): tylko w ?test: skok do pierwszej fali na każdej mapie i wszystkie umiejętności na pasku, w dwóch zestawach
  pokaz('do-fali', TEST); $('do-fali').addEventListener('click', () => {
    Object.assign(gra, { faza: 'przerwa', etap: 0, fazaCzas: 6, przerwaT: 0, kwestie: [], ostrzezono: false, wrogowie: [], kolejka: [], portale: [], odkryj: null });
    gra.mroczek = Math.max(gra.mroczek, 0.75); gra.bohater.zycie = gra.bohater.zycieMax; wznow();
  });
  { let zestaw = 0; const Z = [['taniec', 'doskok', 'wir', 'szarza', 'rozplatanie'], ['grad', 'lancuch', 'reka', 'taniec', 'doskok']], b = $('proba-um'); pokaz('proba-um', TEST);
    b.addEventListener('click', () => { const K = gra.ksiega; for (const id of Z.flat()) if (id !== 'wir' && id !== 'doskok' && !K.znane.includes(id)) K.znane.push(id); gra.dary.wir = gra.dary.doskok = true; K.wirUlozony = K.doskokUlozony = true; Z[zestaw].forEach((id, i) => { K.miejsca[i] = id; }); K.odnowy = {}; gra.wirOdnowa = 0; gra.bohater.sila = 100;
      zestaw = 1 - zestaw; b.textContent = `Próba: umiejętności na pasku (zestaw ${zestaw + 1} z 2)`; wznow(); }); }
  // „Zacznij od bagna” (Patryk, 27 XI 23:09: „daj odrazu mape z bagien (…) jak mam testowac to musze mieć to”): od razu na bagno,
  // z rzeczami, z jakimi zwykle schodzi się z polany (bot, 27 XI: 20–50 monet, pas, 2–3 mikstury, amulet i przyłbica z rycerza).
  $('od-bagna').addEventListener('click', () => przejdz('bagno', STAN_TESTOWY));
  { const b = $('przycisk-liczby'), wl = () => { try { return localStorage.getItem('noc-liczby') !== '0'; } catch (e) { return true; } };   // plan 3.5
    const napisz = () => { b.textContent = wl() ? 'Liczby obrażeń: włączone' : 'Liczby obrażeń: wyłączone'; }; napisz();
    b.addEventListener('click', () => { try { localStorage.setItem('noc-liczby', wl() ? '0' : '1'); } catch (e) { /* */ } napisz(); }); }
  $('menu-konca').addEventListener('click', () => { try { window.name = ''; localStorage.removeItem('noc-przejscie'); } catch (e) { /* */ } location.href = location.href.split('#')[0].split('?')[0]; });
  // plan 2.16: „Kontynuuj” z zapisanej postaci. E0.2b: trzy sloty kampanii w menu startu. Wybrany slot jest aktywny:
  // „Kontynuuj” wczytuje z niego, a „Zacznij przygodę” zapisuje w nim (przy pierwszym autozapisie). Na starcie wybrany jest najnowszy.
  { const k = $('kontynuuj'), sl = $('sloty'), uw = $('sloty-uwaga'), naMenu = MAPA === PIERWSZY;   // E0.3ay: sloty tylko na ekranie startu pierwszego rozdziału
    const kiedy = t => { try { return new Date(t).toLocaleString('pl-PL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
    let lista = [];
    const zTrudnoscia = async () => { const l = await listaSlotow(); for (const s of l) if (!s.pusty) { const z = await wczytajSlot(s.slot); const t = z && z.postac && z.postac.trudnosc; s.trud = t && t !== 'zwykla' && TRUDNOSCI[t] ? ' · ' + TRUDNOSCI[t].nazwa : ''; } return l; };   // v575
    const pokazSloty = () => {
      const wyb = aktywnySlot(), z = lista.find(s => s.slot === wyb);
      if (sl) { sl.hidden = false; sl.replaceChildren(...lista.map(s => { const b = document.createElement('button'); b.type = 'button'; b.className = (s.slot === wyb ? 'glowny' : 'drugi') + ' slot';
        b.setAttribute('aria-pressed', String(s.slot === wyb)); { const cz = (tag, t, k) => { const e = document.createElement(tag); e.textContent = t; if (k) e.className = k; b.append(e); };   // v613: karta slotu w trzech linijkach; łączniki czyta tylko czytnik ekranu
          cz('b', `Slot ${s.slot}`); cz('i', ': '); if (s.pusty) cz('span', 'pusty', 'pusto'); else { cz('span', nazwaRozdzialu(s.rozdzial, s.nocKurhanu)); if (s.trud) { cz('i', ' · '); cz('small', s.trud.slice(3)); } cz('i', ' · '); cz('small', kiedy(s.zapisano)); } }
        b.addEventListener('click', () => { ustawAktywnySlot(s.slot); pokazSloty(); }); return b; })); }
      if (k) { k.hidden = !z || z.pusty; if (z && !z.pusty) k.replaceChildren(...[['b', 'Kontynuuj'], ['i', ': '], ['span', `${nazwaRozdzialu(z.rozdzial, z.nocKurhanu)}${z.trud || ''}`]].map(([tag, tt]) => { const e = document.createElement(tag); e.textContent = tt; return e; })); }   // v660: dwie linijki
      if (uw) uw.hidden = !z || z.pusty;
    };
    if (k) k.onclick = async () => { const z = await wczytajSlot(aktywnySlot()); if (z) przejdz(z.rozdzial, z.rozdzial === 'kurhan' && z.nocKurhanu ? { ...z.postac, nocKurhanu: z.nocKurhanu } : z.postac, ';noc-wczytano=1'); };
    const staryKontynuuj = () => { let z = null; try { z = JSON.parse(localStorage.getItem('noc-zapis') || 'null'); } catch (e) { /* */ }   // gdy sloty nie działają: jak przed E0.2
      if (k && z && z.mapa) { k.hidden = false; $('ekran-startu').dataset.krok = 'glowny'; $('menu-zapisy').hidden = true; k.textContent = `Kontynuuj: ${nazwaRozdzialu(z.mapa)}`; k.onclick = () => przejdz(z.mapa, z.stan); } };
    // v660: menu w krokach. Bez zapisów od razu „Zacznij przygodę” z trudnością; z zapisem „Kontynuuj”, „Nowa gra” (slot i trudność) i „Zapisy”. Nowa gra sama bierze pierwszy pusty slot.
    const krok = q => { const es = $('ekran-startu'); es.dataset.krok = q; $('menu-naglowek').textContent = q === 'nowa' ? 'Nowa gra' : q === 'zapisy' ? 'Zapisy' : ''; }, naNajnowszy = async () => { ustawAktywnySlot(await najnowszySlot(lista) || 1); pokazSloty(); };
    const wroc = async () => { const z = lista.find(s => s.slot === aktywnySlot()); if ($('ekran-startu').dataset.krok === 'nowa' || !z || z.pusty) await naNajnowszy(); krok('glowny'); };
    $('menu-nowa').addEventListener('click', () => { const p = lista.find(s => s.pusty); if (p) ustawAktywnySlot(p.slot); pokazSloty(); krok('nowa'); $('zacznij').focus({ preventScroll: true, focusVisible: false }); });
    $('menu-zapisy').addEventListener('click', () => { krok('zapisy'); }); $('menu-wroc').addEventListener('click', wroc);
    addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ekran-startu').hidden && !$('ekran-startu').classList.contains('rusza') && ['nowa', 'zapisy'].includes($('ekran-startu').dataset.krok)) { e.preventDefault(); wroc(); } });
    if (naMenu) (async () => { await migrujStareZapisy(); lista = await zTrudnoscia(); await naNajnowszy(); const ile = lista.filter(s => !s.pusty).length; $('menu-zapisy').classList.toggle('jeden', ile < 2); krok(ile ? 'glowny' : 'pierwszy'); })()
      .catch(e => { console.warn('[zapis] sloty niedostępne, stary „Kontynuuj”:', e); if (sl) sl.hidden = true; staryKontynuuj(); }); }
  for (const b of document.querySelectorAll('.przycisk-bohater')) b.addEventListener('click', () => {
    const t = rys.ustawBohatera(rys.bohater === 'gemini' ? 'rysowany' : 'gemini');
    try { localStorage.setItem('noc-bohater', t); } catch (e) { /* */ }
    napisBohatera();
  });
  for (const b of document.querySelectorAll('.przycisk-dzwiek')) b.addEventListener('click', () => {
    const wl = przelaczDzwiek(); for (const x of document.querySelectorAll('.przycisk-dzwiek')) x.textContent = wl ? 'Dźwięk: włączony' : 'Dźwięk: wyłączony';
  });
  $('jeszcze-raz').addEventListener('click', () => {
    const dary = { ...gra.dary };                                       // dar wiedźmy zostaje na kolejne podejście do bagna
    if (ROZDZIAL.noce > 1 && gra.bossPadl && NOC_KURHANU > 1) {   // E0.3bb: rozdział z kilkoma nocami   // v272 (Ati z nagrania 27:54): po wędrowcu „Jeszcze raz” to Kurhan od pierwszej nocy, nie znów noc 4
      const przes = ustawNocKurhanu(1); ustawEtapyKurhanu(1); odswiezWymagane(); rys.przestawObozy(przes);
    }
    gra = nowaGra(bron); if (stanZPolany) przeniesStan(gra, { ...stanZPolany, trudnosc: trudnosc() });   // v575: zostaje trudność z pauzy. E0.3ay: rzeczy przyniesione z poprzedniego rozdziału (na Polanie ich nie ma)
    Object.assign(gra.dary, dary); rys.wyczysc(); pokaz('ekran-konca', false); pauza = false;
  });

  // v276: zejście do kurhanu. Postać (atrybuty, księga, sprzęt, monety) zapisuje się w przeglądarce, plansza rozdziału 4 mówi „wkrótce”.
  // ---------- E0.2b: zapisy w trakcie gry ----------
  // Zapis trzyma postać i rozdział, nie stan nocy (fala, totemy). Dlatego przy ogniu zapisuje się tylko po nocy (decyzja Sala 12 XII):
  // „Kontynuuj” prowadzi wtedy tam, dokąd i tak idziesz rano (polana -> bagno, bagno -> Kurhan, noc Kurhanu -> następna noc).
  function autozapis(rozdzial, postac, powod, napis = true) {
    return zapiszSlot(aktywnySlot(), { rozdzial, postac, nocKurhanu: postac && postac.nocKurhanu }, powod)
      .then(() => { if (napis) pokazZapisano(); return true; }).catch(e => { console.warn('[zapis]', e); return false; });
  }
  function pokazZapisano() {
    const n = document.createElement('div'); n.className = 'napis-zapisu'; n.textContent = `Zapisano · slot ${aktywnySlot()}`;
    document.body.append(n); setTimeout(() => n.classList.add('znika'), 1800); setTimeout(() => n.remove(), 2600);
  }
  const RANO = ['swit', 'wedrowka', 'koniec'];
  const przyOgniuRano = () => { const b = gra.bohater; return !!(b && (b.siedzi || b.spi) && RANO.includes(gra.faza) && !gra.wrogowie.length); };
  // E0.3bc: czy spełnione warunki drogi dalej z pliku rozdziału (rano.warunki: boss, rozmowa); też dla ekranu świtu
  const ranoSpelnione = () => ROZDZIAL.rano.warunki.every(w => w === 'boss' ? gra.bossPadl : w === 'rozmowa' ? gra.porozmawiano : false);
  // E0.3bd: utwór w walce i poza nią z pliku rozdziału (dzwiek.muzyka, opis w rozdzialy/polana.js)
  function utworWalki(W) {
    if (W.boss && gra.wrogowie.some(e => e.typ.boss && e.stan !== 'martwy')) return W.boss;
    if (W.wrog && gra.wrogowie.some(e => e.typ.nazwa === W.wrog[0])) return W.wrog[1];
    if (W.odEtapu && gra.etap >= W.odEtapu[0]) return W.odEtapu[1];
    if (W.odNocy && NOC_KURHANU >= W.odNocy[0]) return W.odNocy[1];
    return W.inaczej;
  }
  function utworSpokoju(MU) {
    if (MU.dzien && (gra.faza === 'swit' || gra.faza === 'wedrowka')) return MU.dzien;
    const O = MU.ognisko; if (O && (Math.hypot(gra.bohater.x - OGNISKO.x, gra.bohater.y - OGNISKO.y) < O.blizej || gra.zachod > O.zachod)) return O.utwor;
    return MU.spokoj;
  }
  function celPoranka() {   // dokąd poprowadzi „Kontynuuj” z zapisu zrobionego teraz; null = tu i teraz nie ma czego zapisać
    const r = ROZDZIAL;   // E0.3: z opisu rozdziału (noce, rano.dalej, rano.warunki)
    if (r.noce > 1) return NOC_KURHANU < r.noce ? { rozdzial: r.id, postac: { ...stanDoPrzeniesienia(gra), nocKurhanu: NOC_KURHANU + 1 } } : null;
    return r.rano.dalej && ranoSpelnione() ? { rozdzial: r.rano.dalej, postac: stanDoPrzeniesienia(gra) } : null;
  }
  let byloPrzyOgniu = false;
  function pilnujOgniska() {
    const teraz = przyOgniuRano();
    if (teraz && !byloPrzyOgniu) { const c = celPoranka(); if (c) autozapis(c.rozdzial, c.postac, 'ognisko'); }
    byloPrzyOgniu = teraz;
  }
  { const zb = $('zapisz-gre');   // ręczny zapis w pauzie: tylko przy ognisku albo na posłaniu, po nocy (nigdy w walce)
    if (zb) {
      const odswiez = () => { const ok = przyOgniuRano() && !!celPoranka(); zb.disabled = !ok; zb.textContent = ok ? `Zapisz grę (slot ${aktywnySlot()})` : 'Zapis: przy ognisku lub na posłaniu, po nocy'; };
      new MutationObserver(odswiez).observe($('ekran-pauzy'), { attributes: true, attributeFilter: ['hidden'] }); odswiez();
      zb.addEventListener('click', async () => { const c = przyOgniuRano() && celPoranka(); if (!c) return; zb.disabled = true; zb.textContent = (await autozapis(c.rozdzial, c.postac, 'reczny')) ? 'Zapisano' : 'Zapis nie wyszedł'; });
    } }
  function zejdzDoWnetrza() {
    try { localStorage.setItem('noc-wnetrze', JSON.stringify({ ...stanDoPrzeniesienia(gra), zapisano: Date.now() })); } catch (e) { /* bez pamięci */ }
    odejdzNaBagno('krypta');   // Rozdział 4 (5 XII): schodami w dół do krypty, z całą postacią
  }
  function koniecKrypty() { pauza = true; pokaz('ekran-rozdzialu', true); }
  $('rozdzial-jeszcze').addEventListener('click', () => { pokaz('ekran-rozdzialu', false); $('jeszcze-raz').click(); });   // jak „Jeszcze raz” po wędrowcu: Kurhan od pierwszej nocy
  // v714 (pomysł 6): po nocy na kilka sekund karta z trzema liniami. Nic nie zatrzymuje, sama znika.
  let kartaSwituKoniec = 0;
  function kartaSwitu(z) {
    const k = $('karta-switu'); k.replaceChildren();
    const linia = (tekst, dobra) => { const p = document.createElement('p'); p.textContent = tekst; if (dobra) p.className = 'dobra'; k.append(p); };
    const h = document.createElement('h3'); h.textContent = 'Świt'; k.append(h);
    linia(z.upadki ? `Upadki: ${z.upadki}` : 'Bez upadku', !z.upadki); linia(`Sparowane ciosy: ${z.parowania}`); linia(`Zostało życia: ${z.zycie}%`);
    k.classList.add('widac'); clearTimeout(kartaSwituKoniec); kartaSwituKoniec = setTimeout(() => k.classList.remove('widac'), 7000);
  }
  function pokazKoniec() {
    const s = gra.statystyki, min = Math.floor(s.czas / 60), sek = Math.floor(s.czas % 60);
    $('wynik').innerHTML = '';
    // dwa zakończenia (25 XI): ile razy sięgnąłeś po klątwę, tyle żaru zostaje pod skórą
    const zar = gra.przemiana >= PRZEMIANA.prog;
    // po rycerzu (26 XI, Patryk): słońce nad pokonanym, klątwa zeszła z polany, ale to pierwszy etap jej zdejmowania
    const boss = !!gra.bossPadl;
    // E0.3bc: tytuł, tekst i droga dalej z pliku rozdziału (swit, rano.dalej, rano.warunki), nie z pytania o Bagno/Kurhan
    const SW = ROZDZIAL.swit, wybierz = t => typeof t === 'string' ? t : zar ? t[0] : t[1];
    $('tytul-konca').textContent = typeof SW.tytul === 'string' ? SW.tytul : boss ? SW.tytul.boss : SW.tytul.inaczej;
    $('tekst-konca').textContent = bezKamienia(gra, wybierz(boss && SW.teksty.boss ? SW.teksty.boss : gra.porozmawiano && SW.teksty.rozmowa ? SW.teksty.rozmowa : SW.teksty.inaczej));
    const dalejJest = !!ROZDZIAL.rano.dalej && ranoSpelnione();   // v272: po wiedźmie dalej drogą do Kurhanu
    $('dalej-konca').hidden = !dalejJest;
    $('na-bagno').hidden = !dalejJest;
    $('na-bagno').textContent = SW.ruszaj || '';
    $('jeszcze-raz').className = $('na-bagno').hidden ? 'glowny' : 'drugi';
    // plan 2.16: po bossie „Zwiedzaj dalej” (dzień na tej mapie, handlarz czeka, droga dalej) i „Menu”; postać zapisana do „Kontynuuj” w menu
    if (!$('na-bagno').hidden) { $('na-bagno').textContent = 'Zwiedzaj dalej';
      try { localStorage.setItem('noc-zapis', JSON.stringify({ mapa: ROZDZIAL.rano.dalej, stan: stanDoPrzeniesienia(gra), zapisano: Date.now() })); $('zapis-konca').hidden = false; } catch (e) { $('zapis-konca').hidden = true; }
      autozapis(ROZDZIAL.rano.dalej, stanDoPrzeniesienia(gra), 'swit', false).then(ok => { if (ok) $('zapis-konca').hidden = false; }); }   // E0.2: ten sam zapis do slotu kampanii (z backupem)
    else $('zapis-konca').hidden = true;
    $('menu-konca').hidden = $('na-bagno').hidden;
    $('dalej-konca').textContent = SW.dalej || '';
    const razemZ = statystykiRazem(gra).zabici;
    for (const [co, ile] of [['Zabite potwory', razemZ > s.zabici ? `${s.zabici} (w podróży ${razemZ})` : s.zabici], ['Sparowane ciosy', s.parowania], ['Zebrane monety', s.monety || 0], ['Upadki', s.upadki], ...(gra.kartaSwitu ? [['Życie o świcie', `${gra.kartaSwitu.zycie}%`]] : []), ['Kartki dziennika', `${gra.kartki} z ${KARTKI.length}`], ['Żar klątwy', `${Math.round(gra.przemiana * 100)}%`], ['Czas', `${min}:${String(sek).padStart(2, '0')}`], ...(gra.nowyTalizman ? [['Talizman', `${TALIZMANY[gra.nowyTalizman].nazwa} (zostaje na następne gry, plecak)`]] : [])]) {
      const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = co; dd.textContent = ile; $('wynik').append(dt, dd);
    }
    // v536 (Sal, 19 XII): po rycerzu na Polanie najpierw film świtu (grafika/filmy/polana-swit.mp4), potem karta końca
    if (boss && MAPA === 'polana') { grajFilm('polana-swit', () => pokaz('ekran-konca', true), { wycisz: true }); return; }
    pokaz('ekran-konca', true);
  }

  // ?tempo=0.25 zwalnia grę czterokrotnie: do oglądania animacji klatka po klatce i do testów
  let mroczekW = null, zaslonietych = 0;
  const tempo = Math.min(1, Math.max(0.05, Number(new URLSearchParams(location.search).get('tempo')) || 1));
  let ostatni = performance.now(), zamrozenie = 0, zwol = null, odZamrozenia = 9;
  const bezObrobki = new URLSearchParams(location.search).has('bezobrobki');
  const licznikP = zrobLicznik({ obrazki: () => window.__tekstury ? window.__tekstury() : null, gdzie: () => `${Math.round(gra.bohater.x)},${Math.round(gra.bohater.y)}` });   // v864
  function klatka(teraz) {
    if (window.__nocOdeszla) return;                                     // v216: gra poszła dalej w ramce
    requestAnimationFrame(klatka); licznikP.poczatek();
    const dtR = Math.min(0.05, Math.max(0, (teraz - ostatni) / 1000)) * tempo; ostatni = teraz;
    // Zamrożenie przy trafieniu (v167, „czucie ciosu”): na ułamek sekundy świat prawie staje, cios ma wagę. ?bezobrobki wyłącza.
    let dt = zamrozenie > 0 ? dtR * 0.06 : dtR; zamrozenie -= dtR; odZamrozenia += dtR;
    // Zwolnienie (v172, Patryk 30 XI): ostatni zabity w fali i pokonany boss. Czas zwalnia do ćwierci, kamera lekko się przybliża,
    // potem oba wracają łagodnie. Boss: dłużej i mocniej.
    gra.zblizenie = 0;
    if (zwol && !pauza) {
      zwol.t += dtR; const q = Math.min(1, zwol.t / zwol.czas);
      dt *= 0.22 + 0.78 * q * q;
      gra.zblizenie = (q < 0.12 ? q / 0.12 : 1 - (q - 0.12) / 0.88) * (zwol.mocno ? 1 : 0.7);
      if (q >= 1) zwol = null;
    }
    const w = wejscie.odczytaj(gra);
    gra.dotyk = wejscie.dotyk;                    // telefon: dłuższe zapowiedzi ataków (dane.js, TELEFON)
    // v185 (nagranie Patryka, 56–60 s: przycięcia przy ciosie w gromadę): zatrzymanie z walki liczy się w prawdziwym czasie,
    // a nie w zwolnionym. Wcześniej przy zamrożeniu (×0,06) i zwolnieniu (×0,22) 0,1 s zatrzymania trwało nawet pół sekundy.
    const zat0 = gra.zatrzymanie;
    if (!pauza && gra.faza !== 'koniec') { aktualizuj(gra, dt, w); if (zat0 > 0 && gra.zatrzymanie > 0) gra.zatrzymanie = Math.max(0, gra.zatrzymanie - (dtR - dt)); }
    if (zaczeta && !pauza) glosyPotworow(gra);   // v768: warkot, ryk i śmierć potworów
    const zd = gra.zdarzenia.splice(0);
    pomiarKlatki(gra, zd);                        // E0.1: tylko odczyt (bez ?pomiar od razu wraca)
    if (zaczeta) probaKlatki(gra, zd, w, pauza);   // v649: tylko odczyt
    sprawdzZdarzenia(zd);                         // E0.4a: tylko odczyt (bez ?test od razu wraca)
    pilnujOgniska();                              // E0.2b: autozapis, gdy rano siadasz przy ogniu albo kładziesz się na posłaniu (tylko odczyt gry)
    for (const z of zd) if (z.typ === 'liczby_nocy') licznikP.noc({ ...z, mapa: ROZDZIAL.id, noc: ROZDZIAL.noce > 1 ? NOC_KURHANU : 0, trudnosc: TRUDNOSCI[trudnosc()].nazwa });   // v893
    for (const z of zd) if (z.typ === 'karta_switu') kartaSwitu(z);   // v714
    for (const z of zd) { if (!bezObrobki && (z.typ === 'trafienie' || (z.typ === 'smierc' && z.ciezki))) { const zq = z.typ === 'smierc' ? 0.14 : z.mocny ? 0.09 : 0.045; if (zamrozenie > 0 || odZamrozenia > 0.4) { if (zamrozenie <= 0) odZamrozenia = 0; zamrozenie = Math.max(zamrozenie, Math.min(zq, gra.zatrzymanie > 0.03 ? 0.03 : zq)); } } /* v185: jedno zamrożenie na cios, nie po każdym trafionym w gromadzie */ if (!bezObrobki && z.typ === 'parowanie' && z.x != null) zamrozenie = Math.max(zamrozenie, 0.06); /* plan naprawczy: hit-stop 60 ms przy parowaniu */ if (!bezObrobki && (z.typ === 'zwolnij' || z.typ === 'bossPadl')) zwol = { t: 0, czas: z.mocno || z.typ === 'bossPadl' ? 2.2 : 1.3, mocno: z.mocno || z.typ === 'bossPadl' }; if (z.typ !== 'malo_zycia' || !(pauza || gra.wybor || gra.decyzja || gra.handel || gra.rozmowa || gra.stol || gra.czytana !== null)) zagraj(z);   /* v826: ciężki oddech milknie przy otwartej Księdze, plecaku i innych oknach */ if (z.typ === 'koniec') setTimeout(pokazKoniec, 900); if (z.typ === 'na-bagno') odejdzNaBagno(); if (z.typ === 'do-kurhanu') odejdzNaBagno('kurhan'); if (z.typ === 'do-wnetrza') setTimeout(zejdzDoWnetrza, 600); if (z.typ === 'krypta-koniec') setTimeout(koniecKrypty, 600); if (z.typ === 'kurhan-dalej') setTimeout(nastepnaNocKurhanu, 0); }
    const MBN = ROZDZIAL.dzwiek.muzykaBezNocy;   // E0.3ay: krypta (rozdzialy/krypta.js)
    const mEkr = $('ekran-startu');
    if (!zaczeta) muzyka((!mEkr.hidden && !mEkr.classList.contains('rusza')) || !$('ekran-klawiszy').hidden ? 1 : 0, 'menu');   // v778: muzyka menu; po „Zacznij przygodę” cichnie
    else if (MBN) { const walka = gra.wrogowie.some(e => e.stan !== 'martwy'); muzyka(pauza ? 0 : walka ? 1 : MBN.spokojGlosnosc, walka ? MBN.walka : MBN.spokoj); }   // krypta: walka, kiedy coś żyje; poza tym cichy zmierzch Kurhanu
    else { const walka = gra.faza === 'walka' && gra.wrogowie.length, MU = ROZDZIAL.dzwiek.muzyka, zmierzch = gra.faza === 'wstep' || gra.faza === 'wedrowka' || (!!MU.dzien && gra.faza === 'swit') || (gra.zachod > 0 && gra.zachod < 1);   // v324: muzyka dnia przenika w nocną (Kurhan: ognisko), bez urwania   // walka: polana, bagno, a ostatnia noc bagna „Starcie z Wiedźmą”
      const triumf = !!gra.bossPadl && (walka || gra.faza === 'swit' || gra.faza === 'walka');   // v294 (Patryk: „do każdego bossa dodaj tą piosenkę triumfu”): po rycerzu, wiedźmie i wędrowcu
      gra.ciszaMuz = walka ? 0 : (gra.ciszaMuz || 0) + dtR; const cisza = !!MU.cisza && (gra.faza === 'walka' || gra.faza === 'przerwa') && !zmierzch && gra.ciszaMuz > 6;   // v512: „Cisza przed falą” w nocy bez potworów (po 6 s, żeby krótka przerwa nie rwała walki)
      if (triumf) muzyka(pauza ? 0 : 1, MU.swit || 'switKurhan'); else muzyka(pauza ? 0 : walka ? (gra.etap >= 3 ? 2 : 1) : zmierzch || cisza ? 1 : 0, walka ? utworWalki(MU.walka) : cisza ? MU.cisza : utworSpokoju(MU)); }   // v512: świt z pliku rozdziału (swit)   // v247: Kurhan za dnia „kurhan-dzien”, świt po wędrowcu „kurhan-swit”. v223: na Kurhanie przy ognisku gra „Friendly Stranger”   // E0.3bd: utwory z pliku rozdziału (dzwiek.muzyka)
    { const b = gra.bohater, d = Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y);
      otoczenie({ gra: zaczeta && !pauza && gra.faza !== 'koniec', wIzbie: !!b.wChacie || !!gra.wnetrze || !!ROZDZIAL.dzwiek.otoczenieWIzbie, walka: gra.faza === 'walka', pojedynek: gra.wrogowie.some(pojedynkuje), ogien: b.wChacie || gra.wnetrze ? 0 : Math.max(0, 1 - d / 420) * (0.35 + 0.65 * (gra.ogien ?? 1)), napiecie: gra.faza === 'przerwa' && gra.etap > 0 && gra.fazaCzas < 12 ? 1 : 0 }); }
    { // plan naprawczy 2.4 (29:43): światło dnia i nocy nigdy nie skacze w jednej klatce; obraz goni prawdziwy mrok płynnie (ok. 3–4 s na pełną zmianę)
      const mR = gra.mroczek || 0; if (mroczekW == null || Math.abs(mR - mroczekW) < 0.002) mroczekW = mR; else mroczekW += (mR - mroczekW) * Math.min(1, dtR / 1.1);
      // v598: mapa zasłonięta menu z filmem albo prologiem rysuje się co 12. klatkę (grafiki i tak się wczytują), żeby film szedł płynnie
      const zaslonieta = !zaczeta && KINO && (!$('prolog').hidden || (!!zywe && !$('ekran-startu').hidden));
      const SE = gra.sen && gra.senEkran, qS = SE ? (performance.now() - SE.t0) / SE.czas : 0;   // v898 (film 57:00, 12 kl./s): gdy sen zakrywa cały ekran, mapa pod nim się nie rysuje
      if (!(qS > 0.1 && qS < 0.88) && (!zaslonieta || ++zaslonietych % 12 === 1)) { gra.mroczek = mroczekW; try { rys.rysuj(gra, dt, zd); } finally { gra.mroczek = mR; } } }
    hud.aktualizuj(gra, dt, rys.opis);
    strzalkaCelu(dtR); znakiDzwonka();
    pokazWybor();
    pokazKartke();
    { const moze = zaczeta && !pauza && gra.faza === 'przerwa' && gra.fazaCzas > 7 && (!gra.kamien || gra.kamien.krok === 'czeka') && !(gra.zachod > 0 && gra.zachod < 1) && !gra.wybor && gra.czytana === null && !gra.handel && !gra.rozmowa && !gra.stol;
      if (moze !== !$('pomin-cisze').hidden) pokaz('pomin-cisze', moze); }
    $('przycisk-plecak').classList.toggle('nowa', !!(gra.nowe && gra.nowe.length) || !!(gra.nowyLup && gra.nowyLup.length && !(gra.doPlecaka > 0)));
    if (zd.some(z => z.typ === 'pasek_pekl')) { const e = $('pasek-dosw'); e.classList.remove('pekl'); void e.offsetWidth; e.classList.add('pekl'); }   // v273
    if (zd.some(z => z.typ === 'do_plecaka')) { const p = $('przycisk-plecak'); p.classList.remove('wpada'); void p.offsetWidth; p.classList.add('wpada'); }   // v271: łup ze skrzyni wpadł do plecaka
    if (!!gra.handel !== handelPokazany) { handelPokazany = !!gra.handel; pokaz('ekran-handlarza', handelPokazany); if (handelPokazany) { ustawWarsztat(); pokazHandel(); } }
    if (!!gra.rozmowa !== rozmowaPokazana) { rozmowaPokazana = !!gra.rozmowa; pokaz('ekran-rozmowy', rozmowaPokazana); if (rozmowaPokazana) pokazRozmowe(); }
    if (!!gra.stol !== stolPokazany) { stolPokazany = !!gra.stol; pokaz('ekran-stolu', stolPokazany); ofiara = []; if (stolPokazany) pokazStol(); }
    licznikP.koniec();
  }
  // Plecak (26 XI): I albo przycisk; gra stoi. Pola: mikstury, rzeczy z potworów i łup z rycerza, przeczytane kartki.
  let plecakOtwarty = false, kartkaZPlecaka = false;
  const klawPola = id => { const i = gra.ksiega ? gra.ksiega.miejsca.indexOf(id) : -1; return i >= 0 ? etykieta('um' + (i + 1)) : 'włóż na pasek w księdze'; };   // v311: rzuty nie mają już własnych klawiszy
  const naPasku = id => { const i = gra.ksiega ? gra.ksiega.miejsca.indexOf(id) : -1; return i >= 0 ? etykieta('um' + (i + 1)) : ''; };   // v614: sam klawisz na rogu pola
  const ikonaPrzedmiotu = (id, kolor) => {
    const img = document.createElement('img'); img.className = 'ikona'; img.alt = ''; img.src = `grafika/przedmioty/${id}.webp`;
    img.onerror = () => { const d = document.createElement('span'); d.className = 'zastepcza'; d.style.color = kolor; d.style.background = kolor; img.replaceWith(d); };
    return img;
  };
  // v269 (Patryk 23:29: „lepsze menu do plecaka (…) ten z menu na atrybuty”): po lewej najemnik w sprzęcie, atrybuty i dary nocy,
  // po prawej pola plecaka jak w skrzyni (puste też widać), kartki i pudło z opisem wybranej rzeczy.
  // v614 (Blok 2, Sal 22 XII): skórzana sakwa z czterema działami: Rynsztunek, Podręczne (6–8), Trofea, Pamiątki.
  const PODRECZNE = ['piolun', 'masc', 'sidla', 'dzwonek', 'latarnia-ogien', 'pekniety-talizman'];
  const dzialRzeczy = id => PODRECZNE.includes(id) ? 'pola-podreczne' : PRZEDMIOTY[id].cena || PRZEDMIOTY[id].trofeum || id === 'rekojesc' ? 'pola-trofea' : 'pola-pamiatki';
  const SAKWA = { szer: 1265, wys: 740 };   // rozmiar rysunku; całe okno powiększa się razem z ekranem
  function skalaSakwy() { document.querySelector('#ekran-plecaka .karta').style.zoom = String(Math.min(innerWidth / SAKWA.szer, innerHeight / SAKWA.wys, 1.8)); }
  function opisz(ikona, nazwa, opis) {
    const im = $('opis-ikona'); if (ikona && ikona.src) { im.src = ikona.src; im.hidden = false; } else im.hidden = true;
    $('opis-nazwa').textContent = nazwa || ''; $('opis-rzeczy').textContent = opis;
    $('opis-akcja').hidden = true; $('opis-akcja').onclick = null; $('opis-pasek').textContent = '';
  }
  // v281 (plan 1.4): duży przycisk pod opisem zaznaczonej rzeczy („Załóż”), zamiast samego drugiego dotknięcia
  const wymogMasz = id => Object.keys(EKWIPUNEK[id].wymaga || {}).map(a => `${ATRYBUTY[a].nazwa} ${gra.atr[a] || 0}`).join(', ');
  function akcjaOpisu(tekst, fn) { const a = $('opis-akcja'); a.textContent = tekst; a.hidden = false; a.onclick = () => { fn(); }; }
  // v614: rzecz z Podręcznych kładziesz na pasek prosto z plecaka (te same zasady co w Księdze)
  function wyborPola(id, nazwa) {
    const p = $('opis-pasek'), m = gra.ksiega.miejsca; p.textContent = '';
    const t = document.createElement('span'); t.textContent = 'Na pasek:'; p.append(t);
    for (let i = POLA_UM; i < MIEJSCA_KSIEGI; i++) { const b = document.createElement('button'), tu = m[i] === id; b.type = 'button'; b.className = 'drugi'; b.textContent = etykieta('um' + (i + 1)); b.setAttribute('aria-pressed', String(tu)); b.title = tu ? 'Zdejmij z paska' : `Połóż pod ${etykieta('um' + (i + 1))}`;
      b.addEventListener('click', () => { if (!wlozPod(gra, id, i)) return; zagraj({ typ: 'punkt_atr' }); const im = $('opis-ikona').src, n = $('opis-nazwa').textContent, o = $('opis-rzeczy').textContent; pokazPlecak(); opisz({ src: im }, n, o); wyborPola(id, nazwa); }); p.append(b); }
  }
  function zaznacz(el) { for (const x of $('ekran-plecaka').querySelectorAll('[aria-pressed]')) x.setAttribute('aria-pressed', String(x === el)); }
  function pole(ikona, nazwa, ile, opis, naKlik, klawisz) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pole'; b.title = nazwa; b.setAttribute('aria-label', nazwa); b.setAttribute('aria-pressed', 'false');
    b.append(ikona);
    if (ile > 1) { const c = document.createElement('b'); c.textContent = '×' + ile; b.append(c); }
    if (klawisz && !gra.dotyk) { const k = document.createElement('i'); k.textContent = klawisz; b.append(k); }
    b.addEventListener('click', () => { zaznacz(b); opisz(ikona, nazwa, opis); if (naKlik) naKlik(); });
    return b;
  }
  const pustePole = () => { const d = document.createElement('div'); d.className = 'pole puste'; d.setAttribute('aria-hidden', 'true'); return d; };
  function slotSprzetu(id) {
    const L = SPRZET[id], poz = gra.sprzet[id] || 0, nast = L.poziomy[poz];
    const opis = (poz ? L.poziomy.slice(0, poz).map(x => x.opis).join(' ') : 'Jeszcze nic.') + (nast ? ` Następny przy osełce albo u Kowala: ${nast.opis}` : ' Najlepsze, jakie kowal umie zrobić.');
    const b = pole(ikonaPrzedmiotu(id, '#888'), `${L.nazwa} ${poz}/${L.poziomy.length}`, 0, opis);
    if (!poz) b.classList.add('nieznana');
    const st = document.createElement('div'); st.className = 'stopnie';
    for (let k = 0; k < L.poziomy.length; k++) { const p = document.createElement('span'); if (k < poz) p.className = 'jest'; st.append(p); }
    b.append(st); return b;
  }
  // v274: osiem slotów. Sprzęt z łupu ma kolor rzadkości; kowal (Ostrze, Pancerz) działa na każdy założony miecz i napierśnik.
  const IKONA_SLOTU = { helm: 'slot-helm', napiersnik: 'pancerz', rekawice: 'slot-rekawice', buty: 'slot-buty', bron: 'ostrze' };   // v280: blade zarysy od Atiego (napierśnika nie ma w arkuszu)
  const procent = x => `${Math.round(x * 100)}%`;
  function opisCech(E) {
    const c = E.cechy, o = [];
    if (c.ciecie) o.push(`cięcie +${procent(c.ciecie)}`);
    if (c.zycie) o.push(`+${c.zycie} życia`);
    if (c.rany) o.push(`rany o ${procent(c.rany)} lżejsze`);
    if (c.blok) o.push(`blok o ${procent(c.blok)} tańszy`);
    if (c.zamach) o.push(`zamach i powrót o ${procent(c.zamach)} krótsze`);
    if (c.ladowanie) o.push(`mocny cios ładuje się o ${procent(c.ladowanie)} szybciej`);
    if (c.unik) o.push(`unik o ${procent(c.unik)} tańszy`);
    if (c.unikCzas) o.push(`unik chroni o ${String(c.unikCzas).replace('.', ',')} s dłużej`);
    if (c.bieg) o.push(`bieg o ${procent(c.bieg)} szybszy`);
    if (c.klatwa) o.push(`klątwa ładuje się o ${procent(c.klatwa)} szybciej`);
    if (c.kat) o.push(`zwykły potwór poniżej ${procent(c.kat)} życia pada od cięcia`);
    if (c.widmo) o.push('co trzecie cięcie serii puszcza widmowe ostrze');
    const t = o.join(', '); return t.charAt(0).toUpperCase() + t.slice(1);
  }
  const opisSprzetu = E => `${nazwaRzadkosci(E)}${E.slot === 'bron' ? (E.rodzaj === 'wielki' ? ', dwuręczny' : ', miecz') : ''}. ${opisCech(E)}.${E.wymaga ? ` Wymaga: ${wymogTekst(Object.keys(EKWIPUNEK).find(k => EKWIPUNEK[k] === E))}.` : ''} ${E.opis}`;
  function porownanie(E) {
    const teraz = gra.ekw[E.slot];
    return teraz ? `Teraz nosisz: ${EKWIPUNEK[teraz].nazwa} (${opisCech(EKWIPUNEK[teraz]).toLowerCase()}).` : E.slot === 'bron' ? `Teraz: ${BRONIE[gra.bronStart || gra.bronKlucz].nazwa.toLowerCase()} z początku drogi, bez cech.` : `${SLOTY[E.slot]}: puste miejsce.`;
  }
  const barwa = (b, E) => { b.classList.add('rzadkosc'); b.style.setProperty('--rz', RZADKOSC[E.rz].kolor); return b; };
  function slotEkw(sl) {
    const id = gra.ekw[sl], kow = sl === 'bron' ? 'ostrze' : sl === 'napiersnik' ? 'pancerz' : null;
    const L = kow && SPRZET[kow], poz = kow ? gra.sprzet[kow] || 0 : 0;
    const kowTxt = kow ? ` Kowal: ${L.nazwa.toLowerCase()} ${poz}/${L.poziomy.length}${poz ? `, ${L.poziomy.slice(0, poz).map(x => x.opis).join(' ')}` : '.'}${sl === 'bron' && okuwka(gra) ? ` Srebrna okuwka ${okuwka(gra)}/${OKUWKA.ceny.length}.` : ''}` : '';
    let b;
    if (id) {
      const E = EKWIPUNEK[id]; b = barwa(pole(ikonaPrzedmiotu(E.ikona, '#888'), `${E.nazwa} (założony)`, 0, `${opisSprzetu(E)}${kowTxt} ${DOTYK ? 'Dotknij' : 'Kliknij'} jeszcze raz, żeby zdjąć.`), E);
      let raz = false; b.addEventListener('click', () => { if (raz) { zdejmijSprzet(gra, sl); pokazPlecak(); } raz = true; });
    } else {
      const bron = sl === 'bron';
      b = pole(ikonaPrzedmiotu(IKONA_SLOTU[sl], '#888'), bron ? `${BRONIE[gra.bronKlucz].nazwa} z początku drogi` : `${SLOTY[sl]}: puste`, 0,
        (bron ? 'Twój miecz z początku drogi. Lepsze wypadają z potworów, leżą w skrzyniach i ma je starzec.' : 'Puste miejsce. Sprzęt wypada z potworów, leży w skrzyniach i ma go starzec.') + kowTxt);
      if (!bron) b.classList.add('nieznana');
    }
    if (sl === 'bron' && okuwka(gra)) { const im = b.querySelector('img'), n = okuwka(gra); if (im) im.style.filter = `brightness(${1 + 0.13 * n}) saturate(${1 - 0.12 * n}) drop-shadow(0 0 ${2 + n}px rgba(214, 232, 255, ${0.18 * n}))`; }   // v607: miecz jaśnieje
    if (kow) { const st = document.createElement('div'); st.className = 'stopnie'; for (let k = 0; k < L.poziomy.length; k++) { const q = document.createElement('span'); if (k < poz) q.className = 'jest'; st.append(q); } b.append(st); }
    return b;
  }
  function slotTalizmanu(id, t) {
    if (!id) { const b = pole(ikonaPrzedmiotu('tal-rycerz', '#aaa'), 'Miejsce na talizman', 0, t.ma.length ? 'Wolne miejsce. Talizman z plecaka zakładasz, dotykając go dwa razy.' : 'Talizmany zostają z bossów i od starca. Noszą się między grami.'); b.classList.add('nieznana'); return b; }
    const tl = TALIZMANY[id], b = pole(ikonaPrzedmiotu(`tal-${id}`, '#aaa'), `${tl.nazwa} (założony)`, 0, `${tl.opis} ${DOTYK ? 'Dotknij' : 'Kliknij'} jeszcze raz, żeby zdjąć.`);
    b.classList.add('zalozony'); let raz = false; b.addEventListener('click', () => { if (raz) { zalozTalizman(gra, id); pokazPlecak(); } raz = true; });
    return b;
  }
  function atrybuty() {
    const b = gra.bohater, dl = $('atrybuty'); dl.textContent = '';
    const ostrze = gra.sprzet.ostrze || 0, p = gra.sprzet.pancerz || 0;
    const odpor = Math.round((1 - (gra.mod.cialo || 1) * oslonaPancerza(p) * ((gra.talizmany || []).includes('serce') ? 0.88 : 1) * (1 - cecha(gra, 'rany'))) * 100);
    const ef = id => efektPunktow(gra.atr[id]), pr = x => String(Math.round(x * 1000) / 10).replace('.', ',');   // E0.6a: malejący zysk
    const ladKl = Math.round((ATRYBUTY.intelekt.klatwa * ef('intelekt') + cecha(gra, 'klatwa')) * 100);
    const efektAtr = id => { const n = ef(id); if (!n) return ''; const A = ATRYBUTY[id];
      return id === 'sila' ? `cios +${pr(A.cios * n)}%, życie +${Math.round(A.zycie * n)}` : id === 'zwinnosc' ? `unik −${pr(A.koszt * n)}%, zamach +${pr(A.zamach * n)}%` : `klątwa +${pr(A.klatwa * n)}%, Wir +${pr(A.wir * n)}%`; };
    const wiersze = [
      ['karta-zycie', 'Życie', `${Math.ceil(Math.max(0, b.zycie))}/${b.zycieMax}`, '', 'Ile ran zniesiesz. Pancerz i żelazny pierścień podnoszą je na stałe.', b.zycie / b.zycieMax],
      ['karta-sily', 'Kondycja', `${BOHATER.sila}`, gra.mod.oddech > 1 ? `+${Math.round((gra.mod.oddech - 1) * 100)}%` : '', 'Ciosy, bloki, uniki i bieg je zużywają. Wracają same, gdy odpoczywasz.'],
      ['karta-ciecie', 'Cięcie', `${gra.bron.obrazenia}`, (ostrze || gra.atr.sila || cecha(gra, 'ciecie')) ? `+${Math.round(((1 + 0.15 * ostrze) * (1 + ATRYBUTY.sila.cios * ef('sila')) * (1 + cecha(gra, 'ciecie')) - 1) * 100)}%` : '', `Rana od zwykłego cięcia (${gra.bron.nazwa || 'miecz'}). Mocny cios rani ${MOCNY.obrazenia} razy więcej. Ostrze u kowala dokłada.`],
      ['karta-odpornosc', 'Odporność', odpor ? `${odpor}%` : '0%', '', 'O tyle lżejsze są rany od potworów. Daje ją kolczuga, Twarda skóra i kamienne serce.'],
      ['karta-mikstury', 'Mikstury', `${b.mikstury}/${maxMikstur(gra)}`, '', 'Q: leczy. Pas u kowala mieści więcej fiolek.'],
      ['karta-klatwa', 'Skaza', `${Math.round(Math.max(0, Math.min(1, gra.przemiana || 0)) * 100)}%`, '', 'Przekleństwo w tobie (pasek SKAZA na HUD-zie). Rośnie od klątwy, wywarów, przeklętych rzeczy i śmierci w nocy. Zbija ją piołun, odpoczynek przy ognisku i rytuał na Stole. Progi: 25%, 50%, 75%; przy 100% klątwa cię pochłania.', Math.max(0, Math.min(1, gra.przemiana || 0))],
      ['karta-monety', 'Monety', `${gra.grosze || 0}`, '', 'Za monety starzec sprzedaje mikstury i rzeczy do rzucania, a Kowal ulepsza sprzęt.'],
      ['karta-zabite', 'Zabite tej nocy', `${gra.statystyki.zabici}`, `łącznie ${statystykiRazem(gra).zabici}`, 'Łącznie: w całej podróży, od polany.'],
      ...Object.keys(ATRYBUTY).map(id => [ATRYBUTY[id].ikona, ATRYBUTY[id].nazwa, `${gra.atr[id]}`, efektAtr(id), `${ATRYBUTY[id].opis} Punkty rozdajesz w księdze (${etykieta('ksiega')}).`]),   // v281 (plan 2.1): w plecaku tylko podgląd
      // v282 + audyt_v348 (01_Polana #8): spójne nazewnictwo i te same zmienne procentowe co na HUD-zie
      ['karta-klatwa', 'Moc klątwy (R)', `${Math.round(Math.max(0, Math.min(1, b.klatwa || 0)) * 100)}%`, ladKl ? `ładuje +${ladKl}%` : '', 'Zasób bojowy (ciemnoczerwony pasek pod kondycją). Pełny: R odpala atak specjalny.', Math.max(0, Math.min(1, b.klatwa || 0))],
    ];
    for (const [ik, nazwa, war, plus, opis, pas] of wiersze) {
      const d = document.createElement('div'), im = document.createElement('img'), dt = document.createElement('dt'), dd = document.createElement('dd');
      im.className = 'znak'; im.alt = ''; im.src = `grafika/przedmioty/${ik}.webp`; dt.textContent = nazwa; dd.textContent = war;
      if (plus) { const sm = document.createElement('small'); sm.textContent = plus; dd.append(sm); }
      d.append(im, dt, dd); d.title = opis;
      if (pas !== undefined) { const ps = document.createElement('div'), sp = document.createElement('span'); ps.className = 'pasek-atr'; sp.style.width = `${Math.round(Math.max(0, Math.min(1, pas)) * 100)}%`; if (nazwa === 'Skaza') sp.style.background = 'linear-gradient(90deg, #240b30, #7c2080)'; else if (nazwa === 'Moc klątwy (R)') sp.style.background = 'linear-gradient(90deg, #2a0707, #8a1a12)'; ps.append(sp); d.append(ps); }
      d.addEventListener('click', () => { zaznacz(null); opisz(im, nazwa, opis); });
      dl.append(d);
    }
    const dary = $('dary-nocy'); dary.textContent = '';
    const ile = {}; for (const id of gra.ulepszenia) ile[id] = (ile[id] || 0) + 1;
    const lista = [...Object.keys(gra.dary || {}).filter(id => gra.dary[id] && DARY[id]).map(id => [DARY[id], 1, false]),
      ...Object.keys(ile).map(id => [ULEPSZENIA.find(u => u.id === id) || PAKTY.find(u => u.id === id), ile[id], !!PAKTY.find(u => u.id === id)]).filter(x => x[0])];
    for (const [u, n, pakt] of lista) {
      const c = document.createElement('button'); c.type = 'button'; c.className = 'dar' + (pakt ? ' pakt' : ''); c.textContent = u.nazwa + (n > 1 ? ` ×${n}` : ''); c.setAttribute('aria-pressed', 'false');
      c.addEventListener('click', () => { zaznacz(c); opisz(null, u.nazwa, u.opis); }); dary.append(c);
    }
    $('naglowek-darow').hidden = dary.hidden = !lista.length;
  }
  // v273/v615: strona „Atrybuty”: doświadczenie, trzy atrybuty z progami umiejętności; punkty dodane przy tym otwarciu można cofnąć, póki księga jest otwarta
  const kn = (tag, kl, tekst) => { const e = document.createElement(tag); if (kl) e.className = kl; if (tekst !== undefined) e.textContent = tekst; return e; };
  const liczba = x => String(Math.round(x * 10) / 10).replace('.', ',');
  // v657 (uwagi jozza, Sal: „trochę jak dla dziecka daliśmy”): w oknach zostaje nazwa, obraz, pierwsze zdanie i liczby; reszta w dymku po najechaniu
  const zdania = s => (s.match(/[^.!?]+[.!?]+(?=\s|$)/g) || [s]).map(x => x.trim()), pierwsze = s => zdania(s.replace(/^Stała\. /, ''))[0];
  const kolko = (ikona, kl = '') => { const k = kn('span', 'kolko ' + kl), im = kn('img'); im.alt = ''; im.src = `grafika/przedmioty/${ikona}.webp`; k.append(im); return k; };
  function wLiczbach(wiersze) { const t = kn('dl', 'liczby'); for (const [n, w, po] of wiersze) { const d = kn('div'); d.append(kn('dt', '', n)); const dd = kn('dd', '', w); if (po && po !== w) { dd.append(' '); dd.append(kn('small', '', `→ ${po}`)); } d.append(dd); t.append(d); } return t; }
  function stronaAtrybutow(lewa, prawa) {
    const d = gra.dosw, a = gra.atr, prog = progPaska(gra);
    lewa.append(kn('h2', '', 'Atrybuty'));
    const nag = kn('div', 'poziom'); nag.append(kn('span', '', `Doświadczenie${d.napelnienia ? ` · pełne paski: ${d.napelnienia}` : ''}`), kn('span', '', `${d.pkt} / ${prog}`));
    const ps = kn('div', 'pasek-dosw'), sp = kn('span'); sp.style.width = `${Math.round(d.pkt / prog * 100)}%`; ps.append(sp);
    lewa.append(nag, ps, kn('p', 'punkty' + (d.wolne > 0 ? ' sa' : ''), d.wolne > 0 ? `Do rozdania: ${pkt(d.wolne)}` : '\u00a0')); nag.title = 'Punkty dają pełne paski doświadczenia.';
    const pr = x => String(Math.round(x * 1000) / 10).replace('.', ',');   // E0.6a: bez sufitu, punkty ponad 10 dają coraz mniej (efektPunktow)
    const opisy = {
      sila: n => `+${pr(ATRYBUTY.sila.cios * n)}% cięcia, +${String(n < 1 ? Math.round(ATRYBUTY.sila.zycie * n * 10) / 10 : Math.round(ATRYBUTY.sila.zycie * n)).replace('.', ',')} życia`,
      zwinnosc: n => `−${pr(ATRYBUTY.zwinnosc.koszt * n)}% kosztu uniku i biegu, zamach szybszy o ${pr(ATRYBUTY.zwinnosc.zamach * n)}%`,
      intelekt: n => `+${pr(ATRYBUTY.intelekt.klatwa * n)}% ładowania klątwy, Wir prędzej o ${pr(ATRYBUTY.intelekt.wir * n)}%`,
    };
    const start = id => (atrPrzyOtwarciu || {})[id] ?? a[id];
    for (const id in ATRYBUTY) {
      const A = ATRYBUTY[id], w = kn('div', 'atr' + (a[id] > start(id) ? ' czeka' : '')); w.dataset.atr = id;
      const nz = kn('div', 'nazwa'); nz.append(kn('b', '', A.nazwa));
      const nast = efektPunktow(a[id] + 1) - efektPunktow(a[id]); w.title = `${a[id] ? `Teraz: ${opisy[id](efektPunktow(a[id]))}\n` : ''}Następny punkt: ${opisy[id](nast)}` + (nast < 1 ? '\nPonad 10 punktów każdy daje mniej.' : '');   // v281 (plan 2.1, 2.11): co da następny punkt
      const guzik = (znak, kl, opis, wyl, ile) => { const b = kn('button', kl, znak); b.type = 'button'; b.disabled = wyl; b.setAttribute('aria-label', `${opis}: ${A.nazwa}`); b.addEventListener('click', () => { if (zmienAtrybut(gra, id, ile)) { if (ile > 0) zagraj({ typ: 'punkt_atr' }); pokazKsiege(); } }); return b; };
      w.append(kolko(A.ikona), nz, guzik('−', 'minus', 'Cofnij punkt', !(a[id] > start(id)), -1), kn('span', 'ile', `${a[id]}`), guzik('+', 'plus', 'Dodaj punkt', d.wolne <= 0, 1));
      const tor = kn('div', 'tor'); for (let i = 1; i <= 10; i++) tor.append(kn('i', i <= a[id] ? 'jest' : ''));   // dziesięć kresek, nad nimi progi umiejętności
      for (const u in UMIEJETNOSCI) if (UMIEJETNOSCI[u].rozdzial === id && UMIEJETNOSCI[u].prog) { const U = UMIEJETNOSCI[u], z = kolko(U.ikona, 'prog' + (a[id] >= U.prog ? ' jest' : '')); z.style.left = `${U.prog * 10}%`; z.title = `${A.nazwa} ${U.prog}: ${U.nazwa}`; tor.append(z); }
      w.append(tor); lewa.append(w);
    }
    // v281 (plan 2.2, Patryk: „jak już rozdasz to trzeba zaakceptować”): rozdane punkty czekają na „Zatwierdź”; „Cofnij” je zwraca. Zamknięcie księgi też.
    if (punktyCzekaja()) {
      const z = kn('div', 'zatwierdz'), ok = kn('button', 'glowny', 'Zatwierdź'), cof = kn('button', 'drugi', 'Cofnij'); ok.type = cof.type = 'button';
      ok.addEventListener('click', () => { atrPrzyOtwarciu = { ...gra.atr }; zagraj({ typ: 'naucz' }); pokazKsiege(); });
      cof.addEventListener('click', () => { cofnijPunkty(); pokazKsiege(); });
      ok.title = 'Bez zatwierdzenia punkty wrócą, gdy zamkniesz księgę.'; z.append(ok, cof); lewa.append(z);
    }
    prawa.append(kn('h2', '', 'W liczbach'));
    const b = gra.bohater, ef = id => efektPunktow(a[id]);
    // v657: po najechaniu na atrybut albo jego „+” liczby pokazują na zielono, co da następny punkt
    const liczby = nast => { const g2 = nast ? { ...gra, atr: { ...a, [nast]: a[nast] + 1 } } : gra, ef2 = id => efektPunktow(g2.atr[id]), zyc = nast === 'sila' ? Math.round(ATRYBUTY.sila.zycie * (ef2('sila') - ef('sila')) * 10) / 10 : 0;
      const w = [['Zwykłe cięcie', G => liczba(ranaUm(G, 'ciecie').zwykly)], ['Mocny cios', G => liczba(ranaUm(G, 'mocny').zwykly)], ['Życie', G => `${Math.ceil(Math.max(0, b.zycie))}/${G === gra ? b.zycieMax : liczba(b.zycieMax + zyc)}`],
        ['Koszt uniku i biegu', G => { const k = pr(ATRYBUTY.zwinnosc.koszt * efektPunktow(G.atr.zwinnosc)); return `${parseFloat(k) ? '−' : ''}${k}%`; }], ['Szybkość zamachu', G => `+${pr(ATRYBUTY.zwinnosc.zamach * efektPunktow(G.atr.zwinnosc))}%`], ['Ładowanie klątwy', G => `+${pr(ATRYBUTY.intelekt.klatwa * efektPunktow(G.atr.intelekt) + cecha(gra, 'klatwa'))}%`]];
      const l = wLiczbach(w.map(([n, f]) => nast ? [n, f(gra), f(g2)] : [n, f(gra)])); l.title = 'Cięcie i mocny cios liczone na zwykłym potworze, z Twoim mieczem, ostrzem od Kowala, olejem i Skazą.'; return l; };
    let lb = liczby(null); const zmien = nast => { const n = liczby(nast); lb.replaceWith(n); lb = n; }; prawa.append(lb);
    for (const w of lewa.querySelectorAll('.atr')) { w.addEventListener('mouseenter', () => zmien(w.dataset.atr)); w.addEventListener('mouseleave', () => zmien(null)); }
    prawa.append(kn('h3', '', 'Progi umiejętności'));
    for (const rz in ROZDZIALY) { const l = kn('div', 'progi'); l.append(kn('b', '', ATRYBUTY[rz].nazwa));
      for (const u in UMIEJETNOSCI) if (UMIEJETNOSCI[u].rozdzial === rz) { const U = UMIEJETNOSCI[u], e = kn('button', 'progi-um' + (znaUm(gra, u) ? ' zna' : a[rz] >= U.prog ? ' moze' : '')); e.type = 'button'; e.append(kolko(U.ikona), kn('span', '', U.nazwa)); if (U.prog) e.title = `${ATRYBUTY[rz].nazwa} ${U.prog}`; e.addEventListener('click', () => { wybranaUm = u; zakladkaKs = 'um'; pokazKsiege(); }); l.append(e); }
      prawa.append(l); }
  }
  const punktyCzekaja = () => !!atrPrzyOtwarciu && Object.keys(ATRYBUTY).some(id => gra.atr[id] > (atrPrzyOtwarciu[id] ?? gra.atr[id]));
  function cofnijPunkty() { if (!atrPrzyOtwarciu) return; for (const id in ATRYBUTY) while (gra.atr[id] > (atrPrzyOtwarciu[id] ?? gra.atr[id]) && zmienAtrybut(gra, id, -1)); }
  let atrPrzyOtwarciu = null;
  function pokazPlecak() {
    skalaSakwy();
    const DZ = { 'pola-podreczne': 14, 'pola-trofea': 14, 'pola-pamiatki': 0, 'pola-zapas': 10 }; for (const d in DZ) $(d).textContent = '';
    const podr = $('pola-podreczne');
    { const st = $('sylwetka-plecaka'); if (st) { st.textContent = ''; st.append(...sylwetka().childNodes); } }
    opisz(null, '', `${DOTYK ? 'Dotknij przedmiotu' : 'Kliknij przedmiot'}, żeby go obejrzeć. Kartki można przeczytać jeszcze raz.`);
    const t = wczytajTalizmany();                                       // v196: talizmany od bossów, dwa miejsca, zostają między grami
    $('sloty-lewe').replaceChildren(slotEkw('helm'), slotEkw('napiersnik'), slotEkw('rekawice'), slotEkw('buty'));   // v274: osiem slotów
    $('sloty-prawe').replaceChildren(slotEkw('bron'), slotSprzetu('pas'), slotTalizmanu(t.zalozone[0], t), slotTalizmanu(t.zalozone[1], t));
    atrybuty();
    const mi = document.createElement('img'); mi.className = 'ikona'; mi.alt = ''; mi.src = 'grafika/ikona-mikstura.webp';
    if (gra.bohater.mikstury) podr.append(pole(mi, 'Mikstura', gra.bohater.mikstury, `Leczy. Masz ${gra.bohater.mikstury}, uniesiesz najwyżej ${maxMikstur(gra)}.`, () => wyborPola('mikstura'), etykieta('mikstura')));
    if (gra.odtrutki) podr.append(pole(ikonaPrzedmiotu('odtrutka', '#ddd'), 'Odtrutka', gra.odtrutki, `${gra.dotyk ? 'Przycisk obok mikstury' : etykieta('odtrutka')}: zmywa truciznę, wyrywa z chwytu, leczy ${HANDLARZ.odtrutka.leczy}.`, () => wyborPola('odtrutka'), etykieta('odtrutka')));
    for (const id in HANDLARZ.rzuty) if (gra.rzuty && gra.rzuty[id]) podr.append(pole(ikonaPrzedmiotu(id, '#888'), HANDLARZ.rzuty[id].nazwa, gra.rzuty[id], `${gra.dotyk ? 'Przycisk nad odtrutką' : klawPola(id)}: ${HANDLARZ.rzuty[id].opis}`, () => wyborPola(id), naPasku(id)));   // v262; v311: klawisz z pola paska
    for (const id in PRZEDMIOTY) {                                      // łup z potworów (v269: też trofea Kurhanu i bagna)
      const ile = gra.plecak[id] || 0; if (!ile) continue;
      const pr = PRZEDMIOTY[id];
      const zapal = id === 'piolun' ? () => { if (uzyjPiolunu(gra)) { zagraj({ typ: 'wypal' }); pokazPlecak(); } } : null;   // audyt_v348 (01_Polana #7): zapal piołun w dowolnym momencie
      const b = pole(ikonaPrzedmiotu(id, pr.kolor), pr.nazwa, ile, pr.opis + (pr.skladnik ? ' ' + pr.skladnik : '') + (pr.cena && !pr.wazny ? ` Starzec da ${cenaSkupu(id)} ${cenaSkupu(id) === 1 ? 'monetę' : cenaSkupu(id) < 5 ? 'monety' : 'monet'} za sztukę.` : ''),
        zapal ? () => { akcjaOpisu('Zapal piołun', zapal); wyborPola(id); } : id === 'masc' ? () => { wyborPola(id); const nie = czemuNieMasc(gra); if (nie) $('opis-rzeczy').textContent += ' ' + nie; else akcjaOpisu('Posmaruj rany', () => { if (uzyjMasci(gra)) { zagraj({ typ: 'mikstura' }); pokazPlecak(); } }); }
        : id === 'sidla' ? () => { wyborPola(id); const nie = czemuNieSidla(gra); if (nie) $('opis-rzeczy').textContent += ' ' + nie; else akcjaOpisu('Rozstaw tutaj', () => { if (rozstawSidla(gra)) pokazPlecak(); }); } : null, NA_PASEK.includes(id) ? naPasku(id) : '');   // v600: maść, v604: sidła
      if ((gra.nowyLup || []).includes(id)) b.classList.add('nowa');   // v271: świeżo ze skrzyni
      $(dzialRzeczy(id)).append(b);
    }
    for (const id of gra.rzeczy) {                                     // v274: sprzęt w plecaku: dwa dotknięcia zakładają
      const E = EKWIPUNEK[id], moze = spelniaWymog(gra, id);
      const zaloz = () => { if (zalozSprzet(gra, id)) { zagraj({ typ: 'zalozone' }); pokazPlecak(); opisz(null, 'Założono: ' + E.nazwa, `${opisSprzetu(E)}`); } };
      const b = barwa(pole(ikonaPrzedmiotu(E.ikona, '#888'), E.nazwa, 0, `${opisSprzetu(E)} ${porownanie(E)} ${moze ? '' : `Za mało: ${wymogTekst(id)} (masz ${wymogMasz(id)}). Dodaj punkty w Rozwoju.`}`, () => { if (moze) akcjaOpisu('Załóż', zaloz); }), E);
      if ((gra.nowyLup || []).includes(id)) b.classList.add('nowa');
      if (!moze) b.classList.add('za-ciezki');
      let raz = false; b.addEventListener('click', () => { if (raz && moze) zaloz(); raz = true; });
      $('pola-zapas').append(b);
    }
    for (const id of t.ma) if (!t.zalozone.includes(id)) {
      const tl = TALIZMANY[id];
      const b = pole(ikonaPrzedmiotu(`tal-${id}`, '#aaa'), tl.nazwa, 0, `${tl.opis} ${t.zalozone.length < MIEJSCA_TALIZMANOW ? `${DOTYK ? 'Dotknij' : 'Kliknij'} jeszcze raz, żeby założyć.` : `Masz już ${MIEJSCA_TALIZMANOW} założone. Zdejmij któryś.`}`);
      let raz = false; b.addEventListener('click', () => { if (raz) { zalozTalizman(gra, id); pokazPlecak(); } raz = true; });
      $('pola-zapas').append(b);
    }
    { const pas = $('pas-plecaka'), K = gra.ksiega.miejsca; pas.textContent = '';   // trzy pola paska 6–8
      for (let i = POLA_UM; i < MIEJSCA_KSIEGI; i++) { const id = K[i], kl = etykieta('um' + (i + 1)), rz = id && HANDLARZ.rzuty[id], naz = !id ? '' : rz ? rz.nazwa : id === 'mikstura' ? 'Mikstura' : id === 'odtrutka' ? 'Odtrutka' : PRZEDMIOTY[id] ? PRZEDMIOTY[id].nazwa : id, n = id ? ileNaPasku(gra, id) : 0;
        const b = id ? pole(ikonaPrzedmiotu(id, '#888'), naz, n, `Pod klawiszem ${kl}. ${n ? `Masz ${n}.` : 'Nie masz ani sztuki.'}`, () => wyborPola(id), kl) : pole(document.createElement('span'), `Pole ${kl}`, 0, 'Puste miejsce na pasku. Kliknij rzecz niżej i wybierz klawisz.', null, kl);
        if (!id) b.classList.add('wolne'); else if (!n) b.classList.add('nieznana'); pas.append(b); } }
    for (const d in DZ) { const L = $(d); if (!DZ[d]) continue; const w = d === 'pola-zapas' ? 5 : 7; while (L.children.length < DZ[d] || L.children.length % w) L.append(pustePole()); }
    const kartki = $('pola-kartek'); kartki.textContent = '';
    for (let i = 0; i < KARTKI.length; i++) {
      const czytal = i < gra.kartki;
      const ki = document.createElement('img'); ki.className = 'ikona'; ki.alt = ''; ki.src = 'grafika/kartka.webp';
      const nowa = (gra.nowe || []).includes(i);
      const b = pole(ki, `Kartka ${i + 1}`, 0, nowa ? 'Nowa, jeszcze nieprzeczytana.' : czytal ? (ROZDZIAL.kartkiOpis ? ROZDZIAL.kartkiOpis.jedna : 'Kartka z dziennika rycerza.') : 'Tej kartki jeszcze nie znalazłeś.',
        czytal ? () => { kartkaZPlecaka = true; gra.nowe = (gra.nowe || []).filter(n => n !== i); gra.czytana = i; pokazKartke(); } : null);
      if (nowa) b.classList.add('nowa');
      if (!czytal) b.classList.add('nieznana');
      kartki.append(b);
    }
  }
  function przelaczPlecak(otworz = !plecakOtwarty) {
    if (otworz && (!zaczeta || gra.faza === 'koniec' || gra.czytana !== null || gra.wybor)) return;
    plecakOtwarty = otworz; pokaz('ekran-plecaka', otworz);
    if (otworz) { pauza = true; pokazPlecak(); } else { pauza = false; gra.nowyLup = []; }   // v271: po obejrzeniu łup ze skrzyni już nie jest nowy
  }
  addEventListener('resize', () => { if (plecakOtwarty) skalaSakwy(); });
  $('przycisk-plecak').addEventListener('click', () => przelaczPlecak(true));
  $('zamknij-plecak').addEventListener('click', () => przelaczPlecak(false));
  $('zamknij-plecak-x').addEventListener('click', () => przelaczPlecak(false));
  $('ekran-plecaka').addEventListener('click', e => { if (e.target === e.currentTarget) przelaczPlecak(false); });   // v269: dotknięcie obok okna zamyka
  addEventListener('keydown', e => {
    if (!to(e, 'plecak') || gra.czytana !== null || !$('ekran-zmiany-klawiszy').hidden) return;
    if (pauza && !plecakOtwarty) return; przelaczPlecak();
  });
  // v275: księga umiejętności (U albo przycisk obok plecaka). Gra stoi.
  // v615 (Blok 2, Sal 22 XII): otwarta księga na dwie strony, trzy wstążki: Umiejętności (rysowane drzewka i opis z liczbami), Atrybuty, Ślady (kartki rycerza i to, co bohater wypatrzył).
  let ksiegaOtwarta = false, wybranaUm = null, zakladkaKs = 'um';
  const KSIEGA = { szer: 1176, wys: 684 };
  function skalaKsiegi() { document.querySelector('#ekran-ksiegi .karta').style.zoom = String(Math.min(innerWidth / KSIEGA.szer, innerHeight / KSIEGA.wys, 1.8)); }
  const pkt = n => `${n} ${n === 1 ? 'punkt' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'punkty' : 'punktów'}`;
  const NAZWY_RZ = { mikstura: 'Mikstura', odtrutka: 'Odtrutka z bandażem', piolun: 'Gorzki piołun', masc: 'Maść z żywicy', sidla: 'Sidła', bomba: 'Bomba z prochem', noze: 'Noże do rzucania', trucizna: 'Trucizna na ostrze', napar: 'Gorzki napar', pochodnia: 'Smolna pochodnia', sol: 'Krąg soli' };
  const nazwaPola = id => !id ? '' : UMIEJETNOSCI[id] ? UMIEJETNOSCI[id].nazwa : NAZWY_RZ[id] || id;
  const ikonaPola = id => UMIEJETNOSCI[id] ? UMIEJETNOSCI[id].ikona : id;
  function pokazKsiege() {
    skalaKsiegi();
    const lewa = $('ksiega-lewa'), prawa = $('ksiega-prawa'); lewa.textContent = prawa.textContent = ''; lewa.className = 'strona lewa z-' + zakladkaKs; prawa.className = 'strona prawa z-' + zakladkaKs;
    for (const b of document.querySelectorAll('#ekran-ksiegi .wstazki button')) { b.setAttribute('aria-selected', String(b.dataset.zk === zakladkaKs)); const n = b.dataset.zk === 'um' ? gra.dosw.wolneKsiegi : b.dataset.zk === 'atr' ? gra.dosw.wolne : 0; b.classList.toggle('punkty', n > 0); }
    if (zakladkaKs === 'atr') stronaAtrybutow(lewa, prawa); else if (zakladkaKs === 'sl') stronaSladow(lewa, prawa); else if (zakladkaKs === 'be') stronaBestii(lewa, prawa); else { stronaDrzewek(lewa); stronaUmiejetnosci(prawa); }
  }
  // lewa strona: trzy drzewka po trzy węzły, kreski atramentem, przy kresce próg atrybutu; pod spodem dary bossów
  function stronaDrzewek(lewa) {
    const K = gra.ksiega, wol = gra.dosw.wolneKsiegi;
    if (!wybranaUm || (!UMIEJETNOSCI[wybranaUm] && !NA_PASEK.includes(wybranaUm))) wybranaUm = Object.keys(UMIEJETNOSCI).find(id => mozeNauczyc(gra, id)) || K.znane[0] || 'szarza';
    { const pn = kn('p', 'punkty' + (wol ? ' sa' : ''), wol ? `Do nauki: ${pkt(wol)}` : '\u00a0'); if (wol) pn.title = 'Punkt do nauki daje każdy pełny pasek doświadczenia.'; lewa.append(pn); }
    const wezel = id => {
      const U = UMIEJETNOSCI[id], zna = znaUm(gra, id), moze = mozeNauczyc(gra, id), zam = !zna && !U.dar && gra.atr[U.rozdzial] < U.prog, b = kn('button', 'wezel' + (zna ? ' zna' : moze ? ' moze' : zam || U.dar ? ' zamkniety' : '')); b.type = 'button';
      b.setAttribute('aria-pressed', String(wybranaUm === id)); b.append(kolko(U.ikona), kn('b', '', U.nazwa));
      const i = K.miejsca.indexOf(id); if (zna && U.aktywna && i >= 0) b.append(kn('small', 'klawisz', etykieta('um' + (i + 1))));   // v657: próg i koszt nauki tylko w dymku
      b.title = zna ? (U.aktywna ? (i >= 0 ? `Pod klawiszem ${etykieta('um' + (i + 1))}` : 'Znasz. Połóż ją pod klawisz.') : 'Działa stale') : U.dar ? 'Dar bossa' : `${zam ? `Wymaga: ${ATRYBUTY[U.rozdzial].nazwa} ${U.prog} (masz ${gra.atr[U.rozdzial]})\n` : ''}Nauka: 1 punkt`;
      b.addEventListener('click', () => { wybranaUm = id; pokazKsiege(); });
      if (zna && U.aktywna) { b.draggable = true; b.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', 'um:' + id); e.dataTransfer.effectAllowed = 'move'; }); }   // v305
      return b;
    };
    const drz = kn('div', 'drzewka'); let ktora = 0;
    for (const r in ROZDZIALY) {
      const k = kn('div', 'drzewko'), h = kn('h3', '', ROZDZIALY[r]); h.append(kn('small', '', `${ATRYBUTY[r].nazwa} ${gra.atr[r]}`)); k.append(h); let pierwszy = true;
      for (const id in UMIEJETNOSCI) if (UMIEJETNOSCI[id].rozdzial === r) {
        if (!pierwszy) { const j = kn('div', 'kreska' + (gra.atr[r] >= UMIEJETNOSCI[id].prog ? ' jest' : '')), s = ktora++ % 2; j.innerHTML = `<svg viewBox="0 0 20 24" width="20" height="24" aria-hidden="true"><path d="${s ? 'M10 0 C 6 7, 13 13, 10 18 M6 14 L10 19 L13.5 14.5' : 'M10.5 0 C 14 6, 7 12, 10 18 M6.5 14.5 L10 19 L14 14'}"/></svg>`; k.append(j); }
        pierwszy = false; k.append(wezel(id)); }
      drz.append(k);
    }
    lewa.append(drz);
    const dary = Object.keys(UMIEJETNOSCI).filter(id => UMIEJETNOSCI[id].dar && znaUm(gra, id));
    if (dary.length) { const h = kn('h3', 'dary-nag', 'Dary bossów'), d = kn('div', 'dary-um'); for (const id of dary) d.append(wezel(id)); lewa.append(h, d); }
  }
  function stronaUmiejetnosci(prawa) {
    const K = gra.ksiega, id = wybranaUm, U = UMIEJETNOSCI[id], zna = U && znaUm(gra, id), wloz = (co, i) => { if (wlozPod(gra, co, i)) { zagraj({ typ: 'punkt_atr' }); pokazKsiege(); } };
    const nag = kn('div', 'um-naglowek'), tyt = kn('div'); tyt.append(kn('h2', '', nazwaPola(id))); if (U) nag.classList.add('z-rycina'); else nag.append(kolko(ikonaPola(id), 'duze')); nag.append(tyt); prawa.append(nag);   // v643: przy umiejętności zamiast ikony rycina
    const przyc = kn('div', 'przyciski-um');
    const pod = (od, do_) => { przyc.append(kn('span', '', 'Pod klawisz:')); for (let i = od; i < do_; i++) { const b = kn('button', 'drugi klaw', etykieta('um' + (i + 1))), tu = K.miejsca[i] === id; b.type = 'button'; b.setAttribute('aria-pressed', String(tu)); b.title = tu ? 'Zdejmij z paska' : `Połóż pod ${etykieta('um' + (i + 1))}`; b.addEventListener('click', () => wloz(id, i)); przyc.append(b); } };
    if (U) {
      const odn = id === 'wir' ? WIR.odnowa : U.odnowa;
      const zasady = U.aktywna ? [`Wraca po ${liczba(odn * Math.max(0.4, 1 - ATRYBUTY.intelekt.wir * efektPunktow(gra.atr.intelekt)))} s`, U.kosztSily ? `koszt: ${U.kosztSily} kondycji` : U.koszt ? `koszt: ${U.koszt < 0.5 ? 'ćwierć' : 'pół'} paska klątwy` : ''].filter(Boolean).join('\n') : 'Działa stale, nie zajmuje paska'; nag.title = zasady; nag.classList.add('z-dymkiem');
      { const r = kn('img', 'rycina'); r.alt = ''; r.src = `grafika/ryciny/${id}.webp`; r.addEventListener('error', () => r.remove()); r.title = zasady; prawa.append(r); }   // v643: rycina z ruchem (grafiki Sala z Gemini)
      { const o = kn('p', 'opis', pierwsze(U.opis.replace(/^Dar [^.]+\. /, ''))); if (zdania(U.opis).length > 1) o.title = U.opis.replace(/^Stała\. /, ''); prawa.append(o); }
      const r = ranaUm(gra, id);
      if (r) { const g2 = { ...gra, atr: { ...gra.atr, sila: gra.atr.sila + 1 } }, n = ranaUm(g2, id), W = [['Obrażenia: zwykły potwór', r.opis(r.zwykly), r.opis(n.zwykly)], ['Obrażenia: boss', r.opis(r.boss), r.opis(n.boss)]];
        if (r.dodatek) W.push(r.dodatek); const lb = wLiczbach(W); lb.title = `Policzone dla Twojego miecza i Siły ${gra.atr.sila}.${lb.querySelector('small') ? '\nZielone: po następnym punkcie Siły.' : ''}`; prawa.append(lb); }
      if (!U.dar && !zna) { 
        const b = kn('button', 'glowny', gra.atr[U.rozdzial] < U.prog ? 'Jeszcze za wcześnie' : mozeNauczyc(gra, id) ? 'Naucz się (1 punkt)' : 'Brak punktu do nauki'); b.type = 'button'; b.disabled = !mozeNauczyc(gra, id); b.addEventListener('click', () => { if (naucz(gra, id)) { zagraj({ typ: 'naucz' }); pokazKsiege(); } }); const ob = kn('span', 'obwodka'); ob.title = gra.atr[U.rozdzial] < U.prog ? `Wymaga: ${ATRYBUTY[U.rozdzial].nazwa} ${U.prog} (masz ${gra.atr[U.rozdzial]})` : mozeNauczyc(gra, id) ? '' : 'Punkt do nauki daje każdy pełny pasek doświadczenia.'; ob.append(b); przyc.append(ob);
        if (gra.atr[U.rozdzial] >= U.prog && !mozeNauczyc(gra, id)) przyc.append(kn('small', 'jak-zdobyc', 'Punkt daje każdy pełny pasek doświadczenia.')); }
      if (zna && U.aktywna) pod(0, POLA_UM);
    } else { tyt.append(kn('p', 'rodzaj', `Masz ${ileNaPasku(gra, id)} · rzecz z plecaka`)); prawa.append(kn('p', 'opis', HANDLARZ.rzuty[id] ? HANDLARZ.rzuty[id].opis : id === 'mikstura' ? 'Leczy.' : id === 'odtrutka' ? `Zmywa truciznę, wyrywa z chwytu, leczy ${HANDLARZ.odtrutka.leczy}.` : PRZEDMIOTY[id].opis)); pod(POLA_UM, MIEJSCA_KSIEGI); }
    if (przyc.children.length) prawa.append(przyc);
    // v305 (Sal 4 XII 22:25): pola jak pasek na dole. Rzecz przeciąga się na pole (albo wybiera i klika pole); pole przeciągnięte na inne zamienia się z nim; kliknięte pole ze swoją rzeczą się opróżnia.
    const dol = kn('div', 'pasek-ksiegi'); { const h = kn('h3', '', 'Pasek na dole ekranu'); h.title = 'Pola 1–5 są na umiejętności, 6–8 na rzeczy.\nDrugie kliknięcie opróżnia pole.'; dol.append(h); }
    const mj = kn('div', 'miejsca');
    const ciagnij = (el, dane) => { el.draggable = true; el.addEventListener('dragstart', e => { e.dataTransfer.setData('text/plain', dane); e.dataTransfer.effectAllowed = 'move'; }); };
    for (let i = 0; i < MIEJSCA_KSIEGI; i++) {
      const co = K.miejsca[i], d = kn('button', 'miejsce' + (co ? '' : ' puste') + (i === POLA_UM ? ' pierwszy-przedmiot' : '')), kl = etykieta('um' + (i + 1)); d.type = 'button'; d.append(kn('b', '', kl));
      if (co) { const im = kn('img'); im.alt = nazwaPola(co); im.src = `grafika/przedmioty/${ikonaPola(co)}.webp`; d.append(im); if (!UMIEJETNOSCI[co]) { const n = ileNaPasku(gra, co); d.append(kn('span', 'ile', `×${n}`)); if (!n) d.classList.add('zero'); } ciagnij(d, 'pole:' + i); }
      const t = co ? `${kl}: ${nazwaPola(co)}` : `${kl}: puste (${i < POLA_UM ? 'na umiejętność' : 'na rzecz'})`; d.setAttribute('aria-label', t);
      d.title = t;
      d.addEventListener('click', () => {   // audyt_v348 (01_Polana Paczka 3): klik w umiejętność lub rzecz, potem w pole
        const w = wybranaUm, wolno = w && ((UMIEJETNOSCI[w] && UMIEJETNOSCI[w].aktywna && znaUm(gra, w)) || NA_PASEK.includes(w));
        if (wolno && co !== w && pasujeDoPola(w, i)) wloz(w, i); else if (co && co === w) { K.miejsca[i] = null; zagraj({ typ: 'punkt_atr' }); pokazKsiege(); } else if (co) { wybranaUm = co; pokazKsiege(); }
      });
      d.addEventListener('dragover', e => { e.preventDefault(); d.classList.add('nad'); }); d.addEventListener('dragleave', () => d.classList.remove('nad'));
      d.addEventListener('drop', e => { e.preventDefault(); d.classList.remove('nad'); const x = e.dataTransfer.getData('text/plain') || '';
        if (x.startsWith('pole:')) { const j = +x.slice(5); if (j !== i && pasujeDoPola(K.miejsca[j], i) && pasujeDoPola(K.miejsca[i], j)) { const m = K.miejsca; [m[i], m[j]] = [m[j], m[i]]; zagraj({ typ: 'punkt_atr' }); pokazKsiege(); } }
        else if (x.startsWith('um:')) wloz(x.slice(3), i); });
      mj.append(d);
    }
    const rz = kn('div', 'rzuty');
    for (const co of NA_PASEK) if (!K.miejsca.includes(co) && ileNaPasku(gra, co)) { const b = kn('button', 'rzut' + (id === co ? ' wybrana' : '')), im = kn('img'); b.type = 'button'; im.alt = ''; im.src = `grafika/przedmioty/${co}.webp`; b.append(im, `×${ileNaPasku(gra, co)}`); b.title = nazwaPola(co); ciagnij(b, 'um:' + co); b.addEventListener('click', () => { wybranaUm = co; pokazKsiege(); }); rz.append(b); }
    dol.append(mj); if (rz.children.length) { rz.prepend(kn('span', '', 'Poza paskiem:')); dol.append(rz); } prawa.append(dol);
    { const r = prawa.querySelector('.rycina'); if (r && r.offsetHeight) { const el = [...prawa.children].filter(c => c !== dol).pop(), luz = dol.offsetTop - el.offsetTop - el.offsetHeight - 10; r.style.height = Math.max(90, Math.min(186, r.offsetHeight + luz)) + 'px'; } }   // v643: rycina bierze tyle miejsca, ile zostawia tekst
  }
  function przelaczKsiege(otworz = !ksiegaOtwarta) {
    if (otworz && (!zaczeta || gra.faza === 'koniec' || gra.czytana !== null || gra.wybor || plecakOtwarty)) return;
    if (!otworz && punktyCzekaja()) { cofnijPunkty(); powiedz(gra, `Punkty wróciły do rozdania. Zatwierdź je w księdze (${etykieta('ksiega')}).`, 3); }
    ksiegaOtwarta = otworz; pokaz('ekran-ksiegi', otworz); pauza = otworz;
    if (otworz) { atrPrzyOtwarciu = { ...gra.atr }; zakladkaKs = gra.dosw.wolne && !gra.dosw.wolneKsiegi ? 'atr' : 'um'; pokazKsiege(); }
  }
  $('przycisk-ksiega').addEventListener('click', () => przelaczKsiege(true));
  $('zamknij-ksiege').addEventListener('click', () => przelaczKsiege(false));
  // audyt_v348 (01_Polana Paczka 3): szybkie przypisywanie wybranej umiejętności/rzutu klawiszem slotu (Q/E/3/4/5/6 lub 1–6) przy otwartej Księdze
  addEventListener('keydown', e => {
    if (!ksiegaOtwarta || !wybranaUm || zakladkaKs !== 'um') return;
    const k = (e.key || '').toUpperCase();
    const wolno = (UMIEJETNOSCI[wybranaUm] && UMIEJETNOSCI[wybranaUm].aktywna && znaUm(gra, wybranaUm)) || NA_PASEK.includes(wybranaUm);
    if (!wolno) return;
    for (let i = 0; i < MIEJSCA_KSIEGI; i++) {
      const et = String(etykieta('um' + (i + 1)) || '').toUpperCase();
      if (k === et || k === String(i + 1)) {
        e.preventDefault();
        if (wlozPod(gra, wybranaUm, i)) { zagraj({ typ: 'punkt_atr' }); pokazKsiege(); }
        break;
      }
    }
  });
  // v295 (plan 2.6), v615: strona „Ślady”: kartki rycerza i to, co bohater wypatrzył przy bliższym obejrzeniu. Zakładki map, po lewej lista, po prawej treść.
  let dzMapa = MAPA_TERAZ, dzWpis = null;
  // v635 (ECHA_SNY_WYBORY §6): pięć pól, same się wypełniają; puste pole to przetarty atrament. Po kliknięciu gotowego pola obok stoją ślady, z których się wzięło (teksty te same co na mapach)
  function zrodlaTropu(t) {
    if (t.echa) return [...((ROZDZIALY_GRY.kurhan.echa) || (ROZDZIALY_GRY.kurhan.mapa || {}).echa || [])].filter(e => e.mysl && (gra.echaWidziane || []).includes(e.id)).map(e => ({ tekst: e.mysl }));
    const W = [], P = gra.poszlaki || [];
    for (const f of t.grupy.flat()) { const s = P.includes(f) && SLADY.find(s => s.flaga === f); if (s) W.push({ nr: `${NAZWY_MAP[s.mapa]}, ${nazwaMiejsca(s.nazwa)}`, tekst: s.tekst }); }
    return W;
  }
  function stronaTropow(lewa, prawa) {
    const ol = kn('ol', 'tropy'); lewa.append(ol); if (dzWpis === null) { const i = TROPY.findIndex(t => tropGotowy(gra, t)); dzWpis = i < 0 ? null : i; }
    TROPY.forEach((t, i) => {
      const li = kn('li'), ma = tropGotowy(gra, t), b = kn('button', ma ? '' : 'przetarte'); b.type = 'button'; b.disabled = !ma;
      if (ma) { b.append(kn('b', '', t.nazwa), kn('span', '', t.tekst)); b.setAttribute('aria-pressed', String(dzWpis === i)); b.addEventListener('click', () => { dzWpis = i; pokazKsiege(); }); }
      else b.setAttribute('aria-label', 'Przetarty atrament');
      li.append(b); ol.append(li);
    });
    if (dzWpis === null) return; const t = TROPY[dzWpis]; prawa.append(kn('h2', '', t.nazwa));
    for (const w of zrodlaTropu(t)) { if (w.nr) prawa.append(kn('p', 'nr', w.nr)); prawa.append(kn('p', 'tresc zrodlo', w.tekst)); }
  }
  // v719 (pomysł 12): bestiariusz. Z lewej ryciny (nieznane: puste miejsce, spotkane: cień), z prawej wybrana z opisem
  let wybranaBestia = null;
  function stronaBestii(lewa, prawa) {
    const B = gra.bestie, ids = Object.keys(BESTIARIUSZ), jest = id => B[id] != null;
    if (!wybranaBestia || !jest(wybranaBestia)) wybranaBestia = ids.find(id => bestiaPoznana(gra, id)) || ids.find(jest) || null;
    lewa.append(kn('h2', '', 'Bestiariusz')); const siatka = kn('div', 'bestie'); lewa.append(siatka);
    const rycina = (id, kl) => { const i = kn('img', kl); i.src = `grafika/ui/bestia-${id}.webp`; i.alt = ''; return i; };
    for (const id of ids) { const zna = bestiaPoznana(gra, id), b = kn('button', zna ? 'zna' : jest(id) ? 'cien' : 'pusta'); b.type = 'button'; b.disabled = !jest(id);
      if (jest(id)) { b.append(rycina(id), kn('b', '', zna ? BESTIARIUSZ[id].nazwa : `${B[id]} z ${BESTIARIUSZ[id].ile}`)); b.setAttribute('aria-pressed', String(id === wybranaBestia)); b.setAttribute('aria-label', BESTIARIUSZ[id].nazwa); b.addEventListener('click', () => { wybranaBestia = id; pokazKsiege(); }); } else b.append(kn('b', '', '?'));
      siatka.append(b); }
    if (!wybranaBestia) { prawa.append(kn('p', 'tresc', 'Pierwszy potwór, którego spotkasz, trafi na tę stronę.')); return; }
    const id = wybranaBestia, O = BESTIARIUSZ[id], zna = bestiaPoznana(gra, id);
    prawa.append(kn('h2', '', O.nazwa), rycina(id, 'rycina' + (zna ? '' : ' cien')), kn('p', 'nr', `Zabite: ${B[id]}`));
    if (zna) prawa.append(kn('p', 'tresc', O.opis), kn('p', 'premia', `Twoje cięcia ranią go o ${Math.round((BESTIA_CIOS - 1) * 100)}% mocniej.`));
    else prawa.append(kn('p', 'tresc', `Zabij jeszcze ${O.ile - B[id]}, żeby poznać jego zwyczaj.`));
  }
  const NAZWY_MAP = { polana: 'Polana', bagno: 'Bagno', kurhan: 'Kurhan' };
  function stronaSladow(lewa, prawa) {
    const zeb = kartkiZebrane(gra), NAZWY = NAZWY_MAP, P = gra.poszlaki || [];
    lewa.append(kn('h2', '', 'Ślady')); const zak = kn('div', 'zakladki'); zak.setAttribute('role', 'tablist'); lewa.append(zak);
    for (const m in NAZWY) { const b = kn('button', '', NAZWY[m]); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(m === dzMapa)); b.addEventListener('click', () => { dzMapa = m; dzWpis = null; pokazKsiege(); }); zak.append(b); }
    { const b = kn('button', '', 'Strona śladów'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(dzMapa === 'strona')); b.addEventListener('click', () => { dzMapa = 'strona'; dzWpis = null; pokazKsiege(); }); zak.append(b); }
    if (dzMapa === 'strona') { stronaTropow(lewa, prawa); return; }
    const L = KARTKI_ROZDZIALOW[dzMapa] || [], ma = Math.min(zeb[dzMapa] || 0, L.length), wpisy = [];
    L.forEach((k, i) => wpisy.push(i < ma ? { nr: `Kartka ${i + 1} z ${L.length}`, tytul: `Kartka ${i + 1}: ${k.tekst.split(/[.,:]/)[0]}…`, tekst: k.tekst, pismo: true } : { tytul: `Kartka ${i + 1}: jeszcze nie znaleziona`, brak: true }));
    const slady = SLADY.filter(s => s.mapa === dzMapa && P.includes(s.flaga));
    const lista = (nag, W, od) => { if (!W.length) return; lewa.append(kn('h3', '', nag)); const ol = kn('ol', 'lista'); W.forEach((w, i) => { const li = kn('li'), b = kn('button', '', w.tytul); b.type = 'button'; b.disabled = !!w.brak; b.setAttribute('aria-pressed', String(dzWpis === od + i)); b.addEventListener('click', () => { dzWpis = od + i; pokazKsiege(); }); li.append(b); ol.append(li); }); lewa.append(ol); };
    const zS = slady.map(s => ({ nr: NAZWY[s.mapa], tytul: nazwaMiejsca(s.nazwa), tekst: s.tekst })), wsz = [...wpisy, ...zS];
    if (dzWpis === null || !wsz[dzWpis] || wsz[dzWpis].brak) { const i = wsz.findIndex(w => !w.brak); dzWpis = i < 0 ? null : i; }
    lista((ROZDZIALY_GRY[dzMapa].kartkiOpis || {}).zbior || 'Dziennik rycerza', wpisy, 0); lista('Co wypatrzyłem', zS, wpisy.length);
    if (dzWpis === null) prawa.append(kn('p', 'nr', NAZWY[dzMapa]), kn('p', 'tresc', 'Nie masz jeszcze żadnej kartki z tego miejsca.'));
    else { const w = wsz[dzWpis]; prawa.append(kn('p', 'nr', w.nr)); if (!w.pismo) prawa.append(kn('h2', '', w.tytul)); prawa.append(kn('p', 'tresc' + (w.pismo ? ' pismo' : ''), w.tekst)); }
  }
  for (const b of document.querySelectorAll('#ekran-ksiegi .wstazki button')) b.addEventListener('click', () => { if (zakladkaKs === b.dataset.zk) return; zakladkaKs = b.dataset.zk; if (zakladkaKs === 'sl') { dzMapa = MAPA_TERAZ; dzWpis = null; } pokazKsiege(); });
  addEventListener('resize', () => { if (ksiegaOtwarta) skalaKsiegi(); });
  $('zamknij-ksiege-x').addEventListener('click', () => przelaczKsiege(false));
  $('ekran-ksiegi').addEventListener('click', e => { if (e.target === e.currentTarget) przelaczKsiege(false); });
  // v615: Esc zamyka Księgę; dotąd tylko zdejmował pauzę i walka szła dalej pod otwartym oknem
  addEventListener('keydown', e => { if (ksiegaOtwarta && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); przelaczKsiege(false); } }, true);
  addEventListener('keydown', e => {
    if (!to(e, 'ksiega') || gra.czytana !== null || !$('ekran-zmiany-klawiszy').hidden) return;
    if (pauza && !ksiegaOtwarta) return; przelaczKsiege();
  });
  const ikonaPlecaka = new Image(); ikonaPlecaka.onload = () => { $('przycisk-plecak').style.backgroundImage = 'url(grafika/przedmioty/plecak.webp)'; $('przycisk-plecak').classList.add('ma-ikone'); }; ikonaPlecaka.src = 'grafika/przedmioty/plecak.webp';
  // Dziennik zadań (Jozz, 28 XI): napis u góry albo L otwiera okno z tym, co do zrobienia teraz, gdzie to jest i co już za tobą. Gra stoi.
  let dziennikOtwarty = false;
  const dotykGry = matchMedia && matchMedia('(pointer: coarse)').matches;
  function pokazDziennik() {
    const d = dziennik(gra, dotykGry), b = gra.bohater, el = (tag, tekst, klasa) => { const e = document.createElement(tag); if (tekst) e.textContent = tekst; if (klasa) e.className = klasa; return e; };
    const romby = (id, l) => { $(id).replaceChildren(...(l ? Array.from({ length: l.z }, (_, i) => el('i', '', i < l.ile ? 'jest' : '')) : [])); if (l) $(id).setAttribute('aria-label', `${l.ile} z ${l.z}`); };
    $('dziennik-rozdzial').textContent = d.rozdzial; $('dziennik-tytul').textContent = (d.licznik ? d.tytul.split(' · ')[0] : d.tytul) || 'Dziennik'; $('dziennik-cel').textContent = d.cel; romby('dziennik-licznik', d.licznik); romby('dziennik-noc', d.noc);
    const wszystkie = [], wybierz = q => { for (const w of wszystkie) w.li.classList.toggle('wybrane', w === q); $('dziennik-szczegol').hidden = !q || !q.z.opis; if (q) { $('dziennik-szczegol-nazwa').textContent = q.z.tekst; $('dziennik-szczegol-opis').textContent = q.z.opis || ''; } };   // v662: opis tylko dla zadania pod kursorem
    const spis = (id, lista) => $(id).replaceChildren(...lista.map(z => {
      const li = el('li', '', z.czeka ? 'czeka' : ''), g = el('span', '', 'gdzie'), q = { li, z }; li.tabIndex = 0;
      if (z.gdzie) { g.append(z.izba ? 'w chacie' : z.kierunek.split(',')[0]); const s = el('b'); s.style.transform = `rotate(${Math.round(Math.atan2(z.gdzie.y - b.y, z.gdzie.x - b.x) * 180 / Math.PI)}deg)`; g.append(s); g.title = duzaLitera(z.kierunek); }
      li.append(el('strong', z.tekst), g); li.addEventListener('mouseenter', () => wybierz(q)); li.addEventListener('focus', () => wybierz(q)); wszystkie.push(q); return li;
    }));
    const dod = d.zadania.filter(z => z.dodatkowe); spis('dziennik-zadania', d.zadania.filter(z => !z.dodatkowe)); spis('dziennik-zadania-dod', dod);
    $('dziennik-dodatkowe').hidden = !dod.length; $('dziennik-naglowek-dodatkowych').textContent = d.noc ? 'Na tę noc' : 'Możesz też'; wybierz(wszystkie[0]);
    const ost = d.zrobione.slice(-12); $('dziennik-zrobione').replaceChildren(...ost.map(z => el('li', z))); $('dziennik-za-toba').hidden = !d.zrobione.length; $('dziennik-ile-zrobionych').textContent = `Za tobą: ${d.zrobione.length}`;
    $('ekran-dziennika').querySelector('.karta').style.zoom = String(Math.min(innerWidth / 1176, innerHeight / 684, 1.8));
  }
  const duzaLitera = s => s.charAt(0).toUpperCase() + s.slice(1);
  function przelaczDziennik(otworz = !dziennikOtwarty) {
    if (!jestDziennik) return;
    if (otworz && (!zaczeta || pauza || gra.faza === 'koniec' || gra.czytana !== null || gra.wybor || gra.handel || gra.rozmowa || gra.stol)) return;
    dziennikOtwarty = otworz; pokaz('ekran-dziennika', otworz);
    if (otworz) { pauza = true; pokazDziennik(); } else pauza = false;
  }
  const jestDziennik = !!$('ekran-dziennika');
  // plan 5.6 (Patryk: „można mapę dać”): mapa pod M (v616: rycina na pergaminie, rysuje ją mapa.js); gra stoi, Esc albo M zamyka.
  let mapaOtwarta = false;
  const mapaEl = document.createElement('div'); mapaEl.id = 'ekran-mapy'; mapaEl.hidden = true;
  mapaEl.style.cssText = 'position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.9)';
  const mapaC = document.createElement('canvas'); mapaC.style.cssText = 'width:min(97vw,172vh);aspect-ratio:1344/756;filter:drop-shadow(0 12px 30px #000)';
  { const r = document.createElement('div'), x = document.createElement('button'); r.style.cssText = 'position:relative;display:flex'; x.type = 'button'; x.className = 'zamknij-mape'; x.textContent = '×'; x.setAttribute('aria-label', 'Zamknij mapę'); x.title = 'Zamknij (M)'; r.append(mapaC, x); mapaEl.append(r); }   // v685: przycisk jak w innych oknach; klik obok też zamyka
  document.body.append(mapaEl); mapaEl.addEventListener('click', () => przelaczMape(false));
  function przelaczMape(otworz = !mapaOtwarta) {
    if (ROZDZIAL.bezMapy) return;   // E0.3ay: w krypcie mapy pod M nie ma
    if (otworz && (!zaczeta || pauza || gra.faza === 'koniec' || gra.czytana !== null || gra.wybor || gra.handel || gra.rozmowa || gra.stol)) return;
    mapaOtwarta = otworz; mapaEl.hidden = !otworz; pauza = otworz; if (otworz) rysujMape(mapaC, gra);
  }
  addEventListener('keydown', e => {
    if (!$('ekran-zmiany-klawiszy').hidden || e.repeat) return;
    if (mapaOtwarta && (e.key === 'Escape' || to(e, 'mapa'))) { e.preventDefault(); e.stopImmediatePropagation(); przelaczMape(false); return; }
    if (to(e, 'mapa')) przelaczMape(true);
  }, true);                            // stara strona bez okna dziennika: gra działa dalej, tylko bez niego
  if (jestDziennik) {
    $('naglowek').addEventListener('click', () => przelaczDziennik(true));
    $('zamknij-dziennik').addEventListener('click', () => przelaczDziennik(false));
    $('zamknij-dziennik-x').addEventListener('click', () => przelaczDziennik(false));
    $('ekran-dziennika').addEventListener('click', e => { if (e.target === e.currentTarget) przelaczDziennik(false); });   // dotknięcie obok okna zamyka
  }
  addEventListener('keydown', e => {
    if (!to(e, 'dziennik') || e.repeat || !$('ekran-zmiany-klawiszy').hidden) return;
    if (dziennikOtwarty) przelaczDziennik(false); else przelaczDziennik(true);
  });
  // Stół w izbie (26 XI): przerabianie łupów na trwałe ulepszenia; gra stoi, dopóki nie odejdziesz.
  // Rozmowa z pokonaną wiedźmą (bagno, 27 XI): kwestie po kolei, na końcu dar.
  let rozmowaPokazana = false;
  function pokazRozmowe() {
    if (!gra.rozmowa) return;
    const otwarcie = !document.body.classList.contains('w-rozmowie'); document.body.classList.add('w-rozmowie');   // plan naprawczy 1.2: pod rozmową bez podpowiedzi E i myśli
    // v505 (R2_BAGNO §7): kwestie wiedźmy, potem lista pytań (każde raz), na końcu dar
    const r = gra.rozmowa, k = r.krok, linia = liniaRozmowy(gra), ostatnia = !!(linia && linia.dar);
    const el = $('slowa-wiedzmy'), pyt = $('pytania-rozmowy'), pb = $('pytanie-bohatera');
    el.textContent = ''; el.classList.remove('z-glosem'); pyt.textContent = ''; pyt.hidden = !!linia; $('dalej-rozmowy').hidden = false; $('ekran-rozmowy').classList.toggle('pytania', !linia); $('ekran-rozmowy').classList.toggle('wybor', !linia && r.etap === 'wybor');   // v666
    const wedr = r.kto === 'wedrowiec', ja = !!(linia && linia.kto === 'b');   // v628 (R3 §5): w rozmowie z Wędrowcem bohater też ma swoje linie
    const zadane = r.etap === 'odp' && r.i === 0 && !ja && zrodloRozmowy(r).pytania.find(p => p.id === r.pyt);
    const pytB = linia && linia.b || (zadane ? zadane.pyt : '');                // v506: pytanie bohatera nad odpowiedzią (też dopytania w środku)
    pb.hidden = !pytB; pb.textContent = pytB ? `Ty: „${pytB}”` : '';
    const starzec = r.kto === 'starzec';                                  // v506: ten sam ekran dla Starca na kładce
    document.querySelector('#ekran-rozmowy h2').textContent = ja ? 'Ty' : starzec ? 'Starzec z latarnią' : wedr ? 'Wędrowiec' : 'Wiedźma z bagna';
    { const im = $('portret-wiedzmy'), src = ja ? 'grafika/portret-maly.webp' : wedr ? 'grafika/portret-wedrowca.webp' : starzec ? 'grafika/handlarz-portret.webp' : 'grafika/wiedzma-bagna-portret.webp';
      // v838 (nagranie Sala): przy otwarciu rozmowy przez chwilę było widać twarz poprzedniego rozmówcy; ramka czeka na właściwą, a w trakcie rozmowy stara twarz zostaje do gotowości nowej
      if (!im.src.endsWith(src)) { im.dataset.chce = src; if (otwarcie) im.style.visibility = 'hidden'; const n = new Image(), gotowa = () => { if (im.dataset.chce !== src) return; im.hidden = false; im.src = src; im.style.visibility = ''; }; n.src = src; n.decode().then(gotowa, gotowa); } else { im.dataset.chce = src; im.style.visibility = ''; } }
    const podTekstem = () => { const d = el.parentElement, g = Math.max(198, Math.ceil(d.offsetTop + d.offsetHeight + 10)); pyt.style.top = g + 'px'; pyt.style.maxHeight = 376 - g + 'px'; };   // v838 (nagranie Sala): przyciski zaczynają się pod tekstem, a nie na jego drugiej linijce
    $('dar-wiedzmy').hidden = !ostatnia;
    if (ostatnia) $('dar-wiedzmy').innerHTML = `<strong>${DARY.wir.nazwa}.</strong> ${DARY.wir.opis}`;
    if (!linia) {                                                         // pytania
      uciszGlos();
      if (r.etap === 'wybor') {   // v628: wybór w środku rozmowy, bez „Nic więcej”
        const Z = zrodloRozmowy(r), B = Z.wyborNaKoncu ? Z.koniec : Z.baza;   /* v637 */ el.textContent = '„' + B[B.length - 1].t + '”'; $('dalej-rozmowy').hidden = true;
        pytaniaRozmowy(gra).forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.className = 'drugi'; b.textContent = p.pyt; b.addEventListener('click', () => { if (zadajPytanie(gra, p.id)) pokazRozmowe(); }); pyt.append(b); });
        podTekstem(); pyt.querySelector('button').focus(); return;
      }
      el.textContent = wedr ? 'Wędrowiec patrzy w ogień. Zapytaj albo skończ rozmowę.' : starzec ? (MAPA_TERAZ !== 'bagno' ? 'Starzec czeka z latarnią. Zapytaj albo przejdź do handlu.' : 'Starzec czeka, latarnia kołysze się nad wodą. Zapytaj albo przejdź do handlu.') : 'Wiedźma czeka. Zapytaj albo skończ rozmowę.';
      pytaniaRozmowy(gra).forEach((p, n) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'drugi'; b.textContent = `${n + 1}. „${p.pyt}”`;
        b.addEventListener('click', () => { if (zadajPytanie(gra, p.id)) pokazRozmowe(); }); pyt.append(b); });
      podTekstem(); $('dalej-rozmowy').textContent = starzec ? 'Pokaż towary' : 'Nic więcej';
      (pyt.querySelector('button') || $('dalej-rozmowy')).focus();
      return;
    }
    const nazwa = linia.g || GLOSY_MYSLI[linia.t], kiedy = SLOWA_GLOSU[nazwa], wyrazy = linia.t.split(' ');
    // słowa w spanach, jak w prologu: podświetla się to, które wiedźma właśnie mówi (30 XI)
    if (kiedy && kiedy.length === wyrazy.length) { el.append('„'); wyrazy.forEach((w, i) => { if (i) el.append(' '); const sp = document.createElement('span'); sp.className = 'slowo'; sp.textContent = w; el.append(sp); }); el.append('”'); }
    else el.textContent = '„' + linia.t + '”';
    $('dalej-rozmowy').textContent = ostatnia ? 'Weź dar' : 'Dalej';
    if (ostatnia) $('dar-wiedzmy').hidden = false;
    const a = glos(nazwa);                                              // głos wiedźmy (dzwiek/glos/<g>.mp3)
    if (a && kiedy && el.children.length) {
      el.classList.add('z-glosem'); const sl = [...el.children];
      const krok = () => {
        if (!gra.rozmowa || gra.rozmowa.krok !== k) return;
        const t = a.currentTime + 0.05; let n = -1; for (let i = 0; i < kiedy.length; i++) if (kiedy[i] <= t) n = i;
        const po = a.ended; sl.forEach((x, i) => { x.classList.toggle('padlo', po || i < n); x.classList.toggle('teraz', !po && i === n); });
        if (!po && aktualnyGlos() === a) requestAnimationFrame(krok); else sl.forEach(x => { x.classList.add('padlo'); x.classList.remove('teraz'); });
      };
      requestAnimationFrame(krok);
    }
    // plan 4.3: kwestie lecą same jedna po drugiej, „Dalej” (spacja) tylko przyspiesza; ostatnia czeka na „Weź dar”
    if (!ostatnia) { const t0 = performance.now(), min = a ? 0 : 1800 + linia.t.length * 55;
      const auto = () => { if (!gra.rozmowa || gra.rozmowa.krok !== k || $('ekran-rozmowy').hidden) return;
        if ((a ? a.ended || aktualnyGlos() !== a : true) && performance.now() - t0 > min) setTimeout(() => { if (gra.rozmowa && gra.rozmowa.krok === k && !$('ekran-rozmowy').hidden) $('dalej-rozmowy').click(); }, 400);
        else setTimeout(auto, 200); };
      setTimeout(auto, 600); }
    $('dalej-rozmowy').focus();
  }
  $('dalej-rozmowy').addEventListener('click', () => { if (dalejRozmowa(gra, !!gra.rozmowa && gra.rozmowa.etap === 'pytania')) { rozmowaPokazana = false; pokaz('ekran-rozmowy', false); uciszGlos(); document.body.classList.remove('w-rozmowie'); } else pokazRozmowe(); });
  // v626 (ECHA_SNY_WYBORY §3): sen przy posłaniu. Zdania wchodzą po kolei, klawisz albo kliknięcie budzi. Potem bohater leży dalej, rany goją się jak zwykle.
  let senT = 0, senKoniec = null; const senGlosy = [];
  const zbudz = () => { clearTimeout(senKoniec); senKoniec = null; for (const x of senGlosy.splice(0)) clearTimeout(x); uciszGlos(); uciszSen(); pokaz('ekran-snu', false); koniecSnu(gra); };
  function pokazSen(s) {
    const T = $('tekst-snu'); T.textContent = ''; $('obraz-snu').src = new URL('../grafika/' + s.grafika, import.meta.url).href;
    // v646: sen czyta głos bohatera (nagrania Sala); zdanie pojawia się, kiedy głos je zaczyna. Bez głosu wchodzą po staremu, w tempie czytania.
    const nazwa = GLOSY_MYSLI[s.tekst], slowa = maGlos(nazwa) && SLOWA_GLOSU[nazwa], OD = 1.1;
    const zd = s.tekst.match(/[^.]+\.\s*/g) || [s.tekst]; let kiedy = OD, nr = 0;
    const dodaj = (tx, k, kl) => { const e = document.createElement('span'); e.textContent = tx; if (kl) e.className = kl; e.style.animationDelay = k + 's'; T.append(e); };
    for (const q of zd) { dodaj(q, slowa ? Math.max(0.4, OD + slowa[nr] - 0.3) : kiedy); nr += q.trim().split(' ').length; kiedy += Math.max(1.1, q.length * 0.042); }
    if (slowa) { kiedy = OD + DLUGOSC_GLOSU[nazwa]; senGlosy.push(setTimeout(() => glos(nazwa), OD * 1000)); }
    if (s.szept) { kiedy = slowa ? kiedy + 0.8 : Math.max(kiedy, 5); dodaj('„' + s.szept + '”', kiedy, 'szept'); if (maGlos('sen-szept')) senGlosy.push(setTimeout(() => { const a = glos('sen-szept'); if (a) a.volume *= 0.75; }, kiedy * 1000)); kiedy += maGlos('sen-szept') ? DLUGOSC_GLOSU['sen-szept'] + 0.4 : 1 + (slowa ? 0.6 : 0); }
    const ile = Math.max(7, kiedy + 1.9); $('ekran-snu').style.setProperty('--sen', ile + 's'); pokaz('ekran-snu', true); senT = performance.now(); gra.senEkran = { t0: senT, czas: ile * 1000 }; senKoniec = setTimeout(zbudz, ile * 1000);
  }
  setInterval(() => { if (gra.sen && !senKoniec) pokazSen(gra.sen); }, 80);
  const przerwijSen = e => { if (!senKoniec) return; e.preventDefault(); e.stopImmediatePropagation(); if (performance.now() - senT > 700) zbudz(); };
  addEventListener('keydown', przerwijSen, true); $('ekran-snu').addEventListener('pointerdown', przerwijSen);
  // v506 (R2 §3.2): wybór z dwoma odpowiedziami (księga Wiedźmy). Gra stoi, dopóki nie wybierzesz.
  let decyzjaPokazana = null, glosDecyzji = null;
  const OBRAZ_DECYZJI = { kon: 'przedmioty/kon', miska: 'przedmioty/moneta', ksiega: 'wiedzma-bagna-portret', czolno: 'przedmioty/sakiewka', kupcy: 'przedmioty/moneta' };   // v634: reszta to twarz Najemnika
  function pokazDecyzje() {
    const W = daneDecyzji(gra); if (!W) return;
    { const o = $('obraz-decyzji'), q = OBRAZ_DECYZJI[gra.decyzja] || 'portret'; o.src = `grafika/${q}.webp`; o.className = /portret/.test(q) ? 'twarz' : ''; skalaOkien(); }   // v634
    $('tytul-decyzji').textContent = W.tytul; $('tekst-decyzji').textContent = W.tekst;
    if (maGlos(GLOSY_MYSLI[W.tekst])) glosDecyzji = glos(GLOSY_MYSLI[W.tekst]);   // v824: opis wyboru czyta bohater, jeśli jest nagranie
    const ak = $('opcje-decyzji'); ak.textContent = '';
    W.opcje.forEach((o, n) => { const b = document.createElement('button'), jest = opcjaDostepna(gra, o); b.type = 'button'; b.className = n ? 'glowny' : 'drugi'; b.textContent = o.napis;
      if (o.dopisek) { const m = document.createElement('small'); m.textContent = o.dopisek; b.append(m); }   // v721
      if (!jest) { b.disabled = true; b.className = 'drugi zgaszona'; const m = document.createElement('small'); m.textContent = o.zgaszona || ''; b.append(m); }   // v631: widać, że ślady miały znaczenie
      b.addEventListener('click', () => { if (wybierzDecyzje(gra, n)) { if (glosDecyzji && glosDecyzji === aktualnyGlos()) uciszGlos(); glosDecyzji = null; decyzjaPokazana = null; pokaz('ekran-decyzji', false); } }); ak.append(b); });
    { const L = ak.querySelectorAll('button'); L[gra.decyzja === 'nastawienie' ? L.length - 1 : 0].focus(); }   // v786: spacja trzymana przy siadaniu nie wybiera nastawienia sama
  }
  setInterval(() => { const F = !!gra.kamien && (gra.kamien.film || 0) > 0.3; if (document.body.classList.contains('film') !== F) document.body.classList.toggle('film', F);   // v631: scena przy kamieniu bez pasków
    if ((gra.decyzja || null) !== decyzjaPokazana) { decyzjaPokazana = gra.decyzja || null; pokaz('ekran-decyzji', !!decyzjaPokazana); if (decyzjaPokazana) pokazDecyzje(); } }, 100);
  addEventListener('keydown', e => { if (!gra.rozmowa || !['pytania', 'wybor'].includes(gra.rozmowa.etap) || $('ekran-rozmowy').hidden) return;   // v505: 1–8 wybiera pytanie
    const n = /^[1-9]$/.test(e.key) ? +e.key - 1 : -1, p = pytaniaRozmowy(gra)[n]; if (p && zadajPytanie(gra, p.id)) { e.preventDefault(); pokazRozmowe(); } });
  { const im = $('portret-wiedzmy'), brak = () => { im.hidden = true; }; im.addEventListener('error', brak); if (im.complete && !im.naturalWidth) brak(); }   // portret przyjdzie od Patryka
  // v602 (SKLEP_EKONOMIA §2B): olej i wywar to jedna z dwóch rzeczy na noc
  const zajmie = id => { const l = przygotowania(gra); return l.includes(id) ? '' : zdazyPrzygotowac(gra, id) ? `Zajmie jedną z dwóch rzeczy na tę noc (masz ${l.length} z ${PRZED_ZMROKIEM.ile}).` : `Na tę noc zrobiłeś już dwie rzeczy: ${l.map(x => PRZED_ZMROKIEM.nazwy[x]).join(' i ')}.`; };
  let stolPokazany = false, ofiara = [];   // v599: trofea położone na rytuał, gdy kosztuje więcej niż jedno
  // v658 (Sal: „to też trzeba jakoś wzbogacić wizualnie”): duże okno jak u Handlarza. U góry pasek Skazy z podglądem (co zrobi wywar albo rytuał) i dwa romby „na tę noc”.
  // Trofeum na rytuał najpierw kładzie się na stole (można zdjąć), dopiero „Odpraw” je zabiera: wcześniej jedno kliknięcie od razu zjadało trofeum bossa.
  // v781: w oknie Stołu i osełki widać obóz z tej mapy (na Kurhanie z tej nocy), a nie podwórko z Polany; bez wpisu zostaje podwórko z index.html
  const oknoMapy = co => { const o = (ROZDZIAL.grafika.okna || {})[co]; return o ? `url("grafika/ui/${o.replace('#', NOC_KURHANU)}.webp")` : ''; };
  function pokazStol() {
    document.querySelector('#ekran-stolu .karta').style.backgroundImage = oknoMapy('stol');
    const lista = $('przepisy'), W = (tag, kl, tx) => { const e = document.createElement(tag); if (kl) e.className = kl; if (tx) e.textContent = tx; return e; };
    lista.textContent = '';
    const skaza = Math.max(0, Math.min(1, gra.przemiana || 0)), prz = przygotowania(gra), obraz = id => { const i = W('img'); i.src = `grafika/przedmioty/${id}.webp`; i.alt = ''; return i; };
    const gora = W('div', 'licznik-skazy caly'), tor = W('div', 'tor-skazy'), pelny = W('i'), pod = W('i', 'podglad'), ile = W('b', '', `${Math.round(skaza * 100)}%`), noc = W('span', 'na-noc');
    pelny.style.width = `${skaza * 100}%`; tor.append(pelny, pod, ...SKAZA_PROGI.progi.map(p => { const s = W('s'); s.style.left = `${p * 100}%`; return s; }));
    noc.append('Na tę noc', ...Array.from({ length: PRZED_ZMROKIEM.ile }, (_, i) => W('i', i < prz.length ? 'zajete' : ''))); noc.title = prz.length ? `Na tę noc: ${prz.map(x => PRZED_ZMROKIEM.nazwy[x]).join(' i ')}.` : 'Przed nocą zdążysz zrobić dwie rzeczy.';
    gora.append(W('span', '', 'Skaza'), tor, ile, noc); lista.append(gora);
    const podglad = (d, zmiana) => { if (!zmiana) return;
      d.addEventListener('pointerenter', () => { const cel = Math.max(0, Math.min(1, skaza + zmiana)); pod.className = `podglad ${zmiana > 0 ? 'wiecej' : 'mniej'}`; pod.style.left = `${Math.min(skaza, cel) * 100}%`; pod.style.width = `${Math.abs(cel - skaza) * 100}%`; ile.textContent = `${Math.round(skaza * 100)}% → ${Math.round(cel * 100)}%`; });
      d.addEventListener('pointerleave', () => { pod.className = 'podglad'; ile.textContent = `${Math.round(skaza * 100)}%`; }); };
    const karta = (ikona, nazwa, opis) => { const d = W('div', 'przepis towar'), im = obraz(ikona), t = W('strong', '', nazwa); im.className = 'obraz'; d.append(im, t, W('p', 'opis', opis)); lista.append(d); return d; };
    const teraz = wywarSkazy(gra), zdazy = zdazyPrzygotowac(gra, 'wywar');
    for (const Q of WYWARY_SKAZY) {
      const wypity = teraz && teraz.id === Q.id, d = karta(IKONY_WYWAROW[Q.id] || 'napar', Q.nazwa, Q.opis);
      d.querySelector('strong').append(W('span', 'skaza-plus', wypity ? 'Działa do świtu' : `Skaza +${Math.round(Q.skaza * 100)}%`));
      if (!wypity) d.title = teraz ? 'Tej nocy działa już inny wywar.' : zdazy ? 'Zajmie jedną z dwóch rzeczy na tę noc.' : 'Na tę noc zrobiłeś już dwie rzeczy.';
      const b = W('button', 'drugi', wypity ? 'Wypity' : 'Wypij'); b.type = 'button'; b.disabled = !mozeWypicWywar(gra, Q.id); b.addEventListener('click', () => { if (wypijWywar(gra, Q.id)) pokazStol(); }); d.append(b); if (!b.disabled) podglad(d, Q.skaza);
    }
    {   // v540 (E0.8b, Sal 20 XII): rytuał oczyszczenia za dowolne trofeum. v599: każdy kolejny tej nocy o jedno trofeum więcej
      const tr = trofeaWPlecaku(gra), kr = kosztRytualu(gra), d = karta('karta-klatwa', 'Rytuał oczyszczenia', skaza <= 0 ? 'Nie masz czego wypalać.' : !tr.length ? 'Potrzebujesz trofeum z bossa albo elity.' : `Oddajesz ${kr} ${kr === 1 ? 'trofeum' : kr < 5 ? 'trofea' : 'trofeów'}.`);
      d.classList.add('caly'); d.title = 'Każdy następny rytuał tej nocy kosztuje o jedno trofeum więcej.'; d.querySelector('.opis').append(W('span', 'skaza-minus', `Skaza −${Math.round(SKAZA_PROGI.rytual * 100)}%`));
      ofiara = ofiara.filter((id, i) => (gra.plecak[id] || 0) > ofiara.slice(0, i).filter(x => x === id).length).slice(0, kr);
      const r = W('div', 'rytual'), moze = mozeRytual(gra);
      for (const id of tr) { const zost = gra.plecak[id] - ofiara.filter(x => x === id).length, b = W('button', 'trofeum'); b.type = 'button'; b.title = `Połóż: ${PRZEDMIOTY[id].nazwa}`; b.append(obraz(id), W('span', '', String(zost))); b.disabled = !moze || zost <= 0 || ofiara.length >= kr; b.addEventListener('click', () => { ofiara.push(id); pokazStol(); }); r.append(b); }
      if (tr.length && moze) r.append(W('i', 'strzalka'));
      if (moze) for (let i = 0; i < kr; i++) { const id = ofiara[i], b = W('button', 'trofeum miejsce'); b.type = 'button'; b.disabled = !id; if (id) { b.append(obraz(id)); b.title = `Zabierz: ${PRZEDMIOTY[id].nazwa}`; b.addEventListener('click', () => { ofiara.splice(i, 1); pokazStol(); }); } r.append(b); }
      const o = W('button', 'drugi', 'Odpraw'); o.type = 'button'; o.disabled = !moze || ofiara.length < kr; o.addEventListener('click', () => { if (rytualOczyszczenia(gra, ofiara)) ofiara = []; pokazStol(); }); r.append(o); d.append(r); if (moze) podglad(d, -SKAZA_PROGI.rytual);
    }
    lista.append(W('p', 'tytul-dzialu', 'Z trofeów, na zawsze'));
    for (const r of STOL.filter(x => !x.kowal)) {   // v509: klinga, talizman i przełomy u Kowala
      const poz = gra.trwale[r.id] || 0, k = kosztStolu(gra, r), d = karta(Object.keys(r.koszt)[0], r.nazwa, r.opis), st = W('span', 'stopnie'); st.append(...Array.from({ length: r.max }, (_, i) => W('i', i < poz ? 'jest' : ''))); d.querySelector('strong').append(st);
      const pr = W('div', 'rytual'); if (poz < r.max) { const c = W('div', 'cena-trofea'); for (const id in k) { const ma = gra.plecak[id] || 0, s = W('span', ma >= k[id] ? 'jest' : ''); s.title = PRZEDMIOTY[id].nazwa; s.append(obraz(id), `${Math.min(ma, 99)}/${k[id]}`); c.append(s); } pr.append(c); }
      const b = W('button', 'drugi', poz < r.max ? 'Zrób' : 'Zrobione'); b.type = 'button'; b.disabled = !mozeZrobic(gra, r); b.addEventListener('click', () => { if (zrobNaStole(gra, r.id)) pokazStol(); }); pr.append(b); d.append(pr);
    }
  }
  const IKONY_WYWAROW = { 'wywar-oddech': 'oddech', 'wywar-parowanie': 'sila' };
  $('zamknij-stol-x').addEventListener('click', () => { gra.stol = false; });
  addEventListener('keydown', e => { if (gra.stol && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); gra.stol = false; } }, true);
  $('odejdz-od-stolu').addEventListener('click', () => { gra.stol = false; });

  // Handlarz (27 XI): przy drodze między falami. Gra stoi, dopóki nie odejdziesz.
  let handelPokazany = false;
  const grosze = n => `${n} ${n === 1 ? 'moneta' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'monety' : 'monet'}`   // Patryk, 27 XI 12:36: „nie grosze, tylko monety”;
  function towar(ikona, nazwa, opis, przycisk, mozna, naKlik, krotko) {   // v657: krotko: jedno zdanie na tabliczce; całość w dymku, „Masz 1 z 3” jako licznik przy ikonie, brak monet na czerwono
    const d = document.createElement('div'); d.className = 'przepis';
    const t = document.createElement('strong'); const cN = /^(.*: )(\d+ monet\S*)$/.exec(nazwa); if (cN) { const s = document.createElement('span'); s.className = 'cena cena-m'; s.textContent = cN[2]; t.append(cN[1], s); } else { t.textContent = nazwa; if (/monet/.test(nazwa)) t.classList.add('cena-m'); }   // plan naprawczy (Paczka 2): moneta przy cenie
    const o = document.createElement('p'); o.className = 'opis'; opis = opis.trim(); o.textContent = krotko ?? pierwsze(opis); { const r = zdania(opis).filter(z => !o.textContent.includes(z) && !(ikona && /^Masz \d+ z \d+\.$/.test(z))); if (r.length) d.title = r.join('\n'); }   /* v688: dymek mówi tylko to, czego nie ma na karcie */
    if (/Brakuje: /.test(opis) || (cN && !/^Sprzedaj/.test(przycisk) && parseInt(cN[2], 10) > gra.grosze)) t.classList.add('za-drogo'); const lc = /Masz (\d+) z (\d+)\./.exec(opis);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'drugi'; b.textContent = przycisk; b.disabled = !mozna;
    b.addEventListener('click', () => { if (naKlik()) { pokazHandel(); hud.aktualizuj(gra, 0); } });
    if (ikona) { d.classList.add('towar'); ikona.className = 'obraz'; d.append(ikona); if (lc) { const l = document.createElement('span'); l.className = 'licznik'; l.textContent = `${lc[1]}/${lc[2]}`; d.append(l); } }   // duża ikona po lewej (arkusz Gemini, 27 XI)
    if (/^(Zastaw na|Wszystkie części)/.test(nazwa)) d.classList.add('caly');   // v634: przez całą tablicę
    d.append(t, b, o); return d;
  }
  function naglowek(tekst) { const h = document.createElement('p'); h.className = 'naglowek'; h.textContent = tekst; const d = document.createElement('div'); d.className = 'przepis'; d.style.background = 'none'; d.style.border = '0'; d.style.padding = '0'; d.append(h); return d; }
  // v196 (krok 4–5): zakładki Kupujesz / Kowal / Sprzedajesz. Kowal: trzy linie sprzętu po trzy poziomy (na Kurhanie ostrze i pancerz do piątego), za monety i łup.
  let zakladka = 'kup';
  const IKONY_SPRZETU = { ostrze: 'ostrze', pancerz: 'pancerz', pas: 'pas' };
  function brakuje(k) {
    const b = []; if (gra.grosze < k.cena) b.push(`${k.cena - gra.grosze} ${k.cena - gra.grosze === 1 ? 'monety' : 'monet'}`);
    for (const l in k.lup || {}) { const r = k.lup[l] - (gra.plecak[l] || 0); if (r > 0) b.push(`${PRZEDMIOTY[l].nazwa.toLowerCase()} ×${r}`); }
    return b.length ? `Brakuje: ${b.join(', ')}.` : '';
  }
  const cenaZLupem = k => [grosze(k.cena), ...Object.keys(k.lup || {}).map(l => `${PRZEDMIOTY[l].nazwa.toLowerCase()} ×${k.lup[l]} (masz ${gra.plecak[l] || 0})`)].join(' + ');
  // audyt_v348 (01_Polana Paczka 3.1): podgląd nowego bohatera 2H w oknie Plecaka (NAJEMNIK) i u Kowala
  function sylwetka() {
    const d = document.createElement('div'); d.className = 'sylwetka';
    const bron = gra.ekw && gra.ekw.bron, poswiata = bron === 'klinga-z-kopca' ? 'drop-shadow(0 0 8px rgba(150,60,200,.9))' : bron === 'miecz-wedrowca' ? 'drop-shadow(0 0 8px rgba(150,190,230,.85))' : bron === 'dwureczny-kata' ? 'brightness(.9) contrast(1.12)' : '';
    const im = document.createElement('img');
    im.src = 'grafika/bohater-nowy-podglad.png';
    im.alt = 'Najemnik';
    if (poswiata) im.style.filter = poswiata;
    d.append(im);
    return d;
  }
  // v509 (paczka 3 cz. 2): to samo okno dla Starca (gra.handel === true), Kowala w obozie Kurhanu ('kowal') i osełki przy ognisku ('oselka')
  const warsztat = () => typeof gra.handel === 'string' ? gra.handel : null;
  function ustawWarsztat() {
    stylPyta = null; sprzetPyta = null;   // v606, v790
    for (const [k, v] of [['starzec', true], ['kuznia', !!warsztat()], ['oselka', warsztat() === 'oselka']]) $('ekran-handlarza').classList.toggle(k, v); $('szyldy').hidden = !!warsztat(); document.querySelector('#ekran-handlarza .karta').style.backgroundImage = warsztat() === 'oselka' ? oknoMapy('oselka') : ''; skalaOkien();   // v634; v644: Kowal w swojej kuźni; v651: osełka na podwórku przy ognisku
    const w = warsztat(), im = document.querySelector('#ekran-handlarza .handlarz-glowa img'), h = document.querySelector('#ekran-handlarza .handlarz-glowa h2');
    if (h) h.textContent = w === 'kowal' ? 'Kowal z karawany' : w === 'oselka' ? 'Osełka i kowadło' : 'Handlarz';
    if (im) { const src = w === 'kowal' ? 'grafika/ui/kowal-popiersie.webp' : w === 'oselka' ? 'grafika/kowal-kowadlo.webp' : 'grafika/ui/handlarz-popiersie.webp'; if (!im.src.endsWith(src)) im.src = src; }
    const rk = w === 'kowal' && (ROZDZIAL.kowal.reakcje || []).find(q => !gra.poszlaki.includes(q.flaga) && spelnia(gra, q.gdy)); if (rk) gra.poszlaki.push(rk.flaga);   // v627 (ECHA_SNY_WYBORY §5): każda reakcja raz
    $('slowa-handlarza').textContent = rk ? `Kowal ociera ręce o fartuch. „${rk.t}”` : w === 'kowal' ? 'Kowal ociera ręce o fartuch. „Pokaż, co przyniosłeś. Trofea biorę, śmieci nie.”'
      : w === 'oselka' ? `${ROZDZIAL.kowal.styl ? 'Ostrze, kolczugę i styl miecza zrobisz sam. Resztę trofeów' : 'Ostrze i kolczugę poprawisz sam. Trofea bossów'} zanieś Kowalowi.`
      : HANDLARZ.powitania[(gra.handlarz.wizyty - 1) % HANDLARZ.powitania.length];
  }
  // v634: okna rysowane przez Atiego mają stały rozmiar i powiększają się razem z ekranem
  function skalaOkien() { document.querySelector('#ekran-stolu .karta').style.zoom = document.querySelector('#ekran-handlarza .karta').style.zoom = String(Math.min(innerWidth / 1344, innerHeight / 756, 2.2)); document.querySelector('#ekran-decyzji .karta').style.zoom = String(Math.min(innerWidth / 1100, innerHeight / 700, 2)); document.querySelector('#ekran-rozmowy .karta').style.zoom = String(Math.min(innerWidth / 1100, innerHeight / 800, 2)); document.querySelector('#ekran-konca .karta').style.zoom = String(Math.min(innerWidth / 1060, innerHeight / 660, 2)); }
  addEventListener('resize', skalaOkien); skalaOkien();
  let stylPyta = null;   // v606
  let sprzetPyta = null;   // v790
  function pokazWarsztat(lista) {
    const kowal = warsztat() === 'kowal';   // v657: sylwetka i zdanie o sprzęcie znikły, liczy się lista
    for (const id in SPRZET) {
      const L = SPRZET[id], poz = gra.sprzet[id] || 0, k = kosztSprzetu(gra, id);
      const ik = document.createElement('img'); ik.src = `grafika/przedmioty/${IKONY_SPRZETU[id]}.webp`; ik.alt = '';
      const teraz = poz ? `Masz: ${L.poziomy[poz - 1].opis}` : '';
      const opis = k ? `${k.opis} ${brakuje(k)} ${teraz}`.trim() : `${teraz} Więcej się nie da.`;
      lista.append((towar(ik, `${L.nazwa} ${'●'.repeat(poz)}${'○'.repeat(L.poziomy.length - poz)}${k ? `: ${cenaZLupem(k)}` : ''}`, opis, k ? 'Zrób' : 'Gotowe', mozeKupicSprzet(gra, id), () => kupSprzet(gra, id))));
    }
    if (ROZDZIAL.kowal.styl) {                                            // v606: jeden z dwóch, na zawsze, więc pyta dwa razy
      const S = STYL_MIECZA, st = stylMiecza(gra), tr = trofeumNaStyl(gra); lista.append(naglowek('Styl miecza: jeden z dwóch, na zawsze'));
      for (const o of S.opcje) { const mam = st && o.id === 'styl-' + st, pyta = stylPyta === o.id && mozeStyl(gra), ik = document.createElement('img'); ik.src = `grafika/przedmioty/${o.id}.webp`; ik.alt = '';
        const brak = [gra.grosze < S.cena ? `${S.cena - gra.grosze} monet` : '', tr ? '' : 'trofeum po Wiedźmie albo Rycerzu'].filter(Boolean).join(' i ');
        lista.append(towar(ik, `${o.nazwa}${st ? '' : `: ${grosze(S.cena)} + ${tr ? PRZEDMIOTY[tr].nazwa.toLowerCase() : 'trofeum'} ×1`}`, `${o.opis} ${st ? (mam ? 'Tak kuty jest Twój miecz.' : 'Miecz ma już drugi styl.') : brak ? `Brakuje: ${brak}.` : pyta ? 'Drugiego już nie wybierzesz.' : ''}`.trim(), mam ? 'Masz' : pyta ? 'Na pewno' : 'Wybierz', mozeStyl(gra), () => { if (stylPyta !== o.id) { stylPyta = o.id; return true; } stylPyta = null; return wybierzStyl(gra, o.id); })); }
    }
    if (!kowal) return;
    if (jestOkuwka()) {                                                   // v607
      const n = okuwka(gra), m = OKUWKA.ceny.length, c = OKUWKA.ceny[n], ik = document.createElement('img'); ik.src = 'grafika/przedmioty/okuwka.webp'; ik.alt = '';
      lista.append(towar(ik, `Srebrna okuwka ${'●'.repeat(n)}${'○'.repeat(m - n)}${c ? `: ${grosze(c)}` : ''}`, `Srebro wtopione w ostrze. Każde wtopienie: cięcia o ${Math.round(OKUWKA.cios * 100)}% mocniejsze dla potworów z grobów i dla Wędrowca.${n ? ` Masz ${Math.round(OKUWKA.cios * 100 * n)}%.` : ''}${c && gra.grosze < c ? ` ${brakuje({ cena: c })}` : ''}`, c ? 'Wtop' : 'Gotowe', mozeOkuwka(gra), () => wtopSrebro(gra)));
    }
    if (ROZDZIAL.kowal.przekuj) {                                         // E0.3be. v274: rękojeść ze skrzyni → miecz rycerza
      const P2 = LUP_SPRZETU.przekuj, E = EKWIPUNEK[P2.w], ik = document.createElement('img'); ik.src = `grafika/przedmioty/${P2.lup}.webp`; ik.alt = '';
      const ma = (gra.plecak[P2.lup] || 0) > 0, juz = gra.rzeczy.includes(P2.w) || Object.values(gra.ekw).includes(P2.w);
      lista.append(towar(ik, `Przekuj w ${E.nazwa}: ${grosze(P2.cena)} i rękojeść`, juz ? 'Już go masz.' : `${opisSprzetu(E)} ${ma ? '' : 'Potrzebna rękojeść rycerskiego miecza (leży w jednej ze skrzyń).'}`.trim(), juz ? 'Masz' : 'Przekuj', mozePrzekuc(gra), () => przekuj(gra)));
    }
    for (const prz of [false, true]) {                                    // v509: klinga i talizman ze Stołu, potem przełomy za trofea
      const R = STOL.filter(r => r.kowal && !!r.przelom === prz && (!r.wycofany || gra.trwale[r.id])); if (!R.length) continue;
      lista.append(naglowek(prz ? 'Przełomy za trofea bossów' : 'Z łupów, na stałe'));
      for (const r of R) {
        const poz = gra.trwale[r.id] || 0, k = { cena: r.cena || 0, lup: kosztStolu(gra, r) }, ik = document.createElement('img'); ik.src = `grafika/przedmioty/${Object.keys(r.koszt)[0]}.webp`; ik.alt = '';
        const gotowe = poz >= r.max, nazwa = `${r.nazwa}${r.max > 1 ? ` ${'●'.repeat(poz)}${'○'.repeat(r.max - poz)}` : ''}${gotowe ? '' : `: ${r.cena ? cenaZLupem(k) : Object.keys(k.lup).map(l => `${PRZEDMIOTY[l].nazwa.toLowerCase()} ×${k.lup[l]}`).join(' + ')}`}`;
        lista.append(towar(ik, nazwa, gotowe ? `${r.opis} Zrobione.` : `${r.opis} ${brakuje(k)}`.trim(), gotowe ? 'Gotowe' : 'Zrób', mozeZrobic(gra, r), () => zrobNaStole(gra, r.id)));
      }
    }
  }
  function pokazHandel() {
    $('grosze').textContent = `W sakiewce: ${grosze(gra.grosze)}`;
    const lista = $('towary'); lista.textContent = '';
    if (warsztat()) { pokazWarsztat(lista); return; }
    if (zakladka === 'kowal') zakladka = 'kup';
    const pasek = $('szyldy'); pasek.textContent = '';
    for (const [id, nazwa] of [['kup', 'Kupujesz'], ['sprzedaj', 'Sprzedajesz']]) {   // v509: Kowal osobno (Kurhan), osełka przy ognisku
      const b = document.createElement('button'); b.type = 'button'; b.className = 'szyld'; b.textContent = nazwa; b.setAttribute('aria-pressed', String(zakladka === id));
      b.addEventListener('click', () => { zakladka = id; pokazHandel(); }); pasek.append(b);
    }
    { const Z = zamowienie(gra), M = HANDLARZ.zamowienie; if (Z) { const k = document.createElement('p'); k.className = 'komunikat-handlu zamowienie'; k.textContent = Z.ile < M.ile ? `„Dziś biorę ${PRZEDMIOTY[Z.id].zam}. Płacę podwójnie, najwyżej za trzy sztuki.”${Z.ile ? ` Wziął już ${Z.ile} z ${M.ile}.` : ''}` : '„Tyle mi wystarczy. Reszta już po zwykłej cenie.”'; lista.append(k); } }   // v790: zamówienie Starca
    if (gra.zakup) {   // v281 (plan 1.4): co się stało z kupionym sprzętem
      const E = EKWIPUNEK[gra.zakup.id], k = document.createElement('p'); k.className = 'komunikat-handlu';
      k.textContent = gra.zakup.zalozony ? `Założono: ${E.nazwa}. Poprzednie leży w plecaku.` : `${E.nazwa} w plecaku. Wymaga: ${wymogTekst(gra.zakup.id)} (masz ${wymogMasz(gra.zakup.id)}).`;
      lista.append(k); gra.zakup = null;
    }
    if (zakladka === 'kup' && stanZastawu(gra) === 'wygrany') {   // v609: noc bez upadku: Starzec oddaje zastaw i jedną rzecz z wozu
      const Z = HANDLARZ.zastaw, ram = document.createElement('div'), h = document.createElement('p'), sz = document.createElement('div'), sam = document.createElement('button'); ram.className = 'zastaw-wygrany'; h.className = 'zastaw-tytul'; sz.className = 'zastaw-rzeczy';
      h.textContent = `Przeżyłeś noc bez upadku. Starzec oddaje ${grosze(Z.kwota)} i jedną rzecz z wozu. Wybierz:`;
      for (const r of rzeczyZaZastaw(gra)) { const [rodz, id] = r.id.includes(':') ? r.id.split(':') : ['', r.id], E = rodz === 'sprzet' ? EKWIPUNEK[id] : null, R = rodz === 'rzut' ? HANDLARZ.rzuty[id] : null;
        const n = E ? E.nazwa : R ? `${R.nazwa}${R.paczka > 1 ? ` (${R.paczka})` : ''}` : { mikstura: 'Mikstura', masc: 'Maść z żywicy', odtrutka: 'Odtrutka z bandażem', piolun: 'Gorzki piołun', sidla: 'Sidła', dzwonek: 'Dzwonek na sznurku' }[id] || id;
        const w = document.createElement('button'), im = document.createElement('img'), t = document.createElement('span'); w.type = 'button'; w.className = 'drugi'; im.src = `grafika/przedmioty/${E ? E.ikona : id}.webp`; im.alt = ''; t.textContent = n; w.title = E ? opisSprzetu(E) : R ? R.opis : ''; w.append(im, t);
        w.addEventListener('click', () => { if (odbierzZastaw(gra, r.id)) { pokazHandel(); hud.aktualizuj(gra, 0); } }); sz.append(w); }
      sam.type = 'button'; sam.className = 'drugi zastaw-sam'; sam.textContent = 'Biorę same monety'; sam.addEventListener('click', () => { if (odbierzZastaw(gra, null)) { pokazHandel(); hud.aktualizuj(gra, 0); } });
      ram.append(h, sz, sam); lista.append(ram);
    }
    if (zakladka === 'kup' && gra.faza === 'wstep' && stanZastawu(gra) !== 'wygrany') {   // v609: zastaw przed nocą
      const Z = HANDLARZ.zastaw, st = stanZastawu(gra), ik = document.createElement('img'); ik.src = 'grafika/przedmioty/zastaw.webp'; ik.alt = '';
      lista.append(towar(ik, `Zastaw na tę noc: ${grosze(Z.kwota)}`, st ? 'Leży u Starca. Dożyj świtu bez upadku i odbierz go rano razem z rzeczą z wozu.' : `Rzecz z wozu wybierzesz sam, wartą do ${Z.rzeczDo} monet. Upadniesz: przepada.`, st ? 'Zostawiony' : 'Zostaw', mozeZastaw(gra), () => dajZastaw(gra), st ? 'Leży u Starca.' : 'Dożyj świtu bez upadku, a odda monety i dorzuci rzecz z wozu. Upadniesz: przepada.'));
    }
    if (zakladka === 'kup') {
      if (gra.faza === 'przerwa' || gra.faza === 'wstep') { pasek.firstChild.title = gra.faza === 'wstep' ? 'Przed nocą taniej. Między falami Starzec weźmie o jedną trzecią więcej.' : 'W nocy Starzec bierze o jedną trzecią więcej.'; }   // v600
      for (const id of ROZDZIAL.handel.sprzet ? gra.sklepSprzet : []) {                  // v274: dwa przedmioty starca na tę noc. E0.3z: handel.sprzet w pliku rozdziału
        const E = EKWIPUNEK[id], ik = document.createElement('img'); ik.src = `grafika/przedmioty/${E.ikona}.webp`; ik.alt = '';
        const d = towar(ik, `${E.nazwa}: ${grosze(cenaStarca(gra, cenaSprzetu(id)))}`, `${opisSprzetu(E)} ${porownanie(E)}`, 'Kup', mozeKupicSprzetStarca(gra, id), () => kupSprzetStarca(gra, id), `${opisCech(E)}.`);
        if (!spelniaWymog(gra, id)) { const w = document.createElement('p'); w.className = 'opis wymog'; w.textContent = `Wymaga: ${wymogTekst(id)}`; w.title = `Masz ${wymogMasz(id)}. Kupione trafi do plecaka, założysz po dodaniu punktów.`; d.append(w); }   // v281 (plan 1.4)
        d.classList.add('rzadkosc'); d.style.setProperty('--rz', RZADKOSC[E.rz].kolor); lista.append(d);
      }
      const mi = document.createElement('img'); mi.src = 'grafika/przedmioty/mikstura.webp'; mi.alt = '';
      const mx = maxMikstur(gra), pelno = gra.bohater.mikstury >= mx;
      lista.append(towar(mi, `Mikstura: ${grosze(cenaMikstury(gra))}`, pelno ? `Masz ${gra.bohater.mikstury}, więcej nie uniesiesz.` : `Leczy ${Math.round(leczyMikstura(gra))} (${etykieta('mikstura')}). Masz ${gra.bohater.mikstury} z ${mx}.${gra.faza === 'przerwa' ? ' Każda kolejna tej nocy jest droższa.' : ''}`, 'Kup', mozeKupic(gra), () => kupMiksture(gra)));
      { const M = HANDLARZ.masc, ma = gra.plecak.masc || 0, zi = gra.plecak.ziele || 0, ik = document.createElement('img'); ik.src = 'grafika/przedmioty/masc.webp'; ik.alt = '';   // v600: maść z żywicy, za monety albo za ziele
        const d = towar(ik, `Maść z żywicy: ${grosze(cenaStarca(gra, M.cena))}`, ma >= M.max ? `Masz ${ma}, więcej nie weźmiesz.` : `Leczy ${M.leczy}, tylko w ciszy między falami, najwyżej ${M.naNoc} razy na noc. Masz ${ma} z ${M.max}.`, 'Kup', mozeKupicMasc(gra), () => kupMasc(gra), ma >= M.max ? undefined : `Leczy ${M.leczy} między falami.`);
        if (zi > 0) { const z = document.createElement('button'); z.type = 'button'; z.className = 'drugi za-ziele'; z.textContent = `Za ${M.ziele} wiązki ziela (masz ${zi})`; z.disabled = !mozeKupicMasc(gra, true); z.addEventListener('click', () => { if (kupMasc(gra, true)) { pokazHandel(); hud.aktualizuj(gra, 0); } }); d.append(z); }
        lista.append(d); }
      if (ROZDZIAL.handel.dzwonek) { const ik = document.createElement('img'); ik.src = 'grafika/przedmioty/dzwonek.webp'; ik.alt = '';   // v603: jedna sztuka, tylko na Polanie
        lista.append(towar(ik, `Dzwonek na sznurku: ${grosze(cenaStarca(gra, HANDLARZ.dzwonek.cena))}`, maDzwonek(gra) ? 'Masz go przy sobie.' : `${PRZEDMIOTY.dzwonek.opis} Jedna sztuka, dalej już go nie kupisz.`, maDzwonek(gra) ? 'Kupiony' : 'Kup', mozeKupicDzwonek(gra), () => kupDzwonek(gra))); }
      if (ROZDZIAL.handel.latarnia) { const ik = document.createElement('img'); ik.src = 'grafika/przedmioty/latarnia-ogien.webp'; ik.alt = '';   // v605: jedna sztuka, tylko na Bagnie
        lista.append(towar(ik, `Latarnia z błędnym ogniem: ${grosze(cenaStarca(gra, HANDLARZ.latarnia.cena))}`, maLatarnie(gra) ? 'Masz ją przy sobie.' : `${PRZEDMIOTY['latarnia-ogien'].opis} Jedna sztuka, dalej już jej nie kupisz.`, maLatarnie(gra) ? 'Kupiona' : 'Kup', mozeKupicLatarnie(gra), () => kupLatarnie(gra))); }
      if (ROZDZIAL.handel.pekniety) { const ik = document.createElement('img'), T = PRZEDMIOTY['pekniety-talizman'], ma = maPekniety(gra), byl = !!gra.trwale.pekniety; ik.src = 'grafika/przedmioty/pekniety-talizman.webp'; ik.alt = '';   // v608: jedna sztuka, tylko na Kurhanie
        lista.append(towar(ik, `${T.nazwa}: ${grosze(cenaStarca(gra, HANDLARZ.talizman.cena))}`, ma ? `Masz go przy sobie. ${T.opis}` : byl ? 'Rozpadł się w proch. Drugiego nie ma.' : `${T.opis} Jedna sztuka. Gdy pęknie, nie wraca nawet po przegranej nocy.`, ma ? 'Kupiony' : byl ? 'Przepadł' : 'Kup', mozeKupicPekniety(gra), () => kupPekniety(gra))); }
      if (ROZDZIAL.handel.podszewka) { const ma = maPodszewke(gra), ik = document.createElement('img'); ik.src = 'grafika/przedmioty/podszewka.webp'; ik.alt = '';   // v791
        lista.append(towar(ik, `Gruba podszewka: ${grosze(cenaStarca(gra, HANDLARZ.podszewka.cena))}`, ma ? 'Wszyta. Zostaje do końca tego rozdziału.' : 'Pierwszy cios w każdej fali rani o połowę lżej. Zostaje do końca tego rozdziału.', ma ? 'Wszyta' : 'Kup', mozeKupicPodszewke(gra), () => kupPodszewke(gra))); }
      if (ROZDZIAL.handel.sidla) { const M = HANDLARZ.sidla, ma = gra.plecak.sidla || 0, st = sidlaStoja(gra).length, ik = document.createElement('img'), k = gra.ksiega && gra.ksiega.miejsca.includes('sidla') ? klawPola('sidla') : ''; ik.src = 'grafika/przedmioty/sidla.webp'; ik.alt = '';   // v604
        lista.append(towar(ik, `Sidła: ${grosze(cenaStarca(gra, M.cena))}`, ma + st >= M.max ? `${st ? `Stoją ${st}, w plecaku ${ma}.` : `Masz ${ma}.`} Więcej niż dwóch nie rozstawisz.` : `${PRZEDMIOTY.sidla.opis} Rozstawiasz przed falą tam, gdzie stoisz${gra.dotyk ? '' : k ? `: ${k} albo z plecaka` : ', z plecaka'}. ${zajmie('sidla')}`, 'Kup', mozeKupicSidla(gra), () => kupSidla(gra))); }
      const od = HANDLARZ.odtrutka, oi = document.createElement('img'); oi.src = 'grafika/przedmioty/odtrutka.webp'; oi.alt = '';
      lista.append(towar(oi, `Odtrutka z bandażem: ${grosze(cenaStarca(gra, od.cena))}`, `${gra.dotyk ? 'Przycisk obok mikstury' : etykieta('odtrutka')}: zmywa truciznę, wyrywa z chwytu topielca, leczy ${od.leczy} i przez ${od.chroni} s chroni przed kałużami. Masz ${gra.odtrutki || 0} z ${od.max}.`, 'Kup', mozeKupicOdtrutke(gra), () => kupOdtrutke(gra), `Zmywa truciznę, wyrywa z chwytu, leczy ${od.leczy}.`));
      for (const id in HANDLARZ.rzuty) {                                  // v262: bomba i noże (Kurhan)
        const R = HANDLARZ.rzuty[id], ma = (gra.rzuty && gra.rzuty[id]) || 0, ik = document.createElement('img'); ik.src = `grafika/przedmioty/${id}.webp`; ik.alt = '';
        const pelno = ma + R.paczka > R.max, klaw = gra.dotyk ? 'Przycisk nad odtrutką' : klawPola(id);
        lista.append(towar(ik, `${R.nazwa}${R.paczka > 1 ? ` (${R.paczka})` : ''}: ${grosze(cenaStarca(gra, R.cena))}`, pelno ? `Masz ${ma}, więcej nie uniesiesz.` : `${klaw}: ${R.opis} Masz ${ma} z ${R.max}.`, 'Kup', mozeKupicRzut(gra, id), () => kupRzut(gra, id), pelno ? undefined : pierwsze(R.opis)));
      }
      { const pi = document.createElement('img'); pi.src = 'grafika/przedmioty/piolun.webp'; pi.alt = ''; const ma = gra.plecak.piolun || 0;   /* v311 + audyt_v348 */
        lista.append(towar(pi, `Gorzki piołun: ${grosze(cenaStarca(gra, PIOLUN.cena))}`, ma >= PIOLUN.max ? `Masz ${ma}, więcej nie trzeba.` : `Zapal z plecaka lub przy ognisku (${etykieta('akcja')}): zbija Skazę o ${Math.round(SKAZA_PROGI.piolun * 100)}%. Masz ${ma} z ${PIOLUN.max}.`, 'Kup', mozeKupicPiolun(gra), () => kupPiolun(gra), ma >= PIOLUN.max ? undefined : `Zbija Skazę o ${Math.round(SKAZA_PROGI.piolun * 100)}%.`)); }
      for (const t of HANDLARZ.towary) {
        const ma = t.olej ? olejNaOstrzu(gra) === t.id : t.napoj ? !!(gra.napoj && gra.napoj[t.id]) : !!gra[t.id];
        const ik = document.createElement('img'); ik.src = `grafika/przedmioty/${t.ikona || t.id}.webp`; ik.alt = '';   // v612: każdy olej ma swoją ikonę (Ati)   // ikony z arkusza Gemini (27 XI) i Antigravity (1 XII)
        const k = { cena: cenaStarca(gra, t.cena), lup: t.lup };
        lista.append(towar(ik, `${t.nazwa}: ${cenaZLupem(k)}`, ma ? (t.olej ? 'Na ostrzu do świtu.' : t.napoj ? 'Już masz. Działa do końca następnej fali.' : 'Już masz.') : `${t.opis}${t.olej && olejNaOstrzu(gra) ? ' Zmyje olej, który masz teraz na ostrzu.' : ''} ${t.olej ? zajmie('olej') + ' ' : ''}${brakuje(k)}`.trim(), 'Kup', mozeKupicTowar(gra, t.id), () => kupTowar(gra, t.id)));
      }
      if (ROZDZIAL.handel.talizmany) {                                    // E0.3be. v255: talizmany Kurhanu (ikony od Atiego), zostają na następne gry
        const ma = wczytajTalizmany().ma;
        for (const id in TALIZMANY) {
          const t = TALIZMANY[id]; if (!t.cena) continue;
          const ik = document.createElement('img'); ik.src = `grafika/przedmioty/tal-${id}.webp`; ik.alt = '';
          const juz = ma.includes(id), k = { cena: cenaStarca(gra, t.cena), lup: t.lup };
          lista.append(towar(ik, `${t.nazwa}: ${cenaZLupem(k)}`, juz ? `Już masz. Talizmany zmieniasz w plecaku (${etykieta('plecak')}).` : `Talizman. ${t.opis} ${brakuje(k)}`.trim(), juz ? 'Masz' : 'Kup', mozeKupicTalizman(gra, id), () => kupTalizman(gra, id)));
        }
      }
    } else if (zakladka === 'kowal') {
      const gora = document.createElement('div'); gora.className = 'kowal-gora';
      const p = document.createElement('p'); p.className = 'pusto'; p.textContent = 'Sprzęt zostaje z tobą w kolejnych rozdziałach. Każdy poziom widać na tobie.';
      gora.append(sylwetka(), p); lista.append(gora);
      for (const id in SPRZET) {
        const L = SPRZET[id], poz = gra.sprzet[id] || 0, k = kosztSprzetu(gra, id);
        const ik = document.createElement('img'); ik.src = `grafika/przedmioty/${IKONY_SPRZETU[id]}.webp`; ik.alt = '';
        const teraz = poz ? `Masz: ${L.poziomy[poz - 1].opis}` : 'Jeszcze nic.';
        const opis = k ? `${teraz} Dalej: ${k.opis} ${brakuje(k)}`.trim() : `${teraz} Więcej nie zrobi.`;
        lista.append(towar(ik, `${L.nazwa} ${'●'.repeat(poz)}${'○'.repeat(L.poziomy.length - poz)}${k ? `: ${cenaZLupem(k)}` : ''}`, opis, k ? 'Zrób' : 'Gotowe', mozeKupicSprzet(gra, id), () => kupSprzet(gra, id)));
      }
      if (ROZDZIAL.kowal.przekuj) {                                       // E0.3be. v274: rękojeść ze skrzyni → miecz rycerza
        const P2 = LUP_SPRZETU.przekuj, E = EKWIPUNEK[P2.w], ik = document.createElement('img'); ik.src = `grafika/przedmioty/${P2.lup}.webp`; ik.alt = '';
        const ma = (gra.plecak[P2.lup] || 0) > 0, juz = gra.rzeczy.includes(P2.w) || Object.values(gra.ekw).includes(P2.w);
        lista.append(towar(ik, `Przekuj w ${E.nazwa}: ${grosze(P2.cena)} i rękojeść`, juz ? 'Już go masz.' : `${opisSprzetu(E)} ${ma ? '' : 'Potrzebna rękojeść rycerskiego miecza (leży w jednej ze skrzyń).'}`.trim(), juz ? 'Masz' : 'Przekuj', mozePrzekuc(gra), () => przekuj(gra)));
      }
    } else {
      let cos = false;
      { const L = lupNaSprzedaz(gra), suma = L.reduce((x, id) => x + zaIle(gra, id, gra.plecak[id]), 0);   // v295 (plan 2.8)
        if (L.length > 1) { const im = document.createElement('img'); im.src = `grafika/przedmioty/${L[0]}.webp`; im.alt = '';
          lista.append(towar(im, `Wszystkie części: ${grosze(suma)}`, 'Sprzedaje jednym kliknięciem wszystkie części z listy poniżej poza zielem. Trofea są pod kłódką i zostają.', 'Sprzedaj wszystkie części', true, () => sprzedajWszystko(gra), 'Bez ziela i trofeów.')); } }   // v499 (paczka 3)
      for (const id of Object.keys(PRZEDMIOTY).filter(x => PRZEDMIOTY[x].cena && !PRZEDMIOTY[x].wazny && !PRZEDMIOTY[x].trofeum)) {   // v255: także łup Kurhanu; v499: bez trofeów
        const ile = gra.plecak[id] || 0; if (!ile) continue; cos = true;
        const pr = PRZEDMIOTY[id], im = document.createElement('img'); im.src = `grafika/przedmioty/${id}.webp`; im.alt = '';
        const dz = towar(im, `${pr.nazwa} ×${ile}: ${grosze(zaIle(gra, id))}`, id === 'ziele' ? (ROZDZIAL.id === 'kurhan' ? `Trzy wiązki Starzec zamieni też na maść (zakładka Kupujesz).` : 'Z ziela kocioł robi mikstury, a starzec olej na ostrze.') : pr.naHandel ? `${pr.opis} Kowal tego nie potrzebuje.` : 'Osełka i Kowal też to biorą na lepszy sprzęt. Sprzedanego już nie odkupisz.', 'Sprzedaj', true, () => sprzedaj(gra, id)); lista.append(dz);
        if (id === 'ziele' && ile > 1 && ROZDZIAL.id === 'kurhan') { const w = document.createElement('button'); w.type = 'button'; w.className = 'drugi za-ziele'; w.textContent = `Sprzedaj całe ziele: ${grosze(ile * cenaSkupu(id))}`; w.addEventListener('click', () => { while (sprzedaj(gra, id)); pokazHandel(); hud.aktualizuj(gra, 0); }); dz.append(w); }   // v608: po Bagnie zostaje go dużo
      }
      for (const id of sprzetNaSprzedaz(gra)) {                          // v790: zbędny sprzęt z plecaka; drugie kliknięcie potwierdza
        const E = EKWIPUNEK[id], pyta = sprzetPyta === id, ik = document.createElement('img'); ik.src = `grafika/przedmioty/${E.ikona}.webp`; ik.alt = ''; cos = true;
        const d = towar(ik, `${E.nazwa}: ${grosze(cenaSkupuSprzetu(id))}`, `${opisSprzetu(E)} ${porownanie(E)}`, pyta ? 'Sprzedaj na pewno' : 'Sprzedaj', true, () => { if (!pyta) { sprzetPyta = id; return true; } sprzetPyta = null; return sprzedajSprzet(gra, id); }, `${opisCech(E)}.`);
        d.classList.add('rzadkosc'); d.style.setProperty('--rz', RZADKOSC[E.rz].kolor); lista.append(d);
      }
      const skl = Object.keys(PRZEDMIOTY).filter(x => (PRZEDMIOTY[x].skladnik || PRZEDMIOTY[x].trofeum) && gra.plecak[x]);   // v281 (plan 1.5): składniki osobno; v499: trofea pod kłódką
      if (skl.length) {
        const h = document.createElement('p'); h.className = 'komunikat-handlu'; h.textContent = 'Do Kowala i na Stół'; h.title = 'Trofeów, składników i założonego sprzętu się nie sprzedaje.'; lista.append(h);
        for (const id of skl) { const pr = PRZEDMIOTY[id], im = document.createElement('img'); im.src = `grafika/przedmioty/${id}.webp`; im.alt = '';
          const d = towar(im, `${pr.trofeum ? '🔒 ' : ''}${pr.nazwa} ×${gra.plecak[id]}`, pr.trofeum ? `Trofeum z ${pr.z === 'rycerz' ? 'rycerza' : pr.z === 'wiedzma' ? 'wiedźmy' : pr.z === 'kolos' ? 'kolosa' : 'posągu'}. ${pr.skladnik || 'Klucz do Kowala i Stołu, nie do sprzedania.'}` : pr.skladnik, pr.trofeum ? 'Trofeum' : 'Składnik', false, () => false);
          if (pr.trofeum) d.classList.add('trofeum'); lista.append(d); }
      }
      if (!cos) { const p = document.createElement('p'); p.className = 'pusto'; p.textContent = ROZDZIAL.handel.nicNaSprzedaz; lista.append(p); }
    }
  }
  // v295 (plan 2.14): wyjście do menu z pauzy; drugie kliknięcie potwierdza, bo postęp tej nocy przepada
  // v649: „Raport z próby” w pauzie i F2 w grze (zaznacza miejsce, w którym coś jest nie tak)
  { const b = $('raport-proby'), znak = $('znak-proby'); let gasi = 0;
    if (!PROBA) b.hidden = true;
    b.addEventListener('click', () => { const n = pobierzRaport(gra); b.textContent = 'Zapisany w pobranych'; b.title = n; setTimeout(() => { b.textContent = 'Raport z próby'; }, 2500); });
    addEventListener('keydown', e => { if (e.key !== 'F2' || e.repeat || !zaczeta) return; const n = zaznaczMiejsce(gra); if (!n) return; e.preventDefault(); znak.textContent = `Miejsce ${n} zapisane w raporcie`; znak.hidden = false; clearTimeout(gasi); gasi = setTimeout(() => { znak.hidden = true; }, 1800); }, true); }
  { const b = $('wyjdz-do-menu'); let pewny = 0;
    if (b) b.addEventListener('click', () => { if (performance.now() - pewny < 4000) { location.reload(); return; } pewny = performance.now(); b.textContent = 'Na pewno? Ta noc przepadnie. Kliknij jeszcze raz';
      setTimeout(() => { if (performance.now() - pewny >= 3900) b.textContent = 'Wyjdź do menu'; }, 4000); }); }
  $('odejdz-od-handlarza').addEventListener('click', () => odejdzOdHandlarza(gra));
  $('zamknij-handlarza-x').addEventListener('click', () => odejdzOdHandlarza(gra));   // v272
  addEventListener('contextmenu', e => e.preventDefault());   // v272 (Ati z nagrania 03:57): prawy przycisk nigdzie w grze nie otwiera menu przeglądarki
  addEventListener('keydown', e => { if (gra.handel && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); odejdzOdHandlarza(gra); } }, true);

  // rzeczy zostają między grami: zapis, gdy coś przybędzie

  // Kartka z dziennika rycerza: gra stoi, dopóki jej nie schowasz (przycisk, E, Enter, spacja albo Esc).
  let kartkaPokazana = null;
  function pokazKartke() {
    if (gra.czytana === kartkaPokazana) return; kartkaPokazana = gra.czytana;
    pokaz('ekran-kartki', gra.czytana !== null);
    if (gra.czytana === null) return;
    $('tekst-kartki').textContent = KARTKI[gra.czytana].tekst;
    $('nr-kartki').textContent = `Kartka ${gra.czytana + 1} z ${KARTKI.length}`;
  }
  const schowaj = () => { zamknijKartke(gra); pokazKartke(); if (kartkaZPlecaka) { kartkaZPlecaka = false; pokaz('ekran-plecaka', true); } };
  $('schowaj-kartke').addEventListener('click', schowaj);
  addEventListener('keydown', e => {
    if (gra.czytana === null || !(['e', 'enter', ' ', 'escape'].includes(e.key.toLowerCase()) || to(e, 'akcja'))) return;
    e.preventDefault(); e.stopImmediatePropagation(); schowaj();
  }, true);
  // Wezwij falę teraz (28 XI, Jozz: „opcja skipnięcia czekania na falę”): cisza skraca się do rogu, 5 s przed falą
  const pominCisze = () => { if ($('pomin-cisze').hidden) return; gra.pominCisze = true; pokaz('pomin-cisze', false); };
  $('pomin-cisze').addEventListener('click', e => { e.stopPropagation(); pominCisze(); $('pomin-cisze').blur(); });
  addEventListener('keydown', e => { if (to(e, 'fala') && !e.repeat) pominCisze(); });
  addEventListener('keydown', e => { if (to(e, 'bron') && !e.repeat && zaczeta && !pauza && gra.czytana === null) gra.klawiszMiecz = true; });   // v755: sam ruch bohatera, zasad walki nie zmienia
  // Wybór ulepszenia po fali: trzy karty, gra stoi, dopóki nie wybierzesz (walka.js, wybierzUlepszenie).
  let wyborPokazany = null;
  const BLOKADA_WYBORU = 1200;
  function pokazWybor() {
    const klucz = gra.wybor ? gra.wybor.join() : null;
    if (klucz === wyborPokazany) return; wyborPokazany = klucz;
    pokaz('ekran-wyboru', !!gra.wybor);
    if (!gra.wybor) return;
    const lista = $('karty-wyboru'); lista.textContent = '';
    for (const id of gra.wybor) {
      const pakt = PAKTY.find(x => x.id === id), u = pakt || ULEPSZENIA.find(x => x.id === id), b = document.createElement('button');
      b.type = 'button'; b.className = 'wybor-karta' + (pakt ? ' pakt' : '');
      const h = document.createElement('strong'); h.textContent = u.nazwa; const p = document.createElement('span'); p.textContent = u.opis;
      b.append(h, p);
      if (pakt) { const c = document.createElement('em'); c.textContent = `Pakt z klątwą: +${Math.round(PAKT.przemiana * 100)}% przemiany`; b.append(c); }
      b.addEventListener('click', () => { if (b.disabled) return; wybierzUlepszenie(gra, id); pokazWybor(); });
      b.disabled = true; lista.append(b);
    }
    // 28 XI (Jozz: „ekran ulepszeń powinien przez sekundę nie przyjmować żadnych kliknięć”; klikał atak tam, gdzie wyskoczyło okno,
    // i brał ulepszenie w 0,1 s). Przez BLOKADA_WYBORU ms karty są przygaszone i nie da się ich kliknąć.
    setTimeout(() => { for (const b of lista.querySelectorAll('.wybor-karta')) b.disabled = false; }, BLOKADA_WYBORU);
  }
  // v281 (plan 1.1, nagranie „cała gra 1”: bohater nie wiedział, jak wyjść z bagna): w wędrówce, gdy cel zadania jest poza ekranem,
  // przy krawędzi ekranu świeci strzałka w jego stronę. Cel bierze się z dziennika (pierwsze główne zadanie z miejscem).
  // v603: dzwonek na sznurku: przy brzegu ekranu kołysze się dzwonek po stronie, z której idzie następna grupa
  const DZW = $('dzwonki');
  function znakiDzwonka() {
    const l = pauza || (gra.faza !== 'walka' && gra.faza !== 'przerwa') ? [] : (gra.dzwonki || []).filter(d => d.t > 0 && (gra.faza === 'walka' || d.wypatrzone)).slice(-3), e = window.__ekran;
    while (DZW.children.length < 3) { const d = document.createElement('div'); d.hidden = true; d.innerHTML = '<i></i><img src="grafika/przedmioty/dzwonek.webp" alt="">'; DZW.append(d); }
    for (let i = 0; i < 3; i++) { const el = DZW.children[i], d = l[i]; el.hidden = !d || !e; if (el.hidden) continue; if (el.classList.contains('wypatrzone') !== !!d.wypatrzone) { el.classList.toggle('wypatrzone', !!d.wypatrzone); el.lastChild.src = `grafika/przedmioty/${d.wypatrzone ? 'pazur' : 'dzwonek'}.webp`; }   // v716: strona fali znana z odkryć
      const bx = e.ox + gra.bohater.x * e.zz, by = e.oy + gra.bohater.y * e.zz, k = Math.atan2(e.oy + d.y * e.zz - by, e.ox + d.x * e.zz - bx), c = Math.cos(k), s = Math.sin(k);
      const x = Math.min(innerWidth - 60, Math.max(60, bx + c * innerWidth * 0.36)), y = Math.min(innerHeight - 110, Math.max(90, by + s * innerHeight * 0.36));
      el.style.transform = `translate(${x}px, ${y}px)`; el.style.opacity = Math.min(1, d.t * 2.5); el.firstChild.style.transform = `rotate(${k}rad)`; }
  }
  let celStrzalki = null, celStrzalkiT = 0;
  function strzalkaCelu(dt) {
    const el = $('strzalka-celu'), e = window.__ekran;
    if (pauza || gra.faza !== 'wedrowka' || !e) { el.hidden = true; return; }
    celStrzalkiT -= dt;
    if (celStrzalkiT <= 0) { celStrzalkiT = 0.5; const z = dziennik(gra, false).zadania.find(q => !q.dodatkowe && !q.czeka && q.gdzie); celStrzalki = z ? z.gdzie : null; }
    if (!celStrzalki) { el.hidden = true; return; }
    const vw = innerWidth, vh = innerHeight, sx = e.ox + celStrzalki.x * e.zz, sy = e.oy + celStrzalki.y * e.zz, m = 60;
    if (sx > m && sx < vw - m && sy > m && sy < vh - m) { el.hidden = true; return; }
    const cx = vw / 2, cy = vh / 2, dx = sx - cx, dy = sy - cy, k = Math.min((vw / 2 - m) / Math.abs(dx || 1e-6), (vh / 2 - m) / Math.abs(dy || 1e-6));
    el.hidden = false; el.style.transform = `translate(${cx + dx * k}px, ${cy + dy * k}px) rotate(${Math.atan2(dy, dx)}rad)`;
  }
  requestAnimationFrame(klatka);
}

start();

// plan 2.11 (Ati, Patryk): zamiast białych dymków przeglądarki własny ciemny dymek w stylu gry, dla każdego elementu z title
{
  const d = document.createElement('div'); d.id = 'dymek-gry'; d.hidden = true;
  d.style.cssText = 'white-space:pre-line;position:fixed;z-index:9999;pointer-events:none;box-sizing:border-box;max-width:300px;padding:5px 9px;background:rgba(14,10,8,.94);border:1px solid #6b5436;border-radius:4px;color:#e8dcc0;font:14px/1.3 var(--font-tekst);box-shadow:0 4px 14px rgba(0,0,0,.6)';
  document.body.append(d); let nad = null;
  const przenies = el => { if (el.hasAttribute && el.hasAttribute('title')) { const t = el.getAttribute('title'); el.removeAttribute('title'); if (t) el.setAttribute('data-dymek', t); else el.removeAttribute('data-dymek'); if (el === nad && !d.hidden) d.textContent = t; } };
  for (const el of document.querySelectorAll('[title]')) przenies(el);
  new MutationObserver(m => { for (const r of m) { if (r.type === 'attributes') przenies(r.target); else for (const n of r.addedNodes) if (n.nodeType === 1) { przenies(n); for (const el of n.querySelectorAll('[title]')) przenies(el); } } })
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['title'] });
  const pokazD = (el, e) => { const t = el.getAttribute('data-dymek'); if (!t) { d.hidden = true; return; } d.textContent = t; d.hidden = false;
    d.style.maxWidth = el.matches('.przepis') ? Math.max(200, Math.min(300, el.getBoundingClientRect().width)) + 'px' : '300px';
    const r = d.getBoundingClientRect(), kt = el.matches('.przepis') ? el.getBoundingClientRect() : null; d.style.left = Math.min(innerWidth - r.width - 6, e.clientX + 14) + 'px';
    if (kt) { d.style.left = Math.max(kt.left, Math.min(kt.right - r.width, e.clientX - r.width / 2)) + 'px'; const sak = $('grosze').getBoundingClientRect(), dol = sak.height && kt.right > sak.left ? Math.min(innerHeight, sak.top) : innerHeight; d.style.top = (kt.bottom + r.height + 2 > dol ? kt.top - r.height - 2 : kt.bottom + 2) + 'px'; return; }   /* v839 (Ati): na dole listy dymek staje nad kartą, nie na „W sakiewce” */   // v683: na karcie towaru dymek staje pod nią, żeby nie zasłaniał opisu
    d.style.top = (e.clientY + 18 + r.height > innerHeight ? e.clientY - r.height - 10 : e.clientY + 18) + 'px'; };
  addEventListener('mouseover', e => { let el = e.target.closest && e.target.closest('[title],[data-dymek]');
    if (el && el.hasAttribute('title')) { if (el.title) el.setAttribute('data-dymek', el.title); el.removeAttribute('title'); }
    nad = el; if (el) pokazD(el, e); else d.hidden = true; }, true);
  addEventListener('mousemove', e => { if (nad && !d.hidden) pokazD(nad, e); }, true);
  addEventListener('mouseout', e => { if (nad && !nad.contains(e.relatedTarget)) { nad = null; d.hidden = true; } }, true);
  addEventListener('mousedown', () => { d.hidden = true; }, true);
}
