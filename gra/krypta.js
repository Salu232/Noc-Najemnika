// Rozdział 4, część 1: Krypta pod kopcem (plan: pomysly/PLAN_ROZDZIAL_4_KOPIEC.md, szkic: pomysly/krypta-szkic.png, v2 z 5 XII).
// Mapa to sale (prostokąty) i korytarze (łamane z szerokością, od 5 XII tylko poziomo i pionowo, Patryk: „proste segmenty zamiast ukośnych”). Chodzić można tylko w nich; poza nimi czarna skała.
// Współrzędne to szkic v2 razy 1,8. Bez dnia i nocy: cała krypta jest w ciemności, świecą świece, ognisko i bohater.

export const KR_SZER = 2700, KR_WYS = 3500;
const S = 1.8, p = (x, y) => ({ x: x * S, y: y * S });
const sala = (id, x0, y0, x1, y1, inne = {}) => ({ id, x0: x0 * S, y0: y0 * S, x1: x1 * S, y1: y1 * S, ...inne });

export const SALE = [
  sala('oboz', 510, 80, 790, 260),             // A: schody w dół i ognisko
  sala('sarkofagi', 400, 420, 900, 900),       // B: sala sarkofagów (zasadzka Zębożerów)
  sala('kaplica', 90, 760, 365, 1050),         // lewa odnoga: ołtarz z woskiem, skrzynia, „martwy” Woskowy
  sala('zawal', 1010, 250, 1320, 440),         // prawa odnoga: rozbity sarkofag, piołun, notatka z kluczem do zagadki
  sala('grobowiec', 760, 1080, 1260, 1400),    // C: zagadka z urnami
  sala('kondukt', 180, 1440, 820, 1800),       // D: fala 1 (Kondukt Pogrzebowy)
];
export const KORYTARZE = [
  { id: 'ab', w: 150, pkt: [p(650, 245), p(650, 430)] },
  { id: 'lewa', w: 130, pkt: [p(410, 640), p(245, 640), p(245, 775)] },
  { id: 'prawa', w: 130, pkt: [p(890, 560), p(1150, 560), p(1150, 430)] },
  { id: 'przewezenie', w: 175, pkt: [p(850, 890), p(850, 1090)] },
  { id: 'cd', w: 170, pkt: [p(1140, 1390), p(1140, 1520), p(810, 1520)] },
  { id: 'wyjscie', w: 160, pkt: [p(420, 1790), p(420, 1890)] },
];
export const SALA = Object.fromEntries(SALE.map(s => [s.id, s]));
const srodek = (s) => ({ x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 });

export const KR_OGNISKO = { x: p(650, 190).x, y: p(650, 190).y, promien: 28 };
export const KR_SCHODY_GORA = { ...p(650, 100) };                 // skąd się zeszło (napis, nie przejście)
export const KR_SCHODY_DOL = { ...p(420, 1860) };                 // zejście do strumienia (po fali)

// Sarkofagi w sali B (paczka 1 Patryka, 6 XII): bez równej siatki 2×3, pięć sztuk w luźnym układzie, mieszane warianty:
// zamknięte poziome, pionowy przy lewej ścianie, jeden już rozkopany (uchylony). Z dwóch „pek” przy zasadzce wyłażą Zębożery (wieko się odsuwa).
export const SARKOFAGI = [
  { ...p(525, 545), typ: 'poziomy', pek: true }, { ...p(775, 600), typ: 'poziomy', pek: false }, { ...p(610, 770), typ: 'poziomy', pek: true },
  { ...p(440, 800), typ: 'pionowy', pek: false }, { ...p(845, 470), typ: 'uchylony', pek: false },
].map((s, i) => ({ ...s, i }));
const WYMIAR_SARK = { poziomy: { szer: 170, prost: [150, 66] }, uchylony: { szer: 180, prost: [158, 66] }, pionowy: { szer: 92, prost: [78, 120] } };
// Rekwizyty: rys = nazwa obrazu (grafika/kopiec/…), szer w jednostkach świata, zd = przeszkoda [promień] albo prostokąt [w, h] przy podstawie
export const REKWIZYTY_KRYPTY = [
  ...SARKOFAGI.map(s => ({ rys: 'kopiec-sarkofag-' + s.typ, x: s.x, y: s.y + 40, ...WYMIAR_SARK[s.typ], sarkofag: s.i })),
  { rys: 'kopiec-oltarz-front', ...p(228, 915), szer: 215, prost: [185, 66], swieci: 0x8cc8ff, oltarz: true, snop: true },
  { rys: 'kopiec-sarkofag-uchylony', ...p(1150, 350), szer: 170, prost: [148, 60] },
  { rys: 'kopiec-krypta-monolit', ...p(1062, 352), szer: 125, kolo: 36, ay: 0.88, snop: true },                // paczka 2: monolit w zawale, snop światła z góry
  { rys: 'kopiec-kolumna-krypta', ...p(1010, 1250), szer: 95, kolo: 34 },                    // filar w środku sali zagadki
  { rys: 'kopiec-grobowiec-runa', ...p(1200, 1340), szer: 190, prost: [170, 80], grobowiec: true },
  { rys: 'kopiec-filar-pekniety', ...p(380, 1630), szer: 150, kolo: 40 },                    // osłony w sali konduktu
  { rys: 'kopiec-filar-pekniety', ...p(620, 1630), szer: 150, kolo: 40, lustro: true },
  { rys: 'kopiec-schody-dol', ...p(420, 1905), szer: 210, schody: true },
];
// Świece z kapiącym woskiem (animacja Atiego, chłodny błękit): rogi podestu ołtarza i kąty sali konduktu. Wnęki w murze dokłada rysowanie.
export const SWIECE = [p(160, 935), p(296, 935), p(225, 1490), p(775, 1490), p(225, 1755), p(775, 1755)];
// Pochodnie ścienne (ciepły akcent): tylko na ścianach północnych, parami przy ważnych wejściach (y = podstawa ściany).
export const POCHODNIE = [p(565, 420), p(735, 420), p(770, 1080), p(930, 1080), p(1070, 250), p(1260, 250)];

