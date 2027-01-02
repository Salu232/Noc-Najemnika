// Logika walki: bohater, wrogowie, etapy nocy. Nic tu nie rysuje — rysowanie jest w rysowanie.js.
import { nazwaRzadkosci, NASTAWIENIA, BESTIARIUSZ, BESTIA_CIOS, LACZENIA, ZACHWIANIE, WATAHA, SKOK_BESTII, NIC, GORA, NAUKA, OKUWKA, STYL_MIECZA, PRZED_ZMROKIEM, LUP_FALI, powtorkaPlaci, trudnosc, ustawTrudnosc, SKAZA_PROGI, PRZELOM, STOL_OBOZ, POSZLAKI_OJCA, POSZLAKI_WEDROWCA, WYWARY_SKAZY, OLEJE, PIOLUN, UMIEJETNOSCI, MIEJSCA_KSIEGI, RZUTY_NA_PASKU, NA_PASEK, EKWIPUNEK, RZADKOSC, LUP_SPRZETU, DOSWIADCZENIE, ATRYBUTY, efektPunktow, skalaAktu, WIR, WEDROWIEC, BOHATER, TELEFON, BRONIE, DOMYSLNA_BRON, MOCNY, CIECIA, KLATWA, WROGOWIE, ETAPY, NOC, CHATA_ODPOCZYNEK, TOTEM, LUP, OGIEN, OSLONA_OGNIA, ULEPSZENIA, DARY_NOCY, KARTKI, KARTKA, PRZEMIANA, WSTEP, PRZEDMIOTY, STOL, STOL_NA_POLANIE, HANDLARZ, GROSZE, PORTAL, ZIOLA, LATARNIA, DARY, ROZMOWA_WIEDZMY, SPRZET, PAKTY, PAKT, ZAR_OGNISKA, TALIZMANY, MIEJSCA_TALIZMANOW } from './dane.js';
import { szalGhuli, padlGhul, ruchMocy, ladujeBestia, niciGuslarzy, pekaNic, odbijKule, falaKolosa, celujePiesc, faleZiemi, wbitePiesci, falaZwalila } from './moce.js';   // v671
import { glebia, WNETRZA, MIEJSCA_SWIEC, strefaChatyWiedzmy, START, LAWKI, CHATA, odDrogi, odDrogiPolnoc, KAMIEN_RYT, wWodzie, MOSTEK, STRUMYK, DROGA_SZER, OGNISKO, TOTEMY, STOS_DREWNA, MIEJSCA, DROGA, MIEJSCE_HANDLARZA, ROZDZIAL, wIzbie, zderzenia, punktWMgle, BAGNO, wPlytkiej, punktZWody, KARTKA_START, LATARNIE, punktNaWyspie, WYSPY, CHATA_WIEDZMY, wGlebokiej, dlaBohatera, PROG_BOHATERA, wIzbieWiedzmy, SZER, WYS, drogaPotwora, KURHAN, NOC_KURHANU, WEJSCIE_KOPCA, OBOZY, SEKRETY, ROMB, KRYPTA_STAN, ZNIKNIETE_SEKRETY } from './swiat.js';
import { URNY, ZNAKI, URNA_R, STREFY, SARKOFAGI, KWESTIA_FALI, wStrefie, SKRZYNIA_KAPLICY, LEZACY_WOSKOWY, KRATA, SPAWN_PRZEWEZENIE, SPAWN_KONDUKT_1, SPAWN_KONDUKT_2, KR_SCHODY_DOL } from './krypta.js';
import { pojedynkuje, POJEDYNEK, zacznijCiecieW, wybierzCiecieW, krokCieciaW, znaCiecie, postawa, krazenie, sparowany, odbija, zwieraja, krokZwarcia, krokCofania } from './pojedynek.js';   // v594
import { miejscePomyslu, zacznijPomysl, dajRole, ruchPomyslu } from './pomysly-fal.js';   // v642: zasady fal Kurhanu
import { krokWnetrz } from './wnetrza.js'; import { krokEcha } from './echa.js';   // v624: echa jednej nocy
import { KAMIEN_LICZBY, nakarmiony, scenaKamienia, przyKamieniu, trzymaFale, zapomnijKamien, kamienDoWalki, celWedrowca, krokKamienia, startWalki, mowaBossa, celeKamienia, zranKamien, walkaKamienia, poWygranej, dzienKamienia } from './kamien.js';   // v631: scena przy kamieniu
import { GLOSY_MYSLI, DLUGOSC_GLOSU } from './glosy-slowa.js';   // v253: długość nagranych kwestii rozmowy
// E0.4b (17 XII): każdy łup kładziony na ziemię idzie tędy: ten sam push co wcześniej plus zdarzenie lup_wypadl (tylko powiadomienie, nic w grze nie zmienia)
// v840 (Sal, Bagno: „itemy leżą na wodzie i nie da się zebrać”): bohater nie wchodzi do wody, więc rzecz, która spadła na wodę albo na
// ląd, do którego nie ma dojścia, ląduje na najbliższym suchym miejscu, gdzie da się stanąć. Na mapach bez wysp nic nie zmienia.
function naSuchym(l) {
  if (!WODA || glebia(l.x, l.y) < -0.05 && dlaBohatera(l) && !wIzbieWiedzmy(l)) return l;
  const da = (x, y) => { if (glebia(x, y) > -0.12 || !dlaBohatera({ x, y }) || wIzbieWiedzmy({ x, y })) return false; const q = { x, y, mimoKlina: true }; zderzenia(q, 14, false, PROG_BOHATERA); return Math.hypot(q.x - x, q.y - y) < 1.5; };
  for (let r = 8, k0 = Math.random() * 6.28; r < 900; r += r < 200 ? 8 : 24) { const n = Math.min(48, 12 + (r >> 3)); for (let i = 0; i < n; i++) { const k = k0 + i / n * Math.PI * 2, x = l.x + Math.cos(k) * r, y = l.y + Math.sin(k) * r; if (da(x, y)) { l.x = x; l.y = y; return l; } } }
  return l;
}
function lupNaZiemi(gra, l) {
  naSuchym(l); gra.lup.push(l);
  gra.zdarzenia.push({ typ: 'lup_wypadl', co: l.typ, id: l.id, x: l.x, y: l.y }); return l;
}
// audyt_v348 (Paczka 1): czytelne stałe czasów combo powiązane z CIECIA (dane.js)
export const COMBO_CZASY = {
  buforInputu: 0.28, oknoCombo: 0.25, przejscieCombo: CIECIA.lancuch,
  cios12Zamach: CIECIA.zwykle.zamach, cios12Ciecie: CIECIA.zwykle.ciecie, cios12Follow: CIECIA.zwykle.wyhamowanie,
  cios3Zamach: CIECIA.finisz.zamach, cios3Ciecie: CIECIA.finisz.ciecie, cios3Follow: CIECIA.finisz.wyhamowanie,
  hitstop: CIECIA.hitstop, smugaFadeOut: CIECIA.smugaWygasanie,
  progLadowania: 0.13,             // audyt_v348 (Paczka 1B): próg przytrzymania LPM 130 ms (szybkie kliki nie odpalają ładowania, przytrzymanie wchodzi płynnie)
  krokCiosu: 240, krokFiniszu: 220, // mikrokrok w stronę kursora: 240/8 ≈ 30 px (cios 1 i 2), finisz 220/8 ≈ 28 px (zmierzone w grze: 28–29 px)
};
// Topielce na bagnie: ile w każdej fali (wychodzą z wody, oprócz potworów z portali)
// Płytka woda na bagnie: bohater brnie wolniej, potwory też (topielec nie, to jego woda)
const BRODZI = 0.62, BRODZI_WROG = 0.72, BRODZI_STRUMYK = 0.77;
// v272: w strumyku Kurhanu (koryto ok. 90 szerokie), ale nie na mostku (droga ok. 120 od środka mostka)
// E0.3q: kod pyta o cechę mapy, a nie o rozdział. Woda płytka i głęboka jest tam, gdzie rozdział ma wyspy (dziś Bagno, rozdzialy/bagno.js),
// strumyk tam, gdzie ma strumyk (Kurhan), chata wiedźmy tam, gdzie ma jej obrys (Bagno).
const WODA = WYSPY.length > 0;
// E0.3r: rozdział bez kartek dziennika na mapie (dziś Kurhan, rozdzialy/kurhan.js) i podpowiedzi wstępu z pliku rozdziału.
const BEZ_KARTEK = !!ROZDZIAL.bezKartek, PODPOWIEDZI = ROZDZIAL.podpowiedzi || {};
// E0.3s: myśli przy przyjściu i o zmroku (klucze w WSTEP) oraz napisy rozdziału z pliku rozdziału; tekst z listą bierze ten dla bieżącej nocy (Kurhan)
const WSTEP_R = ROZDZIAL.wstep, NAPISY = ROZDZIAL.napisy, naNoc = t => Array.isArray(t) ? t[NOC_KURHANU - 1] : t;
export const wStrumyku = (p) => STRUMYK.length > 0 && wWodzie(p.x, p.y) && !(MOSTEK && Math.hypot(p.x - MOSTEK.x, p.y - MOSTEK.y) < 125 && odDrogi(p.x, p.y) < DROGA_SZER / 2 + 14);

const TAU = Math.PI * 2;
const rozn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const losuj = (a, b) => a + Math.random() * (b - a);
// Ruch w górę i w dół ekranu idzie w głąb polany, a ziemia jest spłaszczona (PERSP 0,62 w rysowanie.js), więc ten sam krok
// wyglądał na szybszy niż w bok (Patryk, 25 XI 22:24). Pion chodu bohatera i potworów razy 0,8 (nie 0,62: byłoby ociężale).
const PION = 0.8, PERSP_K = 0.62;

const CISZA_LECZENIE = 2;
// v196: sprzęt u starca, karty i talizmany
const poz = (gra, id) => (gra.sprzet && gra.sprzet[id]) || 0;
const ma = (gra, id) => gra.ulepszenia.includes(id);
const tal = (gra, id) => !!(gra.talizmany && gra.talizmany.includes(id));
// v273: atrybuty postaci (dane.js, ATRYBUTY): punkty w sile, zwinności i intelekcie
const atr = (gra, id) => (gra.atr && gra.atr[id]) || 0;
export const atrEf = (gra, id) => efektPunktow(atr(gra, id));   // E0.6a: siła punktów z malejącym zyskiem (atr = rozdane punkty, do wymogów)
// v274: cechy założonego sprzętu (dane.js, EKWIPUNEK), sumowane po slotach
export const cecha = (gra, k) => { let s = 0; const e = gra.ekw; if (e) for (const sl in e) { const p = e[sl] && EKWIPUNEK[e[sl]]; if (p && p.cechy[k]) s += p.cechy[k]; } return s; };
const zaKlatwe = gra => 1 + ATRYBUTY.intelekt.klatwa * atrEf(gra, 'intelekt') + cecha(gra, 'klatwa');
export const lekkosc = gra => Math.max(0.4, 1 - ATRYBUTY.zwinnosc.koszt * atrEf(gra, 'zwinnosc'));
export function spelniaWymog(gra, id) { const w = EKWIPUNEK[id] && EKWIPUNEK[id].wymaga; if (w) for (const a in w) if (atr(gra, a) < w[a]) return false; return true; }
export const wymogTekst = id => { const w = EKWIPUNEK[id].wymaga; return w ? Object.keys(w).map(a => `${ATRYBUTY[a].nazwa} ${w[a]}`).join(', ') : ''; };
const posiada = (gra, id) => gra.rzeczy.includes(id) || Object.values(gra.ekw).includes(id);
function poSprzecie(gra) {
  if (gra.bronStart == null) gra.bronStart = gra.bronKlucz;
  const br = gra.ekw.bron && EKWIPUNEK[gra.ekw.bron], k = br ? br.rodzaj : gra.bronStart;
  if (k !== gra.bronKlucz) ustawBron(gra, k); else zastosujBron(gra);
  const b = gra.bohater; if (b) { const m0 = b.zycieMax; b.zycieMax = maxZycia(gra); b.zycie = Math.max(1, Math.min(b.zycieMax, b.zycie + b.zycieMax - m0)); }
}
// z plecaka na slot (to, co było na slocie, wraca do plecaka)
export function zalozSprzet(gra, id) {
  const p = EKWIPUNEK[id], i = gra.rzeczy.indexOf(id); if (!p || i < 0 || !spelniaWymog(gra, id)) return false;
  gra.rzeczy.splice(i, 1); const stary = gra.ekw[p.slot]; if (stary) gra.rzeczy.push(stary);
  gra.ekw[p.slot] = id; poSprzecie(gra); gra.zdarzenia.push({ typ: 'zalozone', id }); return true;
}
export function zdejmijSprzet(gra, slot) { const id = gra.ekw[slot]; if (!id) return false; gra.ekw[slot] = null; gra.rzeczy.push(id); poSprzecie(gra); return true; }
// nowy przedmiot: do plecaka, a do pustego slotu zakłada się sam. Zwraca 'zalozony', 'slaby' (wymaga atrybutu) albo 'plecak'.
function dodajSprzet(gra, id) {
  const p = EKWIPUNEK[id]; gra.rzeczy.push(id); gra.nowyLup = [...new Set([...(gra.nowyLup || []), id])];
  if (!gra.ekw[p.slot]) return zalozSprzet(gra, id) ? 'zalozony' : 'slaby';
  return 'plecak';
}
function losujSprzet(gra, lista) {
  const l = lista.filter(id => EKWIPUNEK[id] && !posiada(gra, id) && (id !== 'klinga-z-kopca' || NOC_KURHANU >= 4)); if (!l.length) return null;
  let suma = 0; for (const id of l) suma += RZADKOSC[EKWIPUNEK[id].rz].szansa || 1;
  let x = Math.random() * suma; for (const id of l) { x -= RZADKOSC[EKWIPUNEK[id].rz].szansa || 1; if (x <= 0) return id; } return l[l.length - 1];
}
function wypadSprzetu(gra, e, placi = 1) {
  const n = e.typ.nazwa, L = LUP_SPRZETU;
  const id = L.boss[n] ? (posiada(gra, L.boss[n]) ? null : L.boss[n]) : (L.z[n] && Math.random() < (L.szansa[n] || 0) * placi ? losujSprzet(gra, L.z[n]) : null);
  // v327 (Ati): miecz wędrowca zostaje wbity w ziemię obok kamienia ze znakiem (rysowanie.js: wbity, bez snopu podskoków).
  // E0.3ad: co, przez kogo i gdzie względem kamienia w rozdzialy/kurhan.js (sprzetWbity), zamiast „czy to Kurhan”
  const SW = ROZDZIAL.sprzetWbity, wbity = SW && n === SW.kto && id === SW.id && KAMIEN_RYT;
  if (id) { const q = wbity ? { x: KAMIEN_RYT.x + SW.dx, y: KAMIEN_RYT.y + SW.dy } : { x: e.x + losuj(-30, 30), y: e.y + losuj(-10, 20) }; zderzenia(q, 16); Object.assign(q, lupNaZiemi(gra, { typ: 'sprzet', id, x: q.x, y: q.y, t: 0, trwa: true, wbity: !!wbity })); gra.zdarzenia.push({ typ: 'sprzet_wypadl', id, x: q.x, y: q.y }); }
}
function podniesSprzet(gra, l) {
  const p = EKWIPUNEK[l.id]; gra.lup.splice(gra.lup.indexOf(l), 1);
  const co = dodajSprzet(gra, l.id); gra.bohater.schyla = 0.9;
  gra.zdarzenia.push({ typ: 'podniesione', x: l.x, y: l.y, rzecz: l.id, mowi: true }, { typ: 'do_plecaka' });
  powiedz(gra, `${p.nazwa} (${nazwaRzadkosci(p).toLowerCase()}). ${co === 'zalozony' ? 'Od razu na mnie.' : co === 'slaby' ? `Jeszcze za ciężki: ${wymogTekst(l.id)}. Do plecaka.` : ((gra.ilePlecak = (gra.ilePlecak || 0) + 1) <= 2 ? 'Do plecaka (I), porównam z tym, co noszę.' : 'Do plecaka.')}`, 3);   // plan 4.4
}
// starzec: co noc dwa przedmioty (te same przy każdej wizycie tej nocy)
function towarySprzetu(gra) {
  if (!ROZDZIAL.handel.sprzet) return [];   // E0.3z: handel.sprzet w rozdzialy/kurhan.js
  let z = NOC_KURHANU * 7919 + 13; const los = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
  const l = Object.keys(EKWIPUNEK).filter(id => EKWIPUNEK[id].rz !== 'boss' && id !== 'miecz-rycerza' && id !== 'przylbica-rycerza' && !(gra && posiada(gra, id))), w = [];   // v281: bez tego, co już masz
  while (w.length < LUP_SPRZETU.starzecNaNoc && l.length) w.push(l.splice(Math.floor(los() * l.length), 1)[0]);
  return w;
}
// ---------- v275: księga umiejętności ----------
export const znaUm = (gra, id) => (gra.ksiega && gra.ksiega.znane.includes(id)) || (!!UMIEJETNOSCI[id] && !!UMIEJETNOSCI[id].dar && !!(gra.dary && gra.dary[id]));   // v280: dary bossów (Wir, Doskok)
const odnowaMn = gra => Math.max(0.4, 1 - ATRYBUTY.intelekt.wir * atrEf(gra, 'intelekt'));
export function mozeNauczyc(gra, id) { const U = UMIEJETNOSCI[id]; return !!U && !U.dar && !znaUm(gra, id) && gra.dosw.wolneKsiegi > 0 && atr(gra, U.rozdzial) >= U.prog; }
export function naucz(gra, id) {
  if (!mozeNauczyc(gra, id)) return false;
  gra.dosw.wolneKsiegi--; gra.ksiega.znane.push(id);
  if (UMIEJETNOSCI[id].aktywna) { const i = wolnePole(gra.ksiega.miejsca, id); if (i != null) gra.ksiega.miejsca[i] = id; }   // v541/v542: pierwsze wolne z 1–5
  gra.zdarzenia.push({ typ: 'naucz', id }); return true;
}
// v541/v542 (E0.9a/b, decyzje Sala 20 XII): pasek rozdzielony 5 + 3. Pola 1–5 tylko na umiejętności (kółko odnowy), pola 6–8 tylko na przedmioty z licznikiem
// (bomba, noże, trucizna, napar, mikstura, odtrutka, piołun). Klawisze bez zmian. Grad noży to umiejętność (odnowa, nie zużywa noży z plecaka).
export const POLA_UM = 5;
export const toUmiejetnosc = id => !!UMIEJETNOSCI[id];
export const pasujeDoPola = (id, i) => !id || (toUmiejetnosc(id) ? i < POLA_UM : i >= POLA_UM && i < MIEJSCA_KSIEGI);
const polaDla = id => [...Array(MIEJSCA_KSIEGI).keys()].filter(i => toUmiejetnosc(id) ? i < POLA_UM : i >= POLA_UM);
function wolnePole(m, id) { return polaDla(id).find(k => !m[k]); }
// przenosi rzeczy z nie swoich pól na wolne swoje (stary zapis, stary układ); gdy brak miejsca, zdejmuje z paska
export function uporzadkujPasek(gra) {
  const m = gra.ksiega && gra.ksiega.miejsca; if (!m) return;
  const zle = []; for (let i = 0; i < m.length; i++) if (m[i] && !pasujeDoPola(m[i], i)) { zle.push(m[i]); m[i] = null; }   // najpierw zdejmij wszystkie nie na swoim, potem rozłóż
  for (const id of zle) { const j = wolnePole(m, id); if (j != null) m[j] = id; }
}
// v614: ile sztuk rzeczy z paska masz przy sobie
export const ileNaPasku = (gra, id) => id === 'mikstura' ? gra.bohater.mikstury || 0 : id === 'odtrutka' ? gra.odtrutki || 0 : ['piolun', 'masc', 'sidla'].includes(id) ? (gra.plecak && gra.plecak[id]) || 0 : (gra.rzuty && gra.rzuty[id]) || 0;
// wkłada aktywną umiejętność pod klawisz i+1; jeśli była pod innym, zamienia je miejscami
export function wlozPod(gra, id, i) {
  if (!NA_PASEK.includes(id) && (!UMIEJETNOSCI[id] || !UMIEJETNOSCI[id].aktywna || !znaUm(gra, id))) return false;   // v305: bomba, noże i trucizna też
  if (i < 0 || i >= MIEJSCA_KSIEGI || !pasujeDoPola(id, i)) return false;   // v541/v542: umiejętność tylko 1–5, przedmiot tylko 6–8
  const m = gra.ksiega.miejsca, j = m.indexOf(id); if (j === i) { m[i] = null; return true; }   // drugi raz pod ten sam klawisz: wyjmuje
  if (j >= 0) m[j] = m[i]; m[i] = id; return true;
}
// v638: czy starczy kondycji (Miecz, Ruch) albo paska klątwy (Klątwa)
export const stacNaUm = (gra, id) => { const U = UMIEJETNOSCI[id], b = gra.bohater; return !U || (b.sila >= (U.kosztSily || 0) && b.klatwa >= (U.koszt || 0)); };
function uzyjUmiejetnosci(gra, id, w) {
  const U = UMIEJETNOSCI[id], k = gra.ksiega, b = gra.bohater;
  if ((k.odnowy[id] || 0) > 0) { gra.mrugUm = id; return; }   // v281 (plan 1.6): zamiast zdania mruga ikona z sekundami
  if (b.wChacie || b.chwyt > 0 || b.spi) return;
  if (!(b.stan === 'wolny' || (b.stan === 'cios' && (b.cios.faza === 'zamach' || b.cios.faza === 'laduje')))) { if (!b.umChce) { b.umChce = id; b.umChceT = gra.czas; } return; }   // zajęty: czeka chwilę jak cios
  if (!stacNaUm(gra, id)) { gra.mrugUm = id; if (gra.mysl.czas < 0.5) powiedz(gra, U.koszt ? `Za mało klątwy. ${U.nazwa} bierze ${U.koszt < 0.5 ? 'ćwierć' : 'pół'} paska.` : 'Za mało kondycji.', 1.5); return; }
  if (gra.sol && !['plaszcz', 'garda', 'opanowanie', 'cien'].includes(id)) peknijSol(gra);   // v791: umiejętność, która rani, łamie krąg
  let ok = true; const silaPrzed = b.sila;   // v638: umiejętność bierze dokładnie swój koszt, a nie koszt i jeszcze koszt cięć w środku
  if (id === 'szarza') {
    b.stan = 'wolny'; b.cios = null; const kat = celKat(gra, w); b.kat = kat;
    b.odrzutX += Math.cos(kat) * U.pchniecie; b.odrzutY += Math.sin(kat) * U.pchniecie * PION; b.nietykalny = Math.max(b.nietykalny, U.czas);
    const ux = Math.cos(kat), uy = Math.sin(kat);
    let zatrzymany = null;
    for (const e of gra.wrogowie) {
      if (nieDoTrafienia(e) || !gesty(e)) continue;
      const dx = e.x - b.x, dy = e.y - b.y, wzd = dx * ux + dy * uy, wpop = -dx * uy + dy * ux;
      if (wzd < -10 || wzd > U.dl + e.promien || Math.abs(wpop) > U.szer + e.promien) continue;
      // audyt_v348 (01_Polana Paczka 2 #2): Kolos i Boss są odporni na odrzut z Szarży — zatrzymują bohatera i narażają na kontrę
      const ciezkiCel = !!(e.typ.ciezki || e.typ.boss);
      gra.lamieGarde = true; zranWroga(gra, e, Math.max(1, Math.round(gra.bron.obrazenia * U.obrazenia * mnoznikCiosu(gra, e, {}) * (ciezkiCel ? 0.75 : 1))), kat + (wpop >= 0 ? 1 : -1) * Math.PI / 2, ciezkiCel ? 0 : U.odrzut, !ciezkiCel, false); wSidlach(gra, e);
      gra.lamieGarde = false;   // v478: Szarża / Doskok / Wir łamią gardę Rycerza
      if (ciezkiCel && (!zatrzymany || wzd < zatrzymany.wzd)) zatrzymany = { e, wzd };
    }
    if (zatrzymany && zatrzymany.e.typ.boss) {   // v638: na bossie szarża dobiega do niego i kończy się cięciem
      const q = Math.max(0, Math.min(1, (zatrzymany.wzd - zatrzymany.e.promien - 40) / U.dl)); b.odrzutX = ux * U.pchniecie * q; b.odrzutY = uy * U.pchniecie * q * PION;
      b.nietykalny = 0.05; zacznijCios(gra, w, false); if (b.stan === 'cios') zacznijCiecie(gra, true);
    } else if (zatrzymany) {
      b.odrzutX = -ux * 110; b.odrzutY = -uy * 110 * PION;
      b.nietykalny = 0.05;
      gra.wstrzas = Math.max(gra.wstrzas || 0, 5);
      gra.zdarzenia.push({ typ: 'blok', x: (b.x + zatrzymany.e.x) / 2, y: (b.y + zatrzymany.e.y) / 2 - 40, kat });
    } else {
      zacznijCios(gra, w, false); if (b.stan === 'cios') zacznijCiecie(gra, true);
    }
    gra.zdarzenia.push({ typ: 'kurzUniku', x: b.x, y: b.y, kat: kat + Math.PI });
    gra.zdarzenia.push({ typ: 'szarza', kat, x: b.x, y: b.y });   // v472 (#18): rysowanie pokazuje arkusz szarży i smugę
  } else if (id === 'rozplatanie') {
    b.stan = 'wolny'; b.cios = null; zacznijCios(gra, w, false);
    if (b.stan === 'cios') { b.cios.rozplata = true; zacznijCiecie(gra, true); } else ok = false;
  } else if (id === 'grad') {
    b.kat = celKat(gra, w); b.rzut = { id: 'grad', kat: b.kat, t: 0, czas: 0.66, wypusc: 0.2, od: 1, puszczony: false };   // v730 (Sal: „brakuje, jak on nimi rzuca”): najpierw zamach z filmu rzutu, noże lecą z ręki po 0,2 s
  } else if (id === 'taniec') {
    b.stan = 'wolny'; b.cios = null; b.taniec = { n: U.ciecia };
  } else if (id === 'reka') {
    let ile = 0;
    for (const e of gra.wrogowie) {
      if (nieDoTrafienia(e) || e.zycie <= 0 || Math.hypot(e.x - b.x, e.y - b.y) - e.promien > U.zasieg) continue;
      if (e.typ.boss) { e.rekaDo = gra.czas + U.czas; ile++; gra.zdarzenia.push({ typ: 'wynurza', x: e.x, y: e.y }); continue; }   // v638: bossa nie utrzymają, ale zwalnia
      e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = U.czas; e.vx = e.vy = 0; e.widac = 1; ile++; e.receDo = gra.czas + U.czas; wSidlach(gra, e);   // v715
      gra.zdarzenia.push({ typ: 'wynurza', x: e.x, y: e.y });
    }
    if (ile) gra.zdarzenia.push({ typ: 'reka_umarlych', x: b.x, y: b.y, zasieg: U.zasieg, ile });
    else { ok = false; if (gra.mysl.czas < 0.5) powiedz(gra, 'Nikogo w zasięgu rąk.', 1.2); }   // v638: kosztuje, więc na pusto nie rusza
  } else if (id === 'doskok') {                                          // v280: dar po wędrowcu
    const kat = celKat(gra, w); let cel = null, ocena = Infinity;
    for (const e of gra.wrogowie) {                                       // najbliższy w zasięgu, wrogowie przed bohaterem liczą się bliżej
      if (nieDoTrafienia(e) || e.zycie <= 0) continue; const d = Math.hypot(e.x - b.x, e.y - b.y); if (d > U.zasieg) continue;
      const o = d * (1.6 - Math.cos(Math.atan2(e.y - b.y, e.x - b.x) - kat) * 0.6); if (o < ocena) { ocena = o; cel = e; }
    }
    const kk = cel ? Math.atan2(cel.y - b.y, cel.x - b.x) : kat, dl = cel ? Math.max(0, Math.hypot(cel.x - b.x, cel.y - b.y) - (cel.promien || 16) - 26) : 200;
    b.stan = 'doskok'; b.t = 0; b.cios = null; b.blok = false; b.kolejkaAtaku = false; b.atakChce = null; b.taniec = null; b.kat = kk;
    b.doskok = { vx: Math.cos(kk) * dl / U.lot, vy: Math.sin(kk) * dl / U.lot, trafil: false };
    b.nietykalny = Math.max(b.nietykalny, U.przysiad + U.lot + U.obrot);
    gra.zdarzenia.push({ typ: 'kurzUniku', x: b.x, y: b.y, kat: kk + Math.PI });
  } else if (id === 'lancuch') {
    let z = b, skoki = U.skoki, poWodzie = false; const trafieni = new Set(), pkt = [{ x: b.x, y: b.y - 50 }];
    for (let i = 0; i < skoki; i++) {
      const mokro = naWodzie(z); if (mokro && !poWodzie) { poWodzie = true; skoki += LACZENIA.woda.skoki; }   // v715: kto stoi w wodzie, puszcza błyskawicę dalej
      let naj = null, dn = (i ? U.skok : U.zasieg) * (mokro ? LACZENIA.woda.dalej : 1);
      for (const e of gra.wrogowie) { if (nieDoTrafienia(e) || e.zycie <= 0 || trafieni.has(e)) continue; const d = Math.hypot(e.x - z.x, e.y - z.y); if (d < dn) { dn = d; naj = e; } }
      let ile = U.obrazenia;
      if (!naj && i) { ile *= U.powrot; for (const e of trafieni) { if (nieDoTrafienia(e) || e.zycie <= 0 || (e === z && trafieni.size > 1)) continue; const d = Math.hypot(e.x - z.x, e.y - z.y); if (d < dn) { dn = d; naj = e; } } }   // v638: brakuje nowych celów, wraca do trafionych
      if (!naj) break;
      trafieni.add(naj); pkt.push({ x: naj.x + (naj === z ? (i % 2 ? 26 : -26) : 0), y: naj.y - (naj === z ? 52 : 30) * naj.typ.skala });
      zranWroga(gra, naj, ile * mocBohatera(gra), Math.atan2(naj.y - z.y, naj.x - z.x), 120, true, false, true); wSidlach(gra, naj); z = naj;
    }
    if (pkt.length < 2) { ok = false; if (gra.mysl.czas < 0.5) powiedz(gra, 'Nikogo w zasięgu łańcucha.', 1.2); }
    else { gra.zdarzenia.push({ typ: 'lancuch', pkt }); if (poWodzie && pkt.length > 2) gra.zdarzenia.push({ typ: 'laczenie', co: 'woda', x: b.x, y: b.y }); }
  }
  if (!ok) { b.sila = silaPrzed; return; }
  if (U.kosztSily) { b.sila = silaPrzed; zuzyjSile(b, U.kosztSily); }
  if (U.koszt) b.klatwa = Math.max(0, b.klatwa - U.koszt);
  k.odnowy[id] = U.odnowa * odnowaMn(gra);
  gra.zdarzenia.push({ typ: 'umiejetnosc', id });
}
// v600: ceny Starca w nocy, w ciszy między falami, o jedną trzecią wyższe; przed zmrokiem i po świcie zwykłe
export const cenaStarca = (gra, cena) => gra.faza === 'przerwa' ? Math.round(cena * HANDLARZ.nocDrozej) : cena;
export const cenaSprzetu = id => RZADKOSC[EKWIPUNEK[id].rz].cena;
export function mozeKupicSprzetStarca(gra, id) { return gra.sklepSprzet.includes(id) && !posiada(gra, id) && gra.grosze >= cenaStarca(gra, cenaSprzetu(id)); }
export function kupSprzetStarca(gra, id) {
  if (!mozeKupicSprzetStarca(gra, id)) return false;
  gra.grosze -= cenaStarca(gra, cenaSprzetu(id)); gra.sklepSprzet = gra.sklepSprzet.filter(x => x !== id);
  // v281 (plan 1.4, Patryk: „kupione miecze się nie zakładają”): kupione zakłada się od razu, jeśli starcza atrybutów
  // (stare idzie do plecaka). Za słaby: do plecaka, a handlarz mówi czego brakuje.
  const w = dodajSprzet(gra, id); if (w === 'plecak' && spelniaWymog(gra, id)) zalozSprzet(gra, id);
  gra.zakup = { id, zalozony: gra.ekw[EKWIPUNEK[id].slot] === id };
  gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
// kowal przekuwa rękojeść rycerskiego miecza ze skrzyni w miecz rycerza
export function mozePrzekuc(gra) { const k = LUP_SPRZETU.przekuj; return (gra.plecak[k.lup] || 0) > 0 && gra.grosze >= k.cena && !posiada(gra, k.w); }
export function przekuj(gra) {
  if (!mozePrzekuc(gra)) return false; const k = LUP_SPRZETU.przekuj;
  gra.plecak[k.lup]--; gra.grosze -= k.cena; dodajSprzet(gra, k.w); gra.zdarzenia.push({ typ: 'ulepszenie', id: 'przekuj' }); return true;
}
// v298 (plan 3.1, Sal 4 XII 21:04): punkty księgi rzadziej: co drugi pasek, za bossa i za obejrzenie okolicy przed nocą
export function punktKsiegi(gra, za) { gra.dosw.wolneKsiegi++; const b = gra.bohater; gra.zdarzenia.push({ typ: 'punkt_ksiegi', za, x: b.x, y: b.y }); }
export const progPaska = gra => DOSWIADCZENIE.prog + DOSWIADCZENIE.przyrost * ((gra.dosw && gra.dosw.napelnienia) || 0);
export function dodajDosw(gra, ile, x, y) {
  if (!ile) return; const d = gra.dosw;
  d.pkt += ile; gra.statystyki.dosw = (gra.statystyki.dosw || 0) + ile;
  while (d.pkt >= progPaska(gra)) {
    d.pkt -= progPaska(gra); d.napelnienia++; d.wolne += DOSWIADCZENIE.punkty;
    const kp = d.napelnienia % 2 === 0 ? DOSWIADCZENIE.punktyKsiegi : 0; d.wolneKsiegi += kp;   // v298 (plan 3.1, Sal): punkt księgi co drugi pełny pasek
    const b = gra.bohater; gra.zdarzenia.push({ typ: 'pasek_pekl', x: b.x, y: b.y, poziom: d.napelnienia + 1, ksiega: kp });   // bez myśli: nie przerywa kwestii bossa
  }
}
// dodaje punkt atrybutu albo go zdejmuje (cofanie w plecaku, póki okno otwarte)
export function zmienAtrybut(gra, id, o) {
  const a = gra.atr, d = gra.dosw; if (!ATRYBUTY[id]) return false;
  if (o > 0 && d.wolne <= 0) return false;   // E0.6a: bez sufitu 10 (malejący zysk)
  if (o < 0 && a[id] <= 0) return false;
  if (o < 0 && gra.ksiega.znane.some(u => UMIEJETNOSCI[u].rozdzial === id && UMIEJETNOSCI[u].prog > a[id] - 1)) return false;   // v275: umiejętność z księgi tego wymaga
  if (o < 0 && Object.values(gra.ekw).some(x => x && EKWIPUNEK[x].wymaga && EKWIPUNEK[x].wymaga[id] > a[id] - 1)) return false;   // v274: założony sprzęt tego wymaga
  a[id] += o; d.wolne -= o;
  zastosujBron(gra);
  const b = gra.bohater, m0 = b.zycieMax; b.zycieMax = maxZycia(gra); b.zycie = Math.max(1, Math.min(b.zycieMax, b.zycie + b.zycieMax - m0));
  return true;
}
export const oslonaPancerza = p => (p >= 4 ? 0.75 : p >= 2 ? 0.85 : 1);   // v576: część ran, którą przepuszcza pancerz danego poziomu
export function maxZycia(gra) { const p = poz(gra, 'pancerz'); return BOHATER.zycie + (p >= 1 ? 25 : 0) + (p >= 3 ? 25 : 0) + (p >= 5 ? 25 : 0) + (tal(gra, 'pierscien') ? 20 : 0) + (tal(gra, 'kurhan') ? 15 : 0) + Math.round(ATRYBUTY.sila.zycie * atrEf(gra, 'sila')) + cecha(gra, 'zycie') + (nastawienie(gra).zycie || 0); }   // v255: żelazny pierścień
// Talizmany zostają w tej przeglądarce między grami (Patryk: tak). ma: zdobyte, zalozone: najwyżej MIEJSCA_TALIZMANOW.
export function wczytajTalizmany() {
  try { const z = JSON.parse(localStorage.getItem('noc-talizmany') || '{}'); const m = (z.ma || []).filter(id => TALIZMANY[id]); return { ma: m, zalozone: (z.zalozone || []).filter(id => m.includes(id)).slice(0, MIEJSCA_TALIZMANOW) }; }
  catch (e) { return { ma: [], zalozone: [] }; }
}
function zapiszTalizmany(t) { try { localStorage.setItem('noc-talizmany', JSON.stringify(t)); } catch (e) { /* bez pamięci */ } }
export function zalozTalizman(gra, id) {
  const t = wczytajTalizmany(); if (!t.ma.includes(id)) return false;
  if (t.zalozone.includes(id)) t.zalozone = t.zalozone.filter(x => x !== id);
  else if (t.zalozone.length < MIEJSCA_TALIZMANOW) t.zalozone.push(id); else return false;
  zapiszTalizmany(t); gra.talizmany = t.zalozone.slice();
  if (gra.bohater) { const b = gra.bohater, m0 = b.zycieMax; b.zycieMax = maxZycia(gra); b.zycie = Math.max(1, Math.min(b.zycieMax, b.zycie + b.zycieMax - m0)); }   // v255: pierścień
  return true;
}
function zdobadzTalizman(gra, bossNazwa, idWprost = null) {
  const id = idWprost || Object.keys(TALIZMANY).find(k => TALIZMANY[k].boss === bossNazwa); if (!id) return;
  const t = wczytajTalizmany(); if (t.ma.includes(id)) return;
  t.ma.push(id); if (t.zalozone.length < MIEJSCA_TALIZMANOW) t.zalozone.push(id);
  zapiszTalizmany(t); gra.talizmany = t.zalozone.slice(); gra.nowyTalizman = id;
  { const b = gra.bohater; if (b) { const m0 = b.zycieMax; b.zycieMax = maxZycia(gra); b.zycie = Math.min(b.zycieMax, b.zycie + b.zycieMax - m0); } }
  gra.zdarzenia.push({ typ: 'ulepszenie', id: 'talizman' });
}   // życia na sekundę w ciszy między falami (cisza trwa 24–30 s, czyli około połowy paska)

export function nowaGra(bron = DOMYSLNA_BRON) {
  if (WODA) dlaBohatera(START);                                           // siatka lądu bohatera liczy się tu, a nie w środku walki
  drogaPotwora(START, START);                                              // mapa wolnych pól dla potworów (0,1 s) też tu, a nie przy pierwszym potworze
  const gra = {
    bronKlucz: BRONIE[bron] ? bron : DOMYSLNA_BRON, bron: BRONIE[BRONIE[bron] ? bron : DOMYSLNA_BRON],
    czas: 0, zatrzymanie: 0, wstrzas: 0, mroczek: WSTEP.zmierzch,
    bohater: null, wrogowie: [], pociski: [], krew: [], iskry: [], slady: [], zdarzenia: [],
    etap: 0, faza: 'wstep', fazaCzas: NOC.przerwa, walkaCzas: 0, kolejka: [],
    wedr: ROZDZIAL.wedrowiecPrzyOgnisku ? nowyWedrowiec() : null,   // E0.3u: cecha w rozdzialy/kurhan.js. v240, v250: życie
    odkryte: [], odkryj: null,                                           // wstęp: obejrzane miejsca (swiat.js, MIEJSCA)
    mysl: { tekst: '', czas: 0 },
    drzwi: { otwarte: false, o: 0 }, drzwiW: { otwarte: false, o: 0 },   // drzwiW: chata wiedźmy na bagnie   // drzwi chaty: czy otwarte i jak daleko obrócone (0 zamknięte, 1 otwarte)
    bestie: {},   // v719: bestiariusz: ile zabitych z każdego rodzaju (0: tylko spotkany)
    statystyki: { zabici: 0, upadki: 0, parowania: 0, czas: 0, totemy: 0 },
    // cele nocy (24 XI 18:41): totemy do rozbicia, łup, gasnące ognisko, ulepszenia między falami
    totemy: TOTEMY.map((t, i) => ({ i, mgla: t.mgla, x: t.x, y: t.y, promien: t.promien, zycie: TOTEM.zycie, flash: 0, zniszczony: false })),
    latarnie: LATARNIE.map(() => ({ ogien: 0 })),                         // bagno: pochodnie na palach, 0 zgaszona, 1 świeżo zapalona
    lup: [], ogien: 1, ogienPrzygasl: false, wybor: null, ulepszenia: [], portale: [],
    handlarz: { widac: 0, pokazuje: 0, liczy: 0, blisko: false, zobaczyl: false, wizyty: 0 }, grosze: ROZDZIAL.monetyNaStart || 0, handel: false,
    zaplacone: [], zabiciFali: {}, wNocy: { mikstury: 0, rytualy: 0, masc: 0 },   // v599: za co ta noc już zapłaciła (fala → typ → ile) i co w niej drożeje
    dosw: { pkt: 0, napelnienia: 0, wolne: 0, wolneKsiegi: 0 }, atr: { sila: 0, zwinnosc: 0, intelekt: 0 },   // v273
    ekw: { helm: null, napiersnik: null, rekawice: null, buty: null, bron: null }, rzeczy: [], bronStart: null, sklepSprzet: towarySprzetu(),   // v274
    ksiega: { znane: [], miejsca: [null, null, null, null, null, 'bomba', 'noze', 'trucizna'], odnowy: {}, wirUlozony: false },   // v275 + audyt_v348 (Paczka 3.2 #1): mikstura od startu na pasku 1–6
    plecak: {},                                                               // nowa gra: pusty plecak (Patryk, 26 XI: bez zapisów, dopóki gra nie urośnie)
    dary: { ...ROZDZIAL.daryOdStartu }, kleczy: null, wirOdnowa: 0, sekrety: {},   // v254: sekrety Kurhanu: id → noc użycia   // E0.3u: daryOdStartu w rozdzialy/kurhan.js. v242 (Patryk, 3 XII 0:36): Kurhan jest po bagnie, więc Wir z bagna jest od startu
    rozmowa: null, porozmawiano: false, poszlaki: [], bicia: [], echo: null, echaWidziane: [], echaRozsypane: [], sen: null, snyWidziane: [], przyjrzane: [], decyzja: null, starzecWizyty: [], poRozmowie: [],   // v506: poszlaki (R2_BAGNO §3), wybory, wizyty Starca
             // bagno: dar od wiedźmy, pokonana wiedźma na kolanach, rozmowa z nią
    kartka: null, czytana: null, kartki: 0, przemiana: 0,   // dziennik rycerza i cena klątwy (25 XI)
    mod: { zasieg: 1, szybkosc: 1, garda: 1, oddech: 1, klatwa: 1, cialo: 1 },
    sprzet: { ostrze: 0, pancerz: 0, pas: 0 }, odtrutki: 0, rzuty: {}, lecace: [], talizmany: wczytajTalizmany().zalozone,   // v196
  };
  gra.trwale = {};
  zapiszPlecak(gra);                                                          // zdejmuje stare zapisy plecaka z przeglądarki
  zastosujTrwale(gra);
  zastosujBron(gra);
  postawBohatera(gra);
  // chata wygląda na zamieszkałą, ale nikogo w niej nie ma; pierwsza kartka leży w izbie (Patryk, 25 XI 20:35)
  // pierwsza kartka: w izbie chaty na polanie, przy progu chaty wiedźmy na bagnie
  if (!BEZ_KARTEK) { const k0 = KARTKA_START || KARTKI[0].gdzie, p0 = { x: k0.x, y: k0.y }; zderzenia(p0, 18); gra.kartka = { nr: 0, x: p0.x, y: p0.y }; }
  // wstęp: bohater przychodzi drogą z południa o zmierzchu
  // (Patryk, 26 XI 12:27: „jeszcze dalej od chaty”): na drodze przy skraju lasu, chata daleko przed nim
  // v281 (plan 1.3, Patryk: „nie zaczynałem od początku drogi tylko zaraz koło miasta”): na Kurhanie droga biegnie przez całą mapę,
  // więc 20% jej długości to już pod murami. Pierwsza noc: bohater wchodzi na mapę z dołu, kawałek przed karawaną.
  if (ROZDZIAL.przebiegKrypty) { startKrypty(gra); return gra; }   // E0.3ax: rozdział idzie salami krypty zamiast nocy (rozdzialy/krypta.js)
  const SN = ROZDZIAL.startNaDrodze;   // E0.3u: w pliku rozdziału (odDolu: piksele nad dolną krawędzią albo ulamek: część długości drogi)
  const i0 = SN.odDolu != null ? Math.max(0, DROGA.findIndex(t => t.y < WYS - SN.odDolu)) : Math.round(DROGA.length * SN.ulamek);
  const p = DROGA[i0], q = DROGA[i0 + 3];
  gra.bohater.x = p.x; gra.bohater.y = p.y; gra.bohater.kat = Math.atan2(q.y - p.y, q.x - p.x);
  if (NOC_KURHANU > 1) { const s0 = { x: START.x + 60, y: START.y + 160 }; zderzenia(s0, 18); gra.bohater.x = s0.x; gra.bohater.y = s0.y; gra.bohater.kat = -Math.PI / 2; }   // v231: kolejna noc Kurhanu: bohater dochodzi do obozu
  // v479 (Sal: „żebym mógł od razu bić bossa”): ?boss w adresie — od razu noc i fala z bossem (ostatni etap), bez zmierzchu i wcześniejszych fal
  if (typeof location !== 'undefined' && new URLSearchParams(location.search).has('boss') && ETAPY.some(E => E.grupy.some(g => g.z && g.z.includes('boss')))) {
    gra.etap = ETAPY.findIndex(E => E.grupy.some(g => g.z && g.z.includes('boss')));
    gra.faza = 'przerwa'; gra.fazaCzas = NOC.ostrzezenie + 1.5; gra.mroczek = mrokNocy(gra); gra.zachod = 1;
    const s0 = { x: OGNISKO.x + 40, y: OGNISKO.y + 70 }; zderzenia(s0, 18); gra.bohater.x = s0.x; gra.bohater.y = s0.y;
    return gra;
  }
  gra.podpowiedzZa = WSTEP.pierwszaPodpowiedz;
  powiedz(gra, (WSTEP_R.przyjscieNoce && WSTEP[WSTEP_R.przyjscieNoce][NOC_KURHANU]) || WSTEP[WSTEP_R.przyjscie], 6);
  return gra;
}

function postawBohatera(gra) {
  gra.bohater = {
    x: START.x, y: START.y, promien: BOHATER.promien,
    zycie: maxZycia(gra), zycieMax: maxZycia(gra), smuga: 0, smugaCzas: 0,
    sila: BOHATER.sila, odnowaZa: 0,
    kat: -Math.PI / 2, stan: 'wolny', t: 0, trwanie: 0,
    cios: null, strona: 1, rozped: 0, seriaCzas: 0, kolejkaAtaku: false,
    blok: false, blokOd: -9, nietykalny: 0, unikKat: 0,
    odrzutX: 0, odrzutY: 0, chod: 0, idzie: false, flash: 0,
    klatwa: KLATWA.start, klatwaUderzyla: false,
    wChacie: false, spi: false,     // w izbie chaty (cisza stoi, leczy się); śpi na posłaniu: niewidoczny, nietykalny
    mikstury: gra.bohater ? gra.bohater.mikstury : Math.min(LUP.max, LUP.start + ((gra.trwale && gra.trwale.helm) || 0)), drewno: false,
  };
}

// Do 26 XI plecak i ulepszenia ze stołu zostawały między grami. Teraz trwają jedną grę; zapis postaci przyjdzie, gdy gra urośnie.
// v272 (Patryk 4 XII 1:06: „po pokonaniu pójść drogą tak jak było w polanie”, Ati: Bagno → drogą → Kurhan): po wiedźmie bohater
// wraca groblą na południe, na suchy ląd; na dolnym skraju mapy zmienia się mapa na Kurhan (pierwsza noc, przy karawanie).
// E0.3bb: jedna funkcja dla „Ruszaj na bagno” i „Ruszaj do Kurhanu”; myśl na wyruszenie w pliku rozdziału (wyjscieRano.wyruszenie)
export function ruszajDalej(gra) {
  gra.faza = 'wedrowka'; gra.wedrowkaT = 0;
  const m = ROZDZIAL.wyjscieRano?.wyruszenie, SB = ROZDZIAL.switPoBossie;
  if (SB && SB.rano && gra.bossPadl && !gra.ranoPowiedziane) {   // v827 (nagranie Sala 23:15): poranne myśli po kolei, każda po wybrzmieniu poprzedniej
    gra.ranoPowiedziane = true; gra.kolejkaMysli = []; gra.poRozmowie = gra.poRozmowie.filter(k => k.kartka); const zar = gra.przemiana >= PRZEMIANA.prog; let t = gra.czas + 1;
    const K = SB.kwestie.map(([, x]) => Array.isArray(x) ? (zar ? x[0] : x[1]) : x), ost = K.pop();
    for (const tekst of [...K, ...(ROZDZIAL.switMysli || []), ost, ...(m ? [m] : [])]) { gra.poRozmowie.push({ t, tekst }); t += (DLUGOSC_GLOSU[GLOSY_MYSLI[tekst]] || 3.8) + 1.1; }
  } else if (m) powiedz(gra, m, 5);
}
// Przejście na bagno (27 XI, Patryk: „to musi być połączone ze sobą”): po świcie nad polaną bohater bierze ze sobą
// monety, mikstury, plecak (z amuletem), pas i to, co zrobił na stole. Ulepszenia z fal były „na resztę nocy”, więc zostają.
export function stanDoPrzeniesienia(gra) {
  return { trudnosc: trudnosc(), /* v575 */ grosze: gra.grosze || 0, mikstury: gra.bohater ? gra.bohater.mikstury : 0, plecak: { ...gra.plecak }, trwale: { ...gra.trwale }, sprzet: { ...gra.sprzet }, odtrutki: gra.odtrutki || 0, rzuty: { ...(gra.rzuty || {}) }, dary: { ...gra.dary }, echa: [...(gra.echaWidziane || [])], sny: [...(gra.snyWidziane || [])], poszlaki: [...(gra.poszlaki || [])], bicia: [...(gra.bicia || [])], dosw: { ...gra.dosw }, atr: { ...gra.atr }, ekw: { ...gra.ekw }, rzeczy: [...gra.rzeczy], ksiega: { znane: [...gra.ksiega.znane], miejsca: [...gra.ksiega.miejsca], wirUlozony: gra.ksiega.wirUlozony, doskokUlozony: gra.ksiega.doskokUlozony },
    zwiedzone: { mapa: MAPA_TERAZ, odkryte: [...new Set([...(gra.zwiedzone || []), ...gra.odkryte])].filter(id => id !== 'ognisko' && id !== 'stos'), przyjrzane: [...(gra.przyjrzane || [])] },   // v622
    przemiana: gra.przemiana || 0, razem: statystykiRazem(gra), bestie: { ...gra.bestie }, kartkiMap: kartkiZebrane(gra), sekrety: { ...(gra.sekrety || {}) }, zastaw: gra.zastaw ? { ...gra.zastaw } : null, zamowienie: gra.zamowienie ? { ...gra.zamowienie } : null, podszewka: gra.podszewka ? { r: gra.podszewka.r } : null };   // v327: otwarte skrzynie zostają otwarte w następnych nocach Kurhanu   // v295: kartki z każdej mapy idą do księgi   // v281 (plan 1.2): żar klątwy i liczniki z całej podróży idą dalej
}
export const MAPA_TERAZ = ROZDZIAL.zapisJak || ROZDZIAL.id;   // E0.3v: nazwa rozdziału w zapisie (rozdział bez własnej, jak Krypta, podaje zapisJak)
export function kartkiZebrane(gra) { return { ...(gra.kartkiMap || {}), [MAPA_TERAZ]: gra.kartki || 0 }; }
// v281: liczniki z całej podróży (poprzednie mapy i noce + ta). Do ramki statystyk (plan 2.x, licznik zabitych).
export function statystykiRazem(gra) {
  const r = { ...(gra.razem || {}) }, s = gra.statystyki || {};
  for (const k of ['zabici', 'upadki', 'parowania', 'czas', 'totemy', 'monety']) r[k] = (r[k] || 0) + (s[k] || 0);
  return r;
}
export function przeniesStan(gra, s) {
  if (!s || typeof s !== 'object') return;
  ustawTrudnosc(s.trudnosc);   // v575: idzie z postacią; stary zapis bez tego pola = Zwykła
  const liczba = v => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);
  gra.grosze = liczba(s.grosze);
  if (s.kartkiMap && typeof s.kartkiMap === 'object') { gra.kartkiMap = {}; for (const k of ['polana', 'bagno', 'kurhan']) if (k !== MAPA_TERAZ) gra.kartkiMap[k] = Math.min(4, liczba(s.kartkiMap[k]));
    if (ROZDZIAL.kartkiPoNocy) { gra.kartki = Math.min(KARTKI.length, liczba(s.kartkiMap[MAPA_TERAZ])); kartkaPoNocy(gra, NOC_KURHANU - 1); } }   // v622: na Kurhanie kartki idą przez cztery noce
  // v622: zakątki obejrzane w poprzednich nocach Kurhanu zostają obejrzane (nagroda i „Przyjrzyj się bliżej” raz na grę, nie raz na noc)
  if (ROZDZIAL.kartkiPoNocy && s.zwiedzone && s.zwiedzone.mapa === MAPA_TERAZ) { const ok = l => (Array.isArray(l) ? l : []).filter(id => MIEJSCA.some(m => m.id === id));
    gra.zwiedzone = ok(s.zwiedzone.odkryte); gra.przyjrzane = ok(s.zwiedzone.przyjrzane); gra.odkryte = gra.zwiedzone.filter(id => MIEJSCA.find(m => m.id === id).opcja); gra.znanePrzedtem = 0; gra.znanePrzedtem = znaneFale(gra); }   // v716: liczą się tylko odkrycia z tego dnia
  if (s.sprzet && typeof s.sprzet === 'object') for (const id in SPRZET) gra.sprzet[id] = Math.min(SPRZET[id].poziomy.length, liczba(s.sprzet[id]));
  if (s.pas && !gra.sprzet.pas) gra.sprzet.pas = 1;                       // stary zapis: pas na fiolki to pierwszy poziom pasa
  gra.odtrutki = Math.min(HANDLARZ.odtrutka.max, liczba(s.odtrutki));
  if (s.rzuty && typeof s.rzuty === 'object') for (const id in HANDLARZ.rzuty) { const n = Math.min(HANDLARZ.rzuty[id].max, liczba(s.rzuty[id])); if (n) gra.rzuty[id] = n; }   // v262
  if (s.dosw && typeof s.dosw === 'object') for (const k in gra.dosw) gra.dosw[k] = liczba(s.dosw[k]);   // v273
  if (s.atr && typeof s.atr === 'object') for (const k in gra.atr) gra.atr[k] = liczba(s.atr[k]);
  if (Array.isArray(s.rzeczy)) gra.rzeczy = s.rzeczy.filter(id => EKWIPUNEK[id]);   // v274: sprzęt idzie z mapy na mapę
  if (s.ekw && typeof s.ekw === 'object') for (const sl in gra.ekw) { const id = s.ekw[sl]; if (EKWIPUNEK[id] && EKWIPUNEK[id].slot === sl) gra.ekw[sl] = id; }
  if (s.ksiega && typeof s.ksiega === 'object') {   // v275
    const K = gra.ksiega; if (Array.isArray(s.ksiega.znane)) K.znane = s.ksiega.znane.filter(id => UMIEJETNOSCI[id] && !UMIEJETNOSCI[id].dar);
    if (Array.isArray(s.ksiega.miejsca)) { const st = s.ksiega.miejsca, przed = st.length < MIEJSCA_KSIEGI;   // v542: zapis 6-polowy: pola 1–3 zostają, 4–6 idą na 6–8
    K.miejsca = [...Array(MIEJSCA_KSIEGI).keys()].map(i => { const id = st.length < 6 ? (i >= POLA_UM ? RZUTY_NA_PASKU[i - POLA_UM] : st[i]) : !przed ? st[i] : i < 3 ? st[i] : i >= POLA_UM ? st[i - POLA_UM + 3] : null; if (NA_PASEK.includes(id)) return id; return UMIEJETNOSCI[id] && UMIEJETNOSCI[id].aktywna && (K.znane.includes(id) || id === 'wir' || (UMIEJETNOSCI[id].dar && s.dary && s.dary[id])) ? id : null; }); }
    uporzadkujPasek(gra);   // v281: dar (Doskok) zostaje w swoim miejscu; v541/v542: umiejętności na 1–5, przedmioty na 6–8
    K.wirUlozony = !!s.ksiega.wirUlozony; K.doskokUlozony = !!s.ksiega.doskokUlozony;
  }
  if (SEKRETY.length && s.sekrety && typeof s.sekrety === 'object') for (const k in s.sekrety) if (typeof s.sekrety[k] === 'number' || s.sekrety[k] === true) { gra.sekrety[k] = s.sekrety[k]; if (k.startsWith('skrzynia-')) ZNIKNIETE_SEKRETY.add(k); }
  if (Array.isArray(s.poszlaki)) gra.poszlaki = s.poszlaki.filter(f => typeof f === 'string' && /^[A-Z0-9_]+$/.test(f));   // v506
  if (Array.isArray(s.echa)) gra.echaWidziane = s.echa.filter(f => typeof f === 'string' && /^[a-z-]+$/.test(f));   // v624
  if (Array.isArray(s.sny)) gra.snyWidziane = s.sny.filter(f => typeof f === 'string' && /^[a-z-]+$/.test(f));   // v626
  if (Array.isArray(s.bicia)) gra.bicia = s.bicia.filter(f => typeof f === 'string' && /^[a-z-]+$/.test(f));   // v621
  if (Number.isFinite(+s.przemiana)) gra.przemiana = Math.max(gra.przemiana || 0, Math.min(1, Math.max(0, +s.przemiana)));   // v281
  if (s.bestie && typeof s.bestie === 'object') for (const k in s.bestie) if (BESTIARIUSZ[k] && Number.isFinite(+s.bestie[k])) gra.bestie[k] = Math.max(0, Math.floor(+s.bestie[k]));   // v719
  if (s.razem && typeof s.razem === 'object') { gra.razem = {}; for (const k in s.razem) if (Number.isFinite(+s.razem[k])) gra.razem[k] = Math.max(0, +s.razem[k]); }
  poSprzecie(gra);
  { const n = Object.values(gra.ekw).filter(id => id && EKWIPUNEK[id].rz === 'przeklety').length; if (n) gra.przemiana = Math.min(1, (gra.przemiana || 0) + LUP_SPRZETU.przemianaZaNoc * n); }   // przeklęty: żar co noc
  { const b = gra.bohater; b.zycieMax = maxZycia(gra); b.zycie = b.zycieMax; }
  if (s.dary && typeof s.dary === 'object') for (const id in s.dary) if (DARY[id] && s.dary[id]) gra.dary[id] = true;
  if (s.plecak && typeof s.plecak === 'object') for (const id in s.plecak) if (PRZEDMIOTY[id] && liczba(s.plecak[id])) gra.plecak[id] = liczba(s.plecak[id]);
  if (s.trwale && typeof s.trwale === 'object') for (const r of STOL) { const n = Math.min(r.max, liczba(s.trwale[r.id])); if (n) gra.trwale[r.id] = n; }
  { const o = STYL_MIECZA.opcje.find(q => s.trwale && s.trwale[q.id]); if (o) gra.trwale[o.id] = 1; const n = Math.min(OKUWKA.ceny.length, liczba(s.trwale && s.trwale.okuwka)); if (n) gra.trwale.okuwka = n; if (s.trwale && s.trwale.pekniety) gra.trwale.pekniety = 1; }   // v606, v607, v608
  if (s.podszewka && s.podszewka.r === ROZDZIAL.id) gra.podszewka = { r: ROZDZIAL.id, fala: null };   // v791: tylko do końca rozdziału
  if (s.zamowienie && typeof s.zamowienie.noc === 'string' && PRZEDMIOTY[s.zamowienie.id]) gra.zamowienie = { noc: s.zamowienie.noc, id: s.zamowienie.id, ile: Math.min(HANDLARZ.zamowienie.ile, liczba(s.zamowienie.ile)) };   // v790
  if (s.zastaw && ['lezy', 'wygrany', 'przepadl'].includes(s.zastaw.stan) && typeof s.zastaw.noc === 'string') gra.zastaw = { noc: s.zastaw.noc, stan: s.zastaw.stan };   // v609
  zastosujTrwale(gra); zastosujBron(gra);
  gra.sklepSprzet = towarySprzetu(gra);   // v281 (plan 1.4): starzec nie sprzedaje tego, co już nosisz albo masz w plecaku
  if (s.mikstury != null) gra.bohater.mikstury = Math.min(maxMikstur(gra), liczba(s.mikstury));
}

export function zapiszPlecak() { try { localStorage.removeItem('noc-plecak'); localStorage.removeItem('noc-trwale'); } catch (e) { /* bez pamięci */ } }

// Stół w izbie: trwałe ulepszenia z łupów (dane.js, STOL)
function efektStolu(gra, id) {
  const m = gra.mod;
  if (id === 'klinga') m.szybkosc *= 0.93;
  else if (id === 'talizman') m.cialo *= 0.9;
  else if (id === 'wywar') m.klatwa *= 1.25;
}
function zastosujTrwale(gra) { for (const r of STOL) for (let i = 0; i < (gra.trwale[r.id] || 0); i++) efektStolu(gra, r.id); }
export function kosztStolu(gra, r) { const poz = (gra.trwale[r.id] || 0) + 1, k = {}; for (const id in r.koszt) k[id] = r.koszt[id] * poz; return k; }
export function mozeZrobic(gra, r) {
  if (r.wycofany || (gra.trwale[r.id] || 0) >= r.max || (r.cena && (gra.grosze || 0) < r.cena)) return false;   // v509: przełomy u Kowala kosztują też monety
  const k = kosztStolu(gra, r); for (const id in k) if ((gra.plecak[id] || 0) < k[id]) return false; return true;
}
// v607: srebrna okuwka
export const okuwka = (gra) => gra.trwale.okuwka || 0;
export const jestOkuwka = () => !!(ROZDZIAL.kowal && ROZDZIAL.kowal.okuwka) && NOC_KURHANU >= OKUWKA.odNocy;
export function mozeOkuwka(gra) { return jestOkuwka() && okuwka(gra) < OKUWKA.ceny.length && gra.grosze >= OKUWKA.ceny[okuwka(gra)]; }
export function wtopSrebro(gra) {
  if (!mozeOkuwka(gra)) return false;
  gra.grosze -= OKUWKA.ceny[okuwka(gra)]; gra.trwale.okuwka = okuwka(gra) + 1; gra.zdarzenia.push({ typ: 'grosze' }, { typ: 'ulepszenie', id: 'sprzet' }); return true;
}
// v606 (SKLEP_EKONOMIA §5): styl miecza. Płaci się trofeum, którego masz więcej (po równo: krew wiedźmy)
export const stylMiecza = (gra) => gra.trwale['styl-zabki'] ? 'zabki' : gra.trwale['styl-jelec'] ? 'jelec' : null;
export function trofeumNaStyl(gra) { return STYL_MIECZA.trofea.filter(id => gra.plecak[id] > 0).sort((a, b) => gra.plecak[b] - gra.plecak[a])[0] || null; }
export function mozeStyl(gra) { return !!(ROZDZIAL.kowal && ROZDZIAL.kowal.styl) && !stylMiecza(gra) && gra.grosze >= STYL_MIECZA.cena && !!trofeumNaStyl(gra); }
export function wybierzStyl(gra, id) {
  if (!mozeStyl(gra) || !STYL_MIECZA.opcje.some(o => o.id === id)) return false; const t = trofeumNaStyl(gra);
  gra.grosze -= STYL_MIECZA.cena; if (!--gra.plecak[t]) delete gra.plecak[t]; gra.trwale[id] = 1;
  gra.zdarzenia.push({ typ: 'grosze' }, { typ: 'ulepszenie', id: 'sprzet' }); return true;
}
export function zrobNaStole(gra, id) {
  const r = STOL.find(x => x.id === id); if (!r || !mozeZrobic(gra, r)) return false;
  const k = kosztStolu(gra, r); for (const p in k) { gra.plecak[p] -= k[p]; if (!gra.plecak[p]) delete gra.plecak[p]; }
  if (r.cena) { gra.grosze -= r.cena; gra.zdarzenia.push({ typ: 'grosze' }); }
  gra.trwale[id] = (gra.trwale[id] || 0) + 1; efektStolu(gra, id); zastosujBron(gra);
  if (id === 'helm') gra.bohater.mikstury = Math.min(maxMikstur(gra), gra.bohater.mikstury + 1);
  gra.zdarzenia.push({ typ: 'ulepszenie', id }); return true;
}

// Handel (27 XI): sprzedaż jednej rzeczy z plecaka i kupno mikstury.
// v295 (plan 2.8): sprzedaje cały łup, który starzec kupuje; ziele zostaje (kocioł), składniki kowala i tak nie są na sprzedaż
export function lupNaSprzedaz(gra) { return Object.keys(PRZEDMIOTY).filter(x => PRZEDMIOTY[x].cena && !PRZEDMIOTY[x].wazny && !PRZEDMIOTY[x].trofeum && x !== 'ziele' && (gra.plecak[x] || 0) > 0); }   // v499: trofea pod kłódką
export function sprzedajWszystko(gra) { let n = 0; for (const id of lupNaSprzedaz(gra)) while (gra.plecak[id] > 0 && sprzedaj(gra, id)) n++; return n; }
export const cenaSkupu = (id) => (HANDLARZ.skup[ROZDZIAL.id] && HANDLARZ.skup[ROZDZIAL.id][id]) || PRZEDMIOTY[id].cena;   // v608: ziele na Kurhanie po 2
export function sprzedaj(gra, id) {
  const pr = PRZEDMIOTY[id]; if (!pr || !pr.cena || pr.wazny || pr.trofeum || !(gra.plecak[id] > 0)) return false;   // v499: trofeum się nie sprzedaje
  { const Z = zamowienie(gra), x2 = Z && Z.id === id && Z.ile < HANDLARZ.zamowienie.ile; gra.plecak[id]--; gra.grosze += cenaSkupu(id) * (x2 ? HANDLARZ.zamowienie.razy : 1); if (x2) Z.ile++; }   // v790
  gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
// v790 (ekonomia, krok 2): zamówienie Starca. gra.zamowienie = { noc, id, ile sprzedanych }; losuje się raz na noc, z tego, co noszą potwory tej nocy
export function zamowienie(gra) {
  const n = nocTeraz(), Z = gra.zamowienie; if (Z && Z.noc === n) return Z.id ? Z : null;
  const typy = new Set(ETAPY.flatMap(e => e.grupy.map(g => g.typ))), l = Object.keys(PRZEDMIOTY).filter(id => PRZEDMIOTY[id].zam && typy.has(PRZEDMIOTY[id].z)), inne = l.filter(id => !Z || id !== Z.id), z = inne.length ? inne : l;
  gra.zamowienie = { noc: n, id: z.length ? z[(Math.random() * z.length) | 0] : null, ile: 0 }; return gra.zamowienie.id ? gra.zamowienie : null;
}
export const zaIle = (gra, id, n = 1) => { const Z = zamowienie(gra), d = Z && Z.id === id ? Math.min(n, HANDLARZ.zamowienie.ile - Z.ile) : 0; return cenaSkupu(id) * (n + d * (HANDLARZ.zamowienie.razy - 1)); };
// v791 (ekonomia, krok 3): gruba podszewka. gra.podszewka = { r: rozdział, fala: w której falach już złagodziła cios }
export const maPodszewke = gra => !!gra.podszewka;
export const mozeKupicPodszewke = gra => !!ROZDZIAL.handel.podszewka && !gra.podszewka && gra.grosze >= cenaStarca(gra, HANDLARZ.podszewka.cena);
export function kupPodszewke(gra) { if (!mozeKupicPodszewke(gra)) return false; gra.grosze -= cenaStarca(gra, HANDLARZ.podszewka.cena); gra.podszewka = { r: ROZDZIAL.id, fala: null }; gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }); return true; }
// v791: smolna pochodnia (gra.pochodnie = [{ x, y, t }], gasną z końcem fali) i krąg soli (gra.sol = { x, y, t }, elipsa promien × 0,62)
const wSoli = (S, x, y, r = 0) => { const R = HANDLARZ.rzuty.sol.promien + r; return Math.hypot((x - S.x) / R, (y - S.y) / (R * PERSP_K)) < 1; };
function peknijSol(gra) { if (gra.sol) gra.zdarzenia.push({ typ: 'sol_pekla', x: gra.sol.x, y: gra.sol.y, r: HANDLARZ.rzuty.sol.promien }); gra.sol = null; }
function wypchnijZKregu(gra, e) {   // zwykły potwór zostaje na skraju
  const S = gra.sol; if (!S || e.typ.boss || e.stan === 'wynurza' || !wSoli(S, e.x, e.y, e.promien)) return;
  const R = HANDLARZ.rzuty.sol.promien + e.promien, dx = e.x - S.x, dy = (e.y - S.y) / PERSP_K, d = Math.hypot(dx, dy) || 1; e.x = S.x + (dx || 1) / d * R; e.y = S.y + dy / d * R * PERSP_K;
}
function rzeczyNaZiemi(gra, dt, w) {
  const b = gra.bohater, R = HANDLARZ.rzuty, moze = b.stan === 'wolny' && !b.wChacie && !gra.wnetrze && !b.pije;
  if (w.pochodnia && moze && R.pochodnia && gra.rzuty.pochodnia > 0 && !(gra.pochodnie || []).some(p => gra.czas - p.t < 0.6)) {
    const q = { x: b.x + Math.cos(b.kat ?? 0) * 34, y: b.y + Math.sin(b.kat ?? 0) * 26 + 4 }; zderzenia(q, 10);
    gra.rzuty.pochodnia--; (gra.pochodnie || (gra.pochodnie = [])).push({ x: q.x, y: q.y, t: gra.czas }); if (gra.pochodnie.length > 4) gra.pochodnie.shift(); b.schyla = 0.5; gra.zdarzenia.push({ typ: 'pochodnia', x: q.x, y: q.y });
  }
  if (w.sol && moze && R.sol && gra.rzuty.sol > 0 && !gra.sol) { gra.rzuty.sol--; gra.sol = { x: b.x, y: b.y, t: 0 }; b.schyla = 0.5; for (const e of gra.wrogowie) if (e.stan !== 'martwy') wypchnijZKregu(gra, e); gra.zdarzenia.push({ typ: 'sol', x: b.x, y: b.y, r: R.sol.promien }); }
  else if (gra.sol) { gra.sol.t += dt; if (gra.sol.t >= R.sol.trwa || b.stan === 'cios' || b.rzut || w.klatwa || b.stan === 'upadl' || !wSoli(gra.sol, b.x, b.y)) peknijSol(gra); }
}
const wBlaskuPochodni = (gra, e) => !!gra.pochodnie && gra.pochodnie.some(p => Math.hypot(e.x - p.x, (e.y - p.y) / PERSP_K) < HANDLARZ.rzuty.pochodnia.zasieg);
export const cenaSkupuSprzetu = id => Math.round(cenaSprzetu(id) * HANDLARZ.skupSprzetu);
export const sprzetNaSprzedaz = gra => gra.rzeczy.filter(id => cenaSkupuSprzetu(id) > 0);   // tylko z plecaka: założone zostaje
export function sprzedajSprzet(gra, id) {
  const i = gra.rzeczy.indexOf(id), c = cenaSkupuSprzetu(id); if (i < 0 || !(c > 0)) return false;
  gra.rzeczy.splice(i, 1); gra.grosze += c; gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
export const maxMikstur = (gra) => LUP.max + (poz(gra, 'pas') >= 1 ? 1 : 0);
// v196 (krok 4): kowal u starca
export function kosztSprzetu(gra, id) { const L = SPRZET[id]; return L ? L.poziomy[poz(gra, id)] || null : null; }
export function mozeKupicSprzet(gra, id) {
  const k = kosztSprzetu(gra, id); if (!k || gra.grosze < k.cena) return false;
  for (const l in k.lup || {}) if ((gra.plecak[l] || 0) < k.lup[l]) return false; return true;
}
export function kupSprzet(gra, id) {
  if (!mozeKupicSprzet(gra, id)) return false;
  const k = kosztSprzetu(gra, id), b = gra.bohater; gra.grosze -= k.cena;
  for (const l in k.lup || {}) { gra.plecak[l] -= k.lup[l]; if (!gra.plecak[l]) delete gra.plecak[l]; }
  gra.sprzet[id]++; zastosujBron(gra);
  const m0 = b.zycieMax; b.zycieMax = maxZycia(gra); b.zycie += b.zycieMax - m0;
  gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }, { typ: 'ulepszenie', id: 'sprzet' }); return true;
}
// v255: talizmany Kurhanu u starca (dane.js TALIZMANY_KURHANU): kupiony zostaje jak talizman z bossa, zakłada się sam, gdy jest wolne miejsce
export function mozeKupicTalizman(gra, id) {
  const t = TALIZMANY[id]; if (!t || !t.cena || gra.grosze < cenaStarca(gra, t.cena) || wczytajTalizmany().ma.includes(id)) return false;
  for (const l in t.lup || {}) if ((gra.plecak[l] || 0) < t.lup[l]) return false; return true;
}
export function kupTalizman(gra, id) {
  if (!mozeKupicTalizman(gra, id)) return false;
  const t = TALIZMANY[id], b = gra.bohater; gra.grosze -= cenaStarca(gra, t.cena); gra.handlarz.liczy = 3;
  for (const l in t.lup || {}) { gra.plecak[l] -= t.lup[l]; if (!gra.plecak[l]) delete gra.plecak[l]; }
  const z = wczytajTalizmany(); z.ma.push(id); if (z.zalozone.length < MIEJSCA_TALIZMANOW) z.zalozone.push(id);
  zapiszTalizmany(z); gra.talizmany = z.zalozone.slice();
  const m0 = b.zycieMax; b.zycieMax = maxZycia(gra); b.zycie += b.zycieMax - m0;
  gra.zdarzenia.push({ typ: 'grosze' }, { typ: 'ulepszenie', id: 'talizman' }); return true;
}
// v311: gorzki piołun u starca, do plecaka (rytuał przy ognisku)
function dodajNaPasek(gra, id) {
  const m = gra.ksiega && gra.ksiega.miejsca;
  if (!m || m.includes(id)) return;
  // v541/v542: przedmioty tylko na 6–8. v600: gdy nie ma wolnego pola, wchodzi na miejsce rzutu, którego nie masz ani sztuki
  const wolne = wolnePole(m, id) ?? polaDla(id).find(k => RZUTY_NA_PASKU.includes(m[k]) && !(gra.rzuty && gra.rzuty[m[k]]));
  if (wolne != null) m[wolne] = id;
}
export function mozeKupicPiolun(gra) { return gra.grosze >= cenaStarca(gra, PIOLUN.cena) && (gra.plecak.piolun || 0) < PIOLUN.max; }
export function kupPiolun(gra) { if (!mozeKupicPiolun(gra)) return false; gra.grosze -= cenaStarca(gra, PIOLUN.cena); gra.plecak.piolun = (gra.plecak.piolun || 0) + 1; dodajNaPasek(gra, 'piolun'); gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }); return true; }
// audyt_v348 (01_Polana #7): możliwość użycia/zapalenia piołunu z ekwipunku w dowolnym momencie po kupieniu
export function uzyjPiolunu(gra) {
  if ((gra.plecak.piolun || 0) <= 0) return false;
  gra.plecak.piolun--; gra.palilPiolun = true;
  gra.przemiana = Math.max(0, (gra.przemiana || 0) - SKAZA_PROGI.piolun);   // v540 (E0.8b, Sal): −6% (było −50%), v577: −10%
  const b = gra.bohater;
  gra.zdarzenia.push({ typ: 'wypal', x: b ? b.x : OGNISKO.x, y: b ? b.y : OGNISKO.y });
  powiedz(gra, 'Piołun dymi gorzko... Skaza słabnie.', 2.8);
  return true;
}
// v262: bomby i noże u starca (HANDLARZ.rzuty)
export function mozeKupicRzut(gra, id) { const R = HANDLARZ.rzuty[id]; return !!R && gra.grosze >= cenaStarca(gra, R.cena) && ((gra.rzuty && gra.rzuty[id]) || 0) + R.paczka <= R.max; }
export function kupRzut(gra, id) {
  if (!mozeKupicRzut(gra, id)) return false;
  const R = HANDLARZ.rzuty[id]; gra.grosze -= cenaStarca(gra, R.cena); gra.rzuty = gra.rzuty || {}; gra.rzuty[id] = (gra.rzuty[id] || 0) + R.paczka;
  dodajNaPasek(gra, id);
  gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
export function mozeKupicOdtrutke(gra) { return gra.grosze >= cenaStarca(gra, HANDLARZ.odtrutka.cena) && (gra.odtrutki || 0) < HANDLARZ.odtrutka.max; }
export function kupOdtrutke(gra) {
  if (!mozeKupicOdtrutke(gra)) return false;
  gra.grosze -= cenaStarca(gra, HANDLARZ.odtrutka.cena); gra.odtrutki = (gra.odtrutki || 0) + 1; dodajNaPasek(gra, 'odtrutka'); gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
// v599: w ciszy między falami każda kolejna mikstura tej nocy drożeje; w dzień cena stała
export function cenaMikstury(gra) { const C = HANDLARZ.mikstury; return gra.faza === 'przerwa' ? C[Math.min(C.length - 1, gra.wNocy.mikstury)] : HANDLARZ.mikstura; }
export function mozeKupic(gra) { return gra.grosze >= cenaMikstury(gra) && gra.bohater.mikstury < maxMikstur(gra); }
// v602 (SKLEP_EKONOMIA §2B): dwie rzeczy na noc. Lista tej nocy: 'opal' | 'swieca' (tylko o zmierzchu), 'olej', 'wywar' (też w ciszy między falami). Zostaje przy powtórce nocy, jak olej.
export function przygotowania(gra) { return gra.przygot && gra.przygot.noc === NOC_KURHANU ? gra.przygot.lista : []; }
export function zdazyPrzygotowac(gra, id) { const l = przygotowania(gra); return l.includes(id) || l.length < PRZED_ZMROKIEM.ile; }
function przygotuj(gra, id) { const l = przygotowania(gra); if (!l.includes(id)) gra.przygot = { ...(l.length ? gra.przygot : {}), noc: NOC_KURHANU, lista: [...l, id] }; }
const skazaNocy = (gra) => (przygotowania(gra).includes('swieca') ? PRZED_ZMROKIEM.swieca : 1) * (nakarmiony(gra) ? KAMIEN_LICZBY.zar : 1);   // v631: ręka na kamieniu, Skaza rośnie odtąd o 10% szybciej
const ogienMin = (gra) => przygotowania(gra).includes('opal') ? PRZED_ZMROKIEM.opal : OGIEN.minimum;
export function mozeKupicTowar(gra, id) {
  const t = HANDLARZ.towary.find(x => x.id === id); if (!t || gra.grosze < cenaStarca(gra, t.cena)) return false;
  for (const l in t.lup || {}) if ((gra.plecak[l] || 0) < t.lup[l]) return false;
  if (t.olej) return olejNaOstrzu(gra) !== id && zdazyPrzygotowac(gra, 'olej');
  return t.napoj ? !(gra.napoj && gra.napoj[id]) : !gra[id];
}
// v499 (paczka 3): olej na ostrzu do świtu tej nocy (Kurhan: każda noc osobno). Zwraca id oleju albo null.
export function wywarSkazy(gra) { const id = gra.wywarNoc && gra.wywarNoc.noc === NOC_KURHANU ? gra.wywarNoc.id : null; return id ? WYWARY_SKAZY.find(x => x.id === id) : null; }   // v501
export function mozeWypicWywar(gra, id) { const w = wywarSkazy(gra); return !w && (gra.przemiana || 0) < 1 && zdazyPrzygotowac(gra, 'wywar') && !!WYWARY_SKAZY.find(x => x.id === id); }
export function wypijWywar(gra, id) {
  if (!mozeWypicWywar(gra, id)) return false; const W = WYWARY_SKAZY.find(x => x.id === id);
  przygotuj(gra, 'wywar'); gra.wywarNoc = { id, noc: NOC_KURHANU }; gra.przemiana = Math.min(1, (gra.przemiana || 0) + W.skaza);
  gra.zdarzenia.push({ typ: 'mikstura' }, { typ: 'przemiana_pakt' }); return true;
}
export function olejNaOstrzu(gra) { return gra.olej && gra.olej.noc === NOC_KURHANU ? gra.olej.id : null; }
export function kupTowar(gra, id) {
  if (!mozeKupicTowar(gra, id)) return false;
  const t = HANDLARZ.towary.find(x => x.id === id); gra.grosze -= cenaStarca(gra, t.cena); gra.handlarz.liczy = 3;
  for (const l in t.lup || {}) { gra.plecak[l] -= t.lup[l]; if (!gra.plecak[l]) delete gra.plecak[l]; }
  if (t.olej) { przygotuj(gra, 'olej'); gra.olej = { id, noc: NOC_KURHANU }; gra.zdarzenia.push({ typ: 'mikstura' }); }
  else if (t.napoj) { gra.napoj = { ...(gra.napoj || {}), [id]: true }; gra.zdarzenia.push({ typ: 'mikstura' }); }
  else gra[id] = true;
  gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
export function kupMiksture(gra) {
  if (!mozeKupic(gra)) return false;
  gra.grosze -= cenaMikstury(gra); if (gra.faza === 'przerwa') gra.wNocy.mikstury++; gra.bohater.mikstury++; dodajNaPasek(gra, 'mikstura'); gra.handlarz.liczy = 3;
  gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
// v600 (SKLEP_EKONOMIA §4, Sal i Neon): maść z żywicy. Kupuje się za monety albo za ziele, smaruje się rany tylko w ciszy, najwyżej naNoc razy na noc.
export function mozeKupicMasc(gra, zaZiele = false) { const M = HANDLARZ.masc; return (gra.plecak.masc || 0) < M.max && (zaZiele ? (gra.plecak.ziele || 0) >= M.ziele : gra.grosze >= cenaStarca(gra, M.cena)); }
export function kupMasc(gra, zaZiele = false) {
  if (!mozeKupicMasc(gra, zaZiele)) return false; const M = HANDLARZ.masc;
  if (zaZiele) { gra.plecak.ziele -= M.ziele; if (!gra.plecak.ziele) delete gra.plecak.ziele; } else { gra.grosze -= cenaStarca(gra, M.cena); gra.zdarzenia.push({ typ: 'grosze' }); }
  gra.plecak.masc = (gra.plecak.masc || 0) + 1; dodajNaPasek(gra, 'masc'); gra.handlarz.liczy = 3; return true;
}
// Dlaczego nie teraz (tekst do plecaka) albo '' gdy można
export function czemuNieMasc(gra) {
  const b = gra.bohater; if (!(gra.plecak.masc > 0)) return 'Nie masz maści.';
  if (gra.faza === 'walka' || gra.wrogowie.some(e => e.stan !== 'martwy')) return 'Nie w walce. Tylko w ciszy.';
  if (gra.wNocy.masc >= HANDLARZ.masc.naNoc) return 'Dwa razy tej nocy wystarczy.';
  return b.zycie >= b.zycieMax ? 'Nie jesteś ranny.' : '';
}
export function uzyjMasci(gra) {
  const b = gra.bohater; if (b.stan === 'upadl' || czemuNieMasc(gra)) return false;
  gra.plecak.masc--; if (!gra.plecak.masc) delete gra.plecak.masc; gra.wNocy.masc++;
  gra.zdarzenia.push({ typ: 'mikstura', ile: ulecz(b, HANDLARZ.masc.leczy) }); return true;
}
export function odejdzOdHandlarza(gra) { gra.handel = false; }

function handlarz(gra, dt, w) {
  const h = gra.handlarz, b = gra.bohater, m = MIEJSCE_HANDLARZA;
  // v600 (SKLEP_EKONOMIA §3): też przed zmrokiem. Na Polanie przychodzi, gdy zostaje już tylko totem (wcześniej „Chata, ognisko i nikogo”), na Bagnie i w Kurhanie czeka od początku.
  const przedNoca = gra.faza === 'wstep' && (!ROZDZIAL.starzecPoObejrzeniu || totemGotowy(gra));
  const razem = !!gra.wedr && !gra.wedr.nieMa;   // v628: gracz nigdy nie widzi go razem z Wędrowcem
  if (gra.wedr && gra.faza === 'przerwa') {   // v628: przed ostatnią falą nocy odchodzi po handlu, żeby Wędrowiec zdążył wrócić do ognia
    const d = Math.hypot(b.x - m.x, b.y - m.y); h.zDalekaT = d > 165 ? (h.zDalekaT || 0) + dt : 0;
    if (ostatniaCisza(gra) && h.odszedl !== gra.etap && rozmowaCzeka(gra) && (h.byl === gra.etap ? h.zDalekaT > 1.5 : gra.przerwaT > 13 && h.zDalekaT > 1.5)) { h.odszedl = gra.etap; gra.fazaCzas = Math.max(gra.fazaCzas, 22); }
  }
  const jest = !razem && (przedNoca || (gra.faza === 'przerwa' && gra.etap >= 1 && h.odszedl !== gra.etap && !(h.wyszedl === gra.etap && !gra.handel && gra.fazaCzas < NOC.ostrzezenie + 1.5)) || (gra.faza === 'wedrowka' && ((!gra.kopiec && !gra.kamien) || stanZastawu(gra) === 'wygrany')));   // po pierwszej fali, w ciszy między falami; plan 2.9: też po świcie, żeby sprzedać łup z nocy
  // v627 (R3 §7): przed zdradą nie podchodzi. Światło stoi na skraju mgły, potem się odwraca (starzecZDala w pliku rozdziału).
  const ZD = ROZDZIAL.starzecZDala, zdala = !!ZD && ZD.noc === NOC_KURHANU && gra.etap === ZD.etap && gra.faza === 'przerwa';
  if (zdala || h.zDala) {
    if (zdala && !h.zDala) { const d = Math.hypot(m.x - OGNISKO.x, m.y - OGNISKO.y) || 1; h.zDala = { x: m.x + (m.x - OGNISKO.x) / d * ZD.dalej, y: m.y + (m.y - OGNISKO.y) / d * ZD.dalej, t: 0 }; h.widac = 0; }
    h.zDala.t += dt; const stoi = zdala && h.zDala.t > 1.5 && h.zDala.t < ZD.czas;
    h.widac = stoi ? Math.min(0.8, h.widac + dt / 2.5) : Math.max(0, h.widac - dt / 2); h.blisko = false; h.pokazuje = 0; h.liczy = 0;
    if (stoi && h.widac > 0.5 && !h.zDala.mysl) { h.zDala.mysl = true; powiedz(gra, ZD.mysl, 4.5); }
    if (!zdala && h.widac <= 0) h.zDala = null;
    return;
  }
  h.widac = jest ? Math.min(1, h.widac + dt / 1.6) : Math.max(0, h.widac - dt / 1.2);
  // v637 (R1 §4.3): światło w mgle przed pierwszą wizytą, a na odchodne jedno zdanie Starca i myśl bohatera, tuż przed następną falą (tylko gdy ze sobą rozmawiali)
  const WI = !NOC_KURHANU && gra.faza === 'przerwa' && jest && ROZDZIAL.wizytyStarca && ROZDZIAL.wizytyStarca[gra.etap];
  if (WI && WI.wejscie && h.wszedl !== gra.etap && !gra.starzecWizyty.includes(gra.etap)) { h.wszedl = gra.etap; powiedz(gra, WI.wejscie, 3.5); }
  if (WI && WI.wyjscie && h.wyszedl !== gra.etap && gra.starzecWizyty.includes(gra.etap) && !gra.handel && !gra.rozmowa && gra.fazaCzas < NOC.ostrzezenie + 7 && Math.hypot(b.x - m.x, b.y - m.y) < 900) {
    h.wyszedl = gra.etap; let t = gra.czas + 0.1; for (const l of WI.wyjscie) { gra.poRozmowie.push({ t, tekst: l.t, kto: l.kto }); t += 0.6; }   // kolejka czeka, aż poprzednia kwestia wybrzmi
  }
  h.pokazuje = Math.max(0, h.pokazuje - dt); h.liczy = Math.max(0, h.liczy - dt);
  if (h.widac <= 0) { h.blisko = false; return; }
  // audyt_v348 (01_Polana #9): kolizja na podstawie handlarza (z poprawnym Y-sortingiem z przodu i z tyłu)
  if (h.widac > 0.3 && !b.spi && !b.wChacie) {
    const dx = b.x - m.x, dy = (b.y - (m.y - 4)) * 1.45, q = Math.hypot(dx, dy), minD = b.promien + 20;
    if (q < minD && q > 0.001) { b.x = m.x + dx / q * minD; b.y = (m.y - 4) + (dy / q * minD) / 1.45; }
  }
  const d = Math.hypot(b.x - m.x, b.y - m.y);
  if (!h.zobaczyl) { try { if (localStorage.getItem('noc-starzec-' + MAPA_TERAZ[0])) h.zobaczyl = true; } catch (e) { /* */ } }   // plan 4.4: kwestia o starcu raz na mapę, nie co noc. E0.3v: klucz p/b/k jak dotąd (pierwsza litera MAPA_TERAZ)
  if ((przedNoca || gra.faza === 'swit' || gra.faza === 'wedrowka') && d < 420) h.zobaczyl = true;   // v600: spotkany o zmierzchu, więc w nocy nie dziwi się „w środku nocy”
  if (jest && !h.zobaczyl && d < 420 && !b.wChacie) {
    h.zobaczyl = true; try { localStorage.setItem('noc-starzec-' + MAPA_TERAZ[0], '1'); } catch (e) { /* */ }
    // v253: nie w pół rozmowy z wędrowcem ani w pół innej kwestii (nagrana by się urwała): staje w kolejce zaraz po rozmowie
    if (gra.kwestie && (gra.kwestie.length || gra.przerwaT < (gra.kwestieZa ?? 0))) { const i = gra.kwestie.findIndex(k => !(k && k.rozmowa)); gra.kwestie.splice(i < 0 ? gra.kwestie.length : i, 0, { tekst: HANDLARZ.zobaczyl, kto: null }); gra.fazaCzas += 4.6; }
    else powiedz(gra, HANDLARZ.zobaczyl, 4);
  }
  if (d < HANDLARZ.pokaz && !h.blisko) { h.blisko = true; }   // fiolkę wyjmuje dopiero po zakupie (Patryk, 27 XI 11:18: „po zakupionym towarze, a nie cały czas”)
  else if (d > HANDLARZ.pokaz + 60) h.blisko = false;
  if (!gra.akcja && jest && h.widac > 0.9 && b.stan === 'wolny' && !b.spi && !b.wChacie && d < HANDLARZ.zasieg + b.promien) {
    gra.akcja = 'handlarz';
    if (w.akcja) { w.akcja = false; h.byl = gra.etap;   // v628
      const WS = ROZDZIAL.wizytyStarca;   // v506 (R2 §5): po falach 1–3 Starzec najpierw rozmawia, potem handluje
      const nr = NOC_KURHANU ? NOC_KURHANU * 10 + gra.etap : gra.etap;   // v627 (R3 §7): na Kurhanie klucz to noc i fala (23 = noc 2 po fali 3), po ostatniej fali także rano
      if (WS && WS[nr] && (gra.faza === 'przerwa' || (NOC_KURHANU && gra.faza === 'wedrowka')) && !gra.starzecWizyty.includes(nr)) { gra.handlarz = h; zacznijRozmowe(gra, 'starzec', nr); }
      else { gra.handel = true; h.wizyty++; gra.zdarzenia.push({ typ: 'handel' }); } }
  }
}

// v245 (Patryk, 3 XII: dźwięki do Kurhanu): przy tych myślach gra dźwięk z miejsca. Dzwon bije dwa razy, drugi raz ciszej.
const DZWIEKI_MYSLI = {
  'Dzwon w katedrze. Nikt go nie ciągnie.': [{ n: 'dzwon-1', glos: 0.9 }, { n: 'dzwon-2', glos: 0.6, po: 2.6 }],
  'Drzwi grobowca zgrzytnęły. Same.': [{ n: 'grobowiec-drzwi', glos: 0.9 }],
};
// plan 4.4: te same zdania nie w kółko: kwestie z tej listy najwyżej raz na tyle sekund gry
// v540 (E0.8b): Skaza już nie rośnie od zabijania (było { zaPotwora: 0.003, zaBossa: 0.04 }); zostają klątwa, pakty, wywary, przeklęte rzeczy i śmierć w nocy
const RZADKIE = { 'Brak tchu. Nie przeturlam się.': 40, 'Woda się rusza. Woła je.': 90, 'Polano pod pachą. Do ognia.': 120, 'Ciepło. Chwila spokoju.': 120 };   // v824: dwie ostatnie mają głos, więc nie przy każdym polanie i wejściu
// v833 (Sal, 29.12: „kwestie za szybko się narzucają”): po nagranej kwestii jest chwila ciszy, a napis bez głosu stoi, aż da się go przeczytać. Odpowiedź innej osoby przychodzi szybciej
const ODDECH = 2, ODPOWIEDZ = 0.9;
const zajeteDo = (m, kto) => m.mowiDo > 0 ? m.mowiDo + ((m.kto || null) !== (kto || null) ? ODPOWIEDZ : ODDECH) : m.czas > 0 && m.czytaDo > 0 ? m.czytaDo : 0;
export function powiedz(gra, tekst, czas = 3.5, kto = null) {
  // v508 (Sal: „kwestie się urywają”): nagrana kwestia wybrzmiewa do końca; nowa w tym czasie czeka w kolejce zamiast ją ucinać
  const g = GLOSY_MYSLI[tekst], m = gra.mysl;
  if (tekst && tekst !== m.tekst && zajeteDo(m, kto) > gra.czas) {
    const q = gra.kolejkaMysli || (gra.kolejkaMysli = []);
    if (q.length < 6 && !q.some(x => x.tekst === tekst)) q.push({ tekst, czas, kto, od: gra.czas });
    return;
  }
  if (RZADKIE[tekst]) { gra.rzadkie = gra.rzadkie || {}; if (gra.czas - (gra.rzadkie[tekst] ?? -1e9) < RZADKIE[tekst]) return; gra.rzadkie[tekst] = gra.czas; }
  m.tekst = tekst; m.czas = czas; m.kto = kto;   // kto: 'wedrowiec' (v240) zmienia portret
  m.mowiDo = g ? gra.czas + (DLUGOSC_GLOSU[g] || Math.max(2, czas - 0.6)) + 0.25 : 0;
  m.czytaDo = g || !tekst ? 0 : gra.czas + Math.min(czas, 1.4 + tekst.length * 0.055);
  for (const d of DZWIEKI_MYSLI[tekst] || []) gra.zdarzenia.push({ typ: 'probka', ...d });
  if (tekst === 'Dzwon w katedrze. Nikt go nie ciągnie.') { gra.wstrzas = Math.max(gra.wstrzas, 7); gra.zdarzenia.push({ typ: 'krukDzwon' }); }   // v327 (Ati): wstrząs i kruk zrywa się z dachu
}   // kto: 'wedrowiec' (v240) zmienia portret

// Zmiana miecza w trakcie gry (z menu pauzy): działa od następnego ciosu.
export function ustawBron(gra, klucz) {
  if (!BRONIE[klucz]) return;
  gra.bronKlucz = klucz; zastosujBron(gra);
  const b = gra.bohater; if (b.stan === 'cios') { b.stan = 'wolny'; b.cios = null; }
}

// Miecz z ulepszeniami: kopia danych broni, żeby ulepszenia nie zmieniały wspólnych liczb.
function zastosujBron(gra) {
  const m = gra.mod, z = BRONIE[gra.bronKlucz];
  const sz = m.szybkosc * (poz(gra, 'ostrze') >= 2 ? 0.92 : 1) * Math.max(0.6, 1 - ATRYBUTY.zwinnosc.zamach * atrEf(gra, 'zwinnosc')) * (1 - cecha(gra, 'zamach'));   // v196: ostrze 2. poziomu, v273: zwinność, v274: karwasze
  gra.bron = { ...z, zasieg: z.zasieg * m.zasieg, zamach: z.zamach * sz, powrot: z.powrot * sz, ladowanie: z.ladowanie * (1 - cecha(gra, 'ladowanie')) * (gra.trwale['przelom-kiel'] ? PRZELOM.ladowanie : 1) };   // v509: przełom z kła
}

// Wybór ulepszenia po fali: gra stoi, dopóki gracz nie wybierze (HUD pokazuje trzy karty).
export function wybierzUlepszenie(gra, id) {
  if (!gra.wybor || !gra.wybor.includes(id)) return;
  const m = gra.mod, b = gra.bohater;
  // 27 XI 13:06 (Patryk: „ograniczyć ten boost za każdą falę”): słabsze niż były (1,125 / 0,85 / 0,7 / 1,35 / 1,5 / 0,8, pełne życie)
  // v196: mocniejsze niż były (1,07 / 0,92 / 0,82 / 1,2 / 1,3 / 0,88); mechaniki Antigravity działają w walce (ma(gra, id))
  if (id === 'zasieg') m.zasieg *= 1.1;
  else if (id === 'szybkosc') m.szybkosc *= 0.88;
  else if (id === 'garda') m.garda *= 0.75;
  else if (id === 'oddech') m.oddech *= 1.3;
  else if (id === 'klatwa') m.klatwa *= 1.4;
  else if (id === 'cialo') m.cialo *= 0.85;
  else if (id === 'skora') m.cialo *= 0.75;
  else if (id === 'wilk') m.oddech *= 1.4;
  else if (id === 'mikstura') { b.zycie = Math.min(b.zycieMax, b.zycie + 30); b.smuga = 0; b.mikstury = Math.min(maxMikstur(gra), b.mikstury + 1); }
  if (PAKTY.some(p => p.id === id)) { gra.przemiana = Math.min(1, gra.przemiana + PAKT.przemiana * skazaNocy(gra)); gra.zdarzenia.push({ typ: 'przemiana_pakt' }); }   // pakt: cena w przemianie
  zastosujBron(gra);
  gra.ulepszenia.push(id); gra.wybor = null;
  gra.zdarzenia.push({ typ: 'ulepszenie', id });
}

// v603 (SKLEP_EKONOMIA §4): dzwonek na sznurku. Miejsce, z którego wyjdzie grupa, wybiera się dwie sekundy wcześniej i dzwonek odzywa się po tej stronie.
export const maDzwonek = (gra) => (gra.plecak.dzwonek || 0) > 0;
export function mozeKupicDzwonek(gra) { return !!ROZDZIAL.handel.dzwonek && !maDzwonek(gra) && gra.grosze >= cenaStarca(gra, HANDLARZ.dzwonek.cena); }
export function kupDzwonek(gra) {
  if (!mozeKupicDzwonek(gra)) return false;
  gra.grosze -= cenaStarca(gra, HANDLARZ.dzwonek.cena); gra.plecak.dzwonek = 1; gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }, { typ: 'dzwonek', x: gra.bohater.x, y: gra.bohater.y }); return true;
}
function dzwon(gra, x, y) {
  const b = gra.bohater, k = Math.atan2(y - b.y, x - b.x); gra.dzwonki = (gra.dzwonki || []).filter(d => d.t > 0);
  if (gra.dzwonki.some(d => d.t > 1 && Math.cos(d.kat - k) > 0.8)) return;   // ta sama strona przed chwilą
  gra.dzwonki.push({ x, y, kat: k, t: HANDLARZ.dzwonek.wczesniej }); gra.zdarzenia.push({ typ: 'dzwonek', x, y });
}
// v716 (pomysł 11, Sal 25 XII): odkrycia o zmierzchu dają przewagę. Każde przyjrzenie się bliżej i każde miejsce poza drogą, obejrzane przed nocą,
// zdradza stronę, z której wyjdzie pierwsza grupa jednej fali: pierwsze odkrycie pierwszej fali, drugie drugiej i tak dalej.
export const znaneFale = gra => Math.max(0, gra.przyjrzane.length + gra.odkryte.filter(id => MIEJSCA.some(m => m.id === id && m.opcja && id !== 'ognisko' && id !== 'stos')).length - (gra.znanePrzedtem || 0));
function przewagaZOdkrycia(gra, x, y) { if (gra.faza !== 'wstep') return; const n = znaneFale(gra); if (n > 0 && n < ETAPY.length) gra.zdarzenia.push({ typ: 'przewaga', nr: n, x, y }); }   // ostatni etap to boss: jego stronę widać i tak
function wypatrzStrone(gra) {   // na kilka sekund przed falą: gdzie wyjdzie pierwsza grupa
  gra.wypatrzone = null; if (gra.etap >= znaneFale(gra)) return;
  const g = grupyFali(gra, gra.etap).filter(q => q.gdy == null).sort((p, q) => (p.od || 0) - (q.od || 0))[0]; if (!g || g.z.includes('boss')) return;
  const woda = g.z[0] === 'woda' || (WODA && (g.typ === 'topielec' || g.typ === 'utopiec')); if (!woda) zacznijPomysl(gra);
  const c = woda ? miejsceZWody(gra) : miejscePortalu(gra), b = gra.bohater; if (!c) return;
  gra.wypatrzone = { x: c.x, y: c.y, woda, etap: gra.etap }; gra.dzwonki = [{ x: c.x, y: c.y, kat: Math.atan2(c.y - b.y, c.x - b.x), t: NOC.ostrzezenie + 1.5, wypatrzone: true }];
}
function dzwonekFali(gra, dt) {
  if (!maDzwonek(gra)) return; const W = HANDLARZ.dzwonek.wczesniej;
  for (const p of gra.portale || []) if (!p.otwarty && !p.zamkniety && !p.dzwonil && gra.walkaCzas >= p.od - W) {
    p.dzwonil = true; if (p.od - gra.walkaCzas < 1) continue;                // pomocnicy bossa wychodzą od razu: bez dzwonka
    const c = miejscePortalu(gra); p.x = c.x; p.y = c.y; p.wybrany = true; dzwon(gra, c.x, c.y);
  }
  for (const q of gra.kolejka) if (q.z === 'woda' && q.gdy == null && !q.dzwonil && gra.walkaCzas >= q.t - W && (q.punkt || q.t - gra.walkaCzas > 1)) { q.dzwonil = true; q.punkt = q.punkt || miejsceZWody(gra); dzwon(gra, q.punkt.x, q.punkt.y); }   // Bagno: topielce z wody
}
// v609 (SKLEP_EKONOMIA §4): zastaw u Starca. Raz na noc, tylko przed zmrokiem. gra.zastaw = { noc, stan }: 'lezy' → świt bez upadku → 'wygrany' (czeka u Starca, idzie też na następną mapę), upadek → 'przepadl'.
const nocTeraz = () => ROZDZIAL.id + '-' + NOC_KURHANU;
export function stanZastawu(gra) { const Z = gra.zastaw; return !Z ? null : Z.stan === 'wygrany' ? 'wygrany' : Z.noc === nocTeraz() ? Z.stan : null; }
export function mozeZastaw(gra) { return gra.faza === 'wstep' && !stanZastawu(gra) && gra.grosze >= HANDLARZ.zastaw.kwota; }
export function dajZastaw(gra) {
  if (!mozeZastaw(gra)) return false; const b = gra.bohater;
  gra.grosze -= HANDLARZ.zastaw.kwota; gra.zastaw = { noc: nocTeraz(), stan: 'lezy' }; gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }, { typ: 'zastaw', co: 'zostawiony', x: b.x, y: b.y }); return true;
}
function rozliczZastaw(gra, ocalal) {
  if (stanZastawu(gra) !== 'lezy') return; const b = gra.bohater;
  gra.zastaw.stan = ocalal ? 'wygrany' : 'przepadl'; gra.zdarzenia.push({ typ: 'zastaw', co: ocalal ? 'ocalal' : 'przepadl', x: b.x, y: b.y });
}
// rzeczy z wozu do wyboru: to, co Starzec tu sprzedaje, ma swoją zwykłą cenę do `rzeczDo` i da się unieść. Wzięcie idzie przez zwykły zakup, więc limity są te same.
export function rzeczyZaZastaw(gra) {
  const H = ROZDZIAL.handel, L = [], dodaj = (id, cena, kup) => { if (cena > HANDLARZ.zastaw.rzeczDo) return; const g = gra.grosze; gra.grosze = 1e6; const da = kup.moze(gra); gra.grosze = g; if (da) L.push({ id, wez: kup.wez }); };
  if (H.sprzet) for (const id of gra.sklepSprzet) dodaj('sprzet:' + id, cenaSprzetu(id), { moze: g => mozeKupicSprzetStarca(g, id), wez: g => kupSprzetStarca(g, id) });
  if (H.dzwonek) dodaj('dzwonek', HANDLARZ.dzwonek.cena, { moze: mozeKupicDzwonek, wez: kupDzwonek });
  if (H.sidla) dodaj('sidla', HANDLARZ.sidla.cena, { moze: mozeKupicSidla, wez: kupSidla });
  dodaj('mikstura', HANDLARZ.mikstura, { moze: mozeKupic, wez: kupMiksture });
  for (const id in HANDLARZ.rzuty) dodaj('rzut:' + id, HANDLARZ.rzuty[id].cena, { moze: g => mozeKupicRzut(g, id), wez: g => kupRzut(g, id) });
  dodaj('odtrutka', HANDLARZ.odtrutka.cena, { moze: mozeKupicOdtrutke, wez: kupOdtrutke });
  dodaj('piolun', PIOLUN.cena, { moze: mozeKupicPiolun, wez: kupPiolun });
  dodaj('masc', HANDLARZ.masc.cena, { moze: g => mozeKupicMasc(g), wez: g => kupMasc(g) });
  return L;
}
// id: jedna z rzeczyZaZastaw albo null (same monety)
export function odbierzZastaw(gra, id) {
  if (stanZastawu(gra) !== 'wygrany') return false; const b = gra.bohater;
  if (id != null) { const r = rzeczyZaZastaw(gra).find(x => x.id === id); if (!r) return false; const g = gra.grosze; gra.grosze = 1e6; const wzial = r.wez(gra); gra.grosze = g; if (!wzial) return false; }
  gra.grosze += HANDLARZ.zastaw.kwota; gra.zastaw = null; gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }, { typ: 'zastaw', co: 'odebrany', x: b.x, y: b.y }); return true;
}
// v608 (SKLEP_EKONOMIA §4): pęknięty talizman. Jedna sztuka na całą grę: raz ratuje przed śmiercią, a gdy pęknie, nie wraca nawet po przegranej nocy.
export const maPekniety = (gra) => (gra.plecak['pekniety-talizman'] || 0) > 0;
export function mozeKupicPekniety(gra) { return !!ROZDZIAL.handel.pekniety && !gra.trwale.pekniety && gra.grosze >= cenaStarca(gra, HANDLARZ.talizman.cena); }
export function kupPekniety(gra) {
  if (!mozeKupicPekniety(gra)) return false;
  gra.grosze -= cenaStarca(gra, HANDLARZ.talizman.cena); gra.plecak['pekniety-talizman'] = 1; gra.trwale.pekniety = 1; gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
// życie spadło do zera: talizman bierze cios na siebie, bez niego bohater pada
function ginie(gra) {
  const b = gra.bohater; if (b.stan === 'upadl') return;
  if (!maPekniety(gra)) { upadek(gra); return; }
  delete gra.plecak['pekniety-talizman'];
  b.zycie = 1; b.smuga = 0; b.krwawi = null; b.truje = 0; b.chwyt = 0; b.chwytWrog = null; b.chwytKoniec = gra.czas; b.ciosyCzekaja = [];
  b.nietykalny = Math.max(b.nietykalny || 0, HANDLARZ.talizman.chwila); b.odporny = Math.max(b.odporny || 0, HANDLARZ.talizman.chwila);
  gra.wstrzas = Math.max(gra.wstrzas, 10);
  gra.zdarzenia.push({ typ: 'zwolnij' }, { typ: 'talizman_pek', x: b.x, y: b.y });
  powiedz(gra, 'Talizman rozpadł się w proch.', 3);
}
// v605 (SKLEP_EKONOMIA §4): latarnia z błędnym ogniem. Miejsce wyjścia z wody wybiera się wcześniej, a cień płynie do niego pod wodą (rysowanie.js)
export const maLatarnie = (gra) => (gra.plecak['latarnia-ogien'] || 0) > 0;
export function mozeKupicLatarnie(gra) { return !!ROZDZIAL.handel.latarnia && !maLatarnie(gra) && gra.grosze >= cenaStarca(gra, HANDLARZ.latarnia.cena); }
export function kupLatarnie(gra) {
  if (!mozeKupicLatarnie(gra)) return false;
  gra.grosze -= cenaStarca(gra, HANDLARZ.latarnia.cena); gra.plecak['latarnia-ogien'] = 1; gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
function cieniePodWoda(gra) {
  if (!WODA || !maLatarnie(gra)) return; const W = HANDLARZ.latarnia.wczesniej, b = gra.bohater;
  for (const q of gra.kolejka) if (q.z === 'woda' && q.gdy == null && !q.cien && gra.walkaCzas >= q.t - W && q.t - gra.walkaCzas > 0.3) {
    const p = q.punkt = q.punkt || miejsceZWody(gra), k0 = Math.atan2(p.y - b.y, p.x - b.x); let od = null;
    for (let i = 0; i < 14 && !od; i++) { const k = k0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.4, r = 150 - i * 4, o = { x: p.x + Math.cos(k) * r, y: p.y + Math.sin(k) * r * PION }; if (wGlebokiej(o) && wGlebokiej({ x: (o.x + p.x) / 2, y: (o.y + p.y) / 2 })) od = o; }
    q.cien = { x0: od ? od.x : p.x, y0: od ? od.y : p.y, x: p.x, y: p.y, od: gra.czas, T: q.t - gra.walkaCzas, faza: Math.random() * 6 };
  }
}
// v604 (SKLEP_EKONOMIA §4): sidła. Stawia się je przed falą tam, gdzie stoi bohater. Zatrzaśnięte leżą do świtu, a przy powtórce nocy stoją znowu.
const sidlaNocy = (gra) => (gra.sidla || []).filter(s => s.noc === NOC_KURHANU);
export const sidlaStoja = (gra) => sidlaNocy(gra).filter(s => !s.zamkniete);
export function mozeKupicSidla(gra) { const S = HANDLARZ.sidla; return !!ROZDZIAL.handel.sidla && (gra.plecak.sidla || 0) + sidlaStoja(gra).length < S.max && gra.grosze >= cenaStarca(gra, S.cena); }
export function kupSidla(gra) {
  if (!mozeKupicSidla(gra)) return false;
  gra.grosze -= cenaStarca(gra, HANDLARZ.sidla.cena); gra.plecak.sidla = (gra.plecak.sidla || 0) + 1; dodajNaPasek(gra, 'sidla'); gra.handlarz.liczy = 3; gra.zdarzenia.push({ typ: 'grosze' }); return true;
}
export function czemuNieSidla(gra) {
  const b = gra.bohater, S = HANDLARZ.sidla, stoja = sidlaStoja(gra); if (!(gra.plecak.sidla > 0)) return 'Nie masz sideł.';
  if (gra.faza !== 'wstep' && gra.faza !== 'przerwa') return 'Sidła stawia się przed falą.';
  if (!zdazyPrzygotowac(gra, 'sidla')) return 'Na tę noc zrobiłeś już dwie rzeczy.';
  if (stoja.length >= S.max) return 'Dwa już stoją.';
  if (WODA && (wPlytkiej(b) || wGlebokiej(b)) || STRUMYK.length && wStrumyku(b)) return 'W wodzie nie staną.';
  if (b.wChacie || Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y) < S.odOgnia) return 'Tu nie. Dalej od ognia, na drodze.';
  if (stoja.some(s => Math.hypot(s.x - b.x, s.y - b.y) < S.odstep)) return 'Za blisko drugich.';
  return '';
}
export function rozstawSidla(gra) {
  const b = gra.bohater; if (b.stan !== 'wolny') return false;
  const nie = czemuNieSidla(gra); if (nie) { powiedz(gra, nie, 2); return false; }
  if (!--gra.plecak.sidla) delete gra.plecak.sidla; przygotuj(gra, 'sidla');
  gra.sidla = sidlaNocy(gra).filter(s => !s.zamkniete || Math.hypot(s.x - b.x, s.y - b.y) > 40); gra.sidla.push({ x: b.x, y: b.y, x0: b.x, y0: b.y, noc: NOC_KURHANU, zamkniete: false, t: gra.czas });
  gra.zdarzenia.push({ typ: 'sidla', co: 'rozstaw', x: b.x, y: b.y }); return true;
}
function zbierzSidla(gra, s) {
  gra.sidla = gra.sidla.filter(o => o !== s); gra.plecak.sidla = (gra.plecak.sidla || 0) + 1; dodajNaPasek(gra, 'sidla');
  if (!sidlaNocy(gra).length && gra.przygot) gra.przygot.lista = gra.przygot.lista.filter(id => id !== 'sidla');   // zebrane, zanim ktoś wszedł: miejsce w dwójce wraca
  gra.zdarzenia.push({ typ: 'sidla', co: 'zbierz', x: s.x, y: s.y });
}
function sidlaWNocy(gra) {
  const S = HANDLARZ.sidla; if (!gra.sidla || !gra.sidla.length) return;
  if (gra.faza === 'swit') { const n = sidlaStoja(gra).length; if (n) gra.plecak.sidla = (gra.plecak.sidla || 0) + n; gra.sidla = []; return; }   // świt: te, w które nikt nie wszedł, wracają do plecaka
  for (const s of sidlaStoja(gra)) for (const e of gra.wrogowie) {
    if (e.typ.duch || !['idzie', 'odpoczynek', 'zamach', 'stoi', 'cofa', 'garda'].includes(e.stan) || gra.czas < (e.sidlaDo || 0)) continue;
    if (Math.hypot(e.x - s.x, (e.y - s.y) / PION) > S.promien + e.promien * 0.4) continue;
    s.zamkniete = true; s.t = gra.czas; s.x = e.x; s.y = e.y;
    if (e.typ.boss) { e.sidlaDo = gra.czas + S.boss.czas; e.sidlaWolno = true; }
    else { e.sidlaDo = gra.czas + S.stoi; e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = S.stoi; e.at = null; e.vx = e.vy = e.kx = e.ky = 0; e.widac = 1; e.krwawiOlej = { t: S.krwawi, zbior: 0, rani: S.rani }; }
    gra.zdarzenia.push({ typ: 'sidla', co: 'zatrzask', x: s.x, y: s.y }); break;
  }
}
// v719 (pomysł 12): bestiariusz
export const bestiaPoznana = (gra, t) => !!BESTIARIUSZ[t] && (gra.bestie[t] || 0) >= BESTIARIUSZ[t].ile;
function bestiaPadla(gra, e) {
  const t = e.typ.nazwa; if (!BESTIARIUSZ[t]) return; const znal = bestiaPoznana(gra, t); gra.bestie[t] = (gra.bestie[t] || 0) + 1;
  if (!znal && bestiaPoznana(gra, t)) gra.zdarzenia.push({ typ: 'bestia_poznana', nazwa: BESTIARIUSZ[t].nazwa, x: gra.bohater.x, y: gra.bohater.y });
}
// Portal otwiera się wokół bohatera (albo ogniska, gdy siedzi w chacie), z dala od innych otwartych portali.
function miejscePortalu(gra) {
  const bb = gra.bohater, sr = bb.wChacie ? OGNISKO : bb, wgPomyslu = miejscePomyslu(gra, sr); if (wgPomyslu) return wgPomyslu;   // v642
  let naj = null, najOdl = -Infinity;   // v203: było -1, więc gdy wszystkie miejsca były złe (np. same wysepki), naj zostawał pusty i gra się sypała
  for (let k = 0; k < (WODA ? 16 : 12); k++) {
    const a = Math.random() * Math.PI * 2, d = PORTAL.od + Math.random() * (PORTAL.do - PORTAL.od);
    const c = { x: sr.x + Math.cos(a) * d, y: sr.y + Math.sin(a) * d * 0.75 }; zderzenia(c, 40);
    let m = 9999; for (const o of gra.portale) if (o.otwarty) m = Math.min(m, Math.hypot(o.x - c.x, o.y - c.y));
    if (WODA && wPlytkiej(c)) m -= 500;                                // na bagnie portal woli suchy ląd
    if (WODA && !dlaBohatera(c)) m -= 5000;
    if (CHATA_WIEDZMY && [[0, 0], [55, 0], [-55, 0], [0, 40], [0, -40]].some(([dx, dy]) => strefaChatyWiedzmy({ x: c.x + dx, y: c.y + dy }))) m -= 6000;   // v481 (do poprawy #33): nie na pomoście, schodach chaty ani kładce                            // i nigdy wysepki bez kładki (27 XI: wiedźma stała tam całą falę)
    if (Math.hypot(c.x - OGNISKO.x, c.y - OGNISKO.y) < oslonaOgnia(gra).r + 40) m -= 8000;   // v220 (Patryk: portal w środku kręgu ogniska): nigdy w kręgu blasku
    if (wIzbie(c) || (CHATA_WIEDZMY && wIzbieWiedzmy(c))) m -= 20000;  // v203: nigdy w izbie chaty (bot: ghul i kolos utknęli w izbie, fala stała 25 min)
    if (m > najOdl) { najOdl = m; naj = c; }
  }
  return naj;
}
function otworzPortal(gra, p) {
  const b = gra.bohater, d = p.wybrany ? Math.hypot(p.x - b.x, p.y - b.y) : 0;   // v603: miejsce z dzwonka zostaje, chyba że bohater tymczasem na nim stanął albo odbiegł
  if (d < PORTAL.od * 0.55 || d > PORTAL.do * 1.8) { const naj = miejscePortalu(gra); p.x = naj.x; p.y = naj.y; }
  p.otwarty = true; p.t = 0;
  p.ukryty = !!ROZDZIAL.bezPortali;   // E0.3t: cecha w rozdzialy/kurhan.js. v251 (Ati i Patryk): w Kurhanie bez portali; umarli wstają z ziemi, upiory z mgły. v272 (Ati z nagrania, 20:49): noc 4 też (było NOC_KURHANU < 4)
  if (!p.ukryty) gra.zdarzenia.push({ typ: 'portal', x: p.x, y: p.y });
}

// ---------- jedna klatka ----------
export function zamknijKartke(gra) { const k = gra.czytana !== null && KARTKI[gra.czytana]; gra.czytana = null; if (k && k.potem) powiedz(gra, k.potem, 4); }   // v505: myśl po przeczytaniu (R2 §4: kartka 3 Bagna)
// v506 (R2_BAGNO §3): poszlaki z warstw G i wyborów. Licznik OJCIEC liczy poszlaki o ojcu (POSZLAKI_OJCA w dane.js).
export const wedrowiecWie = gra => (gra.poszlaki || []).filter(f => POSZLAKI_WEDROWCA.includes(f)).length;   // v622: licznik WĘDROWIEC
export const ojciec = gra => (gra.poszlaki || []).filter(f => POSZLAKI_OJCA.includes(f)).length;
// Warunek z pliku rozdziału: flagi (wszystkie), jednaZ (choć jedna), bez (żadnej), ojciec (≥), kartki (≥ zebranych).
export function spelnia(gra, g) {
  if (!g) return true; const P = gra.poszlaki || [], sk = gra.przemiana || 0;
  if (g.starzec && !(gra.starzecWizyty.length || (gra.handlarz && gra.handlarz.wizyty))) return false;   // v628: po spotkaniu ze Starcem
  if ((g.skazaOd != null && sk < g.skazaOd) || (g.skazaDo != null && sk >= g.skazaDo)) return false;   // v627 (ECHA_SNY_WYBORY §5): długa Skaza od / poniżej
  return (!g.flagi || g.flagi.every(f => P.includes(f))) && (!g.jednaZ || g.jednaZ.some(f => P.includes(f))) && (!g.bez || !g.bez.some(f => P.includes(f)))
    && (g.ojciec == null || ojciec(gra) >= g.ojciec) && (g.wedrowiec == null || wedrowiecWie(gra) >= g.wedrowiec) && (g.kartki == null || (gra.kartki || 0) >= g.kartki);
}
const dodajPoszlake = (gra, f) => { if (f && !gra.poszlaki.includes(f)) gra.poszlaki.push(f); };
// v621 (ECHA_SNY_WYBORY §4, Sal 22 XII): bicie serca. Tylko tam, gdzie chodzi o jego krew (pole serce przy miejscu, wyborze albo myśli po bossie), raz na miejsce.
// W walce czeka, aż będzie po niej. Przy Wędrowcu nigdy: niech żadna jego kwestia nie dostanie pola serce.
const SERCE_CZAS = 2.6;   // dwa uderzenia, tyle trwa błysk na pasku Skazy i na dłoni
const serceBije = (gra, miejsce) => { if (miejsce && !gra.bicia.includes(miejsce)) { gra.bicia.push(miejsce); gra.serceZa = 0.15; } };
// v625 (ECHA_SNY_WYBORY §2): miejsce z wyborem (m.wybor) jest tylko przed nocą i tylko raz na grę (poznać po fladze odpowiedzi, także po wczytaniu zapisu).
const wybrano = (gra, id) => { const W = ROZDZIAL.wybory && ROZDZIAL.wybory[id]; return !!W && W.opcje.some(o => o.flaga && gra.poszlaki.includes(o.flaga)); };
export const miejsceCzeka = (gra, m) => (!m.noc || m.noc === NOC_KURHANU) && (!m.po || gra.odkryte.includes(m.po)) && (!m.wybor || (gra.faza === 'wstep' && !wybrano(gra, m.wybor)));
// Skład fali po wyborach: grupa z flaga dochodzi tylko z tą flagą, mniej: { FLAGA: ile } odejmuje, slabszy: { FLAGA: ułamek życia }.
const grupyFali = (gra, etap) => ETAPY[etap].grupy.filter(g => !g.flaga || gra.poszlaki.includes(g.flaga)).map(g => { let r = g;
  for (const f in g.mniej || {}) if (gra.poszlaki.includes(f)) r = { ...r, ile: Math.max(0, r.ile - g.mniej[f]) };
  for (const f in g.slabszy || {}) if (gra.poszlaki.includes(f)) r = { ...r, slab: g.slabszy[f] }; return r; });
// v626 (ECHA_SNY_WYBORY §3): sen przy posłaniu. Raz każdy, dopiero gdy bohater już leży. Kurhan: po = ile nocy musi być za nim; liczy się najpóźniejszy, bo sny idą wstecz.
// gra.sen = sen z ROZDZIAL.sny; gra stoi, ekran i czas prowadzi main.js, kończy koniecSnu.
const zaNim = gra => NOC_KURHANU ? NOC_KURHANU - 1 + (['swit', 'wedrowka', 'koniec'].includes(gra.faza) ? 1 : 0) : 0;
function zasnij(gra) {
  const b = gra.bohater; if (!ROZDZIAL.sny || gra.faza === 'walka' || gra.sen || gra.czas - b.spiOd < (b.wChacie ? 1.6 : POSLANIE_SEN_CZAS + 0.7) || (!b.wChacie && (b.spiAnimT || 0) < POSLANIE_SEN_CZAS)) return;
  const s = ROZDZIAL.sny.filter(s => (s.po || 0) <= zaNim(gra)).pop(); if (!s || gra.snyWidziane.includes(s.id)) return;
  gra.snyWidziane.push(s.id); gra.sen = s; gra.mysl.czas = 0; gra.zdarzenia.push({ typ: 'sen', co: s.dzwiek });
}
export function koniecSnu(gra) { gra.sen = null; }
// Wybór z dwoma odpowiedziami (np. księga Wiedźmy). gra.decyzja = id z ROZDZIAL.wybory; gra stoi, dopóki nie wybierzesz.
// v721 (pomysł 14): nastawienie na noc. Kto siądzie przy ogniu przed pierwszą falą (albo po upadku), wybiera jedno z trzech; trwa do świtu
export const nastawienie = gra => (gra.nastawienie && NASTAWIENIA[gra.nastawienie]) || {};
export const mozeNastawic = gra => !gra.krypta && !gra.kopiec && (gra.faza === 'wstep' || (gra.faza === 'przerwa' && (gra.etap === 0 || gra.nastawWolne)));   // v786 (Sal: „nastawienia nie ma przed 1 falą”): do pierwszej fali można też zmienić wybór
const NASTAW_ID = Object.keys(NASTAWIENIA);
const WYBOR_NASTAWIENIA = { tytul: 'Nastawienie na noc', tekst: 'Jedno z trzech, do świtu. Po upadku wybierzesz od nowa.', opcje: [...NASTAW_ID.map(id => ({ napis: NASTAWIENIA[id].nazwa, dopisek: NASTAWIENIA[id].opis })), { napis: 'Jeszcze nie teraz' }] };
export const daneDecyzji = gra => gra.decyzja === 'nastawienie' ? { ...WYBOR_NASTAWIENIA, tekst: gra.nastawienie ? `Teraz: ${NASTAWIENIA[gra.nastawienie].nazwa}. Do pierwszej fali możesz zmienić.` : WYBOR_NASTAWIENIA.tekst, opcje: [...WYBOR_NASTAWIENIA.opcje.slice(0, -1), { napis: gra.nastawienie ? 'Zostaje tak, jak jest' : 'Jeszcze nie teraz' }] } : gra.decyzja && ROZDZIAL.wybory && ROZDZIAL.wybory[gra.decyzja];
export function ustawNastawienie(gra, id) {
  const b = gra.bohater, m0 = b.zycieMax; gra.nastawienie = id; gra.nastawWolne = false; b.zycieMax = maxZycia(gra); b.zycie = Math.max(1, Math.min(b.zycieMax, b.zycie + b.zycieMax - m0));
  if (id) gra.zdarzenia.push({ typ: 'nastawienie', nazwa: NASTAWIENIA[id].nazwa, x: b.x, y: b.y });
}
export const opcjaDostepna = (gra, o) => !o.gdyJedno || o.gdyJedno.some(g => spelnia(gra, g));   // v631: opcja zgaszona, dopóki warunek niespełniony
export function wybierzDecyzje(gra, n) {
  if (gra.decyzja === 'nastawienie') { gra.decyzja = null; if (NASTAW_ID[n]) ustawNastawienie(gra, NASTAW_ID[n]); return true; }   // v721
  const W = gra.decyzja && ROZDZIAL.wybory && ROZDZIAL.wybory[gra.decyzja], o = W && W.opcje[n]; if (!o || !opcjaDostepna(gra, o)) return false;
  gra.decyzja = null; dodajPoszlake(gra, o.flaga); if (o.przedmiot) gra.plecak[o.przedmiot] = 1; if (o.monety) { gra.grosze += o.monety; gra.statystyki.monety = (gra.statystyki.monety || 0) + o.monety; gra.zdarzenia.push({ typ: 'grosze_z', ile: o.monety, x: gra.bohater.x, y: gra.bohater.y - 40 }); }   // v622
  if (o.mysl) powiedz(gra, o.mysl, 3.5); serceBije(gra, W.serce); return true;   // v511: przedmiot fabularny (drewniany koń)
}

// Rozmowa (v505 Wiedźma, R2_BAGNO §7; v506 też Starzec na kładce, §5): baza → pytania (każde raz, z warunkami) → zakończenie.
// gra.rozmowa = { kto, wizyta, krok, etap: 'baza' | 'pytania' | 'odp' | 'koniec', i, pyt, zadane }. krok rośnie przy każdej zmianie (dla ekranu).
// Linia: { t, g (nagranie), b (pytanie bohatera nad odpowiedzią), mysl (myśl bohatera po rozmowie), dar }.
// v628 (R3 §5): Wędrowiec przy ogniu. Dochodzą etapy 'wybor' (Z.wybor: raz na grę, bez „Nic więcej”) i 'odpW', a w linii: kto: 'b' (mówi bohater), przerwa (tylko w ciszy przed falą),
// nieMowil (tylko gdy nie zagadał o zmierzchu). Zadane pytania pamięta gra.rozmowaWedr, więc można do niego wrócić.
export const zrodloRozmowy = r => r.kto === 'starzec' ? ROZDZIAL.wizytyStarca[r.wizyta] : r.kto === 'wedrowiec' ? ROZDZIAL.rozmowyWedrowca[r.wizyta] : ROZMOWA_WIEDZMY;
const liniaPada = (gra, l) => (!l.gdy || spelnia(gra, l.gdy)) && (!l.przerwa || gra.faza === 'przerwa') && (!l.nieMowil || !(gra.wedr && gra.wedr.powiedzial));
const odpowiedz = (gra, p) => { const w = (p.warianty || []).find(v => spelnia(gra, v.gdy)); return (w ? w.odp : p.odp).concat(...(p.dopisz || []).filter(v => spelnia(gra, v.gdy)).map(v => v.odp)); };
const listaRozmowy = (gra, r) => { const Z = zrodloRozmowy(r); return r.etap === 'odpW' ? Z.wybor.find(p => p.id === r.pyt).odp : r.etap === 'odp' ? odpowiedz(gra, Z.pytania.find(p => p.id === r.pyt)) : (Z[r.etap] || []).filter(l => liniaPada(gra, l)); };   // v627: linia z warunkiem (gdy)
export const liniaRozmowy = gra => { const r = gra.rozmowa; return r && r.etap !== 'pytania' && r.etap !== 'wybor' ? listaRozmowy(gra, r)[r.i] || null : null; };
export const pytaniaRozmowy = gra => gra.rozmowa && gra.rozmowa.etap === 'wybor' ? zrodloRozmowy(gra.rozmowa).wybor : gra.rozmowa ? zrodloRozmowy(gra.rozmowa).pytania.filter(p => !gra.rozmowa.zadane.includes(p.id) && spelnia(gra, p.gdy)) : [];
export function zacznijRozmowe(gra, kto, wizyta = 0) {
  gra.rozmowa = { kto, wizyta, krok: 0, etap: 'baza', i: 0, pyt: null, zadane: [] };
  if (!liniaRozmowy(gra)) przejdzDalej(gra);
}
export function zadajPytanie(gra, id) {
  const r = gra.rozmowa; if (!r || (r.etap !== 'pytania' && r.etap !== 'wybor') || !pytaniaRozmowy(gra).some(p => p.id === id)) return false;
  if (r.etap === 'wybor') { r.etap = 'odpW'; r.pyt = id; r.i = 0; r.krok++; dodajPoszlake(gra, zrodloRozmowy(r).wybor.find(p => p.id === id).flaga); return true; }   // v628
  r.etap = 'odp'; r.pyt = id; r.i = 0; r.zadane.push(id); r.krok++; dodajPoszlake(gra, zrodloRozmowy(r).pytania.find(p => p.id === id).flaga); return true;   // v627: pytanie z flagą
}
// Po skończonej liście: baza/odpowiedź → pytania (jeśli są) → koniec → zamknięcie. Puste części się przeskakuje.
function przejdzDalej(gra) {
  const r = gra.rozmowa;
  const naKoncu = zrodloRozmowy(r).wyborNaKoncu;   // v637 (R1 §4.3): Starzec na Polanie pyta na samym końcu („A ty? Ktoś na ciebie czeka?”)
  for (let n = 0; n < 4; n++) {
    if (naKoncu && r.etap === 'koniec' && !zrodloRozmowy(r).wybor.some(p => gra.poszlaki.includes(p.flaga))) { r.etap = 'wybor'; r.i = 0; return false; }
    if (r.etap === 'koniec' || (naKoncu && r.etap === 'odpW')) return zakonczRozmowe(gra);
    if (!naKoncu && r.etap === 'baza' && zrodloRozmowy(r).wybor && !zrodloRozmowy(r).wybor.some(p => gra.poszlaki.includes(p.flaga))) { r.etap = 'wybor'; r.i = 0; return false; }   // v628
    r.etap = r.etap !== 'pytania' && pytaniaRozmowy(gra).length ? 'pytania' : 'koniec'; r.i = 0;
    if (r.etap === 'pytania' || listaRozmowy(gra, r).length) return false;
  }
  return zakonczRozmowe(gra);
}
// v628 (R3 §5): z Wędrowcem gada się w ciszy przed ostatnią falą nocy, po handlu Starca, a jak się nie zdążyło albo doszło nowe pytanie, to rano przy ogniu.
export function rozmowaCzeka(gra) {
  const R = ROZDZIAL.rozmowyWedrowca && ROZDZIAL.rozmowyWedrowca[NOC_KURHANU], P = gra.rozmowaWedr; if (!R || !gra.wedr) return false;
  return !P || R.pytania.some(p => !P.zadane.includes(p.id) && spelnia(gra, p.gdy));
}
const ostatniaCisza = gra => gra.faza === 'przerwa' && gra.etap >= 1 && gra.etap === ETAPY.length - 1;
export function mozeZagadac(gra) {
  const wd = gra.wedr, b = gra.bohater; if (!wd || wd.nieMa || wd.zw || (wd.widac ?? 1) < 0.9 || !['siedzi', 'siada', 'stoi'].includes(wd.stan) || b.stan !== 'wolny' || b.spi || b.siedzi || b.drewno) return false;
  return (ostatniaCisza(gra) || gra.faza === 'swit' || gra.faza === 'wedrowka') && Math.hypot(b.x - wd.x, b.y - wd.y) < 105 && rozmowaCzeka(gra);
}
function zagadajWedrowca(gra) {
  const P = gra.rozmowaWedr, r = { kto: 'wedrowiec', wizyta: NOC_KURHANU, krok: 0, etap: P ? 'pytania' : 'baza', i: 0, pyt: null, zadane: P ? P.zadane : [] };
  if (!P) gra.rozmowaWedr = { zadane: r.zadane }; gra.rozmowa = r; gra.mysl.czas = 0; gra.kolejkaMysli = []; gra.zdarzenia.push({ typ: 'rozmowa' });
}
// v628 (STAREC_WATEK): gdy w mgle pojawia się latarnia, Wędrowiec idzie „na zwiad” i wraca, kiedy odejdzie. Gracz nigdy nie widzi ich razem. Za dnia go nie ma.
// v700 (decyzja Sala 24 XII: „Idzie część drogi, potem przodem”): między obozami Wędrowiec dogania bohatera za starym obozem i idzie obok, a przed następnym rusza przodem i znika.
// Starzec stoi za dnia w starym obozie, więc blisko niego Wędrowca nie ma (dalej: gracz nigdy nie widzi ich razem). Zwraca undefined (nie ten czas), null (stoi przy bohaterze) albo cel.
const MARSZ = { dalej: 880, wraca: 760, przodem: 900, odstep: 74, rusza: 128, staje: 88 };
function marsz(gra, dt) {
  const w = gra.wedr, b = gra.bohater, c = gra.celObozu; if (gra.faza !== 'wedrowka' || !c || gra.kopiec || gra.kamien) { w.marsz = null; return undefined; }
  const dO = Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y), dC = Math.hypot(b.x - c.x, b.y - c.y);
  if (!w.marsz) {
    if (dO < MARSZ.dalej || dC < MARSZ.przodem + 250 || w.marszPo || b.stan !== 'wolny') return undefined;
    if (w.nieMa || Math.hypot(w.x - b.x, w.y - b.y) > 420) { const a = Math.atan2(OGNISKO.y - b.y, OGNISKO.x - b.x), q = { x: b.x + Math.cos(a) * 200, y: b.y + Math.sin(a) * 200 }; zderzenia(q, 16); w.x = q.x; w.y = q.y; w.widac = 0; }   // wychodzi z mgły od strony obozu
    w.marsz = 'razem'; w.marszT = 0; w.nieMa = false; w.zw = null; w.stan = 'stoi'; w.t = 0; w.objazd = null; w.ostP = null;
  }
  w.marszT += dt;
  if (w.marsz === 'razem') {
    if (dO < MARSZ.wraca) { w.marsz = 'znika'; w.marszT = 0; }
    else if (dC < MARSZ.przodem) { w.marsz = 'przodem'; w.marszPo = true; w.marszT = 0; powiedz(gra, 'Zwiad. Zaraz wracam.', 3.2, 'wedrowiec'); }
  }
  if (w.marsz !== 'razem') {
    if (w.marszT > (w.marsz === 'przodem' ? 2.4 : 0)) w.widac = Math.max(0, (w.widac ?? 1) - dt / 1.3);
    if (w.widac <= 0) { w.nieMa = true; w.marsz = null; }
    return w.marsz === 'przodem' ? { x: c.x, y: c.y } : null;
  }
  w.widac = Math.min(1, (w.widac ?? 1) + dt / 0.9);
  const d = Math.hypot(b.x - w.x, b.y - w.y); if (w.idzieZ ? d < MARSZ.staje : d < MARSZ.rusza) { w.idzieZ = false; w.strona = b.x >= w.x ? 1 : -1; return null; }
  w.idzieZ = true; const k = Math.atan2(w.y - b.y, w.x - b.x); return { x: b.x + Math.cos(k) * MARSZ.odstep, y: b.y + Math.sin(k) * MARSZ.odstep };
}
function zwiad(gra, dt) {
  const w = gra.wedr, b = gra.bohater, h = gra.handlarz, O = OGNISKO, m = MIEJSCE_HANDLARZA, dalej = Math.hypot(b.x - O.x, b.y - O.y), F = gra.faza;
  if (F === 'wstep') { if (dalej < 300) gra.bylPrzyOgniu = true; else if (gra.bylPrzyOgniu && dalej > 480) gra.wyszedl = true; }   // o zmierzchu: jak bohater odejdzie od obozu, zmieniają się przy ogniu
  const ZD = ROZDZIAL.starzecZDala, zdala = ZD && ZD.noc === NOC_KURHANU && gra.etap === ZD.etap;
  const brak = F === 'wstep' ? !!gra.wyszedl
    : F === 'przerwa' ? gra.etap >= 1 && !zdala && gra.fazaCzas > NOC.ostrzezenie && !(h.odszedl === gra.etap && h.widac < 0.1)
    : F === 'wedrowka' || F === 'odchodzi' ? w.nieMa || !(rozmowaCzeka(gra) && !w.ranoPo && dalej < 700 && (gra.dzienT = (gra.dzienT || 0) + dt) < 150) : false;
  const wolny = ['siedzi', 'siada', 'stoi', 'idzie', 'wstaje'].includes(w.stan);
  if (gra.zwiadKat == null) {   // kierunek bez ławek i głazów po drodze, jak najdalej od Starca
    const a0 = Math.atan2(O.y - m.y, O.x - m.x), S = { x: O.x + WEDROWIEC.siedzi.dx, y: O.y + WEDROWIEC.siedzi.dy }; let naj = -1; gra.zwiadKat = a0; gra.zwiadDl = 200;
    for (let k = 0; k < 17; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.24; let r = 10; for (; r < 215; r += 9) { const x = S.x + Math.cos(a) * r, y = S.y + Math.sin(a) * r, q = { x, y }; zderzenia(q, 14); if (Math.hypot(q.x - x, q.y - y) > 1.5 || Math.hypot(x - O.x, y - O.y) < 42) break; }
      if (r > naj + 25) { naj = r; gra.zwiadKat = a; gra.zwiadDl = Math.max(40, r - 12); } if (r >= 200) break; }
  }
  const cel = l => ({ x: O.x + WEDROWIEC.siedzi.dx + Math.cos(gra.zwiadKat) * l, y: O.y + WEDROWIEC.siedzi.dy + Math.sin(gra.zwiadKat) * l });
  if (brak && !w.nieMa && wolny) {
    if (!w.zw) { w.zw = { t: 0 }; if (!w.zwiadMowil && dalej < 420 && F !== 'wedrowka') { w.zwiadMowil = 1; powiedz(gra, 'Zwiad. Zaraz wracam.', 3.2, 'wedrowiec'); } if (dalej > 900) w.widac = 0; }
    w.zw.t += dt; if (w.zw.t > 1.5) w.widac = Math.max(0, (w.widac ?? 1) - dt / 1.3);
    if ((w.widac ?? 1) <= 0) { w.nieMa = true; w.zw = null; }
  } else if (!brak && (w.nieMa || w.zw)) {
    if (w.nieMa) { const q = cel(Math.min(gra.zwiadDl, 170)); w.x = q.x; w.y = q.y; w.stan = 'stoi'; w.t = 0; w.widac = 0; w.objazd = null; w.ostP = null; }
    w.nieMa = false; w.zw = null; const q = gra.kolejkaMysli || [], czeka = q.findIndex(k => k.tekst === 'Zwiad. Zaraz wracam.');   // nie zdążył powiedzieć, że idzie: nic nie mówi
    if (czeka >= 0) q.splice(czeka, 1); else if (w.zwiadMowil === 1 && F === 'przerwa' && gra.fazaCzas > NOC.ostrzezenie) { w.zwiadMowil = 2; powiedz(gra, 'Nic. Cisza.', 2.8, 'wedrowiec'); }
  } else if (!brak) w.widac = Math.min(1, (w.widac ?? 1) + dt / 0.9);
  return w.zw ? cel(gra.zwiadDl) : null;   // dokąd idzie
}
function zakonczRozmowe(gra) {
  const r = gra.rozmowa; gra.rozmowa = null;
  const mysli = r.mysli || [];
  if (r.kto === 'wedrowiec') { gra.wedr.ranoPo = true; if (gra.faza === 'przerwa') gra.fazaCzas = Math.max(gra.fazaCzas, 12); return true; }   // v628: po rozmowie fala nie rusza od razu
  if (r.kto === 'starzec') {                                             // v506: po rozmowie Starzec od razu handluje
    gra.starzecWizyty.push(r.wizyta); dodajPoszlake(gra, ROZDZIAL.starzecSlad);   // v627: ślad tylko tam, gdzie go rozdział ma (Bagno: BA_STARZEC)
    gra.handel = true; if (gra.handlarz) gra.handlarz.wizyty++; gra.zdarzenia.push({ typ: 'handel' });
    for (const m of mysli) gra.poRozmowie.push({ t: gra.czas + 0.5, tekst: m });
    return true;
  }
  gra.porozmawiano = true; gra.dary.wir = true;
  powiedz(gra, 'Ręka pali inaczej. Jakby woda szła za nią.', 4.5);
  let t = gra.czas + 5.5;
  for (const m of [...mysli, ...(ROZDZIAL.poRozmowie ? [ROZDZIAL.poRozmowie] : []), ...(gra.poszlaki.includes('BA_STARZEC') && ROZDZIAL.poStarcu ? [ROZDZIAL.poStarcu] : [])]) {   // „Czy je.”, „Nie zdjęła…”, „Kładka pusta…”
    gra.poRozmowie.push({ t, tekst: m }); t += (DLUGOSC_GLOSU[GLOSY_MYSLI[m]] || 3.5) + 1.2;
  }
  gra.zdarzenia.push({ typ: 'dar', id: 'wir' });
  if (gra.faza === 'swit') gra.fazaCzas = Math.max(gra.fazaCzas, t - gra.czas + 3);
  return true;
}
// Zwraca true, gdy rozmowa się skończyła. dosc: „Nic więcej” na liście pytań.
export function dalejRozmowa(gra, dosc = false) {
  const r = gra.rozmowa; if (!r) return true;
  if (r.etap === 'wybor') return false;   // v628: trzeba wybrać
  r.krok++;
  if (r.etap === 'pytania') { if (dosc || !pytaniaRozmowy(gra).length) { r.etap = 'koniec'; r.i = 0; if (!listaRozmowy(gra, r).length) return zakonczRozmowe(gra); } return false; }
  const l = liniaRozmowy(gra); if (l && l.mysl) (r.mysli = r.mysli || []).push(l.mysl);
  r.i++;
  if (r.i < listaRozmowy(gra, r).length) return false;
  return przejdzDalej(gra);
}

// v826 (uwaga Neona z filmu, Sal: „drobne uwagi po filmiku”): Rycerz na wejściu podchodzi spokojnie, staje przed bohaterem, mówi swoje i dopiero wtedy zaczyna walkę.
const STAJE = { mowi: 345, dystans: 300, blisko: 110, najdluzej: 14, po: 0.35, wychodzi: 410 };
const WITA_RYCERZA = 'Ten pancerz… to on pisał te kartki. Czekał przy ogniu.';
// v827 (nagranie Sala 18:38: stał dokładnie tam, skąd wychodzi Rycerz, więc sceny nie było): wychodzi zawsze z daleka, najchętniej od południa, i tak, żeby nic ich nie dzieliło
function zDaleka(b, p) {
  if (Math.hypot(p.x - b.x, p.y - b.y) >= STAJE.wychodzi - 40) return;
  for (const k of [90, 65, 115, 40, 140, 10, 170, -30, -150, -90]) {
    const a = k * Math.PI / 180, q = { x: b.x + Math.cos(a) * STAJE.wychodzi, y: b.y + Math.sin(a) * STAJE.wychodzi }, q0 = { ...q };
    if (q.x < 120 || q.y < 120 || q.x > SZER - 120 || q.y > WYS - 120) continue;
    zderzenia(q, 30); if (Math.hypot(q.x - q0.x, q.y - q0.y) > 60 || Math.hypot(q.x - b.x, q.y - b.y) < STAJE.wychodzi - 60 || drogaPotwora({ x: q.x, y: q.y, promien: 26 }, b)) continue;
    p.x = q.x; p.y = q.y; return;
  }
}
function czekaZeSlowem(gra, e, b, d) {
  e.stajeOd ??= gra.czas;
  if (d <= STAJE.mowi && !e.stanal) {   // v829: jego słowa idą od razu, bez czekania w kolejce za myślami bohatera, także przy powtórce
    e.stanal = gra.czas; gra.mysl.mowiDo = gra.mysl.czytaDo = 0; gra.kolejkaMysli = []; if (gra.wFali) gra.wFali.juz = gra.wFali.juz.filter(i => ETAPY[gra.etap].wFali[i] !== e.staje);
  }
  const m = gra.mysl, mowi = m.tekst === e.staje.tekst; if (mowi && e.stanal && !e.powiedzial) e.powiedzial = m.mowiDo > 0 ? m.mowiDo : gra.czas + 3;
  if (e.pominiete || (!gra.scenaBossa && d < STAJE.blisko) || (e.powiedzial && gra.czas > e.powiedzial + STAJE.po) || gra.czas - e.stajeOd > STAJE.najdluzej) { e.staje = null; e.t = 0; gra.scenaBossa = false; if (!gra.bossPowtorki) powiedz(gra, WITA_RYCERZA, 4); return false; }
  return true;
}
// v829 (Sal, drugi raz: „dalej nie ma tego Wejście Rycerza”): kto biegł mu naprzeciw albo bił, ten po sekundzie miał już walkę. Na czas wejścia (ok. 5 s) bohater stoi i patrzy, nikt nikogo nie rani.
// E pomija; przy powtórce po upadku pomija też cios.
// v831 (Sal: „to zbliżenie robi dobrą robotę… jak się przemienia… też zbliżenie”): to samo na czas przemiany Rycerza (film Sala). Tu pomija tylko E, bo przemiana wypada w środku walki i cios by ją gubił.
// v832 (filmy Sala i Atiego): tak samo wrzask Wiedźmy w połowie życia i chwila, w której pada na kolana (gra.kleczy.scena: ile jeszcze trwa).
const przemieniaSie = e => (e.typ.pojedynek || e.typ.czary) && e.stan === 'przemiana' && e.zycie > 0;
const KLEKA = 6.1;
function scenaBossa(gra, w) {
  const b = gra.bohater, kl = gra.kleczy;
  if (kl && kl.scena > 0) {
    kl.scena -= gra.krokDt || 0; if (w.akcja && kl.scena < KLEKA - 0.8) { kl.scena = 0; gra.zdarzenia.push({ typ: 'przemiana_pominieta' }); }
    gra.scenaBossa = kl.scena > 0; b.nietykalny = Math.max(b.nietykalny, 0.1); return stoiIPatrzy(w, b, kl, gra.krokDt);
  }
  const e = gra.wrogowie.find(q => (q.staje && q.zycie > 0) || przemieniaSie(q));
  gra.scenaBossa = !!e && gra.faza === 'walka' && b.stan !== 'upadl' && !b.wChacie;
  if (!gra.scenaBossa) return w;
  const pm = przemieniaSie(e);
  if (pm) { if (e.t > 0.8 && w.akcja && !e.pominalPrzemiane) { e.pominalPrzemiane = true; e.t = e.typ.przemiana.czas; gra.zdarzenia.push({ typ: 'przemiana_pominieta' }); } }
  else { gra.scenaOd = gra.scenaKto === e ? gra.scenaOd : gra.czas; gra.scenaKto = e; }
  if (!pm && gra.czas - gra.scenaOd > 0.8 && (w.akcja || (gra.bossPowtorki && w.atakStart))) { e.pominiete = true; if (gra.mysl.tekst === e.staje.tekst) gra.mysl.mowiDo = 0; }
  b.nietykalny = Math.max(b.nietykalny, 0.1); if (!pm) e.zycie = e.zycieMax;
  return stoiIPatrzy(w, b, e, pm ? gra.krokDt : 0);
}
const SCENA_BOK = { x: 150, y: -6 };
function stoiIPatrzy(w, b, e, dt = 0) {
  const c = {}; for (const k in w) c[k] = typeof w[k] === 'boolean' ? false : typeof w[k] === 'number' ? 0 : null;
  // v833 (Sal: „stałem przy nim, jak się zbliżyło, i ucinało postać”): kto stoi za blisko albo pod napisem, odchodzi na bok, żeby na zbliżeniu było widać oboje
  const dx = b.x - e.x, dy = b.y - e.y, S = SCENA_BOK; let bok = null;
  if (!dt) bok = null; else if (e.scenaBok) bok = e.scenaBok; else if (Math.abs(dx) < 400 && ((Math.abs(dx) < S.x - 12 && dy > -190) || dy > 24) && dy < 300) bok = e.scenaBok = { s: dx < 0 ? -1 : 1, t: 0, d: 1e9 };
  if (bok && !bok.koniec) {
    const cx = e.x + bok.s * Math.max(S.x, Math.min(230, Math.abs(dx))) - b.x, cy = e.y + S.y - b.y, d = Math.hypot(cx, cy); bok.t += dt;
    if (d < 14 || bok.t > 3) bok.koniec = true;
    else { if (bok.t - (bok.spr || 0) > 0.35) { if (d > bok.d - 8 && !bok.zmiana) { bok.s *= -1; bok.zmiana = true; } bok.spr = bok.t; bok.d = d; } c.ruchX = cx / d; c.ruchY = cy / d; }
  }
  c.kat = Math.atan2(e.y - b.y, e.x - b.x); return c;
}
// v505 (R2_BAGNO §6, §6a): kwestie w trakcie fali z pliku rozdziału (ETAPY[n].wFali): po sekundach, po klątwie,
// gdy pojawi się dany wróg albo gdy bossowi spadnie życie. kto: 'wiedzma' (głos z daleka, jej portret) albo bohater.
function kwestieWFali(gra) {
  const K = ETAPY[gra.etap] && ETAPY[gra.etap].wFali; if (!K) return;
  if (!gra.wFali || gra.wFali.etap !== gra.etap) gra.wFali = { etap: gra.etap, juz: [], klatwa: false };
  const W = gra.wFali;
  K.forEach((k, i) => {
    if (W.juz.includes(i) || gra.bossPadl) return;
    const boss = k.bossZycie != null && gra.wrogowie.find(e => e.typ.boss && e.zycie > 0);
    const tak = k.staje && gra.wrogowie.some(e => e.staje) ? gra.wrogowie.some(e => e.staje && e.stanal && !e.pominiete)   // v826: mówi, kiedy stanie
      : k.po != null ? gra.walkaCzas >= k.po
      : k.klatwa ? W.klatwa
      : k.wrog ? gra.wrogowie.some(e => e.typ === WROGOWIE[k.wrog] && e.zycie > 0 && (e.widac ?? 1) > 0.5)
      : boss ? boss.zycie <= boss.zycieMax * k.bossZycie : false;
    if (!tak) return;
    W.juz.push(i); const d = DLUGOSC_GLOSU[GLOSY_MYSLI[k.tekst]];
    powiedz(gra, k.tekst, d ? d + 0.6 : 4, k.kto || null);
  });
}

// v539 (E0.8a): próg długiej Skazy 0–3 (SKAZA_PROGI w dane.js). gra.skazaProg czyta obraz; zmiana progu wysyła skaza_prog.
export function skazaProg(gra) { const s = gra.przemiana || 0, P = SKAZA_PROGI.progi; return s >= P[2] ? 3 : s >= P[1] ? 2 : s >= P[0] ? 1 : 0; }
function pilnujSkazy(gra) {
  const prog = skazaProg(gra), wyp = (gra.przemiana || 0) >= 1;
  if (gra.skazaProg == null) { gra.skazaProg = prog; gra.skazaWypalona = wyp; return; }   // nowa gra albo wczytany stan: bez zdarzenia
  if (prog !== gra.skazaProg || wyp !== gra.skazaWypalona) {
    gra.zdarzenia.push({ typ: 'skaza_prog', prog, wczesniej: gra.skazaProg, wypalenie: wyp });
    gra.skazaProg = prog; gra.skazaWypalona = wyp;
  }
}
// v641 (Sal, 23 XII, karta „Wszystkie trzy poprawki”): kto na Zwykłej albo Średniej padnie w walce z bossem, wraca do początku tej walki,
// z zapasami, z jakimi do niej wszedł. W zwykłych falach dalej wraca cała noc.
// v820 (Sal, 29.12: „jak dojdziesz do bossa to walczysz z nim od razu, może jedna powtórka”): na Trudnej jedna taka powtórka na noc, druga przegrana cofa całą noc.
export const ostatniaProba = gra => trudnosc() === 'trudna' && (gra.bossPowtorki || 0) >= 1;
export const ostatniaPowtorka = () => trudnosc() === 'trudna';
export const powrotDoBossa = gra => !ostatniaProba(gra) && !!gra.bossStart && gra.etap === ETAPY.length - 1;
const zapasyTeraz = gra => ({ przemiana: gra.przemiana || 0, mikstury: gra.bohater.mikstury, odtrutki: gra.odtrutki || 0, rzuty: { ...(gra.rzuty || {}) } });
function powtorzNoc(gra, pochlonieta) {
  const doBossa = powrotDoBossa(gra), N = doBossa ? gra.bossStart : gra.nocStart, b = gra.bohater;
  if (N) {
    b.mikstury = Math.min(maxMikstur(gra), Math.max(b.mikstury, N.mikstury)); gra.odtrutki = Math.max(gra.odtrutki || 0, N.odtrutki);
    for (const id in N.rzuty) gra.rzuty[id] = Math.max(gra.rzuty[id] || 0, N.rzuty[id]);
    gra.przemiana = N.przemiana;
  }
  const S = SKAZA_PROGI, kara = (S.smierc[0] + Math.random() * (S.smierc[1] - S.smierc[0])) * skazaNocy(gra);   // v602: świeca
  gra.przemiana = pochlonieta || (gra.przemiana || 0) + kara >= 1 ? S.wypalenieDo : (gra.przemiana || 0) + kara;
  gra.handlarz.odszedl = gra.handlarz.byl = null;   // v628
  if (ROZDZIAL.kamien && ROZDZIAL.kamien.noc === NOC_KURHANU) { if (doBossa) kamienDoWalki(gra); else zapomnijKamien(gra); if (!gra.wedr && ROZDZIAL.wedrowiecPrzyOgnisku) gra.wedr = nowyWedrowiec(); const q = doBossa && celWedrowca(gra, ROZDZIAL.kamien); if (q && gra.wedr) Object.assign(gra.wedr, { x: q.x, y: q.y, stan: 'stoi' }); }   // v631: noc od nowa, więc i on znowu siedzi przy ogniu, i wybór od nowa
  gra.pochlonieta = false; if (doBossa) { gra.napoj = N.napoj; gra.bossPowtorki = (gra.bossPowtorki || 0) + 1; } else { gra.bossPowtorki = 0; gra.etap = 0; gra.bossStart = null; gra.napoj = null; gra.wNocy = { mikstury: 0, rytualy: 0, masc: 0 }; }   // v599: noc od nowa, ceny od nowa
  gra.pochodnie = []; gra.sol = null; if (gra.podszewka) gra.podszewka.fala = null;   // v791
  gra.nastawWolne = true;   // v721: po upadku można wybrać od nowa, a dotychczasowe działa dalej
  gra.sidla = sidlaNocy(gra).slice(-HANDLARZ.sidla.max).map(s => ({ ...s, x: s.x0, y: s.y0, zamkniete: false }));   // v604: stoją znowu, jak reszta przygotowań
  gra.faza = 'przerwa'; gra.fazaCzas = doBossa ? 6 : NOC.przerwa;   // v835 (Sal: po przegranej z Wiedźmą „wracasz prosto do walki” było źle): 6 s na oddech zamiast pełnych 30 s ciszy
  gra.kwestie = []; gra.portale = []; gra.ostrzezono = false;
  rozliczZastaw(gra, false);   // v609
  gra.kolejkaMysli = []; gra.mysl.mowiDo = gra.mysl.czytaDo = 0;   // v835: kwestie z przegranej walki nie wchodzą na nową
  powiedz(gra, 'Znowu ten ogień. Znowu ta noc.', NOC.przerwa);
}
// v540 (E0.8b): wypalenie, Skaza 100%: „Klątwa Cię pochłonęła”, porażka nocy i powtórka od jej początku ze Skazą 70% (v577, było 85%). Poza nocą tylko cofnięcie do 70%.
function pilnujWypalenia(gra) {
  if ((gra.przemiana || 0) < 1 || gra.pochlonieta || gra.faza === 'upadek') return;
  const b = gra.bohater, wNocy = gra.nocStart && (gra.faza === 'walka' || gra.faza === 'przerwa') && !gra.krypta;
  if (!wNocy) { gra.przemiana = SKAZA_PROGI.wypalenieDo; powiedz(gra, 'Klątwa Cię pochłonęła.', 3.5); return; }
  gra.pochlonieta = true; b.stan = 'upadl'; b.zycie = 0; b.smuga = 0; gra.upadekDzien = null;
  gra.faza = 'upadek'; gra.fazaCzas = NOC.powrot; gra.statystyki.upadki++;
  powiedz(gra, 'Klątwa Cię pochłonęła.', NOC.powrot);
}
// v540 (E0.8b): rytuał oczyszczenia na Stole: jedno dowolne trofeum, Skaza −30%
export function trofeaWPlecaku(gra) { return Object.keys(PRZEDMIOTY).filter(id => PRZEDMIOTY[id].trofeum && (gra.plecak[id] || 0) > 0); }
// v599 (SKLEP_EKONOMIA §5, Sal 22 XII): kolejny rytuał tej samej nocy kosztuje o jedno trofeum więcej (1, 2, 3…). ids: lista oddanych trofeów (mogą się powtarzać)
export function kosztRytualu(gra) { return 1 + ((gra.wNocy && gra.wNocy.rytualy) || 0); }
export function mozeRytual(gra) { return (gra.przemiana || 0) > 0 && trofeaWPlecaku(gra).reduce((s, id) => s + gra.plecak[id], 0) >= kosztRytualu(gra); }
export function rytualOczyszczenia(gra, ids) {
  const l = Array.isArray(ids) ? ids : [ids]; if (!mozeRytual(gra) || l.length !== kosztRytualu(gra)) return false;
  if (l.some(id => !PRZEDMIOTY[id] || !PRZEDMIOTY[id].trofeum || (gra.plecak[id] || 0) < l.filter(x => x === id).length)) return false;
  for (const id of l) { gra.plecak[id]--; if (!gra.plecak[id]) delete gra.plecak[id]; }
  gra.wNocy.rytualy++;
  gra.przemiana = Math.max(0, (gra.przemiana || 0) - SKAZA_PROGI.rytual);
  gra.zdarzenia.push({ typ: 'wypal', x: gra.bohater.x, y: gra.bohater.y }); return true;
}
const JEDNORAZOWE = ['atakStart', 'unik', 'klatwa', 'wir', 'um', 'mikstura', 'odtrutka', 'bomba', 'noze', 'trucizna', 'pochodnia', 'sol'];
export function aktualizuj(gra, dt, w) {
  // kartka podniesiona w walce czeka na ciszę po fali (Patryk, 26 XI 13:27: trzy kartki w minutę przerywały walkę)
  if (gra.wybor || gra.czytana !== null || gra.stol || gra.handel || gra.rozmowa || gra.decyzja || gra.sen) { gra.wStopie = null; return; }      // v626: sen; wybór ulepszenia, kartka, stół, handel albo rozmowa z wiedźmą: noc czeka
  // v714: kliknięcie w czasie krótkiego zatrzymania po trafieniu albo parowaniu przepadało (cios, unik, umiejętność, mikstura). Teraz czeka na pierwszą klatkę ruchu.
  if (gra.zatrzymanie > 0) { const Z = gra.wStopie || (gra.wStopie = {}); for (const k of JEDNORAZOWE) if (w[k] != null && w[k] !== false) Z[k] = w[k]; }
  else if (gra.wStopie) { for (const k in gra.wStopie) if (w[k] == null || w[k] === false) w[k] = gra.wStopie[k]; gra.wStopie = null; }
  if (gra.zatrzymanie > 0) { gra.zatrzymanie -= dt; return; }   // krótkie zatrzymanie po trafieniu: czuć ciężar ciosu
  gra.czas += dt; for (const d of gra.dzwonki || []) d.t -= dt;   // v716: znak strony także w ciszy przed falą
  pilnujSkazy(gra); pilnujWypalenia(gra);
  if (gra.kolejkaMysli && gra.kolejkaMysli.length && !(zajeteDo(gra.mysl, gra.kolejkaMysli[0].kto) > gra.czas)) {   // v508: kwestie czekające na koniec nagrania
    const q = gra.kolejkaMysli; while (q.length && !GLOSY_MYSLI[q[0].tekst] && gra.czas - q[0].od > 9) q.shift();   // stary napis bez głosu przepada
    if (q.length) { const k = q.shift(); powiedz(gra, k.tekst, k.czas, k.kto); }
  }
  if (gra.poRozmowie.length && gra.czas >= gra.poRozmowie[0].t) { const m = gra.poRozmowie.shift(); if (m.kartka) { gra.zdarzenia.push({ typ: 'kartka', x: m.x, y: m.y }); if (gra.faza === 'walka') gra.nowe = (gra.nowe || []).concat(m.kartka - 1); else gra.czytana = m.kartka - 1; return; } dodajPoszlake(gra, m.flaga); serceBije(gra, m.serce); powiedz(gra, m.tekst, (DLUGOSC_GLOSU[GLOSY_MYSLI[m.tekst]] || 3.5) + 0.6, m.kto || null); }   // v511: też kto i flaga (Rycerz po śmierci, amulet)   // v505/v506: myśli po rozmowie, po kolei
  if (gra.wyborPo && !gra.wybor) { gra.wyborPo.za -= dt; if (gra.wyborPo.za <= 0) { gra.wybor = gra.wyborPo.l; gra.wyborPo = null; gra.zdarzenia.push({ typ: 'wybor' }); } }   // v472 (#30)
  for (const e of gra.wrogowie) if (!e._spotkany && e.zycie > 0 && e.stan !== 'spi' && (e.widac ?? 1) > 0.6 && Math.hypot(e.x - gra.bohater.x, e.y - gra.bohater.y) < 460) { e._spotkany = true; const t = e.typ.nazwa; if (BESTIARIUSZ[t] && gra.bestie[t] == null) gra.bestie[t] = 0; }   // v719: cień w bestiariuszu
  if (gra.faza !== 'koniec') gra.statystyki.czas += dt;
  gra.wstrzas = Math.max(0, gra.wstrzas - dt * 30);
  if (gra.mysl.czas > 0) gra.mysl.czas -= dt;
  gra.krokDt = dt; w = scenaBossa(gra, w);   // v829

  if (gra.faza === 'wstep' || gra.faza === 'krypta') odkrywanie(gra, w, dt);
  else { gra.odkryj = null; gra.przyjrzyj = null; }   // v597 (Sal: „nie mogę nic kupić u handlarza”): „Przyjrzyj się bliżej” z wieczoru zostawało na całą noc i zabierało E handlarzowi, ognisku i stołowi
  gra.kamienAkcja = null; POM_KAMIENIA.gra = gra;
  if (gra.kamien) { krokKamienia(gra, dt, w, ROZDZIAL.kamien, POM_KAMIENIA); dzienKamienia(gra, dt, w, ROZDZIAL.kamien, POM_KAMIENIA, () => otworzKopiec(gra)); }   // v631
  const zagada = !przyKamieniu(gra) && mozeZagadac(gra); if (zagada && w.akcja) { w.akcja = false; zagadajWedrowca(gra); return; }   // v628
  aktualizujBohatera(gra, dt, w); if (gra.kamienAkcja && gra.bohater.stan === 'wolny') gra.akcja = gra.kamienAkcja; else if (scenaKamienia(gra)) gra.akcja = null; if (zagada && gra.bohater.stan === 'wolny') gra.akcja = 'wedrowiec';
  if (WNETRZA.length) krokWnetrz(gra, dt, w, WNETRZA);   // v785
  if (gra.bohater.drewno && (gra.bohater.stan === 'cios' || gra.faza === 'swit' || gra.faza === 'wedrowka')) gra.bohater.drewno = false;   // v898 (film 90:15 do 98:45): kto bije mieczem, ten upuścił polano; rano też już go nie niesie
  if (gra.scenaBossa) gra.akcja = null;   // v829
  if (gra.odkryj && gra.bohater.stan === 'wolny' && !gra.bohater.spi) gra.akcja = 'obejrzyj';
  else if (gra.przyjrzyj && gra.bohater.stan === 'wolny' && !gra.bohater.spi) gra.akcja = 'przyjrzyj';   // v506
  {                                                                     // stół w izbie: poza walką
    const b = gra.bohater;
    if (STOL_NA_POLANIE && !gra.akcja && b.wChacie && b.stan === 'wolny' && !b.spi && gra.faza !== 'walka' && Math.hypot(b.x - CHATA.stol.x, b.y - CHATA.stol.y) < CHATA.stol.r + b.promien) {
      gra.akcja = 'stol'; if (w.akcja) { w.akcja = false; gra.stol = true; }
    }
    const pn = ROZDZIAL.rysunek && ROZDZIAL.rysunek.oboz && ROZDZIAL.rysunek.oboz.pien;   // v501: Stół polowy przy pniu z siekierą obok ogniska
    if (pn && !gra.akcja && !b.wChacie && b.stan === 'wolny' && !b.spi && !b.siedzi && !b.drewno && gra.faza !== 'walka' && Math.hypot(b.x - (OGNISKO.x + pn.dx), (b.y - (OGNISKO.y + pn.dy)) * 1.2) < STOL_OBOZ.r
        && Math.hypot(b.x - (OGNISKO.x + pn.dx), b.y - (OGNISKO.y + pn.dy)) < Math.hypot(b.x - STOS_DREWNA.x, b.y - STOS_DREWNA.y)) {   // stos obok (Kurhan): bliżej stosu bierzesz polano
      gra.akcja = 'stol'; if (w.akcja) { w.akcja = false; gra.stol = true; }
    }
    const kw = ROZDZIAL.rysunek && ROZDZIAL.rysunek.oboz && ROZDZIAL.rysunek.oboz.kowadlo;   // v509: Kowal (Kurhan) albo osełka i kowadło polowe przy ognisku
    if (kw && !gra.akcja && !b.wChacie && b.stan === 'wolny' && !b.spi && !b.siedzi && !b.drewno && gra.faza !== 'walka' && Math.hypot(b.x - (OGNISKO.x + kw.dx), (b.y - (OGNISKO.y + kw.dy)) * 1.2) < STOL_OBOZ.r) {
      gra.akcja = ROZDZIAL.kowal && ROZDZIAL.kowal.npc ? 'kowal' : 'oselka'; if (w.akcja) { w.akcja = false; gra.handel = gra.akcja; }
    }
  }
  handlarz(gra, dt, w);
  if (gra.wedr && !gra.wnetrze) wedrowiec(gra, dt);   // v785: czeka na dworze
  for (const e of gra.wrogowie) if (e.typ.nazwa === 'wedrowiec' && e.zycieMax) mowaWedrowca(gra, e, dt);   /* v309 */
  { const b = gra.bohater; if (gra.faza === 'walka' && (gra.przemiana || 0) >= PIOLUN.prog && b.zycie > PIOLUN.minZycia && b.stan !== 'upadl') b.zycie = Math.max(PIOLUN.minZycia, b.zycie - PIOLUN.ubytek * dt); }   /* v311: wysoki żar wysysa życie w walce */
  if (gra.kleczy && gra.faza !== 'walka' && !gra.porozmawiano && !gra.akcja) {   // pokonana wiedźma czeka na rozmowę
    const b = gra.bohater;
    if (b.stan === 'wolny' && Math.hypot(b.x - gra.kleczy.x, b.y - gra.kleczy.y) < 120) { gra.akcja = 'rozmowa'; if (w.akcja) { w.akcja = false; zacznijRozmowe(gra, 'wiedzma'); gra.zdarzenia.push({ typ: 'rozmowa' }); } }
  }
  aktualizujCele(gra, dt, w);
  if (STRAZNIK) straznikKopalni(gra, dt);   // E0.3aa: było „czy to Kurhan”
  if (gra.krypta) krypta(gra, dt, w);   // E0.3ax: trwa przebieg krypty (startKrypty)
  potworyKopca(gra, dt);
  aktualizujWrogow(gra, dt); sidlaWNocy(gra);
  if (gra.kamien) walkaKamienia(gra, dt, ROZDZIAL.kamien, POM_KAMIENIA, POMOCNICY_BOSSA - gra.wrogowie.filter(o => !o.typ.boss && o.stan !== 'martwy').length);   // v631
  aktualizujPociski(gra, dt);
  aktualizujRzuty(gra, dt);
  aktualizujKrew(gra, dt);
  aktualizujEtapy(gra, dt);
}

// ---------- bohater ----------
// Wynurzający się z portalu albo ziemi: do 27 XI miecz przez nich przechodził (Przemek, 20:02, film: „mój cios nic nie robi, wchodzę w tłum”).
// Teraz da się ich ciąć, gdy widać ich choć w jednej trzeciej; cięty kończy wynurzanie i musi się zebrać.
// Upiór (bagno): miecz przez niego przechodzi, chyba że gęstnieje do ataku albo zaraz po nim. Klątwa rani go zawsze.
export const gesty = e => !e.typ.duch || (e.stan === 'zamach' && e.t > (e.typ.zamach * 0.35)) || e.stan === 'skok' || (e.stan === 'odpoczynek' && e.t < e.typ.okno) || e.stan === 'ogluszony';
const roznicaKata = (a, b) => ((a - b) % TAU + TAU * 1.5) % TAU - Math.PI;
// Pełzacz (bagno): pancerz na grzbiecie i łbie odbija cięcie od przodu. Ogłuszony (klątwa, mocny cios) jest odsłonięty.
const wPancerz = (e, b) => e.typ.pancerz && e.stan !== 'ogluszony' && Math.abs(roznicaKata(Math.atan2(b.y - e.y, b.x - e.x), e.kier ?? 0)) < e.typ.pancerz.kat;
const nieDoTrafienia = e => e.stan === 'martwy' || ((e.stan === 'wynurza' || e.stan === 'mgla') && e.widac < 0.3);
function najblizszyWrog(gra, zasieg) {
  const b = gra.bohater; let naj = null, nd = zasieg;
  for (const e of gra.wrogowie) {
    if (nieDoTrafienia(e)) continue;
    const d = Math.hypot(e.x - b.x, e.y - b.y) - e.promien;
    if (d < nd) { nd = d; naj = e; }
  }
  return naj;
}

// Kierunek cięcia: palec przeciągnięty po ekranie, potem mysz, a gdy nic nie celuje, najbliższy wróg albo kierunek patrzenia.
function celKat(gra, w) {
  const b = gra.bohater;
  if (w.atakKat != null) return w.atakKat;
  if (w.kat != null) return w.kat;
  const e = najblizszyWrog(gra, gra.bron.zasieg + 70);
  if (e) return Math.atan2(e.y - b.y, e.x - b.x);
  return b.kat;
}

function ustawLuk(gra, c) {
  const luk = c.rodzaj === 'obrot' ? Math.PI : gra.bron.luk + (c.mocny ? MOCNY.luk : 0) + (c.finisz ? 0.3 : 0);   // v198: trzecie cięcie serii szerszym łukiem
  c.od = c.kat - c.kier * luk; c.do = c.kat + c.kier * luk; c.aktualny = c.od;
}

function aktualizujBohatera(gra, dt, w) {
  const b = gra.bohater, bron = gra.bron;
  gra.akcja = null;
  if (b.stan === 'upadl') return;
  if (wChacie(gra, dt, w)) return;
  if (idzieDoLawki(gra, dt, w)) return;   // v589: idzie do kłody, żeby na niej usiąść
  if (odpoczynekWObozie(gra, dt, w)) return;   // v270: siedzi przy ogniu albo śpi na posłaniu; v287: przy ognisku na każdej mapie
  b.flash = Math.max(0, b.flash - dt);
  b.nietykalny = Math.max(0, b.nietykalny - dt);

  // kierunek patrzenia: myszka, a bez niej ruch
  let rx = w.ruchX, ry = w.ruchY; const rl = Math.hypot(rx, ry);
  if (rl > 1) { rx /= rl; ry /= rl; }
  if (b.stan !== 'cios' && !b.rzut) {   // v266: w rzucie patrzy na cel
    if (w.kat != null) b.kat = w.kat;
    else if (rl > 0.2) b.kat = Math.atan2(ry, rx);
  }

  // blok przerywa branie zamachu, ładowanie i powrót miecza; samego cięcia nie (27 XI 19:20, Przemek: „sprawdź, jak szybko możesz użyć obrony po ataku”:
  // było 0,3–0,6 s czekania na powrót miecza, teraz najwyżej tyle, ile trwa cięcie, 0,13–0,17 s)
  if (w.blok && b.stan === 'cios' && b.cios.faza !== 'ciecie') { b.stan = 'wolny'; b.cios = null; b.kolejkaAtaku = false; b.atakChce = null; }
  // v481 (do poprawy #32, preferencja B Sala): Shift w bloku płynnie przerywa gardę i od razu biegnie (gdy jest ruch i kondycja)
  const sprintZBloku = w.blok && w.sprint && rl > 0.3 && !b.bezTchuBieg && (b.biegnie || b.sila >= BOHATER.bieg.min);
  const chceBlok = w.blok && b.stan === 'wolny' && !sprintZBloku;
  if (chceBlok && !b.blok) b.blokOd = gra.czas;
  b.blok = chceBlok;
  if (b.ciosyCzekaja && b.ciosyCzekaja.length) {   // v482: ciosy czekające 0,06 s na spóźniony blok (trafBohatera)
    const l = b.ciosyCzekaja; b.ciosyCzekaja = [];
    for (const q of l) {
      if (q.e.zycie <= 0 || q.e.stan === 'martwy') continue;
      if (b.blok || gra.czas - q.t >= BOHATER.blok.oknoPo) { const at = q.e.at; q.e.at = q.at; trafBohatera(gra, q.e, true); if (q.e.at === q.at) q.e.at = at; } else b.ciosyCzekaja.push(q);
    }
  }
  if (b.blok && w.kat == null) {                 // bez myszki blok sam obraca się do najgroźniejszego wroga w pobliżu
    let cel = null, ocena = Infinity;
    for (const e of gra.wrogowie) {
      if (e.zycie <= 0 || e.stan === 'martwy') continue;
      const d = Math.hypot(e.x - b.x, e.y - b.y); if (d > BOHATER.blok.zasiegObrotu) continue;
      const o = d - (e.stan === 'zamach' || e.stan === 'skok' ? 150 : 0);
      if (o < ocena) { ocena = o; cel = e; }
    }
    if (cel) { const r = rozn(Math.atan2(cel.y - b.y, cel.x - b.x), b.kat), k = Math.min(Math.abs(r), BOHATER.blok.obrot * dt); b.kat += Math.sign(r) * k; }
  }

  // Kolejka ciosu (28 XI, Jozz: „jest coś bardzo nie tak z kolejkowaniem inputów, odczuwalne najbardziej w atakach”; „postać nie może
  // bez mojej zgody wykonywać ataku, tylko dlatego, że sekundę wcześniej nacisnąłem atak 5 razy”). Było: każde kliknięcie w trakcie ciosu,
  // zachwiania albo upadku czekało bez końca i cios wyskakiwał sam, nawet gdy gracz już uciekał. Teraz cios czeka najwyżej
  // BUFOR_CIOSU s od kliknięcia, a ruch w przeciwną stronę niż cios (ucieczka) kasuje go od razu.
  // E0.5b-2 (Sal 18 XII 06:48): przejście blok → cios. Klik LPM w trakcie bloku nie przepada, jeśli PPM puścisz najwyżej 0,2 s po nim (bufor 150–240 ms z planu B7);
  // starszy klik (dłużej trzymany blok) dalej nie wyskakuje sam po puszczeniu bloku.
  if (w.blok && w.atakStart) b.atakWBloku = gra.czas;
  else if (!w.blok && b.atakWBloku != null) { if (gra.czas - b.atakWBloku <= 0.2 && b.atakChce == null) b.atakChce = gra.czas; b.atakWBloku = null; }
  if (w.blok) { b.kolejkaAtaku = false; b.atakChce = null; }               // cios kliknięty przed blokiem nie wyskakuje sam po jego puszczeniu
  else if (w.atakStart && !(b.stan === 'cios' && b.cios.faza !== 'powrot' && postepCiosu(b.cios) < CIECIA.buforOd)) b.atakChce = gra.czas;   // Paczka 1: cały follow-through (okno combo) buforuje następny cios
  if (w.atakStart) b.lpmOd = gra.czas; else if (!w.atakTrzyma) b.lpmOd = null;   // Paczka 1: od kiedy LPM jest trzymany (próg ładowania 80 ms)   // 11 XII: w trwającym ciosie zapamiętuje dopiero klik z drugiej połowy
  if (b.atakChce != null && b.stan !== 'wolny' && rl > 0.5 && Math.abs(rozn(Math.atan2(ry, rx), b.kat)) > Math.PI * 0.55) b.atakChce = null;
  b.kolejkaAtaku = b.atakChce != null && (b.stan === 'cios' || gra.czas - b.atakChce <= BUFOR_CIOSU);   // 11 XII: klik zapamiętany w ciosie czeka do jego końca
  // E0.5b-1 (decyzja Sala 12 XII, KRYTYCZNE): przytrzymany LPM liczy się jak zbuforowany cios, także gdy klik padł za wcześnie, w pierwszej połowie cięcia.
  // Po serii cięć bohater nie staje i nie czeka na nowe kliknięcie: rusza kolejny cios, a ten od razu przechodzi w ładowanie (trzymanie ≥ progLadowania).
  if (!b.kolejkaAtaku && w.atakTrzyma && !w.blok && b.lpmOd != null && gra.czas - b.lpmOd >= COMBO_CZASY.progLadowania
      && !(b.stan === 'cios' && (b.cios.faza === 'zamach' || b.cios.faza === 'laduje'))) b.kolejkaAtaku = true;
  // unik zapamiętany na 0,3 s (27 XI 19:04, Przemek: „po raz 10 przyciskam unik”, a postać kończy animację):
  // wciśnięty w trakcie cięcia, zachwiania albo innego uniku wykona się, gdy tylko będzie mógł
  // ale nie w pierwszej połowie przewrotu: wciśnięcia klepane w trakcie turlania dawały drugi przewrót
  // (27 XI 19:37, Przemek: „daję raz unik, daje mi unik dwa razy”)
  // audyt_v348 (01_Polana Paczka 3): input buffer na unik (~150 ms) — zapamiętuje wciśnięcie przed końcem innej animacji lub przy mikro-spadku FPS
  if (w.unik && !(b.stan === 'unik' && b.t < (b.unikCzas || BOHATER.unik.czas) * 0.5)) b.unikChce = gra.czas;
  if (w.unik) { b.kolejkaAtaku = false; b.atakChce = null; }
  const chceUnik = w.unik || (b.unikChce != null && gra.czas - b.unikChce < 0.16);
  // audyt_v348 (01_Polana Paczka 3.2 #6): blokada wyzwalania uniku przy HP <= 0 lub śmierci
  const mozeUnik = chceUnik && b.zycie > 0 && b.stan !== 'upadl' && b.sila >= kosztUniku(gra, b) && !(b.chwyt > 0);   // z chwytu topielca nie da się przeturlać
  if (mozeUnik) { b.kolejkaAtaku = false; b.atakChce = null; }                                       // unik ma pierwszeństwo przed kolejnym ciosem
  // brak tchu (27 XI 19:11, Przemek: „gracz potrzebuje feedbacku, że nie może użyć uniku”): każde wciśnięcie bez sił daje dźwięk i błysk kółka kondycji
  if (w.unik && !mozeUnik && !(b.chwyt > 0) && b.stan !== 'upadl') { if (gra.czas - (b.brakTchuOd ?? -9) > 0.2) { b.brakTchuOd = gra.czas; gra.zdarzenia.push({ typ: 'brak_tchu' }); } }
  if (w.unik && !mozeUnik && gra.czas - (b.zadyszkaOd ?? -9) > 2.5 && gra.mysl.czas < 0.5) { b.zadyszkaOd = gra.czas; powiedz(gra, 'Brak tchu. Nie przeturlam się.', 1.2); }

  // klątwa: z wolnego stanu albo w trakcie brania zamachu, gdy pasek jest pełny
  if (w.klatwa && b.klatwa >= 1 && (b.stan === 'wolny' || (b.stan === 'cios' && (b.cios.faza === 'zamach' || b.cios.faza === 'laduje')))) zacznijKlatwe(gra);
  if (gra.wirOdnowa > 0) gra.wirOdnowa = Math.max(0, gra.wirOdnowa - dt);   // v252: Wir z bagna
  // audyt_v348: aktywny wir bagienny utrzymuje się w świecie przez kilka sekund i delikatnie ściąga wrogów ku środkowi leja
  if (gra.wirAktywny) {
    const wa = gra.wirAktywny; wa.t += dt;
    if (wa.t >= wa.czas) { gra.wirAktywny = null; }
    else if (wa.t > WIR.wciaga + WIR.wybuch) {
      const sila = 1 - Math.max(0, (wa.t - (wa.czas - 0.5)) / 0.5);
      for (const e of gra.wrogowie) {
        if (e.zycie <= 0 || e.typ.boss || nieDoTrafienia(e)) continue;
        const dx = wa.x - e.x, dy = wa.y - e.y, d = Math.hypot(dx, dy);
        if (d > 24 && d < wa.R * 0.88) {
          const pull = 38 * sila * (1 - d / wa.R);
          e.x += (dx / d) * pull * dt; e.y += (dy / d) * pull * dt;
        }
      }
    }
  }
  { const K = gra.ksiega;                                               // v275: klawisze 1–3 z księgi; Wir z bagna sam trafia na pierwsze wolne miejsce
    if (gra.dary.wir && !K.wirUlozony) { K.wirUlozony = true; if (!K.miejsca.includes('wir')) { const i = wolnePole(K.miejsca, 'wir'); if (i != null) K.miejsca[i] = 'wir'; } }
    if (gra.dary.doskok && !K.doskokUlozony) { K.doskokUlozony = true; if (!K.miejsca.includes('doskok')) { const i = wolnePole(K.miejsca, 'doskok'); if (i != null) K.miejsca[i] = 'doskok'; } }   // v280
    for (const id in K.odnowy) if (K.odnowy[id] > 0) K.odnowy[id] = Math.max(0, K.odnowy[id] - dt);
    if (b.umChce && gra.czas - b.umChceT > 0.4) b.umChce = null;
    if (w.um == null && b.umChce) { const id = b.umChce; b.umChce = null; uzyjUmiejetnosci(gra, id, w); }
    if (w.um != null) { const id = K.miejsca[w.um]; if (id === 'wir') w.wir = true; else if (id === 'mikstura') w.mikstura = true; else if (id === 'odtrutka') w.odtrutka = true; else if (id === 'piolun') uzyjPiolunu(gra); else if (id === 'masc') { const nie = czemuNieMasc(gra); if (nie) powiedz(gra, nie, 2); else uzyjMasci(gra); } /* v618: mówi, czemu nie teraz */ else if (id === 'sidla') rozstawSidla(gra); else if (RZUTY_NA_PASKU.includes(id)) w[id] = true; else if (id) uzyjUmiejetnosci(gra, id, w); else if (gra.mysl.czas < 0.5) powiedz(gra, `To pole paska jest puste. Umiejętności i rzuty wkładasz w księdze.`, 2); }
    if (b.taniec && b.stan !== 'wolny' && b.stan !== 'cios') b.taniec = null;
    if (b.taniec && (b.stan === 'wolny' || (b.stan === 'cios' && b.cios.faza === 'powrot'))) {   // taniec ostrzy: następne cięcie od razu
      const s0 = b.sila; b.sila = BOHATER.sila;   // v638: koszt tańca wzięty raz, na początku
      b.stan = 'wolny'; b.cios = null; zacznijCios(gra, w, true); b.sila = s0;
      if (b.stan === 'cios') { b.cios.taniec = true; zacznijCiecie(gra, false); b.sila = s0; b.nietykalny = Math.max(b.nietykalny, b.cios.czasCiecia + 0.1); b.odrzutX += Math.cos(b.cios.kat) * 220; b.odrzutY += Math.sin(b.cios.kat) * 220 * PION; }
      if (--b.taniec.n <= 0) b.taniec = null;
    }
  }
  if (w.wir && gra.dary.wir) {
    if (gra.wirOdnowa <= 0 && (b.stan === 'wolny' || (b.stan === 'cios' && (b.cios.faza === 'zamach' || b.cios.faza === 'laduje')))) zacznijWir(gra);
    else if (gra.wirOdnowa > 0) gra.mrugUm = 'wir';   // v281 (plan 1.6, „Wir jeszcze nie wrócił” przy udanym rzucie): tylko mrugnięcie ikony
  }

  if (b.stan === 'wolny') {
    if (mozeUnik) zacznijUnik(gra, rx, ry, rl);
    else if (b.kolejkaAtaku && !b.blok) zacznijCios(gra, w);
  } else if (b.stan === 'cios') {
    const c = b.cios;
    c.t += dt;
    if (c.faza === 'zamach' || c.faza === 'laduje') {
      // audyt_v348 (Combo): kierunek zablokowany na czas zamachu (aktualizacja tylko w trakcie przytrzymanego ładowania mocnego ciosu lub na starcie kolejnego ciosu combo)
      if (c.faza === 'laduje') { c.kat = celKat(gra, w); b.kat = c.kat; ustawLuk(gra, c); }
      // audyt_v348 (atak wyskok): delikatny ruch postaci do przodu podczas wyskoku (klatki 3–4)
      if (c.faza === 'zamach' && c.wyskok && c.t > c.czasZamachu * 0.45) {
        b.odrzutX += Math.cos(c.kat) * 180 * dt;
        b.odrzutY += Math.sin(c.kat) * 180 * dt;
      }
      if (mozeUnik) { zacznijUnik(gra, rx, ry, rl); }
      else if (c.drugi) { c.kat = celKat(gra, w); b.kat = c.kat; if (c.t >= c.czasZamachu) zacznijCiecie(gra, true, true); }   // v745: miecz idzie nad głowę do drugiego, ciężkiego ciosu
      else if (c.faza === 'zamach' && w.atakTrzyma && b.lpmOd != null && gra.czas - b.lpmOd >= COMBO_CZASY.progLadowania) {
        c.faza = 'laduje'; c.t = 0;   // Paczka 1 (11 XII): od razu po 80 ms trzymania, bez czekania na koniec zamachu
      } else if (c.faza === 'zamach' && c.t >= c.czasZamachu) {
        if (w.atakTrzyma && (b.lpmOd == null || gra.czas - b.lpmOd >= c.t - 0.03)) { c.faza = 'laduje'; c.t = 0; }   // v820: klik zrobiony już w trakcie zamachu nie zatrzymuje cięcia w połowie; trzymanie od początku ładuje jak dotąd
        else zacznijCiecie(gra, false);
      } else if (c.faza === 'laduje') {
        c.naladowanie = Math.min(1, c.t / bron.ladowanie);
        if (c.naladowanie >= 1 && !c.pelny) { c.pelny = true; gra.zdarzenia.push({ typ: 'naladowany' }); }
        if (!w.atakTrzyma) zacznijCiecie(gra, c.naladowanie >= 1, true);
      }
    } else if (c.faza === 'ciecie') {
      tnij(gra, dt);
      if (c.utknal || c.t >= c.czasCiecia) {
        if (c.rodzaj === 'szeroki' && !c.jeden) b.cios = { ...c, faza: 'zamach', t: 0, drugi: true, rodzaj: 'ciezki', kier: -c.kier, trafieni: new Set(), trafienia: 0, wTejKlatce: 0, czasZamachu: MOCNY.dzwiga, czasCiecia: MOCNY.spada, czasPowrotu: MOCNY.powrot };
        else { c.faza = 'powrot'; c.t = 0; if (c.drugi) gra.wstrzas = Math.max(gra.wstrzas, 7); }   // miecz wbija się w ziemię
        if (c.trafienia >= 3) gra.zdarzenia.push({ typ: 'przeciete', ile: c.trafienia });
      }
    } else if (c.faza === 'powrot') {
      const koniec = c.czasPowrotu + (c.utknal ? BOHATER.miecz.grzeznie : 0);
      if (!b.kolejkaAtaku) c.lancuchOd = null;
      if (mozeUnik) zacznijUnik(gra, rx, ry, rl);                       // unik przerywa powrót miecza, także gdy ostrze utknęło w ciężkim
      // audyt_v348 (Combo): natychmiastowe płynne przejście 1 -> 2 -> 3 z bufora po krótkim follow-through (60 ms) bez powrotu do idle!
      else if (b.kolejkaAtaku && !w.blok && !c.utknal && c.etap < CIECIA.ile) {
        // Paczka 1 (11 XII, Patryk): zbuforowany cios dogrywa follow-through do klatki 8 w CIECIA.lancuch (70 ms) i od razu rusza klatką 1 następnego arkusza
        if (c.lancuchOd == null) c.lancuchOd = c.t;
        if (c.t >= c.lancuchOd + CIECIA.lancuch) zacznijCios(gra, w, true);
        else if (c.t >= koniec) zacznijCios(gra, w, true);
      // v696 (Sal 24 XII: „czułem opóźnienia”): po cięciu bohater przez 240–320 ms szedł na 20–35% prędkości, zanim mógł ruszyć.
      // Kto trzyma kierunek i nie klika dalej, po CIECIA.wyjscie tego czasu od razu idzie. Seria cięć zostaje (seriaCzas).
      } else if (c.t >= koniec || (rl > 0.5 && !c.utknal && !b.kolejkaAtaku && !w.atakTrzyma && c.t >= koniec * CIECIA.wyjscie)) {
        b.stan = 'wolny'; b.cios = null; b.seriaCzas = 0.25 + Math.max(0, koniec - c.t);
        if (b.kolejkaAtaku && !w.blok) zacznijCios(gra, w, true);
      }
    }
  } else if (b.stan === 'unik') {
    b.t += dt;
    // Prędkość idzie za fazą przewrotu (Patryk, 25 XI 15:22: „wygląda jak kucanie i przyspieszenie i jeździ po mapie”):
    // w przysiadzie prawie stoi, najszybciej toczy się zwinięty w kulę (około 0,43 czasu), przy wstawaniu już stoi w miejscu.
    const cfg = { czas: b.unikCzas || BOHATER.unik.czas, dystans: b.unikDystans || BOHATER.unik.dystans }, p = Math.min(1, b.t / cfg.czas);
    // audyt_v348: czytelny przewrót 0.56–0.60 s — rozbieg w klatkach 1–2, pełny impet w klatkach 3–5, miękkie ease-out w klatkach 6–7, pełny stop na klatce 8
    let ruchKrzywa = 0;
    if (p < 0.14) ruchKrzywa = 0.30 + 0.70 * (p / 0.14);
    else if (p < 0.62) ruchKrzywa = 1.0 - 0.12 * ((p - 0.14) / 0.48);
    else if (p < 0.86) { const eOut = 1 - (p - 0.62) / 0.24; ruchKrzywa = 0.88 * eOut * eOut; }
    const v = (cfg.dystans / cfg.czas) / 0.614 * ruchKrzywa;
    b.x += Math.cos(b.unikKat) * v * dt; b.y += Math.sin(b.unikKat) * v * dt;
    if (!b.ladowal && p >= 0.72) { b.ladowal = true; gra.zdarzenia.push({ typ: 'kurzUniku', x: b.x, y: b.y, kat: b.unikKat, woda: WODA && wPlytkiej(b), ladowanie: true }); }   // v198: lądowanie
    if (b.t >= cfg.czas) { b.stan = 'wolny'; if (b.kolejkaAtaku) zacznijCios(gra, w); }
    else if (b.t >= cfg.czas * 0.75 && b.nietykalny <= 0) {               // wstawanie z przewrotu przerywa cios albo następny unik (27 XI 19:33, Przemek: „czekać, aż animacja wykona się do końca”)
      if (mozeUnik) { b.stan = 'wolny'; zacznijUnik(gra, rx, ry, rl); }
      else if (b.kolejkaAtaku) { b.stan = 'wolny'; zacznijCios(gra, w); }
    }
  } else if (b.stan === 'zwarcie') { krokZwarcia(gra, b, w, dt);         // v594: ostrza zwarte
  } else if (b.stan === 'zachwiany') {
    b.t += dt; if (b.t >= b.trwanie) b.stan = 'wolny';
    else if (mozeUnik && b.t >= b.trwanie * 0.5) { b.stan = 'wolny'; zacznijUnik(gra, rx, ry, rl); }   // z drugiej połowy zachwiania da się wyturlać
  } else if (b.stan === 'doskok') {                                     // v280: przysiad, lot, obrót z mieczem, powrót do gardy
    const U = UMIEJETNOSCI.doskok, d = b.doskok; b.t += dt;
    if (b.t > U.przysiad && b.t <= U.przysiad + U.lot) { b.x += d.vx * dt; b.y += d.vy * dt; }
    if (!d.trafil && b.t >= U.przysiad + U.lot) {
      d.trafil = true; gra.wstrzas = Math.max(gra.wstrzas || 0, 6);
      for (const e of gra.wrogowie) {
        if (nieDoTrafienia(e) || e.zycie <= 0 || Math.hypot(e.x - b.x, e.y - b.y) - (e.promien || 16) > U.krag) continue;
        gra.lamieGarde = true; zranWroga(gra, e, Math.max(1, Math.round(gra.bron.obrazenia * U.obrazenia * mnoznikCiosu(gra, e, {}) * (e.typ.boss ? 0.5 : 1))), Math.atan2(e.y - b.y, e.x - b.x), U.odrzut, !e.typ.boss, false);   // plan 3.2–3.3: boss bierze połowę, tylko odepchnięty, zamachu nie przerywa
        wSidlach(gra, e);   // v715
        gra.lamieGarde = false;   // v478: Szarża / Doskok / Wir łamią gardę Rycerza
        if (e.zycie > 0 && !e.typ.boss) { e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = U.ogluszenie; e.vx = e.vy = 0; e.widac = 1; }
      }
      gra.zdarzenia.push({ typ: 'doskok_obrot', x: b.x, y: b.y, krag: U.krag });
    }
    if (b.t >= U.przysiad + U.lot + U.obrot + U.wstaje) { b.stan = 'wolny'; b.doskok = null; poSpecjalnym(gra, b); }
    else if (mozeUnik && b.t >= U.przysiad + U.lot + U.obrot) { b.doskok = null; b.stan = 'wolny'; zacznijUnik(gra, rx, ry, rl); }   // v696: wstawanie po umiejętności przerywa unik
  } else if (b.stan === 'wir') {
    b.t += dt;
    if (!b.wirWciaga && b.t >= WIR.wbija) wciagnijWirem(gra);
    if (!b.wirWybuchl && b.t >= WIR.wbija + WIR.wciaga) wybuchWiru(gra);
    if (b.t >= WIR.wbija + WIR.wciaga + WIR.wybuch + WIR.wstaje) { b.stan = 'wolny'; poSpecjalnym(gra, b); }
    else if (mozeUnik && b.t >= WIR.wbija + WIR.wciaga + WIR.wybuch) { b.stan = 'wolny'; zacznijUnik(gra, rx, ry, rl); }
  } else if (b.stan === 'klatwa') {
    b.t += dt;
    if (!b.klatwaUderzyla && b.t >= KLATWA.ladowanie) uderzKlatwa(gra);
    if (b.t >= KLATWA.ladowanie + KLATWA.uderzenie + KLATWA.wstawanie) { b.stan = 'wolny'; poSpecjalnym(gra, b); }
    else if (mozeUnik && b.t >= KLATWA.ladowanie + KLATWA.uderzenie) { b.stan = 'wolny'; zacznijUnik(gra, rx, ry, rl); }
  }

  // ruch: z ciężkim mieczem w ręku idzie się wolniej
  let v = 0;
  // bieg (27 XI 19:20, Przemek: „nie myślałeś dodać mu sprintu?”): unik trzymany dłużej. Przewrót rusza od razu jak dotąd,
  // a kto dalej trzyma spację albo przycisk Unik, po przewrocie biegnie i traci kondycję. Bez kondycji wraca do chodu.
  // 30 XI (Patryk: sprint na klawisz): F trzymane biegnie od razu, bez przewrotu.
  const sp = BOHATER.bieg;
  if (!w.unikTrzyma && !w.sprint) b.bezTchuBieg = false;                                  // po zadyszce trzeba puścić i wcisnąć jeszcze raz
  if (!(w.unikTrzyma || w.sprint) || b.stan !== 'wolny' || b.blok || rl < 0.3 || b.chwyt > 0 || b.bezTchuBieg) b.biegnie = false;
  else if (!b.biegnie && b.sila >= sp.min) b.biegnie = true;
  if (b.biegnie) { zuzyjSile(b, sp.koszt * lekkosc(gra) * dt); if (b.sila <= 0) { b.biegnie = false; b.bezTchuBieg = true; gra.zdarzenia.push({ typ: 'brak_tchu' }); } }
  if (b.stan === 'wolny') v = BOHATER.szybkosc * (ma(gra, 'wilk') ? 1.12 : 1) * (b.blok ? BOHATER.blok.spowolnienie : b.biegnie ? sp.szybciej * (1 + cecha(gra, 'bieg')) : 1);
  // audyt_v348: cofanie i poruszanie się w gardzie małymi, ostrożnymi kroczkami (~52% prędkości chodu, bez ślizgania i bez odwracania plecami do zagrożenia)
  b.cofanieWGardzie = false;
  if (b.stan === 'wolny' && b.blok && rl > 0.05) {
    const popKrok = Math.floor((b.krokGardy || 0) / TAU);
    b.krokGardy = (b.krokGardy || 0) + dt * TAU * BOHATER.blok.krokiNaSekunde;
    const terazKrok = Math.floor(b.krokGardy / TAU);
    const dotKier = rx * Math.cos(b.kat || 0) + ry * Math.sin(b.kat || 0);
    b.cofanieWGardzie = dotKier < -0.15;
    // Płynne, równe drobne kroki bez szarpania i skokowego przyspieszania (łagodna fala 0.84..1.00)
    v *= (b.cofanieWGardzie ? 0.94 : 1.0) * (0.84 + 0.16 * (0.5 - 0.5 * Math.cos(b.krokGardy)));
    if (terazKrok > popKrok) gra.zdarzenia.push({ typ: 'probka', n: 'krok', glos: 0.2, odstep: 0.36 });
  } else if (b.stan === 'cios') v = BOHATER.szybkosc * (b.cios.faza === 'laduje' ? MOCNY.ruchLadowania : bron.ruch);
  // schyla się po rzecz z ziemi (27 XI, Patryk: „nie widzę, jak zbiera”): chwila postoju; cios, blok albo unik ją przerywa
  if (b.pije && b.stan === 'wolny') { v *= LUP.piciePowoli; b.biegnie = false; }   // v191: pije, idzie wolno
  if (b.rzut && b.stan === 'wolny' && b.rzut.t < b.rzut.wypusc + 0.15) { v *= 0.35; b.biegnie = false; }   // v266: w zamachu prawie stoi; v268: po wypuszczeniu wolno już iść
  else if (b.rzut && b.stan === 'wolny' && (rl > 0.3 || b.biegnie)) b.rzut = null;   // ruszył: powrót do gardy ucięty
  if (b.schyla > 0) { b.schyla -= dt; if (b.stan === 'wolny' && !b.blok) v = 0; else b.schyla = 0; }
  if (WODA) { b.brodzi = wPlytkiej(b); if (b.brodzi) v *= BRODZI; }
  else if (STRUMYK.length) { b.brodzi = wStrumyku(b); if (b.brodzi) v *= BRODZI_STRUMYK; }   // v272 (Ati: „brodzenie 20–25%”): przez strumyk wolniej, mostkiem szybko
  if (STRUMYK.length && b.brodzi && b.idzie && v > 0) gra.zdarzenia.push({ typ: 'probka', n: 'woda-plusk', glos: 0.45, odstep: 0.42 });   // v280: plusk kroków w strumyku (Ati)
  if (b.chwyt > 0) {                                                    // w chwycie topielca: nie idzie, topielec ciągnie go do siebie
    b.chwyt -= dt; const e = b.chwytWrog;
    if (!e || e.stan === 'martwy' || b.chwyt <= 0) { b.chwyt = 0; b.chwytWrog = null; b.chwytKoniec = gra.czas; }
    else { v = 0; if (e.typ.chwytSila) zuzyjSile(b, e.typ.chwytSila * dt); b.zycie -= (e.typ.chwytRani || 0) * dt; b.smuga = Math.min(b.zycieMax - Math.max(0, b.zycie), b.smuga + (e.typ.chwytRani || 0) * dt); const d = Math.hypot(e.x - b.x, e.y - b.y) || 1; if (d > 40) { b.x += (e.x - b.x) / d * 30 * dt; b.y += (e.y - b.y) / d * 30 * dt; } }
  }
  const bx0 = b.x, by0 = b.y;
  if (v > 0 && rl > 0.05) { b.vx = rx * v; b.vy = ry * v * PION; b.x += b.vx * dt; b.y += b.vy * dt; b.idzie = true; b.ruchKat = Math.atan2(ry * PION, rx); b.chod += dt * 9 * Math.min(1, rl) * (v / BOHATER.szybkosc + 0.3); }
  else { b.vx = 0; b.vy = 0; b.idzie = false; }
  b.x += b.odrzutX * dt; b.y += b.odrzutY * dt;
  b.odrzutX *= Math.max(0, 1 - dt * 8); b.odrzutY *= Math.max(0, 1 - dt * 8);
  b.nadNiskim = null; b.przeskok = b.stan === 'unik' && (b.t / (b.unikCzas || BOHATER.unik.czas)) >= 0.125 && (b.t / (b.unikCzas || BOHATER.unik.czas)) < 0.75;   // audyt_v348: przenikanie przez niskie przeszkody w klatkach 2–6 przewrotu, zdjęte w klatkach 7–8
  zderzenia(b, b.promien, false, PROG_BOHATERA);
  for (const st of gra.posagi || []) if (st.stan === 'spi' || st.stan === 'budzi') { const sp = st.cokol ? 1 : 1.35, dx = b.x - st.x, dy = (b.y - st.y) * sp, q = Math.hypot(dx, dy), m = b.promien + (st.cokol ? 30 : 23); if (q < m && q > 0.001) { b.x = st.x + dx / q * m; b.y = st.y + dy / q * m / sp; } }   // v699 (Sal, Grok): bez cokołu posąg zajmuje tyle, ile jego nogi, spłaszczone jak cień   // Etap 1: przez posąg na cokole się nie przechodzi
  if (WODA && wGlebokiej(b) && !wGlebokiej({ x: bx0, y: by0 })) { b.x = bx0; b.y = by0; }
  // v203 (Patryk 1 XII: „płynnie się ześlizgiwał zamiast zatrzymywać”): gdy przeszkoda zjadła większość kroku (np. idzie prosto
  // w pień albo w róg), próbuje kroku skręconego o 35° i 65° w obie strony i bierze ten, który najdalej posuwa go w zamierzoną stronę.
  if (b.idzie && v > 0) {
    const ix = rx * v * dt, iy = ry * v * dt * PION, il2 = ix * ix + iy * iy;
    // ocena kroku: postęp w zamierzoną stronę plus trochę za sam ruch (przy pniu na wprost postęp jest zerowy, ale obejście już coś daje)
    const ocena = (x, y) => ((x - bx0) * ix + (y - by0) * iy) / il2 + 0.6 * Math.hypot(x - bx0, y - by0) / Math.sqrt(il2);
    let naj = null, najP = ocena(b.x, b.y);
    const st = b.slizg || 1;                                              // najpierw w tę stronę, w którą ostatnio obchodził (bez drgania)
    if (il2 > 1e-6 && ((b.x - bx0) * ix + (b.y - by0) * iy) / il2 < 0.4) for (const a of [0.6 * st, -0.6 * st, 1.13 * st, -1.13 * st]) {
      const c = Math.cos(a), s = Math.sin(a), q = { x: bx0 + ix * c - iy * s, y: by0 + ix * s + iy * c, wChacie: b.wChacie, wIzbieW: b.wIzbieW };   // v592 (Sal, nagranie: ze środka chaty wiedźmy przeskakiwało za tylną ścianę): próbny krok też wie, że jest w izbie
      zderzenia(q, b.promien, false, PROG_BOHATERA);
      if (WODA && wGlebokiej(q)) continue;
      if (((q.x - bx0) * ix + (q.y - by0) * iy) < -0.1 * il2) continue;     // nie cofa się
      const pq = ocena(q.x, q.y); if (pq > najP + 0.08) { najP = pq; naj = q; b.slizg = Math.sign(a); }
    }
    if (naj) { b.x = naj.x; b.y = naj.y; }
    // v711 (Grok, R7: zaczep przy kole młyna): stoi przed płaskim bokiem przeszkody, a jej róg jest tuż obok. Zagląda na boki do 48 px i sam obchodzi róg; długiej ściany nie rusza.
    if (il2 > 1e-6 && b.stan === 'wolny' && ((b.x - bx0) * ix + (b.y - by0) * iy) / il2 < 0.25 && Math.hypot(b.x - bx0, b.y - by0) < 0.5 * Math.sqrt(il2)) {
      const l = Math.sqrt(il2), ux = ix / l, uy = iy / l, sw = { wChacie: b.wChacie, wIzbieW: b.wIzbieW, mimoKlina: true };
      const wolno = (x, y, ile) => { const q = { x, y, ...sw }; zderzenia(q, b.promien, false, PROG_BOHATERA); return Math.hypot(q.x - x, q.y - y) < ile && !(WODA && wGlebokiej(q)); };
      let jest = null; for (let d = 8; d <= 48 && !jest; d += 8) for (const zn of [st, -st]) if (wolno(bx0 - uy * d * zn + ux * 8, by0 + ux * d * zn + uy * 8, 0.6)) { jest = zn; break; }
      if (jest) { const q = { x: bx0 - uy * l * 0.7 * jest, y: by0 + ux * l * 0.7 * jest, ...sw }; zderzenia(q, b.promien, false, PROG_BOHATERA); if (((q.x - bx0) * -uy + (q.y - by0) * ux) * jest > l * 0.25 && !(WODA && wGlebokiej(q))) { b.x = q.x; b.y = q.y; b.slizg = jest; } }
    }
  }   // zderzenia zepchnęły go do wody (róg pomostu, 27 XI): zostaje, gdzie był
  // v712: w ciasnym kącie dwie przeszkody odbijały go na zmianę tam i z powrotem i postać drżała. Po kilku nawrotach pod rząd (przy tym samym kierunku) stoi w miejscu; po pół sekundy albo po zmianie kierunku próbuje znowu
  if (b.idzie && b.stan === 'wolny') {
    const D = b.drz || (b.drz = { x: 0, y: 0, n: 0, kat: 0, stop: 0 }), dx = b.x - bx0, dy = b.y - by0, d2 = dx * dx + dy * dy;
    if (Math.abs(Math.sin((b.ruchKat - D.kat) / 2)) > 0.1) { D.n = 0; D.stop = 0; } D.kat = b.ruchKat;
    if (D.stop > 0) { D.stop -= dt; if (d2 < 81) { b.x = bx0; b.y = by0; } else D.stop = 0; }
    else { if (d2 < 81 && dx * D.x + dy * D.y < 0) D.n++; else D.n = Math.max(0, D.n - 0.5); D.x = dx; D.y = dy; if (D.n >= 3) { D.n = 1.5; D.stop = 0.5; } }
  }

  // v794 (Sal, nagranie: „jak przy drzwiach idę, masz takie przyspieszenie”): skrzydło, ściana i dociąganie do progu dokładały drogę do kroku (260 zamiast 131 na sekundę). Przeszkoda może krok skręcić albo skrócić, ale nie wydłużyć. Tylko przy drzwiach chaty: gdzie indziej wypychanie z ciasnych kątów jest potrzebne (testy/klin.mjs bagno)
  if (b.idzie && b.stan === 'wolny' && Math.abs(b.odrzutX) + Math.abs(b.odrzutY) < 8 && CHATA?.drzwi && Math.hypot(b.x - CHATA.drzwi.x, b.y - CHATA.drzwi.y) < 170) { const dx = b.x - bx0, dy = b.y - by0, d = Math.hypot(dx, dy), c = Math.hypot(b.vx, b.vy) * dt; if (d > c * 1.03 && d < c * 2 + 12) { b.x = bx0 + dx * c / d; b.y = by0 + dy * c / d; } }

  // v252 (Patryk, 3 XII: „nie możemy przez wędrowca przechodzić”): wędrowiec ma ciało, bohater się o niego opiera
  { const wd = gra.wedr; if (wd && !wd.nieMa && (b.stan !== 'unik' || gra.faza !== 'walka')) { const dx = b.x - wd.x, dy = (b.y - wd.y) * 1.3, d = Math.hypot(dx, dy), m = b.promien + (['siedzi', 'siada'].includes(wd.stan) ? 32 : wd.stan === 'stoi' && gra.faza !== 'walka' ? 20 : (wd.promien || 16) - 4);   // v731 (nagranie Sala): siedzący ma ciało na całą szerokość, dotąd bohater stawał mu na kolanach
      if (d < m && d > 0.01) { const p = { x: wd.x + dx / d * m, y: wd.y + dy / 1.3 / d * m, wChacie: b.wChacie, wIzbieW: b.wIzbieW }; zderzenia(p, b.promien, false, PROG_BOHATERA); b.x = p.x; b.y = p.y; } } }
  // wytrzymałość i „Krew za krew”
  if (b.odnowaZa > 0) b.odnowaZa -= dt;
  else b.sila = Math.min(BOHATER.sila, b.sila + BOHATER.odnowaSily * gra.mod.oddech * (nastawienie(gra).oddech || 1) * (gra.napoj && gra.napoj.oddech ? 1.3 : 1) * ((wywarSkazy(gra) || {}).oddech || 1) * (przyOgniu(gra) ? ZAR_OGNISKA.oddech : 1) * dt * (b.blok ? BOHATER.blok.odnowa : 1));
  if (b.smugaCzas > 0) b.smugaCzas -= dt; else b.smuga = Math.max(0, b.smuga - 60 * dt);
  if (b.seriaCzas > 0) { b.seriaCzas -= dt; if (b.seriaCzas <= 0) b.rozped = 0; }
}

// Klątwa: najpierw unosi rękę (można go wtedy obejść, ale nie zranić), potem uderza w ziemię.
function zacznijKlatwe(gra) {
  const b = gra.bohater;
  b.stan = 'klatwa'; b.t = 0; b.cios = null; b.blok = false; b.kolejkaAtaku = false; b.atakChce = null; b.rozped = 0;
  b.klatwa = 0; b.klatwaUderzyla = false;
  gra.przemiana = Math.min(1, gra.przemiana + PRZEMIANA.zaKlatwe * (znaUm(gra, 'opanowanie') ? 0.5 : 1) * skazaNocy(gra));   // cena klątwy; v275: opanowanie
  b.nietykalny = KLATWA.ladowanie + KLATWA.uderzenie + KLATWA.wstawanie;
  gra.zdarzenia.push({ typ: 'klatwa_laduje' });   // v252: Wir z bagna to już osobny atak (klawisz 1), nie dopisek do klątwy
}

function uderzKlatwa(gra) {
  const b = gra.bohater; b.klatwaUderzyla = true; if (gra.wFali) gra.wFali.klatwa = true;   // v505: kwestia wiedźmy po klątwie
  let ile = 0;
  for (const e of gra.wrogowie) {
    // 27 XI 19:34 (Przemek: „użycie klątwy zawsze kończy się dostaniem wpierdol”): wynurzający się byli na nią odporni, wstawali
    // i gryźli tuż po niej. Teraz klątwa bierze też tych, których już widać choć w jednej trzeciej.
    if (nieDoTrafienia(e)) continue;
    const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy) - e.promien;
    if (d > KLATWA.zasieg) continue;
    const kat = Math.atan2(dy, dx), blisko = 1 - Math.max(0, d) / KLATWA.zasieg;
    zranWroga(gra, e, KLATWA.obrazenia * mocBohatera(gra), kat, KLATWA.odrzut * (0.5 + 0.5 * blisko), true, false, true);
    if (e.zycie > 0) { e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = KLATWA.ogluszenie; e.widac = 1; }   // kto przeżył, chwieje się i dostaje podwójnie
    ile++;
  }
  for (const t of [...gra.totemy, ...celeKamienia(gra)]) if (!t.zniszczony && Math.hypot(t.x - b.x, t.y - b.y) - t.promien < KLATWA.zasieg) zranTotem(gra, t, TOTEM.zaKlatwe);
  if (ma(gra, 'glod') && ile) ulecz(b, Math.min(20, 4 * ile));          // v196: Głód klątwy
  gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.12); gra.wstrzas = Math.max(gra.wstrzas, 16);
  gra.zdarzenia.push({ typ: 'klatwa', x: b.x, y: b.y, zasieg: KLATWA.zasieg, ile });
}

// v252: Wir z bagna (klawisz 1): wbija miecz w ziemię, wir wciąga potwory z daleka i wybucha pod nim
function zacznijWir(gra) {
  const b = gra.bohater;
  b.stan = 'wir'; b.t = 0; b.cios = null; b.blok = false; b.kolejkaAtaku = false; b.atakChce = null; b.rozped = 0;
  b.wirWciaga = false; b.wirWybuchl = false; gra.wirOdnowa = WIR.odnowa * odnowaMn(gra);
  b.nietykalny = WIR.wbija + WIR.wciaga + WIR.wybuch + WIR.wstaje * 0.5;
  gra.zdarzenia.push({ typ: 'wir_laduje', x: b.x, y: b.y });
}
function wciagnijWirem(gra) {
  const b = gra.bohater; b.wirWciaga = true; let ile = 0;
  gra.wirAktywny = { x: b.x, y: b.y, t: 0, czas: WIR.trwa || 4.2, R: WIR.zasieg };   // audyt_v348: wir utrzymuje się w świecie przez kilka sekund z lekkim ściąganiem ku środkowi
  for (const e of gra.wrogowie) {
    if (e.typ.boss || nieDoTrafienia(e)) continue;
    if (Math.hypot(e.x - b.x, e.y - b.y) > WIR.zasieg) continue;
    e.wciaga = WIR.wciaga; e.naWedr = false; ile++;
    if (e.stan === 'zamach' || e.stan === 'skok') { e.stan = 'odpoczynek'; e.t = 0; }
  }
  gra.wstrzas = Math.max(gra.wstrzas, 7);
  gra.zdarzenia.push({ typ: 'tapniecie', kto: 'bohater' }, { typ: 'wir_wciaga', x: b.x, y: b.y, zasieg: WIR.zasieg, czas: WIR.trwa || 4.2, ile });
}
function wybuchWiru(gra) {
  const b = gra.bohater; b.wirWybuchl = true; let ile = 0;
  for (const e of gra.wrogowie) {
    if (nieDoTrafienia(e)) continue;
    const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy) - e.promien;
    if (d > WIR.zasiegWybuchu) continue;
    e.wciaga = 0;
    gra.lamieGarde = true; zranWroga(gra, e, WIR.obrazenia * mocBohatera(gra) * (e.typ.boss ? 0.5 : 1), Math.atan2(dy, dx), WIR.odrzut * (0.6 + 0.4 * (1 - Math.max(0, d) / WIR.zasiegWybuchu)), !e.typ.boss, false, true);   // plan 3.2: boss połowa, bez przerwania zamachu
    gra.lamieGarde = false;   // v478: Szarża / Doskok / Wir łamią gardę Rycerza
    if (e.zycie > 0 && !e.typ.boss) { e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = WIR.ogluszenie; e.widac = 1; }
    ile++;
  }
  for (const t of [...gra.totemy, ...celeKamienia(gra)]) if (!t.zniszczony && Math.hypot(t.x - b.x, t.y - b.y) - t.promien < WIR.zasiegWybuchu) zranTotem(gra, t, TOTEM.zaKlatwe, 'wybuch');
  gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.12); gra.wstrzas = Math.max(gra.wstrzas, 18);
  gra.zdarzenia.push({ typ: 'wir_wybuch', x: b.x, y: b.y, zasieg: WIR.zasiegWybuchu, ile });
}

// Chata jak w Tibii (Patryk, 24 XI; docs/chata.md): wchodzi się drzwiami na tej samej mapie, dach znika (rysowanie.js).
// W izbie cisza stoi i rany się goją; przy posłaniu można zasnąć. W walce drzwi są zamknięte.
// Zwraca true, gdy bohater śpi (wtedy nic więcej się z nim nie dzieje).
function wChacie(gra, dt, w) {
  const b = gra.bohater, O = CHATA_ODPOCZYNEK;
  // drzwi: E otwiera i zamyka (Patryk, 24 XI 13:51: „trzeba dodać otwieranie drzwi”); przejść można, gdy są prawie otwarte
  const D = gra.drzwi;
  if (gra.faza === 'walka' && D.otwarte) { D.otwarte = false; gra.zdarzenia.push({ typ: 'drzwi', otwarte: false }); }   // w walce trzaskają
  D.o = Math.max(0, Math.min(1, D.o + (D.otwarte ? 1 : -1) * dt / 0.45));
  CHATA.drzwiOtwarte = D.o > 0.7;
  const podDrzwiami = !D.otwarte && !b.wChacie && b.y > CHATA.prog.y - 12 && Math.abs(b.x - CHATA.drzwi.x) < 88 && b.y - CHATA.prog.y < O.zasiegDrzwi + 14;   // v730 (runda 9 Groka): zamknięte drzwi widać już ze schodów ganku, a nie dopiero na wprost klamki
  const przyDrzwiach = b.stan === 'wolny' && (podDrzwiami || Math.abs(b.x - CHATA.drzwi.x) < 45 && Math.abs(b.y - CHATA.prog.y) < O.zasiegDrzwi);
  const wPrzejsciu = Math.abs(b.x - CHATA.drzwi.x) < 40 && b.y > CHATA.przejscie.y0 - 8 && b.y < CHATA.przejscie.y1 + 8;
  if (przyDrzwiach && !b.spi) {
    if (gra.faza === 'walka') gra.akcja = 'wejdz';                                       // HUD: „Nie teraz”
    else if (!D.otwarte) gra.akcja = 'otworz';
    else if (!wPrzejsciu) gra.akcja = 'zamknij';
    if (w.akcja && (gra.akcja === 'otworz' || gra.akcja === 'zamknij')) {
      D.otwarte = gra.akcja === 'otworz'; w.akcja = false; gra.zdarzenia.push({ typ: 'drzwi', otwarte: D.otwarte });
    }
  }
  const wSrodku = wIzbie(b);
  if (wSrodku !== b.wChacie) {
    b.wChacie = wSrodku;
    if (wSrodku) { gra.zdarzenia.push({ typ: 'chata_wejscie' }); powiedz(gra, 'Ciepło. Chwila spokoju.', 2.5); }
    else {
      b.spi = false; gra.zdarzenia.push({ typ: 'chata_wyjscie' });
      if (gra.faza === 'przerwa') gra.fazaCzas = Math.max(gra.fazaCzas, O.ciszaPoWyjsciu);   // etap rusza dopiero po wyjściu
    }
  }
  if (!b.wChacie) return false;
  b.zycie = Math.min(b.zycieMax, b.zycie + (b.spi ? O.leczenieSen : O.leczenie) * dt);
  if (b.spi) {                                                             // śpi: ruch albo czynność budzi
    b.idzie = false; b.blok = false; b.sila = BOHATER.sila; gra.akcja = 'wstan';
    if (w.akcja || (Math.hypot(w.ruchX, w.ruchY) > 0.3 && gra.czas - b.spiOd > 0.8)) { b.spi = false; powiedz(gra, 'Wstajesz.', 1.2); }
    return b.spi;
  }
  if (b.stan === 'wolny' && !gra.akcja && Math.hypot(b.x - CHATA.poslanie.x, b.y - CHATA.poslanie.y) < CHATA.poslanie.r) {
    gra.akcja = 'odpocznij';
    if (w.akcja) { b.spi = true; b.spiOd = gra.czas; b.idzie = false; b.blok = false; powiedz(gra, 'Śpisz pod wilczą skórą. Rany się zasklepiają.', 3); return true; }
  }
  return false;
}

function zuzyjSile(b, ile) { b.sila = Math.max(0, b.sila - ile); b.odnowaZa = BOHATER.opoznienieOdnowy; }

function zacznijUnik(gra, rx, ry, rl) {
  const b = gra.bohater;
  b.stan = 'unik'; b.t = 0; b.cios = null; b.blok = false; b.unikChce = null; b.cienByl = false; b.taniec = null;
  if (tal(gra, 'plaszcz')) b.plaszczDo = gra.czas + 1;   // v280: Płaszcz wędrowca
  b.unikKat = rl > 0.2 ? Math.atan2(ry, rx) : b.kat + Math.PI;     // bez kierunku: odskok do tyłu
  const u = BOHATER.unik, pion = Math.abs(Math.sin(b.unikKat)) > 0.7;   // w górę i w dół pełny przewrót przez głowę: wolniej i krócej
  b.unikCzas = pion ? u.czasPion : u.czas; b.unikDystans = pion ? u.dystansPion : u.dystans;
  b.nietykalny = (pion ? u.nietykalnyPion : u.nietykalny) + cecha(gra, 'unikCzas');
  b.kolejkaAtaku = false; b.atakChce = null; b.rozped = 0;
  zuzyjSile(b, kosztUniku(gra, b));
  b.seriaUnikow = gra.czas - (b.ostatniUnik ?? -9) < BOHATER.unik.seriaCzas ? (b.seriaUnikow || 0) + 1 : 1; b.ostatniUnik = gra.czas;
  b.ladowal = false;
  gra.zdarzenia.push({ typ: 'kurzUniku', x: b.x, y: b.y, kat: b.unikKat + Math.PI, woda: WODA && wPlytkiej(b) });   // v198: odbicie od ziemi
}
export function kosztUniku(gra, b) {
  const u = BOHATER.unik, seria = gra.czas - (b.ostatniUnik ?? -9) < u.seriaCzas ? (b.seriaUnikow || 0) : 0;
  return u.koszt * (1 + u.seria * seria) * (tal(gra, 'pioro') ? 0.75 : 1) * lekkosc(gra) * (1 - cecha(gra, 'unik'));   // v255: pióro kruka
}

// 11 XII: ile trwającego ciosu minęło (0–1) po fazach zamach + cięcie + wyhamowanie; ładowanie mocnego ciosu liczy się jak pierwsza połowa
export const SIADANIE_Z_OGNIA = 0.9, WSTAWANIE_Z_OGNIA = 0.6;   // Paczka 1 (11 XII): siadanie klatki 1->8, wstawanie 8->1 (bohater-nowy-siadanie.png)
function postepCiosu(c) {
  if (!c) return 1; const cal = c.czasZamachu + c.czasCiecia + c.czasPowrotu;
  const t = c.faza === 'zamach' || c.faza === 'laduje' ? (c.faza === 'laduje' ? 0 : c.t) : c.faza === 'ciecie' ? c.czasZamachu + c.t : c.czasZamachu + c.czasCiecia + c.t;
  return Math.min(1, t / cal);
}
// Branie zamachu. Cios zadany zaraz po poprzednim ma rozpęd i idzie w drugą stronę (płynny rytm combo 1-2-3 bez powrotu do idle).
// v696: klik tuż przed końcem Wiru, klątwy albo doskoku nie przepada (dawniej kasowany); starszy niż BUFOR_CIOSU dalej nie wyskakuje sam
function poSpecjalnym(gra, b) { b.kolejkaAtaku = false; if (b.atakChce != null && gra.czas - b.atakChce > BUFOR_CIOSU) b.atakChce = null; }
const BUFOR_CIOSU = 0.22;   // v481 (E0.5, plan B7: 150–240 ms): było 0,28                                               // audyt_v348: okno bufora inputu (280 ms) w drugiej połowie cięcia / recovery
function zacznijCios(gra, w, zaraz = false) {
  const b = gra.bohater, bron = gra.bron;
  b.kolejkaAtaku = false; b.atakChce = null;
  if (b.sila < bron.koszt * 0.4) return;                            // brak sił: bohater nie podniesie miecza
  const seria = zaraz || b.seriaCzas > 0;
  b.rozped = seria ? Math.min(BOHATER.rozped.max, b.rozped + 1) : 0;
  b.seriaCzas = 0;
  // audyt_v348 (Combo 1-2-3): 1 = cięcie w prawo/przód, 2 = cięcie powrotne (odwrócona smuga), 3 = ciężki finisz (wyskok + dłuższe recovery 300 ms)
  let etap = seria ? ((b.comboEtap || 1) % CIECIA.ile) + 1 : 1;
  if (b.taniec && etap > 2) etap = b.comboEtap === 2 ? CIECIA.ile : 1;   // v739: Taniec ostrzy zostaje przy trzech swoich cięciach
  b.comboEtap = etap;
  b.combo = seria ? (b.combo || 0) + 1 : 1;
  b.strona = etap === 2 ? -1 : 1;
  const finisz = etap === CIECIA.ile;
  const wyskok = finisz, rodzaj = etap === 3 ? 'pchniecie' : etap === 4 ? 'obrot' : etap === 5 ? 'oddolu' : null, CZ = rodzaj ? CIECIA[rodzaj] : finisz ? CIECIA.finisz : CIECIA.zwykle;
  const kat = celKat(gra, w);
  b.kat = kat;
  const c = {
    faza: 'zamach', t: 0, kat, kier: b.strona, etap, mocny: false, naladowanie: 0, pelny: false, finisz, wyskok, rodzaj,
    utknal: false, trafieni: new Set(), trafienia: 0, wTejKlatce: 0,
    // 11 XII (Patryk): czasy faz z CIECIA (dane.js): cios 1 i 2 130 + 100 + 220 ms, finisz 170 + 110 + 320 ms
    czasZamachu: CZ.zamach,
    czasCiecia: CZ.ciecie,
    czasPowrotu: CZ.wyhamowanie,
  };
  if (gra.czas < (b.ripostaDo || 0)) { const R = BOHATER.blok.riposta; c.riposta = true; c.czasZamachu *= R.zamach; c.czasCiecia *= R.ciecie; c.czasPowrotu *= R.powrot; }   // v714: riposta
  b.ripostaDo = 0;
  ustawLuk(gra, c);
  c.poUniku = ma(gra, 'doskok') && gra.czas - (b.ostatniUnik ?? -9) < (b.unikCzas || 0.35) + 0.6;   // v196: Ciężki doskok
  b.stan = 'cios'; b.cios = c;
  zuzyjSile(b, bron.koszt);
}

// Miecz rusza: od tej chwili kierunek jest ustalony.
// ladowany (v745): cios z ładowania, czyli dwa cięcia. Doskok, szarża i Rozpłatanie biją mocno raz, żelazna garda też raz, ale nowym szerokim zamachem
function zacznijCiecie(gra, mocny, ladowany = false) {
  const b = gra.bohater, c = b.cios, bron = gra.bron;
  if (!mocny && b.gardaMocny) { mocny = c.jeden = true; gra.zdarzenia.push({ typ: 'garda_mocny' }); }   // v275: żelazna garda
  b.gardaMocny = false;
  c.faza = 'ciecie'; c.t = 0; c.mocny = mocny;
  if (mocny || c.riposta) c.rodzaj = null;   // v739: naładowany cios i riposta mają swój ruch
  if (mocny && c.drugi) c.rodzaj = 'ciezki'; else if (mocny) { if (ladowany || c.jeden) c.rodzaj = 'szeroki';
    zuzyjSile(b, bron.koszt * MOCNY.koszt); c.wyskok = true; c.czasCiecia = c.rodzaj ? MOCNY.szeroki.czas : Math.max(0.14, bron.ciecie * MOCNY.ciecie); c.czasPowrotu = Math.max(0.30, c.czasPowrotu); b.rozped = 0; }
  ustawLuk(gra, c);
  // audyt_v348 (Combo micro-lunge): płynny krok do przodu w stronę ciosu z miękkim wyhamowaniem (bez gwałtownego przeskoku)
  const krok = mocny ? (c.drugi ? MOCNY.krok : c.rodzaj ? MOCNY.szeroki.krok : 155) : c.rodzaj ? CIECIA[c.rodzaj].krok : (c.finisz || c.wyskok) ? COMBO_CZASY.krokFiniszu : COMBO_CZASY.krokCiosu;   // Paczka 1: ~30 px płynnego pchnięcia w stronę kursora
  b.odrzutX = b.odrzutX * 0.35 + Math.cos(c.kat) * krok;
  b.odrzutY = b.odrzutY * 0.35 + Math.sin(c.kat) * krok * PION;
  // audyt_v348 (atak wyskok — klatka 5 uderzenia w ziemię): krótki mikro-wstrząs kamery (2–3 px) + lekki odrzut wrogów w małym promieniu przed bohaterem
  if ((c.wyskok || mocny) && c.rodzaj !== 'szeroki') {
    if (!c.drugi) gra.wstrzas = Math.max(gra.wstrzas, 2.8);
    const ix = b.x + Math.cos(c.kat) * 52, iy = b.y + Math.sin(c.kat) * 52;
    for (const e2 of gra.wrogowie) {
      if (nieDoTrafienia(e2) || e2.typ.boss) continue;
      const d = Math.hypot(e2.x - ix, e2.y - iy);
      if (d < 96 + e2.promien) {
        const ka = Math.atan2(e2.y - b.y, e2.x - b.x);
        e2.odrzutX = (e2.odrzutX || 0) + Math.cos(ka) * 145;
        e2.odrzutY = (e2.odrzutY || 0) + Math.sin(ka) * 145;
      }
    }
  }
  gra.zdarzenia.push({ typ: 'zamach', ciezki: mocny || c.finisz || c.wyskok || bron.obrazenia >= 3, mocny, finisz: (c.finisz || c.wyskok) && !mocny, etap: c.etap || 1, rodzaj: c.rodzaj || null, kier: c.kier || 1 });
  if ((c.finisz || c.rodzaj === 'pchniecie') && !mocny && cecha(gra, 'widmo')) widmoweOstrze(gra, c.kat);   // v274: miecz wędrowca
}
// v274: widmowe ostrze z miecza wędrowca: leci prosto przed siebie 200 dalej niż sięga miecz i rani każdego na drodze
export function widmoweOstrze(gra, kat) {
  const b = gra.bohater, bron = gra.bron, dl = bron.zasieg + 200, ux = Math.cos(kat), uy = Math.sin(kat);
  for (const e of gra.wrogowie) {
    if (nieDoTrafienia(e) || !gesty(e)) continue;
    const dx = e.x - b.x, dy = e.y - b.y, wzd = dx * ux + dy * uy, wpop = Math.abs(-dx * uy + dy * ux);
    if (wzd < 20 || wzd > dl + e.promien || wpop > 34 + e.promien) continue;
    zranWroga(gra, e, Math.max(1, Math.round(bron.obrazenia * mnoznikCiosu(gra, e, {}))), kat, 180, false, false);
  }
  gra.zdarzenia.push({ typ: 'widmo', x: b.x, y: b.y, kat, dl });
}

// Ostrze przechodzi po łuku i trafia wrogów po kolei, tak jak ich mija.
// „Miecz, który waży”: słabych przecina na wylot, w ciężkim grzęźnie i dalej nie leci.
const mocnyRazy = c => c.drugi ? MOCNY.obrazenia : c.rodzaj === 'szeroki' && !c.jeden ? MOCNY.szeroki.obrazenia : MOCNY.raz;   // v745
function tnij(gra, dt) {
  const b = gra.bohater, c = b.cios, bron = gra.bron;
  const q = Math.min(1, c.t / c.czasCiecia), e = 1 - (1 - q) * (1 - q);
  c.aktualny = c.od + (c.do - c.od) * e;
  const przeszlo = Math.abs(c.aktualny - c.od), kier = Math.sign(c.do - c.od) || 1;
  const pcha = c.rodzaj === 'pchniecie' ? CIECIA.pchniecie : null, zasieg = bron.zasieg * (c.mocny ? MOCNY.zasieg : pcha ? pcha.zasieg * Math.min(1, 0.55 + 0.6 * q) : 1);
  let nowe = 0;
  const cele = [];
  for (const e2 of gra.wrogowie) {
    if (nieDoTrafienia(e2) || c.trafieni.has(e2)) continue;
    const dx = e2.x - b.x, dy = e2.y - b.y, d = Math.hypot(dx, dy);
    if (d - e2.promien > zasieg) continue;
    if (pcha && (dx * Math.cos(c.kat) + dy * Math.sin(c.kat) < -4 || Math.abs(dy * Math.cos(c.kat) - dx * Math.sin(c.kat)) > pcha.szer + e2.promien)) continue;   // v739: ostrze idzie prosto
    const tol = Math.atan2(e2.promien, Math.max(d, 1)) + (d < b.promien + e2.promien + 10 ? 0.6 : 0);
    let r = kier * (Math.atan2(dy, dx) - c.od); r = ((r % TAU) + TAU) % TAU; if (r > TAU - tol) r -= TAU;
    if (pcha) r = d; else if (r > przeszlo + tol) continue;
    if (!gesty(e2)) {                                                    // upiór: ostrze przechodzi przez mgłę
      c.trafieni.add(e2); gra.zdarzenia.push({ typ: 'przenika', x: e2.x, y: e2.y });
      if (!gra.upiorRada) { gra.upiorRada = true; powiedz(gra, 'Miecz przechodzi przez niego jak przez mgłę. Tnij, kiedy gęstnieje do ciosu.', 4); }
      continue;
    }
    if (wPancerz(e2, b) && !c.riposta && !(c.mocny && poz(gra, 'ostrze') >= 3)) {   // v714: riposta przebija pancerz
        // v196: ostrze 3. poziomu: mocny cios przebija pancerz                                               // pełzacz od przodu: miecz odbija się od pancerza
      c.trafieni.add(e2); if (!c.odPancerza) { c.odPancerza = true; gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.05); }   // v893: raz na cięcie
      gra.zdarzenia.push({ typ: 'blok', x: e2.x, y: e2.y - 20, kat: Math.atan2(e2.y - b.y, e2.x - b.x) });
      // 28 XI 11:50 (Patryk: „ciężko go atakować z tyłu, jak masz inne potwory”): drugie cięcie w pancerz też go przewraca
      e2.pek = (e2.pek || 0) + 1;
      if (c.mocny || e2.pek >= 2) { e2.pek = 0; e2.stan = 'ogluszony'; e2.t = 0; e2.ogluszCzas = e2.typ.pancerz.ogluszenie; e2.zachwianyDo = gra.czas + e2.ogluszCzas; gra.zdarzenia.push({ typ: 'pancerz_pek', x: e2.x, y: e2.y, kat: Math.atan2(e2.y - b.y, e2.x - b.x) }); /* v713 */ e2.vx += Math.cos(Math.atan2(e2.y - b.y, e2.x - b.x)) * 260; e2.vy += Math.sin(Math.atan2(e2.y - b.y, e2.x - b.x)) * 260; }   // mocny cios przewraca go: chwila na cięcie
      if (!gra.pancerzRada) { gra.pancerzRada = true; powiedz(gra, 'Pancerz odbija ostrze. Z boku albo od tyłu. Albo drugi raz w pancerz, mocnym ciosem od razu: wtedy się przewraca.', 4.5); }
      continue;
    }
    cele.push({ e: e2, r, d });
  }
  cele.sort((p, q2) => p.r - q2.r); if (pcha) cele.length = Math.min(cele.length, Math.max(0, pcha.ilu - c.trafieni.size));
  const gdzie = [];                       // gdzie ostrze weszło w ciało: dla obrazu (błysk cięcia)
  for (const { e: wrog, d } of cele) {
    c.trafieni.add(wrog);
    const obr = Math.round(bron.obrazenia * (c.mocny ? mocnyRazy(c) : c.wyskok ? 1.35 : 1)) * (wrog.stan === 'ogluszony' ? 2 : 1);
    // wywar, sprzęt, olej i karty: mnożnik z losowym zaokrągleniem (ceil z 2 dawał 3, czyli +50%)
    const mn = mnoznikCiosu(gra, wrog, c); let obrW = mn > 1 || gra.nastawienie === 'czujnosc' ? Math.floor(obr * mn + Math.random()) : obr;
    if (ma(gra, 'dobicie') && !wrog.typ.boss && wrog.zycie <= Math.max(1, wrog.zycieMax * 0.25)) obrW = Math.max(obrW, Math.ceil(wrog.zycie));   // Dobicie
    if (c.rozplata && wrog.typ.nazwa === 'posag') obrW *= 2;   // v275: rozpłatanie łupie kamień
    if (cecha(gra, 'kat') && !wrog.typ.boss && wrog.zycie <= Math.max(1, wrog.zycieMax * cecha(gra, 'kat'))) obrW = Math.max(obrW, Math.ceil(wrog.zycie));   // v274: dwuręczny kata
    const katOd = Math.atan2(wrog.y - b.y, wrog.x - b.x);
    // v714 (pomysł 8): naładowany cios w zachwianego (po parowaniu albo po pęknięciu pancerza) kończy go od razu. Bossowie i posągi nie; wielkich (Kolos) dopiero, gdy mają najwyżej połowę życia
    const dobija = c.mocny && wrog.stan === 'ogluszony' && gra.czas < (wrog.zachwianyDo || 0) && !wrog.typ.boss && wrog.typ.nazwa !== 'posag' && !wrog.podNicia && (!wrog.typ.ciezki || wrog.zycie <= wrog.zycieMax * BOHATER.dobicie.ciezki);
    if (dobija) obrW = Math.max(obrW, Math.ceil(wrog.zycie));
    if (c.riposta && !c.ripostaByla) { c.ripostaByla = true; gra.zdarzenia.push({ typ: 'riposta', x: wrog.x, y: wrog.y - 34 * (wrog.typ.skala || 1), kat: katOd }); }
    gdzie.push({ x: wrog.x, y: wrog.y, wys: 20 * wrog.typ.skala, kat: katOd + kier * Math.PI / 2 });
    zranWroga(gra, wrog, obrW, katOd, bron.odrzut * (c.rodzaj === 'szeroki' && !c.jeden ? MOCNY.szeroki.odrzut : c.mocny ? MOCNY.odrzut : 1) * (c.poUniku || (c.mocny && ma(gra, 'reka')) ? 1.5 : 1) * (c.finisz ? 1.4 : 1), bron.przerywa || c.mocny, c.mocny || bron.przecinaCiezkich);
    if (dobija && wrog.zycie <= 0) { b.sila = Math.min(BOHATER.sila, b.sila + BOHATER.dobicie.sila); gra.zdarzenia.push({ typ: 'dobicie', x: wrog.x, y: wrog.y - 34 * (wrog.typ.skala || 1), kat: katOd }); }
    if (c.mocny && wrog.zycie > 0 && !wrog.typ.duch && wrog.typ.nazwa !== 'posag' && stylMiecza(gra) === 'zabki') {   // v606: ząbkowane ostrze
      const Z = STYL_MIECZA.zabki; wrog.krwawiOlej = { t: Z.czas, zbior: (wrog.krwawiOlej && wrog.krwawiOlej.zbior) || 0, rani: Z.ile / Z.czas * (wrog.typ.boss ? Z.boss : 1) + (olejNaOstrzu(gra) === 'olej-krwi' ? OLEJE.krwi.rani : 0), czysto: true };
    }
    if (c.rozplata && wrog.zycie > 0 && !wrog.typ.boss) { wrog.stan = 'ogluszony'; wrog.t = 0; wrog.ogluszCzas = UMIEJETNOSCI.rozplatanie.ogluszenie; }
    if (b.trucizna > 0 && wrog.zycie > 0 && wrog.typ.nazwa !== 'posag') { const T = HANDLARZ.rzuty.trucizna; wrog.zatruty = { t: T.trwa, tik: T.co }; }   // v267
    if (c.taniec || c.rozplata) wSidlach(gra, wrog);   // v715
    nowe++; c.trafienia++;
    if (c.trafienia === 1) gra.zatrzymanie = Math.max(gra.zatrzymanie || 0, COMBO_CZASY.hitstop);   // v893 (Sal: „powolniejszy jest bohater z tym cięciem”): raz na cięcie, a nie przy każdym trafionym (ośmiu wrogów dokładało ćwierć sekundy do ciosu); audyt_v348 (Paczka 1): krótki hitstop 40 ms przy trafieniu wroga
    if (!c.krew) { c.krew = true; krewZaKrew(b); }   // raz na cios, nie za każdego trafionego (Patryk, 27 XI 13:25: mocny cios w hordę odnawiał cały pasek)
    b.klatwa = Math.min(1, b.klatwa + (c.drugi ? 0.3 : 1) * KLATWA.zaTrafienie * gra.mod.klatwa * zaKlatwe(gra) * (tal(gra, 'krzyz') ? 1.3 : 1) * (skazaProg(gra) >= 1 ? SKAZA_PROGI.zar : 1));   /* v539: próg 1+ */
    if (wrog.typ.ciezki && !wrog.typ.boss && wrog.zycie > 0 && !bron.przecinaCiezkich && !c.mocny) {   // w bossie miecz nie grzęźnie: bot „słaby” utykał 136 razy na noc
      c.utknal = true;
      gra.zatrzymanie = Math.max(gra.zatrzymanie, BOHATER.miecz.zatrzymanieGrzeznie);
      iskry(gra, wrog.x - Math.cos(katOd) * wrog.promien, wrog.y - 30 - Math.sin(katOd) * wrog.promien, 10);
      gra.zdarzenia.push({ typ: 'grzeznie' });
      break;
    }
  }
  // totemy: ostrze trafia je tak jak wrogów (raz na cios)
  for (const t of [...gra.totemy, ...celeKamienia(gra)]) {
    if (t.zniszczony || c.trafieni.has(t)) continue;
    const dx = t.x - b.x, dy = t.y - b.y, d = Math.hypot(dx, dy);
    if (d - t.promien > zasieg) continue;
    const tol = Math.atan2(t.promien, Math.max(d, 1)) + 0.3;
    let r = kier * (Math.atan2(dy, dx) - c.od); r = ((r % TAU) + TAU) % TAU; if (r > TAU - tol) r -= TAU;
    if (r > przeszlo + tol) continue;
    c.trafieni.add(t);
    zranTotem(gra, t, Math.round(bron.obrazenia * (c.mocny ? mocnyRazy(c) : 1)), c.mocny ? 'mocny' : 'ciecie');
    gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.05); gra.wstrzas = Math.max(gra.wstrzas, 3);
    iskry(gra, t.x - dx / d * t.promien, t.y - 50, 8);
  }
  if (nowe) {
    const ciezar = 0.6 + 0.4 * bron.obrazenia, pierwsze = c.trafienia === nowe;
    // v185: zatrzymanie tylko przy pierwszym trafieniu cięcia. Przy kolejnych w tym samym cięciu (gromada psów) cięcie szło dalej,
    // trafiało następnego i znów stawało, więc jeden cios ciął się na kilka przycięć.
    if (pierwsze) gra.zatrzymanie = Math.max(gra.zatrzymanie, c.mocny ? BOHATER.miecz.zatrzymanie * ciezar * 1.5 : CIECIA.hitstop, c.wyskok ? 0.042 : 0);   // 11 XII: zwykłe cięcie: hitstop CIECIA.hitstop (40 ms)
    gra.wstrzas = Math.max(gra.wstrzas, (c.mocny ? 10 : 2 + bron.obrazenia * 2));
    // v198 (Antigravity: „hit-stop” jak w Hadesie): mocny cios albo finisz serii w bossa albo w kilku naraz przytrzymuje obraz
    // na 2–3 klatki, kamera drga, a z miejsca cięcia leci snop iskier i krwi w kierunku ostrza
    const ciezkie = c.mocny || c.finisz, wBossa = cele.some(x => x.e.typ.boss);
    if (ciezkie && (wBossa || c.trafienia >= 2) && !c.snop) {
      c.snop = true; gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.055); gra.wstrzas = Math.max(gra.wstrzas, 12);
      const m = gdzie[0]; if (m) gra.zdarzenia.push({ typ: 'snop', x: m.x, y: m.y - m.wys, kat: Math.atan2(m.y - b.y, m.x - b.x), boss: wBossa });
    }
    gra.zdarzenia.push({ typ: 'trafienie', ile: nowe, mocny: c.mocny || c.finisz, gdzie, finisz: c.finisz });
  }
}

// v196: Żar ogniska (karta): bohater blisko płonącego ogniska
// v219: krąg ognia (dane.js, OSLONA_OGNIA). s: siła ognia od 0 (przygasły) do 1 (pełny).
export function oslonaOgnia(gra) {
  const og = gra.ogien == null ? 1 : gra.ogien, s = Math.max(0, Math.min(1, (og - OGIEN.minimum) / (1 - OGIEN.minimum)));
  return { r: OSLONA_OGNIA.min + (OSLONA_OGNIA.max - OSLONA_OGNIA.min) * s, s };
}
const wKregu = (gra, p, o = oslonaOgnia(gra)) => Math.hypot(p.x - OGNISKO.x, p.y - OGNISKO.y) < o.r;
function zjedzOgien(gra, ile) {
  const dno = ogienMin(gra); if (gra.ogien == null || gra.ogien <= dno) return;   // v602: z opałem na noc nie zgaśnie
  gra.ogien = Math.max(dno, gra.ogien - ile);
  if (gra.czas - (gra.dymOgniaT ?? -9) > 0.35) { gra.dymOgniaT = gra.czas; gra.zdarzenia.push({ typ: 'ogienDusi', x: OGNISKO.x, y: OGNISKO.y }); }
}
function przyOgniu(gra) { const b = gra.bohater; return ma(gra, 'zar') && gra.ogien > OGIEN.minimum + 0.05 && Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y) < ZAR_OGNISKA.zasieg; }
// v196: wszystko, co wzmacnia cięcie: sprzęt, wywar, olej, karty
// v578 (Sal, 22 XII, karta balansu): klątwa, Wir, Łańcuch i Grad noży rosną razem z cięciami od ostrza i siły (dawniej stałe rany, więc na Kurhanie prawie nie raniły)
// v715 (pomysł 9, Sal 25 XII): umiejętności łączą się z narzędziami. Umiejętność na potworze w sidłach pogłębia ranę.
function wSidlach(gra, e) {
  if (!(e.sidlaDo > gra.czas) || e.typ.boss || e.zycie <= 0 || e.sidlaPoglebione === e.sidlaDo) return;
  const L = LACZENIA.sidla; e.sidlaPoglebione = e.sidlaDo; e.krwawiOlej = { t: L.krwawi, zbior: 0, rani: L.rani };
  gra.zdarzenia.push({ typ: 'laczenie', co: 'sidla', x: e.x, y: e.y });
}
const naWodzie = p => (WODA && wPlytkiej(p)) || wStrumyku(p);
const mocBohatera = gra => (1 + 0.15 * poz(gra, 'ostrze')) * (1 + ATRYBUTY.sila.cios * atrEf(gra, 'sila'));
// v615: liczby do Księgi, na tych samych wzorach co w walce, bez dodatków chwili (ogień, ogłuszenie, kontra). null, gdy umiejętność nie rani.
export function ranaUm(gra, id) {
  const g = { ...gra, bohater: { ...gra.bohater, x: -1e5 } }, o = gra.bron.obrazenia, cel = boss => ({ typ: { nazwa: '', boss }, zycie: 9, zycieMax: 9 }), U = UMIEJETNOSCI[id] || {};
  const mn = (boss, c = {}) => mnoznikCiosu(g, cel(boss), c), l = x => String(Math.round(x * 10) / 10).replace('.', ','), mocny = boss => (Math.round(o * MOCNY.szeroki.obrazenia) + Math.round(o * MOCNY.obrazenia)) * mn(boss, { mocny: true });
  const wynik = (f, razy, dodatek) => ({ zwykly: f(false), boss: f(true), opis: x => l(x) + (razy ? ` × ${razy}` : ''), dodatek });
  if (id === 'ciecie') return wynik(boss => o * mn(boss));
  if (id === 'mocny') return wynik(mocny);
  if (id === 'rozplatanie') return wynik(mocny, 0, ['W kamień posągu', l(mocny(false) * 2)]);
  if (id === 'szarza') return wynik(boss => Math.max(1, Math.round(o * U.obrazenia * mn(boss) * (boss ? 0.75 : 1))) + mocny(boss));   // v638: zderzenie i cięcie razem
  if (id === 'taniec') return wynik(boss => o * mn(boss, { taniec: true }), U.ciecia);
  if (id === 'grad') return wynik(() => U.obrazenia * mocBohatera(g), U.ile);
  if (id === 'lancuch') return wynik(boss => U.obrazenia * mocBohatera(g) * (boss ? 1 + (U.skoki - 1) * U.powrot : 1), 0, ['Ilu wrogów naraz', String(U.skoki)]);
  if (id === 'doskok') return wynik(boss => Math.max(1, Math.round(o * U.obrazenia * mn(boss) * (boss ? 0.5 : 1))));
  if (id === 'wir') return wynik(boss => WIR.obrazenia * mocBohatera(g) * (boss ? 0.5 : 1));
  return null;
}
function mnoznikCiosu(gra, wrog, c) {
  let m = mocBohatera(gra) * (1 + cecha(gra, 'ciecie'));   // v273: siła, v274: miecz
  if (gra.napoj && gra.napoj.sila) m *= 1.25;
  if (okuwka(gra) && OKUWKA.wrogowie.includes(wrog.typ.nazwa)) m *= 1 + OKUWKA.cios * okuwka(gra);   // v607
  if ((gra.przemiana || 0) >= PIOLUN.prog) m *= PIOLUN.cios; else if (skazaProg(gra) === 2) m *= SKAZA_PROGI.ciecie2;   /* v539 (E0.8a): próg 2 */   /* plan naprawczy 1.3: wysoka Skaza */   /* v311: wysoki żar kusi */
  { const ol = olejNaOstrzu(gra);   // v499 (paczka 3): oleje na noc pod typ wroga
    if (ol === 'olej-hart' && (wrog.typ.boss || wrog.typ.ciezki)) m *= OLEJE.hart.mnoznik;
    else if (ol === 'olej-kosci' && OLEJE.kosci.wrogowie.includes(wrog.typ.nazwa)) m *= OLEJE.kosci.mnoznik;
    else if (ol === 'olej-krwi' && !(wrog.krwawiOlej && wrog.krwawiOlej.rani > OLEJE.krwi.rani)) wrog.krwawiOlej = { t: OLEJE.krwi.czas, zbior: (wrog.krwawiOlej && wrog.krwawiOlej.zbior) || 0 }; }
  if (gra.napoj && gra.napoj.woda && ['upior', 'posag', 'szermierz'].includes(wrog.typ.nazwa)) m *= 1.4;   // v255: woda święcona
  if (c.mocny && ma(gra, 'reka')) m *= 1.35;   // v217 (Ati: z ostrzem i wywarem kosiarka): było 1.5
  if (c.taniec) m *= UMIEJETNOSCI.taniec.mnoznik;   // v638
  if (c.poUniku) m *= 1.5;
  m *= nastawienie(gra).ciecie || 1;   // v721
  if (bestiaPoznana(gra, wrog.typ.nazwa)) m *= BESTIA_CIOS;   // v719
  if (c.rodzaj && CIECIA[c.rodzaj]) m *= CIECIA[c.rodzaj].mnoznik;   // v739
  if (c.finisz && !c.mocny) m *= 1.35;                                   // v198: trzecie cięcie serii
  if (przyOgniu(gra)) m *= ZAR_OGNISKA.cios;
  if (ma(gra, 'dobicie') && wrog.typ.boss && wrog.zycie <= wrog.zycieMax * 0.25) m *= 1.25;
  // audyt_v348 (01_Polana Paczka 2 #1): okno na kontrę po idealnym bloku (parowaniu) daje ×1.85 obrażeń
  if (wrog.kontraDo && gra.czas < wrog.kontraDo) { m *= (BOHATER.blok.kontraMnoznik || 1.85) * ((wywarSkazy(gra) || {}).kontra || 1); wrog.kontraDo = 0;   /* v501: wywar za Skazę */ }
  return m;
}
function ulecz(b, ile) { const bylo = b.zycie; b.zycie = Math.min(b.zycieMax, b.zycie + ile); b.smuga = Math.max(0, Math.min(b.smuga, b.zycieMax - b.zycie)); return b.zycie - bylo; }   // v688: zwraca, ile naprawdę wróciło
function krewZaKrew(b) {
  if (b.smugaCzas <= 0 || b.smuga <= 0) return;
  const r = Math.min(b.smuga, BOHATER.krewZaKrew.zaTrafienie);
  b.zycie = Math.min(b.zycieMax, b.zycie + r); b.smuga -= r;
}

function zranBohatera(gra, ile, odKata, ciezki) {
  const b = gra.bohater;
  ile *= gra.mod.cialo * oslonaPancerza(poz(gra, 'pancerz')) * (tal(gra, 'serce') ? 0.88 : 1) * (1 - cecha(gra, 'rany'));   // v255: kamienne serce, v274: napierśnik
  if (gra.podszewka && gra.faza === 'walka') { const n = `${NOC_KURHANU}-${gra.etap}`; if (gra.podszewka.fala !== n) { gra.podszewka.fala = n; ile *= HANDLARZ.podszewka.lzej; gra.zdarzenia.push({ typ: 'podszewka', x: b.x, y: b.y }); } }   // v791
  if (b.pije) b.pije = null;                                              // v191: rana wytrąca miksturę od ust
  b.zycie -= ile; b.flash = 0.25;
  b.smuga = Math.min(b.zycieMax - Math.max(0, b.zycie), b.smuga + ile);
  b.smugaCzas = BOHATER.krewZaKrew.czas;
  b.odrzutX += Math.cos(odKata) * (ciezki ? 420 : 200); b.odrzutY += Math.sin(odKata) * (ciezki ? 420 : 200);
  gra.wstrzas = Math.max(gra.wstrzas, ciezki ? 12 : 7);
  gra.zdarzenia.push({ typ: 'rana' });
  for (let i = 0; i < 6; i++) gra.krew.push({ x: b.x, y: b.y, z: 40, vx: losuj(-120, 120), vy: losuj(-80, 80), vz: losuj(60, 180), r: losuj(1.5, 3) });
  if (ciezki && b.zycie > 0) { b.stan = 'zachwiany'; b.t = 0; b.trwanie = 0.4; b.cios = null; }
  if (b.zycie <= 0) ginie(gra);
}

// v250: potwór dosięgnął wędrowca. Paruje albo odskakuje, inaczej dostaje ranę; przy zerze przyklęka (nie ginie, jest potrzebny w nocy 4).
function trafWedrowca(gra, e) {
  const w = gra.wedr, W = WEDROWIEC; if (!w) return;
  if (['paruje', 'odskok', 'przyklek', 'kleczy', 'wstaje_k'].includes(w.stan)) return;
  const ciezki = !!e.typ.ciezki, r = Math.random(), mozeBronic = w.stan !== 'zamach' && w.stan !== 'ciecie';
  w.strona = e.x >= w.x ? 1 : -1;
  if (mozeBronic && !ciezki && r < W.paruje) {
    w.stan = 'paruje'; w.t = 0; const k = Math.atan2(e.y - w.y, e.x - w.x);
    e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = 0.7; e.vx = Math.cos(k) * 220; e.vy = Math.sin(k) * 220;
    gra.zdarzenia.push({ typ: 'blok' }, { typ: 'iskry_w', x: w.x + w.strona * 18, y: w.y - 50 }); return;
  }
  if (mozeBronic && r < W.paruje + W.odskok) { w.stan = 'odskok'; w.t = 0; w.odskokKier = e.x >= w.x ? -1 : 1; gra.zdarzenia.push({ typ: 'unikniety' }); return; }
  w.zycie -= e.obrazenia * (e.at ? e.at.obrazenia : 1) * W.przyjmuje;
  if (w.zycie <= 0) {
    w.zycie = 0; w.stan = 'przyklek'; w.t = 0;
    for (const o of gra.wrogowie) o.naWedr = false;                       // klęczy: potwory wracają do bohatera
    gra.zdarzenia.push({ typ: 'probka', n: 'wedrowiec-przyklek', glos: 0.7, odstep: 3 });
  } else {
    w.stan = 'trafiony'; w.t = 0;
    gra.zdarzenia.push({ typ: 'probka', n: 'wedrowiec-trafiony-' + (1 + ((Math.random() * 2) | 0)), glos: 0.6, odstep: 1.2 });
  }
}

function trafBohatera(gra, e, poOknie = false) {
  const b = gra.bohater;
  if (b.stan === 'upadl' || b.zycie <= 0) return;
  if (gra.sol && e.typ.nazwa && !e.typ.boss) return;                       // v791: krąg soli
  if (b.spi || gra.czas < (b.lezyDo || 0)) return;                        // v673: powalonego nikt nie dobija
  if (b.plaszczDo && gra.czas < b.plaszczDo) return;                   // v280: Płaszcz wędrowca: potwory go nie widzą
  if (b.stan === 'zwarcie' && b.zwarcie && b.zwarcie.e === e) return;
  if (!(b.nietykalny > 0) && zwieraja(gra, e)) return;                  // v594: oba miecze naraz
  if (b.nietykalny > 0) {
    if (b.stan === 'unik' && !b.cienByl && znaUm(gra, 'cien')) { b.cienByl = true; b.sila = Math.min(BOHATER.sila, b.sila + UMIEJETNOSCI.cien.kondycja); gra.zdarzenia.push({ typ: 'zwolnij' }, { typ: 'cien' }); }   // v275: cień
    if (b.zycie > 0 && b.stan !== 'upadl') gra.zdarzenia.push({ typ: 'unikniety' });
    return;
  }
  // v482 (Sal: „daj 0,18 s i 0,06 s po”): cios, który zastał bohatera bez bloku, ale gotowego go podnieść, czeka 0,06 s.
  // Blok wciśnięty w tym czasie paruje (gra.czas - b.blokOd jest wtedy mniejsze niż okno), inaczej cios wchodzi normalnie.
  if (!poOknie && !b.blok && BOHATER.blok.oknoPo > 0 && (b.stan === 'wolny' || (b.stan === 'cios' && b.cios && b.cios.faza !== 'ciecie'))) {
    (b.ciosyCzekaja || (b.ciosyCzekaja = [])).push({ e, t: gra.czas, at: e.at }); return;   // at: atak z chwili trafienia (siła, dookoła)
  }
  e.doszla = true;                                                        // v673: skok Bestii doszedł (w ciało albo w blok)
  const katDoWroga = Math.atan2(e.y - b.y, e.x - b.x), odWroga = katDoWroga + Math.PI;
  const ciezki = !!e.typ.ciezki, ob = e.obrazenia * (e.at ? e.at.obrazenia : 1) * (1 - OSLONA_OGNIA.slabsze * (e.wOgniu || 0));   // boss: każdy atak bije inaczej; v219: w blasku ognia słabsi biją lżej
  if (wKregu(gra, b)) zjedzOgien(gra, OSLONA_OGNIA.cios);   // v219: walka przy ogniu go dusi
  if (b.blok && Math.abs(rozn(katDoWroga, b.kat)) < BOHATER.blok.kat) {
    // audyt_v348 (01_Polana Paczka 2 #1): idealny blok (parowanie) działa też na sygnalizowane ciosy Kolosa i Bossa (poza falą 360°)
    const moznaParowac = !(e.at && (e.at.dookola || e.at.nisko));
    if (moznaParowac && gra.czas - b.blokOd < BOHATER.blok.oknoParowania * (nastawienie(gra).parowanie || 1) * (gra.dotyk ? TELEFON.parowanie : 1) * (gra.trwale['przelom-krew'] ? PRZELOM.parowanie : 1)) {
      // idealny blok (parowanie): ogłusza wroga na 1,15–1,35 s, przerywa serię i otwiera okno na kontrę ×1.85
      const nWym = pojedynkuje(e) ? e : null;
      e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = e.typ.boss ? (e.typ.ogluszPoParowaniu || BOHATER.blok.ogluszParowBoss || 1.15) : (BOHATER.blok.ogluszParow || 1.35);
      e.seria = 0; e.at = null; e.cel = null;
      e.kontraDo = gra.czas + (e.typ.boss ? 1.65 : 1.9);
      const wymiana = nWym ? sparowany(gra, e) : 0;                       // v594: Rycerz w pojedynku: krótka chwila na odpowiedź, po 1–3 wymianach pełne otwarcie
      if (stylMiecza(gra) === 'jelec') { const dod = e.ogluszCzas * (STYL_MIECZA.jelec.blok - 1); e.ogluszCzas += dod; e.kontraDo += dod; if (e.wymianaDo > gra.czas) e.wymianaDo += dod; }   // v606
      const odP = ciezki ? 90 : 260;
      e.vx = Math.cos(katDoWroga) * odP; e.vy = Math.sin(katDoWroga) * odP;
      b.sila = Math.min(BOHATER.sila, b.sila + 14);   // nagroda kondycji za idealne parowanie
      gra.statystyki.parowania++;
      b.ripostaDo = gra.czas + BOHATER.blok.riposta.czas; e.zachwianyDo = gra.czas + e.ogluszCzas;   // v714 (pomysły 7 i 8): następne cięcie jest ripostą, a wróg do dobicia
      if (ma(gra, 'kontra')) { ulecz(b, 6); b.klatwa = Math.min(1, b.klatwa + 0.1); }   // v196: Krwawa kontra
      gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.10); gra.wstrzas = Math.max(gra.wstrzas, 5);
      iskry(gra, (b.x + e.x) / 2, (b.y + e.y) / 2 - 40, 16);
      gra.zdarzenia.push({ typ: 'parowanie', x: (b.x + e.x) / 2, y: (b.y + e.y) / 2 - 40, kat: katDoWroga, n: wymiana });
      if (znaUm(gra, 'garda')) b.gardaMocny = true;   // v275: żelazna garda
      if (e.kula && e.kula.od) odbijKule(gra, e.kula);   // v674
      return;
    }
    if (e.at && e.at.nisko) {   // v594: cios od biodra wchodzi pod gardę: trzeba było odskoczyć
      b.stan = 'zachwiany'; b.t = 0; b.trwanie = 0.5; b.blok = false; zuzyjSile(b, 25); gra.zdarzenia.push({ typ: 'garda_pek', x: b.x, y: b.y });
      zranBohatera(gra, ob * 0.7, odWroga, false); return;
    }
    zuzyjSile(b, BOHATER.blok.kosztNaCios * gra.mod.garda * (gra.trwale['przelom-runa'] ? PRZELOM.blok : 1) * (1 - cecha(gra, 'blok')) * (ciezki ? BOHATER.blok.mnoznikCiezki : 1));
    iskry(gra, (b.x + e.x) / 2, (b.y + e.y) / 2 - 40, 10);
    e.vx += Math.cos(katDoWroga) * BOHATER.blok.odrzut; e.vy += Math.sin(katDoWroga) * BOHATER.blok.odrzut;
    if (!ciezki) { e.stan = 'odpoczynek'; e.t = 0; e.cel = null; }      // odbity ghul musi się zebrać: okazja do cięcia
    gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.04); gra.wstrzas = Math.max(gra.wstrzas, 2.5);
    gra.zdarzenia.push({ typ: 'blok', x: (b.x + e.x) / 2, y: (b.y + e.y) / 2 - 40, kat: katDoWroga });
    b.odrzutX -= Math.cos(katDoWroga) * BOHATER.blok.cofniecie * (ciezki ? 2 : 1); b.odrzutY -= Math.sin(katDoWroga) * BOHATER.blok.cofniecie * (ciezki ? 2 : 1);   // cios w ostrze cofa go o pół kroku
    if (b.sila <= 0) {               // gardę przebito
      b.stan = 'zachwiany'; b.t = 0; b.trwanie = 0.55; b.blok = false;
      zranBohatera(gra, ob * 0.5, odWroga, false);
    } else if (ciezki) zranBohatera(gra, ob * BOHATER.blok.ranaCiezka, odWroga, false);
    return;
  }
  const powala = ROZDZIAL.moce && e.typ.nazwa === 'bestia';              // v673: skok bez bloku zwala bohatera z nóg
  zranBohatera(gra, ob, odWroga, ciezki || powala);
  if (e.falaOd) falaZwalila(e.falaOd);                                    // v675
  if (powala && b.stan === 'zachwiany') { b.trwanie = SKOK_BESTII.powala; b.lezyDo = gra.czas + SKOK_BESTII.powala; }
  if (e.typ.chwyt && b.zycie > 0 && gra.czas - (b.chwytKoniec ?? -9) > 2.5) {   // po puszczeniu 2,5 s spokoju, żeby nie trzymały na zmianę bez końca                                     // topielec chwyta: bohater stoi, dopóki go nie przetnie
    b.chwyt = e.typ.chwyt * (poz(gra, 'pancerz') >= 3 ? 0.5 : 1) * (tal(gra, 'wiedzma') ? 0.6 : 1); b.chwytWrog = e; b.odrzutX = b.odrzutY = 0;
    if (b.stan === 'unik') b.stan = 'wolny';
    gra.zdarzenia.push({ typ: 'chwyt', x: b.x, y: b.y, calun: !!e.typ.chwytSila });
  }
  if (e.typ.krwawi && b.zycie > 0) { b.krwawi = { t: e.typ.krwawi.t, rani: e.typ.krwawi.rani }; gra.zdarzenia.push({ typ: 'krwawi', x: b.x, y: b.y }); }   // Zębożer: ugryzienie krwawi
  if (e.typ.odskok) { const k = Math.atan2(e.y - b.y, e.x - b.x); e.vx = Math.cos(k) * 520; e.vy = Math.sin(k) * 520; e.odskokDo = gra.czas + 0.7; }   // i odskakuje w cień
}

function upadek(gra) {
  const b = gra.bohater;
  b.stan = 'upadl'; b.zycie = 0; b.smuga = 0;
  gra.upadekDzien = gra.faza === 'wstep' || gra.faza === 'wedrowka' ? gra.faza : null;
  if (gra.krypta) gra.upadekDzien = null;   // E0.3ax: w krypcie. v327: w dzień (strażnik kopalni) bez straty nocy
  gra.faza = 'upadek'; gra.fazaCzas = NOC.powrot;
  gra.statystyki.upadki++;
  powiedz(gra, 'Klątwa nie pozwala ci umrzeć.', NOC.powrot);
  if (gra.wrogowie.some(e => e.typ.czary && e.stan !== 'martwy')) gra.zdarzenia.push({ typ: 'glos', n: 'wiedzma-dusza', wiedzma: true });   // „Straciłeś swoją duszę, najemniku” (Patryk, 27 XI 22:03)
}

// ---------- wrogowie ----------
// zlosc: z każdym etapem nocy potwory są szybsze i krócej odpoczywają po ataku (Patryk, 24 XI 18:06),
// od 25 XI także mocniej biją i mają więcej życia (Patryk, 25 XI 13:12: „potwory trudniejsze”)
// v240: wędrowiec u boku bohatera (dane.js WEDROWIEC). Stany: siedzi, siada, wstaje (to samo co siada od tyłu), idzie, zamach, ciecie, odpoczynek.
const nowyWedrowiec = () => ({ x: OGNISKO.x + WEDROWIEC.siedzi.dx, y: OGNISKO.y + WEDROWIEC.siedzi.dy, stan: 'siedzi', t: 2, anim: 0, droga: 0, strona: 1, cel: null, zycie: WEDROWIEC.zycie, promien: WEDROWIEC.promien });
const POM_KAMIENIA = { powiedz: (t, c, k) => powiedz(POM_KAMIENIA.gra, t, c, k), dl: t => DLUGOSC_GLOSU[GLOSY_MYSLI[t]], zderzenia, dodajPoszlake: (g, f) => dodajPoszlake(g, f), nowyWrog: (typ, p) => nowyWrog(typ, p, ETAPY[Math.min(POM_KAMIENIA.gra.etap, ETAPY.length - 1)].zlosc),
  spelnia: (g, w) => w.wieKim ? spelnia(g, { flagi: ['KU_BRAMA'] }) || spelnia(g, { kartki: 3 }) : spelnia(g, w),
  ranB: q => { const b = POM_KAMIENIA.gra.bohater; b.zycie = Math.max(1, b.zycie - b.zycieMax * q); } };   // v631
// v706 (Grok R6, nagranie Sala: „Radzim zacina się w pętli przy kłodach”): przy obozie droga na drobnej siatce. drogaPotwora ma pola co 20 i nie widzi wąskich kłód, więc odbijał się od nich w kółko.
const SCIEZKA = { pole: 14, zasieg: 34, r: [14, 11, 8], siad: 62 };   // siad: tak blisko celu nie ma kolizji (siada na kłodzie, która ją ma)
function* sciezkaWObozie(w, doc) { for (const r of SCIEZKA.r) { const s = yield* sciezkaR(w, doc, r); if (s) return s; } return null; }   // liczona po kawałku (najwyżej ok. 2 ms na klatkę), żeby gra nie przycinała   // r: najpierw z zapasem od kłód, a gdy ciasno, bokiem
function* sciezkaR(w, doc, r) {
  const S = SCIEZKA, N = S.zasieg * 2 + 1, wolne = (x, y) => { const q = { x, y }; zderzenia(q, r); return Math.abs(q.x - x) + Math.abs(q.y - y) < 0.5; };
  const X = i => w.x + (i % N - S.zasieg) * S.pole, Y = i => w.y + (((i / N) | 0) - S.zasieg) * S.pole, start = S.zasieg * N + S.zasieg;
  const skad = new Int32Array(N * N).fill(-1), dl = new Float32Array(N * N), stan = new Int8Array(N * N), q = [start]; skad[start] = start; let naj = start, nq = Infinity;
  const wylot = !wolne(w.x, w.y);                                          // wstaje z kłody: przez pierwsze pola wolno mu z niej zejść
  for (let h = 0; h < q.length; h++) {
    if (h % 24 === 23) yield; const i = q[h], a = i % N, b = (i / N) | 0, dd = Math.hypot(X(i) - doc.x, Y(i) - doc.y), oc = Math.max(0, dd - 8) * 3 + dl[i]; if (oc < nq) { nq = oc; naj = i; }
    for (const [ka, kb] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const na = a + ka, nb = b + kb, j = nb * N + na; if (na < 0 || nb < 0 || na >= N || nb >= N || skad[j] >= 0) continue;
      if (!stan[j]) stan[j] = wolne(X(j), Y(j)) || (wylot && Math.hypot(X(j) - w.x, Y(j) - w.y) < 50) ? 1 : 2; if (stan[j] === 2) continue;
      skad[j] = i; dl[j] = dl[i] + (ka && kb ? S.pole * 1.41 : S.pole); q.push(j);
    }
  }
  if (Math.hypot(X(naj) - doc.x, Y(naj) - doc.y) > S.siad) return null;    // nie ma dojścia: zostaje dawna droga
  const l = []; for (let i = naj; i !== start; i = skad[i]) l.push({ x: X(i), y: Y(i) }); l.reverse();
  const prosto = (p, k) => { const d = Math.hypot(k.x - p.x, k.y - p.y), n = Math.ceil(d / 6); for (let i = 1; i < n; i++) if (!wolne(p.x + (k.x - p.x) * i / n, p.y + (k.y - p.y) * i / n)) return false; return true; };
  const o = []; let p = { x: w.x, y: w.y };                                // bez schodków: najdalszy punkt, do którego da się iść prosto
  for (let i = 0; i < l.length;) { yield; let j = i; while (j + 1 < l.length && prosto(p, l[j + 1])) j++; o.push(l[j]); p = l[j]; i = j + 1; }
  o.push({ x: doc.x, y: doc.y }); return o;
}
function wedrowiec(gra, dt) {
  const w = gra.wedr, b = gra.bohater, W = WEDROWIEC; w.t += dt; w.anim += dt;
  const walka = gra.faza === 'walka', kam = celWedrowca(gra, ROZDZIAL.kamien), zB = kam ? undefined : marsz(gra, dt), naZwiad = kam || (zB === undefined ? zwiad(gra, dt) : zB); if (w.nieMa) return;   // v628
  if (!w.powiedzial && WEDROWIEC.kwestie[NOC_KURHANU - 1] && gra.faza === 'wstep' && !w.zw && Math.hypot(b.x - w.x, b.y - w.y) < 120 && gra.mysl.czas <= 0) {   // zagaduje przy ognisku, raz na noc
    w.powiedzial = true; powiedz(gra, WEDROWIEC.kwestie[NOC_KURHANU - 1], 5.5, 'wedrowiec');
  }
  // v250: obrona i przyklęknięcie (trafWedrowca). W tych stanach nie atakuje i nie chodzi.
  if (w.stan === 'paruje' || w.stan === 'trafiony' || w.stan === 'odskok' || w.stan === 'przyklek' || w.stan === 'kleczy' || w.stan === 'wstaje_k') {
    if (w.stan === 'odskok' && w.t < 0.45) { const p = { x: w.x + w.odskokKier * 190 * dt, y: w.y }; zderzenia(p, 14); w.x = p.x; w.y = p.y; }
    if (w.stan === 'paruje' && w.t >= 0.5) { w.stan = 'stoi'; w.t = 0; }
    else if (w.stan === 'trafiony' && w.t >= 0.45) { w.stan = 'stoi'; w.t = 0; }
    else if (w.stan === 'odskok' && w.t >= 0.75) { w.stan = 'stoi'; w.t = 0; }
    else if (w.stan === 'przyklek' && w.t >= 0.6) { w.stan = 'kleczy'; w.t = 0; }
    else if (w.stan === 'kleczy' && (w.t >= W.kleczy || !walka && w.t >= 2)) { w.stan = 'wstaje_k'; w.t = 0; }
    else if (w.stan === 'wstaje_k' && w.t >= 0.9) { w.stan = 'stoi'; w.t = 0; w.zycie = Math.max(w.zycie, W.zycie * 0.5); }
    return;
  }
  if (!walka && w.zycie < W.zycie) w.zycie = Math.min(W.zycie, w.zycie + W.leczy * dt);   // między falami odpoczywa
  if (w.stan === 'zamach' || w.stan === 'ciecie' || w.stan === 'odpoczynek') {
    const c = w.cel && w.cel.stan !== 'martwy' ? w.cel : null;
    if (w.stan === 'zamach' && c) { w.strona = c.x >= w.x ? 1 : -1; const dy = c.y - w.y; w.y += Math.sign(dy) * Math.min(Math.abs(dy), 90 * dt); }   // v250: w zamachu obraca się i dosuwa do celu
    if (w.stan === 'zamach' && w.t >= W.zamach) {
      w.stan = 'ciecie'; w.t = 0; let traf = 0;
      gra.ciosWedr = true;
      for (const e of gra.wrogowie) {                                       // cięcie przed sobą
        if (e.stan === 'martwy' || e.stan === 'wynurza' || e.typ.boss) continue;
        const dx = e.x - w.x, dy = e.y - w.y;
        // v250 (Patryk: „latał za potworami, a trafić nie umiał, tylko w powietrze bił”): cel, na który się zamachnął, dostaje,
        // jeśli w ogóle jest blisko; inni tylko w łuku przed nim
        const wCelu = e === c && Math.abs(dx) < W.zasieg + e.promien + 30 && Math.abs(dy) < 70;
        if (wCelu || (dx * w.strona > -12 && Math.abs(dx) < W.zasieg + e.promien && Math.abs(dy) < 50)) {
          zranWroga(gra, e, W.obrazenia, Math.atan2(dy, dx), 150, true, false, true); traf++;
          if (!e.typ.pocisk && !e.typ.duch && Math.random() < 0.6) e.naWedr = true;        // oberwał od niego, to idzie na niego
        }
      }
      gra.ciosWedr = false;
      const sw = gra.statWedr || (gra.statWedr = { ciecia: 0, trafione: 0 }); sw.ciecia++; if (traf) sw.trafione++;   // do testów: ile cięć trafia
      gra.zdarzenia.push({ typ: 'zamach' });
      if (traf) gra.zdarzenia.push({ typ: 'probka', n: 'wedrowiec-ciecie-' + (1 + ((Math.random() * 4) | 0)), glos: 0.3, odstep: 3.5, szansa: 0.35 });   // v253 (Patryk: okrzyki przy ataku irytują): ciszej i rzadziej, pliki wyrównane do -19 LUFS
    } else if (w.stan === 'ciecie' && w.t >= W.ciecie) { w.stan = 'odpoczynek'; w.t = 0; }
    else if (w.stan === 'odpoczynek' && w.t >= W.odpoczynek) { w.stan = 'stoi'; w.t = 0; }
    return;
  }
  // cel: najbliższy potwór niedaleko bohatera
  let cel = null, cd = Infinity;
  if (walka) for (const e of gra.wrogowie) {
    if (e.stan === 'martwy' || e.stan === 'wynurza' || e.typ.boss || e.typ.duch && e.stan === 'mgla') continue;
    const d = Math.hypot(e.x - w.x, e.y - w.y);
    const dd = d * (e.naWedr ? 0.6 : 1);                                  // v250: najpierw ci, co idą na niego
    if (dd < cd && Math.hypot(e.x - b.x, e.y - b.y) < W.szuka) { cd = dd; cel = e; }
  }
  let doc = null;
  if (cel) doc = { x: cel.x - Math.sign(cel.x - w.x || 1) * (W.zasieg * 0.7), y: cel.y };
  else if (naZwiad) doc = naZwiad;   // v628
  else if (zB === null) doc = null;   // v700: stoi przy bohaterze w drodze
  else if (walka) { if (Math.hypot(b.x - w.x, b.y - w.y) > W.przyBohaterze) doc = { x: b.x - (b.strona || 1) * 70, y: b.y - 20 }; }
  else doc = { x: OGNISKO.x + W.siedzi.dx, y: OGNISKO.y + W.siedzi.dy };   // przed walką i w przerwie: do ogniska
  if (w.stan === 'siedzi' || w.stan === 'siada') {
    w.sciezka = w.szukaDrogi = null; const wstac = cel || (doc && Math.hypot(doc.x - w.x, doc.y - w.y) > 12);
    if (w.stan === 'siada' && w.t > 1.2) { w.stan = 'siedzi'; w.t = 0; }
    if (wstac) { w.stan = 'wstaje'; w.t = 0; }
    return;
  }
  if (w.stan === 'wstaje') { if (w.t > 0.7) { w.stan = 'stoi'; w.t = 0; } return; }
  if (cel && Math.abs(cel.x - w.x) < W.zasieg + cel.promien - 6 && Math.abs(cel.y - w.y) < 36) { w.strona = cel.x >= w.x ? 1 : -1; w.stan = 'zamach'; w.t = 0; w.cel = cel; return; }   // v250: zamach dopiero, gdy cel naprawdę w zasięgu
  if (doc) {
    const dDoc = Math.hypot(doc.x - w.x, doc.y - w.y);
    if (dDoc < 8) {
      if (!walka && !naZwiad) { w.stan = 'siada'; w.t = 0; w.strona = OGNISKO.x >= w.x ? 1 : -1; }
      else { w.stan = 'stoi'; if (kam) w.strona = 1; }
      return;
    }
    // v252 (Patryk, 3 XII: wędrowiec utknął przy budynku w ruinach): co 0,5 s sprawdza, czy idzie; poza walką obchodzi ściany
    // drogą potworów, w walce tylko gdy stoi w miejscu; gdy mimo to stoi 4 s poza walką, staje od razu u celu
    if (walka || w.marsz || dDoc > 460) w.sciezka = w.szukaDrogi = null;
    else if (dDoc > 40 && (!w.sciezka || Math.hypot(w.sciezkaDo.x - doc.x, w.sciezkaDo.y - doc.y) > 20)) {
      if (w.szukaDrogi && Math.hypot(w.sciezkaDo.x - doc.x, w.sciezkaDo.y - doc.y) > 20) w.szukaDrogi = null;
      if (!w.szukaDrogi && !(w.sciezkaNie > gra.czas)) { w.sciezka = null; w.szukaDrogi = sciezkaWObozie({ x: w.x, y: w.y }, { x: doc.x, y: doc.y }); w.sciezkaDo = { x: doc.x, y: doc.y }; }
      if (w.szukaDrogi) {
        const t0 = performance.now(); let k; do k = w.szukaDrogi.next(); while (!k.done && performance.now() - t0 < 2);
        if (!k.done) { w.stan = 'stoi'; w.stoiT = 0; return; }              // chwila zastanowienia
        w.szukaDrogi = null; w.sciezka = k.value; if (!k.value) w.sciezkaNie = gra.czas + 3;
      }
    }
    if (w.sciezka) while (w.sciezka.length > 1 && Math.hypot(w.sciezka[0].x - w.x, w.sciezka[0].y - w.y) < 5) w.sciezka.shift();
    w.drogaT = (w.drogaT || 0) - dt;
    if (w.drogaT <= 0) {
      w.drogaT = 0.5; const ruszyl = w.ostP ? Math.hypot(w.x - w.ostP.x, w.y - w.ostP.y) : 99; w.ostP = { x: w.x, y: w.y };
      w.objazd = (!walka || ruszyl < 20) && dDoc > 30 ? drogaPotwora(w, doc) : null;
      w.stoiT = (ruszyl < 10 || (!walka && dDoc > (w.ostD ?? 1e9) - 6 && ruszyl < 45)) && dDoc > 8 ? (w.stoiT || 0) + 0.5 : 0; w.ostD = dDoc;   // v628: drepcze w miejscu przy ławce, a do celu nie bliżej
      if (w.stoiT >= (naZwiad ? 1.5 : 2.5) && !walka && w.marsz !== 'przodem') { w.x = doc.x; w.y = doc.y; w.stoiT = 0; w.ostD = null; w.objazd = null; w.widac = 0; return; }   // v628: wyłania się z ciemności przy celu zamiast skoku
    }
    const cel2 = w.sciezka ? w.sciezka[0] : w.objazd && Math.hypot(w.objazd.x - w.x, w.objazd.y - w.y) > 10 ? w.objazd : doc;
    const dx = cel2.x - w.x, dy = cel2.y - w.y, d = Math.hypot(dx, dy) || 1;
    const v = w.marsz ? Math.min(dDoc / dt, w.marsz === 'przodem' ? 175 : Math.max(70, Math.min(190, 60 + dDoc * 1.15))) : Math.min(dDoc / dt, cel || (dDoc > 200 && !kam) ? W.szybkosc : W.szybkosc * (kam ? 0.72 : 0.6));
    w.biegnie = v > W.szybkosc * 0.8;
    const p = { x: w.x + dx / d * v * dt, y: w.y + dy / d * v * dt }; if (!w.sciezka && (walka || dDoc > 62)) zderzenia(p, 14);   // v628: jego kłoda ma kolizję i odbijała go od miejsca przy ogniu
    w.droga += Math.hypot(p.x - w.x, p.y - w.y); w.x = p.x; w.y = p.y;
    if (Math.abs(dx) > 4 && (dx > 0 ? 1 : -1) !== w.strona) { w.zwrotT = (w.zwrotT || 0) + dt; if (w.zwrotT > 0.15) { w.strona = dx > 0 ? 1 : -1; w.zwrotT = 0; } } else w.zwrotT = 0;   // v706: nie obraca się tam i z powrotem na zakrętach
    w.stan = 'idzie';
  } else { w.stan = 'stoi'; if (cel) w.strona = cel.x >= w.x ? 1 : -1; }
}

// E0.6a: Dary Nocy. Po fali: czy po `odparte` falach (z `wszystkich` tej nocy) jest wybór daru. Losowanie wspólne dla fali i bossa.
export function darPoFali(odparte, wszystkich) {
  const R = DARY_NOCY;
  if (odparte >= wszystkich || odparte < R.odFali) return false;
  return R.regula === 'odDrugiej' || (R.regula === 'przedFinalem' && odparte === wszystkich - 1);
}
function losujDaryNocy(gra, zMikstura) {
  const wolne = ULEPSZENIA.map(u => u.id).filter(id => (zMikstura && id === 'mikstura') || !gra.ulepszenia.includes(id));
  const pakty = PAKTY.map(p => p.id).filter(id => !gra.ulepszenia.includes(id));
  const l = []; while (l.length < (pakty.length ? 2 : 3) && wolne.length) l.push(wolne.splice((Math.random() * wolne.length) | 0, 1)[0]);
  if (pakty.length) l.push(pakty[(Math.random() * pakty.length) | 0]);
  return l;
}

// v728 (Sal: „u ojca na trudnym musi dużo bardziej atakować, np. przed przemianą”): ile ataków dorzuci od razu po pierwszym (typ.natarcie: dane.js, RYCERZ_TRUDNOSC)
// v738: o ile dalej niż zwykle sięga cios, gdy bohater się cofa; dopadW: w jakiej części ciosu kończy krok (przed trafieniem)
const zaCofajacym = (e, d) => { const N = e.typ.natarcie; return N && !e.at.dookola ? Math.max(0, Math.min(N.krok || 0, d - e.at.cel - 10)) : 0; };
const dopadW = a => (a.ciosy ? a.ciosy[0] : a.trafW || 0.5) * 0.95;
const natarcie = e => { const N = e.typ.natarcie; return !N || e.at.leci || Math.random() >= N.seria ? 0 : Math.random() < N.druga ? 2 : 1; };
export function nowyWrog(typNazwa, punkt, zlosc = { szybkosc: 1, odpoczynek: 1 }) {
  const typ = WROGOWIE[typNazwa], tw = typ.boss || typ.ciezki || typ.poise || typ.duch || typNazwa === 'posag' ? 1 : ZACHWIANIE.zycie, A = skalaAktu(ROZDZIAL.akt || 1);   // E0.6a: schodek aktu (akt 1 = ×1, dzisiejsze rozdziały bez zmian)
  return {
    typ, x: punkt.x, y: punkt.y, vx: 0, vy: 0, promien: typ.promien, odpoczynek: typ.odpoczynek * zlosc.odpoczynek,
    zycie: tw === 1 ? Math.round(losuj(typ.zycie[0], typ.zycie[1]) * (zlosc.zycie || 1) * A.zycie) : Math.floor(Math.round(losuj(typ.zycie[0], typ.zycie[1]) * (zlosc.zycie || 1) * A.zycie) * tw + Math.random()), obrazenia: typ.obrazenia * (zlosc.obrazenia || 1) * A.rany, szybkosc: losuj(typ.szybkosc[0], typ.szybkosc[1]) * zlosc.szybkosc,
    stan: 'wynurza', t: 0, kat: 0, anim: Math.random() * 10, flash: 0, widac: 0, drzy: 0, cel: null, trafil: false,
    faza: 1, at: null, mOdp: zlosc.odpoczynek, zycieMax: Math.round(losuj(typ.zycie[0], typ.zycie[0]) * (zlosc.zycie || 1) * A.zycie),
  };
}

// przecina: cios, który zabija, rozcina ciało na dwie części (mocny cios albo wielki miecz)
function zranWroga(gra, e, ile, kat, odrzut, przerywa, przecina = false, zKlatwy = false) {
  if (e.stan === 'przemiana' || e.stan === 'martwy') return;                 // w czasie przemiany klątwa go chroni
  if (!gra.ciosWedr && e.naWedr && Math.random() < 0.5) e.naWedr = false;   // v250: bohater go rani, to część wraca do bohatera
  { const G = e.typ.garda, b = gra.bohater;   // v478 (Pomysły pkt 7): garda bez losowania — po 2–3 lekkich ciosach, telegraf, parowanie z kontrą, ciężki cios ją łamie
    const kb = Math.atan2(b.y - e.y, b.x - e.x), zPrzodu = Math.abs(Math.atan2(Math.sin(kb - e.kat), Math.cos(kb - e.kat))) < 1.3;
    const lamie = !!(gra.lamieGarde || (!zKlatwy && b.cios && (b.cios.mocny || b.cios.wyskok)));
    if (zPrzodu && !zKlatwy && odbija(gra, e, !lamie)) return;              // v594
    if (G && e.faza !== 2) {
      if (e.stan === 'garda') {
        if (lamie) {                                                          // ciężki cios / Wir / Szarża / Doskok: garda pęka, krótkie ogłuszenie na czystą serię
          e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = G.ogluszenie * (!gra.lamieGarde && (gra.trwale['przelom-helm'] || stylMiecza(gra) === 'jelec') ? PRZELOM.ogluszenie : 1); e.at = null; e.vx = e.vy = 0; e.gardaKoniec = gra.czas; e.lekkie = 0;   // v509: przełom z rogów przyłbicy
          gra.zatrzymanie = Math.max(gra.zatrzymanie || 0, 0.09); gra.wstrzas = Math.max(gra.wstrzas || 0, 10);
          gra.zdarzenia.push({ typ: 'garda_pek', x: e.x, y: e.y });
        } else if (!zKlatwy && zPrzodu && e.t >= G.telegraf) {                // lekki cios w gotową gardę: parowanie i natychmiastowa kontra
          e.at = G.kontra; e.stan = 'zamach'; e.t = 0; e.cel = { x: b.x, y: b.y }; e.nast = null; e.seria = 0; e.obrocil = true; e.odpoczynek = e.at.odpoczynek * e.mOdp;
          e.gardaKoniec = gra.czas; e.lekkie = 0; e.kat = kb;
          gra.zatrzymanie = Math.max(gra.zatrzymanie || 0, 0.07);
          gra.zdarzenia.push({ typ: 'blok' }, { typ: 'garda_klang', x: e.x + Math.cos(kb) * 22, y: e.y - 52 }); return;
        }
      } else if (!zKlatwy && !lamie && zPrzodu) {                             // liczy lekkie ciosy pod rząd (przerwa > 1,6 s zeruje serię)
        if (gra.czas - (e.lekkiOd ?? -9) > 1.6) e.lekkie = 0;
        e.lekkie = (e.lekkie || 0) + 1; e.lekkiOd = gra.czas;
        if (e.lekkie >= (e.progGardy || 2) && gra.czas - (e.gardaKoniec ?? -99) > G.coIle && (e.stan === 'idzie' || e.stan === 'odpoczynek' || (e.stan === 'zamach' && e.at && !e.at.leci && !e.at.dookola && e.t < e.at.zamach * 0.5))) {
          e.stan = 'garda'; e.t = 0; e.at = null; e.vx = e.vy = 0; e.kat = kb; e.lekkie = 0; e.progGardy = e.progGardy === 3 ? 2 : 3;
          gra.zdarzenia.push({ typ: 'garda_blysk', x: e.x + (b.x > e.x ? 20 : -20), y: e.y - 70 });   // ten cios jeszcze wchodzi, następny trafi w gardę
        }
      }
    } }
  if (e.typ.szermierka && !zKlatwy && !gra.ciosWedr) {   // v595: Wędrowiec zna powtarzane cięcia; Wir, Szarża i Doskok przechodzą
    const c = gra.bohater.cios; if (c && gra.bohater.stan === 'cios' && !gra.lamieGarde && znaCiecie(gra, e, c.wyskok ? 'wyskok' : c.mocny ? 'mocny' : 'lekki')) return;
  }
  if (e.typ.paruje && !e.typ.szermierka && !zKlatwy && (e.stan === 'idzie' || e.stan === 'odpoczynek')) {   // v478 (Pomysły pkt 7): wędrowiec paruje bez losowania — co 3. lekki cios serii (co 2. w drugiej połowie życia)
    const b = gra.bohater, lamie = !!(gra.lamieGarde || (b.cios && (b.cios.mocny || b.cios.wyskok)));
    if (gra.czas - (e.lekkiPOd ?? -9) > 1.6) e.lekkieP = 0;
    if (!lamie) { e.lekkieP = (e.lekkieP || 0) + 1; e.lekkiPOd = gra.czas; }
    const prog = e.typ.boss && e.zycie < e.zycieMax * 0.5 ? 2 : 3;
    if (!lamie && e.lekkieP >= prog && gra.czas - (e.parujeOd ?? -9) > (e.zycie < e.zycieMax * 0.5 ? 0.8 : 1.2)) {
      e.lekkieP = 0; e.parujeOd = gra.czas; e.stan = 'odpoczynek'; e.t = Math.max(0, e.odpoczynek - 0.5);   // v240: wędrowiec paruje i zaraz kontruje
      gra.zatrzymanie = Math.max(gra.zatrzymanie || 0, 0.05);
      gra.zdarzenia.push({ typ: 'blok' }, { typ: 'iskry_w', x: e.x + (b.x > e.x ? 18 : -18), y: e.y - 50 }); return;
    }
  }
  if (e.podNicia) ile *= NIC.oslona;                                       // v674: nić Guślarza osłania
  if (e.nici && e.nici.length && !zKlatwy) pekaNic(gra, e);
  if (e.utkwila && !zKlatwy) ile = Math.round(ile * (e.typ.nazwa === 'kolos' ? GORA.odsloniety : SKOK_BESTII.odslonieta));   // v673: Bestia z pazurami w ziemi, v675: Kolos z pięściami
  else if (ROZDZIAL.moce && e.typ.nazwa === 'kolos' && !przerywa && !zKlatwy && e.stan !== 'ogluszony' && (e.stan === 'idzie' || Math.abs(roznicaKata(kat + Math.PI, e.kat)) < GORA.kat) && !(gra.bohater.cios && gra.bohater.cios.riposta)) ile *= GORA.przod;   // v675: z przodu twardy jak skała
  if (pojedynkuje(e) && !e.typ.szermierka && !(e.stan === 'ogluszony' && (e.ogluszCzas || 0) >= 1)) ile *= POJEDYNEK.oslona;   // v594: osłania się; pełne rany tylko, gdy jest otwarty
  if (e.typ.boss) ile *= 0.8;                                             // v191 (Antigravity): bossowie biorą o 20% mniej, pojedynek trwa dłużej
  e.zycie -= ile; e.flash = 0.12;
  if (ile >= 0.5) gra.zdarzenia.push({ typ: 'liczba', ile: Math.max(1, Math.round(ile)), x: e.x, y: e.y - 62 * (e.typ.skala || 1), k: zKlatwy ? 'klatwa' : ile >= (gra.bron ? gra.bron.obrazenia : 9) * 1.6 ? 'mocny' : '' });   // plan 3.5: liczby obrażeń
  if (e.typ.czary) gra.zdarzenia.push({ typ: 'jek', wiedzma: true });   // wiedźma jęczy (dźwięk z jej filmu, najwyżej co 1,6 s)
  if (gra.bohater.chwytWrog === e) { gra.bohater.chwyt = 0; gra.bohater.chwytWrog = null; gra.bohater.chwytKoniec = gra.czas; }   // cięcie uwalnia z chwytu topielca
  const pm = e.typ.przemiana;
  if (pm && e.faza === 1 && e.zycie <= e.zycieMax * pm.prog) {             // boss: klątwa go bierze, druga faza
    e.zycie = Math.max(e.zycie, Math.ceil(e.zycieMax * pm.prog)); e.faza = 2;
    e.stan = 'przemiana'; e.t = 0; e.wybuch = null; e.at = null; e.nast = null; e.cel = null; e.vx = e.vy = 0;
    e.szybkosc *= pm.szybkosc; e.mOdp *= pm.odpoczynek; if (e.typ.czary) e.odpoczynek *= pm.odpoczynek;
    if (pm.zycie2) { e.zycie = Math.ceil(e.zycie * pm.zycie2); e.zycieMax = Math.ceil(e.zycie / pm.prog); }   // dłuższa druga faza; pasek dalej w połowie
    gra.wstrzas = Math.max(gra.wstrzas, 14); gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.15);
    powiedz(gra, pm.tekst || 'Klątwa go bierze. Tak będę wyglądał, jeśli jej nie zatrzymam.', 5);
    if (pm.topielce) e.wezwie = pm.topielce;   // v832: wychodzą, gdy uderzy kosturem, a nie na początku filmu
    gra.zdarzenia.push({ typ: 'przemiana', x: e.x, y: e.y, film: e.typ.nazwa });
    return;
  }
  if (e.stan === 'wynurza' && e.zycie > 0) { e.stan = 'odpoczynek'; e.t = 0; e.widac = 1; e.at = null; }   // cięty w czasie wynurzania: wypada z portalu i musi się zebrać
  const sila = odrzut / (e.typ.poise ? 9 : e.typ.ciezki ? 6 : 1);
  e.vx += Math.cos(kat) * sila; e.vy += Math.sin(kat) * sila;
  // v176 (Patryk 30 XI: „trafiony potwór odjeżdża kawałek”): osobny odrzut, którego chód nie zjada w ułamku sekundy;
  // gaśnie w ok. 0,3 s, ciało sunie po ziemi (rysowanie: kurz albo bryzgi spod stóp). Boss i ciężcy prawie stoją.
  const od = sila * (e.typ.boss || e.typ.poise ? 0.2 : 0.9); e.kx = (e.kx || 0) + Math.cos(kat) * od; e.ky = (e.ky || 0) + Math.sin(kat) * od;
  // lekki miecz nie przerywa zamachu ghula; Kolos i Boss z poise są odporni na przerwanie zwykłymi cięciami (audyt_v348 Paczka 2 #3)
  if (przerywa && !e.typ.ciezki && !e.typ.poise && e.stan === 'zamach') { e.stan = 'odpoczynek'; e.t = e.odpoczynek - 0.35; }
  const cZ = !zKlatwy && !gra.ciosWedr && gra.bohater.stan === 'cios' ? gra.bohater.cios : null;   // v704: wróg chwieje się po trzecim cięciu i mocnym ciosie
  if (cZ && (cZ.mocny || cZ.finisz || cZ.wyskok || cZ.rodzaj === 'pchniecie') && e.zycie > 0 && !e.utkwila && !(e.sidlaDo > gra.czas) && !e.typ.boss && !e.typ.ciezki && !e.typ.poise && !e.typ.duch && e.typ.nazwa !== 'posag' && ['idzie', 'zamach', 'odpoczynek'].includes(e.stan)
    && (cZ.mocny || (gra.czas - (e.chwialOd ?? -9) > ZACHWIANIE.odstep && !(e.stan === 'zamach' && e.t > ((e.at || e.typ).zamach || 1) * ZACHWIANIE.przerwie)))) {
    const ile = cZ.mocny ? ZACHWIANIE.mocny : ZACHWIANIE.finisz, zost = e.stan === 'odpoczynek' ? e.odpoczynek - e.t : 0;
    e.chwialOd = gra.czas; e.chwiejeDo = gra.czas + ile; e.chwiejeIle = ile; e.stan = 'odpoczynek'; e.t = e.odpoczynek - Math.max(ile, zost); e.cel = null; e.celSkoku = null; e.lot = null;
    e.vx = e.vy = 0; e.kx = Math.cos(kat) * od * ZACHWIANIE.pchniecie; e.ky = Math.sin(kat) * od * ZACHWIANIE.pchniecie;
    gra.zdarzenia.push({ typ: 'chwieje', x: e.x, y: e.y, kat, mocny: !!cZ.mocny });
  }
  // audyt_v348 (Balans Bossa): krótki stagger / reakcja bossa na ciężki cios z wyskoku (czuć impakt, bez przerywania przemiany/lotu)
  const ciezkiAtakBoh = !!(gra.bohater && gra.bohater.cios && (gra.bohater.cios.wyskok || gra.bohater.cios.mocny));
  if (e.typ.boss && ciezkiAtakBoh && e.zycie > 0 && !['przemiana', 'skok', 'martwy', 'ogluszony'].includes(e.stan) && gra.czas - (e.staggerOd ?? -9) > 3.5) {
    e.staggerOd = gra.czas;
    const rozbita = pojedynkuje(e) && stylMiecza(gra) === 'jelec';   // v606: ciężki jelec: szermierz stoi otwarty, jak po pełnym sparowaniu
    e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = rozbita ? STYL_MIECZA.jelec.otwarcie : 0.42; e.drzy = 3.2; e.at = null; e.cel = null; e.seria = 0;
    if (rozbita) { e.wymiana = 0; e.wymianaDo = 0; gra.zdarzenia.push({ typ: 'garda_pek', x: e.x, y: e.y }); }
    gra.wstrzas = Math.max(gra.wstrzas || 0, 5.5);
    gra.zdarzenia.push({ typ: 'iskry_w', x: e.x, y: e.y - 54 });
  }
  // v190 (Patryk 1 XII, nagranie bagna: „walka z wiedźmą już nie jest taka ciężka”, dobiegał i siekł ją z bliska): wiedźma bagna
  // nie stoi pod mieczem. Po dwóch cięciach w ciągu 2,5 s znika we mgle i zaraz z nowego miejsca sypie wachlarzem kul (raz na 5,5 s, w drugiej fazie na 4 s).
  if (e.typ.boss && e.typ.czary && e.zycie > 0 && e.stan !== 'przemiana' && e.stan !== 'mgla') {
    e.ciecia = (e.ciecia || []).filter(t => gra.czas - t < 2.5); e.ciecia.push(gra.czas);
    if (e.ciecia.length >= 2 && gra.czas - (e.ucieczkaT ?? -9) > (e.faza === 2 ? 4 : 5.5)) {
      e.ucieczkaT = gra.czas; e.ciecia = []; e.seria = null; e.czar = null;
      e.stan = 'mgla'; e.t = 0; e.widac = 1; e.przeszla = false; e.poMgle = true; gra.zdarzenia.push({ typ: 'glos', n: 'wiedzma-robaku', wiedzma: true, kwestia: true });   // v194: „Ty… robaku!” przy ucieczce po ciosach
      // v191 (Antigravity: „po 2 ciosach w zwarciu fala odepchnięcia”): znikając, odpycha falą wokół siebie po zapowiedzi (v837: 1,05 s, da się wyjść, odskoczyć albo zasłonić)
      const F = e.typ.fala; e.wybuch = { x: e.x, y: e.y, r: F.r, zap: F.zapowiedz }; gra.zdarzenia.push({ typ: 'zapowiedzWiedzmy', x: e.x, y: e.y, r: F.r, czas: F.zapowiedz });
    }
  }
  // v191 (Patryk 1 XII: „mocny atak i szybko cofam się, nawet nie zdąży mnie trafić, i tak go ubijasz”): rycerz trafiony z przodu,
  // także w środku własnego zamachu (tak go bił: cios w zamach i odwrót, zanim spadł miecz), porzuca wolny cios i od razu odpowiada skokiem z cięciem tam, gdzie bohater jest pod koniec zamachu (0,42 s), do ~300 j.
  // Cofnięcie się nie wystarcza: trzeba odskoczyć w bok, zablokować albo nie bić na oślep. Raz na 3,4 s (w 2. fazie 2,6 s).
  if (e.typ.boss && e.typ.ataki && e.zycie > 0 && !pojedynkuje(e) && !['przemiana', 'skok', 'martwy', 'ogluszony', 'garda', 'cofa', 'zwarcie'].includes(e.stan) && !(e.stan === 'zamach' && e.at && (e.at.leci || e.at.dookola)) && gra.czas - (e.ripostaT ?? -9) > (e.faza === 2 ? 4.2 : 5.0)) {
    const b = gra.bohater, kb = Math.atan2(b.y - e.y, b.x - e.x), roz = Math.abs(Math.atan2(Math.sin(kb - e.kat), Math.cos(kb - e.kat)));
    const wzor = e.typ.ataki[e.faza].find(a => a.nazwa === (e.faza === 2 ? 'pazur' : 'ciecie'));
    if (roz <= 1.2 && wzor) {
      e.at = { ...wzor, leci: true, goni: true, zamach: 0.58, skok: 0.4, trafW: 0.85, strefa: 80, cel: 0, zasieg: 300, odpoczynek: 1.4 };
      e.stan = 'zamach'; e.t = 0; e.kat = kb; e.cel = { x: b.x, y: b.y }; e.nast = null; e.seria = false; e.obrocil = true;
      e.ripostaT = gra.czas; e.odpoczynek = e.at.odpoczynek * e.mOdp;
    }
  }
  // v189 (Patryk, nagranie polany 3, 5:18–6:05: „dalej go robię od tyłu jak chcę”): rycerz liczy cięcia w plecy i w bok.
  // Dwa takie w ciągu 2,2 s i od razu, choćby w środku zamachu czy chodu, wali w ziemię dookoła siebie po krótkiej zapowiedzi
  // (0,45 s, czerwony krąg). Najwyżej raz na 3,5 s. Trzeba odskoczyć albo przyjąć cios, a nie stać za nim i ciąć bez końca.
  if (e.typ.boss && e.typ.dookola && e.zycie > 0 && e.stan !== 'przemiana' && e.stan !== 'skok' && !(e.stan === 'zamach' && e.at && (e.at.dookola || e.at.leci))) {
    const b = gra.bohater, kb = Math.atan2(b.y - e.y, b.x - e.x), roz = Math.abs(Math.atan2(Math.sin(kb - e.kat), Math.cos(kb - e.kat)));
    e.zaPlecy = (e.zaPlecy || []).filter(t => gra.czas - t < 2.2);
    if (roz > 1.2) e.zaPlecy.push(gra.czas);
    if (e.zaPlecy.length >= 2 && gra.czas - (e.kontraT ?? -9) > 3.5) {
      const a = (e.faza === 2 ? e.typ.dookola : e.typ.dookola1) || e.typ.dookola;
      e.at = { ...a, zamach: 0.45 }; e.stan = 'zamach'; e.t = 0; e.kat = kb; e.cel = { x: e.x, y: e.y }; e.nast = null;
      e.odpoczynek = a.odpoczynek * e.mOdp; e.kontraT = gra.czas; e.zaPlecy = []; e.obrocil = true; e.seria = false;
      gra.zdarzenia.push({ typ: 'tapniecie' });
    }
  }
  const n = e.typ.ciezki ? 6 : 9;
  for (let i = 0; i < n; i++) gra.krew.push({ x: e.x, y: e.y, z: 22 * e.typ.skala, vx: Math.cos(kat) * losuj(40, 170) + losuj(-50, 50), vy: Math.sin(kat) * losuj(40, 170) + losuj(-50, 50), vz: losuj(40, 170), r: losuj(1.3, 2.8) });
  if (e.zycie <= 0 && e.typ.poddaje) {                                    // wiedźma nie umiera: pada na kolana, reszta wraca w muł
    e.stan = 'martwy'; gra.statystyki.zabici++;   // v540 (E0.8b, Sal): Skaza nie rośnie od zabijania (było SKAZA.zaBossa)
    gra.bossPadl = { x: e.x, y: e.y };
    if (ROZDZIAL.poddanie) powiedz(gra, ROZDZIAL.poddanie, 3.5, 'wiedzma');   // v505 (R2 §6): „Dość. Dość, najemniku.”
    gra.kleczy = { x: e.x, y: e.y, sx: gra.bohater.x >= e.x ? 1 : -1, t: 0, scena: KLEKA };
    gra.kolejka = []; gra.pociski = []; gra.kaluze = []; gra.lecace = [];
    gra.zdarzenia.push({ typ: 'zwolnij', mocno: true });                // v172: pokonanie bossa w zwolnionym tempie
    for (const o of gra.wrogowie) if (o !== e && o.stan !== 'martwy') { o.stan = 'martwy'; gra.slady.push({ typ: 'kaluza', x: o.x, y: o.y }); gra.zdarzenia.push({ typ: 'wynurza', x: o.x, y: o.y }); }
    for (const p of gra.portale || []) if (p.otwarty) gra.zdarzenia.push({ typ: 'portal_zamkniety', x: p.x, y: p.y });
    gra.portale = [];                                                     // rany w powietrzu zrastają się od razu
    gra.wstrzas = Math.max(gra.wstrzas, 14); gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.25);
    powiedz(gra, 'Pada na kolana. Reszta wraca w muł.', 4.5);
    gra.zdarzenia.push({ typ: 'bossPadl', x: e.x, y: e.y, wiedzma: true });
    zdobadzTalizman(gra, e.typ.nazwa); punktKsiegi(gra, 'za bossa');
    dodajDosw(gra, DOSWIADCZENIE.za[e.typ.nazwa] || 0, e.x, e.y);   // v273
    return;
  }
  if (e.zycie <= 0) {
    e.stan = 'martwy'; if (gra.szal) padlGhul(gra, e);   // v671
    bestiaPadla(gra, e);   // v719
    gra.statystyki.zabici++;   /* v540 (E0.8b): bez Skazy za zwykłe zabicie (było SKAZA.zaPotwora) */
    if (e.typ.wybuch) { (gra.wybuchy || (gra.wybuchy = [])).push({ x: e.x, y: e.y, t: 0, ...e.typ.wybuch }); gra.zdarzenia.push({ typ: 'woskZaraz', x: e.x, y: e.y, r: e.typ.wybuch.r, za: e.typ.wybuch.za }); }
    if (e.straznik) { gra.sekrety.straznik = NOC_KURHANU; gra.wstrzas = Math.max(gra.wstrzas, 8); gra.zdarzenia.push({ typ: 'zwolnij' }); powiedz(gra, 'Padł. Teraz zobaczę, czego tak pilnował.', 4); dodajDosw(gra, 60, e.x, e.y); }   // v327
    if (!e.typ.boss && wKregu(gra, e)) zjedzOgien(gra, OSLONA_OGNIA.cialo);   // v219: ciało padające przy ognisku przygasza płomień
    if (e.typ.boss) {                                                       // rycerz pada: klątwa schodzi z niego, a o świcie z polany
      gra.bossPadl = { x: e.x, y: e.y };
      if (ROZDZIAL.poBossie && !e.typ.padl) for (const k of ROZDZIAL.poBossie) gra.poRozmowie.push({ t: gra.czas + k.t, tekst: k.tekst, kto: k.kto, flaga: k.flaga, serce: k.serce });   // v511 (R1 §5.4): ostatnie słowa Rycerza i myśli po kolei
      else powiedz(gra, e.typ.padl || 'Upadł. Klątwa schodzi z niego jak dym.', e.typ.padl ? 6 : 4.5, e.typ.padl ? e.typ.nazwa : null);
      gra.zdarzenia.push({ typ: 'bossPadl', x: e.x, y: e.y });
      zdobadzTalizman(gra, e.typ.nazwa); punktKsiegi(gra, 'za bossa');
      if (e.typ.nazwa === 'wedrowiec' && !gra.dary.doskok) { gra.dary.doskok = true; gra.zdarzenia.push({ typ: 'dar', id: 'doskok' }); }   // v280: dar po wędrowcu
      // audyt_v348 (01_Polana Paczka 3): Dary Nocy dopiero po pokonaniu Bossa (wybór 1 mocnego Daru Nocy jako nagroda za Bossa)
      if (DARY_NOCY.regula === 'poBossie') {   // E0.6a: jedna reguła Darów Nocy (dane.js, DARY_NOCY); było: cecha daryNocyPoBossie Polany
        const l = losujDaryNocy(gra, false);
        if (l.length) gra.wyborPo = { l, za: 2.2 };   // v472 (#30): karty po bossie dopiero po ~2,2 s, żeby nie ucinały padania i zwolnienia
      }
    }
    if (ma(gra, 'krewZaKrew')) ulecz(gra.bohater, 3);                    // v196: pakt Krew za krew
    dodajDosw(gra, DOSWIADCZENIE.za[e.typ.nazwa] || 0, e.x, e.y);   // v273: doświadczenie za każdego zabitego
    // audyt_v348 (korekta ekonomii): drobni wrogowie mają 60% szansy na drop monet; elity i bossowie zawsze dają pełną nagrodę
    const placi = zaplacZaPotwora(gra, e.typ.nazwa), gp = (GROSZE[e.typ.nazwa] || 0) * placi * (e.typ.boss ? 1 : GROSZE.razy[MAPA_TERAZ] || 1), gr = Math.floor(gp) + (Math.random() < gp % 1 ? 1 : 0);   // v599: fala płaci raz
    if (gr && (e.typ.boss || e.typ.ciezki || Math.random() < 0.60)) {
      gra.grosze += gr; gra.statystyki.monety = (gra.statystyki.monety || 0) + gr;
      gra.zdarzenia.push({ typ: 'grosze_z', ile: gr, x: e.x, y: e.y }, { typ: 'grosze' });
    }
    if (!zKlatwy) gra.bohater.klatwa = Math.min(1, gra.bohater.klatwa + KLATWA.zaZabicie * gra.mod.klatwa * zaKlatwe(gra) * (tal(gra, 'krzyz') ? 1.3 : 1) * (skazaProg(gra) >= 1 ? SKAZA_PROGI.zar : 1));   /* v539: próg 1+ */   // v255: medalion z krzyżem
    // audyt_v348 (korekta ekonomii): z bossa 1 gwarantowana mikstura lecząca (plus nagroda w złocie na kolejne u handlarza)
    if (e.typ.boss) {
      lupNaZiemi(gra, { typ: 'mikstura', x: e.x + losuj(-14, 14), y: e.y + 10, t: 0, trwa: true });
    } else if (gra.lup.filter(l => l.typ === 'mikstura').length < LUP.naZiemiMax && Math.random() < (e.typ.ciezki ? LUP.szansaKolos : LUP.szansaGhul)) {
      lupNaZiemi(gra, { typ: 'mikstura', x: e.x + losuj(-10, 10), y: e.y + losuj(-6, 6), t: 0 });
    }
    // rzeczy do plecaka (26 XI): pazur z ghula, kieł z kolosa, krew z wiedźmy, z rycerza przyłbica i amulet (te nie znikają)
    for (const id in PRZEDMIOTY) {
      const pr = PRZEDMIOTY[id];
      if (pr.z === e.typ.nazwa && Math.random() < pr.szansa) lupNaZiemi(gra, { typ: id, x: e.x + losuj(-34, 34), y: e.y + losuj(-14, 18), t: 0, trwa: pr.z === 'rycerz' });
    }
    wypadSprzetu(gra, e);   // v274: miecze i zbroje z potworów i bossów
    if (gra.faza === 'walka' && !gra.krypta && ETAPY[gra.etap] && !ETAPY[gra.etap].grupy.some(g => g.z.includes('boss')) && !gra.kolejka.length && !gra.wrogowie.some(o => o !== e && o.stan !== 'martwy')) lupFali(gra, e);   // v667
    // ciało pada od bohatera (rysowanie najpierw pokazuje upadek, potem zostawia ślad na ziemi)
    const odBoh = Math.cos(kat) >= 0 ? 1 : -1;
    if (e.typ.duch) { gra.zdarzenia.push({ typ: 'mgla', x: e.x, y: e.y }, { typ: 'smierc', ciezki: false, cialo: false }); return; }   // upiór nie zostawia ciała: rozwiewa się
    gra.slady.push({ typ: 'cialo', wrog: e.typ.nazwa, x: e.x, y: e.y, obrot: odBoh * losuj(0.75, 1.3), sx: -odBoh, kat, pada: true, przeciety: false });   // 26 XI, Patryk: przecięty ghul „pada śmiesznie”; wszyscy padają z filmu śmierci   // kolos i wiedźma padają z filmu (Patryk, 25 XI 16:17: przecięty boss „spada śmiesznie”)
    if (przecina) for (let i = 0; i < 10; i++) gra.krew.push({ x: e.x, y: e.y, z: 18 * e.typ.skala, vx: losuj(-60, 60), vy: losuj(-40, 40), vz: losuj(160, 300), r: losuj(1.5, 3.2) });
    gra.slady.push({ typ: 'kaluza', x: e.x, y: e.y, duza: true });
    gra.zdarzenia.push({ typ: 'smierc', ciezki: !!e.typ.ciezki, cialo: e.typ.nazwa !== 'posag' });
    if (e.typ.nazwa === 'posag') gra.zdarzenia.push({ typ: 'probka', n: 'posag-rozpad', glos: 0.8, odstep: 0.5 });   // v254: posąg rozsypuje się w gruz
    // v172 (Patryk 30 XI): ostatni zabity w fali pada w zwolnionym tempie
    if (gra.faza === 'walka' && !gra.kolejka.length && !gra.wrogowie.some(o => o !== e && o.stan !== 'martwy')) gra.zdarzenia.push({ typ: 'zwolnij' });
  }
}

// v599 (SKLEP_EKONOMIA §2A, Sal 22 XII): fala płaci raz. Za n-tego ghula z tej fali płaci się w całości tylko, gdy w poprzednich próbach tej nocy
// nie padło w niej już n ghuli; inaczej część z POWTORKA_PLACI (połowa monet). v667: rzeczy, sprzęt, mikstury i doświadczenie wypadają w powtórce normalnie.
// v667 (Sal: „większość to mikstury wypadają i tak mało, bo trzeba się sporo leczyć”): ostatni potwór fali zawsze coś zostawia (dane.js, LUP_FALI)
function lupFali(gra, e) {
  const naZiemi = gra.lup.filter(l => l.typ === 'mikstura').length, typy = new Set(ETAPY[gra.etap].grupy.map(g => g.typ));
  const rzeczy = Object.keys(PRZEDMIOTY).filter(id => typy.has(PRZEDMIOTY[id].z) && PRZEDMIOTY[id].szansa && !PRZEDMIOTY[id].trofeum && !PRZEDMIOTY[id].wazny);
  if (gra.bohater.mikstury + naZiemi < LUP_FALI.mikstur || !rzeczy.length) { if (naZiemi < LUP.naZiemiMax) lupNaZiemi(gra, { typ: 'mikstura', x: e.x + losuj(-14, 14), y: e.y + 10, t: 0 }); return; }
  for (let i = 0; i < LUP_FALI.ile; i++) lupNaZiemi(gra, { typ: rzeczy[(Math.random() * rzeczy.length) | 0], x: e.x + losuj(-34, 34), y: e.y + losuj(-14, 18), t: 0, trwa: true });
}
function zaplacZaPotwora(gra, nazwa) {
  if (gra.faza !== 'walka' || gra.krypta) return 1;
  const Z = gra.zaplacone[gra.etap] || (gra.zaplacone[gra.etap] = {}), n = gra.zabiciFali[nazwa] = (gra.zabiciFali[nazwa] || 0) + 1;
  if (n > (Z[nazwa] || 0)) { Z[nazwa] = n; return 1; }
  return powtorkaPlaci();
}

// ---------- wiedźma bagna: czary ----------
function rzucKule(gra, e, kat) {
  const pc = e.typ.pocisk, sx = Math.cos(kat) >= 0 ? 1 : -1;
  const gus = e.typ.nazwa === 'wiedzma' && !!ROZDZIAL.guslarzPodchodzi;   // v465 (do poprawy: start pocisku Guślarza): czubek laski w klatce rzutu (kl. 4 arkusza guslarz-polana: x 215, y 164 z 256; skala 100/256, kotwica 128/244) = 34 j. w bok i 31 j. w górę
  gra.pociski.push({ x: e.x + sx * (gus ? 34 : 14), y: e.y, gus, od: ROZDZIAL.moce ? e : null, z: gus ? 31 : 95, vx: Math.cos(kat) * pc.szybkosc, vy: Math.sin(kat) * pc.szybkosc, t: 0, zycie: pc.zycie, promien: pc.promien, obrazenia: e.obrazenia });
  gra.zdarzenia.push({ typ: 'rzut', x: e.x, y: e.y, wiedzma: !!e.typ.czary });
}
// Topielce z głębokiej wody najbliżej bohatera, z dala od płonących pochodni (te same zasady co w falach).
const POMOCNICY_BOSSA = 3;   // v216 (Patryk: boss za łatwy): było 2
// Portale dla potworów z kolejki: grupka najwyżej PORTAL.naraz, wychodzących blisko siebie; kolejna grupka to nowy portal.
function przydzielPortale(gra, lista) {
  lista.sort((a, b) => a.t - b.t); const nowe = [];
  for (const q of lista) {
    if (q.z === 'boss' || q.z === 'woda') continue;
    let p = nowe.find(p => p.ile < PORTAL.naraz && q.t - p.ostatni <= PORTAL.odstep && q.t - p.pierwszy <= PORTAL.najdluzej);
    if (!p) { p = { od: q.t - PORTAL.otwarcie, pierwszy: q.t, ostatni: q.t, ile: 0, zostalo: 0, t: 0, zamyka: 0, otwarty: false, x: 0, y: 0 }; gra.portale.push(p); nowe.push(p); }
    p.ile++; p.zostalo++; p.ostatni = q.t; q.z = gra.portale.indexOf(p);
  }
  gra.kolejka.sort((a, b) => a.t - b.t);
}
function miejsceZWody(gra) {
  const b = gra.bohater, plona = LATARNIE.filter((l, i) => gra.latarnie[i].ogien > 0.05).map(l => ({ ...l, r: LATARNIA.bezTopielcow }));
  const sr = b.wChacie ? OGNISKO : b;   // v481 (do poprawy #33): brak głębokiej wody blisko? szuka dalej, zamiast wychodzić na ląd 300 j. w prawo
  return punktZWody(sr, plona) || punktZWody(sr) || punktZWody(sr, plona, 700) || punktZWody(sr, [], 1400) || { x: b.x + 300, y: b.y };
}
function przywolajTopielce(gra, ile, odWiedzmy = false, typ = 'topielec', punkt = null, slab = 1) {
  const b = gra.bohater;
  for (let i = 0; i < ile; i++) {
    const pw = punkt && Math.hypot(punkt.x - b.x, punkt.y - b.y) < 900 ? punkt : miejsceZWody(gra);   // v603: punkt: miejsce, przed którym ostrzegł dzwonek
    const e = nowyWrog(typ, pw, ETAPY[Math.min(gra.etap, ETAPY.length - 1)].zlosc);
    if (slab !== 1) { e.zycie = Math.round(e.zycie * slab); e.zycieMax = Math.round(e.zycieMax * slab); }   // v625
    e.zWody = true; e.odWiedzmy = odWiedzmy; gra.wrogowie.push(e); gra.zdarzenia.push({ typ: 'wynurza', x: e.x, y: e.y });
  }
}
function wybierzCzar(gra, e) {
  const d = Math.hypot(gra.bohater.x - e.x, gra.bohater.y - e.y), topielcow = gra.wrogowie.filter(o => o.odWiedzmy && o.stan !== 'martwy').length;   // liczą się tylko jej topielce, nie te z fali
  const l = e.typ.czary[e.faza].filter(c => c !== e.ostatni && (!c.max || topielcow + c.ile <= c.max));
  const mgla = l.find(c => c.nazwa === 'mgla');
  e.czar = e.ostatni = mgla && d < e.typ.dystans && Math.random() < 0.6 ? mgla : l[(Math.random() * l.length) | 0] || e.typ.czary[e.faza][0];
}
const KALUZA_ZAP = 1.15;   // v667 (Sal: „gracz nie wie, że wiedźma stawia pod nim to, co żre”): sekundy ostrzeżenia (było 0,8 i ledwo widoczna ciemna plama)
function rzucCzar(gra, e, kat) {
  const c = e.czar; e.czar = null;
  if (c.nazwa === 'topielce') { przywolajTopielce(gra, c.ile, true); gra.zdarzenia.push({ typ: 'glos', n: 'wiedzma-wezwanie', wiedzma: true, kwestia: true }); powiedz(gra, 'Woda się rusza. Woła je.', 2.2); return; }
  if (c.nazwa === 'kaluze') {                                         // v191: kałuże pod bohaterem i obok
    const b = gra.bohater; gra.kaluze = gra.kaluze || [];
    for (let i = 0; i < c.ile; i++) { const a = Math.random() * Math.PI * 2, o = i ? 75 + Math.random() * 40 : 0; gra.kaluze.push({ x: b.x + Math.cos(a) * o, y: b.y + Math.sin(a) * o * PERSP_K, r: 46, t: -i * 0.15, zap: KALUZA_ZAP, trwa: 3.2, rani: 14 }); }
    gra.zdarzenia.push({ typ: 'probka', n: 'kociol-bulgot', glos: 0.9, odstep: 0.8 });   // v667: słychać, zanim zacznie żreć
    gra.zdarzenia.push({ typ: 'rzut', x: e.x, y: e.y, wiedzma: true }); return;
  }
  if (c.nazwa === 'mgla') { e.stan = 'mgla'; e.t = 0; e.widac = 1; return; }
  if (c.nazwa === 'seria') { rzucKule(gra, e, kat); e.seria = { ile: c.ile - 1, za: c.co, co: c.co }; return; }
  for (let i = 0; i < c.ile; i++) rzucKule(gra, e, kat + (i - (c.ile - 1) / 2) * c.rozrzut);
}
// Gdzie staje po mgle: na suchym, 240–330 od bohatera.
function miejsceWiedzmy(gra, e) {
  const b = gra.bohater;
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * Math.PI * 2, r = losuj(240, 330), p = { x: b.x + Math.cos(a) * r, y: b.y + Math.sin(a) * r * 0.8 };
    if (wGlebokiej(p) || wPlytkiej(p) || wIzbieWiedzmy(p) || strefaChatyWiedzmy(p)) continue;
    zderzenia(p, e.promien);
    if (!wGlebokiej(p) && !wPlytkiej(p) && !wIzbieWiedzmy(p) && dlaBohatera(p) && Math.hypot(p.x - b.x, p.y - b.y) > 180) return p;   // nie na wysepkę bez kładki
  }
  return { x: e.x, y: e.y };
}

const KOM = 48, siatka = new Map();
// v270 (Patryk, 4 XII 0:21: „musimy zrobić siadanie do ogniska, tak samo nie ma posłania”): w obozie Kurhanu leżą dwa posłania
// od Atiego (bohatera z wilczą skórą i wędrowca z płaszczem). Przy ogniu E: bohater wbija miecz w ziemię i klęka, rany goją się
// wolno; na swoim posłaniu E: śpi, rany goją się szybko. Poza walką cisza wtedy stoi (jak w chacie), ruch albo E budzi.
export const POSLANIA = {
  // audyt_v348: dedykowane wolne miejsce przy ognisku na każdej mapie (Kurhan, Bagno, Polana — bez kolizji z handlarzem, beczkami ani wierzbą)
  bohater: { ...ROZDZIAL.poslanieBohatera },   // E0.3t: w pliku rozdziału (poslanieBohatera)
  wedrowiec: { dx: -130, dy: -108, obrot: 1.0, szer: 104 },
};
export const leczyMikstura = gra => Math.round(Math.max(...(poz(gra, 'pas') >= 3 ? [LUP.leczyPas, LUP.udzialPas * gra.bohater.zycieMax] : [LUP.leczy, LUP.udzial * gra.bohater.zycieMax]))) * (skazaProg(gra) >= 2 ? SKAZA_PROGI.mikstury : 1) * (nastawienie(gra).mikstury || 1);   // v688: tyle samo pisze Starzec na karcie
export const OBOZ = { siedzi: { r: 105, leczy: 3, wstaje: 0.9 }, spi: { leczy: 9 } };
// v325 (Sal i Ati 5 XII: posłanie od Polany): bohater nosi posłanie zwinięte. Przy ognisku E rozkłada je obok ognia, rano E zwija;
// zapomniane zwija się samo, kiedy bohater odchodzi z obozu. Wędrowiec swoje rozkłada na noc i zwija o świcie, potem niesie dalej.
// gra.poslanie.rozl i gra.wedrPoslanie: 0 zwinięte (niesione, niewidoczne), 1 rozłożone; rysowanie.js rozwija płachtę wzdłuż.
export const POSLANIE_CZAS = 0.9;
export const POSLANIE_SEN_CZAS = 1.75;   // audyt_v348: 8-klatkowa animacja rozkładania posłania i kładzenia się spać (~4.5 FPS)
export const POSLANIE_WSTAN_CZAS = 0.85; // płynne wstawanie (klatki 7 -> 1) przed oddaniem sterowania
const poslanieStan = (gra) => gra.poslanie || (gra.poslanie = { rozl: 0, cel: 0 });
function ruszPoslania(gra, dt) {
  const p = poslanieStan(gra), b = gra.bohater, d = Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y);
  if (p.cel === 1 && (ROZDZIAL.poslanieWIzbie || (gra.faza === 'wedrowka' || gra.faza === 'odchodzi') && d > 450)) p.cel = 0;
  p.rozl += Math.sign(p.cel - p.rozl) * Math.min(Math.abs(p.cel - p.rozl), dt / POSLANIE_CZAS);
  if (ROZDZIAL.wedrowiecPoslanie) { const noc = (gra.faza === 'przerwa' && (gra.etap > 0 || (gra.zachod || 0) > 0.3)) || gra.faza === 'walka' || gra.faza === 'upadek' || (gra.faza === 'swit' && (gra.switT || 0) < 3.5);
    const wd = gra.wedrPoslanie ?? 0, cel = noc && !gra.bossPadl && NOC_KURHANU <= ROZDZIAL.wedrowiecPoslanie.doNocy ? 1 : 0;   /* E0.3y: wedrowiecPoslanie w rozdzialy/kurhan.js. v327 (Ati): w 4. noc już go nie rozkłada */ gra.wedrPoslanie = wd + Math.sign(cel - wd) * Math.min(Math.abs(cel - wd), dt / 1.3); }
}
function poslanieBohatera() { return { x: OGNISKO.x + POSLANIA.bohater.dx, y: OGNISKO.y + POSLANIA.bohater.dy }; }
// v589 (Sal: „zrobić, że on siada na tej kłodzie”): przy ognisku z kłodami (swiat.js LAWKI) E prowadzi bohatera do najbliższej i sadza go twarzą do ognia.
export const SIADANIE_NA_LAWCE = 1.5, WSTAWANIE_Z_LAWKI = 0.95;   // v592: siada i wstaje z filmu Sala (rysowanie.js FILM_KLODY); gdy zaczyna się walka, zrywa się szybciej (WSTAWANIE_Z_OGNIA)
function naLawce(b, q) {   // q 0..1: od stania przed kłodą do siedzenia na niej
  const L = b.lawka; q = Math.max(0, Math.min(1, q)); const e = q * q * (3 - 2 * q);
  b.siadP = q; b.siadQ = e; b.x = L.stoi.x + (L.siad.x - L.stoi.x) * e; b.y = L.stoi.y + (L.siad.y - L.stoi.y) * e;
  if (!b.siedzi && q <= 0) { b.lawka = null; b.siadQ = 0; }
}
function najblizszaLawka(b) {   // droga przez ogień liczy się jak dłuższa
  let n = null, nd = 1e9;
  for (const l of LAWKI) {
    const dx = l.stoi.x - b.x, dy = l.stoi.y - b.y, L = Math.hypot(dx, dy) || 1, t = Math.max(0, Math.min(1, ((OGNISKO.x - b.x) * dx + (OGNISKO.y - b.y) * dy) / (L * L)));
    const d = L + (Math.hypot(b.x + dx * t - OGNISKO.x, b.y + dy * t - OGNISKO.y) < OGNISKO.promien ? 120 : 0);
    if (d < nd) { nd = d; n = l; }
  }
  return n;
}
function usiadzPrzyOgniu(gra) {
  const b = gra.bohater;
  gra.nastawPytaj = mozeNastawic(gra); b.siedzi = true; b.siedziOd = gra.czas; b.spiOd = null; b.siedziT = 0; b.siedziX = b.x; b.siedziY = b.y;
  b.kat = Math.atan2(OGNISKO.y - b.y, OGNISKO.x - b.x);
  powiedz(gra, gra.wedr && !gra.wedr.nieMa && gra.wedr.stan === 'siedzi' ? 'Siadam. Ogień starczy dla dwóch.' : 'Siadam przy ogniu. Chwila.', 2.5);
}
function idzieDoLawki(gra, dt, w) {
  const b = gra.bohater, L = b.doLawki; if (!L) return false;
  b.doLawkiT += dt;
  if (gra.faza === 'walka' || b.stan !== 'wolny' || (b.doLawkiT > 0.45 && (w.akcja || Math.hypot(w.ruchX, w.ruchY) > 0.3))) { b.doLawki = null; b.idzie = false; b.vx = b.vy = 0; return false; }
  const dx = L.stoi.x - b.x, dy = L.stoi.y - b.y, d = Math.hypot(dx, dy), v = BOHATER.szybkosc * 0.85, krok = v * dt;
  if (d <= krok + 1 || b.doLawkiT > 3) {
    b.doLawki = null; b.idzie = false; b.vx = b.vy = 0; b.x = L.stoi.x; b.y = L.stoi.y; b.lawka = L; b.siadQ = 0;
    usiadzPrzyOgniu(gra); return true;
  }
  b.vx = dx / d * v; b.vy = dy / d * v; b.x += b.vx * dt; b.y += b.vy * dt; b.idzie = true; b.biegnie = false; b.blok = false;
  b.ruchKat = b.kat = Math.atan2(dy, dx); b.chod += dt * 9 * 1.15; b.odrzutX = b.odrzutY = 0;
  const ox = b.x - OGNISKO.x, oy = b.y - OGNISKO.y, od = Math.hypot(ox, oy) || 1, m = OGNISKO.promien + b.promien;   // ogień obchodzi bokiem
  if (od < m) { b.x = OGNISKO.x + ox / od * m; b.y = OGNISKO.y + oy / od * m; }
  return true;
}
function odpoczynekWObozie(gra, dt, w) {                                // zwraca true, gdy bohater siedzi, śpi albo wstaje (wtedy nic więcej się z nim nie dzieje)
  const b = gra.bohater;
  if (b.wstajePosl > 0) {
    b.wstajePosl = Math.max(0, b.wstajePosl - dt);
    b.idzie = false; b.blok = false; b.odrzutX = b.odrzutY = 0;
    if (b.spiX != null) { b.x = b.spiX; b.y = b.spiY; }
    if (gra.faza === 'walka') b.wstajePosl = 0;
    return true;
  }
  if (b.wstajeZOgnia > 0) { b.wstajeZOgnia = Math.max(0, b.wstajeZOgnia - dt); if (b.lawka) naLawce(b, b.wstajeZOgnia / (b.wstajeCzas || WSTAWANIE_Z_OGNIA)); b.idzie = false; b.blok = false; b.odrzutX = b.odrzutY = 0; return true; }
  if (!b.siedzi && !b.spi) return false;
  const ruch = Math.hypot(w.ruchX, w.ruchY) > 0.3;
  if (b.spi) b.spiAnimT = (b.spiAnimT || 0) + dt;
  const animSkonczona = !b.spi || (b.spiAnimT || 0) >= POSLANIE_SEN_CZAS;
  const za = b.spi ? animSkonczona : (gra.czas - (b.siedziOd ?? 0) > 0.8);
  b.idzie = false; b.blok = false; b.sila = BOHATER.sila; b.siedziT = (b.siedziT || 0) + dt;
  if (b.spi) { b.odrzutX = b.odrzutY = 0; if (b.spiX != null) { b.x = b.spiX; b.y = b.spiY; } }   // paczka wdrożeniowa: we śnie zero dryfu w X/Y
  else if (b.siedzi && b.lawka) { b.odrzutX = b.odrzutY = 0; naLawce(b, b.siedziT / SIADANIE_NA_LAWCE); }
  else if (b.siedzi) { b.odrzutX = b.odrzutY = 0; if (b.siedziX != null) { b.x = b.siedziX; b.y = b.siedziY; } }   // audyt_v348: stabilna pozycja siedzenia przy ognisku bez dryfu
  b.zycie = Math.min(b.zycieMax, b.zycie + (b.spi ? OBOZ.spi.leczy : OBOZ.siedzi.leczy) * dt);
  if (!gra.skazaOdpoczeta && b.siedziT >= SKAZA_PROGI.odpoczynekPo && (gra.przemiana || 0) > 0) {   // v540 (E0.8b): odpoczynek przy ognisku −5% Skazy, raz na noc
    gra.skazaOdpoczeta = true; gra.przemiana = Math.max(0, gra.przemiana - SKAZA_PROGI.ognisko); }
  if (gra.nastawPytaj && b.siedzi && b.siedziT >= SIADANIE_NA_LAWCE + 0.15) { gra.nastawPytaj = false; if (mozeNastawic(gra)) { gra.decyzja = 'nastawienie'; return true; } }   // v721
  if (b.wypala > 0) {                                                    /* v311: rytuał piołunu: zioło syczy w żarze, klątwa opada */
    const k = Math.min(dt / b.wypala, 1), cel = b.wypalCel ?? Math.min(gra.przemiana, PIOLUN.wypalDo); gra.przemiana += (Math.min(gra.przemiana, cel) - gra.przemiana) * k;   /* v540: cel −10% (v577) od chwili zapalenia */   /* plan naprawczy 1.3: piołun zbija tylko Skazę, pasek mocy zostaje */ b.wypala -= dt; gra.akcja = null;
    if (b.wypala <= 0) { b.wypala = 0; gra.przemiana = Math.min(gra.przemiana, b.wypalCel ?? PIOLUN.wypalDo); b.wypalCel = null;
      if (gra.wedr && !gra.wedr.nieMa && gra.wedr.stan === 'siedzi' && !gra.wedrPiolun) { gra.wedrPiolun = true; powiedz(gra, 'Wciąż palisz piołun? Długo nie wytrzyma. Klątwa się uczy.', 4.5, 'wedrowiec'); }
      }   // v786 (Sal: „ręka stygnie się powtarza”): ta sama myśl padła już przy zapaleniu
    if (gra.faza !== 'walka') return true;
  }
  const mozeWypalic = b.siedzi && (gra.plecak.piolun || 0) > 0 && gra.faza !== 'walka';   // audyt_v348 (01_Polana #7): można wypalić zawsze po kupieniu, nie dopiero przed bossem/powyżej 30%
  gra.akcja = animSkonczona ? (mozeWypalic ? 'wypal' : 'wstan') : null;
  if (mozeWypalic && w.akcja) { w.akcja = false; gra.plecak.piolun--; gra.palilPiolun = true; b.wypala = PIOLUN.wypalCzas; b.wypalCel = Math.max(0, (gra.przemiana || 0) - SKAZA_PROGI.piolun); gra.zdarzenia.push({ typ: 'wypal', x: OGNISKO.x, y: OGNISKO.y }); powiedz(gra, 'Piołun syczy w żarze. Gorzki dym... Ręka stygnie. Na razie.', PIOLUN.wypalCzas); return true; }
  if (gra.faza === 'walka' || (animSkonczona && (w.akcja || (ruch && za)))) {
    if (w.akcja) w.akcja = false;
    if (b.siedzi && b.lawka) { b.wstajeCzas = gra.faza === 'walka' ? WSTAWANIE_Z_OGNIA : WSTAWANIE_Z_LAWKI; b.wstajeZOgnia = Math.max(0.05, b.wstajeCzas * (b.siadP ?? 1)); }   // v592: kto wstaje w połowie siadania, cofa się od tego miejsca
    else if (b.siedzi) b.wstajeZOgnia = WSTAWANIE_Z_OGNIA;   // Paczka 1: pełne wstawanie klatki 8 -> 1
    else if (b.spi && gra.faza !== 'walka') b.wstajePosl = POSLANIE_WSTAN_CZAS;
    b.siedzi = false; b.spi = false; powiedz(gra, 'Wstajesz.', 1.2);
  }
  return true;
}
function obozowisko(gra, w) {                                          // E przy ogniu albo przy posłaniu (aktualizujCele, gdy nic innego nie czeka)
  const b = gra.bohater; if (gra.faza === 'walka' || b.siedzi || b.spi || b.wstajePosl > 0 || b.wstajeZOgnia > 0 || b.drewno) return;   // v287 (Patryk: „dodaj na polanę z bagnem”)
  const p = poslanieBohatera(), pz = poslanieStan(gra), rano = gra.faza === 'swit' || gra.faza === 'wedrowka' || gra.faza === 'koniec';   // v325: posłanie na każdej mapie
  const nocTrwa = gra.faza === 'przerwa', naPosl = !ROZDZIAL.poslanieWIzbie && Math.hypot(b.x - p.x, (b.y - p.y) * 1.3) < POSLANIA.bohater.r, przyPosl = naPosl && !nocTrwa;   // v898 (Kurhan, film 56:55 i 87:35: sen 4 s przed falą): od zmroku do świtu nie da się położyć, przy ogniu można usiąść
    // v623 (Sal: „posłanie łapie z zewnątrz przy ognisku”): na Polanie śpi się tylko w izbie chaty (wChacie)
  const przyOgniu = Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y) < OBOZ.siedzi.r || LAWKI.some(l => Math.hypot(b.x - l.siad.x, b.y - l.siad.y) < 62);
  // audyt_v348: wyraźne rozdzielenie stref — przy posłaniu: rozłożenie/sen (działa na każdej mapie i o każdej porze poza walką), przy samym ognisku: usiądź przy ogniu
  if (przyPosl && pz.cel === 0 && pz.rozl === 0) {
    gra.akcja = 'rozloz';
    if (w.akcja) {
      w.akcja = false; pz.cel = 1; pz.rozl = 1;
      b.spi = true; b.spiOd = gra.czas; b.spiAnimT = 0; b.siedziT = 0;
      b.x = p.x; b.y = p.y + 4; b.kat = 0; b.spiX = b.x; b.spiY = b.y;
      gra.zdarzenia.push({ typ: 'probka', n: 'notatka-papier', glos: 0.5, odstep: 0.5 });
      powiedz(gra, 'Rozkładam posłanie przy ogniu.', 2.5);
    }
  } else if (przyPosl && pz.rozl >= 1 && rano) {
    gra.akcja = 'zwin';
    if (w.akcja) { w.akcja = false; pz.cel = 0; b.schyla = 0.9; gra.zdarzenia.push({ typ: 'schyla' }, { typ: 'probka', n: 'notatka-papier', glos: 0.5, odstep: 0.5 }); powiedz(gra, 'Zwijam posłanie. Czas ruszać.', 2); }
  } else if (przyPosl && pz.rozl >= 1) {
    gra.akcja = 'odpocznij';
    if (w.akcja) {
      w.akcja = false; b.spi = true; b.spiOd = gra.czas; b.spiAnimT = POSLANIE_SEN_CZAS * 0.5; b.siedziT = 0;
      b.x = p.x; b.y = p.y + 4; b.kat = 0; b.spiX = b.x; b.spiY = b.y;
      powiedz(gra, 'Wilcza skóra, ziemia zimna. Śpisz.', 3);
    }
  } else if (przyOgniu) {
    gra.akcja = 'usiadz';
    if (w.akcja) {
      w.akcja = false; b.doLawki = najblizszaLawka(b); b.doLawkiT = 0; b.lawka = null;
      if (!b.doLawki) usiadzPrzyOgniu(gra);
    }
  } else if (naPosl && nocTrwa) gra.akcja = 'poslanieNoc';
}

// v270 (Patryk, 4 XII 0:21: „trzeba dorobić bossowi z 2 ataki jakieś”): wędrowiec jako boss ma poza doskokiem dwa ataki.
// Noże z płaszcza: z dystansu (od..do) zatrzymuje się, celuje i rzuca wachlarz trzech noży tam, gdzie stoi bohater; unik w bok albo blok.
// Wezwanie umarłych: przy 60% i 30% życia klęka, z ziemi wokół bohatera wstają umarlaki. W tym czasie stoi i można go ciąć.
export const WEDR_BOSS = {
  noze: { od: 230, do: 560, zamach: 0.45, koniec: 0.85, ile: 4, rozrzut: 0.2, szybkosc: 680, obrazenia: 9, promien: 9, co: [4, 6.5], pierwszy: 3 },   // v321: zacieklej (było 3 noże co 5–8 s)
  wezwanie: { progi: [0.6, 0.3], ile: 4, odl: 175, wstaje: 0.55, czas: 1.7 },
  mowa: [
    { prog: 0.8, kwestie: [['w', 'Już jesteś mój, chłopcze.']] },
    { prog: 0.6, kwestie: [['w', 'Jesteś twardy, chłopcze... Może jednak dobrze postąpił.'], ['b', 'Kto?! O czym ty mówisz?!'], ['w', 'Skup się, chłopcze.']] },
    { prog: 0.3, kwestie: [['w', 'Pamiętaj, chłopcze... nigdy nie ustępuj. Walcz do końca!']] },
  ],
  // v272 (Ati z nagrania: „Przeszywający Wypad” i „Obrotowe Cięcie 360° od 50% życia”). Wypad: celuje (linia na ziemi, ostatnie 0,25 s
  // już nie skręca), potem 260 px w 0,2 s ze smugą; parowanie albo unik w bok. Młynek: krąg na ziemi, potem obrót z mieczem wokół siebie.
  wypad: { od: 150, do: 340, zamach: 0.6, celujeDo: 0.35, lot: 0.2, dl: 260, szer: 34, obrazenia: 18, odpoczynek: 0.65, co: [4.5, 7], pierwszy: 5 },
  mlynek: { prog: 0.5, zasieg: 150, zamach: 0.7, obrot: 0.6,   // v279: film młynka, przysiad dłuższy (0,55 → 0,7), żeby dało się odskoczyć
    obrazenia: 16, odpoczynek: 0.8, co: [5.5, 8] },
};
function mowaWedrowca(gra, e, dt) {
  /* v309 (Sal, Ati 4 XII 23:00): kwestie w walce przy 80, 60 i 30% życia; czekają, aż skończy się poprzednia */
  if (e.progMowy === undefined) { e.progMowy = 0; e.mowa = []; }
  const PM = mowaBossa(gra, ROZDZIAL.kamien) || WEDR_BOSS.mowa;
  if (e.progMowy < PM.length && e.zycie > 0 && e.zycie / e.zycieMax < PM[e.progMowy].prog) { const m = PM[e.progMowy++]; e.mowa.push(...(m.palil && gra.palilPiolun ? m.palil : m.kwestie)); }
  e.mowaZa = (e.mowaZa || 0) - dt; if (e.mowa.length) e.mowaCzeka = (e.mowaCzeka || 0) + dt; else e.mowaCzeka = 0;
  if (e.mowa.length && e.mowaZa <= 0 && (gra.mysl.czas <= 0.15 || e.mowaCzeka > 4) && e.zycie > 0) { const [kto, tekst] = e.mowa.shift(), dl = DLUGOSC_GLOSU[GLOSY_MYSLI[tekst]]; powiedz(gra, tekst, dl ? dl + 0.4 : 3.2, kto === 'w' ? 'wedrowiec' : null); e.mowaZa = dl ? dl + 0.6 : 3.4; e.mowaCzeka = 0; }
}
function specjalWedrowca(gra, e, d, doBoh, dt) {
  const W = WEDR_BOSS;
  if (e.nozeZa === undefined) { e.nozeZa = W.noze.pierwszy; e.wezwan = 0; e.wypadZa = W.wypad.pierwszy; e.mlynekZa = 0; }
  e.nozeZa -= dt; e.wypadZa -= dt; e.mlynekZa -= dt;
  const boh = gra.bohater, uderz = (ob) => { const at = e.at; e.at = { nazwa: '', obrazenia: ob / (e.obrazenia || 1) }; trafBohatera(gra, e); if (e.stan !== 'ogluszony') e.at = at; else e.at = null; };
  if (e.stan === 'idzie' || (e.stan === 'odpoczynek' && e.t > 0.3)) {
    if (e.wezwan < W.wezwanie.progi.length && e.zycie / e.zycieMax < W.wezwanie.progi[e.wezwan]) {
      e.wezwan++; e.stan = 'wezwanie'; e.t = 0; e.wezwal = false; e.kat = doBoh; e.vx = e.vy = 0;
      powiedz(gra, (e.wezwan === 1) === !gra.kamien ? 'Wstańcie. Jeszcze mi służycie.' : 'Ziemia pamięta, komu przysięgała.', 3, 'wedrowiec');
      gra.zdarzenia.push({ typ: 'posag_budzi', x: e.x, y: e.y });
      return;
    }
    if (e.zycie / e.zycieMax < W.mlynek.prog && e.mlynekZa <= 0 && d < W.mlynek.zasieg + 20) { e.stan = 'mlynek'; e.t = 0; e.trafil = false; e.vx = e.vy = 0; e.mlynekZa = losuj(W.mlynek.co[0], W.mlynek.co[1]); return; }
    if (e.wypadZa <= 0 && d > W.wypad.od && d < W.wypad.do) { e.stan = 'wypad'; e.t = 0; e.trafil = false; e.kat = doBoh; e.vx = e.vy = 0; e.wypadOd = { x: e.x, y: e.y }; e.wypadZa = losuj(W.wypad.co[0], W.wypad.co[1]); return; }
    if (e.nozeZa <= 0 && d > W.noze.od && d < W.noze.do) { e.stan = 'rzutNozy'; e.t = 0; e.rzucil = false; e.kat = doBoh; e.vx = e.vy = 0; e.nozeZa = losuj(W.noze.co[0], W.noze.co[1]); return; }
  }
  if (e.stan === 'szerm') {   // v595: cięcie z bliska
    const v = krokCieciaW(gra, e, d, doBoh, dt, () => trafBohatera(gra, e)); if (v) { const p = { x: e.x + v.vx * dt, y: e.y + v.vy * dt * PION }; zderzenia(p, e.typ.promien || 16); e.x = p.x; e.y = p.y; e.vx = e.vy = 0; }
    return;
  }
  if (e.stan === 'wypad') {
    const Y = W.wypad;
    if (e.t < Y.celujeDo) { e.kat = doBoh; e.wypadOd = { x: e.x, y: e.y }; }
    else if (e.t >= Y.zamach) {
      if (!e.swist) { e.swist = true; gra.zdarzenia.push({ typ: 'zamach_bossa', x: e.x, y: e.y }); }
      const q = Math.min(1, (e.t - Y.zamach) / Y.lot), o = e.wypadOd;
      const p = { x: o.x + Math.cos(e.kat) * Y.dl * q, y: o.y + Math.sin(e.kat) * Y.dl * q }; zderzenia(p, e.typ.promien || 16); e.x = p.x; e.y = p.y; e.vx = e.vy = 0;
      if (!e.trafil && boh.stan !== 'upadl') {                            // odległość bohatera od przebytego odcinka
        const ux = Math.cos(e.kat), uy = Math.sin(e.kat), t2 = Math.max(0, Math.min(Y.dl * q, (boh.x - o.x) * ux + (boh.y - o.y) * uy));
        if (Math.hypot(boh.x - (o.x + ux * t2), boh.y - (o.y + uy * t2)) < Y.szer + boh.promien) { e.trafil = true; uderz(Y.obrazenia); }
      }
      if (q >= 1 && e.stan === 'wypad') { e.stan = 'odpoczynek'; e.t = 0; e.odpoczynek = Y.odpoczynek; e.at = null; e.swist = false; }
    }
    return;
  }
  if (e.stan === 'mlynek') {
    const M = W.mlynek;
    if (e.t >= M.zamach && !e.trafil && boh.stan !== 'upadl' && Math.hypot(boh.x - e.x, boh.y - e.y) < M.zasieg + boh.promien) { e.trafil = true; uderz(M.obrazenia); }
    if (e.t >= M.zamach && !e.swist) { e.swist = true; gra.zdarzenia.push({ typ: 'zamach_bossa', x: e.x, y: e.y }); }
    if (e.t >= M.zamach + M.obrot && e.stan === 'mlynek') { e.stan = 'odpoczynek'; e.t = 0; e.poMlynku = gra.czas; e.odpoczynek = M.odpoczynek; e.at = null; e.swist = false; }
    return;
  }
  if (e.stan === 'rzutNozy') {
    if (!e.rzucil) e.kat = doBoh;                                          // celuje do samego wyrzutu
    if (!e.rzucil && e.t >= W.noze.zamach) {
      e.rzucil = true; const N = W.noze;
      for (let i = 0; i < N.ile; i++) { const k = e.kat + (i - (N.ile - 1) / 2) * N.rozrzut; gra.pociski.push({ noz: true, x: e.x + Math.cos(k) * 20, y: e.y, z: 70, vx: Math.cos(k) * N.szybkosc, vy: Math.sin(k) * N.szybkosc, t: 0, zycie: 1.1, promien: N.promien, obrazenia: N.obrazenia }); }
      gra.zdarzenia.push({ typ: 'rzut', id: 'noze', x: e.x, y: e.y });
    }
    if (e.t >= W.noze.koniec) { e.stan = 'odpoczynek'; e.t = 0; e.odpoczynek = 0.5; e.at = null; }
  } else if (e.stan === 'wezwanie') {
    if (!e.wezwal && e.t >= W.wezwanie.wstaje) {
      e.wezwal = true; const b = gra.bohater, Z = W.wezwanie, a0 = Math.random() * TAU;
      for (let i = 0; i < Z.ile; i++) {
        const a = a0 + i * TAU / Z.ile, p = { x: b.x + Math.cos(a) * Z.odl, y: b.y + Math.sin(a) * Z.odl * 0.75 }; zderzenia(p, 18);
        gra.wrogowie.push(nowyWrog('umarlak', p, ETAPY[Math.min(gra.etap, ETAPY.length - 1)].zlosc)); gra.zdarzenia.push({ typ: 'wynurza', x: p.x, y: p.y });
      }
      gra.wstrzas = Math.max(gra.wstrzas, 8); gra.zdarzenia.push({ typ: 'tapniecie' });
    }
    if (e.t >= W.wezwanie.czas) { e.stan = 'odpoczynek'; e.t = 0; e.odpoczynek = 0.6; e.at = null; }
  }
}

// v676: czy potwór z tej fali stracił już połowę życia (albo padł), choć zdążył wyjść z portalu
function polowaZycia(gra, nazwa) {
  if (gra.kolejka.some(q => q.typ === nazwa)) return false;
  const z = gra.wrogowie.filter(e => e.typ.nazwa === nazwa && e.stan !== 'martwy'); return !z.length || z.some(e => e.zycie <= e.zycieMax * 0.5);
}

function aktualizujWrogow(gra, dt) {
  const boh = gra.bohater, zywi = gra.wrogowie;
  const oslona = oslonaOgnia(gra), bohWKregu = !boh.wChacie && wKregu(gra, boh, oslona);
  const wd = gra.wedr, wedrCelem = wd && !wd.nieMa && gra.faza === 'walka' && !['kleczy', 'przyklek', 'wstaje_k', 'siedzi', 'siada'].includes(wd.stan);   // v250
  if (ROZDZIAL.moce) szalGhuli(gra, dt, gra.faza === 'walka' && !(ETAPY[gra.etap] && ETAPY[gra.etap].uczy));   // v671
  if (ROZDZIAL.moce) { niciGuslarzy(gra, dt); faleZiemi(gra, dt, PERSP_K, trafBohatera); }   // v674, v675
  siatka.clear();
  for (const e of zywi) { const k = ((e.x / KOM) | 0) * 4096 + ((e.y / KOM) | 0); (siatka.get(k) || siatka.set(k, []).get(k)).push(e); }

  const film = gra.scenaBossa && zywi.some(przemieniaSie);   // v832: na czas filmu reszta stoi, żeby nikt nie podszedł do stojącego bohatera
  for (const e of zywi) {
    const typ = e.typ;
    if (film && !przemieniaSie(e) && e.zycie > 0) continue;
    if (e.naWedr && (!wedrCelem || typ.boss || e.wciaga > 0)) { if (!wd || ['kleczy', 'przyklek'].includes(wd.stan)) e.naWedr = false; }
    const b = e.naWedr && wedrCelem && !typ.boss && !(e.wciaga > 0) ? wd : boh;   // v250: część potworów idzie na wędrowca
    e.flash = Math.max(0, e.flash - dt); if (e.utkwila && (e.stan !== 'odpoczynek' || e.t >= e.odpoczynek - dt)) { e.utkwila = false; e.drzy = 0; }   // v673
    if (e.zatruty && e.zycie > 0 && e.stan !== 'martwy') {               // v267: trucizna z ostrza: rana co sekundę, bez odrzutu i bez przerywania
      const Z = e.zatruty; Z.t -= dt; Z.tik -= dt;
      if (Z.tik <= 0) { Z.tik += HANDLARZ.rzuty.trucizna.co; zranWroga(gra, e, HANDLARZ.rzuty.trucizna.obrazenia, 0, 0, false, false, true); gra.zdarzenia.push({ typ: 'trucizna_tik', x: e.x, y: e.y - 30 * e.typ.skala }); }
      if (Z.t <= 0) e.zatruty = null;
    }
    const dx = b.x - e.x, dy = b.y - e.y, d = Math.hypot(dx, dy) || 1;
    const doBoh = Math.atan2(dy, dx);
    const bohaterZywy = b.stan !== 'upadl';
    let ax = 0, ay = 0, szyb = e.szybkosc;
    if (WODA && wPlytkiej(e)) szyb *= typ.wodny ? 1.25 : BRODZI_WROG;
    else if (WODA && wGlebokiej(e)) szyb *= typ.wodny ? 1.1 : 0.45;
    // v219: słabe potwory w blasku ognia zwalniają (i biją lżej, trafBohatera)
    const slaby = OSLONA_OGNIA.slabe.includes(typ.nazwa), dOgnia = Math.hypot(e.x - OGNISKO.x, e.y - OGNISKO.y);
    e.wOgniu = slaby && oslona.s > 0 && dOgnia < oslona.r && e.stan !== 'wynurza' ? oslona.s : 0;
    szyb *= 1 - OSLONA_OGNIA.slabsze * e.wOgniu;
    if (slaby && gra.pochodnie && gra.pochodnie.length && wBlaskuPochodni(gra, e)) szyb *= 1 - HANDLARZ.rzuty.pochodnia.wolniej;   // v791
    if (gra.czas < (e.rekaDo || 0)) szyb *= UMIEJETNOSCI.reka.boss;   // v638: Ręka umarłych na bossie
    if (e.sidlaWolno) { if (gra.czas < e.sidlaDo) szyb *= HANDLARZ.sidla.boss.wolniej; else e.sidlaWolno = false; }   // v604: boss w sidłach
    // v221: wchodząc w blask, potwór odskakuje sparzony (krótko stoi i cofa się od ognia); widać, że ogień działa
    if (e.wOgniu > 0.1 && !e.bylWOgniu && e.stan === 'idzie' && gra.faza === 'walka' && gra.czas - (e.parzyT ?? -99) > 6) {
      e.parzy = OSLONA_OGNIA.parzy; e.parzyT = gra.czas; const kx = e.x - OGNISKO.x, ky = e.y - OGNISKO.y, kd = dOgnia || 1; e.kx = (e.kx || 0) + kx / kd * 160; e.ky = (e.ky || 0) + ky / kd * 160;
      gra.zdarzenia.push({ typ: 'parzy', x: e.x, y: e.y });
      if (!gra.ogienParzyl) { gra.ogienParzyl = true; powiedz(gra, 'Ogień je parzy. Przy nim są wolniejsze.', 3.5); }
    }
    e.bylWOgniu = e.wOgniu > 0;
    e.t += e.stan === 'zamach' && e.nauka > 0 ? dt * NAUKA.zamach : e.stan === 'zamach' && gra.dotyk ? dt / TELEFON.zamach : e.stan === 'odpoczynek' && e.wOgniu ? dt * (1 - OSLONA_OGNIA.odpoczynek * e.wOgniu) : dt;
    if (e.szal && (e.stan === 'zamach' || e.stan === 'odpoczynek')) e.t += dt * (WATAHA.szybciej - 1);   // v671: szał krwi   // v221: w blasku dłużej zbiera się po ataku   // na telefonie zapowiedź ataku trwa dłużej (dane.js, TELEFON)

    if (typ.pancerz) {                                                    // pełzacz obraca się wolno, a w ataku wcale: da się go obejść
      if (e.kier === undefined) e.kier = doBoh;
      const v = e.stan === 'idzie' || e.stan === 'wynurza' ? typ.pancerz.obrot : e.stan === 'odpoczynek' ? typ.pancerz.obrot * 0.3 : e.stan === 'zamach' ? typ.pancerz.obrot * 0.5 : 0;
      e.kier += Math.max(-v * dt, Math.min(v * dt, roznicaKata(doBoh, e.kier)));
    }
    if (e.wciaga > 0) {                                                   // Wir z bagna: sunie do bohatera, zanim klątwa uderzy
      const k = Math.min(1, dt / Math.max(dt, e.wciaga)), cel = Math.max(0, d - (e.promien + b.promien + 40));
      e.x += dx / d * cel * k; e.y += dy / d * cel * k; e.vx = e.vy = 0; e.wciaga -= dt; e.drzy = (Math.random() - 0.5) * 3;
      zderzenia(e, e.promien); continue;
    }
    if (e.stan === 'mgla') {                                              // wiedźma znika we mgle i staje gdzie indziej, z dala od bohatera
      const T = 0.55;
      if (e.wybuch && e.t >= e.wybuch.zap) {                                     // v191: fala odepchnięcia z miejsca, gdzie stała
        const wb = e.wybuch; e.wybuch = null; gra.zdarzenia.push({ typ: 'falaWiedzmy', x: wb.x, y: wb.y, r: wb.r }); gra.wstrzas = Math.max(gra.wstrzas, 6);
        if (Math.hypot(b.x - wb.x, (b.y - wb.y) / PERSP_K) < wb.r + b.promien) {   // v837: zasięg równo z kręgiem na ziemi; idzie przez trafBohatera jak ciężki cios dookoła: blok zatrzymuje trzy czwarte, unik całość, sparować się nie da
          if (b.blok) b.kat = Math.atan2(wb.y - b.y, wb.x - b.x);
          trafBohatera(gra, { x: wb.x, y: wb.y, typ: { ciezki: true }, at: { dookola: true, obrazenia: typ.fala.sila }, obrazenia: e.obrazenia, vx: 0, vy: 0, stan: 'pocisk' });
        }
      }
      if (e.t < T) e.widac = 1 - e.t / T;
      else {
        if (!e.przeszla) { e.przeszla = true; const p = miejsceWiedzmy(gra, e); gra.zdarzenia.push({ typ: 'lotWiedzmy', x0: e.x, y0: e.y, x1: p.x, y1: p.y }); e.x = p.x; e.y = p.y; e.vx = e.vy = 0; gra.zdarzenia.push({ typ: 'mgla', x: e.x, y: e.y }); }   // v195: fioletowy ślad lotu (Antigravity)
        e.widac = Math.min(1, (e.t - T) / T);
        if (e.t >= 2 * T) {
          e.stan = 'odpoczynek'; e.t = e.odpoczynek * 0.5; e.widac = 1; e.przeszla = false;
          if (e.poMgle) { e.poMgle = false; e.stan = 'zamach'; e.t = 0; e.czar = { nazwa: 'wachlarz', zamach: 0.55, ile: e.faza === 2 ? 5 : 3, rozrzut: 0.26 }; }   // v190: odpowiedź zaraz po ucieczce
        }
      }
      continue;
    }
    if (e.seria && e.seria.ile > 0 && e.stan !== 'ogluszony') {            // seria kul: kolejne lecą co chwilę, tam gdzie bohater stoi teraz
      e.seria.za -= dt;
      if (e.seria.za <= 0) { e.seria.ile--; e.seria.za = e.seria.co; rzucKule(gra, e, doBoh); }
    }

    if (typ.nazwa === 'wedrowiec' && bohaterZywy && b === boh) specjalWedrowca(gra, e, d, doBoh, dt);   // v270: noże z płaszcza i wezwanie umarłych
    if (e.stan === 'wynurza') {
      const czas = e.klab ? e.klab.czas : 1.2; e.widac = Math.min(1, e.t / czas);
      if (!e.klab) { ax = dx / d * szyb * 0.3; ay = dy / d * szyb * 0.3; }   // v810: składa się w miejscu, w którym upadł
      if (e.t >= czas) { e.stan = 'idzie'; e.t = 0; }
    } else if (e.stan === 'idzie' && typ.pocisk) {
      // wiedźma: podchodzi na odległość rzutu, za blisko cofa się wolno, z dystansu zaczyna zbierać klątwę
      if (bohaterZywy) {
        if (!e.strona) e.strona = Math.random() < 0.5 ? -1 : 1;
        // v220 (Patryk, 2 XII: „słabe wiedźmy dalej na wejściu do chatki się bugują”): gdy ściana zasłania bohatera, wiedźma obchodzi ją drogą
        // jak inne potwory, zamiast krążyć i cofać się w ścianę; a gdy mimo ruchu stoi w miejscu, zmienia stronę i przez chwilę się nie cofa
        const droga = typ.czary ? null : drogaPotwora(e, b);
        e.wPoDrodze = !!droga;   // za ścianą nie rzuca (kula i tak rozbiłaby się o chatę)
        // audyt_v348 (01_Polana Paczka 3.2 #4): na Polanie Guślarz podchodzi w widoczny obszar ekranu zanim zacznie rzucać pociski
        const polanaGuslarz = typ.nazwa === 'wiedzma' && ROZDZIAL.guslarzPodchodzi;   // E0.3t: cecha w rozdzialy/polana.js
        const zas = polanaGuslarz ? polanaGuslarz.zasieg : typ.zasiegAtaku;
        const dys = polanaGuslarz ? polanaGuslarz.dystans : typ.dystans;
        if (droga) { const ux = droga.x - e.x, uy = droga.y - e.y, ud = Math.hypot(ux, uy) || 1; ax = ux / ud * szyb; ay = uy / ud * szyb; }
        else if (d > zas) { ax = dx / d * szyb; ay = dy / d * szyb; }
        else {                                                             // w zasięgu krąży bokiem, za blisko odskakuje
          ax = -dy / d * szyb * 0.8 * e.strona; ay = dx / d * szyb * 0.8 * e.strona;
          if (d < dys && !(e.bezCofania > gra.czas)) { ax -= dx / d * szyb * 0.7; ay -= dy / d * szyb * 0.7; }
        }
        if (e.ostPoz && Math.hypot(e.x - e.ostPoz.x, e.y - e.ostPoz.y) < 6) {
          if (gra.czas - e.ostPoz.t > 0.9) { e.strona = -e.strona; e.bezCofania = gra.czas + 1.5; e.ostPoz = { x: e.x, y: e.y, t: gra.czas }; }
        } else e.ostPoz = { x: e.x, y: e.y, t: gra.czas };
        if (d <= zas && e.t > 0.7 && !e.wPoDrodze) { e.ostPoz = null; e.stan = 'zamach'; e.t = 0; e.kat = doBoh; e.strona = -e.strona; if (typ.czary) wybierzCzar(gra, e); }
      }
    } else if (e.stan === 'idzie') {
      if (bohaterZywy) {
        const droga = typ.duch || d < e.promien + b.promien + 10 ? null : drogaPotwora(e, b);   // v595: stykają się, więc nic ich nie dzieli (w ciasnym kącie stał i nie bił); obchodzi drzewa, kłody i chatę zamiast stać pod ścianą
        if (droga) { const ux = droga.x - e.x, uy = droga.y - e.y, ud = Math.hypot(ux, uy) || 1; ax = ux / ud * szyb; ay = uy / ud * szyb; }
        else if (!typ.ataki && d > 90) {
          // v188 (Antigravity, nagranie polany 6:06: wataha szła jednym klockiem): z daleka każdy podchodzi łukiem ze swojej strony,
          // a z bliska prosto; część idzie na wprost. Z bliska rozchodzą się wokół bohatera, zamiast stać sobie na plecach.
          if (e.bok === undefined) { e.bok = Math.random() < 0.5 ? -1 : 1; e.lukS = Math.random() < 0.3 ? 0 : 0.45 + Math.random() * 0.55; }
          const kat = Math.atan2(dy, dx) + e.bok * e.lukS * Math.min(1, (d - 90) / 220) * 1.05;
          ax = Math.cos(kat) * szyb; ay = Math.sin(kat) * szyb;
        } else { ax = dx / d * szyb; ay = dy / d * szyb; }
        if (!typ.ataki && !typ.duch) {                                        // v188: odpychanie się od sąsiadów (bez gąsienicy)
          let sx = 0, sy = 0;
          for (const o of gra.wrogowie) {
            if (o === e || o.stan === 'martwy' || o.typ.ataki) continue;
            const ox = e.x - o.x, oy = e.y - o.y, od = Math.hypot(ox, oy), m = e.promien + o.promien + 14;
            if (od < m && od > 0.01) { const w = (m - od) / m; sx += ox / od * w; sy += oy / od * w; }
          }
          ax += sx * szyb * 1.3; ay += sy * szyb * 1.3;
        }
        // v219 (Ati i Claude): słabe potwory wahają się na skraju blasku i krążą, aż zbierze się gromada (albo minie chwila); potem wpadają razem
        if (e.odwazny != null && gra.czas - e.odwazny > OSLONA_OGNIA.odwaga) { e.odwazny = null; e.wahaOd = null; }
        if (slaby && bohWKregu && oslona.s > 0.15 && e.odwazny == null && dOgnia > oslona.r - 8 && dOgnia < oslona.r + 50) {
          if (e.wahaOd == null) e.wahaOd = gra.czas;
          const czeka = gra.wrogowie.filter(o => o.wahaOd != null && o.odwazny == null && o.stan !== 'martwy').length;
          if (czeka >= OSLONA_OGNIA.gromada || gra.czas - e.wahaOd > OSLONA_OGNIA.waha) { for (const o of gra.wrogowie) if (o.wahaOd != null && o.odwazny == null) o.odwazny = gra.czas; }
          else {
            const kx = e.x - OGNISKO.x, ky = e.y - OGNISKO.y, kd = dOgnia || 1, st = e.bok || 1;
            ax = -ky / kd * szyb * 0.5 * st; ay = kx / kd * szyb * 0.5 * st;
            if (dOgnia < oslona.r + 18) { ax += kx / kd * szyb * 0.6; ay += ky / kd * szyb * 0.6; }
          }
        } else if (e.odwazny == null) e.wahaOd = null;
        if (typ.dystans && !typ.pocisk && d < typ.dystans && !droga) { ax -= dx / d * szyb * 1.3; ay -= dy / d * szyb * 1.3; }   // Całunnik trzyma dystans
        const wgZasady = e.pom && b === boh && !droga ? ruchPomyslu(gra, e, b, dx, dy, d, szyb) : null;   // v642: zasada fali (gra/pomysly-fal.js)
        const wgMocy = ROZDZIAL.moce && b === boh && !droga ? ruchMocy(gra, e, dx, dy, d, szyb, dt) : null;   // v671: moce potworów (gra/moce.js)
        if (wgMocy) { ax = wgMocy.ax; ay = wgMocy.ay; e.kat = doBoh; }
        else if (wgZasady) { ax = wgZasady.ax; ay = wgZasady.ay; e.kat = doBoh; }
        else if (typ.ataki) {                                                      // boss: wybiera jeden z dwóch ataków swojej fazy
          // wściekłość (Patryk, 26 XI 0:56): poniżej 25% życia krócej odpoczywa, poniżej 10% jeszcze krócej; doskok częściej, ale nie dwa razy pod rząd
          const wsc = e.zycie / e.zycieMax < 0.1 ? 2 : e.zycie / e.zycieMax < 0.25 ? 1 : 0;
          // v188 (Antigravity: boss „spaceruje”, gdy gracz odejdzie): kto trzyma się z daleka dłużej niż ~2 s, tego boss dopada:
          // w 1. fazie szarżą (bieg ×2,3 aż do ciosu), w 2. fazie doskokiem z dalszej odległości (do 460 zamiast 330).
          const kr = e.staje && czekaZeSlowem(gra, e, b, d) ? (d > STAJE.dystans ? { ax, ay } : { ax: 0, ay: 0 }) : pojedynkuje(e) && !droga ? krazenie(gra, e, dx, dy, d, szyb, dt) : null;   // v594: krąży, zamiast biec na bohatera
          e.kat = doBoh;                                                   // v189: idąc, patrzy na bohatera (plecy to naprawdę plecy)
          e.daleko = d > 200 ? (e.daleko || 0) + dt : 0;
          const dopada = e.daleko > (typ.nazwa === 'rycerz' ? 1.1 : e.faza === 2 ? 1.8 : 2.2);   // plan 3.4: rycerz szybciej dopada, nie da się go długo wodzić po mapie
          if (dopada && e.faza === 2) { const dsk = typ.ataki[2].find(a => a.leci); if (dsk && e.ostatni !== dsk) e.nast = dsk; }
          if (dopada && e.faza === 1 && !droga) { ax *= 2.3; ay *= 2.3; e.szarza = true; if (Math.random() < dt * 10) gra.zdarzenia.push({ typ: 'kurzBossa', x: e.x, y: e.y }); } else e.szarza = false;
          if (e.faza === 1 && typ.pchniecie && b.stan === 'cios' && b.cios && b.cios.faza === 'laduje' && d > 130 && d < typ.pchniecie.zasieg && e.ostatni !== typ.pchniecie) e.nast = typ.pchniecie;   // v217: kara za ładowanie ciosu z dystansu
          if (e.faza === 2 && b.pije && !b.pije.widzial && typ.natarcie && d < 400) { b.pije.widzial = true; const s = typ.ataki[2].find(a => a.leci); if (s && e.ostatni !== s && Math.random() < typ.natarcie.naMiksture) e.nast = s; }   // v738: kto pije mu przed nosem, dostaje doskok
          if (!e.nast) {
            // nigdy ten sam atak dwa razy pod rząd (Patryk, 26 XI 11:35: „4 skoki pod rząd niezbyt dobrze wygląda”)
            const l = typ.ataki[e.faza].filter(a => a !== e.ostatni), dsk = l.find(a => a.leci);
            e.ileAtakow = (e.ileAtakow || 0) + 1;
            const trzy = e.faza === 2 && l.find(a => a.nazwa === 'seria');   // v705 (Sal: „boss w 2 fazie też częściej używać tych 3 cięć”): seria wraca najpóźniej po dwóch innych atakach
            e.bezSerii = e.ostatni?.nazwa === 'seria' ? 1 : (e.bezSerii || 0) + 1;
            e.nast = e.faza === 2 && typ.dookola && e.ileAtakow % 3 === 0 ? typ.dookola   // v188: co trzeci atak w 2. fazie uderzenie dookoła
              : trzy && e.bezSerii > 2 ? trzy
              : dsk && wsc && Math.random() < 0.4 ? dsk : pojedynkuje(e) ? postawa(e, l) : l[(Math.random() * l.length) | 0];
          }
          const zasN = e.nast.leci && dopada ? 460 : e.nast.zasieg;
          if (kr) { ax = kr.ax; ay = kr.ay; e.daleko = 0; }
          else if (d < zasN + b.promien && !droga) {
            // audyt_v348 (01_Polana Paczka 2 #4): faza furii poniżej 45% HP + serie 2–3 następujących po sobie ciosów
            const furia = !!(typ.furiaProg && e.zycie <= e.zycieMax * typ.furiaProg);
            if (furia && !e.furiaByla) { e.furiaByla = true; gra.wstrzas = Math.max(gra.wstrzas || 0, 10); powiedz(gra, 'Wpada w furię! Trzymaj gardę i paruj!', 3.2); }
            { const mZ = Math.min(furia ? 0.88 : 1, typ.natarcie ? pojedynkuje(e) ? typ.natarcie.zamach : e.nast.zamach > 0.8 ? typ.natarcie.zamach2 : 1 : 1); e.ostatni = e.nast; e.at = mZ < 1 ? { ...e.nast, zamach: e.nast.zamach * mZ } : e.nast; }
            e.nast = null; e.stan = 'zamach'; e.t = 0; e.kat = doBoh; e.daleko = 0;
            e.cel = e.at.leci ? { x: e.x + Math.cos(doBoh) * Math.min(d, 420), y: e.y + Math.sin(doBoh) * Math.min(d, 420) }   // doskok: krąg tam, gdzie stoi bohater
              : { x: e.x + Math.cos(doBoh) * e.at.cel, y: e.y + Math.sin(doBoh) * e.at.cel };
            e.odpoczynek = e.at.odpoczynek * e.mOdp * [1, 0.78, 0.58][wsc] * (furia ? 0.80 : 1);
            if (pojedynkuje(e) && !e.at.dookola) gra.zdarzenia.push({ typ: 'postawa', x: e.x, y: e.y, niska: !!e.at.nisko, kat: doBoh });
            e.seria = pojedynkuje(e) ? natarcie(e) : e.at.nazwa === 'seria' && !(typ.natarcie && typ.natarcie.seria2 > 0.6) ? 0 : !e.at.leci ? (Math.random() < Math.max(furia ? 0.62 : e.faza === 2 ? 0.50 : 0.40, typ.natarcie ? typ.natarcie.seria2 : 0) ? (Math.random() < Math.max(furia ? 0.40 : 0.25, typ.natarcie ? typ.natarcie.druga2 : 0) ? 2 : 1) : 0) : 0; e.obrocil = false;
          }
        } else if (typ.szermierka && !(d > 185 && d < typ.zasiegAtaku + b.promien && gra.czas - (e.skokOdW ?? -9) > typ.szermierka.skokCo)) {   // v595: z bliska krąży i tnie; doskok zostaje na otwarcie dystansu
          const kr = droga ? null : krazenie(gra, e, dx, dy, d, szyb, dt); e.kat = doBoh;
          if (kr) { ax = kr.ax; ay = kr.ay; }
          else if (d < typ.szermierka.blisko && !droga) {
            const r = wybierzCiecieW(e); zacznijCiecieW(e, r, doBoh); ax = ay = 0;
            gra.zdarzenia.push({ typ: 'postawa', x: e.x, y: e.y, niska: r === 'nisko', maly: true, kat: doBoh });
          }
        } else if (d < (typ.falaZiemi ? typ.zasiegAtaku + 30 : typ.zasiegAtaku) + b.promien && !droga) {           // !droga: nie atakuje przez ścianę chaty (28 XI: bestia skakała na bohatera za chatą)
          // audyt_v348 (01_Polana Paczka 2 #3): drugi atak Kolosa — ciężkie uderzenie obszarowe w ziemię z ostrzeżeniem i falą uderzeniową
          if (typ.falaZiemi && (gra.czas - (e.falaZiemiOd ?? -9) >= (ROZDZIAL.moce ? GORA.co : typ.falaZiemi.coIle)) && (ROZDZIAL.moce || d < typ.falaZiemi.strefa || e.zycie < e.zycieMax * 0.7)) {
            e.at = typ.falaZiemi; e.falaZiemiOd = gra.czas; e.stan = 'zamach'; e.t = 0; e.kat = doBoh;
            e.cel = { x: e.x, y: e.y };
            e.odpoczynek = typ.falaZiemi.odpoczynek * e.mOdp;
          } else if (d < typ.zasiegAtaku + b.promien) {
            e.at = null; e.stan = 'zamach'; e.t = 0; e.kat = doBoh; e.skokOdW = gra.czas;
            e.odpoczynek = typ.odpoczynek * e.mOdp;
            if (typ.ciezki) e.cel = { x: e.x + Math.cos(doBoh) * 62, y: e.y + Math.sin(doBoh) * 62 };
          }
        }
      }
    } else if (e.stan === 'zamach') {
      // bestia (Patryk i Przemek, 27 XI 18:48: „w trakcie skoku magicznie zmieniają kierunek”, „nie da się prawie ich ataku ominąć”):
      // celuje tylko przez pierwsze 40% przysiadu, potem kierunek i miejsce lądowania są zamrożone i widać je na ziemi
      // v177 (Patryk 30 XI, nagranie: „unikasz, atakujesz go od tyłu, bawisz się nim”): rycerz przez pierwsze 55% zamachu
      // obraca się za bohaterem i przesuwa krąg ciosu, więc unik za wcześnie nie wystarcza; potem cel stoi i krąg ostrzega
      if (typ.boss && e.at && e.at.goni && e.t < e.at.zamach * 0.85) {   // v191: riposta celuje do końca zamachu
        const dl = Math.min(d + 20, e.at.zasieg); e.kat = doBoh; e.cel = { x: e.x + Math.cos(doBoh) * dl, y: e.y + Math.sin(doBoh) * dl };
      }
      if (typ.boss && typ.ataki && e.at && !e.at.leci && e.cel && e.t < (e.at.zamach) * (typ.natarcie ? typ.natarcie.sledzi : 0.55)) {
        const k = Math.min(1, dt * 3.2), o = Math.atan2(Math.sin(doBoh - e.kat), Math.cos(doBoh - e.kat)); e.kat += o * k;
        const dalej = zaCofajacym(e, d); e.cel = { x: e.x + Math.cos(e.kat) * (e.at.cel + dalej), y: e.y + Math.sin(e.kat) * (e.at.cel + dalej) };
      }
      if (typ.nazwa === 'kolos' && !e.at && e.cel) celujePiesc(e, doBoh, d, dt);
      if (typ.doskok) {
        if (e.t < typ.zamach * 0.4 || !e.celSkoku) { e.kat = doBoh; const dl = Math.min(d + 35, typ.zasiegAtaku + 60); e.celSkoku = { x: e.x + Math.cos(doBoh) * dl, y: e.y + Math.sin(doBoh) * dl, dl }; }
        ax = -Math.cos(e.kat) * 25; ay = -Math.sin(e.kat) * 25;
      }
      else if (typ.pancerz) { e.kat = e.kier; ax = -Math.cos(e.kat) * 25; ay = -Math.sin(e.kat) * 25; }   // pełzacz rzuca się tam, gdzie patrzy
      else if (!typ.ciezki) { e.kat = doBoh; ax = -dx / d * 25; ay = -dy / d * 25; }
      e.drzy = (Math.random() - 0.5) * 2.4;
      if (typ.pocisk) { ax = 0; ay = 0; e.drzy *= 0.4; }
      if (e.t >= (e.at || e.czar || typ).zamach) {
        e.stan = 'skok'; e.t = 0; e.drzy = 0; e.trafil = false; e.ileCiosow = 0; e.krazy = null; e.doszla = b !== boh; if (e.nauka > 0) e.nauka--;
        if (e.at && e.at.leci) e.skokOd = { x: e.x, y: e.y };
        e.dopad = null; if (typ.natarcie && e.at && !e.at.leci && !e.at.dookola && e.cel) { const o = Math.min(typ.natarcie.krok, Math.hypot(e.cel.x - e.x, e.cel.y - e.y) - e.at.cel); if (o > 8) e.dopad = { v: o / (e.at.skok * dopadW(e.at)), do: e.at.skok * dopadW(e.at) }; }   // v738: z ciosem robi krok tam, gdzie pokazał krąg
        if (e.at && e.at.dookola && !(ROZDZIAL.moce && e.at.nazwa === 'falaZiemi')) { gra.zdarzenia.push({ typ: 'falaOgnia', x: e.x, y: e.y, r: e.at.strefa }); gra.wstrzas = Math.max(gra.wstrzas, 10); }   // v188: uderzenie dookoła
        if (typ.doskok) {                                                    // bestia: skacze prosto w zamrożone miejsce (celSkoku)
          const dl = e.celSkoku ? e.celSkoku.dl : Math.min(d + 35, typ.zasiegAtaku + 60);
          e.lot = { vx: Math.cos(e.kat) * dl / typ.skok, vy: Math.sin(e.kat) * dl / typ.skok / PION };
        }
        if (typ.pocisk && e.czar) rzucCzar(gra, e, doBoh);                 // wiedźma bagna: kula, wachlarz, seria, topielce albo mgła
        else if (typ.pocisk) rzucKule(gra, e, doBoh);                      // rzuca kulę tam, gdzie bohater stoi teraz
        else if (typ.doskok) { e.vx = e.lot.vx; e.vy = e.lot.vy; }
        else if (!typ.ciezki) { const v = typ.pancerz ? typ.pancerz.rzut : 400; e.vx = Math.cos(e.kat) * v; e.vy = Math.sin(e.kat) * v; }
        else if (typ.nazwa !== 'kolos') { gra.wstrzas = Math.max(gra.wstrzas, 10); gra.zdarzenia.push({ typ: 'tapniecie', kto: typ.nazwa }); }   // v513b: kolos trzęsie ziemią dopiero w chwili kontaktu pięści (niżej)
      }
    } else if (e.stan === 'skok') {
      if (e.at && e.at.leci && e.cel && e.skokOd) {                    // doskok: leci łukiem i ląduje tuż przed kręgiem
        const k = Math.min(1, e.t / (e.at.skok * e.at.trafW)), kx = e.cel.x - e.skokOd.x, ky = e.cel.y - e.skokOd.y, kd = Math.hypot(kx, ky) || 1;
        const cel = Math.max(0, kd - 45);
        e.x = e.skokOd.x + kx / kd * cel * k; e.y = e.skokOd.y + ky / kd * cel * k; e.vx = e.vy = 0;
      }
      if (e.dopad) { const idzie = e.t <= e.dopad.do && d > e.promien + b.promien + 6, v = idzie ? e.dopad.v : 0; e.vx = Math.cos(e.kat) * v; e.vy = Math.sin(e.kat) * v / PION; if (e.t > e.dopad.do) e.dopad = null; }   // v738
      if (e.at && e.at.ciosy) {                                          // v475: kombo i seria, kilka ciosów w jednym skoku, każdy w strefie przed nim
        e.ileCiosow = e.ileCiosow || 0;
        if (e.ileCiosow < e.at.ciosy.length && e.t >= e.at.skok * e.at.ciosy[e.ileCiosow]) {
          e.ileCiosow++; e.trafil = true; gra.wstrzas = Math.max(gra.wstrzas, 5);
          const cx = e.x + Math.cos(e.kat) * e.at.cel, cy = e.y + Math.sin(e.kat) * e.at.cel;
          if (Math.hypot(b.x - cx, b.y - cy) < e.at.strefa + b.promien) { if (b === wd) trafWedrowca(gra, e); else trafBohatera(gra, e); }
        }
      } else if (!e.trafil && ROZDZIAL.moce && typ.falaZiemi && e.at && e.at.nazwa === 'falaZiemi' && e.t >= e.at.skok * 0.5) {   // v675: fala biegnie po ziemi
        e.trafil = true; falaKolosa(gra, e); gra.wstrzas = Math.max(gra.wstrzas, 16); gra.zdarzenia.push({ typ: 'tapniecie', kto: typ.nazwa });
      } else if (!e.trafil && typ.ciezki && e.t >= (e.at || typ).skok * ((e.at && e.at.trafW) || 0.5)) {
        e.trafil = true;
        if (typ.nazwa === 'kolos') { const px = e.cel ? e.cel.x : e.x + Math.cos(e.kat) * 50, py = e.cel ? e.cel.y : e.y + Math.sin(e.kat) * 50;   // v513b (Sal): strzał ciosu: wstrząs i kurz w klatce kontaktu
          gra.wstrzas = Math.max(gra.wstrzas, 13); gra.zdarzenia.push({ typ: 'tapniecie', kto: typ.nazwa }, { typ: 'kurzUniku', x: px - 14, y: py, kat: Math.PI, ladowanie: true }, { typ: 'kurzUniku', x: px + 14, y: py, kat: 0, ladowanie: true }); }
        if (e.cel && Math.hypot(e.cel.x - OGNISKO.x, e.cel.y - OGNISKO.y) < oslonaOgnia(gra).r + (e.at || typ).strefa * 0.5) zjedzOgien(gra, OSLONA_OGNIA.ciezki);   // v219 (Ati): kolos i rycerz rozrzucają żar
        if (e.cel && Math.hypot(b.x - e.cel.x, b.y - e.cel.y) < (e.at || typ).strefa + b.promien) { if (b === wd) trafWedrowca(gra, e); else trafBohatera(gra, e); }
      } else if (!e.trafil && !typ.ciezki && !typ.pocisk && e.t >= 0.03 && (!typ.doskok || e.t < typ.skok * 0.85) && d < e.promien + b.promien + (typ.doskok ? 14 : 22)) {
        e.trafil = true; if (b === wd) trafWedrowca(gra, e); else trafBohatera(gra, e);          // ghul trafia, jeśli w czasie skoku dosięgnie bohatera (v250: albo wędrowca)
      }
      if (typ.doskok && e.lot) { e.vx = e.lot.vx; e.vy = e.lot.vy; }       // leci równo do celu, ściany chaty go zatrzymują
      if (e.t >= (e.at || typ).skok) { e.stan = 'odpoczynek'; e.t = 0; e.cel = null; e.lot = null; e.celSkoku = null; if (typ.doskok) { e.vx *= 0.15; e.vy *= 0.15; if (ROZDZIAL.moce) ladujeBestia(gra, e); } else if (ROZDZIAL.moce && typ.falaZiemi && e.at && e.at.nazwa === 'falaZiemi') wbitePiesci(gra, e); }
    } else if (e.stan === 'odpoczynek') {
      if (e.utkwila) { e.vx = e.vy = e.kx = e.ky = 0; e.drzy = Math.sin(gra.czas * 34) * 1.6 * (0.4 + e.t / e.odpoczynek); }   // v673: szarpie pazury z ziemi
      const utkwil = e.utkwila || e.chwiejeDo > gra.czas || typ.odpAnim && e.t < typ.odpAnim;   // v252: posąg wyrywa miecz z ziemi, nie idzie
      ax = utkwil ? 0 : dx / d * szyb * 0.35; ay = utkwil ? 0 : dy / d * szyb * 0.35;
      // v177 + audyt_v348 (01_Polana Paczka 2 #4): seria 2–3 następujących po sobie ciosów + przyspieszenie w furii (< 45% HP)
      const furia = !!(typ.furiaProg && e.zycie <= e.zycieMax * typ.furiaProg);
      if (typ.boss && typ.ataki && !e.at?.leci && e.t > (typ.natarcie ? pojedynkuje(e) ? typ.natarcie.przerwa : Math.min(furia ? 0.40 : 0.48, typ.natarcie.przerwa2) : furia ? 0.40 : 0.48)) {
        const zaPlecami = !e.obrocil && Math.abs(Math.atan2(Math.sin(doBoh - e.kat), Math.cos(doBoh - e.kat))) > 1.9 && d < 150;
        const seria = (e.seria || 0) > 0 && d < 190 + (typ.natarcie ? typ.natarcie.krok : 0);
        if (zaPlecami || seria) {
          const l = typ.ataki[e.faza].filter(a => !a.leci && !(e.faza === 2 && typ.natarcie && typ.natarcie.dorzuca && a.zamach > typ.natarcie.dorzuca)), a = zaPlecami && e.faza === 2 && typ.dookola ? typ.dookola
            : l[Math.floor(Math.random() * l.length)];
          const zamM = zaPlecami ? 0.72 : (furia ? 0.78 : 0.86);
          e.at = { ...a, zamach: a.zamach * zamM, odpoczynek: a.odpoczynek };
          if (zaPlecami) { e.obrocil = true; e.seria = 0; gra.zdarzenia.push({ typ: 'tapniecie' }); }
          else { e.seria = Math.max(0, (e.seria || 0) - 1); }
          e.stan = 'zamach'; e.t = 0; e.kat = doBoh; e.cel = { x: e.x + Math.cos(doBoh) * e.at.cel, y: e.y + Math.sin(doBoh) * e.at.cel };
          if (pojedynkuje(e)) gra.zdarzenia.push({ typ: 'postawa', x: e.x, y: e.y, niska: !!a.nisko, kat: doBoh });   // v728: w serii też widać, czy miecz idzie w górę, czy w dół
          e.odpoczynek = a.odpoczynek * e.mOdp * (furia ? 0.85 : 1.12);
        }
      }
      if (e.stan === 'odpoczynek' && e.t >= e.odpoczynek) { e.stan = 'idzie'; e.t = 0; e.at = null; e.obrocil = false; }
    } else if (e.stan === 'garda') {                                       // v475/v478: stoi w gardzie; kontra dopiero po sparowanym ciosie (zranWroga)
      ax = 0; ay = 0; e.kat = doBoh;
      if (e.t >= typ.garda.telegraf + typ.garda.okno) { e.stan = 'idzie'; e.t = 0; e.at = null; e.gardaKoniec = gra.czas; }   // v478: nikt nie uderzył, opuszcza gardę
    } else if (e.stan === 'szerm' || e.stan === 'rzutNozy' || e.stan === 'wezwanie' || e.stan === 'wypad' || e.stan === 'mlynek') {   // v270, v272: specjalWedrowca prowadzi resztę
      ax = 0; ay = 0;
    } else if (e.stan === 'przemiana') {
      e.drzy = (Math.random() - 0.5) * 3 * (1 - e.t / typ.przemiana.czas);
      if (e.wezwie && e.t >= typ.przemiana.czas * 0.86) { przywolajTopielce(gra, e.wezwie, true); e.wezwie = 0; }   // v832
      if (e.t >= typ.przemiana.czas) { e.stan = 'idzie'; e.t = 0; e.drzy = 0; }
    } else if (e.stan === 'cofa') { const c = krokCofania(e, dx, dy, d, szyb, doBoh); ax = c.ax; ay = c.ay;   // v594
    } else if (e.stan === 'zwarcie') { ax = 0; ay = 0; e.drzy = (Math.random() - 0.5) * 2; if (boh.stan !== 'zwarcie') { e.stan = 'idzie'; e.t = 0; e.drzy = 0; }
    } else if (e.stan === 'ogluszony') {
      e.drzy = Math.sin(gra.czas * 40) * 1.5; if (e.sidlaDo > gra.czas) e.vx = e.vy = e.kx = e.ky = 0;   // v604: trzymają szczęki, cios go nie odrzuca
      if (e.t >= (e.ogluszCzas || 1.2)) { e.stan = 'idzie'; e.t = 0; e.drzy = 0; e.ogluszCzas = 0; }
    }

    // wiedźma z kulami poza lądem bohatera (w głębokiej wodzie albo na płyciźnie odciętej głębią) brnie prosto do niego (27 XI: stała tam, gdzie miecz nie sięga)
    e.brnie = WODA && typ.pocisk && ['idzie', 'odpoczynek', 'zamach', 'skok', 'ogluszony'].includes(e.stan) && !dlaBohatera(e);   // v732: także w rzucie i w ogłuszeniu; dotąd po każdej kuli brzeg odpychał ją z powrotem na jej wyspę i ostatnia wiedźma fali nigdy nie dochodziła
    if (e.brnie && e.stan !== 'skok' && e.stan !== 'ogluszony') { ax = dx / d * szyb; ay = dy / d * szyb; }
    // rozpychanie się w tłumie
    const cx = (e.x / KOM) | 0, cy = (e.y / KOM) | 0, luzno = e.stan === 'idzie' && d > 62;   // v741: w pogoni idą luzem, przy bohaterze mogą się ścisnąć
    for (let ix = cx - 1; ix <= cx + 1; ix++) for (let iy = cy - 1; iy <= cy + 1; iy++) {
      const lista = siatka.get(ix * 4096 + iy); if (!lista) continue;
      for (const o of lista) {
        if (o === e || typ.duch || o.typ.duch) continue;                  // upiór przenika przez inne potwory
        const ox = e.x - o.x, oy = e.y - o.y, dd = ox * ox + oy * oy, min = (e.promien + o.promien) * (luzno ? 1.6 : 1.05);
        if (dd < min * min && dd > 0.01) { const dl = Math.sqrt(dd), p = (min - dl) / min * 220; ax += ox / dl * p; ay += oy / dl * p; }
      }
    }

    // v741 (Sal i Gork, nagranie v27: „zlepianie się potworów”): kto idzie za plecami innego, zbacza na wolniejszą stronę, więc tłum otacza bohatera, a nie stoi w jednej kupie. Prędkość zostaje ta sama.
    e.naKat = doBoh + Math.PI; e.naOdl = d;
    if (e.stan === 'idzie' && !typ.boss && !typ.duch && !typ.pocisk && !e.brnie && d > 30 && d < 260 && gra.wrogowie.length > 2) {
      let na = 0;
      for (const o of gra.wrogowie) { if (o === e || o.naKat == null || o.typ.duch || o.zycie <= 0 || o.naOdl > d + 12) continue;
        const q = rozn(e.naKat, o.naKat), m = Math.abs(q); if (m < 0.7) na += (q < 0 || (q === 0 && e.x < o.x) ? -1 : 1) * (1 - m / 0.7); }
      if (na) { const v0 = Math.hypot(ax, ay), w = szyb * Math.max(-1.1, Math.min(1.1, na)) * (d < 90 ? 0.55 : 0.85); ax += -Math.sin(e.naKat) * w; ay += Math.cos(e.naKat) * w; const v1 = Math.hypot(ax, ay); if (v1 > v0 && v1 > szyb) { const k = Math.max(v0, szyb) / v1; ax *= k; ay *= k; } }
    }

    if (e.parzy > 0) { e.parzy -= dt; if (e.stan === 'idzie') { ax *= 0.1; ay *= 0.1; } e.drzy = (Math.random() - 0.5) * 3; }   // v221: sparzony
    if (e.straznik && e.stan === 'idzie' && Math.hypot(boh.x - e.post.x, boh.y - e.post.y) > STRAZNIK.smycz) {   // v327: strażnik nie goni, wraca pod kopalnię
      const ux = e.post.x - e.x, uy = e.post.y - e.y, ud = Math.hypot(ux, uy); ax = ud > 14 ? ux / ud * szyb * 0.7 : 0; ay = ud > 14 ? uy / ud * szyb * 0.7 : 0;
    }
    const k = Math.min(1, dt * (e.stan === 'skok' ? 1 : 6));
    if (ax !== ax || ay !== ay) ax = ay = 0;   // v638: pusta liczba nigdy nie przesunie potwora poza mapę
    if (e.stan !== 'skok') { e.vx += (ax - e.vx) * k; e.vy += (ay - e.vy) * k; }
    else { e.vx *= Math.max(0, 1 - dt * 5); e.vy *= Math.max(0, 1 - dt * 5); }
    const px = e.x, py = e.y;
    e.x += (e.vx + (e.kx || 0)) * dt; e.y += (e.vy + (e.ky || 0)) * dt * PION;
    if (e.kx || e.ky) { const z = Math.exp(-dt * 7); e.kx *= z; e.ky *= z; if (Math.abs(e.kx) + Math.abs(e.ky) < 4) e.kx = e.ky = 0; }
    // nie wchodzi w bohatera (pełzacz w skoku przelatuje obok i odsłania grzbiet)
    const bx = e.x - b.x, by = e.y - b.y, bd = Math.hypot(bx, by), bm = e.promien + b.promien;
    if (bohaterZywy && bd < bm && bd > 0.01 && !(typ.pancerz && e.stan === 'skok')) { e.x = b.x + bx / bd * bm; e.y = b.y + by / bd * bm; }
    if (typ.duch) { e.x = Math.max(40, Math.min(SZER - 40, e.x)); e.y = Math.max(40, Math.min(WYS - 40, e.y)); }   // upiór przenika ściany i unosi się nad wodą
    else zderzenia(e, e.promien, WODA && (!typ.pocisk || e.brnie));   // na bagnie potwory przechodzą przez głęboką wodę (27 XI 22:40: bez tego stały po drugiej stronie rozlewiska); wiedźmy nie, bo uciekałyby tam, gdzie miecz nie sięga
    if (gra.sol) wypchnijZKregu(gra, e);   // v791
    if (typ.czary && wIzbieWiedzmy(e) && !wIzbieWiedzmy({ x: px, y: py })) { e.x = px; e.y = py; }
    if (CHATA_WIEDZMY && !typ.duch && strefaChatyWiedzmy(e) && !strefaChatyWiedzmy({ x: px, y: py })) { e.x = px; e.y = py; }   // plan naprawczy 1.4   // wiedźma walczy na zewnątrz, nie chowa się w izbie
    e.anim += dt * Math.hypot(e.vx, e.vy) / 70;
  }
  gra.wrogowie = zywi.filter(e => e.stan !== 'martwy');
}

// v262: rzuty bohatera. Cel: najbliższy żywy wróg w stożku ±60° przed bohaterem w zasięgu; bez celu prosto przed siebie.
function wypuscGrad(gra) {   // v730: wachlarz widmowych noży (dotąd leciał od razu po naciśnięciu)
  const b = gra.bohater, U = UMIEJETNOSCI.grad, R = U.lot, kat = b.rzut.kat; gra.lecace = gra.lecace || [];   /* v574: było HANDLARZ.rzuty.noze, poza Kurhanem puste: umiejętność wyrzucała błąd */
  for (let i = 0; i < U.ile; i++) { const a = kat + (i - (U.ile - 1) / 2) * U.rozrzut; gra.lecace.push({ id: 'noze', widmo: true, x: b.x + Math.cos(a) * 22, y: b.y + Math.sin(a) * 22, vx: Math.cos(a) * R.szybkosc, vy: Math.sin(a) * R.szybkosc, z: 48, t: 0, kat: a }); }
  gra.zdarzenia.push({ typ: 'rzut', id: 'noze' });
}
const RZUT = { bomba: { czas: 0.75, wypusc: 0.3, od: 0 }, noze: { czas: 0.55, wypusc: 0.18, od: 4 } };   // v266: zamach i wypuszczenie (s); v268: film rzutu, noże zaczynają od klatki 4 (miecz już w lewej ręce)
function celujRzut(gra, id) {                                          // na początku zamachu bohater obraca się do celu
  const b = gra.bohater, R = HANDLARZ.rzuty[id]; let kat = b.kat ?? 0, dmin = R.zasieg, cel = null;
  for (const e of gra.wrogowie) {
    if (nieDoTrafienia(e) || e.zycie <= 0) continue;
    const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy);
    if (d < dmin && Math.abs(roznicaKata(Math.atan2(dy, dx), kat)) < 1.05) { dmin = d; cel = e; }
  }
  if (cel) b.kat = Math.atan2(cel.y - b.y, cel.x - b.x);
}
function rzuc(gra, id) {
  const b = gra.bohater, R = HANDLARZ.rzuty[id]; if (!R) return;
  gra.rzuty[id]--;
  let kat = b.kat ?? 0, cel = null, dmin = R.zasieg;
  for (const e of gra.wrogowie) {
    if (nieDoTrafienia(e) || e.zycie <= 0) continue;
    const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy);
    if (d < dmin && Math.abs(roznicaKata(Math.atan2(dy, dx), kat)) < 1.05) { dmin = d; cel = e; }
  }
  if (cel) kat = Math.atan2(cel.y - b.y, cel.x - b.x);
  b.kat = kat; gra.lecace = gra.lecace || [];
  if (id === 'bomba') { const d = cel ? dmin : R.zasieg * 0.8; gra.lecace.push({ id, x: b.x, y: b.y, x0: b.x, y0: b.y, x1: b.x + Math.cos(kat) * d, y1: b.y + Math.sin(kat) * d, z: 40, t: 0 }); }
  else gra.lecace.push({ id, x: b.x + Math.cos(kat) * 22, y: b.y + Math.sin(kat) * 22, vx: Math.cos(kat) * R.szybkosc, vy: Math.sin(kat) * R.szybkosc, z: 48, t: 0, kat });
  gra.zdarzenia.push({ typ: 'rzut', id });
}
function aktualizujRzuty(gra, dt) {
  if (!gra.lecace || !gra.lecace.length) return;
  for (const r of gra.lecace) {
    const R = r.widmo ? UMIEJETNOSCI.grad.lot : HANDLARZ.rzuty[r.id]; r.t += dt;   // v574
    if (r.id === 'bomba') {
      const p = Math.min(1, r.t / R.lot); r.x = r.x0 + (r.x1 - r.x0) * p; r.y = r.y0 + (r.y1 - r.y0) * p; r.z = 8 + Math.sin(p * Math.PI) * 110 * (1 - 0.3 * p);
      if (r.t < R.lot + R.lont) continue;
      r.zgas = true; let ile = 0;
      for (const e of gra.wrogowie) {
        if (nieDoTrafienia(e)) continue;
        const dx = e.x - r.x, dy = e.y - r.y, d = Math.hypot(dx, dy) - e.promien;
        if (d > R.promien) continue;
        const trzymany = gra.czas < (e.receDo || 0) && !e.typ.boss; if (trzymany) gra.zdarzenia.push({ typ: 'laczenie', co: 'rece', x: e.x, y: e.y });   // v715: bomba w trzymanego przez ręce
        zranWroga(gra, e, R.obrazenia * (trzymany ? LACZENIA.rece.bomba : 1), Math.atan2(dy, dx), R.odrzut * (0.6 + 0.4 * (1 - Math.max(0, d) / R.promien)), true, false, true);
        if (e.zycie > 0 && !e.typ.boss) { e.stan = 'ogluszony'; e.t = 0; e.ogluszCzas = R.ogluszenie; e.widac = 1; }
        ile++;
      }
      for (const t of celeKamienia(gra)) if (Math.hypot(t.x - r.x, t.y - r.y) - t.promien < R.promien) zranTotem(gra, t, 1, 'wybuch');   // v631
      gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.08); gra.wstrzas = Math.max(gra.wstrzas, 14);
      gra.zdarzenia.push({ typ: 'wir_wybuch', x: r.x, y: r.y, zasieg: R.promien, ile, bomba: true });
    } else {
      r.x += r.vx * dt; r.y += r.vy * dt;
      if (r.t > R.zasieg / R.szybkosc) { r.zgas = true; continue; }
      const q = { x: r.x, y: r.y, przeskok: true }; zderzenia(q, 2, true);   // v681: nóż leci na wysokości piersi, więc mija kłody, pniaki i krzaki
      if (Math.hypot(q.x - r.x, q.y - r.y) > 0.5) { r.zgas = true; gra.zdarzenia.push({ typ: 'iskry_w', noz: true, kat: r.kat, x: r.x, y: r.y - r.z }); continue; }
      for (const e of gra.wrogowie) {
        if (nieDoTrafienia(e) || e.zycie <= 0 || Math.hypot(e.x - r.x, e.y - r.y) > e.promien + 12) continue;
        r.zgas = true; zranWroga(gra, e, r.widmo ? UMIEJETNOSCI.grad.obrazenia * mocBohatera(gra) : R.obrazenia, r.kat, R.odrzut, true, false, true);
        if (r.widmo) { wSidlach(gra, e); if (gra.bohater.trucizna > 0 && e.zycie > 0 && e.typ.nazwa !== 'posag') { const T = HANDLARZ.rzuty.trucizna; if (!e.zatruty) gra.zdarzenia.push({ typ: 'laczenie', co: 'trucizna', x: e.x, y: e.y }); e.zatruty = { t: T.trwa, tik: T.co }; } }   // v715: widmowe noże niosą truciznę z ostrza
        break;   // v321: widmowe noże słabsze
      }
    }
  }
  gra.lecace = gra.lecace.filter(r => !r.zgas);
}

// Kule klątwy wiedźmy: lecą prosto, opadają do wysokości piersi, trafiają bohatera jak cios (blok i parowanie działają,
// unik przepuszcza), giną na drzewach, chacie i po czasie.
function aktualizujPociski(gra, dt) {
  const b = gra.bohater;
  for (const p of gra.pociski) {
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += (45 - p.z) * Math.min(1, dt * 3);
    if (p.t > p.zycie) { p.zgas = true; continue; }
    const q = { x: p.x, y: p.y }; zderzenia(q, 2, true);   // true: nad głęboką wodą leci dalej (28 XI: gasła nad każdym rozlewiskiem)
    if (Math.hypot(q.x - p.x, q.y - p.y) > 0.5) { p.zgas = true; gra.zdarzenia.push({ typ: 'pocisk_zgasl', gus: p.gus, x: p.x, y: p.y - p.z, noz: p.noz }); continue; }
    if (p.odbita) {                                                       // v674: kula odbita doskonałym blokiem goni Guślarza
      const g = p.od; if (g.stan === 'martwy' || g.zycie <= 0) { p.zgas = true; gra.zdarzenia.push({ typ: 'pocisk_zgasl', gus: p.gus, x: p.x, y: p.y - p.z }); continue; }
      const k = Math.atan2(g.y - p.y, g.x - p.x); p.vx = Math.cos(k) * p.v; p.vy = Math.sin(k) * p.v;
      if (Math.hypot(g.x - p.x, g.y - p.y) < g.promien + p.promien + 6) { p.zgas = true; zranWroga(gra, g, p.obrazenia, k, 200, true); gra.zdarzenia.push({ typ: 'pocisk_zgasl', gus: p.gus, x: p.x, y: p.y - p.z }); }
      continue;
    }
    if (b.stan !== 'upadl' && Math.hypot(b.x - p.x, b.y - p.y) < b.promien + p.promien) {
      if (b.nietykalny > 0) continue;                                      // unik: kula przelatuje
      p.zgas = true;
      const k = Math.atan2(p.vy, p.vx);
      trafBohatera(gra, { x: b.x - Math.cos(k) * 30, y: b.y - Math.sin(k) * 30, typ: { ciezki: false }, obrazenia: p.obrazenia, vx: 0, vy: 0, stan: 'pocisk', kula: p });
      gra.zdarzenia.push({ typ: 'pocisk_zgasl', gus: p.gus, x: p.x, y: p.y - p.z, noz: p.noz });
    }
  }
  gra.pociski = gra.pociski.filter(p => !p.zgas);
  // v191 (Antigravity: „zielone kałuże trucizny pod stopami gracza z 0,8 s ostrzeżeniem”): kałuże wiedźmy. Najpierw zapowiedź,
  // potem przez kilka sekund trują każdego bohatera, który w nich stoi (unik nie chroni, trzeba wyjść).
  if (gra.kaluze) {
    for (const k of gra.kaluze) {
      k.t += dt;
      if (k.t >= k.zap && !k.zyje) { k.zyje = true; gra.zdarzenia.push({ typ: 'kaluzaWiedzmy', x: k.x, y: k.y }); }
      if (k.zyje && b.stan !== 'upadl' && b.zycie > 0 && Math.hypot(b.x - k.x, (b.y - k.y) / PERSP_K) < k.r + b.promien * 0.5) {
        const ile = (b.odporny > 0 ? 0 : k.rani * dt) * (poz(gra, 'pancerz') >= 2 ? 0.5 : 1) * (tal(gra, 'wiedzma') ? 0.7 : 1); b.zycie -= ile; b.smuga = Math.min(b.zycieMax - Math.max(0, b.zycie), b.smuga + ile); b.truje = 0.2;
      }
    }
    gra.kaluze = gra.kaluze.filter(k => k.t < k.zap + k.trwa);
  }
  if (b.zycie <= 0 && b.stan !== 'upadl') ginie(gra);   // v608: trucizna i chwyt topielca też zabijają. Dotąd bohater chodził z zerem życia i żaden cios go nie sięgał
}

function aktualizujKrew(gra, dt) {
  const k = gra.krew;
  for (let i = k.length - 1; i >= 0; i--) {
    const p = k[i]; p.x += p.vx * dt; p.y += p.vy * dt * 0.6; p.z += p.vz * dt; p.vz -= 520 * dt;
    if (p.z <= 0) { if (Math.random() < 0.35) gra.slady.push({ typ: 'kropla', x: p.x, y: p.y, r: p.r }); k[i] = k[k.length - 1]; k.pop(); }
  }
  if (k.length > 500) k.splice(0, k.length - 500);
  const s = gra.iskry;
  for (let i = s.length - 1; i >= 0; i--) { const p = s[i]; p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; if (p.t <= 0) { s[i] = s[s.length - 1]; s.pop(); } }
}

function iskry(gra, x, y, n) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = losuj(120, 320); gra.iskry.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, t: losuj(0.15, 0.35) }); }
}

// ---------- wstęp: odkrywanie polany i chaty ----------
// Przy nieobejrzanym miejscu E (na telefonie przycisk akcji) daje myśl bohatera. Noc zapada, gdy wszystko
// obejrzane i przeczytana pierwsza kartka (Patryk, 26 XI 12:06).
// v749 (nagranie Sala: noc ruszała od razu, choć ostatnie miejsce było daleko): na Kurhanie, gdzie nie ma totemu, noc czeka, aż bohater wróci w pobliże ognia, ale najwyżej minutę
const WROC = { blisko: 900, najwyzej: 60 };
const wracaDoObozu = (gra, dt) => { if (!OBOZY || MIEJSCA.some(m => m.id === 'totem') || Math.hypot(gra.bohater.x - OGNISKO.x, gra.bohater.y - OGNISKO.y) <= WROC.blisko) return gra.wracaT = 0; return (gra.wracaT = (gra.wracaT || 0) + dt) < WROC.najwyzej; };
// v749: „pod kamieniem” tylko wtedy, gdy boss padł przy kopcu
export const bezKamienia = (gra, t) => { const S = ROZDZIAL.switPoBossie, p = gra.bossPadl; if (!S || !S.bez || !p || !WEJSCIE_KOPCA || Math.hypot(p.x - WEJSCIE_KOPCA.x, p.y - WEJSCIE_KOPCA.y) <= S.odKamienia) return t; const co = S.bez.find(q => t.includes(q)); return co ? t.replace(co, '') : t; };
const totemGotowy = gra => gra.kartki >= 1 && WYMAGANE.every(m => m.id === 'totem' || gra.odkryte.includes(m.id));
const DOTYK = { czas: 0.95, trafia: 0.3 };
function odkrywanie(gra, w, dt) {
  const b = gra.bohater;
  if (gra.dotyk && (gra.dotyk.t += dt) >= DOTYK.trafia) { const { x, y } = gra.dotyk; gra.dotyk = null; gra.zdarzenia.push({ typ: 'totem_budzi', x, y }, { typ: 'ostrzezenie', boss: false }); gra.wstrzas = Math.max(gra.wstrzas, 10); }
  gra.odkryj = null;
  let naj = WSTEP.zasieg + b.promien;
  // totem z czaszką jest ostatni (Patryk, 27 XI 11:18): da się go obejrzeć dopiero po reszcie polany i pierwszej kartce, a jego dotknięcie budzi noc
  const totemOk = totemGotowy(gra);
  gra.przyjrzyj = null;
  for (const m of MIEJSCA) {
    if (m.wSrodku && !(CHATA_WIEDZMY ? wIzbieWiedzmy(b) : wIzbie(b))) continue;   // v652: posłania i paleniska nie ogląda się przez ścianę
    if (m.g && (!m.g.noc || m.g.noc === NOC_KURHANU) && gra.odkryte.includes(m.id) && !gra.przyjrzane.includes(m.id) && gra.faza !== 'walka') {   // v506 (R2 §3): warstwa G po pierwszym obejrzeniu
      const d = Math.hypot(m.x - b.x, m.y - b.y); if (d < naj) { naj = d; gra.odkryj = null; gra.przyjrzyj = m; } continue;
    }
    if (gra.odkryte.includes(m.id) || (m.id === 'totem' && !totemOk) || !miejsceCzeka(gra, m)) continue;
    const d = Math.max(0, Math.hypot(m.x - b.x, m.y - b.y) - (m.dalej && !wIzbie(b) ? m.dalej : 0));   // v685: dalej = o tyle dalej od miejsca działa E
    if (d < naj) { naj = d; gra.odkryj = m; gra.przyjrzyj = null; }
  }
  if (gra.przyjrzyj && w.akcja && b.stan === 'wolny' && !b.spi) {
    const m = gra.przyjrzyj, G = m.g; gra.przyjrzane.push(m.id); gra.przyjrzyj = null; w.akcja = false;
    dodajPoszlake(gra, G.flaga); gra.zdarzenia.push({ typ: 'odkryte', x: m.x, y: m.y }); przewagaZOdkrycia(gra, m.x, m.y);
    if (G.piolun) { gra.plecak.piolun = (gra.plecak.piolun || 0) + G.piolun; dodajNaPasek(gra, 'piolun'); }   // R2 §3.4: +2 piołun z beczki
    if (G.wybor && !wybrano(gra, G.wybor)) gra.decyzja = G.wybor; else powiedz(gra, G.tekst, Math.max(5, G.tekst.length * 0.065));
    serceBije(gra, G.serce);
    if (G.kartka) {   // v622: kartka znaleziona przy oglądaniu (strażnica); wcześniejsze, których nie podniósł, idą do plecaka jako nowe
      for (let i = gra.kartki; i < G.kartka - 1; i++) gra.nowe = (gra.nowe || []).concat(i);
      gra.kartki = Math.max(gra.kartki, G.kartka); gra.kartka = null; gra.poRozmowie.push({ t: gra.czas + Math.max(5, G.tekst.length * 0.065) - 0.4, kartka: G.kartka, x: m.x, y: m.y });   // najpierw myśl, potem kartka do ręki
    }
  }
  if (gra.odkryj && w.akcja && b.stan === 'wolny' && !b.spi) {
    const m = gra.odkryj; gra.odkryte.push(m.id); gra.odkryj = null; w.akcja = false;
    if (m.wybor) gra.decyzja = m.wybor; else powiedz(gra, m.myslWedr && gra.wedr ? m.myslWedr : m.mysl, 4.5); gra.zdarzenia.push({ typ: 'odkryte', x: m.x, y: m.y }); if (m.opcja) przewagaZOdkrycia(gra, m.x, m.y); serceBije(gra, m.serce);   // plan 4.7: przy wędrowcu inna kwestia
    if (m.nagroda && !(gra.zwiedzone || []).includes(m.id)) { gra.grosze += m.nagroda; gra.statystyki.monety = (gra.statystyki.monety || 0) + m.nagroda; gra.zdarzenia.push({ typ: 'grosze_z', ile: m.nagroda, x: m.x, y: m.y - 40 }); dodajDosw(gra, 6, m.x, m.y); }   // plan 5.2: nagroda za znalezione miejsce
    if (m.id === 'totem') {   // v701 (Sal 24 XII): najpierw przykłada dłoń, dopiero spod niej idzie fala (DOTYK.trafia)
      const T = TOTEMY[0]; b.kat = Math.atan2(T.y - b.y, T.x - b.x); b.schyla = DOTYK.czas; gra.dotyk = { t: 0, x: T.x, y: T.y }; gra.zdarzenia.push({ typ: 'dotyk', x: T.x, y: T.y, kat: b.kat });
    }
    if (NOC_KURHANU <= 1 && WYMAGANE.some(q => q.id === m.id) && WYMAGANE.every(q => gra.odkryte.includes(q.id))) punktKsiegi(gra, 'okolica obejrzana');   // v298 (3.1). E0.3ad: w Kurhanie tylko w 1. nocy; mapy bez obozów mają NOC_KURHANU 0 (było „!KURHAN ||”)
    gra.podpowiedzZa = WSTEP.kolejnaPodpowiedz;
  }
  // Podpowiedź dla kogoś, kto gra pierwszy raz (Patryk, 26 XI 12:27): po chwili bez odkrycia bohater mówi,
  // rzadko i zagadką, o najbliższym nieobejrzanym miejscu (Patryk, 12:28: bez prowadzenia za rękę). Pierwsza uczy tylko E.
  gra.podpowiedzZa -= dt;
  if (gra.krypta) return;   // E0.3ax: w krypcie bez podpowiedzi
  if (gra.podpowiedzZa <= 0 && gra.mysl.czas <= 0) {
    gra.podpowiedzZa = WSTEP.kolejnaPodpowiedz;
    const zostalo = WYMAGANE.filter(m => !gra.odkryte.includes(m.id) && (m.id !== 'totem' || totemOk));
    if (BEZ_KARTEK && !zostalo.length) return;                          // v222: Kurhan bez kartki
    // v555 (Sal: „komunikat powtarza się przy chodzeniu po cmentarzu”): najwyżej raz, a w Kurhanie tylko pierwszej nocy
    if (gra.odkryte.length === 0 && !zostalo.some(m => Math.hypot(m.x - b.x, m.y - b.y) < 500)) { if (!gra.bylPoczatek && NOC_KURHANU <= 1) { gra.bylPoczatek = true; powiedz(gra, PODPOWIEDZI.poczatek, 5); } }
    else if (zostalo.length) {
      const bylo = gra.bylaWskazowka ||= new Set(), nowe = zostalo.filter(m => !bylo.has(m.id)); if (!nowe.length) return;   // v747 (raport Groka, Sal 25 XII): każda zagadka pada raz, potem miejsce już tylko błyska
      const m = nowe.reduce((a, c) => Math.hypot(c.x - b.x, c.y - b.y) < Math.hypot(a.x - b.x, a.y - b.y) ? c : a);
      gra.wskazane = m.id; bylo.add(m.id); powiedz(gra, m.wsk || WSTEP.wskazowki[m.id], 4.5);
    } else if (gra.kartki < 1) powiedz(gra, PODPOWIEDZI.kartka, 4.5);
    else powiedz(gra, (MIEJSCA.find(m => m.id === 'totem') || {}).wsk || WSTEP.wskazowki.totem, 4.5);
  }
}
export const ileOdkryc = () => WYMAGANE.length + (BEZ_KARTEK ? 0 : 1);   // miejsca i pierwsza kartka (v222: zakątki to opcja)
// v222: zakątki Kurhanu (opcja) nie są potrzebne do nocy i nie liczą się do „obejrzane x z y”
const WYMAGANE = MIEJSCA.filter(m => !m.opcja);   // miejsca i pierwsza kartka
// v622 (R3 §4): kartka strażnika drogi leży przy ognisku po ostatniej fali nocy 1–3. Nr idzie po kolei, więc niepodniesiona czeka przy następnym obozie.
function kartkaPoNocy(gra, noc = NOC_KURHANU) {
  const ile = Math.min(noc, ROZDZIAL.kartkiPoNocy || 0); if (gra.kartka || gra.kartki >= ile) return;
  const g = KARTKI[gra.kartki].gdzie, p = { x: OGNISKO.x + g.dx, y: OGNISKO.y + g.dy }; zderzenia(p, 22); gra.kartka = { nr: gra.kartki, x: p.x, y: p.y };
}
export function odswiezWymagane() { WYMAGANE.length = 0; WYMAGANE.push(...MIEJSCA.filter(m => !m.opcja)); }   // v241: po zmianie nocy Kurhanu

// ---------- etapy nocy ----------
const POSAG_BUDZI = 2.5;
// v251 (Patryk: „posągi nie mogą się tak z dupy pokazywać”): w obozach nocy 2–4 stoją nieruchome posągi; klątwa budzi tylko niektóre
// v258 (Patryk 3 XII 18:34: „posągi rozstawić, żeby miały sens, np. po prawej i lewej stronie wejścia do miasta”): w nocy 2 (miasto)
// cztery posągi strzegą obu bram, po obu stronach drogi tuż za murem, przodem do siebie; w nocach 3–4 jak dotąd wokół obozu.
const POSAGI_OBOZU = ROZDZIAL.posagiObozu;   // E0.3x: w rozdzialy/kurhan.js (bramy / punkty / wokolOgniska na każdą noc)
function rozstawPosagi() {
  const N = POSAGI_OBOZU[NOC_KURHANU] || {};
  if (N.straz) return N.straz.map(([x, y, strona]) => { const p = { x, y }; zderzenia(p, 24); return { x: p.x, y: p.y, stan: 'spi', t: 0, strona }; });   // v699
  const bramy = ROMB && N.bramy ? N.bramy.map(([u, v]) => ROMB.pt(u, v)) : [];
  if (bramy.length) return bramy.map((q, i) => { const p = { x: q.x, y: q.y }; zderzenia(p, 30);
    const para = bramy[i ^ 1]; return { x: p.x, y: p.y, stan: 'spi', t: 0, strona: q.x < para.x ? 1 : -1 }; });
  // v322 (Sal i Ati: „posągi asymetrycznie, losowo”): w nocy 3 straż grobowca: dwa po bokach wrót na tej samej wysokości i dwa po bokach alejki, przodem do środka
  if (N.punkty) return N.punkty.map(([dx, y]) => { const p = { x: N.odX + dx, y }; zderzenia(p, 30); return { x: p.x, y: p.y, stan: 'spi', t: 0, strona: dx < 0 ? 1 : -1, cokol: N.cokoly || 0 }; });   // A3: cokol — posąg stoi na cokole (rysowanie.js)
  const ile = N.wokolOgniska || 0, l = [];
  for (let i = 0, proby = 0; l.length < ile && proby < 60; proby++) {
    const a = (i + 0.3 + proby * 0.07) / ile * Math.PI * 2 + 0.4, d = 370 + (proby % 3) * 30;   // Etap 1 (Patryk: „stoją przypadkowo”): stałe miejsca zamiast losowania
    const p = { x: OGNISKO.x + Math.cos(a) * d, y: OGNISKO.y + Math.sin(a) * d * 0.75 }; zderzenia(p, 30);
    if (l.some(o => Math.hypot(o.x - p.x, o.y - p.y) < 160) || Math.hypot(p.x - OGNISKO.x, p.y - OGNISKO.y) < 260) continue;
    // v272 (Ati z nagrania Sala, 12:08 i 28:05): nie na bruku drogi przy grobowcu i nie na kamieniu ze znakiem pod kopcem
    if (proby < 50 && (odDrogi(p.x, p.y) < DROGA_SZER / 2 + 55 || (KAMIEN_RYT && Math.hypot(p.x - KAMIEN_RYT.x, (p.y - KAMIEN_RYT.y) * 1.3) < 230))) continue;
    l.push({ x: p.x, y: p.y, stan: 'spi', t: 0, strona: p.x > OGNISKO.x ? -1 : 1 }); i++;
  }
  return l;
}
const RZYM = ['I', 'II', 'III', 'IV'];   // E0.3s: nazwy nocy w rozdzialy/kurhan.js (napisy.nazwyNocy)
function tytulNocy() { return NAPISY.nazwyNocy ? `Noc ${RZYM[NOC_KURHANU - 1]} — ${NAPISY.nazwyNocy[NOC_KURHANU - 1]}` : NAPISY.tytulNocy; }   // v324: tytuł nocy u góry
// v700: jak ciemno ma być teraz w nocy. Przed pierwszą falą zmrok, z każdą falą ciemniej, od NOC.pelnaOdFali (albo ostatniej) pełna noc.
export const mrokNocy = gra => { const n = Math.min(NOC.pelnaOdFali, ETAPY.length) || 1, e = gra.etap + (gra.faza === 'walka' ? 1 : 0); return NOC.zmrok + (NOC.mroczek - NOC.zmrok) * Math.min(1, e / n); };
function aktualizujEtapy(gra, dt) {
  ruszPoslania(gra, dt);
  const PK = ROZDZIAL.pomrukKopca;   // E0.3w: w rozdzialy/kurhan.js. v327 (Ati): ostatnia noc, z głębi kopca pomrukuje
  if (PK && NOC_KURHANU === PK.noc && !gra.bossPadl && gra.faza !== 'walka' && (gra.pomrukZa = (gra.pomrukZa ?? PK.pierwszyPo) - dt) <= 0) {
    gra.pomrukZa = PK.co + Math.random() * PK.rozrzut; gra.zdarzenia.push({ typ: 'pomruk' }); gra.wstrzas = Math.max(gra.wstrzas, PK.wstrzas); }
  if (ROZDZIAL.echa) krokEcha(gra, dt, ROZDZIAL.echa, { noc: NOC_KURHANU, powiedz: t => gra.poRozmowie.push({ t: gra.czas + 0.4, tekst: t }), serce: m => serceBije(gra, m) });   // v624
  if (gra.bohater.spi) zasnij(gra);   // v626
  if (gra.serceZa > 0 && gra.faza !== 'walka' && (gra.serceZa -= dt) <= 0) { gra.serceTrwa = SERCE_CZAS; gra.zdarzenia.push({ typ: 'bicie_serca' }); }   // v621
  if (gra.serceTrwa > 0) gra.serceTrwa -= dt;
  if (gra.pietnoBlysk > 0) gra.pietnoBlysk -= dt; if (gra.tytulNocy && (gra.tytulNocy.t -= dt) <= 0) gra.tytulNocy = null;
  if (POSAGI_OBOZU && gra.posagiNoc !== NOC_KURHANU) { gra.posagiNoc = NOC_KURHANU; gra.posagi = rozstawPosagi(); }   // E0.3x: posagiObozu w rozdzialy/kurhan.js. Etap 1 (Patryk): posągi stoją na swoich miejscach od razu, także za dnia w wędrówce, a nie dopiero w nocy
  if (gra.krypta && gra.faza !== 'upadek') return;   // E0.3ax: w krypcie bez dnia i nocy
  if (gra.faza === 'wstep') {
    if (gra.slonce > 0) gra.slonce = Math.max(0, gra.slonce - dt * 0.08);   // v869
    { const c = WSTEP.zmierzch + NOC.szarowka * WYMAGANE.filter(m => gra.odkryte.includes(m.id)).length / Math.max(1, WYMAGANE.length); if (gra.mroczek < c) gra.mroczek = Math.min(c, gra.mroczek + dt * (gra.mroczek < WSTEP.zmierzch ? 0.06 : 0.02)); }   // v700: szarzeje z każdym obejrzanym miejscem.   // v241: kolejna noc Kurhanu w tej samej grze: z dnia powoli zmierzcha
    if (WYMAGANE.every(m => gra.odkryte.includes(m.id)) && (BEZ_KARTEK || gra.kartki >= 1) && gra.mysl.czas < 1 && !gra.przyjrzyj && !gra.echo && !wracaDoObozu(gra, dt)) {   // v622: noc czeka, póki stoi przy miejscu, któremu może się jeszcze przyjrzeć bliżej. v231: Kurhan bez pierwszej kartki, noc po obejrzeniu obozu
      gra.faza = 'przerwa'; gra.wracaT = 0; gra.fazaCzas = NOC.przerwa + 6; powiedz(gra, naNoc(WSTEP[WSTEP_R.noc]), NOC.przerwa);
      if (ROZDZIAL.dzwiek.nocZapada) gra.zdarzenia.push({ typ: 'probka', ...ROZDZIAL.dzwiek.nocZapada });   // E0.3w: dzwiek.nocZapada w rozdzialy/kurhan.js. v246: krótka muzyka, kiedy zapada noc (Patryk, 3 XII: z 4 wersji #1, narasta i uderza)
      rozsiejZiola(gra);
    }
    return;
  }
  // zapada noc. v317 (Patryk: „przejście z dnia na noc jest słabe”): dłużej (10 s) i płynnie (wolno na początku i na końcu), a rysowanie.js
  // dokłada zachód: czerwone światło nisko z lewej, które gaśnie, gdy przychodzi ciemność (gra.zachod 0 → 1)
  const zapada = gra.faza === 'przerwa' && gra.etap === 0 && gra.mroczek < NOC.zmrok;
  if (zapada) {
    if (gra.zachod == null || gra.zachod >= 1) gra.zachod = 0;
    const m0 = gra.zachodOd ?? (gra.zachodOd = gra.mroczek);
    const t0 = gra.zachod; gra.zachod = Math.min(1, gra.zachod + dt / NOC.zachod); const t = gra.zachod, e = t * t * (3 - 2 * t);
    // v324 (Sal i Ati, wariant A „Żywy Zmierzch”, 5 s): miedź i oddalenie kamery, potem granat z mgłą, zwierzętami i wyciem,
    // rozbłysk ogniska z impulsem klątwy, na końcu tytuł nocy. Rysowanie i dźwięk z gra.zachod i zdarzeń niżej.
    const prog = (p) => t0 < p && t >= p;
    if (prog(0.28)) gra.zdarzenia.push({ typ: 'zmierzchZycie' }, { typ: 'probka', n: 'wilk-wycie', glos: 0.3, odstep: 20 });
    if (prog(0.58)) { gra.zdarzenia.push({ typ: 'dorzucone', x: OGNISKO.x, y: OGNISKO.y }, { typ: 'zmierzchOgien' }, { typ: 'probka', n: 'serce-klatwa', glos: 0.5, odstep: 4 }); gra.pietnoBlysk = 1.3; }
    if (prog(0.82)) gra.tytulNocy = { tekst: tytulNocy(), t: 2.6 };
    gra.mroczek = gra.zachod >= 1 ? NOC.zmrok : Math.min(NOC.zmrok - 0.0001, Math.max(gra.mroczek, m0 + (NOC.zmrok - m0) * e));
    if (gra.zachod >= 1) { gra.zachodOd = null; gra.zachod = 1; }
  } else if (gra.zachod != null && gra.zachod < 1) { gra.zachod = 1; gra.zachodOd = null; }
  if (!zapada && (gra.faza === 'przerwa' || gra.faza === 'walka')) { const c = mrokNocy(gra), r = c - gra.mroczek; if (Math.abs(r) > 0.0001) gra.mroczek += Math.sign(r) * Math.min(Math.abs(r), dt * (r > 0 ? NOC.tempo : 0.1)); }   // v700
  if (gra.faza === 'przerwa') {
    // v163 (Patryk, 30 XI 17:11: „jak jest chwila przerwy, to niech pasek życia się regeneruje”): w ciszy między falami, gdy wokół
    // nie ma żywych potworów, życie wraca samo (CISZA_LECZENIE na sekundę), poza chatą; w chacie leczy się szybciej, jak dotąd.
    const bh = gra.bohater;
    if (!bh.wChacie && bh.zycie > 0 && bh.zycie < bh.zycieMax && !gra.wrogowie.some(e => e.zycie > 0)) {
      bh.zycie = Math.min(bh.zycieMax, bh.zycie + CISZA_LECZENIE * dt); bh.smuga = Math.max(0, Math.min(bh.smuga || 0, bh.zycieMax - bh.zycie));
    }
    // myśli w ciszy po fali, co kilka sekund; na koniec róg i zapowiedź tego, co idzie (27 XI)
    gra.przerwaT = (gra.przerwaT || 0) + dt;
    if (gra.kwestie && gra.kwestie.length && gra.przerwaT >= (gra.kwestieZa ?? 1.2) && gra.fazaCzas > NOC.ostrzezenie + 1) {
      const k = gra.kwestie.shift();   // v252: myśl bohatera (tekst) albo kwestia rozmowy z wędrowcem ({ tekst, kto })
      if (typeof k === 'string') { powiedz(gra, k, 5); gra.kwestieZa = gra.przerwaT + 5.5; }
      else { const d = DLUGOSC_GLOSU[GLOSY_MYSLI[k.tekst]]; powiedz(gra, k.tekst, d ? d + 0.6 : 4.4, k.kto); gra.kwestieZa = gra.przerwaT + (d ? Math.max(2.8, d + 0.8) : 4.6); }   // v253: nagrana kwestia wybrzmiewa do końca, potem krótka pauza
    }
    if (!gra.ostrzezono && gra.fazaCzas <= NOC.ostrzezenie) {
      gra.ostrzezono = true; gra.kwestie = []; wypatrzStrone(gra);   // v716
      if (!(ROZDZIAL.kamien && ROZDZIAL.kamien.noc === NOC_KURHANU && ROZDZIAL.kamien.etap === gra.etap)) gra.zdarzenia.push({ typ: 'ostrzezenie', boss: gra.etap >= ETAPY.length - 1 });
    }
    if (gra.pominCisze) { gra.pominCisze = false; gra.kwestie = []; gra.fazaCzas = Math.min(gra.fazaCzas, NOC.ostrzezenie + 0.3); }   // gracz wzywa falę (przycisk albo N)
    gra.fazaCzas -= dt * (gra.bohater.wChacie || gra.bohater.siedzi || gra.bohater.spi ? CHATA_ODPOCZYNEK.tempoCiszy : 1);   // v270: przy ogniu i na posłaniu też   // w chacie cisza stoi
    if (gra.fazaCzas <= 0 && trzymaFale(gra, ROZDZIAL.kamien, NOC_KURHANU)) gra.fazaCzas = 0;   // v631: przed zdradą scena przy kamieniu
    else if (gra.fazaCzas <= 0) {
      gra.faza = 'walka'; gra.walkaCzas = 0; gra.kolejka = []; gra.ostrzezono = false; gra.handel = false;
      // audyt_v348 (01_Polana Paczka 3.2 #3): okrzyk startu fali (np. "Idą wszystkie naraz.") dopiero dokładnie w momencie startu fali (licznik = 0)
      if (ETAPY[gra.etap] && ETAPY[gra.etap].mysl && !gra.kamien) powiedz(gra, ETAPY[gra.etap].mysl, 4.5);
      gra.groszePrzedFala = gra.grosze; gra.zabiciFali = {};   // v599: liczenie potworów fali od nowa
      // v540 (E0.8b): na początku nocy (pierwsza fala) zapamiętaj zapasy i Skazę: po śmierci noc wraca do tego stanu
      if (gra.etap === 0) { gra.nocStart = zapasyTeraz(gra); if (ETAPY.length > 1) gra.bossPowtorki = 0; }
      if (gra.etap === 0 && !gra.nocLicz) gra.nocLicz = { upadki: gra.statystyki.upadki, parowania: gra.statystyki.parowania, wypite: gra.statystyki.wypite || 0, monety: gra.statystyki.monety || 0 };   // v714 (karta świtu): liczniki z początku nocy; powtórka nocy po upadku ich nie zeruje
      gra.bossStart = gra.etap === ETAPY.length - 1 && ETAPY[gra.etap].grupy.some(g => g.z.includes('boss')) ? { ...zapasyTeraz(gra), napoj: gra.napoj } : null;   // v641
      // Portale (27 XI, Patryk): potwory nie wychodzą już z totemów, tylko z ran w powietrzu, które otwiera klątwa bohatera.
      // Przeklęty przyciąga przeklęte. Druga wersja po teście Patryka (27 XI 10:35: „muszą znikać, jak już wyrzucą potwory”):
      // każdy portal otwiera się tuż przed swoją grupką (najwyżej 4 potwory w krótkim odstępie), tam gdzie bohater stoi w tej chwili,
      // i zrasta się zaraz po ostatnim. Kolejna grupka to nowy portal w innym miejscu.
      const kt = !BEZ_KARTEK && gra.etap > 0 && KARTKI[gra.etap];
      if (kt && !gra.kartka) { const p = { x: OGNISKO.x + kt.gdzie.dx, y: OGNISKO.y + kt.gdzie.dy }; zderzenia(p, 22); gra.kartka = { nr: gra.etap, x: p.x, y: p.y }; }
      const grupy = grupyFali(gra, gra.etap);   // v625; v622: grupa z flagą dochodzi tylko po wyborze gracza (Całunnik z grobowca)
      // v195d (Antigravity): grupa z `gdy` to drugi rzut fali: rusza, gdy z wcześniejszych zostanie najwyżej `gdy` potworów
      for (const g of grupy) for (let i = 0; i < g.ile; i++) {
        const zr = g.z[i % g.z.length] === 'boss' || g.z[i % g.z.length] === 'woda' ? g.z[i % g.z.length] : WODA && (g.typ === 'topielec' || g.typ === 'utopiec') ? 'woda' : null, off = (g.od || 0) + i * g.co;   // plan 6.2: topielce tylko z wody
        gra.kolejka.push(g.gdy != null ? { typ: g.typ, z: zr, t: 1e9, gdy: g.gdy, akt: g.akt, polowa: g.polowa, trzesie: g.trzesie, nauka: g.nauka, off, slab: g.slab, pom: g.pom } : { typ: g.typ, z: zr, nauka: g.nauka, slab: g.slab, pom: g.pom, t: PORTAL.otwarcie + off + (maDzwonek(gra) ? HANDLARZ.dzwonek.wczesniej : 0) });   // v603: z dzwonkiem fala rusza dwie sekundy później, żeby zdążył zadzwonić
      }
      if (gra.kamien) for (const q of gra.kolejka) if (q.z === 'boss') q.t = 0;   // v631: rzuca się od razu po scenie
      const W = gra.wypatrzone && gra.wypatrzone.etap === gra.etap ? gra.wypatrzone : null; gra.wypatrzone = null;   // v716
      gra.portale = []; if (!W || W.woda) zacznijPomysl(gra);
      przydzielPortale(gra, gra.kolejka.filter(q => q.t < 1e9));
      if (W && W.woda) { const q = gra.kolejka.find(o => o.z === 'woda' && o.gdy == null); if (q) q.punkt = { x: W.x, y: W.y }; }
      else if (W) { const p = gra.portale.slice().sort((p1, p2) => p1.od - p2.od)[0]; if (p) { p.x = W.x; p.y = W.y; p.wybrany = true; p.dzwonil = true; } }
    }
  } else if (gra.faza === 'walka') {
    if (!(gra.scenaBossa && gra.wrogowie.some(przemieniaSie))) gra.walkaCzas += dt;   // v832: przy filmie następni czekają
    kwestieWFali(gra);   // v505
    if (gra.trzesie) { const T = gra.trzesie, m = (gra.walkaCzas - T.od) / T.ile; if (m >= 1 || m < 0) gra.trzesie = null; else if (m * T.ile >= T.krok * 0.85) { T.krok++; gra.wstrzas = Math.max(gra.wstrzas, 3 + 7 * m); gra.zdarzenia.push({ typ: 'trzesienie', moc: 0.35 + 0.65 * m }); } }   // v676: kroki Kolosa, coraz bliżej
    cieniePodWoda(gra); dzwonekFali(gra, dt);   // v605, v603
    for (const t of (ETAPY[gra.etap] && ETAPY[gra.etap].dzwony) || []) if (gra.walkaCzas >= t && gra.walkaCzas - dt < t) { gra.wstrzas = Math.max(gra.wstrzas, 7); gra.zdarzenia.push({ typ: 'probka', n: 'dzwon-1', glos: 0.9 }, { typ: 'krukDzwon' }); }   // v627: fala „Dzwony”, uderzenie i zaraz po nim gromada
    for (const p of gra.portale || []) {
      if (!p.otwarty && !p.zamkniety && gra.walkaCzas >= p.od) otworzPortal(gra, p);
      if (p.otwarty) { p.t += dt; if (p.zamyka) { p.zamyka += dt; if (p.zamyka > PORTAL.zamykanie) { p.otwarty = false; p.zamkniety = true; } } }
    }
    // v204 bezpiecznik (Antigravity): gdy z fali zostało 1–2 zwykłych potworów, nic już nie czeka w kolejce, a któryś przez 20 s
    // jest daleko od bohatera (utknął za ścianą, w wodzie, uciekł w las), wychodzi z nowego portalu obok bohatera.
    { const b = gra.bohater, zywi = gra.wrogowie.filter(e => e.stan !== 'martwy' && !e.typ.boss);
      const boss = gra.wrogowie.some(e => e.typ.boss && e.stan !== 'martwy');
      const ostatni = !gra.kolejka.length && !boss && zywi.length <= 2;
      for (const e of zywi) {
        const d = Math.hypot(e.x - b.x, e.y - b.y);
        e.dalekoT = ostatni && d > 700 ? (e.dalekoT || 0) + dt : 0;
        // drugi przypadek (bot na bagnie): wiedźma stała 5 min w jednym miejscu 640 od bohatera, „idzie”, ale nie rusza się z miejsca
        if (!e.kotwica || Math.hypot(e.x - e.kotwica.x, e.y - e.kotwica.y) > 60) { e.kotwica = { x: e.x, y: e.y }; e.stoiT = 0; }
        else e.stoiT += dt;
        if (e.dalekoT > 20 || (ostatni && d > 300 && e.stoiT > 20)) { const p = {}; otworzPortal(gra, p); e.x = p.x; e.y = p.y; e.cel = null; e.dalekoT = 0; e.kotwica = null; }
      }
    }
    // v195 (Antigravity i Patryk, polana 4: rycerz + kolos + wilki + mag naraz, minuta uciekania bez tchu): przy żywym bossie
    // najwyżej 2 zwykłe potwory naraz; reszta fali czeka, aż któryś padnie. W 2. fazie rycerza kolos już nie przychodzi.
    if (gra.kolejka.some(q => q.gdy != null)) {                          // v195d: drugi rzut fali, gdy z pierwszego zostało niewielu
      const zostalo = gra.wrogowie.filter(o => !o.typ.boss && o.stan !== 'martwy' && !o.odWiedzmy).length + gra.kolejka.filter(q => q.gdy == null && q.z !== 'boss').length;
      const akt = Math.min(...gra.kolejka.filter(q => q.gdy != null).map(q => q.akt || 1));   // v669: fala w kilku aktach; następny akt czeka, aż ruszy poprzedni
      const rzut = gra.kolejka.filter(q => q.gdy != null && (q.akt || 1) === akt && (q.polowa ? polowaZycia(gra, q.polowa) : zostalo <= q.gdy));
      for (const q of rzut) if (q.trzesie) gra.trzesie = { od: gra.walkaCzas, ile: q.trzesie, krok: 0 };   // v676
      if (rzut.length) { for (const q of rzut) { q.t = gra.walkaCzas + PORTAL.otwarcie + q.off + (maDzwonek(gra) ? HANDLARZ.dzwonek.wczesniej : 0); delete q.gdy; } przydzielPortale(gra, rzut); for (const p of gra.portale) if (!p.otwarty && !p.zamkniety && p.od < gra.walkaCzas) p.od = gra.walkaCzas; }
    }
    const bossZ = gra.wrogowie.find(o => o.typ.boss && o.stan !== 'martwy');
    // v195b (Patryk: „portal długo stoi zamiast się zamknąć”): potwór, który musi poczekać, odpina się od swojego portalu
    // (portal zrasta się, gdy nikt w nim nie czeka), a gdy przy bossie zrobi się miejsce, otwiera mu się nowy portal.
    const odepnij = (q) => {
      const pt = typeof q.z === 'number' ? gra.portale[q.z] : null;
      if (pt && --pt.zostalo <= 0) { pt.zamyka = pt.zamyka || 0.001; if (!pt.otwarty) pt.zamkniety = true; }
      q.z = 'czeka';
    };
    if (bossZ) {
      if (!bossZ.typ.czary) gra.kolejka   /* v217 (Ati): kolos nie przychodzi do rycerza także w 1. fazie */ = gra.kolejka.filter(q => { if (q.typ !== 'kolos') return true; odepnij(q); return false; });
      const pomocnicy = gra.wrogowie.filter(o => !o.typ.boss && o.stan !== 'martwy' && !o.odWiedzmy).length;
      let wolne = POMOCNICY_BOSSA - pomocnicy - gra.kolejka.filter(q => typeof q.z === 'number' && q.t <= gra.walkaCzas + PORTAL.otwarcie).length;
      for (const q of gra.kolejka) {
        if (q.z === 'boss' || q.z === 'woda' || q.t > gra.walkaCzas) continue;
        if (q.gdy != null) continue;
        if (q.z === 'czeka' && wolne > 0) {              // miejsce się zwolniło: nowy portal, potwór wyjdzie po jego otwarciu
          const p = { od: gra.walkaCzas, pierwszy: 0, ostatni: 0, ile: 1, zostalo: 1, t: 0, zamyka: 0, otwarty: false, x: 0, y: 0 };
          gra.portale.push(p); q.z = gra.portale.length - 1; q.t = gra.walkaCzas + PORTAL.otwarcie; wolne--;
        } else if (q.z === 'czeka') q.t = gra.walkaCzas + 0.4;
      }
      gra.kolejka.sort((a, b) => a.t - b.t);
    } else for (const q of gra.kolejka) if (q.z === 'czeka') { const p = { od: gra.walkaCzas, pierwszy: 0, ostatni: 0, ile: 1, zostalo: 1, t: 0, zamyka: 0, otwarty: false, x: 0, y: 0 }; gra.portale.push(p); q.z = gra.portale.length - 1; q.t = gra.walkaCzas + PORTAL.otwarcie; }
    while (gra.kolejka.length && gra.kolejka[0].t <= gra.walkaCzas) {
      const q = gra.kolejka.shift();
      if (q.z === 'czeka') { gra.kolejka.push(q); gra.kolejka.sort((a, b) => a.t - b.t); break; }
      if (bossZ && q.z !== 'boss' && gra.wrogowie.filter(o => !o.typ.boss && o.stan !== 'martwy' && !o.odWiedzmy).length >= POMOCNICY_BOSSA) { if (q.z !== 'woda') odepnij(q); q.t = gra.walkaCzas + 0.4; gra.kolejka.push(q); gra.kolejka.sort((a, b) => a.t - b.t); break; }
      if (q.z === 'boss' && WEJSCIE_BOSSA) {   // boss staje od razu w swoim miejscu (Bagno: wiedźma na wyspie przed chatą). E0.3ab: miejsce, myśl i głos w rozdzialy/bagno.js
        const p = { x: WEJSCIE_BOSSA.x, y: WEJSCIE_BOSSA.y }; zderzenia(p, 18, false, PROG_BOHATERA);
        gra.wrogowie.push(nowyWrog(q.typ, p, ETAPY[gra.etap].zlosc));
        powiedz(gra, WEJSCIE_BOSSA.mysl, 4);
        gra.zdarzenia.push({ typ: 'boss' }, { typ: 'glos', ...WEJSCIE_BOSSA.glos });
        continue;
      }
      if (q.z === 'boss' && q.typ === 'wedrowiec') {                                  // v240: zdrada: wędrowiec staje tam, gdzie był, już jako wróg
        const w = gra.wedr || { x: OGNISKO.x + 60, y: OGNISKO.y + 80 }, p = { x: w.x, y: w.y }; zderzenia(p, 30);
        const e = nowyWrog(q.typ, p, ETAPY[gra.etap].zlosc); e.stan = 'odpoczynek'; e.t = 0; e.widac = 1; gra.wrogowie.push(e); gra.wedr = null;
        if (gra.kamien) startWalki(gra, e, ROZDZIAL.kamien, POM_KAMIENIA); else powiedz(gra, e.typ.wejscie, 5, 'wedrowiec'); gra.zdarzenia.push({ typ: 'boss' });
        continue;
      }
      if (q.z === 'boss') {                                                            // rycerz wychodzi z drogi na południe od ogniska
        const p = { x: OGNISKO.x + 30, y: OGNISKO.y + 360 }; zderzenia(p, 30);
        const staje = (ETAPY[gra.etap].wFali || []).find(k => k.staje) || null;   // v826
        if (staje) zDaleka(gra.bohater, p);
        gra.wrogowie.push(nowyWrog(q.typ, p, ETAPY[gra.etap].zlosc)); gra.wrogowie[gra.wrogowie.length - 1].staje = staje;
        if (!staje) powiedz(gra, WITA_RYCERZA, 4);   // v827: przy scenie wejścia myśl przychodzi po słowach Rycerza
        gra.zdarzenia.push({ typ: 'boss' });
        continue;
      }
      if (q.z === 'woda') { przywolajTopielce(gra, 1, false, q.typ, q.punkt, q.slab); continue; }                  // topielec: z głębokiej wody najbliżej bohatera
      const pt = gra.portale[q.z];
      // v251: posąg nie wychodzi z portalu, tylko budzi się jeden z rozstawionych w obozie (2,5 s fioletowego pękania, potem wstaje)
      if (q.typ === 'posag' && POSAGI_OBOZU && q.pom !== 'czolo') {   // E0.3x: rozdział z uśpionymi posągami (posagiObozu)
        const spia = (gra.posagi || []).filter(st => st.stan === 'spi'), b = gra.bohater;
        if (spia.length) {
          spia.sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y));
          const st = spia[Math.min(spia.length - 1, (Math.random() * 2) | 0)]; st.stan = 'budzi'; st.t = 0; st.zlosc = ETAPY[gra.etap].zlosc;
          gra.zdarzenia.push({ typ: 'probka', n: 'posag-budzi', glos: 0.8 }, { typ: 'posag_budzi', x: st.x, y: st.y });
          if (--pt.zostalo <= 0) { pt.zamyka = 0.001; if (!pt.ukryty) gra.zdarzenia.push({ typ: 'portal_zamkniety', x: pt.x, y: pt.y }); }
          continue;
        }
      }
      const ka = Math.random() * Math.PI * 2, kd = Math.random() * (pt.ukryty ? 70 : 18);
      const pw = { x: pt.x + Math.cos(ka) * kd, y: pt.y + Math.sin(ka) * kd * 0.7 }, klab = !pt.ukryty && PORTAL.klab;
      if (klab) { const n = pt.klaby = (pt.klaby || 0) + 1, kat = Math.PI * (0.5 + [0, 0.3, -0.3, 0.12, -0.14][n % 5]) + (Math.random() - 0.5) * 0.25, r = klab.od + (klab.do - klab.od) * ((n * 0.62) % 1); pw.x = pt.x + Math.cos(kat) * r; pw.y = pt.y + Math.sin(kat) * r * 0.72; }   // v810: kłęby padają wachlarzem przed raną, nie jeden na drugi
      if (pt.ukryty && q.typ === 'szermierz') {          // v251: szermierz wybiega z ciemności, spoza światła
        const b = gra.bohater, ux = pw.x - b.x, uy = pw.y - b.y, ud = Math.hypot(ux, uy) || 1; pw.x += ux / ud * 240; pw.y += uy / ud * 240;
      }
      zderzenia(pw, 14);
      gra.wrogowie.push(dajRole(gra, nowyWrog(q.typ, pw, ETAPY[gra.etap].zlosc), q.pom));
      if (klab) { gra.wrogowie[gra.wrogowie.length - 1].klab = { x: pt.x, y: pt.y, czas: WROGOWIE[q.typ].promien > 24 ? klab.ciezki : klab.czas }; gra.zdarzenia.push({ typ: 'klab', x: pw.x, y: pw.y, duzy: WROGOWIE[q.typ].promien > 24 }); }
      if (q.nauka) gra.wrogowie[gra.wrogowie.length - 1].nauka = q.nauka;   // v669: tyle pierwszych ataków zapowiada dłużej
      if (gra.wedr && !WROGOWIE[q.typ].pocisk && !WROGOWIE[q.typ].boss && !WROGOWIE[q.typ].duch && Math.random() < WEDROWIEC.naNiego) gra.wrogowie[gra.wrogowie.length - 1].naWedr = true;   // v250; v251: upiory polują na bohatera
      if (pt.ukryty) gra.zdarzenia.push({ typ: q.typ === 'upior' ? 'mgla' : q.typ === 'umarlak' ? 'wynurza' : 'cien', x: pw.x, y: pw.y });
      if (q.typ === 'posag') gra.zdarzenia.push({ typ: 'probka', n: 'posag-budzi', glos: 0.7 });
      if (q.typ === 'umarlak') gra.zdarzenia.push({ typ: 'probka', n: Math.random() < 0.5 ? 'umarlak-jek' : 'umarlak', glos: 0.55, odstep: 2.5, szansa: 0.6 });   // v254: jęk od Atiego na zmianę z charczeniem   // v249: charczenie, nie przy każdym z grupki
      if (q.typ === 'upior') gra.zdarzenia.push({ typ: 'probka', n: Math.random() < 0.5 ? 'upior-syk' : 'upior-krzyk', glos: 0.6, odstep: 3 });   // v254: syk z echem na zmianę z krzykiem   // v245: kamień trzeszczy, posąg się budzi (dźwięk od Patryka, 3 XII)
      if (--pt.zostalo <= 0) { pt.zamyka = 0.001; if (!pt.ukryty) gra.zdarzenia.push({ typ: 'portal_zamkniety', x: pt.x, y: pt.y }); }
    }
    for (const st of gra.posagi || []) if (st.stan === 'budzi') {          // v251: przebudzony posąg schodzi z cokołu
      st.t += dt;
      if (st.t >= POSAG_BUDZI) { st.stan = 'pusty'; const e = nowyWrog('posag', { x: st.x, y: st.y }, st.zlosc); e.strona = st.strona; e.zPosagu = true; gra.wrogowie.push(e); gra.wstrzas = Math.max(gra.wstrzas, 6); }
    }
    if (!gra.kolejka.length && !gra.wrogowie.length && !(gra.kleczy && gra.kleczy.scena > 0) && !(gra.posagi || []).some(st => st.stan === 'budzi')) {
      { const Z = gra.zaplacone[gra.etap] || (gra.zaplacone[gra.etap] = {}), n = Math.round(((GROSZE.zaFale || [])[gra.etap] || 0) * (Z.fala ? powtorkaPlaci() : 1)), b = gra.bohater; Z.fala = true;   // nagroda za odpartą falę (Patryk, 27 XI 17:28: przed trzecią falą za mało na zakupy)
        if (n) { gra.grosze += n; gra.statystyki.monety = (gra.statystyki.monety || 0) + n; gra.zdarzenia.push({ typ: 'grosze_z', ile: n, x: b.x, y: b.y - 40 }); }
        dodajDosw(gra, DOSWIADCZENIE.zaFale, b.x, b.y); }   // v273: odparta fala
      gra.zdarzenia.push({ typ: 'fala_odparta', etap: gra.etap, ostatnia: gra.etap + 1 >= ETAPY.length });   // E0.4b: tylko powiadomienie (kontrakt zdarzeń), nikt go jeszcze nie czyta
      gra.etap++; gra.napoj = null;                                     // wywary handlarza działają jedną falę
      if (gra.etap >= ETAPY.length) {
        kartkaPoNocy(gra);
        if (gra.nastawienie) ustawNastawienie(gra, null); gra.nastawWolne = false;   // v721: do świtu
        gra.pochodnie = []; gra.faza = 'swit'; gra.switT = 0; gra.slonce = 0; gra.mrokPrzedSwitem = gra.mroczek; rozliczZastaw(gra, true);
        gra.fazaCzas = gra.bossPadl ? NOC.switBoss : NOC.swit;
        { const L = gra.nocLicz || { upadki: 0, parowania: 0 }, st = gra.statystyki, b = gra.bohater; gra.nocLicz = null;   // v714: karta świtu (pomysł 6, Sal 25 XII)
          gra.kartaSwitu = { upadki: st.upadki - L.upadki, parowania: st.parowania - L.parowania, zycie: Math.max(1, Math.round(100 * b.zycie / b.zycieMax)) };
          gra.zdarzenia.push({ typ: 'liczby_nocy', monety: gra.grosze, zarobione: (st.monety || 0) - (L.monety || 0), wypite: (st.wypite || 0) - (L.wypite || 0), zostalo: b.mikstury, upadki: st.upadki - L.upadki }); }   // v893 (Sal: liczby do balansu po każdym świcie, pod F3)
        if (!gra.bossPadl) powiedz(gra, 'Świt. Mgła się cofa. Przetrwałeś.', NOC.swit);   // po rycerzu najpierw wybrzmiewa „Upadł…”
        if (ROZDZIAL.switMysli && !(gra.bossPadl && ROZDZIAL.switPoBossie?.rano)) { let t = gra.czas + 1; for (const m of [...(gra.bossPadl ? ['Świt. Mgła się cofa. Przetrwałeś.'] : []), ...ROZDZIAL.switMysli]) { gra.poRozmowie.push({ t, tekst: m }); t += 0.5; } }   // v511 (R1 §6): kolejka czeka na koniec poprzednich nagrań
      }
      else {
        rozsiejZiola(gra); rozsiejPiolun(gra); gra.pochodnie = [];   // v791: pochodnie dopalają się z falą
        gra.faza = 'przerwa'; gra.fazaCzas = ETAPY[gra.etap].przerwa || NOC.przerwa; gra.przerwaT = 0; gra.kwestieZa = 1.2; gra.kwestie = (ETAPY[gra.etap].przed || []).slice();
        { const pf = ETAPY[gra.etap - 1].poFali; if (pf) { gra.kwestie.unshift(...pf.map(k => ({ tekst: k.tekst, kto: k.kto || null }))); gra.kwestieZa = 0.6; } }   // v505: wiedźma woła po fali 3
        if (!gra.kwestie.length && ETAPY[gra.etap] && ETAPY[gra.etap].mysl && gra.etap === 0) powiedz(gra, ETAPY[gra.etap].mysl, NOC.przerwa);
        // audyt_v348 (01_Polana Paczka 3): na Polanie po falach 1–3 rozwój idzie przez Handlarza (brak Darów Nocy między falami — dopiero po Bossie!)
        if (darPoFali(gra.etap, ETAPY.length)) {   // E0.6a: jedna reguła Darów Nocy we wszystkich rozdziałach (dane.js, DARY_NOCY; do poprawy #34)
          gra.wybor = losujDaryNocy(gra, true);
          gra.zdarzenia.push({ typ: 'wybor' });
        }
      }
    }
  } else if (gra.faza === 'upadek') {
    gra.fazaCzas -= dt;
    if (gra.fazaCzas <= 0 && gra.krypta) { postawBohatera(gra); upadekWKrypcie(gra); }   // E0.3ax: było „czy to Krypta”
    else if (gra.fazaCzas <= 0 && gra.upadekDzien) {                       // v327: padł w dzień przed strażnikiem: wstaje przy ogniu, dzień trwa dalej
      postawBohatera(gra); gra.wrogowie = []; gra.faza = gra.upadekDzien; gra.upadekDzien = null;
      powiedz(gra, 'Strażnik kopalni odrzucił mnie jak szczeniaka. Wrócę tam z lepszym planem.', 4.5);
    } else if (gra.fazaCzas <= 0) {
      postawBohatera(gra);
      gra.wrogowie = []; gra.kolejka = []; gra.pociski = []; gra.kaluze = []; gra.lecace = [];
      // v540 (E0.8b, decyzja Sala 12 XII i 20 XII): śmierć w nocy = powtórka nocy od pierwszej fali ze stanem z jej początku
      // (mikstury, odtrutki, noże i bomby co najmniej jak wtedy, Skaza jak wtedy) i długa Skaza +5–8%. Monety zostają (było: połowa z fali przepadała).
      // Sprzęt, poziom i ulepszenia zdobyte w tej nocy zostają (plan B3). Wypalenie (100%): Skaza wraca do 70%.
      powtorzNoc(gra, !!gra.pochlonieta);
    }
  } else if (gra.faza === 'wedrowka') {
    // Droga na bagno (Patryk, 27 XI: „będzie się szło drogą i później, jak w typowych grach, zmienia się mapa”):
    // rano bohater idzie drogą na północ (za chatą, przez las); na górnym skraju mapy zmienia się mapa (17:19).
    const b = gra.bohater; gra.wedrowkaT = (gra.wedrowkaT || 0) + dt;
    // E0.3af: Kurhan (obozy i kopiec) z pliku rozdziału (dzienObozy, kopiecRano w kurhan.js), zamiast „czy to Kurhan”
    const DO = ROZDZIAL.dzienObozy, KR = ROZDZIAL.kopiecRano;
    if (gra.kopiec) {   // v276: otwarty kopiec, E przy wejściu (aktualizujCele)
      gra.kopiec.t += dt;
      if (gra.wedrowkaT > KR.co && gra.mysl.czas <= 0 && Math.hypot(b.x - WEJSCIE_KOPCA.x, b.y - WEJSCIE_KOPCA.y) > KR.zDala) { gra.wedrowkaT = 0; powiedz(gra, KR.podpowiedz, 4); }
    } else if (gra.kamien && ROZDZIAL.kopiecRano) {   // v631: płyta jeszcze stoi
    } else if (DO) {   // v231: dojście do następnego obozu: o zmierzchu nowa noc (przejście jak na bagno)
      const c = gra.celObozu;
      if (c && Math.hypot(b.x - c.x, b.y - c.y) < DO.doszedl) { gra.faza = 'odchodzi'; gra.zdarzenia.push({ typ: 'kurhan-dalej' }); }
      else if (gra.wedrowkaT > (gra.podpowiedzDnia ? 150 : DO.co) && (gra.podpowiedzDnia || 0) < 2 && gra.mysl.czas <= 0 && !(c && Math.hypot(b.x - c.x, b.y - c.y) < DO.zDala)) {   // v272 (Ati z nagrania 06:03): wskazówka tylko z daleka, nie przed samą bramą
        gra.wedrowkaT = 0; gra.podpowiedzDnia = (gra.podpowiedzDnia || 0) + 1; powiedz(gra, DO.podpowiedz[NOC_KURHANU], 4); }   // v898 (film 63:06 do 63:57): ta sama kwestia padała co 25 s
    } else {   // E0.3ae: wyjście rano i podpowiedź w drodze z pliku rozdziału (wyjscieRano w polana.js i bagno.js), zamiast „czy to Bagno”
      const WR = ROZDZIAL.wyjscieRano;
      const wyszedl = WR.strona === 'poludnie' ? b.y > WYS - 170 && odDrogi(b.x, b.y) < DROGA_SZER * 1.3 : b.y < 150 && odDrogiPolnoc(b.x, b.y) < DROGA_SZER * 1.3;
      if (wyszedl) { gra.faza = 'odchodzi'; gra.zdarzenia.push({ typ: WR.zdarzenie }); }
      else if (gra.poRozmowie.length) gra.wedrowkaT = 0;   // v827: podpowiedź drogi dopiero po porannych myślach
      else if (gra.wedrowkaT > (WR.potem && gra.podpowiedzGrobli ? WR.potem : WR.co) && gra.mysl.czas <= 0 && !(WR.zDala && b.y >= WYS - WR.zDala)) { gra.wedrowkaT = 0; if (WR.potem) gra.podpowiedzGrobli = true; powiedz(gra, WR.podpowiedz, 4); }   // v281 (Bagno): raz, potem rzadko i tylko z daleka
    }
  } else if (gra.faza === 'swit') {
    // Świt po rycerzu (Patryk, 26 XI 0:56): słońce nad pokonanym, klątwa schodzi z polany, ale to dopiero pierwszy etap.
    gra.fazaCzas -= dt; gra.switT += dt;
    const dlugi = !!gra.bossPadl, cal = dlugi ? NOC.switBoss : NOC.swit;
    const q = dlugi ? Math.min(1, Math.max(0, (gra.switT - 2) / 9)) : Math.min(1, gra.switT / NOC.swit); gra.slonce = q * q * (3 - 2 * q);
    gra.mroczek = Math.max(dlugi ? 0 : 0.12, (gra.mrokPrzedSwitem ?? NOC.mroczek) * (1 - gra.slonce));
    // v714: karta świtu, chwilę po słońcu. Po bossie na Polanie i Bagnie to samo stoi w oknie końca, a po wędrowcu dopiero, gdy wybrzmią ostatnie słowa.
    if (gra.kartaSwitu && !gra.kartaSwitu.byla && (dlugi ? ROZDZIAL.kopiecRano && gra.fazaCzas < 1 : gra.switT > 1.4)) { gra.kartaSwitu.byla = true; gra.zdarzenia.push({ typ: 'karta_switu', upadki: gra.kartaSwitu.upadki, parowania: gra.kartaSwitu.parowania, zycie: gra.kartaSwitu.zycie }); }
    if (dlugi) {
      const zar = gra.przemiana >= PRZEMIANA.prog;
      // E0.3ac: myśli o świcie po bossie w pliku rozdziału (switPoBossie: [czas, tekst] albo [czas, [tekst przy żarze, tekst bez żaru]]);
      // po rozmowie z wiedźmą (Bagno: bezPoRozmowie) już ich nie ma
      const SB = ROZDZIAL.switPoBossie;
      const kwestie = SB.rano || SB.bezPoRozmowie && gra.porozmawiano ? [] : SB.kwestie.map(([t0, x]) => [t0, typeof x === 'string' && x.includes('pod kamieniem') ? bezKamienia(gra, x) : Array.isArray(x) ? (zar ? x[0] : x[1]) : x === 'Ojciec. Przeniósł ją na mnie, kiedy leżałem w kołysce.' && gra.kamien ? ROZDZIAL.kamien.ojciec[gra.kamien.wybor] || x : x]);   // v631
      // v272 (Ati z nagrania 27:35: „Ojciec. Przeniósł ją na mnie…” ucięta): następna kwestia czeka, aż poprzednia wybrzmi, plus 0,8 s
      let od = 0; for (const [t0, tekst] of kwestie) { const d = DLUGOSC_GLOSU[GLOSY_MYSLI[tekst]] || 3.8, t = Math.max(t0, od);
        if (gra.switT >= t && gra.switT - dt < t) powiedz(gra, tekst, Math.max(4.6, d + 0.6)); od = t + d + 0.8; }
      if (gra.switT < od && gra.fazaCzas < 0.5) gra.fazaCzas = 0.5;   // koniec dopiero po ostatniej kwestii
    }
    if (gra.fazaCzas <= 0 && ROZDZIAL.rano.warunki.includes('rozmowa') && gra.kleczy && !gra.porozmawiano) {   // koniec bagna dopiero po rozmowie z wiedźmą. E0.3ac: warunek poranka z pliku rozdziału (bagno.js: rano.warunki), zamiast „czy to Bagno”
      gra.fazaCzas = 0; gra.czekaT = (gra.czekaT || 0) + dt;
      if (gra.czekaT > 9 && gra.mysl.czas <= 0) { gra.czekaT = 0; powiedz(gra, 'Wiedźma czeka. Podejdź do niej.', 4); }
    } else if (gra.fazaCzas <= 0 && ROZDZIAL.dzienObozy && NOC_KURHANU < OBOZY.length) {   // v231: rano dalej na północ, do następnego obozu. E0.3af: myśl z kurhan.js (dzienObozy.myslRano)
      const cel = OBOZY[NOC_KURHANU]; gra.faza = 'wedrowka'; gra.wedrowkaT = 0; gra.podpowiedzDnia = 0; gra.celObozu = cel;
      powiedz(gra, ROZDZIAL.dzienObozy.myslRano[NOC_KURHANU], 6);
    } else if (gra.fazaCzas <= 0 && ROZDZIAL.kopiecRano && gra.bossPadl && WEJSCIE_KOPCA) {   // v276: po wędrowcu bez planszy: płyta schodzi w ziemię, wejście czeka. E0.3af: myśl z kurhan.js (kopiecRano)
      gra.faza = 'wedrowka'; gra.wedrowkaT = 0; if (!poWygranej(gra, ROZDZIAL.kamien, POM_KAMIENIA)) { otworzKopiec(gra); powiedz(gra, ROZDZIAL.kopiecRano.mysl, 5); }   // v631: po „Wstrzymaj dłoń” płyta stoi, trzeba ją otworzyć samemu
    } else if (gra.fazaCzas <= 0) { gra.faza = 'koniec'; gra.zdarzenia.push({ typ: 'koniec' }); }
  }
}

function otworzKopiec(gra) { gra.kopiec = { t: 0 }; gra.wstrzas = Math.max(gra.wstrzas, 10); gra.zdarzenia.push({ typ: 'kopiec_otwiera', x: WEJSCIE_KOPCA.x, y: WEJSCIE_KOPCA.y }); }

// ---------- cele nocy: totemy, łup, ognisko ----------
const stronaCicha = (gra, z) => gra.totemy.filter(t => t.mgla === z).every(t => t.zniszczony);

function zranTotem(gra, t, ile, rodzaj = 'um') {
  if (t.kamien) { zranKamien(gra, KAMIEN_LICZBY[rodzaj] * (rodzaj === 'ciecie' || rodzaj === 'mocny' ? 0.6 + 0.4 * gra.bron.obrazenia : 1), ROZDZIAL.kamien, POM_KAMIENIA); return; }   // v631
  return;   // 27 XI: totemy są już tylko znakiem kultu na polanie; potwory przychodzą z portali (wyżej, aktualizujEtapy)
  if (gra.faza !== 'walka') { t.flash = 0.08; if (!gra.mysl || gra.mysl.czas < 0.5) powiedz(gra, 'Kamień śpi. Obudzi się, kiedy przyjdą.', 2); return; }   // przed falą totemu nie da się rozbić
  t.zycie -= ile; t.flash = 0.15;
  gra.zdarzenia.push({ typ: 'totem_traf', i: t.i, x: t.x, y: t.y });
  if (t.zycie > 0) return;
  t.zniszczony = true; gra.statystyki.totemy++;
  gra.wstrzas = Math.max(gra.wstrzas, 12); gra.zatrzymanie = Math.max(gra.zatrzymanie, 0.1);
  const cicha = stronaCicha(gra, t.mgla);
  if (cicha) gra.kolejka = gra.kolejka.filter(q => q.z !== t.mgla);
  gra.zdarzenia.push({ typ: 'totem_rozbity', i: t.i, x: t.x, y: t.y, cicha });
  powiedz(gra, cicha ? 'Totem pęka. Z tej strony już nic nie przyjdzie.' : 'Jeden pękł. Obok stoi drugi.', 3);
}

function aktualizujCele(gra, dt, w) {
  const b = gra.bohater;
  for (const t of gra.totemy) t.flash = Math.max(0, t.flash - dt);
  if (gra.doPlecaka > 0 && (gra.doPlecaka -= dt) <= 0) gra.zdarzenia.push({ typ: 'do_plecaka' });   // v271: łup ze skrzyni doleciał do bohatera
  // łup: podnosi się sam, gdy bohater przejdzie obok
  for (let i = gra.lup.length - 1; i >= 0; i--) {
    const l = gra.lup[i]; l.t += dt;
    if (l.typ === 'sprzet') continue;                                    // v274: sprzęt podnosi się E
    if (l.typ !== 'mikstura' && l.t > LUP.znika && !l.trwa) { gra.lup.splice(i, 1); continue; }
    if (l.typ !== 'mikstura') {                                            // rzecz do plecaka: bez limitu
      if (b.stan !== 'upadl' && Math.hypot(l.x - b.x, l.y - b.y) < LUP.zasiegPodniesienia + b.promien) {
        const pr = PRZEDMIOTY[l.typ], pierwszy = !gra.plecak[l.typ];
        gra.plecak[l.typ] = (gra.plecak[l.typ] || 0) + 1; gra.lup.splice(i, 1);
        gra.zdarzenia.push({ typ: 'podniesione', x: l.x, y: l.y, rzecz: l.typ, mowi: pierwszy && !pr.wazny }); b.schyla = 0.9;
        if (pierwszy || pr.wazny) powiedz(gra, pr.wazny ? pr.opis : `${pr.nazwa}.${(gra.ilePlecak = (gra.ilePlecak || 0) + 1) <= 2 ? ' Do plecaka (I).' : ''}`, pr.wazny ? 5 : 2.5);
      }
      continue;
    }
    if (b.stan !== 'upadl' && b.mikstury < maxMikstur(gra) && Math.hypot(l.x - b.x, l.y - b.y) < LUP.zasiegPodniesienia + b.promien) {
      b.mikstury++; dodajNaPasek(gra, 'mikstura'); gra.lup.splice(i, 1);
      gra.zdarzenia.push({ typ: 'podniesione', x: l.x, y: l.y }, { typ: 'mikstura' });
    }
  }
  // v191 (Antigravity przez Patryka: „Q w pełnym biegu w środku tłumu i od razu +40”): picie trwa 0,8 s, życie wraca w trakcie,
  // bohater idzie wolno i nie biegnie. Cios, unik albo rana w tym czasie przerywa: reszta mikstury przepada. Trzeba znaleźć chwilę spokoju.
  // v196 (krok 5): odtrutka z bandażem (F): zmywa truciznę, wyrywa z chwytu, leczy trochę i chwilę chroni przed kałużami
  if (b.odporny > 0) b.odporny -= dt;
  if (w.odtrutka && gra.odtrutki > 0 && b.stan !== 'upadl') {
    gra.odtrutki--; b.truje = 0; b.odporny = HANDLARZ.odtrutka.chroni; const wrocilo = ulecz(b, HANDLARZ.odtrutka.leczy);
    if (b.chwyt > 0) { b.chwyt = 0; b.chwytWrog = null; b.chwytKoniec = gra.czas; }
    gra.zdarzenia.push({ typ: 'mikstura', ile: wrocilo }, { typ: 'odtrutka', x: b.x, y: b.y });
  }
  // v266 (Patryk 23:02: „animacje rzucania bomby i noży”): rzut trwa chwilę: zamach ręką (bohater staje przodem do celu), wypuszczenie
  // w RZUT.wypusc, powrót. Bomba albo nóż wylatuje dopiero przy wypuszczeniu; cios, unik albo rana przerywa rzut, zanim wyleci (nic nie przepada).
  for (const id of ['bomba', 'noze']) if (w[id] && gra.rzuty && gra.rzuty[id] > 0 && b.stan === 'wolny' && !b.pije && !b.wChacie && (!b.rzut || b.rzut.puszczony)) {   // v268: po wypuszczeniu można rzucić znowu
    const R = RZUT[id]; b.rzut = { id, t: 0, czas: R.czas, wypusc: R.wypusc, od: R.od, puszczony: false }; celujRzut(gra, id);
  }
  // v267: trucizna na ostrze (4): smarowanie od razu, działa RZUTY.trucizna.czas sekund
  if (w.trucizna && gra.rzuty && gra.rzuty.trucizna > 0 && b.stan === 'wolny' && !b.wChacie && !(b.trucizna > 1)) {
    gra.rzuty.trucizna--; b.trucizna = HANDLARZ.rzuty.trucizna.czas; gra.zdarzenia.push({ typ: 'trucizna_ostrze', x: b.x, y: b.y });
    powiedz(gra, 'Ostrze ocieka zielenią. Pół minuty.', 2.5);
  }
  if (w.napar && gra.rzuty && gra.rzuty.napar > 0 && b.stan !== 'upadl' && !b.wChacie) {   /* v311: gorzki napar z paska */
    if ((gra.przemiana || 0) < 0.08) { if (gra.mysl.czas < 0.5) powiedz(gra, 'Żar ledwo się tli. Szkoda naparu.', 1.6); }
    else { gra.rzuty.napar--; gra.przemiana *= 0.5; gra.zdarzenia.push({ typ: 'napar', x: b.x, y: b.y }); powiedz(gra, 'Gorzki napar. Żar przygasa.', 2); }
  }
  if (b.trucizna > 0) b.trucizna = Math.max(0, b.trucizna - dt);
  rzeczyNaZiemi(gra, dt, w);   // v791
  if (b.rzut) {
    if (b.stan !== 'wolny' || b.wChacie) { if (b.rzut.id === 'grad' && !b.rzut.puszczony && b.stan !== 'upadl') wypuscGrad(gra); b.rzut = null; }   // v730: przerwany zamach i tak wypuszcza noże, siła już poszła
    else {
      b.rzut.t += dt;
      if (!b.rzut.puszczony && b.rzut.t >= b.rzut.wypusc) { b.rzut.puszczony = true; if (b.rzut.id === 'grad') wypuscGrad(gra); else if (gra.rzuty[b.rzut.id] > 0) rzuc(gra, b.rzut.id); }
      if (b.rzut && b.rzut.t >= b.rzut.czas) b.rzut = null;
    }
  }
  if (w.mikstura && b.mikstury > 0 && b.stan !== 'upadl' && b.zycie < b.zycieMax && !b.pije && b.stan === 'wolny') {
    b.mikstury--; const M = leczyMikstura(gra); b.pije = { t: 0, zostalo: M, razem: M }; gra.statystyki.wypite = (gra.statystyki.wypite || 0) + 1;   /* v539: próg 2+ słabsze mikstury */
    gra.zdarzenia.push({ typ: 'mikstura', ile: Math.min(b.pije.zostalo, b.zycieMax - b.zycie) });
  }
  if (b.pije) {
    if (b.stan !== 'wolny' || b.zycie <= 0) b.pije = null;
    else {
      const czasPicia = poz(gra, 'pas') >= 2 ? 0.5 : LUP.picie;          // v196: pas 2. poziomu
      const ile = Math.min(b.pije.zostalo, b.pije.razem * dt / czasPicia); b.pije.zostalo -= ile; b.pije.t += dt;
      b.zycie = Math.min(b.zycieMax, b.zycie + ile); b.smuga = Math.max(0, Math.min(b.smuga, b.zycieMax - b.zycie));
      if (b.pije.t >= czasPicia || b.pije.zostalo <= 0.01) b.pije = null;
    }
  }
  // kartka z dziennika: podniesiona otwiera się do czytania
  if (gra.kartka && b.stan !== 'upadl' && (!CHATA.wz || !wIzbie(gra.kartka) || wIzbie(b)) && (!CHATA_WIEDZMY || !wIzbieWiedzmy(gra.kartka) || wIzbieWiedzmy(b)) && Math.hypot(gra.kartka.x - b.x, gra.kartka.y - b.y) < KARTKA.zasieg + b.promien) {
    // 27 XI (z nagrania Patryka): kartki z walki nie wyskakują po fali jedna za drugą, tylko czekają w plecaku ze znakiem „nowa”
    if (gra.faza === 'walka') { gra.nowe = (gra.nowe || []).concat(gra.kartka.nr); powiedz(gra, 'Kartka z dziennika. Do plecaka, przeczytam w ciszy (I).', 2.5); }
    else gra.czytana = gra.kartka.nr;
    gra.kartki++; gra.zdarzenia.push({ typ: 'kartka', x: gra.kartka.x, y: gra.kartka.y }); gra.kartka = null;
  }
  // ognisko gaśnie; drewno ze stosu pod chatą
  if ((gra.faza === 'walka' || gra.faza === 'przerwa') && przygotowania(gra).includes('opal')) gra.ogien = Math.min(1, gra.ogien + dt / 60);   // v602: opał na noc, ogień sam wraca do pełna
  else if (gra.faza === 'walka' || gra.faza === 'przerwa') gra.ogien = Math.max(OGIEN.minimum, gra.ogien - dt / OGIEN.czas * (tal(gra, 'rycerz') ? 0.7 : 1));
  if (gra.ogien < OGIEN.przygasa && !gra.ogienPrzygasl) { gra.ogienPrzygasl = true; powiedz(gra, NAPISY.ogienPrzygasa, 3.5); }   // v272 (Ati z nagrania 16:07): w Kurhanie nie ma chaty (E0.3s: tekst w pliku rozdziału)
  if (gra.ogien > OGIEN.przygasa + 0.1) gra.ogienPrzygasl = false;
  if (gra.kopiec && gra.kopiec.t > 2.5 && gra.faza === 'wedrowka' && b.stan === 'wolny' && !gra.akcja && Math.hypot(b.x - WEJSCIE_KOPCA.x, b.y - WEJSCIE_KOPCA.y) < 140) {   // v276
    gra.akcja = 'kurhan';
    if (w.akcja) { w.akcja = false; gra.faza = 'odchodzi'; gra.zdarzenia.push({ typ: 'do-wnetrza' }); }
  }
  if (b.stan === 'wolny' && !gra.akcja && !b.wChacie) {               // v274: przedmiot w snopie światła, E podnosi
    const l = gra.lup.find(q => q.typ === 'sprzet' && Math.hypot(q.x - b.x, q.y - b.y) < 70);
    if (l) { gra.akcja = 'podnies'; gra.podnies = EKWIPUNEK[l.id]; if (w.akcja) { w.akcja = false; podniesSprzet(gra, l); } }
  }
  if (CHATA_WIEDZMY) bagno(gra, dt, w);   // E0.3ac: chata wiedźmy (drzwi, pochodnie, kocioł) tam, gdzie mapa ją ma (dziś Bagno), zamiast „czy to Bagno”
  if (SEKRETY.length) sekrety(gra, w);   // E0.3z: mapa z sekretami (skrzynie, kapliczki, ołtarz, szkielet; dziś tylko Kurhan)
  if (b.stan !== 'wolny' || gra.akcja || b.wChacie) return;
  if (gra.faza === 'wstep' && !gra.krypta && przedZmrokiem(gra, w)) return;   // v602
  if (!b.drewno && Math.hypot(b.x - STOS_DREWNA.x, b.y - STOS_DREWNA.y) < 70) {
    gra.akcja = 'drewno';
    if (w.akcja) { b.drewno = true; w.akcja = false; gra.zdarzenia.push({ typ: 'drewno' }); powiedz(gra, 'Polano pod pachą. Do ognia.', 2); }
  } else if (b.drewno && Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y) < 95) {
    gra.akcja = 'dorzuc';
    if (w.akcja) { b.drewno = false; w.akcja = false; gra.ogien = Math.min(1, gra.ogien + OGIEN.polano); gra.zdarzenia.push({ typ: 'dorzucone', x: OGNISKO.x, y: OGNISKO.y }); }
  }
  if (!gra.akcja) obozowisko(gra, w);   // v270
  if (!gra.akcja && gra.sidla && (gra.faza === 'wstep' || gra.faza === 'przerwa')) {   // v604
    const s = sidlaStoja(gra).find(o => Math.hypot(o.x - b.x, o.y - b.y) < 34);
    if (s) { gra.akcja = 'sidlaZbierz'; if (w.akcja) { w.akcja = false; zbierzSidla(gra, s); } }
  }
}

// v602 (SKLEP_EKONOMIA §2B): opał ze stosu do ogniska i świeca przy kapliczce albo na cmentarzu, tylko o zmierzchu
function przedZmrokiem(gra, w) {
  const b = gra.bohater, l = przygotowania(gra), zdaze = l.length < PRZED_ZMROKIEM.ile, E = () => { const e = w.akcja; w.akcja = false; return e; };
  const i = l.includes('swieca') ? -1 : MIEJSCA_SWIEC.findIndex(q => Math.hypot(q.x - b.x, q.y - b.y) < 95);
  if (i >= 0) {
    gra.akcja = zdaze ? 'swieca' : 'niezdazy';
    if (zdaze && E()) { przygotuj(gra, 'swieca'); gra.przygot.swieca = i; gra.zdarzenia.push({ typ: 'probka', n: 'kapliczka-blask', glos: 0.45, odstep: 0.5 }); }
    return true;
  }
  if (b.drewno && zdaze && !l.includes('opal') && Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y) < 95) {
    gra.akcja = 'opalDorzuc';
    if (E()) { b.drewno = false; przygotuj(gra, 'opal'); gra.ogien = 1; gra.zdarzenia.push({ typ: 'dorzucone', x: OGNISKO.x, y: OGNISKO.y }); }
    return true;
  }
  if (!b.drewno && !l.includes('opal') && Math.hypot(b.x - STOS_DREWNA.x, b.y - STOS_DREWNA.y) < 70) {
    gra.akcja = zdaze ? 'opal' : 'niezdazy';
    if (zdaze && E()) { b.drewno = true; gra.zdarzenia.push({ typ: 'drewno' }); }
    return true;
  }
  return !b.drewno && Math.hypot(b.x - STOS_DREWNA.x, b.y - STOS_DREWNA.y) < 70;   // opał już przy ogniu: o zmierzchu nie ma po co brać drugiego polana
}

// ---------- v327 (Sal i Ati, 5 XII 13:02): strażnik kopalni ----------
// W dzień przy wejściu do kopalni stoi elitarny szermierz (większy, mocniejszy). Pilnuje skrzyni przy szybie (skrzynia-3): póki żyje,
// skrzyni nie da się otworzyć, a w środku leży Amulet Kurhanu (talizman, +15 życia). Nie goni daleko: dalej niż smycz wraca na miejsce
// i się leczy. O zmroku znika w szybie i wraca następnego dnia, cały. Upadek przed nim nie kończy dnia (upadek, upadekDzien).
// E0.3aa: dane strażnika (miejsce, wzrok, smycz, siła, strzeżona skrzynia) w rozdzialy/kurhan.js (straznikKopalni); bez niego null
const STRAZNIK = ROZDZIAL.straznikKopalni || null;
// ---------- Rozdział 4, część 1: Krypta pod kopcem (krypta.js, plan: pomysly/PLAN_ROZDZIAL_4_KOPIEC.md) ----------
// Bez nocy i fal z portali: cała krypta jest ciemna, a potwory wychodzą w miejscach (zasadzka w sarkofagach, Całunniki w przewężeniu,
// „martwy” Woskowy przy skrzyni, Kondukt w dwóch rzutach w ostatniej sali). Zagadka: trzy urny pchane na znaki według notatki ojca.
export const MROK_KRYPTY = 1.45;
function startKrypty(gra) {
  const b = gra.bohater; b.x = START.x; b.y = START.y; b.kat = Math.PI / 2;
  gra.faza = 'krypta'; gra.mroczek = MROK_KRYPTY; gra.kartka = null; gra.dary.wir = true;
  KRYPTA_STAN.urny = URNY.map(u => ({ ...u })); KRYPTA_STAN.zamkniete = [KRATA]; KRYPTA_STAN.ruszone = {};
  gra.krypta = { strefy: {}, pekniete: [], skrzynia: false, wosk: null, zagadka: false, zle: {}, kondukt: null, schody: false, t: 0 };
  const k1 = MIEJSCA.find(m => m.id === 'k1'); if (k1) { gra.odkryte.push('k1'); powiedz(gra, k1.mysl, 6); }
}
function wrogKrypty(gra, typ, p, opoz = 0) {
  const q = { x: p.x, y: p.y }; zderzenia(q, 16);
  const e = nowyWrog(typ, q, { szybkosc: 1, odpoczynek: 1 }); e.t = -opoz; e.krypta = true;
  gra.wrogowie.push(e); gra.zdarzenia.push({ typ: 'wynurza', x: q.x, y: q.y }); return e;
}
const zywiKrypty = (gra, strefa) => gra.wrogowie.filter(e => e.strefa === strefa && e.stan !== 'martwy').length;
function krypta(gra, dt, w) {
  const b = gra.bohater, K = gra.krypta; if (!K || b.stan === 'upadl') return;
  K.t += dt; gra.mroczek = MROK_KRYPTY;
  const wejdz = (id, f) => { if (!K.strefy[id] && wStrefie(STREFY[id], b.x, b.y)) { K.strefy[id] = 'trwa'; f(); } };
  // B: zasadzka, pęknięte sarkofagi wypluwają Zębożery
  wejdz('sarkofagi', () => {
    for (const s of SARKOFAGI.filter(s => s.pek)) { K.pekniete[s.i] = true; gra.zdarzenia.push({ typ: 'sarkofag', x: s.x, y: s.y }); }
    gra.zdarzenia.push({ typ: 'probka', n: 'posag-budzi', glos: 0.8, odstep: 1 });
    const pek = SARKOFAGI.filter(s => s.pek);
    for (let i = 0; i < 4; i++) { const s = pek[i % pek.length]; wrogKrypty(gra, 'zebozer', { x: s.x + losuj(-40, 40), y: s.y + 70 }, i * 0.25).strefa = 'sarkofagi'; }
    gra.wstrzas = Math.max(gra.wstrzas, 9); powiedz(gra, 'Wieka pękają. Coś wyłazi spod kamienia na czworakach!', 3.5);
  });
  // przewężenie: dwa Całunniki od strony grobowca
  wejdz('przewezenie', () => {
    for (const q of SPAWN_PRZEWEZENIE) wrogKrypty(gra, 'calunnik', q, 0.3).strefa = 'przewezenie';
    powiedz(gra, 'Płótna. Ktoś owinięty w całun stoi w przejściu. Dwóch.', 3.5);
  });
  // D: Kondukt w dwóch rzutach (najpierw Zębożery, po ok. 5 s Woskowy i dwa Całunniki)
  wejdz('kondukt', () => {
    K.kondukt = { rzut: 1, t: 0 }; powiedz(gra, KWESTIA_FALI.mysl, 4.5); gra.zdarzenia.push({ typ: 'ostrzezenie', boss: false }, { typ: 'kondukt' }, { typ: 'probka', n: 'dzwon-1', glos: 0.6, odstep: 2 });
    gra.tytulNocy = { tekst: 'Kondukt Pogrzebowy', t: 2.6 }; gra.wstrzas = Math.max(gra.wstrzas, 8);
    SPAWN_KONDUKT_1.forEach((q, i) => { wrogKrypty(gra, 'zebozer', q, 0.6 + i * 0.2).strefa = 'kondukt'; });
  });
  if (K.kondukt && K.kondukt.rzut === 1 && (K.kondukt.t += dt) > 5) {
    K.kondukt.rzut = 2; gra.zdarzenia.push({ typ: 'ostrzezenie', boss: false });
    wrogKrypty(gra, 'woskowy', SPAWN_KONDUKT_2[0], 0.4).strefa = 'kondukt';
    wrogKrypty(gra, 'calunnik', SPAWN_KONDUKT_2[1], 0.6).strefa = 'kondukt'; wrogKrypty(gra, 'calunnik', SPAWN_KONDUKT_2[2], 0.8).strefa = 'kondukt';
    powiedz(gra, 'Z mroku suną następni. Wosk i całuny.', 3);
  }
  for (const id in K.strefy) if (K.strefy[id] === 'trwa' && !zywiKrypty(gra, id) && (id !== 'kondukt' || K.kondukt.rzut === 2)) {
    K.strefy[id] = 'po'; dodajDosw(gra, DOSWIADCZENIE.fala || 10, b.x, b.y);
    if (id === 'kondukt') { K.schody = true; gra.zdarzenia.push({ typ: 'zwolnij' }); powiedz(gra, 'Cisza. Na dole sali schody prowadzą niżej. Słychać wodę.', 5); }
  }
  // kaplica: skrzynia (E), a „martwy” Woskowy pod ścianą wstaje
  if (!K.skrzynia && b.stan === 'wolny' && !gra.akcja && Math.hypot(b.x - SKRZYNIA_KAPLICY.x, (b.y - SKRZYNIA_KAPLICY.y) * 1.2) < 95) {
    gra.akcja = 'skrzynia';
    if (w.akcja) {
      w.akcja = false; K.skrzynia = true;
      const n = 9 + ((Math.random() * 6) | 0); gra.grosze += n; gra.statystyki.monety = (gra.statystyki.monety || 0) + n;
      if (b.mikstury < maxMikstur(gra)) b.mikstury++;
      const sid = losujSprzet(gra, Object.keys(EKWIPUNEK).filter(id => ['dobry', 'rzadki'].includes(EKWIPUNEK[id].rz))); if (sid) dodajSprzet(gra, sid);
      const rzeczy = [sid && { id: EKWIPUNEK[sid].ikona, nazwa: EKWIPUNEK[sid].nazwa, kolor: parseInt(RZADKOSC[EKWIPUNEK[sid].rz].kolor.slice(1), 16) }, { id: 'mikstura', nazwa: 'mikstura', kolor: 0xd04040 }].filter(Boolean);
      gra.zdarzenia.push({ typ: 'probka', n: 'skrzynia-otwarcie', glos: 0.8, odstep: 0.5 }, { typ: 'wypad', x: SKRZYNIA_KAPLICY.x, y: SKRZYNIA_KAPLICY.y, monety: n, rzeczy });
      gra.doPlecaka = WYPAD.lot + WYPAD.odbicie + WYPAD.lezy + WYPAD.doBohatera + WYPAD.odstep * Math.max(0, rzeczy.length - 1);
      K.wosk = { za: 1.3 };
      powiedz(gra, (sid ? `${EKWIPUNEK[sid].nazwa}, ` : '') + `${n} monet i mikstura.`, 2.5);
    }
  }
  if (K.wosk && K.wosk.za > 0 && (K.wosk.za -= dt) <= 0) {
    const e = wrogKrypty(gra, 'woskowy', LEZACY_WOSKOWY); e.strefa = 'kaplica'; e.wstaje = true; K.strefy.kaplica = 'trwa';
    gra.wstrzas = Math.max(gra.wstrzas, 6); powiedz(gra, 'Za plecami coś chrupnęło. Ten wosk pod ścianą wstaje!', 3.5);
  }
  // C: zagadka, urnę pcha się, idąc w nią
  if (!K.zagadka) {
    for (const u of KRYPTA_STAN.urny) {
      const dx = u.x - b.x, dy = u.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (b.idzie && b.stan === 'wolny' && d < URNA_R + b.promien + 6 && Math.abs(rozn(Math.atan2(dy, dx), b.ruchKat ?? b.kat)) < 0.9) {
        const v = 95 * dt, q = { x: u.x + dx / d * v, y: u.y + dy / d * v, urna: u }; zderzenia(q, URNA_R);
        if (Math.hypot(q.x - u.x, q.y - u.y) > 0.3) { u.x = q.x; u.y = q.y; u.ruch = (u.ruch || 0) + dt; if (u.ruch > 0.35) { u.ruch = 0; gra.zdarzenia.push({ typ: 'urna', x: u.x, y: u.y }, { typ: 'probka', n: 'grobowiec-drzwi', glos: 0.12, odstep: 0.9 }); } }
      }
      const z = ZNAKI.find(z => Math.hypot(z.x - u.x, z.y - u.y) < 30);
      u.naZnaku = z ? z.sym === u.sym : null;
      if (z && z.sym !== u.sym && !K.zle[u.sym + z.sym]) { K.zle[u.sym + z.sym] = true; gra.zdarzenia.push({ typ: 'zgrzyt', x: u.x, y: u.y }); if (gra.mysl.czas <= 0) powiedz(gra, 'Ciche zgrzytnięcie w posadzce. I nic.', 2.5); }
      if (z && z.sym === u.sym && Math.hypot(z.x - u.x, z.y - u.y) > 6) { u.x += (z.x - u.x) * Math.min(1, dt * 6); u.y += (z.y - u.y) * Math.min(1, dt * 6); }   // dobra urna sama siada na znak
    }
    if (KRYPTA_STAN.urny.every(u => u.naZnaku)) {
      K.zagadka = true; K.krataT = 0; KRYPTA_STAN.zamkniete = [];
      gra.wstrzas = Math.max(gra.wstrzas, 7); gra.zdarzenia.push({ typ: 'zagadka', x: KRATA.x, y: KRATA.y }, { typ: 'probka', n: 'grobowiec-drzwi', glos: 0.9, odstep: 1 });
      powiedz(gra, 'Znaki zapłonęły. Krata w kącie idzie w górę. Ojciec wiedział, którędy.', 4.5); dodajDosw(gra, 20, b.x, b.y); punktKsiegi(gra, 'zagadka krypty');
    }
  } else K.krataT = (K.krataT || 0) + dt;
  // schody w dół (po Kondukcie): koniec części 1
  if (K.schody && b.stan === 'wolny' && !gra.akcja && Math.hypot(b.x - KR_SCHODY_DOL.x, b.y - KR_SCHODY_DOL.y) < 120) {
    gra.akcja = 'schody';
    if (w.akcja) { w.akcja = false; gra.faza = 'odchodzi'; gra.zdarzenia.push({ typ: 'krypta-koniec' }); }
  }
  // za wcześnie przy schodach albo kracie: myśl
  if (!K.schody && !K.mowilSchody && Math.hypot(b.x - KR_SCHODY_DOL.x, b.y - KR_SCHODY_DOL.y) < 140 && K.kondukt) { K.mowilSchody = true; powiedz(gra, 'Najpierw oni. Nie zejdę niżej z konduktem na plecach.', 3); }
  if (!K.zagadka && !K.mowilKrata && Math.hypot(b.x - KRATA.x, b.y - KRATA.y) < 170) { K.mowilKrata = true; powiedz(gra, 'Krata. Ani drgnie. Te znaki w posadzce muszą coś otwierać.', 3.5); }
}
// Po upadku w krypcie: wstaje przy ognisku, a starcie, którego nie skończył, czeka na niego jeszcze raz
function upadekWKrypcie(gra) {
  const K = gra.krypta;
  gra.wrogowie = []; gra.kolejka = []; gra.pociski = []; gra.kaluze = []; gra.lecace = []; gra.wybuchy = []; gra.faleZiemi = [];
  for (const id in K.strefy) if (K.strefy[id] === 'trwa') { delete K.strefy[id]; if (id === 'kondukt') K.kondukt = null; if (id === 'kaplica') { K.wosk = { za: 0.01 }; } }
  gra.faza = 'krypta'; gra.bohater.zycie = gra.bohater.zycieMax;
  powiedz(gra, 'Znowu ten ogień. Krypta czeka.', 4);
}
// Zachowania potworów kopca (na każdej mapie, gdzie się pojawią): wosk za Woskowym, jego wybuch po śmierci, krwawienie po Zębożerze
function potworyKopca(gra, dt) {
  const b = gra.bohater;
  for (const e of gra.wrogowie) {
    if (e.typ.wosk && e.stan !== 'martwy' && e.stan !== 'wynurza' && Math.hypot(e.vx || 0, e.vy || 0) > 8 && (e.woskT = (e.woskT || 0) + dt) > e.typ.wosk.co) {
      e.woskT = 0; const W = e.typ.wosk; (gra.kaluze || (gra.kaluze = [])).push({ x: e.x, y: e.y + 4, r: W.r, t: 0, zap: 0.25, trwa: W.trwa, rani: W.rani, wosk: true });
    }
    if (e.odskokDo && gra.czas < e.odskokDo) e.polcien = 1 - (e.odskokDo - gra.czas) / 0.7; else e.polcien = 0;
    if (e.krwawiOlej && e.stan !== 'martwy') {   // v499 (paczka 3): olej z wilczej krwi, rana sączy się 3 s (po 1 życia, bez odrzutu i przerwania)
      const K = e.krwawiOlej; if (!e.typ.duch && e.typ.nazwa !== 'posag' && (K.kap = (K.kap || 0) - dt) <= 0) { K.kap = 0.2 + Math.random() * 0.15; gra.krew.push({ x: e.x + losuj(-7, 7), y: e.y, z: 20 * e.typ.skala, vx: losuj(-22, 22), vy: losuj(-14, 14), vz: losuj(10, 50), r: losuj(1.4, 2.6) }); }   // v606: krew kapie
      K.zbior += (K.rani || OLEJE.krwi.rani) * dt; K.t -= dt;
      if (K.zbior >= 1 && e.zycie > 0) { K.zbior -= 1; const c = !K.czysto ? 1 : (e.typ.boss ? 1.25 : 1) / (pojedynkuje(e) && !e.typ.szermierka && !(e.stan === 'ogluszony' && (e.ogluszCzas || 0) >= 1) ? POJEDYNEK.oslona : 1);   // v606: krew liczy się w całości, garda bossa jej nie zmniejsza
        zranWroga(gra, e, c, 0, 0, false, false, true); }
      if (K.t <= 0) e.krwawiOlej = null;
    }
  }
  if (gra.wybuchy && gra.wybuchy.length) {
    for (const x of gra.wybuchy) {
      x.t += dt;
      if (x.t >= x.za && !x.bylo) {
        x.bylo = true; gra.zdarzenia.push({ typ: 'woskWybuch', x: x.x, y: x.y, r: x.r }, { typ: 'probka', n: 'bomba-wybuch', glos: 0.6, odstep: 0.3 }); gra.wstrzas = Math.max(gra.wstrzas, 7);
        if (b.zycie > 0 && b.stan !== 'upadl' && Math.hypot(b.x - x.x, (b.y - x.y) / PERSP_K) < x.r + b.promien) {
          if (b.nietykalny > 0) { if (b.zycie > 0 && b.stan !== 'upadl') gra.zdarzenia.push({ typ: 'unikniety' }); } else zranBohatera(gra, x.rani, Math.atan2(b.y - x.y, b.x - x.x), true);
        }
        for (let i = 0; i < 3; i++) (gra.kaluze || (gra.kaluze = [])).push({ x: x.x + losuj(-50, 50), y: x.y + losuj(-25, 25), r: 44, t: 0, zap: 0.2, trwa: 5, rani: 10, wosk: true });
      }
    }
    gra.wybuchy = gra.wybuchy.filter(x => !x.bylo);
  }
  if (b.krwawi) {
    if (b.zycie > 1 && b.stan !== 'upadl') { const ile = Math.min(b.zycie - 1, b.krwawi.rani * dt); b.zycie -= ile; b.smuga = Math.min(b.zycieMax - Math.max(0, b.zycie), (b.smuga || 0) + ile); }
    if ((b.krwawi.t -= dt) <= 0) b.krwawi = null;
  }
}

function straznikKopalni(gra, dt) {
  // audyt_v348 (03_Kurhan bugfix): podczas Zmierzchu (wstep) i spokojnej wędrówki (wedrowka) żaden Strażnik/Rycerz nie spawnuje się ani nie atakuje — aktywuje się dopiero w fazie Nocy (walka)
  const b = gra.bohater, aktywny = gra.faza === 'walka';
  const e = gra.wrogowie.find(o => o.straznik);
  if (!aktywny) { if (e) gra.wrogowie.splice(gra.wrogowie.indexOf(e), 1); return; }
  if (gra.sekrety.straznik) return;
  if (!e) {
    if (Math.hypot(b.x - STRAZNIK.x, b.y - STRAZNIK.y) > STRAZNIK.widzi) return;
    const p = { x: STRAZNIK.x, y: STRAZNIK.y }; zderzenia(p, 18);
    const s = nowyWrog('szermierz', p, STRAZNIK.zlosc); s.straznik = true; s.wielki = 1.22; s.post = { x: p.x, y: p.y };
    gra.wrogowie.push(s); gra.zdarzenia.push({ typ: 'cien', x: p.x, y: p.y });
    if (!gra.straznikWidziany) { gra.straznikWidziany = true; powiedz(gra, 'Przy szybie ktoś stoi. Nie umarlak. Pilnuje czegoś i nie wpuści mnie po dobroci.', 4.5); }
    return;
  }
  if (e.stan === 'martwy') return;
  if (Math.hypot(b.x - e.post.x, b.y - e.post.y) > STRAZNIK.smycz && Math.hypot(e.x - e.post.x, e.y - e.post.y) < 60) e.zycie = Math.min(e.zycieMax, e.zycie + e.zycieMax * 0.15 * dt);   // na miejscu się leczy
}

// ---------- v254: sekrety Kurhanu (pakiet WOW od Atiego): skrzynie, kapliczki, ołtarz, poległy najemnik ----------
// Skrzynia i szkielet raz na całą grę (srebro, czasem mikstura), kapliczka i ołtarz raz na noc. Poza walką, z bliska, E.
const SEKRET_NAPIS = { skrzynia: 'skrzynia', kapliczka: 'kapliczka', oltarz: 'oltarz', szkielet: 'szkielet' };
const SKARB_SKRZYNI = { 'skrzynia-1': 'tabliczka', 'skrzynia-2': 'rekojesc', 'skrzynia-3': 'naszyjnik', 'skrzynia-4': 'sygnet' };   // v260
// v271 (Patryk 4 XII 0:43: „otworzyłem skrzynkę ale nic nie dostałem, musi coś wypadać i znikać”): łup widać. Ze skrzyni i sakwy
// wyskakuje łukiem (lot), odbija się, leży chwilę ze swoją nazwą i leci do bohatera (rysowanie.js, wypadnij). Do plecaka trafia
// od razu, a obraz tylko to pokazuje; gdy doleci, plecak mruga (zdarzenie do_plecaka). Sekundy.
export const WYPAD = { lot: 0.5, odbicie: 0.15, lezy: 1.0, lezyMonety: 0.35, doBohatera: 0.4, odstep: 0.14 };
function sekrety(gra, w) {
  const b = gra.bohater; if (b.stan !== 'wolny' || b.spi || gra.akcja) return;
  for (const s of SEKRETY) {
    if (Math.hypot(s.x - b.x, (s.y - b.y) * 1.2) > 95) continue;
    const raz = s.rodzaj === 'skrzynia' || s.rodzaj === 'szkielet', uzyty = raz ? !!gra.sekrety[s.sekret] : gra.sekrety[s.sekret] === NOC_KURHANU;
    if (uzyty) continue;
    if (gra.faza === 'walka') { gra.akcja = 'sekretWalka'; return; }
    if (STRAZNIK && s.sekret === STRAZNIK.skrzynia && !gra.sekrety.straznik && gra.wrogowie.some(o => o.straznik && o.stan !== 'martwy')) { gra.akcja = 'strzezona'; if (w.akcja) { w.akcja = false; if (gra.mysl.czas <= 0) powiedz(gra, 'Najpierw strażnik. Póki stoi, nie dotknę tej skrzyni.', 3); } return; }   // audyt_v348: blokada skrzyni tylko gdy strażnik faktycznie stoi na posterunku
    gra.akcja = SEKRET_NAPIS[s.rodzaj];
    if (!w.akcja) return;
    w.akcja = false; gra.sekrety[s.sekret] = NOC_KURHANU;
    const srebro = (n) => { gra.grosze += n; gra.statystyki.monety = (gra.statystyki.monety || 0) + n; gra.zdarzenia.push({ typ: 'grosze_z', ile: n, x: s.x, y: s.y - 40 }); };
    if (s.rodzaj === 'skrzynia') {
      ZNIKNIETE_SEKRETY.add(s.sekret);   // audyt_v348: natychmiastowe zdjęcie kolizji po otwarciu skrzyni
      // v260: w każdej skrzyni jeden skarb (SKARB_SKRZYNI) do sprzedania starcowi, mniej srebra (było 18–33)
      const n = 6 + ((Math.random() * 6) | 0); srebro(n);
      const mik = b.mikstury < maxMikstur(gra) && Math.random() < 0.3; if (mik) b.mikstury++;
      const sk = SKARB_SKRZYNI[s.sekret]; if (sk) { gra.plecak[sk] = (gra.plecak[sk] || 0) + 1; gra.nowyLup = [...new Set([...(gra.nowyLup || []), sk])]; }
      gra.zdarzenia.push({ typ: 'probka', n: 'skrzynia-otwarcie', glos: 0.8, odstep: 0.5 });
      const sid = losujSprzet(gra, Object.keys(EKWIPUNEK).filter(id => ['dobry', 'rzadki'].includes(EKWIPUNEK[id].rz) && id !== 'miecz-rycerza' && id !== 'przylbica-rycerza'));   // v274: w skrzyni przedmiot co najmniej dobry
      if (sid) dodajSprzet(gra, sid);
      const amulet = STRAZNIK && s.sekret === STRAZNIK.skrzynia && !wczytajTalizmany().ma.includes('kurhan'); if (amulet) zdobadzTalizman(gra, null, 'kurhan');   // v327
      const rzeczy = [amulet && { id: 'tal-kurhan', nazwa: TALIZMANY.kurhan.nazwa, kolor: 0xb070ff }, sid && { id: EKWIPUNEK[sid].ikona, nazwa: EKWIPUNEK[sid].nazwa, kolor: parseInt(RZADKOSC[EKWIPUNEK[sid].rz].kolor.slice(1), 16) }, sk && { id: sk, nazwa: PRZEDMIOTY[sk].nazwa, kolor: 0xe8c060 }, mik && { id: 'mikstura', nazwa: 'Mikstura', kolor: 0xf0a090 }].filter(Boolean);   // v271
      gra.zdarzenia.push({ typ: 'wypad', x: s.x, y: s.y, monety: n, rzeczy });
      gra.doPlecaka = WYPAD.lot + WYPAD.odbicie + WYPAD.lezy + WYPAD.doBohatera + WYPAD.odstep * Math.max(0, rzeczy.length - 1);
      const co = (sid ? `${EKWIPUNEK[sid].nazwa.toLowerCase()}, ` : '') + (sk ? `${PRZEDMIOTY[sk].nazwa.toLowerCase()}, ${n} monet` : `${n} monet`);
      if (amulet) powiedz(gra, `Amulet Kurhanu. Kamień w środku ciepły jak żywe serce. Tego pilnował. Do tego ${co}.`, 5);
      else if (s.sekret === 'skrzynia-2') powiedz(gra, 'Stara skrzynia schowana za murem. Ktoś tu zostawił broń i srebro... i już po nie nie wrócił.', 4);   // v319: głos B8, skrzynia za murem strażnicy
      else powiedz(gra, mik ? `W środku ${co} i cała fiolka mikstury. Ktoś to schował na czarną godzinę.` : `W środku ${co}. Ktoś to schował i już po to nie wrócił.`, 3.5);
    } else if (s.rodzaj === 'szkielet') {
      srebro(12); gra.zdarzenia.push({ typ: 'probka', n: 'skrzynia-otwarcie', glos: 0.45, odstep: 0.5 }, { typ: 'wypad', x: s.x, y: s.y, monety: 12, rzeczy: [] });   // v271: monety wyskakują z sakwy
      powiedz(gra, 'Najemnik, jak ja. Włócznia wciąż w garści, tarcza pod ręką. Tobie już się nie przydadzą, bracie.', 4.5);
    } else if (s.rodzaj === 'kapliczka') {
      gra.zdarzenia.push({ typ: 'probka', n: 'kapliczka-blask', glos: 0.75, odstep: 0.5 }, { typ: 'mikstura', ile: ulecz(b, b.zycieMax) });
      powiedz(gra, 'Świece jeszcze ciepłe. Rany się zasklepiają, jakby ktoś nade mną czuwał.', 3.5);
    } else if (s.rodzaj === 'oltarz') {
      gra.wirOdnowa = 0; ulecz(b, b.zycieMax * 0.35); gra.zdarzenia.push({ typ: 'probka', n: 'kapliczka-blask', glos: 0.6, odstep: 0.5 });
      powiedz(gra, 'Runa odpowiada na znak na mojej ręce. Wir gotowy.', 3.5);
    }
    return;
  }
}

const WEJSCIE_BOSSA = ROZDZIAL.wejscieBossa || null;   // E0.3ab: rozdzialy/bagno.js

// ---------- bagno: zioła i pochodnie (27 XI 20:54, docs/bagno.md, punkt 8) ----------
// Zioła wyrastają na wyspach przed każdą falą i leżą, dopóki ktoś ich nie zbierze. Trzy wiązki w kotle to mikstura.
function rozsiejPiolun(gra) {                                          // v311: czarny piołun rośnie czasem w trawie z dala od ognia
  if (gra.lup.filter(l => l.typ === 'piolun').length >= PIOLUN.naZiemiMax || Math.random() > PIOLUN.szansa) return;
  for (let proba = 0; proba < 20; proba++) {
    let p;
    if (WYSPY.length) p = punktNaWyspie(1 + Math.floor(Math.random() * (WYSPY.length - 1)));   // E0.3ab: na wyspach, gdy mapa je ma (dziś Bagno)
    else { const a = Math.random() * Math.PI * 2, r = 260 + Math.random() * 380; p = { x: OGNISKO.x + Math.cos(a) * r, y: OGNISKO.y + Math.sin(a) * r * 0.8 }; zderzenia(p, 18); }
    if (!p || p.x < 80 || p.y < 80 || p.x > SZER - 80 || p.y > WYS - 80 || (CHATA && CHATA.izba && wIzbie(p))) continue;
    lupNaZiemi(gra, { typ: 'piolun', x: p.x, y: p.y, t: 0, trwa: true }); return;
  }
}
function rozsiejZiola(gra) {
  if (!WYSPY.length) return;   // E0.3ab: zioła rosną na wyspach, gdy mapa je ma (dziś Bagno), zamiast „czy to Bagno”
  let jest = gra.lup.filter(l => l.typ === 'ziele').length;
  for (let k = 0; k < ZIOLA.naFale && jest < ZIOLA.max; k++) {
    const p = punktNaWyspie(1 + Math.floor(Math.random() * (WYSPY.length - 1)));   // nie na środkowej: zioła są powodem, żeby iść po kładkach
    if (p) { lupNaZiemi(gra, { typ: 'ziele', x: p.x, y: p.y, t: 0, trwa: true }); jest++; }
  }
}
function bagno(gra, dt, w) {
  const b = gra.bohater, wolny = b.stan === 'wolny' && !b.spi && !b.wChacie;
  // drzwi chaty wiedźmy: E otwiera i zamyka, jak na polanie (Patryk, 28 XI 02:41: „tu nawet dzwi normalnie nie otwierasz”).
  // Na bagnie same się nie zamykają w walce, żeby nikt nie został zamknięty w izbie.
  { const D = gra.drzwiW, cw = CHATA_WIEDZMY, dr = cw.drzwi, sx = (dr.x0 + dr.x1) / 2;
    D.o = Math.max(0, Math.min(1, D.o + (D.otwarte ? 1 : -1) * dt / 0.45));
    cw.drzwiOtwarte = D.o > 0.7;
    const przy = b.stan === 'wolny' && Math.abs(b.x - sx) < 74 && Math.abs(b.y - dr.y) < 82;   // v688 (tester): stojąc tuż obok progu też się otwiera
    const wProgu = b.x > dr.x0 - 6 && b.x < dr.x1 + 6 && Math.abs(b.y - dr.y) < b.promien;
    // w walce potwór, który stoi pod zamkniętymi drzwiami, wyważa je po chwili (bez tego izba była kryjówką na całą falę)
    if (gra.faza === 'walka' && !D.otwarte) {
      const pod = gra.wrogowie.some(e => !e.typ.pocisk && !e.typ.duch && e.stan !== 'martwy' && Math.abs(e.x - sx) < 45 && e.y > dr.y && e.y - dr.y < 55);
      D.wywaz = pod ? (D.wywaz || 0) + dt : 0;
      if (D.wywaz > 1.5) { D.otwarte = true; D.wywaz = 0; gra.zdarzenia.push({ typ: 'drzwi', otwarte: true }); gra.wstrzas = Math.max(gra.wstrzas, 8); if (wIzbieWiedzmy(b)) powiedz(gra, 'Wyważyli drzwi!', 2); }
    }
    if (przy && !gra.akcja) {
      if (!D.otwarte) gra.akcja = 'otworz'; else if (!wProgu) gra.akcja = 'zamknij';
      if (w.akcja && gra.akcja) { D.otwarte = gra.akcja === 'otworz'; w.akcja = false; gra.zdarzenia.push({ typ: 'drzwi', otwarte: D.otwarte }); }
    }
  }
  if (!gra.ziolaZasiane) { gra.ziolaZasiane = true; rozsiejZiola(gra); }    // pierwsze rosną już o zmierzchu
  // pochodnie: mgła z wody gasi je szybciej w walce niż w ciszy
  LATARNIE.forEach((l, i) => {
    const L = gra.latarnie[i], przed = L.ogien;
    if (L.ogien > 0 && !przygotowania(gra).includes('opal')) L.ogien = Math.max(0, L.ogien - dt / (gra.faza === 'walka' ? LATARNIA.plonieWalka : LATARNIA.plonieCisza) / (tal(gra, 'rycerz') ? 1.5 : 1));
    if (przed > 0.2 && L.ogien <= 0.2 && Math.hypot(l.x - b.x, l.y - b.y) < 700 && gra.mysl.czas <= 0) powiedz(gra, 'Mgła dusi pochodnię. Zaraz zgaśnie.', 2.5);
    const d = Math.hypot(l.x - b.x, l.y - b.y);
    if (!gra.widzialLatarnie && d < 260 && gra.faza !== 'wstep') { gra.widzialLatarnie = true; powiedz(gra, 'Pochodnia na palu. Topielce nie wyłażą tam, gdzie płonie ogień.', 4); }
    if (!gra.akcja && wolny && d < 70 && L.ogien < 0.6) {
      gra.akcja = 'latarnia';
      if (w.akcja) { w.akcja = false; L.ogien = 1; gra.zdarzenia.push({ typ: 'dorzucone', x: l.x, y: l.y - 70 }); }
    }
  });
  // kocioł wiedźmy: z trzech wiązek ziela mikstura, poza walką
  const k = CHATA_WIEDZMY.kociol, ile = gra.plecak.ziele || 0;
  if (!gra.akcja && wolny && Math.hypot(k.x - b.x, k.y - b.y) < 75 && ile > 0) {
    if (gra.faza === 'walka') gra.akcja = 'kociolWalka';
    else if (ile < ZIOLA.naMiksture) gra.akcja = 'kociolMalo';
    else if (b.mikstury >= maxMikstur(gra)) gra.akcja = 'kociolPelne';
    else {
      gra.akcja = 'kociol';
      if (w.akcja) {
        w.akcja = false; gra.plecak.ziele -= ZIOLA.naMiksture; if (!gra.plecak.ziele) delete gra.plecak.ziele;
        b.mikstury++; gra.zdarzenia.push({ typ: 'podniesione', x: k.x, y: k.y - 20 }); gra.zdarzenia.push({ typ: 'dorzucone', x: k.x, y: k.y - 10 });
        powiedz(gra, 'Gęste, zielone, gorzkie. Mikstura do fiolki.', 2.5);
      }
    }
  }
}

// v640: nazwa fali z polem `skryta` („Zdrada”) pokazuje się dopiero, gdy wróg z niej stoi na mapie albo już padł; wcześniej sam numer
export const nazwaFali = (gra, e) => ETAPY[e].skryta && !gra.bossPadl && !gra.wrogowie.some(w => w.typ.boss) ? '' : ': ' + ETAPY[e].nazwa;
export function etapNazwa(gra) {
  if (gra.krypta) { const K = gra.krypta; return gra.wrogowie.some(e => e.stan !== 'martwy') ? (K.kondukt && K.strefy.kondukt === 'trwa' ? 'Krypta · Kondukt Pogrzebowy' : 'Krypta · walka') : K.schody ? 'Krypta · schody w dół' : 'Krypta pod kopcem'; }
  if (gra.faza === 'wedrowka' || gra.faza === 'odchodzi') return NAPISY.drogaDo ? (gra.kopiec ? NAPISY.wejscieKopca : (NAPISY.drogaDo[NOC_KURHANU] ? 'Dzień · droga do ' + NAPISY.drogaDo[NOC_KURHANU] : NAPISY.wejscieKopca)) : NAPISY.wRanek;
  if (gra.faza === 'swit' || gra.faza === 'koniec') return 'Świt';
  if (gra.faza === 'wstep') return `${ROZDZIAL.klimat?.dzien ? 'Dzień' : 'Zmierzch'} · obejrzane ${gra.odkryte.filter(id => WYMAGANE.some(m => m.id === id)).length + (BEZ_KARTEK ? 0 : Math.min(1, gra.kartki))} z ${ileOdkryc()}`;
  return `${NOC_KURHANU ? 'Fala' : 'Noc'} ${Math.min(gra.etap, ETAPY.length - 1) + 1} z ${ETAPY.length}${nazwaFali(gra, Math.min(gra.etap, ETAPY.length - 1))}`;
}

// do testów (testy/, narzędzia w przeglądarce): zranienie wroga z zewnątrz
export const __test = { zranWroga, nowyWrog, zranBohatera };