// Zagadka (C): trzy urny z symbolami w kątach, filar w środku, trzy znaki w podłodze. Urnę pcha się, idąc w nią.
// Klucz (który symbol na który znak) jest w notatce z prawej odnogi (K3).
export const URNY = [
  { sym: 'ksiezyc', ...p(786, 1112) }, { sym: 'gwiazda', ...p(1210, 1150) }, { sym: 'dom', ...p(810, 1360) },
];
export const ZNAKI = [
  { sym: 'dom', ...p(900, 1230) }, { sym: 'gwiazda', ...p(1120, 1230) }, { sym: 'ksiezyc', ...p(1010, 1330) },   // klucz z notatki: gwiazda na wschodzie (prawo), dom na zachodzie (lewo), księżyc przy grobowcu
];
export const URNA_R = 26;

// Strefy: wejście do nich uruchamia zasadzkę albo falę (raz)
export const STREFY = {
  sarkofagi: { x0: SALA.sarkofagi.x0 + 60, y0: SALA.sarkofagi.y0 + 200, x1: SALA.sarkofagi.x1 - 60, y1: SALA.sarkofagi.y1 - 40 },
  przewezenie: { ...p(850, 960), r: 120 },
  kondukt: { x0: SALA.kondukt.x0 + 80, y0: SALA.kondukt.y0 + 100, x1: SALA.kondukt.x1 - 80, y1: SALA.kondukt.y1 - 60 },
};
// Miejsca do obejrzenia (E): K1–K4 i notatka
export const MIEJSCA_KRYPTY = [
  { id: 'k1', nazwa: 'schody', ...p(650, 125), r: 120, glos: 'kopiec-k01', mysl: 'Schody kończą się tutaj. Powietrze stoi, a znak na ręce ciąży jak ołów. Ojciec musiał schodzić tędy lata przede mną.', sama: true },
  { id: 'k2', nazwa: 'ołtarz', ...p(228, 945), r: 110, glos: 'kopiec-k02', mysl: 'Tyle stopionego wosku… Ktoś palił tu świece całymi latami. Nie dla pamięci zmarłych, tylko żeby ciemność nie wyszła wyżej.' },
  { id: 'k3', nazwa: 'rozbity sarkofag', ...p(1150, 385), r: 110, glos: 'kopiec-k03', mysl: 'Spalony piołun na kamieniu, dawno zwietrzały. Ojciec też musiał tu chłodzić rękę, zanim ruszył dalej.' },
  { id: 'notatka', nazwa: 'kartkę', ...p(1230, 395), r: 80, notatka: true, mysl: 'Pod piołunem kartka, pismo ojca: „Księżyc na grób, gwiazda tam, gdzie wschodzi, dom tam, gdzie zachodzi. Kto pomyli, nie zejdzie niżej.”' },
];
// E0.3aw: opis mapy Krypty w tym samym kształcie co mapa w pliku rozdziału (rozdzialy/polana.js itd.), swiat.js czyta go jak każdą inną mapę.
// Plik rozdziału nie importuje nic z gry, więc rozdzialy/krypta.js mówi tylko mapa: 'sale', a opis jest tutaj. Liczby te same co dotąd w swiat.js:
// stos drewna, mgły i droga leżą poza mapą (w krypcie ich nie ma, a gra liczy je jak na innych mapach), rzeczy na ziemi nie ma.
export const MAPA_KRYPTY = {
  sale: true,                                   // mapa z sal i korytarzy: zderzenia liczy zderzeniaKrypty (swiat.js)
  rozmiar: [KR_SZER, KR_WYS],
  ognisko: KR_OGNISKO,
  start: { x: KR_SCHODY_GORA.x, y: KR_SCHODY_GORA.y + 30 },   // u stóp schodów, którymi się zeszło
  stosDrewna: { x: -5000, y: -5000 },
  mgly: {   // potwory nie wychodzą tu z mgieł (walka.js, krypta), mgły tylko poza mapą
    zachod: { x: -4000, y: -4000, r: 10 }, wschod: { x: -4000, y: -4100, r: 10 }, poludnie: { x: -4100, y: -4000, r: 10 },
  },
  droga: Array.from({ length: 12 }, (_, i) => ({ x: -3000 + i * 150, y: -3000 })),   // drogi nie ma (poza mapą, żeby nic nie liczyło z pustej)
  rzeczy: [],
  miejsca: MIEJSCA_KRYPTY.map(m => ({ nazwa: m.notatka ? 'kartkę' : 'to miejsce', ...m })),
};
// Kaplica: skrzynia i „martwy” Woskowy pod ścianą (wstaje, kiedy skrzynia się otworzy)
export const SKRZYNIA_KAPLICY = { ...p(335, 975), r: 26 };
export const LEZACY_WOSKOWY = p(150, 990);
// Krata w wylocie sali zagadki (korytarz cd): podnosi się, gdy urny staną na znakach
export const KRATA = { ...p(1140, 1405), promien: 96 };
// Skąd wychodzą potwory: Całunniki w przewężeniu (od strony sali C), kondukt z mroku na dole sali D (dwa rzuty)
export const SPAWN_PRZEWEZENIE = [p(830, 1060), p(870, 1030)];
export const SPAWN_KONDUKT_1 = [p(240, 1770), p(360, 1780), p(520, 1780), p(680, 1765)];
export const SPAWN_KONDUKT_2 = [p(420, 1770), p(300, 1760), p(560, 1760)];
export const KWESTIA_FALI = { glos: 'kopiec-k04', mysl: 'Kamienne wieka zgrzytają. Znak obudził kryptę.' };

// Gdzie można chodzić: sala zwężona o r albo korytarz (odcinek z promieniem w/2 − r).
const najblizszyNaOdcinku = (x, y, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / L)); return { x: a.x + t * dx, y: a.y + t * dy }; };
// Punkt wewnątrz kształtu najbliższy p (albo p, gdy już w środku) i odległość do niego.
export function wPrzejsciu(p0, r = 0) {
  let best = null, bd = Infinity;
  for (const s of SALE) {
    const x = Math.max(s.x0 + r, Math.min(s.x1 - r, p0.x)), y = Math.max(s.y0 + r * 0.6, Math.min(s.y1 - r * 0.6, p0.y)), d = Math.hypot(x - p0.x, y - p0.y);
    if (d < bd) { bd = d; best = { x, y }; } if (d === 0) return { x, y, d: 0 };
  }
  for (const k of KORYTARZE) for (let i = 0; i + 1 < k.pkt.length; i++) {
    const q = najblizszyNaOdcinku(p0.x, p0.y, k.pkt[i], k.pkt[i + 1]), R = Math.max(4, k.w / 2 - r), e = Math.hypot(p0.x - q.x, p0.y - q.y);
    if (e <= R) return { x: p0.x, y: p0.y, d: 0 };
    const d = e - R; if (d < bd) { bd = d; best = { x: q.x + (p0.x - q.x) / e * R, y: q.y + (p0.y - q.y) / e * R }; }
  }
  return { ...best, d: bd };
}
export const wKrypcie = (x, y, r = 0) => wPrzejsciu({ x, y }, r).d === 0;
export const wStrefie = (s, x, y) => s.r ? Math.hypot(x - s.x, y - s.y) < s.r : x > s.x0 && x < s.x1 && y > s.y0 && y < s.y1;
export const SRODKI = Object.fromEntries(SALE.map(s => [s.id, srodek(s)]));

// Paczka 2 (Patryk, 6 XII): korzenie przy łączeniu muru z posadzką w kątach sal (x, y = podstawa muru), łańcuchy z całunami
// nad przejściami (pierwszy plan, nad postaciami; y = górna krawędź muru, z którego zwisają)
export const KORZENIE = [
  { ...p(215, 1440), szer: 250 }, { ...p(1290, 1080), szer: 230, lustro: true }, { ...p(870, 420), szer: 200, lustro: true }, { ...p(1290, 250), szer: 190, lustro: true },
];
export const LANCUCHY = [{ ...p(1140, 1400), szer: 210 }, { ...p(500, 1440), szer: 200 }];
