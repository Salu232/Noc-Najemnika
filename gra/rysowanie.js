// Rysowanie gry w PixiJS: karta graficzna, a gdy jej nie ma, zwykłe płótno.
// Logika jest w walka.js. Tu tylko obraz: niczego w stanie gry nie zmieniamy poza kolejką śladów.

import { zrobRozdarcia } from './rozdarcie.js'; import { zrobRane, zrobPrzejscia, RANA } from './rana.js'; import { zrobKrag, OTWOR_KREGU } from './krag.js';
import { ARKUSZE_ATI, zaladujAti } from './arkuszeAti.js';   // v523: arkusze Atiego (Tura 1)
import { opcje } from './opcje.js';
import { zrobMgle } from './mgla.js';
import { zrobSkaze } from './skaza-obraz.js';
import { rysownikEch } from './echa-obraz.js';   // v624
import { rysownikWyborow } from './wybory-obraz.js';   // v625
import { klatkaKlatwy, zrobKlatwe } from './klatwa-obraz.js';
import { zrobRzeczyZiemi } from './rzeczy-ziemia.js';   // v791: pochodnia i krąg soli
import { klatkaRzutu, klatkaGestu, GEST, zrobEfektyUm } from './um-efekty.js';   // v681: gesty i efekty umiejętności, rzuty
import { zrobSmugiCiec } from './smugi-ciec.js';   // v742
import { zrobSzarze } from './szarza-obraz.js';
import { teksturaIskry, zrobIskry } from './iskry-ognia.js';
import { zrobDrogi, naDrodze, odnogaZTraktu } from './drogi.js';
import { zrobSladyBloto, blotoObrazow } from './slady-bloto.js';
import { poleBrzegu, teksturaPola, zrobWodeBagna, zrobNogiBagna, zrobPlamki, odbicieOgnia, posadzBrzeg, zrobOdbicia } from './mokradlo.js';
import { zrobGrunt } from './grunt.js';
import { cialoBohatera, cialoWroga, tonArkusza } from './cialo.js';
import { klatkaRytmu, maRytm } from './rytm.js';   // v725
import { poprawChod } from './chod.js';   // v734
import { zrobNici } from './nic-guslarza.js';   // v735
import { zrobKadr, wzory } from './kadr.js';   // v862
import { zrobPrzeswit, PRZESWIT } from './przeswit.js';   // v654: prześwit w zasłonach wzorców
import { zrobPlomienie } from './plomien.js';
import { zrobOstrzezenia } from './ostrzezenia.js';   // v667
import { etykieta } from './klawisze.js';   // v669
import { pojedynkuje, POJEDYNEK } from './pojedynek.js';   // v594
import { dolaczFlow } from './flow-klatki.js';   // v629
import { dolaczBohFlow } from './boh-flow.js';   // v633
import { zrobKowala } from './kowal.js';
import { zrobWode, zrobTafle, zrobNurt } from './woda.js';
import { zrobRuny } from './runy.js';
import { zrobOpary } from './opary.js';
import { klatkaPol, pomin, POL, taniKolor } from './polowa.js';   // v893
import { zrobKociolBagna, WYWAR } from './kociol-bagno.js';   // v884
import { zrobKolo } from './kolo.js';
import { WNETRZA, naBrukuMiasta, gladka, MIEJSCA_SWIEC, WZORCE, LAWKI, BRZEG_STRUMYKA, BRZEG_JEZIORA, TAFLA, odJeziora, ODNOGI, wWielokacie, punktBudowli, zPodstawy, OBOZ_NOC, GROB_A3, BRUK_MIASTA, ROZDZIAL, WYSPY, strefaChatyWiedzmy, PAL_CUMOWNICZY, KAPLICZKA_POLANY, zderzenia, wMiescie, UJSCIE, WEJSCIE_KOPCA, SZER, WYS, CHATA, OGNISKO, MGLY, DRZEWA, OZDOBY, TOTEMY, RZECZY, MIEJSCA, MIEJSCE_HANDLARZA, BAGNO, glebia, KLADKI, CHATA_WIEDZMY, CHATA_POLANY, wIzbieWiedzmy, DROGA_POLNOC, DROGA_POLNOC_V0, DROGA, odDrogi, DROGA_SZER, LATARNIE, KOPIEC, KAMIEN_RYT, ZAKATKI, BUDOWLE, KURHAN, MIASTO, DETALE, ROMB, swiatPodstawy, OBOZY, ULICE, SCIEZKI, TROPY, TRAKTY_MIASTA, NOC_KURHANU, STRUMYK, STRUMYK_SZER, PROGI, BLOTA, wJeziorze, odStrumyka } from './swiat.js';
import { PODSTAWY } from './podstawy-budowli.js';   // v554: przednie krawędzie murów, przejście bramy
import { REKWIZYTY, OGIEN_KLATEK, OGIEN_FPS, TOTEM_KLATEK, TOTEM_FPS } from './rekwizyty.js';
import { SIAD_WEDR, GORA, PIOLUN, UMIEJETNOSCI, EKWIPUNEK, RZADKOSC, WIR, WEDROWIEC, PRZEDMIOTY, BOHATER, WROGOWIE, KLATWA, MOCNY, CIECIA, TOTEM, LUP, LATARNIA, PORTAL, DOSWIADCZENIE } from './dane.js';
const PORTAL_ZAMYKANIE = PORTAL.zamykanie;
const RYS = ROZDZIAL.rysunek;   // E0.3ag: odcienie i światło rozdziału (rozdzialy/*.js: rysunek), zamiast „czy to Kurhan”
// v523 (Tura 1: „mocniejszy biomeTint na architekturę … Kurhanu”, paleta −20–25% cieplej): na Kurhanie każdy odcień kamienia i drewna przesunięty z sinego w ciepły, brudny szary (R bez zmian, G ×0,95, B ×0,80)
const cieplej = t => ROZDZIAL.id !== 'kurhan' ? t : (Math.round(((t >> 16) & 255) * 0.9) << 16) | (Math.round(((t >> 8) & 255) * 0.84) << 8) | Math.round((t & 255) * 0.66);   // v524 (Sal/Ati: „mocniejsze przyciemnienie i zdjęcie B”, mokry bazalt): było R ×1, G ×0,95, B ×0,80
const WODA = WYSPY.length > 0;   // E0.3al: mapa z wodą między wyspami (dziś Bagno), jak w walka.js; strumyk: STRUMYK.length (dziś Kurhan)
const GROBOWIEC = BUDOWLE.some(b => b.rys === 'grobowiec');   // E0.3ar: czy mapa ma grobowiec (dziś Kurhan): murek, słupki i latarnie przy wejściu
import { KLATKI as KB, ANIMACJE as AB, SKALA as SKALA_B, PATRZY as PATRZY_B } from './klatki-bohatera.js';
import { KLATKI as KW, ANIMACJE as AW } from './klatki-bohatera-wielki.js';
import { PRZESUNIECIE as PRZ_B } from './srodki-bohatera.js';   // Jozz, 28 XI: tułów nad cieniem w każdej animacji
import { WROGOWIE_FILM as WF0 } from './klatki-wrogow.js';
import { KOPIEC_FILM } from './klatki-kopca.js';
import { przygotujKrypte } from './rysuj-krypte.js';
const WROGOWIE_FILM = { ...WF0, ...KOPIEC_FILM };   // rozdział 4: potwory kopca z pasków Atiego
import * as KH from './klatki-handlarza.js';
import * as O from './obrazki.js';
import { DZIEN, klimatRozdzialu, ileDnia, zrobKlimat, pozaNapisem, uniformyKlimatu, KLIMAT_NAGLOWEK, KLIMAT_GLSL } from './klimat.js';   // v844
import { cienNaWodzie, odbicieSwiatla, zrobRzeke } from './klimat-woda.js';   // v845
import { cienPodstaw, plamyLasu } from './klimat-teren.js';   // v846
import { zrobMiejsca } from './klimat-miejsca.js';   // v848
import { maLatarnie, kosztUniku, oslonaOgnia, WEDR_BOSS, POSLANIA, OBOZ, WYPAD, wStrumyku, POSLANIE_SEN_CZAS, POSLANIE_WSTAN_CZAS, COMBO_CZASY, SIADANIE_Z_OGNIA, WSTAWANIE_Z_OGNIA, SIADANIE_NA_LAWCE, miejsceCzeka } from './walka.js';
// v592: arkusze z filmów Sala (narzedzia/bohater/klatki_z_flow.py). x, y: lewy górny róg klatki w świecie przy kłodzie, z której zrobiono klatkę startową;
// srX, srY: gdzie na tej kłodzie siedzi (LAWKI siad), stX, stY: gdzie względem tego stoi w pierwszej klatce; tempo: klatki pętli na sekundę
const FILM_KLODY = {
  tyl: { cw: 266, ch: 343, kol: 8, siad: 28, petla: 13, x: 1365.47, y: 1300, skala: 0.33223, srX: 1401, srY: 1399, stX: 11, stY: -2, tempo: 8 },
  ziemia: { cw: 266, ch: 343, kol: 8, siad: 28, petla: 13, skala: 0.33223, tempo: 8, czas: 1.4, obrot: 0.1 },   // v724: ten sam film z dorysowaną stopą (narzedzia/bohater/przyklek_tyl.py): klęka przy ognisku bez kłody
  przod: { cw: 266, ch: 308, kol: 8, siad: 24, petla: 18, x: 1533.84, y: 1240.47, skala: 0.33223, srX: 1580, srY: 1320, stX: -8, stY: 18, tempo: 6 },
};
const mieszajKolor = (a, b, t) => { const m = (x, y) => Math.round(x + (y - x) * t); return (m(a >> 16, b >> 16) << 16) | (m((a >> 8) & 255, (b >> 8) & 255) << 8) | m(a & 255, b & 255); };

const TAU = Math.PI * 2;
const PERSP = 0.62;            // świat widziany z ukosa: pion jest spłaszczony
const OB = 0x0b0a09;           // kolor obrysu
const ogr = (v, a, b) => Math.max(a, Math.min(b, v));
const losuj = (a, b) => a + Math.random() * (b - a);

const CIECIE_WYS = { ghul: 17, kolos: 30, wiedzma: 17, rycerz: 32, bestia: 17, topielec: 17, czarownica: 55, pelzacz: 20, utopiec: 22, umarlak: 17, posag: 30, upior: 17, szermierz: 18, wedrowiec: 18, woskowy: 24, calunnik: 20, zebozer: 14, bosakowiec: 22 };   // na jakiej wysokości miecz przecina ciało wroga
// Potwory z filmów Przemka (narzedzia/wytnij-z-filmow.py): ghul ma 72 jednostki wzrostu, kolos 165.
const FILM_WROGA = {
  ghul: { ciecie: 30, droga: 75, smierc: 1.0, trafienie: 0.3, oko: { x: 30, y: -62 }, cien: 3.6 },    // droga: ile jednostek na pełny cykl chodu
  kolos: { ciecie: 70, droga: 100, smierc: 1.5, trafienie: 0.35, oko: { x: 72, y: -130 }, cien: 3.6 },
  wiedzma: { ciecie: 45, droga: 50, smierc: 1.5, kaluza: 0.55, trafienie: 0.35, oko: { x: 28, y: -86 }, cien: 3.2 },
  topielec: { ciecie: 40, droga: 90, smierc: 1.6, trafienie: 0.3, oko: { x: 16, y: -82 }, cien: 3.4 },   // z filmów Patryka (27 XI 21:30); chód brodzący, dwa kroki na cykl
  utopiec: { ciecie: 50, droga: 80, smierc: 2.2, trafienie: 0.35, oko: { x: 20, y: -100 }, cien: 4.4 },   // stary topielec z 26 XI jako elita (27 XI)
  pelzacz: { ciecie: 22, droga: 120, smierc: 1.4, trafienie: 0.35, oko: { x: 50, y: -46 }, cien: 4.2 },   // z filmów Przemka (26 XI), na bagnie od 27 XI 22:40
  czarownica: { ciecie: 55, droga: 80, smierc: 2, trafienie: 0.4, oko: { x: 8, y: -108 }, cien: 3.0 },   // wiedźma, boss bagna, z filmów Patryka (27 XI 21:58); nie umiera, klęka
  bestia: { ciecie: 32, droga: 330, smierc: 1.4, trafienie: 0.3, oko: { x: 48, y: -66 }, cien: 3.0 },   // czworonożny skoczek z filmów Patryka (26 XI)
  umarlak: { ciecie: 34, droga: 70, smierc: 1.2, trafienie: 0.3, oko: { x: 26, y: -69 }, cien: 3.4 },   // v232: potwory Kurhanu z filmów Patryka (2 XII)
  posag: { ciecie: 66, droga: 110, smierc: 1.6, trafienie: 0.35, oko: { x: 40, y: -132 }, cien: 3.4 },
  upior: { ciecie: 40, droga: 60, smierc: 1.4, trafienie: 0.3, oko: { x: 30, y: -80 }, cien: 2.6 },
  szermierz: { ciecie: 40, droga: 120, smierc: 1.5, trafienie: 0.3, oko: { x: 22, y: -78 }, cien: 3.2 },
  wedrowiec: { ciecie: 40, droga: 95, smierc: 1.6, trafienie: 0.3, oko: { x: 12, y: -80 }, cien: 3.2 },   // v240: wędrowiec (boss nocy 4; towarzysz rysowany rysujWedrowca)
  woskowy: { ciecie: 48, droga: 85, smierc: 1.3, trafienie: 0.3, oko: { x: 20, y: -80 }, cien: 3.8 },   // rozdział 4 (paski Atiego, 5 XII)
  calunnik: { ciecie: 46, droga: 90, smierc: 1.3, trafienie: 0.3, oko: { x: 18, y: -84 }, cien: 3.2 },
  zebozer: { ciecie: 28, droga: 120, smierc: 1.1, trafienie: 0.3, oko: { x: 40, y: -52 }, cien: 3.8 },
  bosakowiec: { ciecie: 50, droga: 95, smierc: 1.4, trafienie: 0.3, oko: { x: 16, y: -90 }, cien: 3.4 },
  rycerz: { ciecie: 75, droga: 420, drogaChod: 190, smierc: 2.6, trafienie: 0.5, oko: { x: 6, y: -128 }, cien: 2.6 },   // boss z filmów Patryka (25 XI wieczorem); droga 420: lista chodu to 6 s filmu (ok. 6 kroków), przy 70 nogi przebierały 6 razy za szybko   // wiedźma z filmów Patryka (25 XI); bez obrazu rysowana jak ghul
};

export function przygotujRysowanie(cv, obrazChaty, { wymusProcesor = false, obrazBohatera = null, obrazBohateraWielki = null, bohater = 'gemini', obrazyWrogow = {}, obrazBezDachu = null, obrazDrzwi = null, obrazRekwizytow = null, obrazZiemi = null, obrazDrogi = null, obrazKaflaDrogi = null, obrazKartki = null, obrazHandlarza = null, obrazWody = null, obrazKladki = null, obrazPortaluZiemi = null, obrazPortaluSzczeliny = null, obrazyKurhanu = {}, obrazyVfx = {} } = {}) {
  const P = window.PIXI; taniKolor(P);
  const renderer = P.autoDetectRenderer({
    view: cv, width: innerWidth, height: innerHeight, resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true,
    backgroundColor: 0x07080b, antialias: false, powerPreference: 'high-performance', forceCanvas: wymusProcesor,
  });
  const karta = renderer.type === P.RENDERER_TYPE.WEBGL;
  if (!karta) renderer.resolution = 1;          // bez karty liczy procesor: mniej pikseli
  // v696 (Sal 24 XII: „czułem opóźnienia”; na nagraniu zacięcia 100–130 ms przy pierwszym Wirze, Cieniu i ciosach): Pixi co 10 s wyrzuca z karty graficznej
  // każdy arkusz nieużywany przez 3600 klatek (60 s, a przy 144 Hz 25 s), więc efekt po minucie przerwy wgrywał się od nowa w środku walki.
  // Teraz arkusze zostają, a dopiero po przekroczeniu PAMIEC_KARTY znikają te najdawniej używane (co najmniej minutę temu), po jednym na sprawdzenie.
  const PAMIEC_KARTY = 1400e6, rozmiarTx = t => t.realWidth * t.realHeight * 4 * (t.mipmap ? 1.33 : 1);
  if (karta && renderer.textureGC) {
    const gc = renderer.textureGC, naKarcie = () => renderer.texture.managedTextures.filter(t => t && t.resource);
    gc.run = () => {
      const l = naKarcie(); let suma = 0; for (const t of l) suma += rozmiarTx(t);
      // v780: dawny bohater widać tylko, zanim dojdą nowe arkusze, więc zwalnia miejsce po chwili (gdyby był jednak potrzebny, wgra się znowu)
      const st = l.find(t => t.dawny && gc.count - t.touched > 900); if (st) { renderer.texture.destroyTexture(st); return; }
      if (suma < PAMIEC_KARTY) return;
      let naj = null; for (const t of l) if (gc.count - t.touched > 3600 && (!naj || t.touched < naj.touched)) naj = t;
      if (naj) renderer.texture.destroyTexture(naj);
    };
    window.__tekstury = () => { const l = naKarcie(); return { ile: l.length, mb: Math.round(l.reduce((a, t) => a + rozmiarTx(t), 0) / 1e6) }; };   // do testów
  }
  const lekko = !karta;                          // bez karty: bez deszczu, kreskowania i winiety
  const tx = c => new P.Texture(new P.BaseTexture(c));

  // ---------- fale z kodu (30 XI, Patryk: efekty z samego kodu; „lecimy” na cztery kolejne) ----------
  // Jeden shader na całej scenie wygina obraz: do 4 fal naraz (pierścień albo łuk po ziemi, brzeg rozszczepia kolory i świeci),
  // do 6 „bąbli” falującego powietrza (ręka przy klątwie, kule wiedźmy w locie) i falowanie całego ekranu (przemiana bossa).
  // Fale: klątwa (fiolet), parowanie (krótki ciepły błysk), mocny cios (łuk wzdłuż cięcia), kula wiedźmy (mały wybuch),
  // przemiana rycerza i wrzask wiedźmy (pomarańczowa fala i drżący ekran). Filtr włącza się tylko wtedy, gdy coś faluje.
  // Tylko komputer z kartą graficzną; na telefonie i bez karty jak było. ?bezfali: jak przed 30 XI (do porównania).
  const dotykRys = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
  const FALA_GLSL = `
precision highp float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform vec4 inputSize; uniform vec4 inputClamp; uniform vec4 outputFrame;
uniform vec4 uFale[4];
uniform vec4 uFaleS[4];
uniform vec3 uFaleK[4];
uniform vec4 uBable[6];
uniform vec2 uEkran;
uniform float uPersp; uniform float uCzas;
void main() {
  vec2 p = vTextureCoord * inputSize.xy + outputFrame.xy;
  vec2 q = p, rozs = vec2(0.0);
  vec3 dodaj = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 f = uFale[i], s = uFaleS[i];
    if (s.x <= 0.0) continue;
    vec2 d = p - f.xy; d.y /= uPersp;
    float dl = length(d), x = (dl - f.z) / f.w;
    if (abs(x) < 1.0 && dl > 0.5) {
      float m = 1.0 - x * x;
      if (s.w < 3.2) { float a = mod(atan(d.y, d.x) - s.z + 3.14159, 6.28318) - 3.14159; m *= clamp((s.w - abs(a)) / 0.35, 0.0, 1.0); }
      vec2 k = d / dl; k.y *= uPersp;
      float o = sin(x * 3.14159) * m * s.x;
      q -= k * o; rozs += k * o; dodaj += uFaleK[i] * m * m * s.y;
    }
  }
  for (int i = 0; i < 6; i++) {
    vec4 bb = uBable[i];
    if (bb.w <= 0.0) continue;
    float m = 1.0 - length(p - bb.xy) / bb.z;
    if (m > 0.0) q += vec2(sin(p.y * 0.11 + uCzas * 21.0 + float(i)), cos(p.x * 0.09 + uCzas * 17.0) * 0.6) * bb.w * m * m;
  }
  if (uEkran.x > 0.0) q += vec2(sin(p.y * 0.035 + uEkran.y * 9.0), sin(p.x * 0.03 + uEkran.y * 7.0) * 0.7) * uEkran.x;
  vec2 uv = clamp((q - outputFrame.xy) * inputSize.zw, inputClamp.xy, inputClamp.zw);
  vec4 c = texture2D(uSampler, uv);
  if (dot(rozs, rozs) > 0.0) {
    vec2 r = rozs * 0.12 * inputSize.zw;   // v561: było 0.35, przy jasnej smudze ciosu robiła się tęczowa plama
    c.r = texture2D(uSampler, clamp(uv + r, inputClamp.xy, inputClamp.zw)).r;
    c.b = texture2D(uSampler, clamp(uv - r, inputClamp.xy, inputClamp.zw)).b;
  }
  c.rgb += dodaj * c.a;
  gl_FragColor = c;
}`;
  // ---------- obróbka obrazu jak w filmie (v167, 30 XI, Patryk: gra „za zwykła”, tylko komputer) ----------
  // Jeden shader na końcu, zawsze włączony na karcie graficznej. Po kolei: poświata wokół jasnych miejsc (ogień, pochodnie, iskry,
  // klątwa) z 16 próbek na dwóch kręgach; wspólny kolor: cienie chłodne, sino-zielone, światła ciepłe, lekko mniej nasycone,
  // z łagodnym S kontrastu; przy brzegach kadru lekkie rozszczepienie kolorów i przyciemnienie; ziarno jak na taśmie.
  // ?bezobrobki: jak przed v167 (do porównania).
  const KLIMAT = karta && !lekko ? klimatRozdzialu(ROZDZIAL) : null;   // v844: nocny klimat lokacji (klimat.js)
  const OBROBKA_GLSL = `
precision highp float;
varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform vec4 inputSize; uniform vec4 inputClamp; uniform vec4 outputFrame;
uniform float uCzas; uniform float uPoswiata; uniform float uNoc; uniform float uRozdz; uniform float uTusz;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
${KLIMAT ? KLIMAT_NAGLOWEK + 'float sumaL = 0.0;' : ''}
vec3 jasne(vec2 uv) { vec3 c = texture2D(uSampler, clamp(uv, inputClamp.xy, inputClamp.zw)).rgb; ${KLIMAT ? 'sumaL += dot(c, vec3(0.299, 0.587, 0.114));' : ''} float l = max(c.r, max(c.g, c.b)), n = l - min(c.r, min(c.g, c.b)); return c * smoothstep(0.5, 0.9, l) * smoothstep(0.18, 0.5, n); }   // świeci to, co jasne i barwne (ogień, klątwa), nie biały śnieg
void main() {
  vec2 uv = vTextureCoord;
  vec2 ekr = (vTextureCoord * inputSize.xy + outputFrame.xy) / max(vec2(1.0), outputFrame.zw);   // 0..1 na ekranie
  vec2 odS = ekr - 0.5; float r2 = dot(odS, odS);
  vec2 px = inputSize.zw * uRozdz;
  // rozszczepienie kolorów rośnie ku brzegom (w środku zero)
  vec4 c = texture2D(uSampler, uv);
${ROZDZIAL.id === 'kurhan' ? `  // v897 (Sal: „to wszystko niewyraźne”): Kurhan bez rozszczepienia kolorów przy brzegach, a rysunek wyostrzony, bo malunki miejsc są na zbliżeniu rozciągnięte 1,2–1,5 raza
  vec3 sN = vec3(0.0); for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708 + 0.7854; sN += texture2D(uSampler, clamp(uv + vec2(cos(a), sin(a)) * px * 1.5, inputClamp.xy, inputClamp.zw)).rgb; }
  c.rgb = clamp(c.rgb + clamp((c.rgb - sN * 0.25) * 0.85, -0.07, 0.06), 0.0, 1.0);
` : `  vec2 rz = odS * r2 * 3.0 * px * 2.0;
  c.r = texture2D(uSampler, clamp(uv + rz, inputClamp.xy, inputClamp.zw)).r;
  c.b = texture2D(uSampler, clamp(uv - rz, inputClamp.xy, inputClamp.zw)).b;
`}  // poświata
  vec3 bl = vec3(0.0);
${ROZDZIAL.id === 'kurhan' ? `  // v878 (Sal: „odbija jakimś czarnym przy ogniu”): Kurhan bez poświaty z ekranu. Jej próbki robiły kopie płomienia i siatkę kropek, a jasny ogień przyciemniał tło dookoła siebie.
  // Blask daje teraz miękka plama przy każdym ogniu (plomien.js), a średnia okolicy nie liczy rzeczy dużo jaśniejszych ani ciemniejszych od piksela.
  float l0 = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  ${KLIMAT ? 'for (int i = 0; i < 16; i++) { float q = sqrt((float(i) + 0.5) / 16.0), a = float(i) * 2.399963; vec3 j = texture2D(uSampler, clamp(uv + vec2(cos(a), sin(a)) * px * q * 26.0, inputClamp.xy, inputClamp.zw)).rgb; sumaL += clamp(dot(j, vec3(0.299, 0.587, 0.114)), l0 - 0.16, l0 + 0.07); }' : ''}
` : ROZDZIAL.id === 'bagno' ? `  // v891: Bagno tak jak Kurhan, bez poświaty z ekranu: próbki robiły dookoła latarni chaty blade kopie ich szybek. Blask daje miękka plama przy świetle.
  ${KLIMAT ? 'for (int i = 0; i < 16; i++) { float q = sqrt((float(i) + 0.5) / 16.0), a = float(i) * 2.399963; sumaL += dot(texture2D(uSampler, clamp(uv + vec2(cos(a), sin(a)) * px * q * 19.0, inputClamp.xy, inputClamp.zw)).rgb, vec3(0.299, 0.587, 0.114)); }' : ''}
` : `  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7854 + 0.39;
    vec2 k = vec2(cos(a), sin(a));
    bl += jasne(uv + k * px * 7.0) * 0.6 + jasne(uv + k * px * 18.0) * 0.4;
  }
  bl /= 8.0;
`}  c.rgb = min(c.rgb + bl * uPoswiata * 1.6, vec3(1.0));
  // kolor
  float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  c.rgb = mix(vec3(l), c.rgb, 0.93);
  vec3 cien = vec3(0.92, 0.98, 1.05), swiatlo = vec3(1.06, 1.0, 0.9);
  c.rgb *= mix(mix(vec3(1.0), cien, uNoc), swiatlo, smoothstep(0.25, 0.8, l));
  c.rgb = clamp(c.rgb, 0.0, 1.0); c.rgb = mix(c.rgb, c.rgb * c.rgb * (3.0 - 2.0 * c.rgb), 0.3);
  // v718 (tusz i żar): przy ładowaniu Klątwy świat traci barwy i ciemnieje jak atrament, zostaje tylko fiolet klątwy
  if (uTusz > 0.001) { float lt = dot(c.rgb, vec3(0.299, 0.587, 0.114)), fiol = smoothstep(0.03, 0.16, min(c.r, c.b) - c.g); vec3 szary = lt * vec3(0.8, 0.78, 0.88) * (0.62 + 0.38 * smoothstep(0.2, 0.7, lt)); c.rgb = mix(c.rgb, szary, uTusz * (1.0 - fiol)); }
${KLIMAT ? 'float tlo = sumaL / 16.0;' + KLIMAT_GLSL : ''}
  // brzegi i ziarno
  c.rgb *= 1.0 - smoothstep(0.12, 0.5, r2) * 0.18;
  c.rgb += (hash(ekr * 731.0 + fract(uCzas * 7.13)) - 0.5) * ${ROZDZIAL.id === 'kurhan' ? '0.018' : '0.045'};
  gl_FragColor = vec4(clamp(c.rgb, 0.0, 1.0), c.a);
}`;
  let obrobkaF = null;
  if (karta && !new URLSearchParams(location.search).has('bezobrobki')) {
    try {
      obrobkaF = new P.Filter(undefined, OBROBKA_GLSL, { uCzas: 0, uPoswiata: 0.9, uNoc: 1, uRozdz: 1, uTusz: 0, ...(KLIMAT ? uniformyKlimatu(KLIMAT) : {}) });
      obrobkaF.resolution = renderer.resolution; obrobkaF.padding = 0;
    } catch (e) { obrobkaF = null; }
  }
  let falaF = null;
  if (karta && !dotykRys && !new URLSearchParams(location.search).has('bezfali')) {
    try {
      falaF = new P.Filter(undefined, FALA_GLSL, { uFale: new Float32Array(16), uFaleS: new Float32Array(16), uFaleK: new Float32Array(12), uBable: new Float32Array(24), uEkran: new Float32Array(2), uPersp: PERSP, uCzas: 0 });
      falaF.resolution = renderer.resolution; falaF.padding = 0;
    } catch (e) { falaF = null; }
  }
  // fala: x, y w świecie; r0 → r1 promień, szer0 → szer1 szerokość pierścienia, sila (px wygięcia), blask, kolor [r, g, b], luk: połowa łuku (bez: pełny pierścień)
  const fale = [];
  const KOLOR_FALI = { wir: [0.3, 0.42, 0.2], klatwa: [0.2, 0.13, 0.3], parowanie: [1.0, 0.85, 0.5], cios: [0.9, 0.8, 0.6], kula: [0.6, 0.3, 1.0], krwista: [0.9, 0.25, 0.3], ognik: [0.35, 0.8, 0.3], przemiana: [1.0, 0.45, 0.15] };
  const fala = (o) => { if (falaF) fale.push({ t: 0, szer0: 28, szer1: 70, blask: 0.35, ...o }); };
  let ekranFala = 0, ostatniCios = null, falaAktywna = false;

  // ---------- maska chaty ----------
  // Bohater jest „za chatą” tylko wtedy, gdy jego tułów wypada na nieprzezroczysty piksel obrazu chaty.
  // Wcześniej liczył się prostokąt, więc stojąc obok chaty, przy jej boku, też robił się przezroczysty (Patryk, 24 XI 12:15).
  // Obraz chaty ma też podwórko: ubitą ziemię, cień i płot. Te części idą na ziemię, pod postacie;
  // nad bohaterem (wg głębokości podstawy) zostaje tylko sam dom: dach, ściany, komin, dym, drewno i beczka.
  const calaChata = O.chataWDzien(obrazChaty);
  const DOM = [[158, 0], [951, 0], [951, 300], [862, 300], [862, 585], [850, 600], [800, 672], [795, 692], [158, 692]];
  // wycina z obrazu kolejne wielokąty: [punkty, true] zostawia tylko środek, [punkty, false] wycina środek
  const wytnij = (obraz, ...ksztalty) => {
    const c = document.createElement('canvas'); c.width = obraz.width; c.height = obraz.height;
    const g = c.getContext('2d'); g.drawImage(obraz, 0, 0);
    for (const [pkt, zostaw] of ksztalty) {
      g.globalCompositeOperation = zostaw ? 'destination-in' : 'destination-out';
      g.beginPath(); pkt.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
    }
    return c;
  };
  const plotnoChaty = wytnij(calaChata, [DOM, true]), plotnoPodworka = wytnij(calaChata, [DOM, false]);
  // Chata bez dachu (jak w Tibii, docs/chata.md): ten sam kadr co chata. Gdy bohater jest w izbie, dom z dachem gaśnie,
  // a w jego miejscu jest izba. Podłoga, tylna i lewa ściana leżą pod postaciami; przednia ściana (do wysokości piersi),
  // skrzydło drzwi, drewno i kamienna prawa ściana stoją przed bohaterem, który jest w środku.
  // Polana #10 (Sal 18 XII 11:53, zrzut z zaznaczeniem): górna krawędź przedniej ściany szła poziomo (540 i 558), a czarna belka na szczycie
  // ściany idzie skosem, więc między nimi zostawał klin podłogi w warstwie przedniej, oświetlony inaczej niż reszta podłogi: „ucięty pasek”.
  // Teraz krawędź idzie po górze czarnej belki, skrzydła drzwi i słupka (zmierzone na obrazie bez dachu).
  const PRZOD = [[150, 540], [230, 541], [280, 545], [392, 556], [404, 537], [405, 515], [425, 514], [428, 514], [428, 700], [503, 700], [503, 527], [525, 527], [525, 566],
    [600, 574], [650, 578], [700, 580], [740, 552], [740, 360], [951, 360], [951, 951], [150, 951]];
  const bezDachu = obrazBezDachu && !CHATA.wz ? O.chataWDzien(obrazBezDachu, true) : null;
  let maskaChaty = null;
  try {
    const d = plotnoChaty.getContext('2d').getImageData(0, 0, plotnoChaty.width, plotnoChaty.height).data;
    maskaChaty = new Uint8Array((plotnoChaty.width >> 2) * (plotnoChaty.height >> 2));
    for (let y = 0; y < plotnoChaty.height >> 2; y++) for (let x = 0; x < plotnoChaty.width >> 2; x++)
      maskaChaty[y * (plotnoChaty.width >> 2) + x] = d[((y * 4 + 2) * plotnoChaty.width + x * 4 + 2) * 4 + 3] > 128 ? 1 : 0;
  } catch (e) { /* bez maski: zostaje prostokąt */ }
  const chataZaslania = (x, y) => {
    if (CHATA.wz) return false;   // v587: chata z wzorca sama blednie, gdy bohater stoi za nią
    const ix = (x - CHATA.x) / CHATA.skala, iy = (y - CHATA.y) / CHATA.skala;
    if (ix < 0 || iy < 0 || ix >= plotnoChaty.width || iy >= 692) return false;
    if (!maskaChaty) return ix > 140 && ix < 880 && iy > 120;
    return maskaChaty[(iy >> 2) * (plotnoChaty.width >> 2) + (ix >> 2)] === 1;
  };

  // ---------- tekstury ----------
  // Rysunki z arkuszy Przemka (narzedzia/wytnij-z-arkuszy.py): drzewa, kępy, krew, ognisko. Bez nich jak dotąd.
  // v862: Texture.from i BaseTexture.from w Pixi robiły z jednego pliku dwa osobne obrazki na karcie, jeśli ten drugi był pierwszy: podwójna pamięć, podwójne wgrywanie,
  // a wygładzanie trafiało na ten nieużywany. Texture.from zawołane tu na początku zapisuje jeden wspólny.
  if (RYS.gladkie) for (const im of Object.values(obrazyKurhanu)) if (im instanceof HTMLImageElement) P.Texture.from(im);
  if (RYS.gladkie) for (const n of RYS.gladkie) { const im = obrazyKurhanu[n]; if (im) P.Texture.from(im).baseTexture.mipmap = P.MIPMAP_MODES.ON; }   // v860: mocno zmniejszone krzaki, pniaki, kamienie i sprzęty bez ziarna
  let R = null;
  if (obrazRekwizytow) {
    const baza = new P.BaseTexture(obrazRekwizytow); baza.mipmap = P.MIPMAP_MODES.ON; R = {};
    for (const n in REKWIZYTY) { const f = REKWIZYTY[n]; R[n] = { ...f, t: new P.Texture(baza, new P.Rectangle(f.x, f.y, f.w, f.h)) }; }
    // v901 (Paczka 1, uwaga Atiego): stary komiksowy pniak z jasnym brzegiem ustępuje na Kurhanie malowanemu; rozmiar i miejsce bez zmian
    if (ROZDZIAL.id === 'kurhan' && obrazyKurhanu['k-korzen']) { const im = obrazyKurhanu['k-korzen']; R.pien = { x: 0, y: 0, w: im.width, h: im.height, ax: 0.5, ay: 0.89, malowany: true, t: P.Texture.from(im) }; }
    // Polana P3 (Sal 18 XII): 8 wysokich kęp trawy Sala w jednym rzędzie (grafika/trawa-wysoka.webp, wycięte z trawa.png w skali 0,4): [x, y, w, h, ax, ay], podstawa kępy w (ax, ay)
    if (obrazyKurhanu.trawaWysoka) { const bt = P.BaseTexture.from(obrazyKurhanu.trawaWysoka); bt.mipmap = P.MIPMAP_MODES.ON;
      [[0, 0, 123, 272, 0.47, 0.964], [127, 0, 174, 230, 0.501, 0.958], [305, 0, 126, 284, 0.517, 0.961], [435, 0, 166, 256, 0.563, 0.959], [605, 0, 140, 226, 0.488, 0.962], [749, 0, 130, 271, 0.44, 0.964], [883, 0, 119, 244, 0.506, 0.963], [1006, 0, 138, 255, 0.5, 0.959]]
        .forEach(([x, y, w, h, ax, ay], i) => { R['trawa_w' + i] = { x, y, w, h, ax, ay, t: new P.Texture(bt, new P.Rectangle(x, y, w, h)) }; }); }
    // v224: martwe drzewa Kurhanu od Ati (arkusz 3×2, grafika/kurhan/drzewa.webp): kd_0…kd_5, podstawa pnia na dole komórki
    // v523 (Sal: „zdjąć kanał B … w stronę zgniłej oliwki / mokrego brązu”): Kurhan bierze przemalowaną kopię arkusza (drzewa-oliwka.webp, jasność ze starego, kolor torf→brąz→oliwka, światła ściśnięte)
    const arkKd = obrazyKurhanu['drzewa-oliwka'] || obrazyKurhanu.drzewa;
    if (arkKd) { const bk = P.BaseTexture.from(arkKd);
      [[71, 17, 369, 479, 0.498], [605, 16, 325, 480, 0.471], [1110, 16, 340, 480, 0.547], [41, 528, 429, 480, 0.27], [565, 528, 406, 480, 0.481], [1078, 528, 404, 480, 0.524]]   // v231: drzewa v2 od Atiego (pochylone bez wiszących korzeni, pień przy ziemi z lewej)
        .forEach(([x, y, w, h, ax], i) => { R[`kd_${i}`] = { x, y, w, h, ax, ay: 0.97, t: new P.Texture(bk, new P.Rectangle(x, y, w, h)) }; }); }
    // v553 (Sal: „wybierz z naszych grafik drzewa do Kurhanu i wtop je”): las-* z narzedzia/plac/drzewa.py (kora, mech i korzenie pod wzory A1/B7/B8)
    for (const [n, ax, ay, zr = n] of [['las-dab', 0.48, 0.862, 'las-dab6'],   // v872: malowane drzewa Sala i Atiego pod starymi nazwami
       ['las-suchy', 0.5, 0.87], ['las-mech', 0.495, 0.87], ['las-wierzba', 0.5, 0.87], ['las-olcha', 0.62, 0.87], ['las-swierk', 0.514, 0.905, 'las-swierk6'], ['las-zlamany', 0.45, 0.93], ['las-zlamany2', 0.46, 0.93], ['las-osmalony', 0.534, 0.87], ['las-kikut', 0.547, 0.95]]) {
      const im = obrazyKurhanu[zr]; if (!im) continue;
      const bt = P.BaseTexture.from(im); bt.mipmap = P.MIPMAP_MODES.ON;
      R[n] = { x: 0, y: 0, w: im.width, h: im.height, ax, ay, mal: zr !== n, t: new P.Texture(bt) };
    }
  }
  const rysunek = (n, x, y, szer, lustro) => {         // sprite rysunku z arkusza, postawiony podstawą w (x, y), szeroki na szer
    const f = R[n], sp = new P.Sprite(f.t); sp.anchor.set(f.ax, f.ay); sp.position.set(x, y);
    const k = szer / f.w; sp.scale.set(lustro ? -k : k, k); return sp;
  };
  // E0.3as: jedna droga łukiem w jednym obrazie (v197: bez rozwidlenia na północ); na mapie z miastem (dziś Kurhan) droga idzie kaflami niżej
  const PAS_DROGI = karta && RYS.droga && RYS.droga.pas && obrazKaflaDrogi && obrazyKurhanu[RYS.droga.pas.rys] || null;   // v560: błoto z koleinami i kałużami (drogi.js); bez karty graficznej zostają kafle
  const DROGI = MIASTO || PAS_DROGI ? null : { c: O.obrazDrogi(obrazDrogi, obrazKaflaDrogi), x: O.RAMKA_DROGI.x, y: O.RAMKA_DROGI.y };
  // v253: droga Kurhanu biegnie od karawany przez miasto do grobowca i kamienia. Jedno płótno miałoby 4,8 × 3,7 tys. pikseli
  // (ponad limit tekstur starszych telefonów, 4096, i 70 MB pamięci), więc rysujemy ją kaflami 1024 z zakładką na rozmycia,
  // tylko tam, gdzie biegnie. W mieście droga jest główną ulicą (Ati i Patryk 14:47: wydeptany pas z koleinami) i gaśnie dopiero na rynku.
  const kafleDrogi = [];
  if (MIASTO && !PAS_DROGI) {   // E0.3as: droga kaflami przez mapę z miastem (dziś Kurhan); w murach gaśnie, tam jest bruk
    const R = O.RAMKA_DROGI, K = 1024, Z = 80, S = O.SKALA_DROGI, m = 170;
    const romb = [[0.01, 0.01], [0.99, 0.01], [0.99, 0.99], [0.01, 0.99]].map(([u, v]) => ROMB.pt(u, v));   // v259 (Patryk 18:48: „droga jak za miastem, a w mieście?”): polna droga gaśnie w bramach, w murach jest brukowana ulica (było: gasła dopiero na rynku)
    const X0 = Math.floor(R.x), Y0 = Math.floor(R.y);
    for (let y0 = Y0; y0 < R.y + R.h; y0 += K) for (let x0 = X0; x0 < R.x + R.w; x0 += K) {
      const w = Math.min(K, Math.ceil(R.x + R.w - x0)), h = Math.min(K, Math.ceil(R.y + R.h - y0));
      if (!DROGA.some(p => p.x > x0 - m && p.x < x0 + w + m && p.y > y0 - m && p.y < y0 + h + m)) continue;
      const ramka = { x: x0 - Z, y: y0 - Z, w: w + 2 * Z, h: h + 2 * Z };
      const kafelPolny = obrazKaflaDrogi || obrazyKurhanu['sciezka-lesna'];   // K3a: nowy ciemny błotnisty trakt od Sala (droga-k3a.png) zamiast wyblakłej ścieżki
      const c = kafelPolny ? O.obrazDrogi(null, kafelPolny, undefined, undefined, undefined, undefined, undefined, undefined, { ramka, poszarpana: true, wlasneBrzegi: true }) : O.obrazDrogi(obrazDrogi, obrazKaflaDrogi, undefined, undefined, undefined, undefined, undefined, undefined, { ramka });
      const g = c.getContext('2d'), pk = (p) => [(p.x - ramka.x) / S, (p.y - ramka.y) / S];
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.filter = `blur(${Math.round(18 / S)}px)`; g.beginPath();   // v263: płótno drogi zostaje ze skalą i przesunięciem z obrazDrogi, więc romb wycinało się nie tam (łuk drogi na rynku)
      romb.forEach((p, i) => { const [x, y] = pk(p); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.restore();
      const wyn = O.plotno(w / S, h / S); wyn.getContext('2d').drawImage(c, -Z / S, -Z / S);
      kafleDrogi.push({ c: wyn, x: x0, y: y0 });
    }
  }
  const T = {
    ziemia: tx(O.kafelZiemi()), plamy: tx(O.plamyZiemi()), droga: DROGI ? tx(DROGI.c) : P.Texture.EMPTY,
    drzewa: [0, 1, 2, 3].map(w => { const d = O.obrazDrzewa(w); return { t: tx(d.canvas), ax: d.ox / d.w, ay: d.oy / d.h }; }),
    chata: tx(plotnoChaty), podworko: tx(plotnoPodworka),
    cien: tx(O.cien()), kreski: tx(O.kreskowanie()), mgla: [0, 1, 2].map(w => tx(O.mgielka(w))),
    stempel: tx(O.kolo(256, [[0, 'rgba(0,0,0,1)'], [0.45, 'rgba(0,0,0,0.62)'], [1, 'rgba(0,0,0,0)']])),
    // wokół bohatera jaśniej i szerzej (Patryk, 24 XI 14:39: „musi być bardziej rozjaśnione wokół bohatera”): pełne światło do połowy promienia
    stempelBoh: tx(O.kolo(256, [[0, 'rgba(0,0,0,1)'], [0.5, 'rgba(0,0,0,0.92)'], [0.75, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']])),
    cieplo: tx(O.kolo(256, [[0, 'rgba(255,150,70,0.5)'], [0.5, 'rgba(200,90,40,0.18)'], [1, 'rgba(0,0,0,0)']])),
    okoFiolet: tx(O.kolo(64, [[0, 'rgba(214,190,255,1)'], [0.2, 'rgba(140,90,255,0.6)'], [1, 'rgba(0,0,0,0)']])),   // v698: upiór
    okoCzerwone: tx(O.kolo(64, [[0, 'rgba(255,80,60,1)'], [0.22, 'rgba(235,30,30,0.65)'], [1, 'rgba(0,0,0,0)']])),
    okoBursztyn: tx(O.kolo(64, [[0, 'rgba(255,200,80,1)'], [0.22, 'rgba(235,140,20,0.65)'], [1, 'rgba(0,0,0,0)']])),
    maskaWiru: tx(O.kolo(256, [[0, 'rgba(255,255,255,1)'], [0.55, 'rgba(255,255,255,0.85)'], [1, 'rgba(255,255,255,0)']])),
    iskra: tx(O.kolo(32, [[0, 'rgba(255,245,210,1)'], [0.4, 'rgba(255,190,90,0.85)'], [1, 'rgba(0,0,0,0)']])),
    krew: ['#8e1418', '#6d0f12', '#a31b1e'].map(k => tx(O.kropka(32, k))),
  };
  const TEX_CIEN = T.cien;   // dla vfx (tam T to klatki gifa)
  const VT = {};
  const bazyArkuszy = new Map();
  for (const [n, im] of Object.entries(obrazyVfx)) {
    if (im && im.arkusz) { let bt = bazyArkuszy.get(im.arkusz); if (!bt) { bt = P.BaseTexture.from(im.arkusz); bazyArkuszy.set(im.arkusz, bt); }   /* v312: pasek z arkusza */
      const w = im.w / im.k; VT[n] = Array.from({ length: im.k }, (_, i) => new P.Texture(bt, new P.Rectangle(im.x + i * w, im.y, w, im.h))); continue; }
    if (!im) continue; const bt = P.BaseTexture.from(im), m = /-anim(\d*)$/.exec(n), N = m ? +(m[1] || 8) : bt.width === bt.height * 8 ? 8 : 1, w = bt.width / N;
    VT[n] = Array.from({ length: N }, (_, i) => new P.Texture(bt, new P.Rectangle(i * w, 0, w, bt.height)));
  }
  { const im = obrazyVfx['mgla-pelzajaca'];   // v516 (Sal, 19 XII: „mgła pionowo obcięta”): klatki gifa mają ostre boki (alfa do 0,8 przy krawędzi), więc wygaszamy brzegi raz, przy wczytaniu
    if (im && im.arkusz && typeof document !== 'undefined') try {
      const w = im.w / im.k, c = document.createElement('canvas'); c.width = im.w; c.height = im.h; const g = c.getContext('2d');
      g.drawImage(im.arkusz, im.x, im.y, im.w, im.h, 0, 0, im.w, im.h); g.globalCompositeOperation = 'destination-in';
      for (let i = 0; i < im.k; i++) { const gx = g.createLinearGradient(i * w, 0, (i + 1) * w, 0);
        gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(0.28, 'rgba(0,0,0,1)'); gx.addColorStop(0.72, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gx; g.fillRect(i * w, 0, w, im.h); }
      g.globalCompositeOperation = 'destination-in'; const gy = g.createLinearGradient(0, 0, 0, im.h);
      gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(0.2, 'rgba(0,0,0,1)'); gy.addColorStop(0.85, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gy; g.fillRect(0, 0, im.w, im.h);
      const bt = P.BaseTexture.from(c); VT['mgla-pelzajaca'] = Array.from({ length: im.k }, (_, i) => new P.Texture(bt, new P.Rectangle(i * w, 0, w, im.h)));
    } catch (e) { /* zostają klatki z arkusza */ } }
  const atlasy = {};
  for (const [nazwa, wzor, rysuj] of [['ghul', O.GHUL, O.rysujGhula], ['kolos', O.KOLOS, O.rysujKolosa]]) {
    const a = O.atlasWroga(wzor, rysuj), baza = new P.BaseTexture(a.canvas), klatki = [];
    for (let w = 0; w < 8; w++) for (let k = 0; k < wzor.klatki; k++) klatki.push(new P.Texture(baza, new P.Rectangle(k * a.cw, w * a.ch, a.cw, a.ch)));
    // połówki do cięcia na pół: żywa klatka 0 w każdym wierszu i martwe ciało
    const cut = Math.round((wzor.oy - CIECIE_WYS[nazwa]) * O.PX), martwy = tx(O.obrazMartwego(wzor, rysuj)), mb = martwy.baseTexture;
    const polowki = [];
    for (let w = 0; w < 8; w++) polowki.push({ gora: new P.Texture(baza, new P.Rectangle(0, w * a.ch, a.cw, cut)), dol: new P.Texture(baza, new P.Rectangle(0, w * a.ch + cut, a.cw, a.ch - cut)) });
    atlasy[nazwa] = {
      wzor, klatki, martwy, polowki,
      martweGora: new P.Texture(mb, new P.Rectangle(0, 0, mb.width, cut)), martweDol: new P.Texture(mb, new P.Rectangle(0, cut, mb.width, mb.height - cut)),
      ax: wzor.ox / wzor.w, ay: wzor.oy / wzor.h, ayDol: (wzor.oy * O.PX - cut) / (a.ch - cut),
    };
  }
  atlasy.wiedzma = atlasy.bestia = atlasy.ghul;                     // wiedźma nie ma rysunku kodem: bez obrazu z filmów wygląda jak ghul
  // bohater z filmów Przemka (Gemini): klatki animacji w grafika/bohater.webp, wycięte narzędziem narzedzia/wytnij-z-filmow.py
  const klatkiB = {};
  if (obrazBohatera) {
    const baza = new P.BaseTexture(obrazBohatera); baza.mipmap = P.MIPMAP_MODES.ON; baza.dawny = true;
    for (const k in KB) klatkiB[k] = { ...KB[k], ax: KB[k].ax + (PRZ_B[k] || 0) / KB[k].w, t: new P.Texture(baza, new P.Rectangle(KB[k].x, KB[k].y, KB[k].w, KB[k].h)) };
  }
  const maObraz = Object.keys(klatkiB).length > 0;
  // Z mieczem dwuręcznym (Patryk z Flow, 24 XI 19:01) bohater ma własne cięcie, gardę, bieg i blok z grafika/bohater-wielki.webp.
  // A to animacje, z których bierze klatki w tej klatce gry: zwykłe albo zwykłe z podmienionymi na dwuręczne.
  const ABW = { ...AB };
  if (maObraz && obrazBohateraWielki) {
    const baza = new P.BaseTexture(obrazBohateraWielki); baza.mipmap = P.MIPMAP_MODES.ON; baza.dawny = true;
    for (const k in KW) klatkiB[k] = { ...KW[k], ax: KW[k].ax + (PRZ_B[k] || 0) / KW[k].w, t: new P.Texture(baza, new P.Rectangle(KW[k].x, KW[k].y, KW[k].w, KW[k].h)) };
    Object.assign(ABW, AW);
    for (const n of ['zamach_f', 'ciecie_f', 'powrot_f', 'parowanie']) delete ABW[n];   // v202: finisz i parowanie z Flow są tylko dla zwykłego miecza
    if (AW.przewrot) { ABW.przewrot_przod = AW.przewrot_przod || AW.przewrot; ABW.przewrot_tyl = AW.przewrot_tyl || AW.przewrot; }   // dwuręczny ma jeden unik (25 XI): w każdą stronę ten sam rzut, a nie przewrót zwykłym mieczem
  }
  let A = AB;
  // ghul i kolos z filmów Przemka; bez obrazu zostają rysowane kodem (atlasy wyżej)
  const filmW = {};
  for (const nazwa in WROGOWIE_FILM) {
    const img = obrazyWrogow[nazwa]; if (!img) continue;
    const d = WROGOWIE_FILM[nazwa], baza = new P.BaseTexture(img); baza.mipmap = P.MIPMAP_MODES.ON;
    const k = {};
    for (const n in d.KLATKI) { const f = d.KLATKI[n]; k[n] = { ...f, t: new P.Texture(baza, new P.Rectangle(f.x, f.y, f.w, f.h)) }; }
    if (nazwa === 'bestia') for (const n in k) if (n.startsWith('bestia-doskok')) k[n].s = 0.94;   // v781: ten film pokazuje ją o 6–7% większą, więc przy ataku rosła
    // połówki do cięcia na pół: pierwsza klatka chodu przecięta w pasie
    const f = k[d.ANIMACJE.chod[0]], cut = Math.max(4, Math.round(f.ay * f.h - FILM_WROGA[nazwa].ciecie / d.SKALA));
    const gora = new P.Texture(baza, new P.Rectangle(f.x, f.y, f.w, cut)), dol = new P.Texture(baza, new P.Rectangle(f.x, f.y + cut, f.w, f.h - cut));
    filmW[nazwa] = { ...FILM_WROGA[nazwa], skala: d.SKALA, patrzy: d.PATRZY, anim: d.ANIMACJE, k, gora, dol, ax: f.ax, ayDol: (f.ay * f.h - cut) / (f.h - cut) };
  }
  // Wiedźma bagna (boss) czeka na filmy Patryka: do tego czasu to film wiedźmy z polany, większy i w kolorze mułu
  if (!filmW.czarownica && filmW.wiedzma) filmW.czarownica = { ...filmW.wiedzma, skala: filmW.wiedzma.skala * 1.3, zastepczy: 0xa9d0a0 };
  // W1a (Ati, 17 XII, audyt skali wzgl. bohatera 88,16 px): Upadły Rycerz miał ~154 px (1,74× bohatera), teraz ~104 px — ojciec tylko ciut wyższy od syna.
  // Tylko obraz: promień, strefy ciosów i kręgi ostrzeżeń w dane.js / walka.js bez zmian. Reszta potworów w normie (ghul 75, umarlak 80, szermierz 87, wędrowiec 89, kolos 166 jako elita).
  // v517 (spec. Atiego K1.6, audyt skali wzgl. bohatera): na Bagnie Wiedźma 109 px (1,24×) → ×0,82, Czarownica (boss) 134–141 px → ×0,74.
  // Klęcząca Czarownica liczy się od tej skali, więc jej s rośnie z 0,40 na 0,54 i zostaje tej samej wielkości co w v508.
  const SKALE_BAGNA = ROZDZIAL.id === 'bagno' ? { wiedzma: 0.82, czarownica: 0.74 } : {};
  for (const [n, S] of Object.entries(SKALE_BAGNA)) if (filmW[n]) { filmW[n] = { ...filmW[n], skala: filmW[n].skala * S, oko: filmW[n].oko ? { x: filmW[n].oko.x * S, y: filmW[n].oko.y * S } : filmW[n].oko, cien: (filmW[n].cien || 2) * S }; }
  if (filmW.rycerz) { const S_RYC = 0.68; filmW.rycerz.skala *= S_RYC; filmW.rycerz.oko = { x: filmW.rycerz.oko.x * S_RYC, y: filmW.rycerz.oko.y * S_RYC }; filmW.rycerz.cien = (filmW.rycerz.cien || 2.6) * 0.8; }
  // v470 (Sal, 18 XII: „zamień tego kolosa”): nowy kolos z arkuszy materialy/gotowe_do_wpiecia (chód 6, uderzenie w ziemię 6, trafienie+śmierć 6),
  // spakowane w grafika/kolos-nowy.png. Wzrost jak dotąd (~166 j.), podmiana w miejscu, więc walka, strefy i kręgi bez zmian.
  const KOLOS2 = filmW.kolos && String(WROGOWIE_FILM.kolos.ANIMACJE.chod[0]).startsWith('kolos2');   // v513 (Sal, 19 XII): nowy Kolos z klipów (kolos.webp), arkusze z v470/v474 już niepotrzebne
  if (KOLOS2) filmW.kolos.droga = 75;   // v513b (Sal): krótszy cykl, żwawiej przebiera nogami (było 160)
  if (filmW.kolos && !KOLOS2) {
    const imK = new Image();
    imK.onload = () => { try {
      const fw = filmW.kolos, bt = P.BaseTexture.from(imK); bt.mipmap = P.MIPMAP_MODES.ON;
      const KN = [[0,0,201,270,0.506,0.993],[203,0,228,247,0.555,0.992],[433,0,228,284,0.503,0.989],[663,0,228,264,0.469,0.992],[893,0,228,244,0.479,0.992],[1123,0,195,275,0.467,0.993],[1320,0,203,253,0.512,0.992],[1525,0,228,242,0.534,0.992],[1755,0,228,337,0.501,0.994],[1985,0,228,312,0.469,0.994],[2215,0,228,272,0.423,0.993],[2445,0,199,232,0.48,0.991],[2646,0,205,277,0.506,0.993],[2853,0,228,265,0.535,0.992],[3083,0,228,253,0.509,0.992],[3313,0,228,212,0.457,0.991],[3543,0,228,154,0.434,0.987],[3773,0,212,115,0.475,0.974]], s = 166 / (270 * fw.skala), k = {};
      KN.forEach(([x, y, w, h, ax, ay], i) => { k['n' + i] = { x, y, w, h, ax, ay, s, t: new P.Texture(bt, new P.Rectangle(x, y, w, h)) }; });
      const L = (...a) => a.map(i => 'n' + i);
      fw.k = k; fw.patrzy = -1;   // v476: stare arkusze kolosa patrzą w lewo (en face)
      fw.anim = { chod: L(0, 1, 2, 3, 4, 5), zamach: L(6, 7, 8, 8), skok: L(9, 10, 10), odpoczynek: L(11, 11, 6), trafienie: L(12, 13, 14), smierc: L(14, 15, 16, 17, 17), trup: L(17) };
      const f = k.n0, cut = Math.round(f.h * 0.45);
      fw.gora = new P.Texture(bt, new P.Rectangle(f.x, f.y, f.w, cut)); fw.dol = new P.Texture(bt, new P.Rectangle(f.x, f.y + cut, f.w, f.h - cut));
      fw.skala = fw.skala * s; for (const q of Object.values(k)) q.s = 1;
      for (const n of fw.anim.chod) k[n].s = 270 / k[n].h; fw.droga = 150;
      const im8 = new Image(); im8.onload = () => { try {   // v474 (Sal, 18 XII): nowy chód 8 klatek równego wzrostu (262 px), stopy na 308/320
        const b8 = P.BaseTexture.from(im8); b8.mipmap = P.MIPMAP_MODES.ON;
        for (let i = 0; i < 8; i++) k['c' + i] = { x: i * 256, y: 0, w: 256, h: 320, ax: 0.5, ay: 308 / 320, s: 270 / 262, fx: -1, t: new P.Texture(b8, new P.Rectangle(i * 256, 0, 256, 320)) };
        fw.anim.chod = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']; fw.droga = 170;
      } catch (e) { console.warn('[v474] kolos-chod8.png', e); } };
      im8.src = new URL('../grafika/kolos-chod8.png', import.meta.url).href;   // v473 (Sal: „oczy bolą”): bez przenikania; każda klatka chodu tego samego wzrostu, wolniejszy cykl fw.ayDol = (f.ay * f.h - cut) / (f.h - cut); fw.ax = f.ax;
    } catch (e) { console.warn('[v470] kolos-nowy.png', e); } };
    imK.onerror = () => console.warn('[v470] brak grafika/kolos-nowy.png');
    imK.src = new URL('../grafika/kolos-nowy.png', import.meta.url).href;
  }
  // v475 (Sal, 18 XII: nowe ataki Rycerza z arkuszy): kombo 2 cięć, garda z kontrą, seria 2. fazy; klatki w grafika/rycerz-nowe-ataki.png
  if (filmW.rycerz) {
    const imR = new Image();
    imR.onload = () => { try {
      const fw = filmW.rycerz, bt = P.BaseTexture.from(imR); bt.mipmap = P.MIPMAP_MODES.ON;
      const S3 = [145 / 184 * 0.9, 145 / 201 * 0.94, 150 / 236 * 1.14];   // v477 (Sal: „widać różnicę”): każdy arkusz w skali starego filmu (wzrost ciała 145 px, w 2. fazie 150 px); v480 (Sal: „raz większy, raz mniejszy”): poprawka na masę sylwetki — kombo i garda były o ~12% za masywne, seria 2. fazy o ~20% za drobna przy starym chodzie
      [[0,0,208,193,0.551,0.959],[210,0,300,201,0.458,0.925],[512,0,234,201,0.674,0.93],[748,0,243,242,0.521,0.938],[993,0,192,235,0.565,0.936],[1187,0,257,217,0.481,0.982],[1446,0,227,211,0.466,0.924],[1675,0,174,278,0.556,0.942],[1851,0,182,266,0.511,0.955],[2035,0,326,205,0.355,0.932],[2363,0,296,191,0.357,0.937],[2661,0,220,211,0.462,0.924],[2883,0,204,245,0.499,0.963],[3089,0,296,193,0.414,0.943],[3387,0,271,224,0.642,0.911],[3660,0,237,266,0.483,0.951],[3899,0,194,261,0.516,0.973],[4095,0,241,228,0.495,0.974]].forEach(([x, y, w, h, ax, ay], i) => { fw.k['ra' + i] = { x, y, w, h, ax, ay, s: S3[Math.floor(i / 6)], tint: 0xb4aca4, t: new P.Texture(bt, new P.Rectangle(x, y, w, h)) }; });
      const L = (...a) => a.map(i => 'ra' + i);
      Object.assign(fw.anim, { zamach_kombo: L(0), skok_kombo: L(1, 2, 3, 4, 5), odpoczynek_kombo: L(5, 0),
        garda: L(6, 7, 8), zamach_kontra: L(8), skok_kontra: L(9, 10), odpoczynek_kontra: L(11),
        zamach_nisko: L(2), skok_nisko: L(3), odpoczynek_nisko: L(3, 6), zwarcie: L(7),   // v594: postawa niska (miecz przy biodrze), cięcie od dołu, zwarte ostrza
        zamach_seria: L(12), skok_seria: L(13, 14, 15, 16, 17), odpoczynek_seria: L(17, 12) }, fw.flow || {});   // v629: ruchy z filmów Flow mają pierwszeństwo
    } catch (e) { console.warn('[v475] rycerz-nowe-ataki.png', e); } };
    imR.onerror = () => console.warn('[v475] brak grafika/rycerz-nowe-ataki.png');
    imR.src = new URL('../grafika/rycerz-nowe-ataki.png', import.meta.url).href;
  }
  poprawChod(P, filmW);   // v734: stopy na ziemi i pętle chodu bez przeskoku
  dolaczFlow(P, filmW, ROZDZIAL.id);   // v629: Rycerz (seria, nisko, garda, krok) i Wędrowiec (krok, nisko, zmyłka) z filmów Sala
  // v526 (Sal, 19 XII: „czemu nie może chodzić w górę i dół?”): arkusz wędrowca tyłem (w górę) i przodem (w dół), klatki niżej w klatkaWedrGD
  let WEDR_GD = null;
  if (filmW.wedrowiec) zaladujAti(P, 'wedrGoraDol').then(T => { if (T.length === 6) WEDR_GD = T; });
  let WEDR_GD_FILM = null; if (filmW.wedrowiec) zaladujAti(P, 'wedrGoraDolFilm').then(T => { if (T.length === 72) WEDR_GD_FILM = T; });   // v816: chód z filmów Sala
  // paczka FPS (12 XII): brak własnych klatek ataku (np. kolos „zamach_falaZiemi”) wywracał rysowanie w każdej klatce zamachu
  // (błąd w konsoli, obraz stał ~1,4 s = „przycięcia przy atakach kolosa”). Teraz bierze zwykłe klatki tej czynności („zamach”).
  const animW = (fw, n) => fw.anim[n] || fw.anim[n.replace(/_.*$/, '')] || fw.anim.chod;
  const klatkaW = (fw, n, q) => { const l = animW(fw, n); return fw.k[l[Math.min(l.length - 1, Math.max(0, Math.floor(q * l.length)))]]; };
  const klatkaPetliW = (fw, n, c) => { const l = animW(fw, n); return fw.k[l[((Math.floor(c * l.length) % l.length) + l.length) % l.length]]; };
  // paczka FPS (12 XII, Patryk: „przycina, jak kolos się pojawia”): arkusze potworów z filmów i efektów wgrywane do karty graficznej
  // od razu (w menu i prologu), a nie dopiero przy pierwszym pokazaniu, kiedy duży arkusz z mipmapami (kolos 2048×1457) potrafi przyciąć klatkę.
  let grzanie = Promise.resolve();
  // v863: obrazek rozpakowuje się poza wątkiem gry tylko wtedy, gdy createImageBitmap dostaje plik. Z gotowego <img> rozpakowywał go wątek gry:
  // 70–130 ms na duży arkusz w pomiarze na komputerze Sala, czyli krótkie zacięcia przez pierwszą minutę. Plik jest już w pamięci przeglądarki.
  const zaslonyB = [];   // v863: zasłony budowli (płoty, mury przed bohaterem) są ukryte, dopóki nie wejdzie za nie, więc dopisuję je do kolejki osobno
  const bitmapa = async (im, ...o) => { let plik = null; try { const r = im.src && await fetch(im.src, { cache: 'force-cache' }); plik = r && r.ok ? await r.blob() : null; } catch (e) { /* bez serwera: z obrazka, jak dotąd */ } return createImageBitmap(plik || im, ...o); };
  if (karta) try {
    // v696: lista powstaje od nowa po każdym przejściu, bo część arkuszy (nowe ataki, filmy z Flow, parowanie, smuga Szarży) dochodzi z dysku później
    const naLiscie = () => { const bazy = new Set([...BOH_FLOW.arkusze.slice(0, 6), ...(filmW.wedrowiec ? [...Object.values(filmW.wedrowiec.k).filter(f => f.t).map(f => f.t.baseTexture), ...(WEDR_GD_FILM || []).slice(0, 1).map(t => t.baseTexture)] : []), ...(smugiC ? smugiC.arkusze : []), ...(rana && rana.arkusze || []), ...kadr.arkusze(swiat, kam.x, kam.y), ...zaslonyB, ...(filmW.posag ? Object.values(filmW.posag.k).filter(f => f.t).map(f => f.t.baseTexture) : []), ...BOH_FLOW.arkusze]);   // v862: arkusze mapy od razu po pierwszych ruchach bohatera, od najbliższych
        // v780: ruchy nowego bohatera też zawczasu; wcześniej każdy wgrywał się przy pierwszym użyciu, czyli w walce
      for (const fw of Object.values(filmW)) for (const f of Object.values(fw.k)) if (f.t) bazy.add(f.t.baseTexture);
      // v780: z efektów tylko te z walki. Ozdoby (dym, kruki, żaby, kaluże) wgrywają się po jednej, kiedy staną w kadrze: 2 MB zamiast dawnych pakietów po 60 MB
      for (const [n, l] of Object.entries(VT)) if (/^(vfx-|status-|smuga-|parowanie|reka-|blyskawica|duch-ulatuje|sidla-)/.test(n) ? !/wedrowca/.test(n) || filmW.wedrowiec : /-idle-anim$/.test(n) && filmW[n.slice(0, -10)]) for (const t of l) if (t) bazy.add(t.baseTexture);
      return [...bazy].filter(bt => bt.valid && !bt.destroyed && !bt._glTextures[renderer.CONTEXT_UID]); };
    // jeden arkusz co 150 ms (wbudowane „prepare” Pixi 7.4 pomija same BaseTexture), żeby nie przyciąć menu
    let lista = null, przejsc = 0, puste = 0, wgrane = false;
    const dalej = () => { if (skompiluj()) { setTimeout(dalej, wgrane ? 60 : 4); return; } if (!lista || !lista.length) { lista = naLiscie(); if (!lista.length) { if (!wgrane) { puste++; setTimeout(dalej, 120); } else if (++przejsc < 20) setTimeout(dalej, 3000); return; } }
      puste = 0; const bt = lista.shift(), razem = wgrane ? [] : lista.splice(0, 2); Promise.all([bt, ...razem].map(wgraj)).then(() => setTimeout(dalej, !wgrane ? 10 : bt.realWidth * bt.realHeight > 1.5e6 ? 90 : 25)); };   // v862: mały arkusz wgrywa się krócej niż klatka
    // v849 (Sal: „na początku jak wczytujesz mapę to trochę przycina”): arkusz rozpakowuje się w tle (createImageBitmap), a gra dostaje gotowy obraz.
    // Wcześniej rozpakowywał go wątek gry, po 15–125 ms na arkusz w pomiarach testowych, przez pierwsze sekundy po starcie.
    // v862: bez r.process() z Pixi: pobierało plik drugi raz i oznaczało obrazek jako zmieniony, więc gdy zdążył już trafić na kartę, wgrywał się tam ponownie
    // w środku klatki (plac miasta 119 ms, grobowiec 82 ms w pomiarze na komputerze Sala).
    const wgraj = async (bt) => { const r = bt.resource, im = r && r.source, brak = () => bt.valid && !bt.destroyed && !bt._glTextures[renderer.CONTEXT_UID]; if (!brak()) return;
      try { if (r.createBitmap === false && globalThis.createImageBitmap && im instanceof HTMLImageElement) { const bm = await bitmapa(im, { premultiplyAlpha: bt.alphaMode === P.ALPHA_MODES.UNPACK ? 'premultiply' : 'none' });
        if (brak()) { r.bitmap = bm; r.createBitmap = true; try { renderer.texture.bind(bt); } finally { r.createBitmap = false; r.bitmap = null; } } bm.close(); } } catch (e) { /* niżej zwykłą drogą */ }
      try { if (brak()) renderer.texture.bind(bt); } catch (e) { /* wgra się przy pierwszym pokazaniu, jak dotąd */ } };
    // v862: programy karty (woda, wodospad, klimat, filtry postaci) kompilują się po jednym na ekranie wczytywania; wcześniej przy pierwszym pokazaniu, do 90 ms w środku marszu
    let wzorSmug = null, spokoj = 0;   // spokoj: gdy wszystko skompilowane, następny przegląd całej sceny dopiero za 12 s, a nie po każdym arkuszu
    const programy = new Set(), skompiluj = () => { if (performance.now() < spokoj) return false; let jest = null; const idz = o => { for (const s of [o.shader, ...(o.filters || [])]) if (s && s.program && !programy.has(s.program)) { jest = s; return; } for (const c of o.children || []) { if (jest) return; idz(c); } }; idz(scena);
      for (const f of [filtrTuszu, obrobkaF, falaF, ...wzory]) if (!jest && f && !programy.has(f.program)) jest = f; if (!jest && !wzorSmug && smugiC && (wzorSmug = smugiC.wzor()) && !programy.has(wzorSmug.program)) jest = wzorSmug; if (!jest) { spokoj = performance.now() + (wgrane ? 12000 : 300); return false; } programy.add(jest.program); try { renderer.shader.bind(jest, true); } catch (e) { /* skompiluje się przy pierwszym użyciu */ } return true; };
    // na ekranie wczytywania szybko, jeden za drugim; main.js czeka na to najwyżej kilka sekund, zanim pokaże „Zacznij”
    grzanie = new Promise(ok => { const pocz = performance.now(), patrz = () => { if (puste > 3 || performance.now() - pocz > 4000) { wgrane = true; ok(); } else setTimeout(patrz, 60); }; patrz(); });
    setTimeout(dalej, 0);
  } catch (e) { /* jak wyżej */ }
  let trybBohatera = maObraz ? bohater : 'rysowany';
  // Chód z filmu Przemka to spokojny marsz: stopa na ziemi przesuwa się o około 60 jednostek na cykl (dwa kroki).
  // Bohater w grze idzie prawie biegiem (165 jednostek na sekundę). Gdyby nogi miały nadążyć bez ślizgu, przebierałyby
  // 5 kroków na sekundę. Stąd kompromis: cykl co 110 jednostek drogi, czyli w pełnym marszu 3 kroki na sekundę,
  // dwa i pół raza szybciej niż w filmie. Stopy trochę się ślizgają; zniknie to dopiero przy filmie biegu.
  // 24 XI doszedł film biegu i on zastąpił chód: stopa przesuwa się w nim o około 73 jednostki na cykl (dwa kroki),
  // więc cykl co 90 jednostek drogi to bieg prawie 2 kroki na sekundę i tylko lekki ślizg. Idąc w górę ekranu
  // bohater pokazuje plecy (film chodu tyłem). mijanie: chwile cyklu, w których nogi się mijają, od nich rusza i na nich staje.
  // chod_przod (w dół ekranu, przodem do nas) czeka na film; dopóki go nie ma w klatkach, w dół idzie bieg bokiem
  // bieg_miecz: ten sam bieg z mieczem w dłoni (film Patryka z Flow, 24 XI); nogi mijają się w klatkach 12 i 24–25 filmu
  const RUCH = { bieg: { droga: 90, mijanie: [0.42, 0.94] }, bieg_miecz: { droga: 87, mijanie: [0.125, 0.65] }, chod_tyl: { droga: 115, mijanie: [0, 0.48] }, chod_przod: { droga: 115, mijanie: [0, 0.5] }, chod_przod_s: { droga: 115, mijanie: [0, 0.5] } };
  // v164 (Patryk z Flow, 30 XI 17:26): chod_tyl i chod_przod to filmy truchtu. Ciało podskakuje już w filmie, więc kod go nie podbija;
  // jeden cykl (dwa kroki) na 115 jednostek drogi, ok. 0,7 s przy zwykłej szybkości. Z mieczem w pochwie (chod_przod_s) też film truchtu.
  // 30 XI (Patryk: w górę i w dół „wygląda to jak zwykłe iście … najgorzej przy walce”): filmy chodu przodem i plecami lecą o połowę
  // szybciej (droga 110 → 74, ten sam film, częstsze kroki) i ciało lekko podskakuje dwa razy na cykl, jak w truchcie.

  // ---------- warstwy ----------
  const scena = new P.Container(), kadr = zrobKadr(P); if (typeof window !== 'undefined') window.__kadr = { kadr, scena };   // do testów
  const swiat = new P.Container();               // pod ciemnością
  const nad = new P.Container();                 // nad ciemnością, ta sama kamera
  const ekran = new P.Container();               // deszcz, winieta, błyski
  if (typeof window !== 'undefined') window.__warstwaTestu = nad;   // do testów: podgląd kolizji nad mapą

  // Ziemia: bezszwowy kafel z Gemini (Patryk, 25 XI; 1024 px, rozjaśniony o 55%, bo noc przyciemnia go jeszcze raz),
  // a bez niego dawny kafel rysowany kodem. Jeden kafel to około 460 jednostek świata, czyli prawie pięć wzrostów bohatera.
  const ziemia = obrazZiemi ? new P.TilingSprite(P.Texture.from(obrazZiemi), SZER, WYS) : new P.TilingSprite(T.ziemia, SZER, WYS);
  if (obrazZiemi) ziemia.tileScale.set(0.45);
  if (RYS.ziemiaTint != null) ziemia.tint = RYS.ziemiaTint;   // v253 (Ati, zasada 2): grunt ciemniejszy o 20%, bryły wychodzą do przodu
  const plamy = new P.Sprite(T.plamy); plamy.scale.set(O.SKALA_PLAM);
  let grunt = null;   // v583: trawa, ściółka i wydeptana ziemia (grunt.js); na mapie bez RYS.grunt i bez karty graficznej zostaje jeden kafel
  let mokradlo = null, brzegB = null;   // v584: żywa woda Bagna (mokradlo.js); bez karty graficznej zostaje woda liczona raz
  { const I = n => obrazyKurhanu[n], MK = RYS.mokradlo; if (karta && WODA && MK && obrazZiemi && RYS.grunt && I(MK.kafel) && I(MK.rzesa) && I(RYS.grunt.laka) && I(RYS.grunt.las)) try { const pole = poleBrzegu(SZER, WYS, (x, y) => glebia(x, y, true) <= 0.02); brzegB = { pole, tex: teksturaPola(P, pole) };
    mokradlo = zrobWodeBagna(P, { kafel: I(MK.kafel), mul: obrazZiemi, rzesa: I(MK.rzesa), pole, polTex: brzegB.tex, W: SZER, H: WYS, tint: MK.tint }); if (KLIMAT?.woda) mokradlo.klimat(KLIMAT.woda.olej ?? 1, 0); mokradlo.brodzi = []; mokradlo.nogi = zrobNogiBagna(P, I(MK.kafel), KLIMAT?.woda ? MK.tint.map(v => v * (1 - 0.35 * (KLIMAT.woda.olej ?? 1))) : MK.tint);   // v712
    } catch (e) { console.warn('[MOKRADŁO]', e); mokradlo = brzegB = null; } }
  if (karta && obrazZiemi && (!RYS.mokradlo || brzegB) && RYS.grunt && obrazyKurhanu[RYS.grunt.laka] && obrazyKurhanu[RYS.grunt.las]) try { grunt = zrobGrunt(P, { ziemia: obrazZiemi, laka: obrazyKurhanu[RYS.grunt.laka], las: obrazyKurhanu[RYS.grunt.las], W: SZER, H: WYS, drzewa: DRZEWA, sciezki: [{ pkt: DROGA.map(p => [p.x, p.y]), szer: RYS.grunt.droga || 90 }, ...(RYS.grunt.sciezki || [])], place: [[OGNISKO.x, OGNISKO.y, RYS.grunt.ognisko || 180], ...(RYS.grunt.place || [])], skala: RYS.grunt.skala, barwa: RYS.grunt.barwa, cechy: RYS.grunt.cechy, brzeg: brzegB }); ziemia.visible = plamy.visible = false; } catch (e) { console.warn('[GRUNT]', e); }
  // v233: bruk dawnego miasta (bruk-ruin od Ati, kafel jak ziemia 0,45) w elipsie z postrzępionym brzegiem i dziurami, gdzie wyłazi ziemia
  const brukC = new P.Container();
  // v253 (Ati, 3 XII: bruk-ruin-izo; Ati i Patryk 14:47: „wyraźne, zniszczone uliczki do budynków”, nie jeden dywan bruku): bruk tylko
  // na rynku i ulicach (ULICE: główna, boczne, dojścia pod domy), z poszarpanym brzegiem i wyrwami (najwięcej w dojściach i bocznych).
  // Poza nimi podwórka: ciemniejsza, nierówna ziemia (warstwa pod brukiem), na niej chwasty (OZDOBY). Kafel jak ziemia (0,45).
  const kafelBruku = obrazyKurhanu['bruk-ruin-izo'] || obrazyKurhanu['bruk-ruin'];
  const podlM = BRUK_MIASTA && BRUK_MIASTA.podloze, imM = podlM && obrazyKurhanu[podlM.rys];
  if (imM) {   // v551: wypieczone podłoże miasta (rynek w kręgach, dróżki, błoto, kałuże, cienie styku); narzedzia/plac/miasto.py
    const sp = new P.Sprite(P.Texture.from(imM)); sp.scale.set(1 / podlM.sk); sp.position.set(podlM.x, podlM.y); sp.tint = podlM.tint; brukC.addChild(sp);
  } else if (ROMB && kafelBruku) try {
    const S = 0.5, M = 70, X0 = ROMB.W.x - M, Y0 = ROMB.N.y - M, W = Math.ceil((ROMB.E.x - ROMB.W.x + 2 * M) * S), H = Math.ceil((ROMB.S.y - ROMB.N.y + 2 * M) * S);
    let q = 253; const l = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    const px = (p) => [(p.x - X0) * S, (p.y - Y0) * S], pu = (u, v) => px(ROMB.pt(u, v)), sr = ROMB.srodek, wg = (p, f) => ({ x: sr.x + (p.x - sr.x) * f, y: sr.y + (p.y - sr.y) * f });
    const nowe = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const m = nowe(), gm = m.getContext('2d'); gm.fillStyle = '#fff';
    const szarpany = (pts, szarp) => {                                       // wielokąt w (u, v), boki dzielone co 0,015 i szarpane w poprzek
      gm.beginPath(); let pierwszy = true;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], dl = Math.hypot(b.u - a.u, b.v - a.v) || 1, n = Math.max(1, Math.ceil(dl / 0.015)), nu = -(b.v - a.v) / dl, nv = (b.u - a.u) / dl;
        for (let k = 0; k < n; k++) { const t = k / n, j = (l() - 0.5) * szarp, [x, y] = pu(a.u + (b.u - a.u) * t + nu * j, a.v + (b.v - a.v) * t + nv * j); if (pierwszy) gm.moveTo(x, y); else gm.lineTo(x, y); pierwszy = false; }
      }
      gm.closePath(); gm.fill();
    };
    const R = MIASTO.rynek, prost = (s) => { const p = s.pol; return s.u0 === s.u1
      ? [{ u: s.u0 - p, v: s.v0 }, { u: s.u0 + p, v: s.v0 }, { u: s.u1 + p, v: s.v1 }, { u: s.u1 - p, v: s.v1 }]
      : [{ u: s.u0, v: s.v0 - p }, { u: s.u1, v: s.v1 - p }, { u: s.u1, v: s.v1 + p }, { u: s.u0, v: s.v0 + p }]; };
    szarpany([{ u: 0.5 - R, v: 0.5 - R }, { u: 0.5 + R, v: 0.5 - R }, { u: 0.5 + R, v: 0.5 + R }, { u: 0.5 - R, v: 0.5 + R }], 0.014);
    for (const s of ULICE) szarpany(prost(s), s.rodzaj === 'glowna' ? 0.01 : 0.016);
    gm.globalCompositeOperation = 'destination-out';                          // wyrwy: brak kamieni, wyłazi ziemia
    const wyrwa = (u, v, r) => { const [x, y] = pu(u, v); gm.beginPath(); for (let k = 0; k <= 10; k++) { const b = k / 10 * Math.PI * 2, rr = r * (0.6 + 0.4 * l()), X = x + Math.cos(b) * rr * 1.3, Y = y + Math.sin(b) * rr * 0.7; if (k) gm.lineTo(X, Y); else gm.moveTo(X, Y); } gm.fill(); };
    for (const s of ULICE) {
      const dl = Math.hypot(s.u1 - s.u0, s.v1 - s.v0), n = Math.round(dl * (s.rodzaj === 'dojscie' ? 14 : s.rodzaj === 'boczna' ? 30 : 20));
      for (let i = 0; i < n; i++) { const t = l(), j = (l() - 0.5) * 2 * s.pol, pion = s.u0 === s.u1;
        wyrwa(s.u0 + (s.u1 - s.u0) * t + (pion ? j : 0), s.v0 + (s.v1 - s.v0) * t + (pion ? 0 : j), (s.rodzaj === 'glowna' ? 12 + l() * 18 : 10 + l() * 22) * S); }
    }
    for (let i = 0; i < 6; i++) wyrwa(0.5 + (l() - 0.5) * 1.8 * R, 0.5 + (l() - 0.5) * 1.8 * R, (14 + l() * 20) * S);
    // podwórka: ciemna, nierówna ziemia w rombie poza bruk (także w wyrwach)
    const d = nowe(), gd = d.getContext('2d');
    gd.fillStyle = 'rgba(14,11,7,0.68)'; gd.beginPath(); [ROMB.W, ROMB.N, ROMB.E, ROMB.S].forEach((p, i) => { const [x, y] = px(wg(p, 0.995)); if (i) gd.lineTo(x, y); else gd.moveTo(x, y); }); gd.closePath(); gd.fill();
    gd.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 170; i++) { const [x, y] = pu(l(), l()), r = (30 + l() * 90) * S, gr = gd.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, l() < 0.55 ? `rgba(0,0,0,${0.12 + l() * 0.22})` : `rgba(70,56,36,${0.08 + l() * 0.12})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); gd.fillStyle = gr; gd.fillRect(x - r, y - r, 2 * r, 2 * r); }
    gd.globalCompositeOperation = 'destination-out'; gd.filter = `blur(${Math.round(18 * S)}px)`; gd.drawImage(m, 0, 0); gd.filter = 'none';
    const spD = new P.Sprite(tx(d)); spD.scale.set(1 / S); spD.position.set(X0, Y0); brukC.addChild(spD);
    // bruk: kafel przycięty maską ulic, przy murach ciemniej, na rynku jaśniej (wydeptany)
    const c = nowe(), g = c.getContext('2d'), tw = kafelBruku.width * 0.45 * S;
    const kb = document.createElement('canvas'); kb.width = kafelBruku.width; kb.height = kafelBruku.height;   // jaśniejszy kafel (jeden filtr na kafel, nie na płótno)
    { const gk = kb.getContext('2d'); gk.filter = 'brightness(1.55) contrast(1.12)'; gk.drawImage(kafelBruku, 0, 0); }
    for (let y = 0; y < H; y += tw) for (let x = 0; x < W; x += tw) g.drawImage(kb, x, y, tw, tw);
    g.globalCompositeOperation = 'destination-in'; g.filter = `blur(${Math.round(12 * S)}px)`; g.drawImage(m, 0, 0); g.filter = 'none';
    g.globalCompositeOperation = 'source-atop';
    const gr = g.createRadialGradient(...px(sr), 40 * S, ...px(sr), 1500 * S); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.28)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // v256 (Patryk 3 XII 17:59: „drogi do kościoła, piekarni… w mieście idzie tylko jedna droga, lepszy efekt”): każda ulica czytelna z daleka.
    // Brzegi bruku ciemniej (kamienie toną w błocie), środek wydeptany jaśniej wzdłuż osi aż pod drzwi, pod brzegiem cień (bruk leży wyżej niż podwórko).
    { const inv = nowe(), gi = inv.getContext('2d'); gi.fillStyle = '#000'; gi.fillRect(0, 0, W, H); gi.globalCompositeOperation = 'destination-out'; gi.filter = `blur(${Math.round(12 * S)}px)`; gi.drawImage(m, 0, 0); gi.filter = 'none';
      g.globalAlpha = 0.55; g.drawImage(inv, 0, 0); g.globalAlpha = 1; }
    g.lineCap = 'round'; g.filter = `blur(${Math.round(14 * S)}px)`;
    for (const s of ULICE) { const [x0, y0] = pu(s.u0, s.v0), [x1, y1] = pu(s.u1, s.v1); g.strokeStyle = s.rodzaj === 'dojscie' ? 'rgba(225,210,180,0.3)' : 'rgba(225,210,180,0.22)'; g.lineWidth = s.pol * 1500 * (s.rodzaj === 'dojscie' ? 0.9 : 0.7) * S; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    g.filter = 'none';
    { const cien = nowe(), gc = cien.getContext('2d'); gc.filter = `blur(${Math.round(7 * S)}px)`; gc.drawImage(m, 0, 0); gc.filter = 'none'; gc.globalCompositeOperation = 'source-in'; gc.fillStyle = 'rgba(0,0,0,0.65)'; gc.fillRect(0, 0, W, H);
      const spC = new P.Sprite(tx(cien)); spC.scale.set(1 / S); spC.position.set(X0, Y0 + 9); brukC.addChild(spC); }
    const sp = new P.Sprite(tx(c)); sp.scale.set(1 / S); sp.position.set(X0, Y0); sp.tint = cieplej(0xc8c4bc); brukC.addChild(sp);   // SPEC M2 (Sekcja 0): czytelny mokry bruk przy zmierzchu (~0xcac6bc) bez czarnej smoły
    // v257 (Ati 3 XII 18:29, bruk-uliczka-pattern: jaśniejszy, wytarty kamień w fazie z brukiem): uliczki pod drzwi i środkiem bocznych ulic
    // (TRAKTY_MIASTA) jako płynne pasy wzoru w trzech warstwach: miękki cień obrzeża, półprzezroczysty brzeg, pełny środek. Zamiast błotnych śladów z v256.
    const kafelUliczki = obrazyKurhanu['bruk-uliczka'];
    if (kafelUliczki) {   // A2 1:1: uruchamia zloz3 (jasny bruk na Rynku, 2 alejach i 10 dróżkach na czystej trawie) niezależnie od TRAKTY_MIASTA
      const sciezka = (gx, t) => { gx.beginPath(); t.pkt.forEach((p, i) => { const [x, y] = px(p); if (i) gx.lineTo(x, y); else gx.moveTo(x, y); }); };
      // v259: główna ulica (brama SW → rynek → brama SE) też z bruku uliczek, 150 szerokości, wychodzi trochę za bramy pod polną drogę
      const glowne = ULICE.filter(s => s.rodzaj === 'glowna').map(s => ({ pkt: [ROMB.pt(s.u0 === -0.03 ? -0.05 : s.u0, s.v0), ROMB.pt(s.u1, s.v1 === 1.03 ? 1.05 : s.v1)], glowna: true }));
      const pasy = [...glowne, ...TRAKTY_MIASTA];
      const szer = (t) => (t.glowna ? 150 : t.dom ? 80 : 120) * S;
      const u = nowe(), gu = u.getContext('2d'); gu.lineCap = gu.lineJoin = 'round';
      gu.filter = `blur(${Math.round(8 * S)}px)`; gu.strokeStyle = 'rgba(6,8,12,0.38)';
      for (const t of pasy) { sciezka(gu, t); gu.lineWidth = szer(t) + 28 * S; gu.stroke(); }
      gu.filter = 'none';
      const mk = nowe(), gk = mk.getContext('2d'); gk.lineCap = gk.lineJoin = 'round';
      gk.strokeStyle = 'rgba(255,255,255,0.45)'; for (const t of pasy) { sciezka(gk, t); gk.lineWidth = szer(t) + 14 * S; gk.stroke(); }
      gk.strokeStyle = '#fff'; for (const t of pasy) { sciezka(gk, t); gk.lineWidth = szer(t); gk.stroke(); }
      const pc = nowe(), gp = pc.getContext('2d');
      for (let y = 0; y < H; y += tw) for (let x = 0; x < W; x += tw) gp.drawImage(kafelUliczki, x, y, tw, tw);
      gp.globalCompositeOperation = 'destination-in'; gp.drawImage(mk, 0, 0);
      gu.drawImage(pc, 0, 0);
      const spU = new P.Sprite(tx(u)); spU.scale.set(1 / S); spU.position.set(X0, Y0); spU.tint = cieplej(0xc8c4bc); brukC.addChild(spU);   // SPEC M2: spójny jasny mokry bruk dróżek do wszystkich 10 budynków
      // audyt_v348 (04_Miasto — trójstopniowe podłoże): bruk_miasto_nowy.jpg (rynek) -> droga_miasto.jpg (uliczki) -> bloto_obrzeza.jpg (obrzeża i wyjścia) z miękkimi maskami alfa
      {
        const pliki3 = ['bruk_miasto_nowy.jpg', 'droga_miasto.jpg', 'bloto_obrzeza.jpg'];
        const ob3 = [null, null, null];
        let zal3 = 0;
        const zloz3 = () => {
          try {
            const [imBruk, imDroga, imBloto] = ob3;
            const M3 = 180, X3 = ROMB.W.x - M3, Y3 = ROMB.N.y - M3;
            const W3 = Math.ceil((ROMB.E.x - ROMB.W.x + 2 * M3) * S), H3 = Math.ceil((ROMB.S.y - ROMB.N.y + 2 * M3) * S);
            const nw3 = () => { const cv = document.createElement('canvas'); cv.width = W3; cv.height = H3; return cv; };
            const px3 = (p) => [(p.x - X3) * S, (p.y - Y3) * S], pu3 = (u2, v2) => px3(ROMB.pt(u2, v2));
            const kafelkuj = (gx, im, roz) => {
              const t = roz * S;
              for (let yy = 0; yy < H3; yy += t) for (let xx = 0; xx < W3; xx += t) gx.drawImage(im, xx, yy, t, t);
            };
            const baza = nw3(), gb = baza.getContext('2d');
            // A2 1:1 (Sal + Neon): TŁO WEWNĄTRZ MURÓW = CIEMNA TRAWA/ZIEMIA (przezroczyste tło baza!),
            // jasny czytelny bruk (imBruk) TYLKO na Rynku, 2 głównych alejach i 10 osobnych dróżkach pod złote progi!
            const dr = nw3(), gdr = dr.getContext('2d');
            gdr.filter = 'brightness(1.18) contrast(1.06)';
            kafelkuj(gdr, imBruk, 220);
            gdr.filter = 'none';
            const mDr = nw3(), gmd = mDr.getContext('2d');
            gmd.lineCap = gmd.lineJoin = 'round';
            gmd.filter = `blur(${Math.round(5 * S)}px)`; gmd.strokeStyle = '#fff'; gmd.fillStyle = '#fff';

            // 1. Centralny ośmiokątny Rynek (2720, 2440)
            const rynekPkt = BRUK_MIASTA ? BRUK_MIASTA.rynek.map(p => [p.x, p.y]) : [   // A2 wg wzorca: z rozdzialy/kurhan.js (miasto.bruk)
              [3588, 3296], [4028, 3296], [4128, 3416], [4028, 3541],
              [3588, 3541], [3488, 3416],
            ];
            gmd.beginPath();
            rynekPkt.forEach(([x, y], idx) => { const [px2, py2] = px3({ x, y }); if (idx) gmd.lineTo(px2, py2); else gmd.moveTo(px2, py2); });
            gmd.closePath(); gmd.fill();

            // 2. Dwie główne aleje (Brama SW 1808,3013 -> Rynek 2720,2440 -> Brama SE 3632,3013)
            const rysujPas = (pts, szerPx) => {
              gmd.lineWidth = szerPx * S;
              gmd.beginPath();
              pts.forEach(([x, y], idx) => { const [px2, py2] = px3({ x, y }); if (idx) gmd.lineTo(px2, py2); else gmd.moveTo(px2, py2); });
              gmd.stroke();
            };
            if (BRUK_MIASTA) for (const a of BRUK_MIASTA.aleje) rysujPas(a.map(p => [p.x, p.y]), BRUK_MIASTA.szerAlei);   // A2: 3 aleje od bram
            else { rysujPas([[2778, 3941], [2864, 3889], [3808, 3416]], 132);
            rysujPas([[3808, 3416], [4752, 3889], [4838, 3941]], 132); }

            // 3. 10 osobnych brukowanych dróżek dokładnie pod przednie drzwi/schodki każdego budynku
            const drozki10 = [
              [[3733, 3296], [3688, 3096], [3673, 2936]],                       // 1. Ratusz (centralnie w szerokie schody SW, bez bocznej ściany!)
              [[3633, 3321], [3533, 3211], [3423, 3106]],                       // 2. Kamienica (drzwi SE)
              [[3533, 3411], [3273, 3391], [3043, 3341]],                       // 3. Karczma (drzwi SE)
              [[3273, 3391], [3003, 3461], [2743, 3521]],                       // 4. Piekarnia (wejście SE)
              [[3348, 3706], [3233, 3711]],                                     // 5. Stajnia (drzwi z podkową SE)
              [[3843, 3541], [3853, 3836], [3863, 4031]],                       // 6+7. Wspólny zaułek między Spalonym Domem a Kupcem
              [[3858, 4021], [3723, 4041]],                                     // 6b. Rozwidlenie w lewo -> schodki SE Spalonego Domu
              [[3858, 4001], [4003, 3991]],                                     // 7b. Rozwidlenie w prawo -> schodki SW Kupca
              [[3963, 3321], [4053, 3201], [4123, 3091]],                       // 8. Kościół (portal SW)
              [[4098, 3416], [4263, 3414], [4413, 3411]],                       // 9. Kuźnia (front SW)
              [[4413, 3411], [4658, 3451], [4903, 3491]],                       // 10. Zbrojownia (brama SW)
            ];
            if (BRUK_MIASTA) for (const d of BRUK_MIASTA.drozki) rysujPas(d.pkt.map(p => [p.x, p.y]), BRUK_MIASTA.szerDrozki);   // A2: dróżka pod próg każdego domu
            else for (const d10 of drozki10) rysujPas(d10, 74);
            gmd.filter = 'none';

            // Miękki cień pod brzegami bruku (odcina bruk od trawy skwerów)
            const cB = nw3(), gcB = cB.getContext('2d');
            gcB.filter = `blur(${Math.round(8 * S)}px)`; gcB.drawImage(mDr, 0, 0); gcB.filter = 'none';
            gcB.globalCompositeOperation = 'source-in'; gcB.fillStyle = 'rgba(0,0,0,0.62)'; gcB.fillRect(0, 0, W3, H3);
            gb.drawImage(cB, 0, Math.round(5 * S));

            gdr.globalCompositeOperation = 'destination-in'; gdr.drawImage(mDr, 0, 0);
            gb.drawImage(dr, 0, 0);

            const sp3 = new P.Sprite(tx(baza));
            sp3.scale.set(1 / S); sp3.position.set(X3, Y3); sp3.tint = 0xd6d2ca;
            spD.visible = false; sp.visible = false; spU.visible = false;
            brukC.addChildAt(sp3, 0);
          } catch (e3) { console.warn('[MIASTO_3PODLOZE] błąd składania:', e3); }
        };
        pliki3.forEach((pl, idx) => {
          const im = new Image();
          im.onload = () => { ob3[idx] = im; if (++zal3 === 3) zloz3(); };
          im.onerror = () => console.warn('[MIASTO_3PODLOZE] brak:', pl);
          im.src = new URL(`../grafika/${pl}`, import.meta.url).href;
        });
      }
    }
  } catch (e) { /* bez bruku */ }
  let wejsciePlacu = null;
  // K2b (Ati, 20 XII): dynamiczny środek placu Grobowca względem OBOZY[2] (działa zarówno na 6000×4500 jak i 8000×6000)
  const GROB_CX = (OBOZY[2] && OBOZY[2].x) || 4300;
  const GROB_CY = (OBOZY[2] && (OBOZY[2].y - 45)) || 3335;
  const GROB_DX = GROB_CX - 4300, GROB_DY = GROB_CY - 3335;
  // K3a (Sal + Ati): szerszy, otwarty kamienny dziedziniec Grobowca w spójnej perspektywie ze schodami (bez niebieskich kręgów kałuż i bez wielkich „poduszek”)
  if (GROBOWIEC && (kafelBruku || (obrazyVfx['grob-posadzka'] && obrazyVfx['grob-posadzka'].arkusz))) try {
    const S = 0.5, X0 = GROB_CX - 480, Y0 = GROB_CY - 255, W = 960 * S, H = 640 * S, cx = GROB_CX, cy = GROB_CY;
    let q = 322; const l = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    const px = (x, y) => [(x - X0) * S, (y - Y0) * S], nowe = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const m = nowe(), gm = m.getContext('2d'); gm.fillStyle = '#fff'; gm.beginPath();
    for (let k = 0; k <= 48; k++) { const a = k / 48 * Math.PI * 2, r = 0.93 + l() * 0.10, [x, y] = px(cx + Math.cos(a) * 385 * r, cy + Math.sin(a) * 212 * r); if (k) gm.lineTo(x, y); else gm.moveTo(x, y); }
    gm.closePath(); gm.fill();
    // szerokie, naturalne otwarcie na nowy błotnisty trakt z południa
    gm.beginPath(); { const P4 = [[cx - 240, cy + 125], [cx + 240, cy + 125], [cx + 195, cy + 285], [cx - 195, cy + 285]].map(([x, y]) => px(x, y)); P4.forEach(([x, y], i) => i ? gm.lineTo(x, y) : gm.moveTo(x, y)); } gm.closePath(); gm.fill();
    gm.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 16; i++) { const a = l() * Math.PI * 2, d = 0.62 + l() * 0.36, [x, y] = px(cx + Math.cos(a) * 385 * d, cy + Math.sin(a) * 212 * d), r = (12 + l() * 22) * S;
      gm.beginPath(); gm.ellipse(x, y, r * 1.4, r * 0.7, 0, 0, Math.PI * 2); gm.fill(); }
    const c = nowe(), g = c.getContext('2d'), PS = obrazyVfx['grob-posadzka'];
    if (PS && PS.arkusz) {
      const dw = 230 * S, dh = dw * PS.h / PS.w;
      for (let y = -dh * 0.3; y < H; y += dh * 0.62) for (let x = -dw * 0.3 + ((y / dh) % 2) * dw * 0.3; x < W; x += dw * 0.66) {
        g.save(); g.translate(x + dw / 2, y + dh / 2); g.rotate((l() - 0.5) * 0.35); g.scale(l() < 0.5 ? -1 : 1, 1); g.drawImage(PS.arkusz, PS.x, PS.y, PS.w, PS.h, -dw / 2, -dh / 2, dw, dh); g.restore(); }
    } else { const tw = kafelBruku.width * 0.45 * S;
    const kb = document.createElement('canvas'); kb.width = kafelBruku.width; kb.height = kafelBruku.height;
    { const gk = kb.getContext('2d'); gk.filter = 'brightness(1.45) contrast(1.1)'; gk.drawImage(kafelBruku, 0, 0); }
    for (let y = 0; y < H; y += tw) for (let x = 0; x < W; x += tw) g.drawImage(kb, x, y, tw, tw); }
    g.globalCompositeOperation = 'destination-in'; g.filter = `blur(${Math.round(16 * S)}px)`; g.drawImage(m, 0, 0); g.filter = 'none';
    g.globalCompositeOperation = 'source-atop';
    const gr = g.createRadialGradient(...px(cx, cy - 35), 75 * S, ...px(cx, cy), 410 * S); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.52)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const cien = nowe(), gc = cien.getContext('2d'); gc.filter = `blur(${Math.round(14 * S)}px)`; gc.drawImage(m, 0, 0); gc.filter = 'none'; gc.globalCompositeOperation = 'source-in'; gc.fillStyle = 'rgba(0,0,0,0.68)'; gc.fillRect(0, 0, W, H);
    const spC = new P.Sprite(tx(cien)); spC.scale.set(1 / S); spC.position.set(X0, Y0 + 8); brukC.addChild(spC);
    const sp = new P.Sprite(tx(c)); sp.scale.set(1 / S); sp.position.set(X0, Y0); sp.tint = PS && PS.arkusz ? 0xc8c4ba : 0xb0aea6; brukC.addChild(sp);
    {
      const w = nowe(), gw = w.getContext('2d'); gw.drawImage(c, 0, 0); const [ex, ey] = px(cx, cy + 205), gr = gw.createRadialGradient(ex, ey, 0, ex, ey, 210 * S);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.82)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      gw.globalCompositeOperation = 'destination-in'; gw.save(); gw.translate(ex, ey); gw.scale(1, 0.45); gw.translate(-ex, -ey); gw.fillStyle = gr; gw.fillRect(0, 0, W, H / 0.45); gw.restore();
      wejsciePlacu = new P.Sprite(tx(w)); wejsciePlacu.scale.set(1 / S); wejsciePlacu.position.set(X0, Y0); wejsciePlacu.tint = sp.tint; }
  } catch (e) { /* bez placyku */ }
  const droga = new P.Container(), drogaObraz = DROGI ? new P.Sprite(T.droga) : null;   // v585: obraz drogi jest dzieckiem, bo lokacje z wzorców leżą w tym samym pojemniku we współrzędnych świata (bez karty graficznej spadały obok)
  if (DROGI) { drogaObraz.scale.set(O.SKALA_DROGI); drogaObraz.position.set(DROGI.x, DROGI.y); droga.addChild(drogaObraz); }
  if (RYS.krok1Czysty) brukC.visible = false;   // M1 (Krok 1): tymczasowo bez starej kostki (Miasto + Grobowiec)
  // audyt_v348 (03_Grobowiec #1): przyciemnienie jasnoszarych wstęg dróg Kurhanu w ciemny, mokry, błotnisto-żwirowy trakt
  if (!RYS.krok1Czysty) for (const k of kafleDrogi) { const sp = new P.Sprite(tx(k.c)); sp.scale.set(O.SKALA_DROGI); sp.position.set(k.x, k.y); if (RYS.droga) { sp.tint = RYS.droga.tint; sp.alpha = 1; } droga.addChild(sp); }   // 11 XII (Rozdz. 04): rozjaśnione z 0x7a7264, bo w nocy droga znikała w trawie i plac wyglądał jak wyspa
  let zyweDrogi = null;
  const DROGA_RYS = (() => { let L = DROGA; for (const o of (RYS.droga && RYS.droga.pas && RYS.droga.pas.objazd) || []) { const blisko = ([x, y]) => { let n = 0, d = 1e9; L.forEach((q, i) => { const e = Math.hypot(q.x - x, q.y - y); if (e < d) { d = e; n = i; } }); return n; };   // v679: odcinek traktu narysowany inaczej niż biegnie w regułach gry
    let a = blisko(o[0]), b = blisko(o[o.length - 1]), P = o.map(([x, y]) => ({ x, y })); if (a > b) { [a, b] = [b, a]; P.reverse(); } L = [...L.slice(0, a), ...P, ...L.slice(b + 1)]; } return L; })();
  if (PAS_DROGI) {
    const zaMurem = (x, y) => { if (wMiescie(x, y)) return 0; for (let m = 12; m < 60; m += 12) if (wMiescie(x, y, m)) return m / 60; return 1; };   // w murach jest bruk
    const trop = (pkt, skala, od) => ({ pkt, skala, od, krycie: (x, y, s, L) => Math.min(1, s / 130, (L - s + 20) / 70) * zaMurem(x, y) });   // odnoga wyrasta ze środka traktu, więc nie zostaje pas trawy na styku
    const D = [{ pkt: DROGA_RYS, skala: RYS.droga.pas.skala || 1, od: 0.1, krycie: RYS.droga.pas.zanik ? (x, y, s, L) => Math.max(0, Math.min(1, (L - s) / RYS.droga.pas.zanik)) : zaMurem }, ...TROPY.map((t, i) => ({ ...trop(t.pkt, 0.34 + t.szer / 200, 0.13 + i * 0.37), bezSpodu: t.bezSpodu })), ...SCIEZKI.map((q, i) => trop(q, 0.45, 0.5 + i * 0.23))];
    if (RYS.droga.pas.zwrotnice) for (let i = 1; i < D.length; i++) if (!D[i].bezSpodu) D[i] = odnogaZTraktu(D[i], D[0], PAS_DROGI.width, PAS_DROGI.height);   // v783: koleiny odnogi schodzą się z koleinami traktu
    for (const q of ROZDZIAL.mapa.place || []) { const [za, zb] = q.zanik; D.push({ pkt: gladka(q.pkt.map(([x, y]) => ({ x, y }))), skala: q.skala, gladko: true, wierzch: true, krycie: (x, y, s, L) => Math.max(0, Math.min(1, s / za, (L - s) / zb)) }); }   // v690: udeptane błoto bez kolein
    for (const [n, a, b, za, zb, sila = 1] of ROZDZIAL.mapa.drogiWierzch || []) { const d = D[n === 'droga' ? 0 : 1 + TROPY.findIndex(t => t.id === n)], s0 = naDrodze(d.pkt, a), s1 = naDrodze(d.pkt, b);   // v582: ten sam pas drugi raz, na obrazie lokacji, widoczny tylko na odcinku
      D.push({ ...d, wierzch: true, krycie: (x, y, s) => Math.max(0, Math.min(1, (s - s0) / za, (s1 - s) / zb)) * sila }); }
    const mal = RYS.droga.pas.mal && obrazyKurhanu[RYS.droga.pas.mal.rys] ? RYS.droga.pas.mal : null;   // v651: błoto malowane jak na podwórku
    zyweDrogi = zrobDrogi(P, PAS_DROGI, mal ? obrazyKurhanu[mal.rys] : obrazKaflaDrogi, D.filter(d => d.wierzch || !d.bezSpodu), mal ? mal.tint : RYS.droga.pas.tint, mal);
    droga.addChild(zyweDrogi.C);
  }
  const jasneWz = KLIMAT?.dzien?.lokacje || {}, dzienWz = []; let dzienWzIle = 0;   // v898: jasny malowany kamień w dzień schodzi do poziomu reszty mapy, nocą bez zmian
  let runaWz = null, plytaWz = null, zywaWoda = null, zywaTafla = null; const nurtyWz = [], kolaWz = [], zarWz = [];
  if (KLIMAT?.woda && WODA) droga.addChild(cienNaWodzie(P, { W: SZER, H: WYS, glebia, chata: CHATA_WIEDZMY, kladki: KLADKI, PERSP }));   // v845: prawie czarny cień na wodzie, pod obrazem chaty z podestem
  // v552: lokacje 1:1 z wzorców Sala: tło pod postaciami i paski zasłon (płot, nagrobki, bryły) z własną głębią
  let zimnyKrag = null;
  for (const w of WZORCE) { const im = obrazyKurhanu['wz-' + w.id]; if (!im) continue; const sp = new P.Sprite(P.Texture.from(im)); sp.scale.set(w.kx, w.ky); sp.position.set(w.x, w.y); sp.tint = w.tint || 0xffffff; if (jasneWz[w.id]) dzienWz.push({ s: sp, b: sp.tint, j: jasneWz[w.id] });
    if (w.poklad && karta && STRUMYK.length && ['woda', 'nurt', 'kafel'].every(n => obrazyKurhanu['wz-' + w.id + '-' + n])) try { zywaWoda = zrobWode(P, obrazyKurhanu, w, STRUMYK, obrazKaflaDrogi, T.mgla, ODNOGI, ROZDZIAL.mapa.brod); droga.addChild(zywaWoda.strumien); } catch (e) { console.warn('[WODA]', e); }   // v563: płynący strumień (woda.js)
    if (w.tafla && TAFLA) { if (karta && ['woda', 'nurt', 'kafel'].every(n => obrazyKurhanu['wz-' + w.id + '-' + n])) try { zywaTafla = zrobTafle(P, obrazyKurhanu, w, TAFLA, obrazKaflaDrogi); droga.addChild(zywaTafla.spod); } catch (e) { console.warn('[TAFLA]', e); }   // v564 (B3): całe jezioro z odpływem i zatoką młyńską
      if (!zywaTafla) { const g = new P.Graphics(); g.lineStyle(46, 0x1c1812, 0.8); g.beginFill(0x1b2930); g.drawPolygon(TAFLA.brzeg.flatMap(q => [q.x, q.y])); g.endFill(); droga.addChild(g); } }
    droga.addChild(sp); if (zywaWoda && w.poklad) droga.addChild(zywaWoda.obraz); if (w.splywy && karta && ['woda', 'nurt'].every(n => obrazyKurhanu['wz-' + w.id + '-' + n])) try { const n = zrobNurt(P, obrazyKurhanu, w.id === 'mlyn' ? { ...w, doJeziora: [w.y + 680, w.y + 770] } : w, T.mgla, TAFLA); nurtyWz.push(n); droga.addChild(n.obraz); } catch (e) { console.warn('[NURT]', e); }   // v565 (B4): próg młynówki i zatoka
    if (zywaTafla && w.tafla) { zywaTafla.kregi.scale.y = 0.62; droga.addChild(zywaTafla.obraz, zywaTafla.kregi); }
    if (w.zar) for (const n of ['zar', 'zark']) { const im = obrazyKurhanu['wz-' + w.id + '-' + n]; if (!im) continue; const [x, y, kx, ky, lin, sekret] = w.zar, bt = P.BaseTexture.from(im), pas = n === 'zar' ? im.width : 32;
      for (let u = 0; u < im.width; u += pas) { const q = new P.Sprite(new P.Texture(bt, new P.Rectangle(u, 0, Math.min(pas, im.width - u), im.height))), X = x + (u + pas / 2) * kx, i = Math.max(1, lin.findIndex(p => p[0] >= X)), A = lin[i - 1], B = lin[i]; q.position.set(x + u * kx, y); q.scale.set(kx, ky); q.blendMode = P.BLEND_MODES.ADD;
        const wBryle = X > lin[0][0] - pas && X < lin[lin.length - 1][0] + pas; if (n === 'zar') droga.addChild(q); else if (wBryle) q.zIndex = A[1] + (B[1] - A[1]) * Math.max(0, Math.min(1, (X - A[0]) / (B[0] - A[0]))) + 0.8; else continue; zarWz.push({ s: q, z: n === 'zar' ? null : q.zIndex, sekret, f: n === 'zar' ? 0 : 0.7 }); } }   // v569 (B8): światło run Kręgu Menhirów, na ziemi i na ołtarzu
    if (w.id === 'karawana' && obrazyKurhanu['wz-karawana-krag']) { const k = new P.Sprite(P.Texture.from(obrazyKurhanu['wz-karawana-krag'])); k.scale.set(w.kx, w.ky); k.position.set(w.x + 640 * w.kx, w.y + 440 * w.ky); k.tint = sp.tint; droga.addChild(k); zimnyKrag = { sp: k, x: w.x + 764 * w.kx, y: w.y + 524 * w.ky }; }   // v850: namalowany krąg kamieni widać dopiero, gdy ognisko przeniesie się dalej (noce 2–4)
    if (w.runa && obrazyKurhanu['wz-' + w.id + '-runa']) {   // v562 (A4): światło run na ziemi i na kamieniu, płyta w portalu (zjeżdża w ziemię po ostatniej nocy)
      runaWz = { L: [], doda(n, C, z = 0) { const im = obrazyKurhanu['wz-' + w.id + '-' + n]; if (!im) return; const q = new P.Sprite(P.Texture.from(im)); q.position.set(w.runa[0], w.runa[1]); q.scale.set(w.runa[2], w.runa[3]); q.blendMode = P.BLEND_MODES.ADD; q.alpha = 0; q.zIndex = z; C.addChild(q); this.L.push(q); }, z: w.runa[4], set alpha(v) { for (const q of this.L) q.alpha = v * 0.85; } };
      runaWz.doda('runa', droga);
      if (w.plyta && obrazyKurhanu['wz-' + w.id + '-plyta']) { const Q = w.plyta, s = new P.Sprite(P.Texture.from(obrazyKurhanu['wz-' + w.id + '-plyta'])), m = new P.Graphics(); s.position.set(Q.x, Q.y); s.scale.set(Q.kx, Q.ky); s.tint = w.tint || 0xffffff; m.beginFill(0xffffff); m.drawPolygon(Q.otwor.flat()); m.endFill(); s.mask = m; droga.addChild(s, m); plytaWz = { s, Q }; }
    } }
  if (zyweDrogi) droga.addChild(zyweDrogi.wierzch);
  if (zyweDrogi) for (const q of ROZDZIAL.mapa.brukWierzch || []) { const im = obrazyKurhanu[q.rys]; if (!im) continue; const s = new P.Sprite(P.Texture.from(im)); s.position.set(q.x, q.y); s.scale.set(q.kx, q.ky); s.tint = q.tint; droga.addChild(s); if (q.lok && jasneWz[q.lok]) dzienWz.push({ s, b: q.tint, j: jasneWz[q.lok] }); }   // v908: lok: nakładka ciemnieje w dzień razem z placem swojej lokacji. v690: kamienie bruku na błocie
  { const z = zywaWoda && ROZDZIAL.mapa.zrodlo; if (z && ['', '-woda', '-nurt'].every(n => obrazyKurhanu['wz-zrodlo' + n])) try { const s = new P.Sprite(P.Texture.from(obrazyKurhanu['wz-zrodlo'])), n = zrobNurt(P, obrazyKurhanu, z, T.mgla); s.position.set(z.x, z.y); s.scale.set(z.kx, z.ky); s.tint = z.tint; nurtyWz.push(n); droga.addChild(s, n.obraz); } catch (e) { console.warn('[ZRODLO]', e); } }   // v582: potok wypływa ze skał pod Strażnicą
  // v264: strumyk (Ati, strumyk.png 512×1024, bezszwowy w pionie) na drodze, mostek nad nim (BUDOWLE, płaski); początek gaśnie pod skałami, koniec w starorzeczu
  if (STRUMYK.length && !zywaWoda && obrazyKurhanu.strumyk) try { const r = O.ramkaDrogi(STRUMYK), sp = new P.Sprite(tx(O.obrazDrogi(null, obrazyKurhanu.strumyk, STRUMYK, 91, 110, 120, null, 0, { szer: STRUMYK_SZER, poszarpana: true, wlasneBrzegi: true })));
    sp.tint = 0xf0f0f6; sp.scale.set(O.SKALA_DROGI); sp.position.set(r.x, r.y); droga.addChild(sp); } catch (e) { /* bez strumyka */ }
  if (UJSCIE.length && obrazyKurhanu.strumyk) try { const r = O.ramkaDrogi(UJSCIE), sp = new P.Sprite(tx(O.obrazDrogi(null, obrazyKurhanu.strumyk, UJSCIE, 93, 110, 120, null, 0, { szer: STRUMYK_SZER * 0.9, poszarpana: true, wlasneBrzegi: true })));
    sp.tint = 0xf0f0f6; sp.scale.set(O.SKALA_DROGI); sp.position.set(r.x, r.y); droga.addChild(sp); } catch (e) { /* bez ujścia */ }   // v299: rzeczka ze stawu za mapę
  // v272 (Patryk 4 XII 1:06: „żeby ta rzeczka płynęła”, Ati: smugi wzdłuż koryta w stronę stawu): jasne, miękkie smugi płyną z nurtem
  // po wodzie strumyka, pod mostkiem (warstwa drogi). Gasną przy źródle pod skałami i przy ujściu do stawu.
  const nurt = (() => {
    if (!STRUMYK.length || zywaWoda) return null;
    const C = new P.Container(); droga.addChild(C);
    const dl = [0]; for (let i = 1; i < STRUMYK.length; i++) dl.push(dl[i - 1] + Math.hypot(STRUMYK[i].x - STRUMYK[i - 1].x, STRUMYK[i].y - STRUMYK[i - 1].y));
    const L = dl[dl.length - 1], smugi = [];
    for (let i = 0; i < 90; i++) { const sp = new P.Sprite(T.cieplo); sp.anchor.set(0.5); sp.blendMode = P.BLEND_MODES.ADD; sp.tint = 0xcfe4ff; C.addChild(sp);
      smugi.push({ sp, s: Math.random() * L, off: (Math.random() * 2 - 1) * 34, v: 38 + Math.random() * 30, dlug: 26 + Math.random() * 34, a: 0.1 + Math.random() * 0.14, faza: Math.random() * TAU }); }
    let j = 0;
    const punkt = (s2) => { if (s2 < dl[j]) j = 0; while (j < dl.length - 2 && dl[j + 1] < s2) j++; const a = STRUMYK[j], b2 = STRUMYK[j + 1], q = (s2 - dl[j]) / ((dl[j + 1] - dl[j]) || 1); return { x: a.x + (b2.x - a.x) * q, y: a.y + (b2.y - a.y) * q, kat: Math.atan2(b2.y - a.y, b2.x - a.x) }; };
    return (dt, t) => {
      for (const m of smugi) {
        m.s += m.v * dt; if (m.s > L) { m.s -= L; m.off = (Math.random() * 2 - 1) * 34; }
        const p2 = punkt(m.s), nx = -Math.sin(p2.kat), ny = Math.cos(p2.kat), kr = Math.min(1, m.s / 260, (L - m.s) / 380);
        m.sp.position.set(p2.x + nx * m.off, p2.y + ny * m.off * 0.6); m.sp.rotation = p2.kat;
        m.sp.width = m.dlug; m.sp.height = 5 + m.dlug * 0.08; m.sp.alpha = Math.max(0, kr) * m.a * (0.65 + 0.35 * Math.sin(t * 1.7 + m.faza));
      }
    };
  })();
  // SPEC M1: wszystkie tropy i ścieżki korzystają z nowego ciemnego błotnistego kafla Sala (droga-k3a.png) zamiast starej niebieskawej ścieżki
  const kafelTropu = obrazKaflaDrogi || obrazyKurhanu['sciezka-lesna'] || null;
  if (!RYS.krok1Czysty && !PAS_DROGI) {
  TROPY.forEach((t, i) => { try { const r = O.ramkaDrogi(t.pkt), sp = new P.Sprite(tx(O.obrazDrogi(null, kafelTropu, t.pkt, 61 + i, 110, 40, DROGA, 0, { szer: t.szer, poszarpana: true, wlasneBrzegi: true })));
    sp.tint = RYS.droga ? RYS.droga.tint : 0xffffff; sp.alpha = 1; sp.scale.set(O.SKALA_DROGI); sp.position.set(r.x, r.y); droga.addChildAt(sp, 0); } catch (e) { /* bez tropu */ } });
  // audyt_v348 (Rozdz. 04): usunięta brązowa łata błota pod progiem bramy (zwiększony margines 420 j. + wykluczenie w mieście)
  if (obrazyKurhanu['bloto-rozwidlenie']) for (const p of BLOTA) { if (wMiescie(p.x, p.y, 120) || BUDOWLE.some(b => (b.rys === 'brama-miasta' || b.rys === 'brama_miasto_nowa') && Math.hypot(b.x - p.x, b.y - p.y) < 420)) continue;
    const sp = new P.Sprite(P.Texture.from(obrazyKurhanu['bloto-rozwidlenie'])); sp.anchor.set(0.5, 0.47); sp.scale.set(215 / 256); sp.position.set(p.x, p.y); sp.tint = RYS.bloto; sp.alpha = 0.72; droga.addChildAt(sp, 0); }
  SCIEZKI.forEach((sc, i) => { const r = O.ramkaDrogi(sc), sp = new P.Sprite(tx(O.obrazDrogi(null, kafelTropu, sc, 41 + i, 0, 40, DROGA, 0, { szer: 50, poszarpana: true, wlasneBrzegi: true }))); sp.tint = RYS.droga ? RYS.droga.tint : 0xffffff; sp.alpha = 1; sp.scale.set(O.SKALA_DROGI); sp.position.set(r.x, r.y); droga.addChildAt(sp, 0); });
  if (kafelTropu) {
    const latka = (x, y, r, szerKafla) => {
      const S = 2, W = Math.ceil(r * 2 * S), cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d');
      const k = szerKafla / kafelTropu.width * S, sw = kafelTropu.width * 0.5, sh = kafelTropu.height, tw = sw * k, th = sh * k;
      for (let yy = -th; yy < W + th; yy += th * 0.98) for (let xx = -tw * 0.3; xx < W; xx += tw * 0.92) g.drawImage(kafelTropu, kafelTropu.width * 0.25, 0, sw, sh, xx, yy + ((xx / tw) % 2) * th * 0.37, tw, th);
      const gr = g.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); gr.addColorStop(0, 'rgba(0,0,0,0.92)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.78)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.32)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = gr; g.fillRect(0, 0, W, W);
      const sp = new P.Sprite(P.Texture.from(cv)); sp.anchor.set(0.5); sp.scale.set(1 / S, 0.65 / S); sp.position.set(x, y); if (RYS.droga) { sp.tint = RYS.droga.tint; sp.alpha = RYS.droga.alfaLatki; } droga.addChild(sp);
    };
    for (const pk of [...TROPY.map(t => t.pkt), ...SCIEZKI]) {
      const i = pk.findIndex(q => odDrogi(q.x, q.y) > DROGA_SZER * 0.5); if (i < 1) continue;
      const q = pk[i], z = pk[0], mx = (q.x + z.x) / 2, my = (q.y + z.y) / 2;
      if (BUDOWLE.some(b => (b.rys === 'brama-miasta' || b.rys === 'brama_miasto_nowa') && Math.hypot(b.x - mx, b.y - my) < 280)) continue;
      latka(mx, my, DROGA_SZER * 1.45, DROGA_SZER * 1.55);
    }
  }
  if (wejsciePlacu) droga.addChild(wejsciePlacu);
  }
  // v523 (Tura 1: „próg chaty z prog_kamienny_kurhan”): na Kurhanie pod drzwiami domów kamienne progi Atiego zamiast starych
  // płaskich, sinych płyt (świeciły jak naklejone bloki, np. pod stajnią). Stoją nad jasną półką z obrazu domu, za bohaterem.
  const progiAti = ROZDZIAL.id === 'kurhan' && PROGI.length;
  if (progiAti) zaladujAti(P, 'prog').then(T => { if (!T.length) for (const p of PROGI) { const im = obrazyKurhanu[p.prawy ? 'prog-prawy' : 'prog-lewy']; if (!im) continue; const sp = new P.Sprite(P.Texture.from(im)); sp.anchor.set(0.5, 0.47); sp.scale.set(120 / 256); sp.position.set(p.x, p.y); sp.tint = 0xc4c4cc; droga.addChild(sp); }
    else PROGI.forEach((p, i) => { const sp = new P.Sprite(T[i % 2]), k = (p.n === 'dom-chata' ? 132 : 118) / 300; sp.anchor.set(0.5, 0.5); sp.scale.set(p.prawy ? k : -k, k);
      sp.position.set(p.x + (p.prawy ? -6 : 6), p.y - 4); sp.zIndex = p.y - 15; sp.tint = cieplej(0x8e8c88); aktorzy.addChild(sp); }); });
  if (!progiAti) for (const p of PROGI) { const im = obrazyKurhanu[p.prawy ? 'prog-prawy' : 'prog-lewy']; if (!im) continue; const sp = new P.Sprite(P.Texture.from(im)); sp.anchor.set(0.5, 0.47); sp.scale.set(120 / 256); sp.position.set(p.x, p.y); sp.tint = 0xc4c4cc; droga.addChild(sp); }
  // v256: błotne ślady TRAKTY_MIASTA kaflem tropu; v257: zamiast nich uliczki z bruk-uliczka (wyżej, przy bruku)
  const drogaPolnoc = new P.Container();                 // droga na bagno, na północ od chaty (tylko polana)
  const podworko = new P.Sprite(T.podworko); podworko.position.set(CHATA.x, CHATA.y); podworko.scale.set(CHATA.skala);
  // v192b (Patryk 1 XII, zrzut: „próg dalej linia ucięta”): bez dachu podwórko też jest z obrazu wnętrza, inaczej na linii ścian
  // stykały się dwa różne rysunki błota. Przenika się razem z dachem.
  const podworkoIzby = new P.Sprite(bezDachu ? tx(wytnij(bezDachu, [DOM, false])) : P.Texture.EMPTY); podworkoIzby.position.set(CHATA.x, CHATA.y); podworkoIzby.scale.set(CHATA.skala); podworkoIzby.visible = false;
  const plotyIzby = [];
  const izbaSpod = new P.Sprite(bezDachu ? tx(wytnij(bezDachu, [DOM, true], [PRZOD, false])) : P.Texture.EMPTY);
  const izbaPrzod = new P.Sprite(bezDachu ? tx(wytnij(bezDachu, [DOM, true], [PRZOD, true])) : P.Texture.EMPTY);
  for (const s of [izbaSpod, izbaPrzod]) { s.position.set(CHATA.x, CHATA.y); s.scale.set(CHATA.skala); s.visible = false; }
  izbaPrzod.zIndex = CHATA.podstawa;
  const sladyRT = P.RenderTexture.create({ width: SZER, height: WYS, resolution: Math.min(0.5, 4096 / SZER, 4096 / WYS) });
  const slady = new P.Sprite(sladyRT);
  // v195 (Patryk i Antigravity, polana 4 i bagno 4: pod koniec nocy polana to czerwony dywan, kręgi ataków bossa giną w krwi):
  // świeża krew leży osobno, przez ~25 s ciemnieje do brązu i blednie do 40%, potem wsiąka w ślady na stałe. Na wodzie się rozmywa i znika.
  const krewC = new P.Container(), krewZ = [];
  const cienie = new P.Container();
  const aktorzy = new P.Container(); aktorzy.sortableChildren = true; const noweAkt = [], oswietleni = []; aktorzy.on('childAdded', c => { if (noweAkt.length > 20000) noweAkt.length = 0; noweAkt.push(c); });
  const echa = new P.Graphics();                 // powidoki uniku bohatera rysowanego kodem
  const echaS = new P.Container();               // powidoki uniku bohatera z Gemini: przygaszone kopie obrazu
  const powietrze = new P.Container();           // krew w locie
  const znakiZiemia = new P.Graphics();          // zapowiedź uderzenia kolosa i fala po nim: leżą na ziemi
  const para = new P.Graphics();                 // oddech w zimnej nocy
  // v286 (Patryk 4 XII 18:55, film „fioletowe”: „fioletowe kółka kiepsko wyglądają”): przy ładowaniu mocnego ciosu zamiast płaskich
  // fioletowych kół lecą miękkie smugi z ogonem (rysowane jaśniej, mieszanie ADD), a przy ostrzu rośnie poświata.
  const smugiKl = new P.Graphics(); smugiKl.blendMode = P.BLEND_MODES.ADD; const smugiKlL = []; let ladSp = null;   // paczka wdrożeniowa (7 XII): vfx_ladowanie_ataku_sheet pod ciężkim ciosem
  // Dym z komina i iskry z paleniska w izbie: chata ma wyglądać na zamieszkaną (Patryk, 25 XI 20:40, „dym z komina … jest w miejscu”).
  // Dym był namalowany na obrazie chaty i stał; teraz obłoki wychodzą z wylotu, rosną, płyną z wiatrem i bledną.
  const dymK = new P.Graphics(), dymy = [], iskryIzby = [];
  const KOMIN = CHATA.wz ? { ...CHATA.komin } : { x: CHATA.x + 768 * CHATA.skala, y: CHATA.y + 146 * CHATA.skala };
  let dymNa = 0, iskraNa = 0;
  const dymKominS = new P.Container(), dymKominL = [0, 1, 2].map(() => { const sp = new P.Sprite(); sp.anchor.set(0.22, 0.96); dymKominS.addChild(sp); return sp; }); dymKominS.visible = false;   // v461: 3 smugi w płynnej pętli
    // v312 (Patryk, 5 XII 02:30): smuga dymu z gifa nad kominem
  const trupyC = new P.Container();              // ciała leżą jako ostre obrazy, aż wsiąkną
  const ozdoby = new P.Container();                // kępy trawy, mchu i liści z arkuszy Przemka: leżą pod krwią
  // Bagno (27 XI): woda wszędzie, ląd to wyspy, grobla i kładki (swiat.js, glebia()). Woda to obraz liczony raz z mapy głębokości
  // w 1/8 rozdzielczości i wygładzony przy powiększaniu, więc brzegi są miękkie i zgadzają się z tym, gdzie da się chodzić.
  // Zastępcze, dopóki nie przyjdą kafle ziemi i wody z Gemini (docs/bagno.md).
  const wodaG = new P.Container();
  if (RYS.mokraZiemia) {   // E0.3at: kolory z danych rozdziału (dziś Bagno)
    // audyt_v348 (02_Bagno Paczka 1 #2): przyciemnienie drogi pod klimat Bagna, miękkie rozmyte krawędzie wtopione w mokre błoto
    const MZ = RYS.mokraZiemia;
    ziemia.tint = obrazZiemi ? (MZ.ziemiaObraz || 0xffffff) : MZ.ziemia; plamy.tint = MZ.plamy;   // v523: z obrazem ziemi też przyciemnienie (ciemny torf/oliwka pod kolor drzew)
    if (drogaObraz) { drogaObraz.tint = MZ.droga; drogaObraz.alpha = MZ.drogaAlfa; }
    if (!PAS_DROGI) try { droga.filters = [new P.BlurFilter(MZ.drogaRozmycie, 1)]; } catch (e) { /* */ }
  }
  const ruchomaWoda = [], odbiciaB = new P.Container();   // v584: odbiciaB: drzewa odbite w wodzie, pod ziemią wysp, więc lądem się przycinają
  if (WODA) {   // E0.3at: woda z brzegami i kładki tam, gdzie mapa ma wodę między wyspami
    const K = 8, w = Math.ceil(SZER / K), h = Math.ceil(WYS / K), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d'), im = cx.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const g = glebia(x * K + K / 2, y * K + K / 2), i4 = (y * w + x) * 4;
      if (g <= -0.15) continue;
      const sz = 0.5 + 0.5 * Math.sin(x * 0.37 + y * 0.21) * Math.sin(x * 0.11 - y * 0.29);
      let r, gg, bb, a;
      if (g <= 0) { r = 52; gg = 48; bb = 32; a = (g + 0.15) / 0.15 * 0.35; }                      // mokry brzeg
      else if (g <= 1) { const t = g; r = 52 - 30 * t; gg = 50 - 22 * t; bb = 32 - 12 * t; a = 0.35 + 0.5 * t; }   // płycizna: muł i woda
      else { const t = Math.min(1, (g - 1) / 2); r = 18 - 8 * t + sz * 6; gg = 26 - 10 * t + sz * 6; bb = 22 - 8 * t + sz * 5; a = 0.9 + 0.06 * t; }   // głębia
      d[i4] = r; d[i4 + 1] = gg; d[i4 + 2] = bb; d[i4 + 3] = Math.round(Math.min(1, a) * 255);
    }
    cx.putImageData(im, 0, 0);
    let wodaS;
    if (mokradlo && grunt) wodaS = new P.Container();
    else if (obrazWody) {
      // Woda z Gemini (Patryk, 27 XI 16:55): kafel 1024 px powtarzany jak ziemia (około 460 jednostek), przycięty do mapy głębokości
      // z miękkim brzegiem; im głębiej, tym ciemniej. Liczone raz, w połowie rozdzielczości świata.
      const S = 2, c2 = document.createElement('canvas'); c2.width = Math.ceil(SZER / S); c2.height = Math.ceil(WYS / S);
      const g2 = c2.getContext('2d'), wz = g2.createPattern(obrazWody, 'repeat');
      if (wz.setTransform) wz.setTransform(new DOMMatrix([0.45 / S, 0, 0, 0.45 / S, 0, 0]));
      g2.fillStyle = wz; g2.globalAlpha = WODA ? 0.42 : 1; g2.fillRect(0, 0, c2.width, c2.height); g2.globalAlpha = 1;   // v494: stonowana faktura, żeby zawijasy nie wyglądały jak nadruk
      const cien = document.createElement('canvas'), maska = document.createElement('canvas'); cien.width = maska.width = w; cien.height = maska.height = h;
      const ci = cien.getContext('2d').createImageData(w, h), ma = maska.getContext('2d').createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const g = glebia(x * K + K / 2, y * K + K / 2), i4 = (y * w + x) * 4;
        // 27 XI 23:40 (Patryk: „stoje jak na mapie”, „a to jest woda”): bohater nie wchodzi do wody, więc woda jest pełna od samego
        // brzegu (głębia 0,02, PROG_BOHATERA), z wąskim pasem mokrego mułu tuż przed nią. Gdzie widać wodę, tam się nie wejdzie.
        ci.data[i4] = 8; ci.data[i4 + 1] = 20; ci.data[i4 + 2] = 22; ci.data[i4 + 3] = Math.round(255 * (g <= 0.02 ? 0.4 : 0.42 + 0.22 * Math.min(1, g / 2)));
        ma.data[i4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (g + 0.08) / 0.28)));   // v494: szersze, miękkie przejście obrazu wody przez mokry brzeg
      }
      cien.getContext('2d').putImageData(ci, 0, 0); maska.getContext('2d').putImageData(ma, 0, 0);
      g2.imageSmoothingEnabled = true;
      g2.drawImage(cien, 0, 0, c2.width, c2.height);
      g2.globalCompositeOperation = 'destination-in'; g2.drawImage(maska, 0, 0, c2.width, c2.height); g2.globalCompositeOperation = 'source-over';
      // v495: osobny pas mokrego torfu, bo przy wczytanej teksturze gałąź canvasowej wody pomijała jej brązowy brzeg.
      // Rozmyty próg po obu stronach linii wody osadza taflę na brzegu bez zmiany kolizji ani głębi.
      const cb = document.createElement('canvas'); cb.width = c2.width; cb.height = c2.height;
      const gb = cb.getContext('2d'), wzB = obrazZiemi && gb.createPattern(obrazZiemi, 'repeat'), ib = gb.createImageData(cb.width, cb.height), db = ib.data;
      if (wzB) { if (wzB.setTransform) wzB.setTransform(new DOMMatrix([0.45 / S, 0, 0, 0.45 / S, 0, 0])); gb.fillStyle = wzB; }
      else gb.fillStyle = '#303329';
      gb.globalAlpha = wzB ? 0.34 : 1; gb.fillRect(0, 0, cb.width, cb.height); gb.globalAlpha = 1;
      gb.globalCompositeOperation = 'source-atop'; gb.fillStyle = 'rgba(17, 22, 16, 0.54)'; gb.fillRect(0, 0, cb.width, cb.height); gb.globalCompositeOperation = 'source-over';
      const gladz = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
      for (let y = 0; y < cb.height; y++) for (let x = 0; x < cb.width; x++) {
        const g = glebia(x * S + S / 2, y * S + S / 2), i4 = (y * cb.width + x) * 4;
        const a = 0.58 * gladz((g + 0.24) / 0.24) * gladz((0.16 - g) / 0.16);
        db[i4] = db[i4 + 1] = db[i4 + 2] = 255; db[i4 + 3] = Math.round(a * 255);
      }
      const mb = document.createElement('canvas'); mb.width = cb.width; mb.height = cb.height; mb.getContext('2d').putImageData(ib, 0, 0);
      gb.globalCompositeOperation = 'destination-in'; gb.drawImage(mb, 0, 0); gb.globalCompositeOperation = 'source-over';
      g2.drawImage(cb, 0, 0);
      wodaS = new P.Sprite(P.Texture.from(c2)); wodaS.scale.set(S);
      if (WODA) {
        const warstwyPradu = [];
        for (const [alfa, tint, vx, vy] of [[0.10, 0xa2b4a3, 5.2, -1.6], [0.055, 0x87998f, -2.8, 1.1]]) {
          const maskaWody = new P.Sprite(P.Texture.from(maska)); maskaWody.scale.set(K); maskaWody.position.set(0, 0);
          const prad = new P.TilingSprite(P.Texture.from(obrazWody), SZER, WYS);
          prad.tileScale.set(0.45); prad.alpha = alfa; prad.tint = tint; prad.mask = maskaWody;
          wodaG.addChild(maskaWody, prad); ruchomaWoda.push({ sp: prad, vx, vy });
          warstwyPradu.push(prad);
        }   // v497: dwie powolne warstwy faktury, przycięte maską wody
        // K2 (Ati, 20 XII): bezszwowa tuszowana tekstura mętnej wody (woda-bagno-tekstura.png) zamiast płaskich zawijasów
        const imWodaAti = new Image();
        imWodaAti.onload = () => {
          try {
            const btW = P.BaseTexture.from(imWodaAti); btW.wrapMode = P.WRAP_MODES.REPEAT; btW.mipmap = P.MIPMAP_MODES.ON;
            const texW = new P.Texture(btW);
            if (warstwyPradu[0]) { warstwyPradu[0].texture = texW; warstwyPradu[0].tileScale.set(0.55); warstwyPradu[0].alpha = 0.24; warstwyPradu[0].tint = 0x9cb0a0; }
            if (warstwyPradu[1]) { warstwyPradu[1].texture = texW; warstwyPradu[1].tileScale.set(0.72); warstwyPradu[1].alpha = 0.14; warstwyPradu[1].tint = 0x7e9486; }
          } catch (e) { console.warn('[K2] woda Bagna:', e); }
        };
        imWodaAti.src = new URL('../grafika/ati/woda-bagno-tekstura.png', import.meta.url).href;
      }
    } else { wodaS = new P.Sprite(P.Texture.from(cv)); wodaS.scale.set(K); }
    wodaG.addChild(wodaS);
    const dod = new P.Graphics(); wodaG.addChild(dod);
    let z = 7; const l = () => { z = (z * 1103515245 + 12345) & 0x7fffffff; return z / 0x7fffffff; };
    for (let i = 0, n = 0; !obrazWody && i < 6000 && n < 420; i++) {                // rzęsa i liście grzybieni (bez kafla wody z Gemini)
      const x = l() * SZER, y = l() * WYS, g = glebia(x, y); if (g < 0.6 || g > 1.8) continue;
      const r = 3 + l() * 8; dod.beginFill(l() < 0.3 ? 0x41562f : 0x2a3b22, 0.8); dod.drawEllipse(x, y, r, r * 0.55); dod.endFill(); n++;
    }
    const texK = obrazKladki ? P.Texture.from(obrazKladki) : null;   // kładka z Gemini (Patryk, 27 XI): pas desek powtarzany wzdłuż każdej kładki
    // v187 (Patryk: kładka od chaty na północ „robi wrażenie 2D”, wyglądała jak drabina w górę): kładka leży na ziemi, więc jest rysowana
    // w płaszczyźnie ziemi i spłaszczona w pionie jak cały świat (PERSP). Deski kładki biegnącej na północ są niższe i gęstsze,
    // więc kładka kładzie się na wodzie; szerokość na ekranie zostaje ta sama.
    { const cK = new P.Graphics();                                    // v188: cień kładek na wodzie, pod deskami, przesunięty w dół i w prawo
      for (let k of KLADKI) { const dx = k.b.x - k.a.x, dy = k.b.y - k.a.y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w = k.szer * 1.0; const cx = dx / L * 26, cy = dy / L * 26, k0 = k; k = { a: { x: k0.a.x + cx, y: k0.a.y + cy }, b: { x: k0.b.x - cx, y: k0.b.y - cy } };   /* v703: cień kończy się przed brzegiem */
        cK.beginFill(0x000000, 0.62); cK.drawPolygon([k.a.x + nx * w + 7, k.a.y + ny * w * PERSP + 13, k.b.x + nx * w + 7, k.b.y + ny * w * PERSP + 13, k.b.x - nx * w + 7, k.b.y - ny * w * PERSP + 13, k.a.x - nx * w + 7, k.a.y - ny * w * PERSP + 13]); cK.endFill(); }
      try { cK.filters = [new P.BlurFilter(7, 2)]; } catch (e) { /* bez rozmycia */ }
      if (!KLIMAT?.woda) wodaG.addChild(cK); }
    const kladkiK = new P.Container(); kladkiK.scale.y = PERSP; wodaG.addChild(kladkiK);
    // v483 (do poprawy #35, Sal: „płaskie, niedopasowane deski/paliki przy kładce”): usunięte rysowane wektorowo deski i pale za zarwaną kładką przy chacie (v350)
    for (const k of KLADKI) if (texK) {
      const ax = k.a.x, ay = k.a.y / PERSP, dx = k.b.x - ax, dy = k.b.y / PERSP - ay, L = Math.hypot(dx, dy), fi = Math.atan2(dy, dx);
      const popr = 1 / Math.sqrt(Math.sin(fi) ** 2 + (PERSP * Math.cos(fi)) ** 2), s = (22 * 0.9 * 2.2 * popr) / 177, sx = (22 * 0.9 * 2.2 * 0.8) / 177 / Math.hypot(Math.cos(fi), PERSP * Math.sin(fi));   // v834 (Sal: „czemu te kładki się różnią?”): na ekranie każda kładka ma tę samą szerokość i deski tej samej grubości, w którą stronę by nie szła
        // deski zajmują 177 z 256 px wysokości obrazu
      // v703 (runda 5 Groka, R5-08 i R5-10: „urywa się równą linią”, „prostokątny cień”): każda kładka ma własny obrazek: deski zaczynają się w innym miejscu, na obu końcach
      // toną w błocie nierówną łatą, a pod spodem widać ciemny bok bali. Barwa drewna jak na schodach chaty wiedźmy.
      const cw = Math.ceil((L + 24) / sx), pl = document.createElement('canvas'); pl.width = cw; pl.height = 256; const g = pl.getContext('2d'), iw = obrazKladki.width; let zi = (k.a.x * 7 + k.b.y * 13) | 0;
      const los = () => { zi = (Math.imul(zi ^ (zi >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0; return ((zi ^ (zi >>> 13)) >>> 0) / 4294967296; };
      for (let x = -Math.floor(los() * iw); x < cw; x += iw) g.drawImage(obrazKladki, x, 0);
      const plama = (x, y, r, kol, al) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${kol},${al})`); q.addColorStop(0.55, `rgba(${kol},${al * 0.8})`); q.addColorStop(1, `rgba(${kol},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
      const Z = 62 / sx;
      for (const [k0, zn] of [[0, 1], [cw, -1]]) {
        g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 26; i++) plama(k0 + zn * los() * Z * 1.5, 30 + los() * 196, (10 + los() * 16) / s, '46,44,30', 0.5);
        g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = 20 + i * 27; plama(k0 + zn * los() * Z * 0.2, y, (12 + los() * 20) / s, '0,0,0', 1); }
        for (let i = 0; i < 16; i++) plama(k0 + zn * Math.pow(los(), 1.6) * Z, 24 + los() * 208, (4 + los() * 8) / s, '0,0,0', 0.75); }
      g.globalCompositeOperation = 'source-over'; const tk = P.Texture.from(pl);
      for (const [dol, kol] of [[7, 0x2b261d], [0, 0xb0a48f]]) { const t = new P.Sprite(tk); t.scale.set(sx, s); t.anchor.set(0, 0.5); t.rotation = fi; t.position.set(ax - dx / L * 12, ay - dy / L * 12 + dol / PERSP); t.tint = kol; kladkiK.addChild(t); }
    } else {                                                          // kładki: deski w poprzek, dwa pale na końcach
      const dx = k.b.x - k.a.x, dy = k.b.y - k.a.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, sz = k.szer * 0.9;
      for (let t = 0; t < L; t += 13) {
        const x = k.a.x + ux * t, y = k.a.y + uy * t, c = (t * 7) % 3 === 0 ? 0x4a3a28 : 0x5a4630;
        dod.beginFill(c, 0.97); dod.drawPolygon([x + nx * sz, y + ny * sz, x + nx * sz + ux * 10, y + ny * sz + uy * 10, x - nx * sz + ux * 10, y - ny * sz + uy * 10, x - nx * sz, y - ny * sz]); dod.endFill();
      }
      for (const q of [k.a, k.b]) for (const sgn of [-1, 1]) { dod.beginFill(0x2a2018); dod.drawCircle(q.x + nx * sz * sgn, q.y + ny * sz * sgn, 4); dod.endFill(); }
    }
    // v523 (Tura 1: „kępki/szuwary na końcach kładek”): oba końce każdej kładki osadzone w brzegu: po bokach deski trzciny, paproć
    // albo kamień z mchem (arkusz Atiego bagno_brzeg_szuwary_bloto), a w poprzek samego końca niska płaska kępka (kepki_wtapianie),
    // która przykrywa krawędź desek. Stoją w Y-sortingu jak kępy, bez kolizji.
    if (KLADKI.length) Promise.all([zaladujAti(P, 'brzeg'), zaladujAti(P, 'kepki')]).then(([TB, TK]) => {
      for (const k of KLADKI) for (const [q, zn] of [[k.a, -1], [k.b, 1]]) {
        const dx = k.b.x - k.a.x, dy = k.b.y - k.a.y, L = Math.hypot(dx, dy), ux = dx / L * zn, uy = dy / L * zn, nx = -uy, ny = ux, w = k.szer * 1.55;
        const h = (Math.imul((q.x | 0) + 3, 73856093) ^ Math.imul((q.y | 0) + 9, 19349663)) >>> 0;
        if (TB.length) [-1, 1].forEach((sg, i) => { const j = i ? [3, 2][h % 2] : 0, x = q.x + nx * w * sg + ux * 6, y = q.y + ny * w * sg * PERSP + uy * 6;
          const sp = new P.Sprite(TB[j]), kk = (j === 0 ? 86 : 74) / 220; sp.anchor.set(0.5, 0.8); sp.scale.set((h >> (3 + i)) & 1 ? -kk : kk, kk);
          sp.position.set(x, y); sp.zIndex = y; sp.tint = 0x868a7e; aktorzy.addChild(sp); });
        if (TK.length) { const x = q.x + ux * 4, y = q.y + uy * 4 + 3, sp = new P.Sprite(TK[h % TK.length]), kk = (k.szer * 3.1) / 200;
          sp.anchor.set(0.5, 0.62); sp.scale.set(h & 1 ? -kk : kk, kk); sp.position.set(x, y); sp.zIndex = y - 20; sp.tint = 0x7e8476; sp.alpha = 0.92; aktorzy.addChild(sp); }
      }
    });
  }
  // audyt_v348 (01_Polana Paczka 3 / 3.1): niezawodny loader 5 arkuszy bohatera 2H + Skażony Guślarz przez new Image()
  const NOWY_BOH = {}, BOH_FLOW = dolaczBohFlow(P);   // v633: ruchy z filmów Sala mają pierwszeństwo przed arkuszami
  {
    const ladujStrip = (klucz, plik, n, cw, ch) => {
      try {
        const im = new Image();
        im.onload = () => {
          try {
            const bt = P.BaseTexture.from(im);
            const arr = [];
            for (let i = 0; i < n; i++) arr.push(new P.Texture(bt, new P.Rectangle(i * cw, 0, cw, ch)));
            NOWY_BOH[klucz] = arr;
          } catch (e) { console.warn('[NOWY_BOH] błąd cięcia:', plik, e); }
        };
        im.onerror = () => { console.warn('[NOWY_BOH] brak arkusza:', plik); };
        im.src = new URL(`../grafika/${plik}`, import.meta.url).href;
      } catch (err) {
        console.warn('[NOWY_BOH] błąd ładowania:', plik, err);
      }
    };
    // v561: chód z klatkami pośrednimi (narzedzia/posrednie.py, dwa razy więcej klatek); gdy pliku brak, zostaje arkusz Sala
    const ladujPlynny = (klucz, nazwa, zapas) => { const im = new Image();
      im.onload = () => { try { const bt = P.BaseTexture.from(im), n = Math.max(1, Math.round(im.width / im.height)), w = im.width / n; NOWY_BOH[klucz] = Array.from({ length: n }, (_, i) => new P.Texture(bt, new P.Rectangle(i * w, 0, w, im.height))); } catch (e) { console.warn('[v561] błąd cięcia:', nazwa, e); zapas(); } };
      im.onerror = zapas; im.src = new URL(`../grafika/bohater-plynny-${nazwa}.webp`, import.meta.url).href; };
    // E0.5a (18 XII, Sal): ładowanie mocnego ciosu w górę i w dół. Arkusze opcjonalne (4–6 kl. po 320×320, stopy 286): póki ich nie ma, cicho nic się nie dzieje,
    // a ładowanie pionowe bierze klatki zamachu z combo-góra-3 / combo-dół-3 (niżej, przy rysowaniu bohatera).
    for (const [klucz, plik] of [['ladowanieGora', 'bohater-nowy-ladowanie-gora.png'], ['ladowanieDol', 'bohater-nowy-ladowanie-dol.png'], ['ladowanieBok', 'bohater-nowy-ladowanie-bok.png'], ['gardaChodBok', 'bohater-nowy-garda-chod-bok.png'], ['gardaChodDol', 'bohater-nowy-garda-chod-dol.png'], ['gardaChodGora', 'bohater-nowy-garda-chod-gora.png'], ['ladowanieChodBok', 'bohater-nowy-ladowanie-chod-bok.png'], ['ladowanieChodDol', 'bohater-nowy-ladowanie-chod-dol.png'], ['ladowanieChodGora', 'bohater-nowy-ladowanie-chod-gora.png'], ['ladowanieCofBok', 'bohater-nowy-ladowanie-cofanie-bok.png'], ['gardaCofBok', 'bohater-nowy-garda-cofanie-bok.png']]) {   // 18 XII 02:14: bok w tym samym stylu (6 kl., twarzą w prawo)
      const wczytaj = () => {
      const im = new Image();
      im.onload = () => { try { const bt = P.BaseTexture.from(im), n = Math.max(1, Math.round(im.width / im.height)), w = im.width / n; NOWY_BOH[klucz] = Array.from({ length: n }, (_, i) => new P.Texture(bt, new P.Rectangle(i * w, 0, w, im.height))); } catch (e) { console.warn('[E0.5a] błąd cięcia:', plik, e); } };   // kwadratowe klatki: 4 albo 6, ile jest w pasku
      im.onerror = () => {};
      im.src = new URL(`../grafika/${plik}`, import.meta.url).href; };
      if (/-chod-|-cofanie-/.test(plik)) ladujPlynny(klucz, plik.slice(13, -4), wczytaj); else wczytaj();
    }
    ladujStrip('idle', 'bohater-nowy-idle.png', 8, 256, 256);
    ladujStrip('bieg', 'bohater-nowy-bieg.png', 8, 256, 256);
    ladujPlynny('biegGora', 'bieg-gora', () => ladujStrip('biegGora', 'bohater-nowy-bieg-gora.png', 8, 256, 256));
    ladujPlynny('biegDol', 'bieg-dol', () => ladujStrip('biegDol', 'bohater-nowy-bieg-dol.png', 8, 256, 256));
    ladujPlynny('biegLewo', 'bieg-lewo', () => ladujStrip('biegLewo', 'bohater-nowy-bieg-lewo.png', 8, 256, 256));
    ladujPlynny('biegPrawo', 'bieg-prawo', () => ladujStrip('biegPrawo', 'bohater-nowy-bieg-prawo.png', 8, 256, 256));
    ladujStrip('unik', 'bohater-nowy-unik.png', 8, 256, 256);
    for (const k of ['Bok', 'Gora', 'Dol']) { const im = new Image();   // v596: pełny obrót (narzedzia/bohater/przewroty_z_arkuszy.py), klatki po 320×256; bez pliku zostaje dawny arkusz
      im.onload = () => { const bt = P.BaseTexture.from(im); NOWY_BOH['przewrot' + k] = Array.from({ length: Math.round(im.width / 320) }, (_, i) => new P.Texture(bt, new P.Rectangle(i * 320, 0, 320, 256))); };
      im.src = new URL(`../grafika/bohater-przewrot-${k.toLowerCase()}.webp`, import.meta.url).href; }
    ladujStrip('unikGora', 'bohater-nowy-unik-gora.png', 8, 320, 256);
    ladujStrip('unikDol', 'bohater-nowy-unik-dol.png', 8, 320, 256);
    ladujStrip('blok', 'bohater-nowy-blok.png', 8, 320, 256);
    ladujStrip('cofanieGarda', 'bohater-nowy-cofanie-garda.png', 8, 320, 256);
    ladujStrip('atak', 'bohater-nowy-atak.png', 8, 384, 256);
    ladujStrip('atakCiecie', 'bohater-nowy-atak-ciecie.png', 8, 384, 256);
    ladujStrip('atakWyskok', 'bohater-nowy-atak-wyskok.png', 8, 384, 256);
    ladujStrip('atakGora', 'bohater-nowy-atak-gora.png', 6, 384, 256);
    ladujStrip('atakDol', 'bohater-nowy-atak-dol.png', 6, 384, 256);
    ladujStrip('atakPrawo', 'bohater-nowy-atak-prawo.png', 6, 384, 256);
    ladujStrip('poslanieSen', 'bohater-nowy-poslanie-sen.png', 8, 384, 256);
    ladujStrip('wirPiesc', 'bohater-nowy-wir-piesc.png', 8, 320, 256);
    ladujStrip('klatwa', 'bohater-nowy-klatwa.png', 6, 320, 320);   // v618: było wbicie miecza (bohater-nowy-specjal-r.png zostaje w folderze na osobny atak)
    // Etap 1 (12 XII, Patryk): pełny zestaw 14 arkuszy bohatera (320×320, footY=286/320, wycięte z czystym kanałem alfa)
    ladujStrip('ladowanie', 'bohater-nowy-ladowanie.png', 4, 320, 320);
    ladujStrip('blokDol', 'bohater-nowy-blok-dol.png', 4, 320, 320);
    ladujStrip('blokGora', 'bohater-nowy-blok-gora.png', 4, 320, 320);
    ladujStrip('blokBok', 'bohater-nowy-blok-bok.png', 4, 320, 320);
    ladujStrip('combo1', 'bohater-nowy-combo-1.png', 4, 320, 320);
    ladujStrip('combo2', 'bohater-nowy-combo-2.png', 8, 384, 320);
    ladujStrip('combo3', 'bohater-nowy-combo-3.png', 8, 384, 320);
    ladujStrip('combo4', 'bohater-nowy-combo-4.png', 4, 320, 320);
    ladujStrip('combo5', 'bohater-nowy-combo-5.png', 8, 320, 320);
    ladujStrip('comboDol1', 'bohater-nowy-combo-dol-1.png', 4, 320, 320);
    ladujStrip('comboDol2', 'bohater-nowy-combo-dol-2.png', 8, 320, 320);
    ladujStrip('comboDol3', 'bohater-nowy-combo-dol-3.png', 8, 320, 320);
    ladujStrip('comboGora1', 'bohater-nowy-combo-gora-1.png', 8, 320, 320);
    ladujStrip('comboGora2', 'bohater-nowy-combo-gora-2.png', 8, 320, 320);
    ladujStrip('comboGora3', 'bohater-nowy-combo-gora-3.png', 8, 320, 320);
    ladujStrip('mikstura', 'bohater-nowy-mikstura.png', 8, 320, 320);
    // Etap 1 (12 XII, Patryk): 3 nowe 6-klatkowe arkusze smug VFX w stylu Berserk (#000000 -> alfa, 320×320)
    ladujStrip('smugaSkos', 'smuga-ciecie-skos.png', 6, 320, 320);
    ladujStrip('smugaPion', 'smuga-ciecie-pion.png', 6, 320, 320);
    ladujStrip('smugaPoziom', 'smuga-ciecie-poziom.png', 6, 320, 320);
    ladujStrip('siadanie', 'bohater-nowy-siadanie.png', 8, 320, 256);
    for (const t of LAWKI.length || ROZDZIAL.obozy ? ['tyl', 'przod', 'ziemia'] : ['ziemia']) {   // v592: klatki z filmów Sala
      const F = FILM_KLODY[t], im = new Image();
      im.onload = () => { const bt = P.BaseTexture.from(im); F.T = Array.from({ length: F.siad + F.petla }, (_, i) => new P.Texture(bt, new P.Rectangle(i % F.kol * F.cw, Math.floor(i / F.kol) * F.ch, F.cw, F.ch))); setTimeout(() => { if (BOH_FLOW.maOgnisko()) return; try { renderer.texture.bind(bt); } catch (e) { /* wgra się przy pierwszym rysowaniu */ } }, 6000); };   // v780: to dawna postać, potrzebna tylko, gdy zabraknie nowych arkuszy
      im.src = new URL(`../grafika/bohater-kloda-${t}.webp`, import.meta.url).href;
    }
    ladujStrip('siadTyl', 'bohater-nowy-siad-tyl.png', 1, 320, 256);   // v589: siedzi tyłem do nas na kłodzie przy ognisku
    ladujStrip('wirAnim', 'wir-bagienny-anim.png', 8, 256, 256);
    {
      const imPP = new Image();
      imPP.onload = () => { NOWY_BOH.poslaniePuste = P.Texture.from(imPP); };
      imPP.onerror = () => { console.warn('[NOWY_BOH] brak arkusza: poslanie_puste.png'); };
      imPP.src = new URL('../grafika/poslanie_puste.png', import.meta.url).href;
    }
    ladujStrip('guslarz', 'guslarz-polana.png', 4, 256, 256);
    ladujStrip('szarza', 'bohater-nowy-szarza.png', 6, 416, 320);   // v619: szersze klatki, miecz już nie jest ucięty na brzegu;   // v472 (#18): atak szarży (stopy 286/320)
    { const im = new Image(); im.onload = () => { try { const bt = P.BaseTexture.from(im), w = im.width / 6; VT['smuga-szarzy'] = Array.from({ length: 6 }, (_, i) => new P.Texture(bt, new P.Rectangle(i * w, 0, w, im.height))); } catch (e) { console.warn('[v472] smuga-szarzy', e); } }; im.src = new URL('../grafika/smuga-szarzy.png', import.meta.url).href; }
    ladujStrip('guslarzSmierc', 'guslarz-smierc.png', 8, 320, 256);   // v469 (Sal, 18 XII): śmierć Guślarza, 8 klatek, stopy w (110, 244)
    ladujStrip('guslarzPocisk', 'guslarz-pocisk.png', 6, 320, 160);   // v467 (Sal, 18 XII): pocisk Guślarza z obrazka (szare tło wycięte)
    // W1a (Ati, 17 XII): iskry parowania Berserk (6 kl. 224×756, czarne tło → ADD) i wskaźnik kierunku (grot + półksiężyc, oba patrzą w prawo)
    {
      const imPB = new Image();
      imPB.onload = () => { try { const bt = P.BaseTexture.from(imPB), w = imPB.width / 6; VT['vfx-parowanie-berserk'] = Array.from({ length: 6 }, (_, i) => new P.Texture(bt, new P.Rectangle(i * w, 0, w, imPB.height))); } catch (e) { console.warn('[W1a] błąd cięcia: vfx_parowanie_berserk.png', e); } };
      imPB.onerror = () => { console.warn('[W1a] brak arkusza: vfx_parowanie_berserk.png'); };
      imPB.src = new URL('../grafika/vfx_parowanie_berserk.png', import.meta.url).href;
      for (const [klucz, plik] of [['wskGrot', 'wskaznik_grot.png'], ['wskPolk', 'wskaznik_polksiezyc.png']]) {
        const im = new Image();
        im.onload = () => { NOWY_BOH[klucz] = P.Texture.from(im); };
        im.onerror = () => { console.warn('[W1a] brak obrazu:', plik); };
        im.src = new URL(`../grafika/${plik}`, import.meta.url).href;
      }
    }
  }
  const texIskraOgnia = teksturaIskry(P);   // v620
  const vfxZiemia = new P.Container();   // v289: efekty z gifów leżące na ziemi (krąg run ładowania, wybuch klątwy, fala wędrowca)
  swiat.addChild(ziemia, plamy, ...(mokradlo && grunt ? [mokradlo.m, odbiciaB] : []), ...(grunt ? [grunt] : []), brukC, droga, drogaPolnoc, wodaG, ozdoby, podworko, podworkoIzby, izbaSpod, slady, krewC, trupyC, znakiZiemia, vfxZiemia, cienie, echaS, aktorzy, echa, powietrze, para, smugiKl, dymK, dymKominS);
  // v847: woda Kurhanu w jednym pytaniu: 1 w jeziorze, stawie młyna i rzece, 0 na lądzie
  const STAW = KLIMAT?.rzeka ? WZORCE.filter(w => w.zatoka).map(w => w.zatoka.map(([x, y]) => ({ x, y }))) : [];
  const naRzece = KLIMAT?.rzeka ? (x, y) => { const j = odJeziora(x, y); if (j > 8) return 1; if (STAW.some(L => wWielokacie(x, y, L))) return 1; return odStrumyka(x, y) < 58 ? 1 : 0; } : null;
  const rzekaC = new P.Container(), rzeka = naRzece ? zrobRzeke(P, rzekaC, zrobPlamki, KLIMAT.rzeka, naRzece, PERSP) : null; if (rzeka) droga.addChild(rzekaC);
  let lasKlimat = null; const ognieMapy = KLIMAT?.swiatlaMapy ? [...WZORCE.flatMap(w => (w.swiatla || []).map(q => [q[0], q[1] + 16, Math.max(150, q[2] * KLIMAT.swiatlaMapy), Math.min(1, 0.45 + q[3] * 0.5), null, (RYS.swieczki || []).some(c => Math.hypot(c[0] - q[0], c[1] - q[1] + q[2]) < 18)])), ...BUDOWLE.filter(b => b.swieci).map(b => [b.x, b.y - 20, 250, 0.85]), ...(KLIMAT.ognie || [])] : [];   // v846
  let miejsca = null, cienPod = null;   // v848
  if (KLIMAT?.teren) {   // v846 (Sal: „mocny, miękki cień kontaktowy”, „połączyć gęstsze partie lasu w ciemne plamy”)
    const KT = KLIMAT.teren, B = { wielokaty: [], linie: [], kola: [] };
    for (const w of WZORCE) if (!(KT.bez || []).includes(w.id)) { B.wielokaty.push(...(w.wielokaty || [])); B.linie.push(...(w.sciany || [])); B.kola.push(...(w.kola || [])); for (const [x, y] of w.cokoly || []) B.kola.push([x, y - 6, 34]); }
    for (const b of BUDOWLE) { for (const L of zPodstawy(b, 'p') || []) B.wielokaty.push(L.map(q => { const o = punktBudowli(b, q); return [o.x, o.y]; })); if (!zPodstawy(b, 'p')) for (const [dx, dy, r] of b.kola || []) B.kola.push([b.x + dx, b.y + dy + 6, r]); }
    const gdzie = swiat.getChildIndex(slady);
    if (KLIMAT.miejsca) { miejsca = zrobMiejsca(P, KLIMAT.miejsca, { plamki: zrobPlamki, bryly: B, bruk: naBrukuMiasta, mgla: T.mgla, PERSP }); swiat.addChildAt(miejsca.C, gdzie); }   // v848
    if (KT.podstawy !== 0) cienPod = swiat.addChildAt(cienPodstaw(P, { W: SZER, H: WYS, bryly: B, PERSP, moc: KT.podstawy ?? 1, wnetrze: KT.wewn == null ? null : WZORCE.filter(w => !(KT.bez || []).includes(w.id)).flatMap(w => w.wielokaty || []), wewn: KT.wewn }), gdzie);
    if (KT.las !== 0) { lasKlimat = plamyLasu(P, { W: SZER, H: WYS, drzewa: DRZEWA.filter(d => !d.niski), drogi: [DROGA, ...TROPY.map(t => t.pkt)], wolne: [...WZORCE.map(w => [...w.srodek, w.r * 0.62]), ...(KT.wolne || []), [OGNISKO.x, OGNISKO.y, 360]], PERSP, moc: KT.las ?? 1 }); swiat.addChildAt(lasKlimat, gdzie); }
  }
  // v191b (Patryk i Antigravity 1 XII: chata „wklejona”, a cień z v191 leżał na podwórku twardym czarnym klinem): miękki cień kontaktowy
  // wokół całej chaty z podwórkiem leży POD obrazem podwórka i chaty, więc widać tylko jego rozmyty brzeg na ziemi dookoła.
  // audyt_v348 (01_Polana #5): usunięto wklejone 'pobojowisko' (kości/czaszka) — na Polanie stoi sama kapliczka z miękkim cieniem
  if (RYS.kapliczka) for (const [n, dx, dy, szer, lustro] of [['kapliczka', 0, 0, 110, false]]) {   // v323: kapliczka na Polanie
    const im = obrazyKurhanu[n]; if (!im) continue;
    const sp = new P.Sprite(P.Texture.from(im)), k = szer / im.width; sp.anchor.set(0.5, 0.95); sp.scale.set(lustro ? -k : k, k);
    sp.position.set(KAPLICZKA_POLANY.x + dx, KAPLICZKA_POLANY.y + dy); sp.tint = 0xa29c92; sp.zIndex = sp.y;   // Polana P2: ciemniej i cieplej (było 0xc4c4cc), mniej się odcina
    aktorzy.addChild(sp);   // głębia 2.5D: kapliczka osadzona miękkim cieniem
    const c = new P.Sprite(T.cien); c.anchor.set(0.5); c.position.set(sp.x, sp.y - 2); c.width = szer * 0.85; c.height = szer * 0.24; c.alpha = 0.8; cienie.addChild(c);
    // Polana P2 (Sal 18 XII, do poprawy #25: kapliczka odcina się od podłoża): kępki z kepki_wtapianie_trawa_mech.png (Ati) — mech pod podstawą
    // na ziemi i kołnierz trawy przed podstawą (zasłania ostrą dolną krawędź), przyciemnione pod barwę Polany
    const mech = obrazyKurhanu['kapliczka-mech'], kol = obrazyKurhanu['kapliczka-kolnierz'];
    if (mech) { const m = new P.Sprite(P.Texture.from(mech)), km = szer * 1.05 / mech.width; m.anchor.set(0.5, 0.6); m.scale.set(km); m.position.set(sp.x + 5, sp.y - 2); m.tint = 0x5e5c56; m.alpha = 0.55; ozdoby.addChild(m); }   // P2b: mech słabiej, żeby nie był plackiem
    if (kol) { const w = new P.Sprite(P.Texture.from(kol)), kk = szer * 0.9 / kol.width; w.anchor.set(0.5, 0.96); w.scale.set(kk); w.position.set(sp.x + 5, sp.y + 4); w.tint = 0x8a887e; w.zIndex = sp.y + 1; aktorzy.addChild(w); }
  }
  if (CHATA_POLANY && !CHATA.wz) {   // E0.3ao: tylko przy chacie Polany
    // audyt_v348 (01_Polana Paczka 2.5 #5): miękki cień kontaktowy (AO) u podstawy chaty i wzdłuż płotu
    const g = new P.Graphics(), w = ([ix, iy]) => [CHATA.x + ix * CHATA.skala, CHATA.y + iy * CHATA.skala];
    g.beginFill(0x000000, 0.52); g.drawPolygon([[104, 372], [952, 372], [952, 704], [724, 716], [716, 922], [96, 922]].flatMap(w)); g.endFill();
    // dodatkowy ciasny pas AO pod przednim i lewym płotem (żeby płot siedział w ziemi)
    g.lineStyle(18 * CHATA.skala, 0x000000, 0.58);
    g.moveTo(...w([95, 892])); g.lineTo(...w([390, 902]));
    g.moveTo(...w([524, 901])); g.lineTo(...w([706, 903]));
    g.moveTo(...w([168, 692])); g.lineTo(...w([80, 742])); g.lineTo(...w([52, 795])); g.lineTo(...w([100, 895]));
    try { g.filters = [new P.BlurFilter(14, 3)]; } catch (e) { /* bez rozmycia */ }
    swiat.addChildAt(g, swiat.getChildIndex(podworko));
  }

  // drzewa
  // głębia 2.5D (plan Patryka, 5 XII, C): drzewa na skraju mapy chłodniejsze i mniej kontrastowe, potwory i ciosy na polanie odcinają się mocniej
  const tintSkraju = (x, y) => { const de = Math.min(x, SZER - x, y, WYS - y), q = Math.max(0, Math.min(1, (520 - de) / 420)), m = (v0, v1) => Math.round(v0 + (v1 - v0) * q); return (m(255, 178) << 16) | (m(255, 184) << 8) | m(255, 196); };
  if (typeof window !== 'undefined') {   // v521 (Sal): lista drzew z Bagna do „wkopania” w glebia25d.js (cień przy nasadzie + kępki przed korzeniami)
    window.__drzewaWkop = [];
    window.__teksturyKepek = R ? ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'].filter(n => R[n]).map(n => ({ t: R[n].t, ax: R[n].ax, ay: R[n].ay, w: R[n].w })) : [];
  }
  const lasDod = [], lasMgla = [];   // v553: podłoża i mgła przy drzewach Kurhanu (poza kadrem ukryte)
  const TPOD = obrazyKurhanu['las-podloze'] ? [0, 1].map(k => new P.Texture(P.BaseTexture.from(obrazyKurhanu['las-podloze']), new P.Rectangle(0, k * 200, 460, 200))) : null;
  const TMGK = obrazyKurhanu['las-mgla'] ? [0, 1, 2, 3, 4, 5].map(k => new P.Texture(P.BaseTexture.from(obrazyKurhanu['las-mgla']), new P.Rectangle(k * 340, 0, 340, 130))) : null;
  const LAS_TINT = (x, y) => { const ts = tintSkraju(x, y); return (Math.round(((ts >> 16) & 255) * 0.78) << 16) | (Math.round(((ts >> 8) & 255) * 0.75) << 8) | Math.round((ts & 255) * 0.69); };
  const klodyLasu = [];
  const drzewa = DRZEWA.map((d, i) => {
    if (R && R[d.rys]) {                          // drzewo z arkusza: wysokość od pnia do czubka to d.h
      const lk = d.las && R[d.las.n] ? d.las : null;   // wybór gatunku i kolizja pnia: swiat.js (LAS_M.gatunki)
      if (lk) {   // v553: drzewo Kurhanu wtopione: podłoże (ziemia, mech, źdźbła) pod korzeniami, kępki przed nimi, co trzecie z kłębem mgły za pniem
        const f = R[lk.n], h = d.hW, k = h / (f.h * f.ay), sp = new P.Sprite(f.t); sp.anchor.set(f.ax, f.ay);
        sp.scale.set(lk.flip * k, k); sp.position.set(d.x, d.y); sp.zIndex = d.y; sp.tint = LAS_TINT(d.x, d.y);
        if (TPOD) { const p = new P.Sprite(TPOD[(d.nr ?? i) & 1]); p.anchor.set(0.5); p.position.set(d.x, d.y + h * 0.045); p.width = h * (/kikut/.test(lk.n) ? 1.35 : 1.12); p.height = h * 0.42; p.scale.x *= -lk.flip; p.tint = 0xa8aaa4; p.alpha = f.mal ? 0.5 : 0.9; ozdoby.addChild(p); lasDod.push(p); }
        if (!f.mal && typeof window !== 'undefined' && window.__drzewaWkop) window.__drzewaWkop.push({ x: d.x, y: d.y + h * 0.03, w: h * 0.95, tint: 0x7c8070, bezCienia: true });   // v872: malowane drzewo ma własną trawę przy korzeniach
        if (TMGK && ((d.nr ?? i) * 7) % 5 < 2) { const nm = ((d.nr ?? i) * 13) % 6, m = new P.Sprite(TMGK[nm]); m.anchor.set(0.5, 0.75); m.position.set(d.x + ((d.nr ?? i) % 2 ? 60 : -60), d.y - 26); m.zIndex = d.y - 26; m.width = 420 + nm * 34; m.height = 120 + nm * 9; m.tint = 0x8fa2ae; m.alpha = 0.09; aktorzy.addChild(m); lasMgla.push({ sp: m, x0: m.x, faza: nm * 1.1 + (d.nr ?? i) * 0.37 }); }
        aktorzy.addChild(sp); return sp;
      }
      const f = d.rys === 'las-zlamany' && R['las-zlamany2'] && ((d.x * 7 + d.y) | 0) % 2 ? R['las-zlamany2'] : R[d.rys], k = d.h / (f.h * f.ay), sp = new P.Sprite(f.t); sp.anchor.set(f.ax, f.ay);
      sp.scale.set((d.lustro ? -1 : 1) * k, k); sp.position.set(d.x, d.y); sp.zIndex = d.y;
      if (/^kd_/.test(d.rys)) sp.tint = 0xa4a6b0;   // paleta Kurhanu (na stałe): drzewaKdTint = 0xa4a6b0
      else if (RYS.ciemneDrzewa) {   // E0.3at: mnożniki z danych rozdziału
        // audyt_v348 (02_Bagno Paczka 1 #3): przygaszenie zbyt jasnych martwych drzew (w tym po lewej od chaty) do nocnej palety Bagna
        const ts = tintSkraju(d.x, d.y), mB = /^(martwe|zlamane)/.test(d.rys) ? RYS.ciemneDrzewa.martwe : RYS.ciemneDrzewa.inne;
        const kl = d.rys === 'kloda' && ROZDZIAL.id === 'bagno' ? [0.84, 0.86, 0.8] : [1, 1, 1];   // v525 (Sal): kłoda ~15% ciemniej, w chłodną oliwkę
        sp.tint = (Math.round(((ts >> 16) & 255) * mB * kl[0]) << 16) | (Math.round(((ts >> 8) & 255) * mB * 1.02 * kl[1]) << 8) | Math.round((ts & 255) * mB * 0.98 * kl[2]);
      } else if (ROZDZIAL.id === 'kurhan' && /^(pien|kloda)$/.test(d.rys)) {   // v523 (Sal: jasne pnie): pniak i kłoda z arkusza Przemka w mokry brąz jak drzewa kd_*
        const ts = tintSkraju(d.x, d.y), j = f.malowany ? [0.78, 0.78, 0.74] : [0.54, 0.5, 0.4]; sp.tint = (Math.round(((ts >> 16) & 255) * j[0]) << 16) | (Math.round(((ts >> 8) & 255) * j[1]) << 8) | Math.round((ts & 255) * j[2]);
      } else sp.tint = tintSkraju(d.x, d.y);
      if (d.rys === 'kloda') klodyLasu.push({ sp, x0: d.x + (d.lustro ? -1 : 1) * -7.5 * k, y0: d.y - 17 * k, x1: d.x + (d.lustro ? -1 : 1) * 182.5 * k, y1: d.y - 112 * k, z: d.y });   // v679: oś leżącego pnia (te same punkty co kółka kolizji KLODY w swiat.js)
      aktorzy.addChild(sp); return sp;   // v225: drzewa Kurhanu przygaszone do nocy
    }
    const w = i % 7 === 3 ? 3 : d.wariant, td = T.drzewa[w];
    const s = new P.Sprite(td.t); s.anchor.set(td.ax, td.ay);
    s.scale.set(d.h / O.DRZEWO_H / O.PX); s.position.set(d.x, d.y); s.zIndex = d.y; s.tint = tintSkraju(d.x, d.y);
    aktorzy.addChild(s); return s;
  });
  // v525 (Sal: kłoda „siedzi w błocie, a nie nad nim”): na Bagnie przed dolną krawędzią każdej kłody (t 0,3 i 0,7 osi) niskie kępki
  // trawy i mchu, w Y-sortingu przed pniem, tak że przykrywają styk pnia z ziemią
  if (R && ROZDZIAL.id === 'bagno') { const TRk = ['trawa_a', 'trawa_c', 'trawa_d', 'trawa_e'].filter(n => R[n]), MCk = ['mech_a', 'mech_c'].filter(n => R[n]);
    for (const d of DRZEWA) if (d.rys === 'kloda' && TRk.length) { const k = d.h / (209 * 0.943), sx = d.lustro ? -1 : 1;
      [[0.3, TRk], [0.7, TRk], [0.5, MCk.length ? MCk : TRk]].forEach(([t, L], i) => { const px = 45 + 190 * t - 52.5, py = 180 - 95 * t - 197, x = d.x + sx * px * k + (i === 2 ? 6 : 0), y = d.y + py * k + 9 + (i === 2 ? 4 : 0);
        const n = L[(Math.round(d.x) + i) % L.length], sp = rysunek(n, x, y, (i === 2 ? 46 : 40) + (Math.round(d.y) + i * 7) % 12, (Math.round(d.x) + i) & 1);
        sp.tint = 0x8a8e7e; sp.zIndex = d.y + 1 + i * 0.1; aktorzy.addChild(sp); }); } }
  // audyt_v348 (02_Bagno Paczka 1 #3): podmiana starych/białych drzew na Bagnie na 3 nowe ręcznie rysowane drzewa bagienne (wierzba, dąb, olcha) z anchorem w korzeniach
  {   // E0.3at: lista plików z danych rozdziału (rysunek.noweDrzewa, dziś tylko Bagno)
    // v487 (Sal 18 XII: „daj koło siebie różne, a nie takie same”): gatunek wybierany tak, żeby różnił się od najbliższych sąsiadów
    // (w kolejności numerów z posadzenia: bierze rodzaj najrzadszy wśród już przydzielonych drzew w promieniu 340, przy remisie nr % liczba)
    const nG = RYS.noweDrzewa.length, gatunek = new Array(DRZEWA.length).fill(-1);
    const kolej = DRZEWA.map((d, i) => i).filter(i => !DRZEWA[i].niski).sort((a, b) => (DRZEWA[a].nr ?? a) - (DRZEWA[b].nr ?? b));
    for (const i of kolej) {
      const d = DRZEWA[i], waga = new Array(nG).fill(0);
      for (const j of kolej) { if (gatunek[j] < 0) continue; const e = DRZEWA[j], r = Math.hypot(e.x - d.x, (e.y - d.y) * 1.3); if (r < 340) waga[gatunek[j]] += 1 / Math.max(40, r); }
      if (brzegB) RYS.noweDrzewa.forEach((q, g) => { if (q.woda && [0, 45, 90].every(m => brzegB.pole.od(d.x, d.y + m) < 0) && [-70, 70].every(m => brzegB.pole.od(d.x + m, d.y) < 0)) waga[g] += 0.004; });   // v586: olcha na szczudłach i wierzba wolą brzeg wody
      let best = (d.nr ?? i) % nG; for (let g = 0; g < nG; g++) if (waga[g] < waga[best] - 1e-9) best = g;
      gatunek[i] = best; d.czern = RYS.noweDrzewa[best]?.cien;   // v663; v664: Polana i Kurhan nie mają listy noweDrzewa
    }
    RYS.noweDrzewa.forEach((nd, idx) => {
      const im = new Image();
      im.onload = () => {
        const tex = P.Texture.from(im);
        for (let i = 0; i < DRZEWA.length; i++) {
          const d = DRZEWA[i];
          if (d.niski || gatunek[i] !== idx) continue;   // v485: tyle gatunków, ile plików (Bagno: 6)   // v483: numer z posadzenia (swiat.js), żeby zdjęte drzewa nie zmieniały gatunku reszcie
          const sp = drzewa[i];
          if (!sp) continue;
          const k = (d.h * 1.12 * (nd.wys || 1)) / (im.height * nd.ay);   // v586: wys: niski spróchniały pień, wyższa olcha
          sp.texture = tex;
          sp.anchor.set(nd.ax, nd.ay);
          sp.scale.set(d.lustro ? -k : k, k);
          const ts = tintSkraju(d.x, d.y), mB = RYS.ciemneDrzewa.nowe ?? (d.nowaNasada ? 0.70 : RYS.ciemneDrzewa.inne), zl = RYS.ciemneDrzewa.nowe ? [1, 0.98, 0.93] : [1, 1.02, 0.98];   // v501 (Sal: „jeszcze bardziej wtopić”): ciemniej i chłodna zieleń bagna   // v500 (Sal: „bardziej wtopić te drzewa w otoczenie”): ciemneDrzewa.nowe   // v492: nowe pnie przy wejściu mocniej wtapiają się w mokrą paletę
          sp.tint = (Math.round(((ts >> 16) & 255) * mB * zl[0]) << 16) | (Math.min(255, Math.round(((ts >> 8) & 255) * mB * zl[1])) << 8) | Math.round((ts & 255) * mB * zl[2]);
          if (typeof window !== 'undefined' && window.__drzewaWkop) window.__drzewaWkop.push({ x: d.x, y: d.y, w: im.width * k, tint: sp.tint });   // v521
        }
      };
      im.onerror = () => { console.warn('[BAGNO_DRZEWA] brak:', nd.plik); };
      im.src = new URL(`../grafika/${nd.plik}`, import.meta.url).href;
    });
  }
  // audyt_v348 (02_Bagno Paczka 2.5 #1–4 + Paczka 2.6 #1–3): rekwizyty brzegowe, rzęsa, czółno, totem, żaby, ślady w błocie, błyskawice, odbicia/kręgi, ogniki i kociołek
  const bagnoTatarak = [], bagnoLatarnie = [], bagnoOgniki = [], bagnoRzesa = [], bagnoZaby = [], bagnoSlady = [];
  let kociolBable = null, bagnoWodaEfekty = null, bagnoPlamki = null, bagnoKociolBlask = null, bagnoKociolSwiatlo = null, bagnoSladyG = null;
  let bagnoKrokDyst = 0, bagnoKrokStrona = 1, bagnoBlyskZa = 16 + Math.random() * 14, bagnoBlyskT = 0;
  const bagnoDeszczKregi = [], bagnoBable = [];
  // v723: czy w tym miejscu widać otwartą wodę (kółka deszczu): nie pod dachem, ścianą, pomostem ani na kładkach
  const naTafli = (x, y) => WODA ? glebia(x, y) > 0.15 && [[0, 0], [22, 0], [-22, 0], [0, 12], [0, -12]].every(([dx, dy]) => { const q = { x: x + dx, y: y + dy }; return !strefaChatyWiedzmy(q) && !(CHATA_WIEDZMY && (wWielokacie(q.x, q.y, CHATA_WIEDZMY.dach) || wWielokacie(q.x, q.y, CHATA_WIEDZMY.obrys))) && !KLADKI.some(k => { const ex = k.b.x - k.a.x, ey = k.b.y - k.a.y, u = Math.max(0, Math.min(1, ((q.x - k.a.x) * ex + (q.y - k.a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(q.x - k.a.x - ex * u, q.y - k.a.y - ey * u) < k.szer; }); })
    : TAFLA && odJeziora(x, y) > 16 ? TAFLA.deska(x, y) < -8 : STRUMYK.length > 0 && odStrumyka(x, y) < 34;
  const wodaPod = (x, y) => WODA && glebia(x, y, true) > 0.08;   // v845
  const RK = RYS.rekwizyty;   // E0.3av: położenia rekwizytów z danych rozdziału (dziś tylko Bagno)
  if (RK) {
    // 1. Cienie zanurzenia pod palami chaty i kładką + dynamiczna warstwa odbić/kręgów na wodzie
    const zanG = new P.Graphics();
    for (const [px, py, rx, ry] of RK.zanurzenie) { zanG.beginFill(0x04090a, 0.56); zanG.drawEllipse(px, py, rx, ry); zanG.endFill(); }
    wodaG.addChild(zanG);
    bagnoWodaEfekty = new P.Graphics(); bagnoPlamki = zrobPlamki(P, bagnoWodaEfekty);
    wodaG.addChild(bagnoWodaEfekty);

    // 2. Dwie krzywe latarnie bagienne z poświatą i cieniem AO
    {
      const imL = new Image();
      imL.onload = () => {
        const texL = P.Texture.from(imL);
        for (const [x, y, fl] of RK.latarnie) {
          const c = new P.Container(), k = 128 / imL.height;
          const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = 58; cs.height = 18; cs.alpha = 0.88; cs.y = 2;
          const sp = new P.Sprite(texL); sp.anchor.set(0.46, 0.96); sp.scale.set(k * fl, k); sp.tint = 0xd6d2c8;
          c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
          const lx = x + (0.80 - 0.46) * imL.width * k * fl, ly = y - 0.56 * imL.height * k;
          const bl = new P.Sprite(CIEPLO_OB); bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD;
          bl.tint = 0xd8c478; bl.position.set(lx, ly); blaski.addChild(bl);
          bagnoLatarnie.push({ x, y, lx, ly, bl, fl, faza: x * 0.03 });
        }
      };
      imL.onerror = () => console.warn('[BAGNO_P25] brak bagno-latarnia.png');
      imL.src = new URL('../grafika/bagno-latarnia.png', import.meta.url).href;
    }

    // 3. Kępy tataraku / pałek wodnych wzdłuż brzegu i przy palach chaty (bez kolizji, kołysanie na wietrze)
    {
      const imT = new Image();
      imT.onload = () => {
        const texT = P.Texture.from(imT);
        const punktyT = RK.tatarak;
        for (const [x, y, sc, fl] of punktyT) {
          const k = (78 * sc) / imT.height;
          const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.position.set(x, y + 3); cs.width = 66 * sc; cs.height = 18 * sc; cs.alpha = 0.65; cienie.addChild(cs);
          const sp = new P.Sprite(texT); sp.anchor.set(0.50, 0.88); sp.scale.set(k * fl, k); sp.position.set(x, y); sp.zIndex = y; sp.tint = 0xc2c8be;
          aktorzy.addChild(sp);
          bagnoTatarak.push({ sp, faza: x * 0.04 + y * 0.02 });
        }
      };
      imT.onerror = () => console.warn('[BAGNO_P25] brak bagno-tatarak.png');
      imT.src = new URL('../grafika/bagno-tatarak.png', import.meta.url).href;
    }

    // 4. Dwa zbutwiałe, omszałe pniaki z hubami z mocnym cieniem AO
    {
      const imP = new Image();
      imP.onload = () => {
        const texP = P.Texture.from(imP);
        for (const [x, y, szer, fl] of RK.pniaki) {
          const c = new P.Container(), k = szer / imP.width;
          const cs1 = new P.Sprite(T.cien); cs1.anchor.set(0.5); cs1.width = szer * 1.18; cs1.height = szer * 0.36; cs1.alpha = 0.88; cs1.y = 4;
          const cs2 = new P.Sprite(T.cien); cs2.anchor.set(0.5); cs2.width = szer * 0.72; cs2.height = szer * 0.22; cs2.alpha = 0.96; cs2.y = 2;
          const sp = new P.Sprite(texP); sp.anchor.set(0.44, 0.84); sp.scale.set(k * fl, k); sp.tint = 0xc6c8be;
          c.addChild(cs1, cs2, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
        }
      };
      imP.onerror = () => console.warn('[BAGNO_P25] brak bagno-pniak.png');
      imP.src = new URL('../grafika/bagno-pniak.png', import.meta.url).href;
    }

    // 5. Paczka 2.6: Rzęsa wodna i liście grzybieni w warstwie tafli wody (wodaG, bez kolizji, delikatne kołysanie na falach)
    {
      const imR = new Image();
      imR.onload = () => {
        const texR = P.Texture.from(imR);
        const punktyR = RK.rzesa;
        for (const [x, y, sc, fl, rot] of punktyR) {
          const sp = new P.Sprite(texR), k = (118 * sc) / imR.width;
          sp.anchor.set(0.5); sp.scale.set(k * fl, k); sp.position.set(x, y);
          sp.rotation = rot; sp.alpha = 0.84; sp.tint = 0x9aa896;
          wodaG.addChild(sp);
          bagnoRzesa.push({ sp, y0: y, rot0: rot, faza: x * 0.02 + y * 0.03 });
        }
      };
      imR.onerror = () => console.warn('[BAGNO_P26] brak bagno-rzesa.png');
      imR.src = new URL('../grafika/bagno-rzesa.png', import.meta.url).href;
    }

    // 6. Paczka 2.6: Zatopione, spróchniałe czółno ze złamanym wiosłem w mulistym brzegu wyspy
    {
      const imC = new Image();
      imC.onload = () => {
        const texC = P.Texture.from(imC); for (const { x, y, szer, odbij, tint = 0xadb4a8, obrot = 0 } of [RK.czolno, ...(RK.lodki || [])]) { const k = szer / imC.width;   // v653: lodki: ta sama łódka w innych miejscach
        const zan = new P.Graphics();
        zan.beginFill(0x040a0a, 0.54); zan.drawEllipse(x + 2, y + 6, szer * 0.56, 20); zan.endFill();
        wodaG.addChild(zan);
        const c = new P.Container();
        const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = szer * 1.1; cs.height = 30; cs.alpha = 0.82; cs.y = 4;
        const sp = new P.Sprite(texC); sp.anchor.set(0.50, 0.72); sp.scale.set(odbij ? -k : k, k); sp.rotation = obrot; sp.tint = tint;
        c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c); }
      };
      imC.onerror = () => console.warn('[BAGNO_P26] brak bagno-czolno.png');
      imC.src = new URL('../grafika/bagno-czolno.png', import.meta.url).href;
    }

    // 7. Paczka 2.6: Drewniany totem wiedźmy z czaszką jelenia przy podejściu do schodów chaty
    {
      const imTot = new Image();
      imTot.onload = () => {
        const texTot = P.Texture.from(imTot), { x, y, wys } = RK.totem, k = wys / imTot.height;
        const c = new P.Container();
        const cs1 = new P.Sprite(T.cien); cs1.anchor.set(0.5); cs1.width = 74; cs1.height = 24; cs1.alpha = 0.88; cs1.y = 4;
        const cs2 = new P.Sprite(T.cien); cs2.anchor.set(0.5); cs2.width = 44; cs2.height = 14; cs2.alpha = 0.96; cs2.y = 2;
        const sp = new P.Sprite(texTot); sp.anchor.set(0.50, 0.90); sp.scale.set(k); sp.tint = 0xcac8be;
        c.addChild(cs1, cs2, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
      };
      imTot.onerror = () => console.warn('[BAGNO_P26] brak bagno-totem.png');
      imTot.src = new URL('../grafika/bagno-totem.png', import.meta.url).href;
    }

    // 8. Paczka 2.6: Reagujące żaby na brzegu wyspy (zeskakują do wody z pluskiem, gdy bohater podejdzie)
    for (const [x, y, tx, ty] of RK.zaby) {
      const g = new P.Graphics();
      g.beginFill(0x000000, 0.45); g.drawEllipse(0, 2, 7, 3); g.endFill();
      g.beginFill(0x3a4e32, 0.96); g.drawEllipse(0, -1, 5.5, 4); g.endFill();
      g.beginFill(0x4b623f, 0.95); g.drawCircle(tx > x ? 3.5 : -3.5, -3, 2.8); g.endFill();
      g.beginFill(0xcce878, 0.9); g.drawCircle(tx > x ? 4.5 : -4.5, -4, 0.9); g.endFill();
      g.position.set(x, y); g.zIndex = y; aktorzy.addChild(g);
      bagnoZaby.push({ g, x0: x, y0: y, tx, ty, stan: 'siedzi', t: 0, faza: x * 0.05 });
    }

    // 9. Paczka 2.6: Warstwa wilgotnych śladów butów w błocie (nad slady, zanikają w deszczu)
    bagnoSladyG = new P.Graphics();
    swiat.addChildAt(bagnoSladyG, swiat.getChildIndex(slady) + 1);
  }

  // Sal 18 XII 11:06 („jak chodzi bohater, to zostawia ślady po sobie”): ślady butów na ziemi (RYS.sladyButow z rozdziału), jak w błocie Bagna,
  // ale słabsze i dłużej leżą. Lewa i prawa stopa na zmianę, co SB.krok jednostek drogi; w izbie chaty nie.
  const SB = RYS.sladyButow, sladyButow = []; let sladyButowG = null, sbDyst = 0, sbStrona = 1;
  const sladyBloto = SB && SB.bloto ? zrobSladyBloto(P, SB.bloto, DROGA_RYS, [...((RYS.grunt && RYS.grunt.sciezki) || []), ...(WZORCE.length ? TROPY.map(t => ({ pkt: t.pkt.map(q => [q.x, q.y]), szer: t.szer })) : [])], WZORCE.length ? blotoObrazow(WZORCE, obrazyKurhanu) : null) : null; if (sladyBloto) swiat.addChildAt(sladyBloto.C, swiat.getChildIndex(slady) + 1);
  if (SB) { sladyButowG = new P.Graphics(); swiat.addChildAt(sladyButowG, swiat.getChildIndex(slady) + 1); }

  // chata
  const chata = new P.Sprite(T.chata); chata.position.set(CHATA.x, CHATA.y); chata.scale.set(CHATA.skala); chata.zIndex = CHATA.podstawa;
  aktorzy.addChild(chata, izbaPrzod); if (CHATA.wz) podworko.visible = false;   // v587: chata z wzorca (paski zasłon), stary obraz nie jest rysowany
  // v178 + audyt_v348 (01_Polana #3 v2): dokładne wielokąty po górnym i dolnym obrysie samego drewna płotów (łącznie ze słupkami furtki),
  // bez prostokątnego wycinka z błotem nad plecionką — błoto zostaje w 100% na warstwie podworko (zawsze pod bohaterem).
  if (CHATA_POLANY && !CHATA.wz) for (const [pk, podst] of [   // E0.3ao: płoty chaty Polany
    [[[92, 804], [130, 822], [190, 834], [255, 844], [320, 850], [376, 853], [377, 814], [395, 814], [396, 898], [250, 896], [105, 888], [92, 875]], 895],
    [[[508, 820], [526, 820], [527, 850], [580, 850], [645, 848], [698, 844], [704, 898], [610, 899], [510, 898]], 898],
  ]) {
    const sp = new P.Sprite(tx(wytnij(calaChata, [pk, true]))); sp.position.set(CHATA.x, CHATA.y); sp.scale.set(CHATA.skala);
    sp.zIndex = CHATA.y + podst * CHATA.skala; aktorzy.addChild(sp);
    if (bezDachu) { const s2 = new P.Sprite(tx(wytnij(bezDachu, [pk, true]))); s2.position.set(CHATA.x, CHATA.y); s2.scale.set(CHATA.skala); s2.zIndex = sp.zIndex + 0.001; s2.visible = false; aktorzy.addChild(s2); plotyIzby.push(s2); }
  }
  // v190 (Patryk 1 XII, nagranie bagna: „wrażenie 2D”): wysokie rzeczy pochylają się jak w kamerze patrzącej z góry:
  // im dalej od środka ekranu w bok, tym bardziej góra ucieka na zewnątrz (drzewa, ozdoby stojące), a cień i podstawa zostają na ziemi.
  let POCHYL = new URLSearchParams(location.search).has('bezpochyl') ? 0 : 0.13 / 700;
  window.__pochyl = (k) => { POCHYL = 0.13 / 700 * k; };   // do testów
  // Drzwi chaty (Patryk, 24 XI 13:51): skrzydło wycięte z obrazu obraca się do środka na zawiasach po lewej,
  // za nim ciemna sień z blaskiem ognia. Zamknięte drzwi są po prostu częścią obrazu chaty.
  const SK = CHATA.skrzydlo, skW = Math.round((SK.x1 - SK.x0) / CHATA.skala), skH = Math.round((SK.y1 - SK.y0) / CHATA.skala);
  const sien = document.createElement('canvas'); sien.width = skW; sien.height = skH;
  { const g = sien.getContext('2d'); g.fillStyle = '#120c08'; g.fillRect(0, 0, skW, skH);
    const gr = g.createRadialGradient(skW * 0.55, skH * 1.05, 4, skW * 0.55, skH * 1.05, skH * 0.95);
    gr.addColorStop(0, 'rgba(235,140,60,0.55)'); gr.addColorStop(0.5, 'rgba(150,80,35,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, skW, skH); }
  const liscC = document.createElement('canvas'); liscC.width = skW; liscC.height = skH;
  liscC.getContext('2d').drawImage(plotnoChaty, Math.round((SK.x0 - CHATA.x) / CHATA.skala), Math.round((SK.y0 - CHATA.y) / CHATA.skala), skW, skH, 0, 0, skW, skH);
  const drzwiC = new P.Container(); drzwiC.zIndex = CHATA.podstawa + 0.01; drzwiC.visible = false;
  const sienS = new P.Sprite(tx(sien)), lisc = new P.Sprite(tx(liscC));
  for (const sp of [sienS, lisc]) { sp.position.set(SK.x0, SK.y0); sp.scale.set(CHATA.skala); }
  drzwiC.addChild(sienS, lisc); aktorzy.addChild(drzwiC);
  // Z izby (bez dachu) drzwi są na obrazie otwarte; gdy je zamknąć, kładziemy na nie łatę z zamkniętymi
  // (narzedzia/chata-drzwi-zamkniete.py). Patryk, 24 XI 14:41: „jak jesteś w srodku to właśnie nie mozesz zamknąć”.
  // Polana #10 (Sal 18 XII 11:57, zrzut): łata ma w lewym górnym rogu prostokąt podłogi (360–431 × 490–547 obrazu), który leżał nad
  // bohaterem i zasłaniał mu nogi przy posłaniu jako jasny prostokąt. Ten kawałek idzie teraz na ziemię (pod postacie), reszta łaty jak była.
  const drzwiObraz = bezDachu && obrazDrzwi ? O.chataWDzien(obrazDrzwi) : null, PODLOGA_DRZWI = [[360, 490], [431, 490], [431, 547], [360, 547]];
  const drzwiIzby = new P.Sprite(drzwiObraz ? tx(wytnij(drzwiObraz, [PODLOGA_DRZWI, false])) : P.Texture.EMPTY);
  drzwiIzby.position.set(CHATA.x, CHATA.y); drzwiIzby.scale.set(CHATA.skala); drzwiIzby.zIndex = CHATA.podstawa + 0.02; drzwiIzby.visible = false;
  aktorzy.addChild(drzwiIzby);
  const drzwiIzbyPodloga = new P.Sprite(drzwiObraz ? tx(wytnij(drzwiObraz, [PODLOGA_DRZWI, true])) : P.Texture.EMPTY);
  drzwiIzbyPodloga.position.set(CHATA.x, CHATA.y); drzwiIzbyPodloga.scale.set(CHATA.skala); drzwiIzbyPodloga.visible = false;
  swiat.addChildAt(drzwiIzbyPodloga, swiat.getChildIndex(izbaSpod) + 1);

  // ognisko: kamienie i polana (ogień jest nad ciemnością)
  const kamienie = new P.Graphics(); kamienie.position.set(OGNISKO.x, OGNISKO.y); kamienie.zIndex = OGNISKO.y - 1;
  kamienie.beginFill(0x000000, 0.35); kamienie.drawEllipse(0, 2, 32, 11); kamienie.endFill();
  kamienie.lineStyle(7, 0x0a0806); kamienie.moveTo(-16, 3); kamienie.lineTo(14, -5); kamienie.moveTo(-12, -6); kamienie.lineTo(16, 4);
  kamienie.lineStyle(4, 0x7a5a3e); kamienie.moveTo(-16, 3); kamienie.lineTo(14, -5); kamienie.moveTo(-12, -6); kamienie.lineTo(16, 4);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU; kamienie.lineStyle(1.2, OB); kamienie.beginFill(0x9a968e);
    kamienie.drawEllipse(Math.cos(a) * 24, Math.sin(a) * 9, 7, 5); kamienie.endFill();
  }
  aktorzy.addChild(kamienie);
  // Ognisko z filmu Przemka: krąg kamieni z płomieniem w pętli (18 klatek, 12 na sekundę). Druga kopia
  // dodaje światło (blend ADD), żeby płomień świecił w nocy. Krąg ma 80 jednostek szerokości.
  let ogien = null, ogienBlask = null;
  const klatkaOgnia = {};   // v886 (Sal: „i ten ogień”): za dnia popiół dookoła kamieni świecił białą obwódką; poza kręgiem kamieni jest teraz ciemny (Polana bez zmian)
  if (R && R.ogien_00 && ROZDZIAL.id !== 'polana') for (let i = 0; i < OGIEN_KLATEK; i++) try {
    const n = 'ogien_' + String(i).padStart(2, '0'), t = R[n].t, f = t.frame, im = t.baseTexture.resource.source, k = im.width / t.baseTexture.realWidth || 1, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = f.width; c.height = f.height;
    g.drawImage(im, f.x * k, f.y * k, f.width * k, f.height * k, 0, 0, f.width, f.height); const d = g.getImageData(0, 0, c.width, c.height);
    for (let y = Math.floor(c.height * 0.56), j = y * c.width * 4; y < c.height; y++) for (let x = 0; x < c.width; x++, j += 4) {
      const q = Math.hypot((x / c.width - 0.509) / 0.424, (y / c.height - 0.602) / 0.332), m = Math.max(0, Math.min(1, (q - 0.97) / 0.06)); if (!m) continue;
      const l = (d.data[j] + d.data[j + 1] + d.data[j + 2]) / 3, c2 = 20 + l * 0.16; d.data[j] += (c2 * 1.08 - d.data[j]) * m; d.data[j + 1] += (c2 - d.data[j + 1]) * m; d.data[j + 2] += (c2 * 0.9 - d.data[j + 2]) * m; d.data[j + 3] *= 1 - (ROZDZIAL.id === 'kurhan' ? 0.88 : 0.35) * m; }
    g.putImageData(d, 0, 0); klatkaOgnia[n] = new P.Texture(new P.BaseTexture(c), undefined, undefined, undefined, undefined, t.defaultAnchor);
  } catch (e) { /* zostaje stara klatka */ }
  if (R && R.ogien_00) {
    kamienie.visible = false;
    ogien = rysunek('ogien_00', OGNISKO.x, OGNISKO.y + 4, 80); ogien.zIndex = OGNISKO.y;
    ogienBlask = rysunek('ogien_00', OGNISKO.x, OGNISKO.y + 4, 80); ogienBlask.zIndex = OGNISKO.y + 0.4; ogienBlask.blendMode = P.BLEND_MODES.ADD;
    aktorzy.addChild(ogien, ogienBlask);
  }
  // Kępy i plamy na ziemi; krzaki stoją jak drzewa (sortowane po y) i od 28 XI mają zderzenia (swiat.js, KRZAKI).
  const ozdobyS = [];
  const ozdBlisko = []; let ozdW = null, ozdIle = -1;   // v865: ozdoby koło kadru
  // v863: odmiana obrazka i kępy trawy wybierane z samego miejsca na mapie, więc zawsze te same
  const zMiejsca = (x, y) => { let q = (Math.imul(Math.round(x), 73856093) ^ Math.imul(Math.round(y), 19349663)) >>> 0; return () => { q = (Math.imul(q ^ (q >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return ((q ^ (q >>> 13)) >>> 0) / 4294967296; }; };
  const odmiana = (rys, x, y) => { const O = (RYS.odmiany?.[rys] || []).filter(o => obrazyKurhanu[o[0]]); if (!O.length) return null; const o = O[Math.floor(zMiejsca(x, y)() * O.length)]; return { im: obrazyKurhanu[o[0]], k: o[1], dno: o[2], barwa: o[3] }; };
  const KEPY = RYS.kepy && obrazyKurhanu['k-kepy'] ? RYS.kepy.ramki.map(r => new P.Texture(P.BaseTexture.from(obrazyKurhanu['k-kepy']), new P.Rectangle(...r))) : null;
  const kepa = (x, y, szer, l, z = y) => { if (!KEPY) return; const t = KEPY[Math.floor(l() * KEPY.length)], s = new P.Sprite(t), k = szer / t.width; s.anchor.set(0.5, 0.95); s.scale.set(l() < 0.5 ? -k : k, k * (0.85 + l() * 0.3)); s.position.set(Math.round(x), Math.round(y)); s.zIndex = z; s.tint = RYS.kepy.barwa[Math.floor(l() * RYS.kepy.barwa.length)]; aktorzy.addChild(s); };
  const obrosnij = (x, y, szer) => { const l = zMiejsca(x + 7, y - 3), n = 1 + Math.floor(l() * 2.4), st = l() < 0.5 ? -1 : 1; for (let i = 0; i < n; i++) { const b = i ? -st : st; kepa(x + b * szer * (0.3 + l() * 0.16), y - szer * 0.05 + (l() - 0.3) * szer * 0.09, 26 + l() * 20, l, y + 1); } };   // trawa u podstawy: rzecz wyrasta z ziemi, a nie leży na niej
  // v523: na Bagnie żadna kępa nie rośnie na deskach kładki (stare losowanie stawiało trawę na środku kładki)
  const naKladce = (x, y) => KLADKI.some(k => { const dx = k.b.x - k.a.x, dy = k.b.y - k.a.y, t = Math.max(0, Math.min(1, ((x - k.a.x) * dx + (y - k.a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - k.a.x - dx * t, y - k.a.y - dy * t) < k.szer + 8; });
  const miekkie = {}, miekkaLata = (n, t) => { if (n in miekkie) return miekkie[n]; miekkie[n] = null;   // v883: łata z postrzępionym zanikiem zamiast obrysu
    try { const f = t.frame, im = t.baseTexture.resource.source, k = im.width / t.baseTexture.realWidth || 1, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = f.width; c.height = f.height; g.drawImage(im, f.x * k, f.y * k, f.width * k, f.height * k, 0, 0, f.width, f.height);
      const d = g.getImageData(0, 0, c.width, c.height); for (let y = 0, i = 3; y < c.height; y++) for (let x = 0; x < c.width; x++, i += 4) { const u = (x + 0.5) / c.width * 2 - 1, v = (y + 0.5) / c.height * 2 - 1, kat = Math.atan2(v, u), r = Math.hypot(u, v) + 0.10 * Math.sin(kat * 3 + 1) + 0.07 * Math.sin(kat * 7 + 2) + 0.04 * Math.sin(kat * 13), q = Math.max(0, Math.min(1, (0.95 - r) / 0.55)); d.data[i] *= q * q * (3 - 2 * q); }
      g.putImageData(d, 0, 0); miekkie[n] = new P.Texture(new P.BaseTexture(c), undefined, undefined, undefined, undefined, t.defaultAnchor); } catch (e) { /* zostaje stary obrazek */ } return miekkie[n]; };
  if (R && !RYS.krok1Czysty) for (const o of OZDOBY) {
    if (!R[o.rys]) continue;
    if (KLADKI.length && naKladce(o.x, o.y)) continue;
    const szer = (/^krzak/.test(o.rys) ? 78 : /^trawa_w/.test(o.rys) ? 44 : /^(liscie|bloto|ziemia_d)/.test(o.rys) ? 115 : o.plaskie ? 110 : 52) * o.skala;   // Polana P3: wysoka kępa (ok. 60–90 j. wysokości przy bohaterze 88)
    const sp = rysunek(o.rys, o.x, o.y, szer, o.lustro);
    // v523 (Sal: jasne łaty pod martwymi drzewami i jaskrawy żółtooliwkowy mech): na Kurhanie plama pod korzeniami ciemna i zgaszona,
    // a mech wszędzie przygaszony do jasności i nasycenia reszty ściółki (mnożnik ścina głównie zieleń i żółć)
    if (ROZDZIAL.id === 'bagno' && /^(ziemia|bloto)/.test(o.rys)) { sp.tint = 0x6c6e60; o.alfaPodKd = 0.62; const t = miekkaLata(o.rys, sp.texture); if (t) sp.texture = t; }   /* v883: w świetle dnia łaty miały prosty, twardy brzeg */   // v525 (Sal): jasnoszare łaty błota na wyspach nie świecą za bohaterem
    if (ROZDZIAL.id === 'kurhan') {
      if (o.podKd && TPOD) { sp.destroy(); continue; }   // v553: podłoże las-podloze zamiast starych łat
      if (/^krzak/.test(o.rys)) { sp.tint = 0x6f6f60; const od = odmiana('k-krzak', o.x, o.y), im = od && od.im;   // v861: malowane krzaki Atiego zamiast komiksowego z Polany
        if (im) { const k = szer * 1.2 * od.k / im.width; sp.texture = P.Texture.from(im); sp.anchor.set(0.5, od.dno - 0.03); obrosnij(o.x, o.y, szer * 1.1); sp.scale.set(o.lustro ? -k : k, k); sp.tint = 0xaaa496; } } else
      if (o.podKd) { sp.tint = /^(ziemia_d|mech_d)/.test(o.rys) ? 0x4e4a40 : 0x6a685a; o.alfaPodKd = /^(ziemia_d|mech_d)/.test(o.rys) ? 0.5 : 0.55; }
      else if (/^(ziemia_d|mech_d)/.test(o.rys)) sp.tint = 0x625e54;   // te same jasne łaty poza drzewami
      else if (/^mech_/.test(o.rys)) sp.tint = 0x8a8478;
      else if (o.rys === 'liscie') { sp.tint = 0x9a9488; o.alfaPodKd = 0.6; }   // v702: sterty liści odcinały się ciemnym obrysem
    }
    if (o.stoi) { sp.zIndex = o.y; aktorzy.addChild(sp); const c = new P.Sprite(T.cien); c.anchor.set(0.5); c.position.set(o.x, o.y - 1); c.width = szer * 0.7; c.height = szer * 0.2; c.alpha = 0.6; cienie.addChild(c); } else { sp.alpha = o.alfaPodKd || (o.plaskie ? 0.75 : /^krzak/.test(o.rys) ? 1 : 0.8); ozdoby.addChild(sp); }   // głębia 2.5D: stojące krzaki z cieniem. v297: kępy trawy lżejsze (Ati: „kretowiska”), cień kontaktowy i tak jest tylko pod bryłami
    if (KLIMAT?.teren && o.plaskie) sp.alpha *= /^liscie/.test(o.rys) ? 0.6 : 0.36;   // v846 (Sal: „drobne ciemne kropki robią płaską fakturę”): mech i plamy ziemi gasną, zamiast nich leżą duże cienie koron
    ozdobyS.push([sp, o]);
  }
  // v195c (Antigravity, krok 7 planu): wydeptany krąg błota, popiołu i węgielków pod ogniskiem, żeby ogień nie stał na trawie
  const kragOgnia = P.Sprite.from(new URL('../grafika/ognisko-krag.webp', import.meta.url).href); kragOgnia.anchor.set(0.5, 0.52);
  kragOgnia.position.set(OGNISKO.x, OGNISKO.y - 4); kragOgnia.scale.set(270 / 640); kragOgnia.alpha = ROZDZIAL.id === 'kurhan' ? 0.34 : 0.8; ozdoby.addChildAt(kragOgnia, 0);
  // v270: posłania od Atiego (widok z góry), obrócone wzdłuż ukosu mapy i spłaszczone jak ziemia; idą z ogniskiem do kolejnego obozu
  const poslania = [];
  for (const [plik, d, w0] of ROZDZIAL.wedrowiecPrzyOgnisku ? [['poslanie-bohater', POSLANIA.bohater, 291], ['poslanie-wedrowiec', POSLANIA.wedrowiec, 273]] : [['poslanie-bohater', POSLANIA.bohater, 291]]) {   // v325: posłanie bohatera na każdej mapie
    const c = new P.Container(), sp = P.Sprite.from(new URL(`../grafika/kurhan/${plik}.webp`, import.meta.url).href);
    sp.anchor.set(0.5); sp.rotation = d.obrot; sp.scale.set(d.szer / w0); c.addChild(sp); c.scale.y = 0.62;
    c.position.set(OGNISKO.x + d.dx, OGNISKO.y + d.dy); c.k = d.szer / w0; c.visible = false; ozdoby.addChild(c); poslania.push(c);
  }
  // v706 (Grok R6: „kłoda pojawia się znikąd”): kłoda Wędrowca leży w każdym obozie na stałe; gdy na niej siedzi, ma ją w klatce, więc ta stała wtedy znika
  const klodyObozow = ROZDZIAL.wedrowiecPrzyOgnisku ? OBOZY.filter((o, i) => !SIAD_WEDR[i + 1]).map(o => { const bt = P.BaseTexture.from(new URL('../grafika/bagno/kloda-ognisko.webp', import.meta.url).href, { mipmap: P.MIPMAP_MODES.ON }), sp = new P.Sprite(new P.Texture(bt)), ust = () => sp.scale.set(122 / (bt.width * 0.87)); if (bt.valid) ust(); else bt.once('loaded', ust); sp.anchor.set(0.5, 0.68); sp.tint = 0xbdb8ae;   // v849 (Sal: „leżąca kłoda ma ostro ucięte krawędzie”): ten sam omszały pień co na Bagnie
    sp.position.set(o.x + SIAD_WEDR.reszta[0], o.y + SIAD_WEDR.reszta[1]); sp.zIndex = sp.y - 1; aktorzy.addChild(sp); return sp; }) : [];
  // v743 (Sal: „siedzi w powietrzu, plecami do mnie”): gdzie wzorzec nie ma własnych kłód, leży osobna kłoda i na niej siada bohater. kloda: [dx, dy, długość, obrót] od miejsca siedzenia
  for (const l of LAWKI) if (l.kloda && l.kloda[4]) {   // v834 (Sal: „co to jest, kłoda?”): własny rysunek z cieniem w środku (narzedzia/kloda-ognisko.py); kloda: [dx, dy, długość pnia, 0, plik, część szerokości, którą zajmuje pień]
    const [dx, dy, dl, , plik, cz] = l.kloda, bt = P.BaseTexture.from(new URL('../grafika/' + plik, import.meta.url).href, { mipmap: P.MIPMAP_MODES.ON }), sp = new P.Sprite(new P.Texture(bt)), ust = () => sp.scale.set(dl / (bt.width * cz)); if (bt.valid) ust(); else bt.once('loaded', ust);
    sp.anchor.set(0.5, 0.55); sp.position.set(l.siad.x + dx, l.siad.y + dy); sp.zIndex = l.siad.y - 2; aktorzy.addChild(sp);
  } else if (l.kloda) { const [dx, dy, dl, ob] = l.kloda, c = new P.Container(), cs = new P.Sprite(TEX_CIEN), sp = P.Sprite.from(new URL('../grafika/kurhan/oboz-kloda.webp', import.meta.url).href), zn = 1;
    cs.anchor.set(0.5); cs.width = dl * 1.25; cs.height = dl * 0.42; cs.rotation = ob * zn; cs.y = 10; cs.alpha = 0.8; sp.anchor.set(0.5, 0.55); sp.scale.set(zn * dl / 270, dl / 270 * 1.15); sp.rotation = ob * zn; c.addChild(cs, sp); c.position.set(l.siad.x + dx, l.siad.y + dy); c.zIndex = l.siad.y - 2; aktorzy.addChild(c); }
  const siedziBez = []; if (klodyObozow.length) { const bt = P.Texture.from(new URL('../grafika/kurhan/oboz-wedrowiec-bez.webp', import.meta.url).href).baseTexture; for (let i = 0; i < 6; i++) siedziBez.push(new P.Texture(bt, new P.Rectangle(i * 403, 0, 403, 200))); }   // v706: te same klatki bez kłody (obóz 1 i 4)
  // Paczka 4 (plan naprawczy): pień z toporem na skraju obozu i kociołek nad żarem przy ognisku; Y-sorting, miękki cień, żar pulsuje
  const CIEPLO_OB = T.cieplo, obozRzeczy = []; let obozZbudowany = false, kowalNpc = null; const KOCIOLEK_M = () => (OBOZ_NOC && OBOZ_NOC.kociolek) || (RYS.oboz && RYS.oboz.kociolek) || [118, -58];
  const KOCIOLEK_CIEMN = ROZDZIAL.id === 'bagno' || ROZDZIAL.id === 'kurhan' ? 0.66 : 1;   // v523 (Tura 1): kamienie pod kociołkiem świeciły jaśniej od całej wyspy
  const zbudujOboz = () => { obozZbudowany = true; for (let [n, dx, dy, szer] of RYS.oboz ? [...(RYS.oboz.pien.wzorzec ? [] : [['oboz-pien', RYS.oboz.pien.dx, RYS.oboz.pien.dy, 78]]), ['oboz-kociolek', ...KOCIOLEK_M(), 74]] : []) {
    const wl = n === 'oboz-pien' ? obrazyKurhanu[RYS.oboz.pien.obraz] : obrazyKurhanu['kociolek-oboz'], T = wl ? [P.Texture.from(wl)] : VT[n]; if (!T) continue; if (wl) szer = n === 'oboz-pien' ? RYS.oboz.pien.szer : 94; const sd = wl && n === 'oboz-kociolek' ? 74 : szer;   /* v880: nowy kociołek ma krąg kamieni, więc obraz jest szerszy, a garnek i cień zostają w starej wielkości */ if (wl && T[0].baseTexture.mipmap !== P.MIPMAP_MODES.ON) { T[0].baseTexture.mipmap = P.MIPMAP_MODES.ON; T[0].baseTexture.update(); } const c = new P.Container(), cs = new P.Sprite(TEX_CIEN), sp = new P.Sprite(T[0]);   // v858: w Kurhanie własny pień z siekierą (pien-karawana)
    cs.anchor.set(0.5); cs.width = sd * (BAGNO ? 1.5 : 1.16); cs.height = sd * (BAGNO ? 0.46 : 0.36); cs.alpha = BAGNO ? 0.9 : 0.78; sp.anchor.set(0.5, wl && n === 'oboz-kociolek' ? 0.785 : 0.9); sp.scale.set(szer / T[0].width);   // v502: na Bagnie szerszy, mokry cień; v503: naprawa (komentarz zjadł skalę pnia i kociołka)
    if (n === 'oboz-pien') sp.tint = RYS.oboz.pien.tint;   // audyt_v348 (01_Polana #3 + 03_Karawana #1–2): przyciemnienie pnia i wtopienie w obozowisko
    const cr = new P.Sprite(TEX_CIEN); cr.anchor.set(0.5); cr.width = sd * 0.80; cr.height = sd * 0.22; cr.alpha = 0.94; cr.y = 2;   // ciemny cień kontaktowy: siedzą w ziemi
    if (n === 'oboz-kociolek') {   // v786 (Sal: „kociołek lepiej wtopić”): wypalona ziemia dookoła (nieregularna, z kilku plam) i ciepły blask żaru na błocie
      cs.alpha *= 0.55; for (const [px, py, pw, ph, pa] of [[-4, -4, 1.75, 0.62, 0.5], [13, 3, 1.15, 0.42, 0.45], [-20, 5, 0.95, 0.36, 0.42], [2, 9, 1.3, 0.34, 0.4], [26, -8, 0.8, 0.3, 0.34]]) { const s = new P.Sprite(TEX_CIEN); s.anchor.set(0.5); s.width = sd * pw; s.height = sd * ph; s.alpha = pa; s.tint = 0x1c120a; s.position.set(px, py); c.addChild(s); }
      const bl = new P.Sprite(wl ? CIEPLO_OB : T.cieplo); bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD; bl.tint = 0xff7a2a; bl.width = sd * 2.5; bl.height = sd * 1.15; bl.position.set(0, 2); bl.alpha = 0.2; c.addChild(bl); c.blask = bl;
    }
    c.addChild(cs, cr, sp); c.position.set(OGNISKO.x + dx, OGNISKO.y + dy); c.zIndex = c.y; aktorzy.addChild(c); obozRzeczy.push({ c, sp, n });
  }
    if (RYS.oboz && RYS.oboz.kowadlo && ROZDZIAL.kowal && ROZDZIAL.kowal.npc) {   // v571 (A1): Kowal i jego kowadło z wzorca Sala
      kowalNpc = zrobKowala(P, TEX_CIEN); const c = kowalNpc.c; c.position.set(OGNISKO.x + RYS.oboz.kowadlo.dx, OGNISKO.y + RYS.oboz.kowadlo.dy); c.zIndex = c.y; aktorzy.addChild(c); obozRzeczy.push({ c, n: 'kowadlo' });
    } else if (RYS.oboz && RYS.oboz.kowadlo) {                                  // v509 (paczka 3 cz. 2): kowadło z osełką (grafika Atiego); w Kurhanie stanowisko Kowala
      const K = RYS.oboz.kowadlo, szer = K.szer || 84, c = new P.Container(), cs = new P.Sprite(TEX_CIEN), cr = new P.Sprite(TEX_CIEN), sp = P.Sprite.from(new URL('../grafika/kowal-kowadlo.webp', import.meta.url).href);
      cs.anchor.set(0.5); cs.width = szer * (BAGNO ? 1.3 : 1.1); cs.height = szer * (BAGNO ? 0.4 : 0.32); cs.alpha = BAGNO ? 0.9 : 0.78;
      cr.anchor.set(0.5); cr.width = szer * 0.7; cr.height = szer * 0.18; cr.alpha = 0.9; cr.y = 2;
      sp.anchor.set(0.5, 0.9); sp.scale.set(szer / 320); sp.tint = RYS.oboz.pien.tint || 0xffffff;
      c.addChild(cs, cr, sp); c.position.set(OGNISKO.x + K.dx, OGNISKO.y + K.dy); c.zIndex = c.y; aktorzy.addChild(c); obozRzeczy.push({ c, sp, n: 'kowadlo' });
    }
    const stoj = (n, x, y, wys, lu = 1, ay = 0.85, cien = 0.5) => { const T = VT[n] && VT[n][0]; if (!T) return null; const c = new P.Container(), cs = new P.Sprite(TEX_CIEN), sp = new P.Sprite(T), k = wys / T.height;
      cs.anchor.set(0.5); cs.width = T.width * k * 0.7; cs.height = cs.width * 0.28; cs.alpha = cien; sp.anchor.set(0.5, ay); sp.scale.set(k * lu, k);
      c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c); return { c, sp, w: T.width * k, h: wys }; };
    // K3a: stare powtarzane latarnie Grobowca zastąpione 4 nowymi żelaznymi koksownikami od Sala (poniżej w sekcji GROBOWIEC)
    // Paczka 3: miękkie rozstaje na łączeniach ścieżek z drogą (zakrywają styk dwóch kierunków)
    if (false && KURHAN && VT['droga-rozstaj']) for (const t of TROPY) { const p0 = t.pkt && t.pkt[0]; if (!p0) continue; const T = VT['droga-rozstaj'][0], sp = new P.Sprite(T), k = 190 / T.width;
      sp.anchor.set(0.5); sp.scale.set(k * (t.id.length % 2 ? -1 : 1), k); sp.alpha = 0.85; sp.position.set(p0.x, p0.y); ozdoby.addChildAt(sp, 0); }
    // Paczka 3: Bagno — gęsta, mroczna rama z drzew z korzeniami w wodzie (dalszy plan) i trzciny wzdłuż brzegów; środek wysp zostaje wolny do walki
    if (false && BAGNO && VT['bagno-drzewo-korzenie']) {   // Etap 1 (Patryk): te same drzewa stały na wodzie obok siebie i przy chacie — wyłączone let q = 77; const l = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
      const wolne = (x, y) => !strefaChatyWiedzmy({ x, y }) && Math.hypot(x - OGNISKO.x, y - OGNISKO.y) > 380 && !KLADKI.some(kl => { const dx = kl.b.x - kl.a.x, dy = kl.b.y - kl.a.y, t = Math.max(0, Math.min(1, ((x - kl.a.x) * dx + (y - kl.a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - kl.a.x - dx * t, y - kl.a.y - dy * t) < 70; });
      for (const w of WYSPY) { const obw = Math.PI * (w.rx + w.ry);
        for (let i = 0, n = Math.floor(obw / 120); i < n; i++) { const a = i / n * Math.PI * 2 + l() * 0.2, x = w.x + Math.cos(a) * w.rx * (0.97 + l() * 0.08), y = w.y + Math.sin(a) * w.ry * (0.97 + l() * 0.08);
          if (l() < 0.6 && wolne(x, y)) stoj('bagno-trzciny', x, y, 58 + l() * 26, l() < 0.5 ? -1 : 1, 0.85, 0.35); }
        for (let i = 0, n = Math.floor(obw / 300); i < n; i++) { const a = i / n * Math.PI * 2 + l() * 0.3; if (Math.sin(a) > 0.35) continue;   // drzewa na dalszym planie i bokach, nie przed walką
          const x = w.x + Math.cos(a) * w.rx * (1.18 + l() * 0.2), y = w.y + Math.sin(a) * w.ry * (1.18 + l() * 0.2);
          if (l() < 0.6 && wolne(x, y)) { const o = stoj('bagno-drzewo-korzenie', x, y, 190 + l() * 70, l() < 0.5 ? -1 : 1, 0.82, 0.55); if (o) drzewaBagna.push(o); } } } }
  };
  const latarnieGrob = [], drzewaBagna = [];
  // Rzeczy przy drodze (swiat.js RZECZY): stoją i sortują się jak drzewa. Pochodnia ma płomień, który świeci w nocy.
  const plomienieRzeczy = [];
  // v316: namalowany płomień pochodni stał w miejscu pod żywym płomieniem z gifa; rysunek jest ucięty nad koszem, a gif pali się w koszu
  const BEZ_PLOMIENIA = 0.34;
  function bezPlomienia(sp, f) {
    const fr = f.t.frame, sx = sp.scale.x, sy = sp.scale.y;
    sp.texture = new P.Texture(f.t.baseTexture, new P.Rectangle(fr.x, fr.y + fr.height * BEZ_PLOMIENIA, fr.width, fr.height * (1 - BEZ_PLOMIENIA)));
    sp.anchor.set(f.ax, (f.ay - BEZ_PLOMIENIA) / (1 - BEZ_PLOMIENIA)); sp.scale.set(sx, sy);
  }
  if (R) for (const r of RZECZY) {
    if (!R[r.rys]) continue;
    const sp = rysunek(r.rys, r.x, r.y, r.szer, r.lustro); sp.zIndex = r.y;
    if (RYS.drewno != null && r.rys === 'drewno') {
      sp.tint = RYS.drewno;   // audyt_v348 (02_Bagno #3 + 03_Karawana #2): przyciemnienie stosu polan pod klimat nocy
      const cd = new P.Sprite(T.cien); cd.anchor.set(0.5); cd.position.set(r.x, r.y + 3); cd.width = r.szer * (BAGNO ? 1.55 : 1.25); cd.height = r.szer * (BAGNO ? 0.46 : 0.36); cd.alpha = BAGNO ? 0.95 : 0.88; cienie.addChild(cd);
      // v484 (Sal 18 XII: „wygląda jakby lewitowało”): ciasny ciemny cień kontaktowy tuż pod polanami, jak pod pniem w obozie
      const ck = new P.Sprite(T.cien); ck.anchor.set(0.5); ck.position.set(r.x - r.szer * 0.04, r.y - 2); ck.width = r.szer * 0.95; ck.height = r.szer * 0.24; ck.alpha = 1; cienie.addChild(ck); cd.kontakt = ck;
      r.cien = cd;
    }
    aktorzy.addChild(sp); r.sp = sp;
    if (r.swiatlo) plomienieRzeczy.push({ x: r.x + (0.33 - R[r.rys].ax) * Math.abs(sp.width), y: r.y - Math.abs(sp.height) * (R[r.rys].ay - BEZ_PLOMIENIA) - 8 });
    if (r.swiatlo) bezPlomienia(sp, R[r.rys]);   // v316 (Patryk: „żeby pod tą pochodnią nie było tego ognia co się nie rusza”)
  }
  // v722 (pomysł 17, Sal 25 XII): pamiątki po bossach przy ognisku; sam wygląd. Miejsca względem ogniska: rysunek.pamiatki w pliku rozdziału (Kurhan: osobno na każdą noc)
  const pamiatki = !ROZDZIAL.rysunek || !ROZDZIAL.rysunek.pamiatki ? [] : [['przylbica', 27], ['wiedzma', 52]].filter(([n]) => Object.values(ROZDZIAL.rysunek.pamiatki).some(q => q[n])).map(([n, szer]) => {
    const sp = P.Sprite.from(new URL(`../grafika/pamiatka-${n}.webp`, import.meta.url).href), ci = new P.Sprite(T.cien), k = szer / (n === 'przylbica' ? 72 : 120); sp.anchor.set(0.5, 0.94); sp.scale.set(k); ci.anchor.set(0.5); ci.width = szer * 1.5; ci.height = szer * 0.5; ci.alpha = 0.9;
    aktorzy.addChild(sp); cienie.addChild(ci); return { n, sp, ci }; });
  const ustawPamiatki = () => { for (const q of pamiatki) { const m = (ROZDZIAL.rysunek.pamiatki[NOC_KURHANU] || {})[q.n]; q.jest = !!m; q.sp.visible = q.ci.visible = q.jest; if (m) { q.sp.position.set(OGNISKO.x + m[0], OGNISKO.y + m[1]); q.sp.zIndex = q.sp.y; q.ci.position.set(q.sp.x + 1, q.sp.y - 3); } } };
  ustawPamiatki();
  // v222: Kurhan (grafiki Ati): kopiec stoi i sortuje się po podstawie; płyta ze znakiem leży płasko na ziemi
  // v226 (Patryk, „poprawki głebia”: bohater za schodami, kolumną i bokiem kopca rysował się źle): duże bryły są cięte na pionowe
  // paski, a każdy pasek sortuje się po własnej podstawie (najniższy nieprzezroczysty piksel w tym pasku). Ukośny mur, schody
  // i wóz zasłaniają bohatera tylko tam, gdzie naprawdę stoją przed nim. dz: o ile wyżej od dołu obrazu leży „stopa” bryły.
  // v253 (mapa w 2.5D, ustalenia z Atim): budowla z podstawą (wiel: wielokąty podstawy w świecie, swiat.js swiatPodstawy) bierze głębię
  // paska z przedniej krawędzi podstawy w miejscu paska, a nie z najniższego piksela. Część paska poniżej tej krawędzi (przód płyty
  // fundamentu, upieczony cień, leżące deski) idzie na ziemię (podlogaC), pod postacie: postać przed domem nie ma kawałka domu na nogach.
  const otoczka = (pk) => {                                                       // otoczka wypukła (cień rzucony)
    const p = [...pk].sort((a, b) => a.x - b.x || a.y - b.y), kr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), d = [], g = [];
    for (const q of p) { while (d.length > 1 && kr(d[d.length - 2], d[d.length - 1], q) <= 0) d.pop(); d.push(q); }
    for (const q of [...p].reverse()) { while (g.length > 1 && kr(g[g.length - 2], g[g.length - 1], q) <= 0) g.pop(); g.push(q); }
    return d.slice(0, -1).concat(g.slice(0, -1));
  };
  const krawedzPrzod = (wiel, x) => {
    let x0 = Infinity, x1 = -Infinity; for (const w of wiel) for (const q of w) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); }
    x = Math.max(x0 + 0.01, Math.min(x1 - 0.01, x)); let y = -Infinity;
    for (const w of wiel) for (let i = 0, j = w.length - 1; i < w.length; j = i++) { const a = w[j], b = w[i]; if ((a.x - x) * (b.x - x) <= 0 && a.x !== b.x) y = Math.max(y, a.y + (x - a.x) / (b.x - a.x) * (b.y - a.y)); }
    return y;
  };
  const podlogaC = new P.Container();
  const alfaObrazu = new Map();
  // v554: mury i bramy mają zmierzoną przednią krawędź na ziemi (PODSTAWY.przod) i wspólną linię głębi całej ściany (bd.zLin ze swiat.js)
  const naLinii = (L, x) => { const n = L.length - 1; if (x <= L[0].x) return L[0].y; if (x >= L[n].x) return L[n].y; let y = -Infinity;
    for (let i = 1; i <= n; i++) { const a = L[i - 1], b = L[i]; if (a.x <= x && b.x >= x) y = Math.max(y, b.x - a.x < 0.01 ? Math.max(a.y, b.y) : a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x)); }
    return y; };
  const wycinki = new Map();   // obraz pocięty wielokątem: [bez niego, tylko on (z zakładką)]
  const wytnijWielokat = (kl, im, W, w0) => { if (wycinki.has(kl)) return wycinki.get(kl); const f = im.width / w0;
    const rob = (sam) => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); if (!sam) { g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-out'; }
      g.beginPath(); W.forEach(([x, y], i) => i ? g.lineTo(x * f, y * f) : g.moveTo(x * f, y * f)); g.closePath(); g.fill(); if (sam) { g.lineWidth = 4 * f; g.lineJoin = 'round'; g.stroke(); g.globalCompositeOperation = 'source-in'; g.drawImage(im, 0, 0); } return c; };
    const r = [rob(false), rob(true)]; wycinki.set(kl, r); return r; };
  const plastry = (im, x, y, szer, ax, ay, dz, lustro = false, wiel = null, lin = null) => {   // v234: lustro odbija bryłę w poziomie (miasto z kilku domów)
    const L = lustro ? -1 : 1;
    const k = szer / im.width, W = im.width, H = im.height;
    let A = alfaObrazu.get(im);                                                 // v253: ten sam obraz (kawałki muru) czytany raz
    if (!A) { const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H; const g2 = cv2.getContext('2d', { willReadFrequently: true }); g2.drawImage(im, 0, 0); A = g2.getImageData(0, 0, W, H).data; alfaObrazu.set(im, A); }
    const bt = P.BaseTexture.from(im), krok = Math.max(8, Math.round(22 / k)), lista = [], stopy = [], paski = []; if (k < 0.5) bt.mipmap = P.MIPMAP_MODES.ON;   // v566: mocno pomniejszone rysunki (skrzynie) nie ziarnią
    // v554: kawałki muru zachodzą na siebie, więc wszystkie tną się w tych samych miejscach świata (co 22 px); inaczej dalszy kawałek prześwituje wąskimi szwami
    const ciecia = []; if (lin) { const G = 22, b = [0, W], dx = x - L * ax * W * k; for (let i = Math.ceil(Math.min(dx, dx + L * W * k) / G); i * G < Math.max(dx, dx + L * W * k); i++) b.push(L * (i * G - dx) / k); b.sort((p, q) => p - q); for (let i = 1; i < b.length; i++) if (b[i] - b[i - 1] > 0.01) ciecia.push([b[i - 1], b[i] - b[i - 1]]); }
    else for (let x0 = 0; x0 < W; x0 += krok) ciecia.push([x0, Math.min(krok, W - x0)]);
    for (const [x0, w] of ciecia) {
      const p0 = Math.floor(x0), p1 = x0 + w; let dol = -1, gora = -1;
      for (let yy = H - 1; yy >= 0 && dol < 0; yy--) for (let xx = p0; xx < p1; xx += 2) if (A[(yy * W + xx) * 4 + 3] > 110) { dol = yy; break; }
      if (dol < 0) continue;
      for (let yy = 0; yy < H && gora < 0; yy++) for (let xx = p0; xx < p1; xx += 2) if (A[(yy * W + xx) * 4 + 3] > 110) { gora = yy; break; }
      const xa = x + L * (x0 - ax * W) * k, xb = x + L * (x0 + w - ax * W) * k, xs = (xa + xb) / 2, Y0 = y - ay * H * k;
      let ciecie = H, z = y + (dol - ay * H) * k - dz;
      if (wiel) {
        const ka = krawedzPrzod(wiel, xa), kb = krawedzPrzod(wiel, xb); z = krawedzPrzod(wiel, xs) - 2;
        ciecie = Math.max(0, Math.min(H, Math.round((Math.min(ka, kb) - Y0) / k)));
        if (ciecie < H && ciecie <= dol) {                                       // część paska pod krawędzią: na ziemi
          const sd = new P.Sprite(new P.Texture(bt, new P.Rectangle(x0, ciecie, w, H - ciecie))); sd.scale.set(k * L, k);
          sd.position.set(xa, Y0 + ciecie * k); podlogaC.addChild(sd); lista.push(sd);
        }
        if (ciecie <= gora) continue;
      }
      if (lin) { z = naLinii(lin.z, (Math.floor(xs / 22) + 0.5) * 22) - 2 + lin.bonus; ciecie = Math.max(0, Math.min(H, Math.round((Math.max(naLinii(lin.przod, xa), naLinii(lin.przod, xb)) - Y0) / k)));
        if (ciecie < H && ciecie <= dol) { const sd = new P.Sprite(new P.Texture(bt, new P.Rectangle(x0, ciecie, w, H - ciecie))); sd.scale.set(k * L, k); sd.position.set(xa, Y0 + ciecie * k); podlogaC.addChild(sd); lista.push(sd); }
        if (ciecie <= gora) continue; }
      const sp = new P.Sprite(new P.Texture(bt, new P.Rectangle(x0, 0, w, ciecie))); sp.scale.set(k * L, k);
      sp.position.set(xa, Y0); sp.zIndex = z; aktorzy.addChild(sp); lista.push(sp); stopy.push([xs, y + (dol - ay * H) * k, w * k]);
      paski.push({ sp, x0: Math.min(xa, xb), x1: Math.max(xa, xb), z, gora: Y0 + gora * k, dol: Y0 + Math.min(ciecie, dol) * k });
    }
    return { lista, stopy, paski, ramka: { x, y: y + (1 - ay) * H * k, width: szer, height: H * k, anchor: { x: ax, y: 1 }, scale: { x: 1 } } };
  };
  const kopiecPl = KOPIEC && obrazyKurhanu.kopiec ? plastry(obrazyKurhanu.kopiec, KOPIEC.x, KOPIEC.y, KOPIEC.szer * 1600 / 1568, 0.5, 996 / 1100, 25)   /* v517 (K1.3): dz 85 → 25 */ : null;
  // v276: płyta w wejściu kopca (do nocy 4 zamknięte; po wędrowcu schodzi w ziemię). Leży nad paskami kopca, pod głazami ramy nie wychodzi.
  const plytaG = new P.Graphics();
  // v280: otwarty kopiec od Atiego (schody na południe, płyta odsunięta na bok). Pokazuje się, gdy płyta zejdzie w ziemię (1,2 s), w chmurze kurzu.
  const kopiecOtw = kopiecPl && obrazyKurhanu.kopiecOtw ? plastry(obrazyKurhanu.kopiecOtw, KOPIEC.x, KOPIEC.y, 1484, 691 / 1400, 868 / 900, 25) : null;
  if (kopiecOtw) for (const sp of kopiecOtw.lista) sp.visible = false;
  let kopiecOtwarty = false;
  // v286 (Ati 4 XII 18:49, plan 6.10): płyta z obrazu (spękany monolit z runą) zamiast prostokąta z kodu; schodzi w ziemię pod maską wnęki
  const plytaS = obrazyKurhanu.plyta && WEJSCIE_KOPCA ? new P.Sprite(P.Texture.from(obrazyKurhanu.plyta)) : null, plytaM = plytaS ? new P.Graphics() : null;
  if (kopiecPl && WEJSCIE_KOPCA) { const Pq = WEJSCIE_KOPCA.plyta; let z = 0; for (const q of kopiecPl.paski) if (q.x1 > Pq.x0 && q.x0 < Pq.x1) z = Math.max(z, q.z); plytaG.zIndex = z + 1; aktorzy.addChild(plytaG);
    if (plytaS) { plytaS.width = Pq.x1 - Pq.x0; plytaS.height = Pq.y1 - Pq.y0; plytaS.position.set(Pq.x0, Pq.y0); plytaS.zIndex = z + 1; plytaS.tint = cieplej(0xc8c8d0);
      plytaM.beginFill(0xffffff); plytaM.drawRect(Pq.x0 - 4, Pq.y0 - 4, Pq.x1 - Pq.x0 + 8, Pq.y1 - Pq.y0 + 4); plytaM.endFill(); plytaS.mask = plytaM; aktorzy.addChild(plytaS, plytaM); } }
  // v556 (Sal: „front i dach nad graczem, w środku lekko przezroczyste”): otwarty budynek: cały obraz z głębią tylnej krawędzi, a nad postaciami części
  // z własną głębią (PODSTAWY.otwarte.warstwy). Przygasają te same paski co zawsze (budowle, niżej), a pod nimi zostaje malunek wnętrza, nie trawa.
  const naklejWarstwy = (im, bd, warstwy, pl, spod, znak = '|o') => { const B = PODSTAWY[bd.rys], k = bd.szer / B.w, L = bd.lustro ? -1 : 1, f = im.width / B.w, daleko = [{ x: -1e6, y: 1e6 }, { x: 1e6, y: 1e6 }], swL = q => q.map(([x, y]) => ({ x: bd.x + L * (x - B.w / 2) * k, y: bd.y + (y - B.h) * k })).sort((a, b) => a.x - b.x);
    warstwy.forEach((W, nr) => { const kl = bd.rys + znak + nr, xs = W.w.map(q => q[0]), ys = W.w.map(q => q[1]), x0 = Math.max(0, Math.min(...xs)), y0 = Math.max(0, Math.min(...ys)), w = Math.min(B.w, Math.max(...xs)) - x0, h = Math.min(B.h, Math.max(...ys)) - y0; let c = wycinki.get(kl);
      if (!c) { c = document.createElement('canvas'); c.width = Math.round(w * f); c.height = Math.round(h * f); const g = c.getContext('2d'); g.setTransform(f, 0, 0, f, -x0 * f, -y0 * f); const wiel = q => { g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
        wiel(W.w); g.globalCompositeOperation = 'source-in'; g.drawImage(im, 0, 0, B.w, B.h); if (W.bez) { g.globalCompositeOperation = 'destination-out'; wiel(W.bez); } wycinki.set(kl, c); }
      const a = plastry(c, bd.x + L * (x0 + w / 2 - B.w / 2) * k, bd.y + (y0 + h - B.h) * k, w * k, 0.5, 1, 0, bd.lustro, null, { przod: daleko, z: swL(W.z), bonus: 1 + nr * 0.05 });
      pl.lista.push(...a.lista); pl.stopy.push(...a.stopy); pl.paski.push(...a.paski); if (W.dach && spod) for (const q of a.paski) q.dach = true; pl.ramka = a.ramka; }); };
  const otwartyDom = (im, bd, O) => { const B = PODSTAWY[bd.rys], k = bd.szer / B.w, L = bd.lustro ? -1 : 1, f = im.width / B.w, pl = { lista: [], stopy: [], paski: [] };
    const swL = q => q.map(([x, y]) => ({ x: bd.x + L * (x - B.w / 2) * k, y: bd.y + (y - B.h) * k })).sort((a, b) => a.x - b.x), daleko = [{ x: -1e6, y: 1e6 }, { x: 1e6, y: 1e6 }], [l, , pr, g] = B.p[0];
    const spod = obrazyKurhanu[bd.rys + '-spod'];   // v679 (Sal: „to wygląda sztucznie”): pod blednącym dachem widać podłogę, a nie drugi raz ten sam dach
    const t = plastry(spod || im, bd.x, bd.y, bd.szer, 0.5, 1, 0, bd.lustro, null, { przod: daleko, z: swL([l, g, pr]), bonus: 0 }); for (const q of t.paski) q.tyl = true; pl.lista.push(...t.lista); pl.paski.push(...t.paski);   // z głębią tylnej krawędzi: zasłania to, co stoi za domem, a nie tego, kto jest w środku
    if (spod && O.resztki) { const o = { lista: [], stopy: [], paski: [] }; naklejWarstwy(spod, bd, O.resztki, o, null, '|r'); for (const s of o.lista) s.zIndex -= 0.5; pl.lista.push(...o.lista); }   // v784: nie wchodzą do pasków, więc nie bledną
    if (spod && O.srodek) pl.srodek = O.srodek.map(([x, y]) => ({ x: bd.x + L * (x - B.w / 2) * k, y: bd.y + (y - B.h) * k }));
    naklejWarstwy(im, bd, O.warstwy, pl, spod);
    return pl; };
  // v897 (film Sala z 1.01, 54:50: dom znika, choć bohater stoi obok niego na bruku): dom blednie dopiero wtedy, gdy jego namalowane ściany albo dach naprawdę zakrywają ciało, a nie gdy postać jest w pobliżu prostokąta obrazka.
  // Pięć punktów na ciele na masce krycia obrazka; raz zakryty dom wraca, dopiero gdy odsłoni się całe ciało, więc nie mruga.
  const maskiDomow = new Map(), CIALO = [[0, -18], [-13, -44], [13, -44], [0, -70], [0, -94]];
  const zaMalunkiem = (bd, p, pl) => {
    let m = maskiDomow.get(bd.rys); if (m === undefined) { const im = obrazyKurhanu[bd.rys]; m = null; if (im) { const w = 200, h = Math.max(1, Math.round(im.height * 200 / im.width)), g = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); g.canvas.width = w; g.canvas.height = h; g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]; m = { w, h, a }; } maskiDomow.set(bd.rys, m); }
    if (!m) return true; const k = bd.szer / m.w, L = bd.lustro ? -1 : 1; let n = 0;
    for (const [cx, cy] of CIALO) { const u = Math.round(L * (p.x + cx - bd.x) / k + m.w / 2), v = Math.round(m.h + (p.y + cy - bd.y) / k); if (u >= 0 && v >= 0 && u < m.w && v < m.h && m.a[v * m.w + u] > 120) n++; }
    const byl = pl.zakryci || (pl.zakryci = new WeakSet()), tak = n >= (byl.has(p) ? 1 : 2); if (tak) byl.add(p); else byl.delete(p); return tak;
  };
  const budowle = [], skrzynieS = [];                                            // v224: budowle obozów (swiat.js BUDOWLE)
  const cienieBud = new P.Graphics();                                             // v235: jeden rozmyty rysunek cieni dla wszystkich budowli (było po jednym z filtrem na każdą)
  // v550 (Sal: „widać, że jest to wklejone”): cień rzucony, czyli sylwetka obrazu położona na ziemi od księżyca z NW. Podstawa stoi skosem (SKOS_CIENIA: spadek w osi izo
  // z lewej w prawo, lustro odwraca), więc każdy filar arkady rzuca cień od swojej stopy. bd.rzut: siła 0..1.
  const cienieRzut = new P.Container(), SKOS_CIENIA = { 'kolumnada-grob': 0.6, 'murek-grob': 0.56, 'nisza-grob': 0.35, 'sarkofag-otwarty': 0.42, 'sarkofag-zamkniety': 0.5 }, sylwetki = new Map();
  const cienRzucony = (im, bd) => {
    const L = bd.lustro ? -1 : 1, kl = bd.rys + L, SK = 0.4, k = bd.szer / im.width, w = Math.ceil(bd.szer * SK) + 16, h = Math.ceil(im.height * k * SK) + 16;
    let t = sylwetki.get(kl + bd.szer);
    if (!t) { const a = document.createElement('canvas'); a.width = w; a.height = h; const ga = a.getContext('2d'); ga.translate(w / 2, h - 8); ga.scale(L * k * SK, k * SK); ga.drawImage(im, -im.width / 2, -im.height);
      ga.setTransform(1, 0, 0, 1, 0, 0); ga.globalCompositeOperation = 'source-in'; ga.fillStyle = '#000'; ga.fillRect(0, 0, w, h);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.filter = 'blur(1.6px)'; g.drawImage(a, 0, 0); g.filter = 'none';
      g.globalCompositeOperation = 'destination-in'; const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      t = tx(c); sylwetki.set(kl + bd.szer, t); }
    const m = (SKOS_CIENIA[bd.rys] || 0) * L, y0 = m ? (bd.kola.length ? bd.kola.reduce((s, q) => s + q[1], 0) / bd.kola.length : -bd.szer * 0.2) : -Math.min(14, bd.szer * 0.12), sx = 0.62, sy = 0.3, s = 1 / SK;
    // punkt obrazu (dx, y): wysokość nad stopą h = y0 + m·dx − y, cień w (dx + h·sx, y0 + m·dx + h·sy)
    const sp = new P.Sprite(t), M = new P.Matrix(s * (1 + m * sx), s * (m + m * sy), -s * sx, -s * sy, bd.x + y0 * sx, bd.y + y0 * (1 + sy));
    M.append(new P.Matrix(1, 0, 0, 1, -w / 2, -(h - 8))); sp.transform.setFromMatrix(M); sp.alpha = 0.62 * bd.rzut; cienieRzut.addChild(sp);
  };
  for (const bd of BUDOWLE) {
    let im = obrazyKurhanu[bd.rys]; if (!im) continue;
    if (KEPY && /^(kapliczka|kamien-milowy|skaly)$/.test(bd.rys)) { const l = zMiejsca(bd.x + 3, bd.y), R = bd.szer * 0.5, n = bd.szer > 200 ? 9 : 6; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * 2 - 1 + (l() - 0.5) * 0.18, Y = bd.y - Math.abs(t) * R * 0.5 + 1; kepa(bd.x + t * R * 1.02, Y, 24 + l() * 18 + bd.szer * 0.05, l, Math.max(Y, bd.y) + 2); } }   // v889: trawa przy podstawie malowanych kamieni i kapliczki
    if (bd.rzut) cienRzucony(im, bd.kola ? bd : { ...bd, kola: [] });
    if (bd.plaskie) {                                                            // v235: płaskie rzeczy (krawężnik) leżą na ziemi pod postaciami
      const sp = new P.Sprite(P.Texture.from(im)); sp.anchor.set(0.5, 1); sp.scale.set((bd.lustro ? -1 : 1) * bd.szer / im.width, bd.szer / im.width);
      sp.position.set(bd.x, bd.y); sp.tint = bd.tint || cieplej(0xbcbcc6); ozdoby.addChild(sp);
      if (bd.mostek && !bd.lustro) {   // Etap 1 (Patryk, 7 XII 06:11): pomost zawsze pod bohaterem (ozdoby), nad nim osobno tylko przednia poręcz: słupki, belka i zastrzał (piksele obrazu 400×343)
        const k = bd.szer / im.width, f = im.width / 400;
        const PORECZ = [[[21, 58], [40, 62], [40, 178], [22, 176]], [[5, 61], [10, 64], [250, 210], [250, 227], [5, 78]], [[92, 100], [108, 104], [108, 214], [93, 212]],
          [[149, 138], [164, 142], [164, 250], [150, 248]], [[160, 170], [172, 168], [236, 258], [226, 268]], [[232, 192], [249, 198], [249, 307], [233, 305]]];
        for (let x0 = 0; x0 < 252 * f; x0 += 42 * f) {   // paski z własną głębią: postać przed mostem (niżej na ekranie) przykrywa poręcz, na moście jest za nią
          const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const g = cv.getContext('2d');
          g.drawImage(im, 0, 0); g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000';
          g.beginPath(); for (const w of PORECZ) { w.forEach(([x, y], i) => i ? g.lineTo(x * f, y * f) : g.moveTo(x * f, y * f)); g.closePath(); } g.fill();
          g.globalCompositeOperation = 'destination-in'; g.fillRect(x0, 0, 42 * f, im.height);
          const ps = new P.Sprite(P.Texture.from(cv)); ps.anchor.set(0.5, 1); ps.scale.set(k); ps.position.set(bd.x, bd.y); ps.tint = cieplej(0xbcbcc6);
          const xs = (x0 + 21 * f) / f, yb = 145 + (xs - 25) * (150 / 215);   // podstawa przedniej barierki w pikselach obrazu (25,145)→(240,295)
          ps.zIndex = bd.y - (343 - yb) * f * k - 6; aktorzy.addChild(ps);
        }
      }
      continue;
    }
    const wiel = bd.podst ? swiatPodstawy(bd) : null;
    const pl = bd.zLin ? (() => {   // v554: mur, brama i narożnik: głębia ze wspólnej linii ściany; przejście bramy leży pod postaciami, tylne ramię narożnika ma własną głębię
      const B = PODSTAWY[bd.rys], k = bd.szer / B.w, sw = (q) => q.map(([x, y]) => ({ x: bd.x + (bd.lustro ? -1 : 1) * (x - B.w / 2) * k, y: bd.y + (y - B.h) * k })).sort((a, b) => a.x - b.x);
      let przod = im, tyl = null, prz = null;
      if (B.przejscie) [przod, prz] = wytnijWielokat(bd.rys + '|p', im, B.przejscie, B.w);
      if (B.tyl) [przod, tyl] = wytnijWielokat(bd.rys + '|t', im, B.tyl.wiel, B.w);
      const sp = prz && new P.Sprite(P.Texture.from(prz)); if (sp) { sp.anchor.set(0.5, 1); sp.scale.set((bd.lustro ? -1 : 1) * bd.szer / prz.width, bd.szer / prz.width); sp.position.set(bd.x, bd.y); podlogaC.addChild(sp); }
      const a = plastry(przod, bd.x, bd.y, bd.szer, 0.5, 1, 6, bd.lustro, null, { przod: sw(B.przod), z: bd.zLin, bonus: bd.zBonus || 0 });
      if (tyl) { const b = plastry(tyl, bd.x, bd.y, bd.szer, 0.5, 1, 6, bd.lustro, null, { przod: sw(B.tyl.przod), z: bd.zLinTyl, bonus: bd.zBonusTyl || 0 }); a.lista.push(...b.lista); a.paski.push(...b.paski); }
      if (sp) a.lista.push(sp); return a; })() : wiel && zPodstawy(bd, 'otwarte') ? otwartyDom(im, bd, zPodstawy(bd, 'otwarte')) : plastry(im, bd.x, bd.y, bd.szer, 0.5, 1, 6, bd.lustro, wiel); if (wiel && zPodstawy(bd, 'porecze')) { const o = { lista: [], stopy: [], paski: [] }; naklejWarstwy(im, bd, zPodstawy(bd, 'porecze'), o, null, '|p'); pl.lista.push(...o.lista); }   // v748: murki schodów zasłaniają tego, kto stoi na stopniach; nie wchodzą do pasków, więc dom przez nie nie blednie
    budowle.push([pl, bd]);
    if (bd.zBonus && !bd.zLin) { for (const sp of pl.lista) sp.zIndex += bd.zBonus; for (const p of pl.paski) p.z += bd.zBonus; }
    // Paleta Kurhanu (na stałe): oświetlone ściany SW/NE = 0x8e9198, zacienione SE/NW (-15%) = 0x797b81 / 0x7c7f85, domy -> domyTint = 0xbcbcc6
    const TINT_MURU = {
      mur_prosty_nowy: 0x8e9198, mur_popekany_nowy: 0x92959c, brama_miasto_nowa: 0x9fa2aa,
      naroznik_W_nowy: 0xa3a7af, naroznik_N_nowy: 0xb2b5be, naroznik_ruina_nowy: 0xb7bbc4, naroznik_E_nowy: 0xbcbfc9,
    };
    const TINT_MURU_CIEN = { mur_prosty_nowy: 0x797b81, mur_popekany_nowy: 0x7c7f85 };
    const tintMur = (bd.cienSciany && TINT_MURU_CIEN[bd.rys]) || TINT_MURU[bd.rys] || (bd.mur ? 0x8e9198 : 0);
    if (bd.tint) { for (const sp of pl.lista) sp.tint = bd.tint; } else for (const sp of pl.lista) sp.tint = tintMur ? tintMur : /^dom-/.test(bd.rys) ? 0xc4bbad : bd.rys.startsWith('bagno-') ? 0x8a8e86 : cieplej((bd.rys === 'brama-miasta' || bd.rys === 'wieza-ruina') ? 0x8e9198 : (bd.rys === 'drogowskaz' || bd.rys === 'pien') ? 0x7a7874 : bd.rys.startsWith('menhir') ? 0x8c8986 : bd.rys === 'posag-rozbity' ? 0x868a90 : bd.rys === 'skrzynie' ? 0x928e88 : (bd.rys === 'ruiny-kosciol' || bd.rys === 'ruiny-dom-2-omszaly') ? 0x76726a : 0xbcbcc6);   // audyt_v348 (04_Miasto #4 + 05_Cmentarz #3): mocne przyciemnienie i zdesaturowanie ruin kaplicy pod ciepły/brudny nocny ton mapy
    // A2 wg wzorca (Sal 21 XII: „wyrównaj styki murów i narożników, rozdziel tinty ścian oświetlonych SW/NE i zacienionych SE/NW”):
    // każdy kawałek muru, brama i narożnik ma w obrazie jaśniejszy i ciemniejszy koniec (pomiar: KONCE_MURU, jasność 15% przy brzegach).
    // Tint idzie paskami od lewego do prawego końca tak, żeby na każdym styku obie strony miały tę samą jasność: ściana oświetlona 39,8, zacieniona 33,9.
    const KONCE_MURU = { mur_prosty_nowy: [72.5, 59.8, 0.013, 0.986], mur_popekany_nowy: [71.7, 55.9, 0.013, 0.986], brama_miasto_nowa: [73.3, 59.6, 0.014, 0.986],
      naroznik_W_nowy: [64.1, 57, 0.01, 0.989], naroznik_N_nowy: [59.8, 57.6, 0.009, 0.99], naroznik_E_nowy: [65.9, 37.3, 0.012, 0.97], naroznik_ruina_nowy: [69.9, 46.6, 0.009, 0.99] };
    const KM = KONCE_MURU[bd.rys];
    if (KM && (bd.mur || /^brama_/.test(bd.rys))) {
      const DJ = { jasna: 39.8, cien: 33.9, srednia: 36.85 };
      const boki = bd.rys === 'naroznik_ruina_nowy' ? ['jasna', 'cien'] : bd.rys === 'naroznik_N_nowy' ? ['cien', 'jasna'] : /^naroznik_/.test(bd.rys) ? ['srednia', 'srednia']
        : bd.rys === 'brama_miasto_nowa' ? (bd.lustro ? ['cien', 'cien'] : ['jasna', 'jasna']) : bd.cienSciany ? ['cien', 'cien'] : ['jasna', 'jasna'];
      const [cl, cp] = bd.lustro ? [DJ[boki[1]], DJ[boki[0]]] : [DJ[boki[0]], DJ[boki[1]]];   // boki na ekranie -> boki obrazu
      for (const sp of pl.lista) {
        const f = (sp.texture.frame.x + sp.texture.frame.width / 2) / im.width, t = Math.max(0, Math.min(1, ((f - KM[2]) / (KM[3] - KM[2]) - 0.075) / 0.85));
        const g = Math.round(255 * Math.max(0.3, Math.min(1, (cl + (cp - cl) * t) / (KM[0] + (KM[1] - KM[0]) * t))));
        sp.tint = (g << 16) | (g << 8) | g;
      }
    }
    if (bd.otwarta && obrazyKurhanu[bd.otwarta]) {                               // v254 + audyt_v348: skrzynia z własnym cieniem, który znika razem z nią po zebraniu łupu
      const pl2 = plastry(obrazyKurhanu[bd.otwarta], bd.x, bd.y, bd.szer, 0.5, 1, 6, bd.lustro, null);
      for (const sp of pl2.lista) { sp.tint = cieplej(0xbcbcc6); sp.visible = false; }
      const csS = new P.Sprite(T.cien); csS.anchor.set(0.5); csS.position.set(bd.x, bd.y - 4); csS.width = bd.szer * 1.05; csS.height = Math.max(22, bd.szer * 0.30); csS.alpha = 0.72; cienie.addChild(csS);
      skrzynieS.push({ bd, zam: pl.lista, otw: pl2.lista, cien: csS, otwarta: false, znika: 0 });
    }                                // v227: przygaszone do nocy jak reszta mapy
    const c = cienieBud;
    if (bd.rodzaj === 'skrzynia' || /^naroznik_.*_nowy$/.test(bd.rys)) continue;   // cień skrzyni jest osobny; 4 scalone narożniki bez wielkiej ciemnej plamy cienia przy styku ze ścianami
    if (wiel) {   // v253 (Ati, zasada 3: księżyc z NW): cień rzucony w prawo-dół, podstawa przeciągnięta o część wysokości bryły
      const hb = bd.wysCienia || Math.max(...pl.paski.map(q => q.z - q.gora), 40) * (bd.mur ? 0.42 : 0.5), dx = hb * 0.62, dy = hb * 0.3;
      c.beginFill(0x000000, bd.mur ? 0.3 : (bd.rys === 'ruiny-kosciol' || bd.rys === 'ruiny-dom-2-omszaly') ? 0.56 : 0.34);
      for (const w of wiel) c.drawPolygon(otoczka([...w, ...w.map(q => ({ x: q.x + dx, y: q.y + dy }))]).flatMap(q => [q.x, q.y]));
      c.beginFill(0x000000, (bd.rys === 'ruiny-kosciol' || bd.rys === 'ruiny-dom-2-omszaly') ? 0.76 : 0.4); for (const w of wiel) c.drawPolygon(w.flatMap(q => [q.x, q.y]));   // ciemniej tuż przy fundamencie (styk z ziemią)
      c.endFill();
      // audyt_v348 (05_Cmentarz #3b): kępki mchu i ciemnej trawy na styku murów ruin kaplicy z ziemią
      if (bd.rys === 'ruiny-kosciol' || bd.rys === 'ruiny-dom-2-omszaly') {
        const gm = new P.Graphics();
        for (let i = 0; i < 10; i++) {
          const a = i / 10 * Math.PI * 2, mx = bd.x + Math.cos(a) * (bd.szer * 0.44), my = bd.y - 16 + Math.sin(a) * 32;
          gm.beginFill(0x22301a, 0.72); gm.drawEllipse(mx, my, 16 + (i % 3) * 5, 6 + (i % 2) * 3); gm.endFill();
        }
        ozdoby.addChild(gm);
      }
      continue;
    }
    // v227 (Patryk: „koń wygląda jak wklejony”): cień kontaktowy idzie wzdłuż całego dołu bryły (z pasków), a nie w kilku kółkach
    c.beginFill(0x000000, (bd.rys === 'posag-rozbity' || bd.rys === 'skrzynie') ? 0.78 : 0.5);
    for (const [sx, sy, sw] of pl.stopy) c.drawEllipse(sx, sy - 5, sw * 0.96, Math.max(10, bd.szer * 0.055));
    if (bd.rys === 'posag-rozbity' || bd.rys === 'skrzynie') {
      c.beginFill(0x000000, 0.52); c.drawEllipse(bd.x, bd.y - 6, bd.szer * 0.56, Math.max(18, bd.szer * 0.16)); c.endFill();
    }
    if (bd.lezy) { c.beginFill(0x000000, 0.55); c.drawEllipse(bd.x + bd.szer * 0.04, bd.y - bd.szer * bd.h * 0.3, bd.szer * 0.46, bd.szer * bd.h * 0.34); }   // leżący koń: cień pod całym ciałem
    if (bd.elipsa) { c.beginFill(0x000000, 0.35); c.drawEllipse(bd.elipsa.x, bd.elipsa.y + 10, bd.elipsa.rx * 1.08, bd.elipsa.ry * 1.25); }
    if (bd.rys === 'pregierz' && bd.kola) for (const [kx, ky, kr] of bd.kola.slice(0, 1)) {   // v350 (plan: szubienica lewituje): mocny cień kontaktowy, słup wrośnięty w ziemię
      const px = bd.x + (bd.lustro ? -kx : kx), py = bd.y + ky + kr * 0.55;
      c.beginFill(0x000000, 0.38); c.drawEllipse(px + kr * 0.5, py + 4, kr * 2.4, kr * 0.75); c.beginFill(0x000000, 0.68); c.drawEllipse(px, py, kr * 1.05, kr * 0.36); }
    if (bd.rys.startsWith('menhir')) {   // 7 XII (Patryk, 12:42): mocny cień kontaktowy u podstawy menhiru i leżącego głazu, kamień wrośnięty w ziemię
      const lezy = bd.rys === 'menhir-lezy', rx = bd.szer * (lezy ? 0.58 : 0.72), ry = bd.szer * (lezy ? 0.24 : 0.24);
      c.beginFill(0x000000, 0.5); c.drawEllipse(bd.x + rx * 0.22, bd.y + 2, rx, ry); c.beginFill(0x000000, 0.75); c.drawEllipse(bd.x + rx * 0.05, bd.y - 1, rx * 0.66, ry * 0.6); }
    c.endFill();
  }
  // v522 (Sal, W2.3): wtapianie fundamentów murów — wąski, twardy cień wzdłuż przedniej dolnej krawędzi podstawy i kępki trawy, mech
  // oraz drobny gruz rysowane NA tej krawędzi (przed murem w Y-sortingu), żeby mur nie wyglądał na wklejony w błoto.
  if (R && ROZDZIAL.id === 'kurhan') try {
    const wSrodku = (w, x, y) => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i++) { const a = w[i], b = w[j]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c; } return c; };
    const aoM = new P.Graphics(); cienie.addChild(aoM);
    const TR = ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'trawa_g'].filter(n => R[n]), MC = ['mech_a', 'mech_b', 'mech_c', 'mech_d', 'mech_e'].filter(n => R[n]);
    const imGruz = obrazyKurhanu['k-kamienie'], texGruz = imGruz ? P.Texture.from(imGruz) : null;
    let nr = 0; const gruzAti = [], kepkiAti = [];
    for (const bd of BUDOWLE) {
      if (!(bd.mur || bd.rys === 'brama-miasta' || /^dom-/.test(bd.rys)) || !bd.podst || /^naroznik_.*_nowy$/.test(bd.rys)) continue;   // v524: także podesty domów; bez ciemnego AO na 4 scalonych narożnikach
      const dom = /^dom-/.test(bd.rys);
      for (const w of swiatPodstawy(bd)) for (let i = 0; i < w.length; i++) {
        const a = w[i], b = w[(i + 1) % w.length], L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 20) continue;
        const kroki = Math.max(1, Math.round(L / 34)), przod = [];
        for (let k = 0; k <= kroki; k++) { const t = k / kroki, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; if (!wSrodku(w, x, y + 9) && wSrodku(w, x, y - 9)) przod.push({ x, y }); }
        if (przod.length < 2) continue;
        aoM.lineStyle(11, 0x0d0e0a, 0.44); aoM.moveTo(przod[0].x, przod[0].y + 3); for (const q of przod) aoM.lineTo(q.x, q.y + 3);
        aoM.lineStyle(20, 0x0d0e0a, 0.16); aoM.moveTo(przod[0].x, przod[0].y + 7); for (const q of przod) aoM.lineTo(q.x, q.y + 7);
        for (const q of przod) {
          if (dom && PROGI.some(p => Math.hypot(p.x - q.x, p.y - q.y) < 80)) continue;   // v524: drzwi zostają wolne
          const h = (Math.imul((q.x | 0) + 7, 73856093) ^ Math.imul((q.y | 0) + 3, 19349663)) >>> 0, r = (h % 100) / 100; nr++;
          let n = null, szer = 0, al = 1;
          if (r < 0.5 && TR.length) { if (r < 0.2) { kepkiAti.push({ x: q.x + ((h >> 3) % 13) - 6, y: q.y + 5, h }); continue; } n = TR[h % TR.length]; szer = 30 + (h >> 8) % 18; }
          else if (r < 0.75 && MC.length) { n = MC[(h >> 4) % MC.length]; szer = 38 + (h >> 9) % 16; al = 0.85; }
          else if (r < 0.95) { gruzAti.push({ x: q.x + ((h >> 3) % 13) - 6, y: q.y + 6, h }); continue; }   // v523: gruz Atiego (gruz_wtopienie_mur) dosadzany po wczytaniu
          else if (r < 0.80 && texGruz) { const sp = new P.Sprite(texGruz), k = (20 + (h >> 7) % 10) / imGruz.width; sp.anchor.set(0.5, 0.8); sp.scale.set(h & 1 ? -k : k, k); sp.position.set(q.x + ((h >> 3) % 13) - 6, q.y + 5); sp.zIndex = q.y + 6; sp.tint = 0x7a7c80; aktorzy.addChild(sp); continue; }
          if (!n) continue;
          const sp = rysunek(n, q.x + ((h >> 3) % 13) - 6, q.y + 4 + (h >> 5) % 4, szer, h & 2);
          sp.tint = 0x7c8078; sp.alpha = al; sp.zIndex = q.y + 6; aktorzy.addChild(sp);
        }
      }
    }
    aoM.lineStyle(0);
    zaladujAti(P, 'gruz').then(T => { if (T.length) for (const g of gruzAti) {
      const sp = new P.Sprite(T[g.h % T.length]), k = (58 + (g.h >> 6) % 26) / 220; sp.anchor.set(0.5, 0.72); sp.scale.set(g.h & 1 ? -k : k, k);
      sp.position.set(g.x, g.y); sp.zIndex = g.y; sp.tint = cieplej(0x8c8a86); aktorzy.addChild(sp); } });
    zaladujAti(P, 'kepki').then(T => { if (T.length) for (const g of kepkiAti) {
      const sp = new P.Sprite(T[g.h % T.length]), k = (64 + (g.h >> 7) % 24) / 200; sp.anchor.set(0.5, 0.7); sp.scale.set(g.h & 2 ? -k : k, k);
      sp.position.set(g.x, g.y); sp.zIndex = g.y; sp.tint = 0x7c8078; aktorzy.addChild(sp); } });
  } catch (e) { console.warn('[W2] fundamenty:', e); }
  // v523 (Tura 1, pkt 4: arkusze Atiego na Kurhanie): łaty błota na trakcie, płyty w alei cmentarza i na dziedzińcu Grobowca,
  // kamienie u podnóża Kopca, brzeg jeziora (trzciny, korzeń, paproć, kamień) i detale na tafli (lilie, gałąź). Wszystko płaskie albo
  // nisko w Y-sortingu, bez kolizji; rozkład z hasza pozycji, więc za każdym razem taki sam.
  if (ROZDZIAL.id === 'kurhan' && !RYS.krok1Czysty) try {   // M1: tymczasowo ukryte łaty/kółka płyt/brzegowe kępki (wrócą w Kroku 2 i 3)
    const hs = (x, y) => (Math.imul((x | 0) + 11, 73856093) ^ Math.imul((y | 0) + 5, 19349663)) >>> 0;
    const plaski = (T, i, x, y, szer, wSrc, tint, al, kont, rot = 0, flip = 1) => { const sp = new P.Sprite(T[i % T.length]), k = szer / wSrc; sp.anchor.set(0.5); sp.scale.set(flip * k, k); sp.position.set(x, y); sp.rotation = rot; sp.tint = tint; sp.alpha = al; kont.addChild(sp); return sp; };
    if (!PAS_DROGI) zaladujAti(P, 'laty').then(T => { if (!T.length) return;   // łaty błota co ok. 250 j. wzdłuż drogi, poza miastem (tam bruk) i wodą
      let acc = 120;
      for (let i = 1; i < DROGA.length; i++) { const a = DROGA[i - 1], b = DROGA[i], L = Math.hypot(b.x - a.x, b.y - a.y); acc += L;
        if (acc < 250) continue; acc = 0; const h = hs(b.x, b.y), nx = -(b.y - a.y) / (L || 1), ny = (b.x - a.x) / (L || 1), o = ((h >> 5) % 37) - 18;
        const x = b.x + nx * o, y = b.y + ny * o; if (wMiescie(x, y, 40) || wJeziorze(x, y, 60) || y > WYS - 40) continue;
        plaski(T, h, x, y, 150 + (h >> 9) % 50, 300, 0x76726a, 0.7, ozdoby, ((h >> 3) % 21 - 10) * 0.012, h & 1 ? -1 : 1); } });
    const CMZ = ZAKATKI.find(z => z.id === 'cmentarz');
    if (CMZ && CMZ.aleja) zaladujAti(P, 'plytySciezka').then(T => { if (!T.length) return;   // płyty w alei od bramy pod Grobowiec
      for (let i = 1; i < CMZ.aleja.length; i++) { const a = CMZ.aleja[i - 1], b = CMZ.aleja[i], L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(L / 118));
        for (let k = 0; k <= n; k++) { const t = k / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, h = hs(x, y);
          plaski(T, h, x + ((h >> 4) % 15) - 7, y + ((h >> 8) % 9) - 4, 132 + (h >> 11) % 22, 280, cieplej(0x7e7c78), 0.9, ozdoby, ((h >> 3) % 15 - 7) * 0.01, h & 2 ? -1 : 1); } } });
    // v524 (Sal/Ati pkt 5): wyraźne ścieżki z płyt Atiego od ulic i drogi pod drzwi domów (dojścia w mieście i ścieżki do młyna i chaty)
    { const trasy = [...TRAKTY_MIASTA.filter(t => t.dom).map(t => t.pkt), ...SCIEZKI];
      if (false && trasy.length) zaladujAti(P, 'plytySciezka').then(T => { if (!T.length) return;   // SPEC M1: wyłączone sztuczne okrągłe stemple kostki na ścieżkach/obozach
        for (const pk of trasy) { let acc = 60;
          for (let i = 1; i < pk.length; i++) { const a = pk[i - 1], b = pk[i], L = Math.hypot(b.x - a.x, b.y - a.y); acc += L; if (acc < 100) continue; acc = 0;
            const h = hs(b.x, b.y); plaski(T, h, b.x + ((h >> 4) % 9) - 4, b.y + ((h >> 8) % 7) - 3, 104 + (h >> 11) % 18, 280, cieplej(0x8a8884), 0.86, ozdoby, ((h >> 3) % 15 - 7) * 0.012, h & 2 ? -1 : 1); } } }); }
    const GROB = RYS.dziedziniec;   // [x, y, szer] w rozdzialy/kurhan.js
    if (GROB) zaladujAti(P, 'plytyGrob').then(T => { if (T.length) GROB.forEach(([x, y, szer], i) => plaski(T, i, x, y, szer, 300, cieplej(0x7c7a76), 0.95, ozdoby, 0, i & 1 ? -1 : 1)); });
    if (KOPIEC && KOPIEC.zderzenie) zaladujAti(P, 'podnoze').then(T => { if (!T.length) return;   // kamienie u podnóża Kopca, z przodu, poza wejściem
      // punkty na widocznej krawędzi podstawy kopca (rysunek kończy się ok. y 950 pośrodku i wznosi ku bokom), bez środka z wejściem
      [[-580, -70], [-440, -20], [-300, 12], [300, 12], [440, -20], [580, -70]].forEach(([dx, dy], i) => { const x = KOPIEC.x + dx, y = KOPIEC.y + dy, h = hs(x, y);
        const sp = new P.Sprite(T[i % T.length]), k = (180 + (h >> 6) % 50) / 240; sp.anchor.set(0.5, 0.62); sp.scale.set(h & 1 ? -k : k, k); sp.position.set(x, y); sp.zIndex = y - 60; sp.tint = cieplej(0x9a9894); aktorzy.addChild(sp); }); });
    const JZ0 = ZAKATKI.filter(z => z.id === 'jezioro' && !z.dalsze && !z.ujscie);
    if (JZ0.length) {
      zaladujAti(P, 'brzeg').then(T => { if (!T.length) return;   // brzeg: kępy na północnym (widocznym) brzegu głównej tafli
        for (const z of JZ0) [-0.86, -0.72, -0.58, -0.4, -0.24, -0.1].forEach((t, i) => { const a = t * Math.PI, x = z.x + z.r * 0.97 * Math.cos(a), y = z.y + z.r * 0.95 * 0.55 * Math.sin(a) - 6, h = hs(x, y);
          const j = [0, 3, 1, 0, 2, 3][i], sp = new P.Sprite(T[j]), k = (j === 0 ? 120 : 105 + (h >> 6) % 30) / 220; sp.anchor.set(0.5, 0.82); sp.scale.set(h & 1 ? -k : k, k); sp.position.set(x, y); sp.zIndex = y; sp.tint = 0x8c9086; aktorzy.addChild(sp); }); });
      zaladujAti(P, 'tafla').then(T => { if (!T.length) return;   // tafla: lilie, gałąź i kamień przy brzegu, płasko na wodzie
        for (const z of JZ0) [[-0.8, 0.74, 0], [-0.55, 0.62, 1], [-0.3, 0.72, 0], [0.15, 0.7, 3], [0.85, 0.66, 0]].forEach(([t, r, j]) => { const a = t * Math.PI, x = z.x + z.r * 0.95 * r * Math.cos(a), y = z.y + z.r * 0.95 * 0.55 * r * Math.sin(a), h = hs(x, y);
          plaski(T, j, x, y, 100 + (h >> 7) % 30, 220, 0x8a9290, 0.86, droga, 0, h & 1 ? -1 : 1); }); });
    }
  } catch (e) { console.warn('[ATI] Kurhan:', e); }
  if (!RYS.krok1Czysty) for (const d of DETALE) {                                                        // v235: detale ziemi Kurhanu (krzaki-kurhan od Atiego)
    // K3a: zero przypadkowych kłód/krzaków na deskach mostka i w czystym dziedzińcu Grobowca
    if (GROBOWIEC && (Math.hypot(d.x - GROB_CX, d.y - GROB_CY) < 420 || Math.hypot(d.x - 4240, d.y - 3585) < 220)) continue;
    const od = odmiana(d.rys, d.x, d.y), im = od ? od.im : obrazyKurhanu[d.rys]; if (!im) continue;
    const sp = new P.Sprite(P.Texture.from(im)), k = d.szer * (od ? od.k : 1) / im.width; sp.anchor.set(0.5, od ? od.dno : 0.95); if (od) obrosnij(d.x, d.y, d.szer); sp.scale.set(d.lustro ? -k : k, k); sp.position.set(d.x, d.y); sp.tint = od && od.barwa ? od.barwa : d.rys === 'k-plyta' ? 0x8c8986 : d.rys === 'k-ciernie' ? 0x827c6e : d.rys === 'k-krzak' ? 0xaaa496 : d.rys === 'k-trzciny' ? 0x7f7c68 : d.rys === 'k-trawa' ? 0x86806c : 0xb4b4be;   // v553: suche krzaki i trzciny nie świecą na biało
      // 7 XII (Patryk): leżący płaski głaz ciemniejszy, z cieniem przy krawędzi
    if (d.rys === 'k-plyta') { cienieBud.beginFill(0x000000, 0.5); cienieBud.drawEllipse(d.x + d.szer * 0.06, d.y - d.szer * 0.12, d.szer * 0.56, d.szer * 0.24); cienieBud.endFill(); }
    if (d.stoi) { sp.zIndex = d.y; aktorzy.addChild(sp); cienieBud.beginFill(0x000000, 0.42); cienieBud.drawEllipse(d.x, d.y - 3, d.szer * 0.38, Math.max(6, d.szer * 0.07)); cienieBud.endFill(); } else ozdoby.addChild(sp);   // głębia 2.5D: stojące detale mają cień kontaktowy
  }
  for (const [rys, x, y, sk, lu] of (ROZDZIAL.mapa && ROZDZIAL.mapa.stopy) || []) {   // v841 (Sal: „bardziej to wtopić w otoczenie”): trawa, krzaki i kamienie na styku skarpy z ziemią
    const im = obrazyKurhanu[rys]; if (!im) continue; const sp = new P.Sprite(P.Texture.from(im)); sp.anchor.set(0.5, 0.93); sp.scale.set(lu ? -sk : sk, sk); sp.position.set(x, y); sp.zIndex = y; sp.tint = /^k-trawa/.test(rys) ? 0x7d8670 : rys === 'k-krzak' ? 0xaaa496 : 0x9a9c9c; aktorzy.addChild(sp);
    cienieBud.beginFill(0x000000, 0.34); cienieBud.drawEllipse(x, y - 2, im.width * sk * 0.42, Math.max(5, im.width * sk * 0.09)); cienieBud.endFill(); }
  try { cienieBud.filters = [new P.BlurFilter(10, 3)]; } catch (e) { /* bez rozmycia */ } ozdoby.addChild(cienieRzut, cienieBud, podlogaC);
  // v850 (Sal, zrzuty): schodki i progi domów leżą nad cieniem gruntu z v846, bo ich dolna część ciemniała poszarpanym pasem, a górna nie
  if (KLIMAT?.teren) swiat.addChildAt(podlogaC, swiat.getChildIndex(slady));
  let kamienSw = runaWz;
  if (KAMIEN_RYT && obrazyKurhanu.kamien) {
    const sp = new P.Sprite(P.Texture.from(obrazyKurhanu.kamien)); sp.anchor.set(0.5, 0.5);
    sp.scale.set(KAMIEN_RYT.szer / 668); sp.position.set(KAMIEN_RYT.x, KAMIEN_RYT.y - 50); ozdoby.addChild(sp);
    if (obrazyKurhanu.kamienSwieci) {                                  // v327 (Ati): kopiec budzi się z nocy na noc: runy na kamieniu tlą się coraz mocniej
      kamienSw = new P.Sprite(P.Texture.from(obrazyKurhanu.kamienSwieci)); kamienSw.anchor.set(0.5, 0.5); kamienSw.scale.set(KAMIEN_RYT.szer / 668);
      kamienSw.position.set(KAMIEN_RYT.x, KAMIEN_RYT.y - 50); kamienSw.alpha = 0; ozdoby.addChild(kamienSw);
    }
  }
  // v222: zakątki Kurhanu (swiat.js ZAKATKI), rysowane kodem do czasu grafik Ati: nagrobki, gruz wieży, wejście do kopalni, dno jeziora, sznur
  // v264b (Patryk 22:42: „strumyk prowadzi do wyschniętego jeziora, nielogiczne”, „o właśnie staw”): staw z wodą, do którego wpada strumyk.
  // Błotny brzeg (dno-jeziora Atiego) w poszarpanym owalu, w nim woda (woda-bagno w chłodnym odcieniu) z ciemnym brzegiem i zmarszczkami.
  // v317 + audyt_v348 (03_Jezioro #1–3): organiczna linia brzegu bez ostrych szpiców (smooth-union), szeroki mokry pas przejściowy,
  // głębia płytka→czarno-granatowa toń, chłodna poświata nieba, 3 nowe rekwizyty (pomost, głazy, trzciny), odbicia, deszcz i niska mgła wodna
  const trzcinyJeziora = [];
  // v863: trawa od strony lądu przy głazach na brzegu (potok, strumień, jezioro); lad(x, y) > 0 to sucha ziemia
  const trawaBrzegu = (x, y, szer, lad) => { if (!KEPY || szer < 30) return; const l = zMiejsca(x, y), r = szer * 0.5; let naj = null;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, dx = Math.cos(a), dy = Math.sin(a), v = lad(x + dx * (r + 26), y + dy * (r + 26) * 0.62); if (!naj || v > naj.v) naj = { v, dx, dy }; }
    if (!naj || naj.v < 4) return; const n = szer > 70 ? 5 : szer > 45 ? 4 : 2;
    for (let i = 0; i < n; i++) { const b = (n > 1 ? i / (n - 1) - 0.5 : 0) * 1.9 + (l() - 0.5) * 0.3, c = Math.cos(b), q = Math.sin(b), dx = naj.dx * c - naj.dy * q, dy = naj.dx * q + naj.dy * c, d = r * (0.85 + l() * 0.4), X = x + dx * d, Y = y - r * 0.18 + dy * d * 0.55 + 3; if (lad(X, Y) > -6) kepa(X, Y, 40 + l() * 26 + szer * 0.16, l, dy > 0.1 ? Math.max(Y, y + 1) : Math.min(Y, y - 1)); } };
  if (mokradlo && grunt) {   // v584: szuwary i kamyki w wodzie przy brzegach, kołki z żerdziami po bokach grobli (mokradlo.js); trzciny i głazy z wzorców Sala
    const CW = CHATA_WIEDZMY, st = CW.strefa, odc = (x, y, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a.x - dx * t, y - a.y - dy * t); };
    const B = posadzBrzeg({ pole: brzegB.pole, W: SZER, H: WYS, droga: DROGA, omin: (x, y) => KLADKI.some(k => odc(x, y, k.a, k.b) < k.szer + 26) || (x > st.x0 - 30 && x < st.x1 + 20 && y > st.y0 - 40 && y < st.y1 + 170) || DROGA.some(q => Math.hypot(q.x - x, q.y - y) < 76) || MIEJSCA.some(m => Math.hypot(m.x - x, m.y - y) < 80) });
    const at = ['wz-jezioro-glazy', 'wz-mostek-glazy'].map(n => obrazyKurhanu[n]).map((im, i) => im && { bt: P.BaseTexture.from(im), L: RYS.mokradlo.szuwary[i] }).filter(Boolean), wyb = kam => at.flatMap(a => a.L.filter(q => !!q[5] === kam).map(q => ({ t: new P.Texture(a.bt, new P.Rectangle(q[0], q[1], q[2], q[3])), dno: q[4] }))), TZ = wyb(false), KZ = wyb(true);
    for (const s of B.szuwary) { const L = s.kam ? KZ : TZ; if (!L.length) break; const q = L[(s.nr * L.length) | 0], sp = new P.Sprite(q.t); sp.anchor.set(0.5, q.dno); sp.scale.set(s.sk * s.odb * 0.8, s.sk * 0.8); sp.position.set(s.x, s.y); sp.zIndex = s.y; sp.tint = s.kam ? 0x7c8678 : 0x8c9480; aktorzy.addChild(sp); if (!s.kam) trzcinyJeziora.push({ sp, faza: s.x * 0.03 + s.y * 0.02 }); }
    const kl = obrazyKurhanu.kolki; if (kl) { const bt = P.BaseTexture.from(kl); bt.mipmap = P.MIPMAP_MODES.ON; const TK = [0, 1, 2, 3, 4, 5].map(i => new P.Texture(bt, new P.Rectangle(48 * i, 0, 48, 96))), TB = [0, 1, 2].map(i => new P.Texture(bt, new P.Rectangle(0, 97 + 20 * i, 288, 18)));
      for (const b of B.zerdzie) { const s = new P.Sprite(TB[b.i]), c = Math.round(150 * b.c); s.anchor.set(0.5); s.width = b.dl; s.height = 9; s.rotation = b.kat; s.position.set(b.x, b.y); s.tint = (c << 16) | (c << 8) | Math.round(c * 0.94); ozdoby.addChild(s); }
      for (const k of B.kolki) { const s = new P.Sprite(TK[k.i]); s.anchor.set(0.5, 88 / 96); s.scale.set(k.sk * k.odb, k.sk); s.position.set(k.x, k.y); s.zIndex = k.y; s.tint = 0x9a9c90; aktorzy.addChild(s); } }
    mokradlo.odbicia = zrobOdbicia(P, odbiciaB, DRZEWA.map((d, i) => ({ z: drzewa[i], x: d.x, y: d.y, d })).filter(q => q.z && !q.d.niski && [20, 50, 90, 130].some(m => m < q.d.h && brzegB.pole.od(q.x, q.y + m) > 4)));
  }
  const trzcinyAti = (x, y, szer, odb, nr) => { const im = obrazyKurhanu[nr % 4 ? 'trzciny-a' : 'trzciny-b']; if (!im) return false;   // v889: co druga kępa nad jeziorem i potokiem to trzciny od Atiego
    const k = Math.min(104, Math.max(46, szer * 1.05)) / im.width, s = new P.Sprite(P.Texture.from(im)), c = new P.Sprite(T.cien); s.anchor.set(0.5, 0.95); s.scale.set(k * odb, k); s.position.set(x, y); s.zIndex = y; s.tint = 0x8e8f78; aktorzy.addChild(s); trzcinyJeziora.push({ sp: s, faza: x * 0.03 + y * 0.02 });
    c.anchor.set(0.5); c.width = im.width * k * 0.9; c.height = c.width * 0.3; c.alpha = 0.5; c.position.set(x, y - 2); c.zIndex = y - 40; aktorzy.addChild(c); return true; };
  // v564 (B3): jezioro 1:1 z wzorca Sala b3_jezioro.jpeg rysuje woda.js (zrobTafle); tu zostają kręgi deszczu, mgła nad wodą oraz głazy i trzciny na brzegu poza wzorcem
  const jezioroDeszcz = TAFLA ? new P.Graphics() : null, jezioroDeszczKregi = [], jezioroMgla = [], JEZ_SR = TAFLA ? { x: (Math.min(...TAFLA.brzeg.map(q => q.x)) + Math.max(...TAFLA.brzeg.map(q => q.x))) / 2, y: 7650 } : null;
  if (TAFLA) { droga.addChild(jezioroDeszcz);
    for (const [i, [mx, my]] of [[4300, 7730], [4760, 7820], [5200, 7730], [3720, 7400], [4540, 8040], [5120, 8020], [4200, 7000]].entries()) { const s = new P.Sprite(T.mgla[i % 3]); s.anchor.set(0.5); s.tint = 0xa8bac8; s.alpha = 0; s.width = 560 + (i % 2) * 140; s.height = 200 + (i % 3) * 40; nad.addChild(s); jezioroMgla.push({ sp: s, x0: mx, y0: my, v: 10 + i * 2.5, faza: i * 1.4 }); }
    const w = WZORCE.find(q => q.tafla), im = obrazyKurhanu['wz-' + w.id + '-glazy']; if (im) { const bt = P.BaseTexture.from(im);
      let nrT = 0; for (const [n, x, y, sk, odb] of BRZEG_JEZIORA) { const [ax, ay, aw, ah, dno, glaz] = w.glazy[n]; if (!glaz && nrT++ % 2 && trzcinyAti(x, y, aw * w.kx * sk, odb, nrT)) continue; const s = new P.Sprite(new P.Texture(bt, new P.Rectangle(ax, ay, aw, ah))); s.anchor.set(0.5, dno); s.scale.set(w.kx * sk * odb, w.ky * sk); s.position.set(x, y); s.zIndex = y; s.tint = w.tint; aktorzy.addChild(s); if (!glaz) trzcinyJeziora.push({ sp: s, faza: x * 0.03 + y * 0.02 });
        if (glaz) trawaBrzegu(x, y, aw * w.kx * sk, (a, b) => -odJeziora(a, b));
        const c = new P.Sprite(T.cien); c.anchor.set(0.5); c.width = aw * w.kx * sk * (glaz ? 1.25 : 0.9); c.height = c.width * 0.3; c.alpha = 0.5; c.position.set(x, y - 2); c.zIndex = y - 40; aktorzy.addChild(c); } } }
  if (runaWz) runaWz.doda('runak', aktorzy, runaWz.z);   // v562: światło na samym kamieniu nad jego zasłoną
  if (runaWz) runaWz.opary = [[-40, 20, 300, 90, 0.34, 26], [210, -230, 620, 200, 0.3, 60], [60, -120, 460, 150, 0.28, 50], [400, -140, 520, 170, 0.26, 60], [230, -420, 560, 190, 0.24, 70]].map(([dx, dy, sz, wy, a, zak], i) => {   // v562: fioletowe opary spod płyty i nad kopcem
    const sp = new P.Sprite(T.mgla[i % 3]); sp.anchor.set(0.5); sp.width = sz; sp.height = wy; sp.tint = 0x8a55e0; sp.blendMode = P.BLEND_MODES.ADD; sp.alpha = 0; aktorzy.addChild(sp); const x = WEJSCIE_KOPCA.x + dx, y = WEJSCIE_KOPCA.y + dy; sp.zIndex = y + (i ? 0 : -30); return { sp, x, y, a, zak, f: i * 1.9 }; });
  if (zywaWoda && zywaWoda.bryzga) { zywaWoda.bryzga.zIndex = Math.max(...WZORCE.filter(w => w.splyw).map(w => w.splyw[1])) + 6; aktorzy.addChild(zywaWoda.bryzga); }
  for (const n of nurtyWz) for (const b of n.bryzgi) aktorzy.addChild(b.C);
  for (const w of WZORCE) if (w.kolo && obrazyKurhanu['wz-' + w.id + '-kolo']) try { const k = zrobKolo(P, obrazyKurhanu['wz-' + w.id + '-kolo'], w, karta); kolaWz.push(k); aktorzy.addChild(k.C); } catch (e) { console.warn('[KOŁO]', e); }   // v565 (B4): koło wodne, które się kręci
  { const w = WZORCE.find(q => q.poklad && q.glazy), im = w && obrazyKurhanu['wz-' + w.id + '-glazy']; if (im) { const bt = P.BaseTexture.from(im);   // v563: głazy i trzciny z wzorca B2 na brzegach strumienia
    let nrT = 0; for (const [n, x, y, sk, odb] of BRZEG_STRUMYKA) { const [ax, ay, aw, ah, dno, glaz] = w.glazy[n]; if (!glaz && nrT++ % 2 && trzcinyAti(x, y, aw * w.kx * sk, odb, nrT)) continue; const s = new P.Sprite(new P.Texture(bt, new P.Rectangle(ax, ay, aw, ah))); s.anchor.set(0.5, dno); s.scale.set(w.kx * sk * odb, w.ky * sk); s.position.set(x, y); s.zIndex = y; s.tint = w.tint; aktorzy.addChild(s);
      if (glaz) { trawaBrzegu(x, y, aw * w.kx * sk, (a, b) => odStrumyka(a, b) - 48); const c = new P.Sprite(T.cien); c.anchor.set(0.5); c.width = aw * w.kx * sk * 1.25; c.height = c.width * 0.34; c.alpha = 0.5; c.position.set(x + 3, y - 2); c.zIndex = y - 40; aktorzy.addChild(c); } } } }
  const bujaneWz = []; for (const q of zarWz) if (q.z != null) aktorzy.addChild(q.s);
  // v660 (Sal, Polana: „ta kłoda obcina zarys bohatera, jak odpowiednio staniesz”): ukośna rzecz z wzorca (kłoda, płot) to kilka pasków, każdy z własną głębią. Bohater przy niej
  // sortował się z każdym osobno i jeden bok miał przed paskiem, drugi za. Teraz paski obok bohatera pytają razem: czy stoi przed linią tej rzeczy, czy za nią.
  const skosneWz = [], dodajSkos = (w, s, x, z, sz) => { let g = skosneWz[skosneWz.length - 1]; if (!g || g.w !== w || Math.abs(g.x1 - x) > 1.7 || Math.abs(g.p[g.p.length - 1].z - z) > 40) skosneWz.push(g = { w, p: [], x0: x, x1: x, z0: z, z1: z, ruszone: false }); g.p.push({ s, z, x: x + sz / 2 }); g.x1 = x + sz; g.z0 = Math.min(g.z0, z); g.z1 = Math.max(g.z1, z); };
  const ulozSkosne = b => { for (const g of skosneWz) {
    if (g.p.length < 2 || b.x < g.x0 - 45 || b.x > g.x1 + 45 || b.y < g.z0 - 60 || b.y > g.z1 + 60 || b.siedzi || b.lawka || b.wChacie) { if (g.ruszone) { for (const q of g.p) q.s.zIndex = q.z; g.ruszone = false; } continue; }
    let i = 0; while (i < g.p.length - 2 && g.p[i + 1].x < b.x) i++; const A = g.p[i], B = g.p[i + 1], q0 = Math.max(0, Math.min(1, (b.x - A.x) / (B.x - A.x || 1))), przed = b.y >= A.z + (B.z - A.z) * q0;
    for (const q of g.p) q.s.zIndex = Math.abs(q.x - b.x) > 60 ? q.z : przed ? Math.min(q.z, b.y - 0.2) : Math.max(q.z, b.y + 0.2); g.ruszone = true; } };
  // v679: zwalona kłoda w lesie leży skosem, a miała jedną głębię z niższego końca i ucinała bohatera, który stał przed jej wyższym końcem
  const ulozKlody = b => { for (const g of klodyLasu) { const l = Math.min(g.x0, g.x1), p = Math.max(g.x0, g.x1);
    if (b.x < l - 40 || b.x > p + 40 || Math.abs(b.y - g.z) > 220) { if (g.sp.zIndex !== g.z) g.sp.zIndex = g.z; continue; }
    const q = Math.max(0, Math.min(1, (b.x - g.x0) / (g.x1 - g.x0 || 1))), przed = b.y >= g.y0 + (g.y1 - g.y0) * q; g.sp.zIndex = przed ? Math.min(g.z, b.y - 0.2) : Math.max(g.z, b.y + 0.2); } };
  if (ROZDZIAL.id === 'kurhan') PRZESWIT.min = 0.42;   // v841: jak chata na Polanie
  const przeswit = zrobPrzeswit();   // v654
  // v785, v842: kościół i karczma w środku: tło z głębią tylnej ściany (zasłania to, co stoi za domem), ławki, stoły i niska ściana z przodu w paskach z własną głębią, światło świec. S.a: 0 dom z zewnątrz, 1 środek
  const saleWn = WNETRZA.map(w => {
    const im = obrazyKurhanu['wn-' + w.id], za = obrazyKurhanu['wn-' + w.id + '-zaslony'], S = { w, lista: [], swiatla: [], a: 0 }; if (!im || !za) return S;
    const daj = (s, a = 1) => { s.a0 = a; s.visible = false; S.lista.push(s); return s; }, ton = 0xe4dac8;
    const t = daj(new P.Sprite(P.Texture.from(im))), bt = P.BaseTexture.from(za); t.scale.set(w.k); t.position.set(w.x, w.y); t.zIndex = w.tyl - 2; t.tint = ton; aktorzy.addChild(t);
    for (const [ax, ay, aw, ah, x, y, z, przed] of w.paski) { const s = daj(new P.Sprite(new P.Texture(bt, new P.Rectangle(ax, ay, aw, ah)))); s.scale.set(w.k); s.position.set(w.x + x * w.k, w.y + y * w.k); s.zIndex = w.y + z * w.k; if (przed) s.przed = s.zIndex; s.tint = ton; aktorzy.addChild(s); }
    for (const q of w.swiatla) { const s = daj(new P.Sprite(T.cieplo), 0.3); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0xff9a48; s.width = s.height = q.r * 1.7; s.position.set(q.x, q.y); nad.addChild(s); }   // ciepła poświata świec
    return S;
  });
  const wnetrzaWz = [];   // v555 (Sal: „front i dach nad graczem, po wejściu lekko przezroczyste”): wnętrza wzorców (kaplica, chata grabarza)
  for (const w of WZORCE) { const za = obrazyKurhanu['wz-' + w.id + '-zaslony']; if (!za) continue; const bt = P.BaseTexture.from(za); zaslonyB.push(bt);   // v552: zasłony wzorców (płot, nagrobki, bryły)
    const drz = (ROZDZIAL.mapa.drzewaWzorcow || {})[w.id] || [];   // v689: namalowane drzewo i nagrobek bledną w całości, jak zwykłe drzewa
    const wn = [...(w.wnetrza || []), ...drz].map((q, nr) => ({ id: w.id, nr, ognie: [], w: q.w.map(([x, y]) => ({ x, y })), alfa: q.alfa, a: 1, lista: [], odwr: [], x: q.w[0][0], y: q.w[0][1] })); wnetrzaWz.push(...wn); if (w.id === 'chata') wn.slice(0, (w.wnetrza || []).length).forEach(q => { q.dom = true; });
    for (const [ax, ay, aw, ah, ox, oy, x, y, z, kat, okres] of w.bujane || []) { const s = new P.Sprite(new P.Texture(bt, new P.Rectangle(ax, ay, aw, ah))); s.anchor.set(ox, oy); s.scale.set(w.kx, w.ky); s.position.set(x, y); s.zIndex = z; s.tint = w.tint || 0xffffff; aktorzy.addChild(s); bujaneWz.push({ s, kat, okres }); }
    for (const [ax, ay, aw, ah, x, y, z, nr0, odwr] of w.paski) { const nD = drz.findIndex(q => q.z.includes(z) && x > q.x[0] && x < q.x[1]), nr = nD < 0 ? nr0 : (w.wnetrza || []).length + nD, s = new P.Sprite(new P.Texture(bt, new P.Rectangle(ax, ay, aw, ah))); s.scale.set(w.kx, w.ky); s.position.set(x, y); s.zIndex = z; s.tint = w.tint || 0xffffff; if (jasneWz[w.id]) dzienWz.push({ s, b: s.tint, j: jasneWz[w.id] }); aktorzy.addChild(s); if (nr != null) { s.pelny = s.texture; s.waski = aw > 2 ? new P.Texture(bt, new P.Rectangle(ax, ay, aw - 1, ah)) : s.texture; if (odwr) { s.visible = false; wn[nr].odwr.push(s); } else { wn[nr].lista.push(s); if (w.przeswit && ah * w.ky > 60) { s.wn = wn[nr]; przeswit.dodaj(s, za, ax, ay, aw, ah, z, s.waski); } } } else { if (w.wiata && z >= 1230 && z <= 1281 && x > 980 && x < 1156) s.przMin = PRZESWIT.wiata; if (w.id === 'mlyn' && x > 3240 && x < 3525 && z > 6880 && z < 6945) s.przProg = 0.25; dodajSkos(w, s, x, z, aw * w.kx); if (ah * w.ky > 60) przeswit.dodaj(s, za, ax, ay, aw, ah, z, aw > 2 ? new P.Texture(bt, new P.Rectangle(ax, ay, aw - 1, ah)) : s.texture); } } }   // v567: pasek zachodzi 1 px na następny (bez kresek na dachu); gdy ściana blednie, zakładki nie ma, bo byłaby ciemniejsza
  for (const q of (ROZDZIAL.mapa && ROZDZIAL.mapa.darn) || []) { const im = obrazyKurhanu[q.rys]; if (!im) continue; const s = new P.Sprite(P.Texture.from(im)); if (q.sk < 0.4) { const bt = s.texture.baseTexture; if (bt.mipmap !== P.MIPMAP_MODES.ON) { bt.mipmap = P.MIPMAP_MODES.ON; bt.update(); } }   /* v702: mocno zmniejszone kępy bez ziarna */
    s.position.set(q.x, q.y); s.scale.set(q.sk); s.zIndex = q.z; s.tint = q.tint; aktorzy.addChild(s); }   // v693: kępy na skraju malunku
  // v587 (Sal: chata 1:1 z wzorca, po wejściu bez dachu): wnętrze izby pod postaciami i skrzydło drzwi. Zamknięte skrzydło obraca się na prawym zawiasie, otwarte na lewym (jak na wzorcach).
  const kawalkiChaty = (C) => { const w = C && C.wz, O = w && w.osobne; if (!O) return null; const sp = (n, z, zawias) => { const im = obrazyKurhanu['wz-' + w.id + '-' + n], q = O[n]; if (!im || !q) return null; const s = new P.Sprite(P.Texture.from(im)), a = zawias == null ? 0 : (zawias - q[0]) / q[2]; s.anchor.set(a, 0); s.position.set(q[0] + q[2] * a, q[1]); s.sx = q[2] / im.width; s.scale.set(s.sx, q[3] / im.height); s.zIndex = z; s.tint = w.tint || 0xffffff; s.visible = false; aktorzy.addChild(s); return s; };
    const [a, b] = C.drzwiLinia, zd = Math.max(a.y, b.y) + 0.6, zi = (C.gora ?? C.izba.y0) - 6; return { izba: sp('izba', zi), zamk: sp('zamk', zd, b.x + 1.2), otw: sp('otw', C.gora != null ? zi + 0.5 : zd, b.x + 1.2), wn: wnetrzaWz.find(q => q.id === w.id) }; };
  // v891 (Sal: „tylko to otwieranie drzwi”): obraz „otw” chaty wiedźmy to klatki jednego skrzydła, które obraca się na zawiasie (drzwi-klatki.py); pierwsza zamknięta, ostatnia otwarta
  const klatkiDrzwi = (K, C) => { const q = K && K.otw && C.wz.klatkiDrzwi; if (!q) return K; const [ile, kol, pad] = q, bt = K.otw.texture.baseTexture, sw = bt.width / kol, sh = bt.height / Math.ceil(ile / kol), O = C.wz.osobne.otw;
    K.klatki = Array.from({ length: ile }, (_, i) => new P.Texture(bt, new P.Rectangle(i % kol * sw + pad, Math.floor(i / kol) * sh + pad, sw - 2 * pad, sh - 2 * pad))); K.otw.texture = K.klatki[0]; K.otw.anchor.set(0, 0); K.otw.position.set(O[0], O[1]); K.otw.scale.set(O[2] / (sw - 2 * pad), O[3] / (sh - 2 * pad)); K.zOtw = K.otw.zIndex; if (K.zamk) K.zamk.visible = false; return K; };
  const chataWz = klatkiDrzwi(kawalkiChaty(CHATA), CHATA), chataWiedzmyWz = klatkiDrzwi(kawalkiChaty(CHATA_WIEDZMY), CHATA_WIEDZMY), RYS_PRZOD_IZBY = 0.14;   // v592: ściana od drzwi w chacie wiedźmy jest wysoka, więc od środka zostaje z niej tylko lekki zarys (niski próg i podłoga są w obrazie izby)
  for (const z of ZAKATKI) {
    if (z.wzorzec) continue;   // v552: rysuje go WZORCE
    if (z.id === 'kopalnia' && !obrazyKurhanu.kopalnia) {   // v235: z grafiką kopalnia stoi w BUDOWLE
      const g = new P.Graphics(); g.position.set(z.x, z.y); g.zIndex = z.y - 2;
      g.beginFill(0x000000, 0.35); g.drawEllipse(0, 4, 120, 26); g.endFill();
      g.beginFill(0x050403); g.drawRoundedRect(-55, -100, 110, 100, 10); g.endFill();
      g.lineStyle(3, 0x0a0806); g.beginFill(0x33261a); g.drawRect(-98, -122, 196, 24); g.endFill();       // nadproże
      g.lineStyle(5, 0x2a1e14); g.moveTo(-45, -96); g.lineTo(40, -8); g.moveTo(42, -96); g.lineTo(-40, -6);   // deski na krzyż
      aktorzy.addChild(g);
    }
    if (z.id === 'cmentarz' && VT['grob-mogila-1']) {
      // audyt_v348 (05_Cmentarz #1–2): wymieszane groby (stare + rozkopane mogiły + kamienne nagrobki ze świecami), uporządkowane ciemne ogrodzenie, brama cmentarna i ciemna błotnista alejka do kaplicy
      // 1. Szerokie, wydeptane błotniste alejki: główna od bramy (4545, 3965) pod schody kaplicy + boczne odnogi na północną kwaterę i SE ruinę
      const alG = new P.Graphics();
      // Główna szeroka aleja
      const AL = z.aleja || [{ x: 4470, y: 3955 }, { x: 5265, y: 3895 }];   // v523: prosta aleja z rozdziału (od bramy NW na SE), pod płytami ciemne, błotniste obrzeże
      alG.lineStyle(250, 0x100e0a, 0.34); alG.moveTo(AL[0].x, AL[0].y); alG.lineTo(AL[1].x, AL[1].y);
      alG.lineStyle(200, 0x16140f, 0.5); alG.moveTo(AL[0].x, AL[0].y); alG.lineTo(AL[1].x, AL[1].y);
      // v522 (Sal, W2.4): bez bocznych odnóg — jedna czytelna, ciemniejsza alejka od bramy pod ruiny kaplicy, z miękkim zanikiem brzegów
      alG.lineStyle(0);
      try { alG.filters = [new P.BlurFilter(16, 3)]; } catch (e) { /* bez rozmycia */ }   // v522: miękki zanik krawędzi
      droga.addChild(alG);

      // 2. Stare mogiły (tylko te z k.typ === 'stara' — pozostałe dostają nowe grafiki mogila_rozkopana.png i nagrobek_kamienny.png)
      z.kamienie.forEach((k, i) => {
        if (k.typ && k.typ !== 'stara') return;
        const T = VT[(i + (k.krzyz ? 1 : 0)) % 2 ? 'grob-mogila-2' : 'grob-mogila-1'][0];
        const sk = (92 * (k.sk || 1)) / T.width, sp = new P.Sprite(T);
        sp.anchor.set(0.5, 0.85); sp.scale.set((k.fl || 1) * sk, sk); sp.position.set(z.x + k.dx, z.y + k.dy); sp.zIndex = z.y + k.dy; sp.tint = cieplej(0xa8a6a0); sp.rotation = k.rot || 0;   // v522: lekko zapadnięte
        aktorzy.addChild(sp);
        cienieBud.beginFill(0x000000, 0.68); cienieBud.drawEllipse(z.x + k.dx, z.y + k.dy - 1, 44 * (k.sk || 1), 13 * (k.sk || 1)); cienieBud.endFill();
      });

      // 3. Rozszerzone, przyciemnione ogrodzenie spięte w rozległą ramę wokół bramy i 3 kwater (od północy, zachodu i południa)
      const TO = VT['grob-ogrodzenie'] && VT['grob-ogrodzenie'][0];
      if (TO) for (const [dx, dy, lu] of z.plot || []) {   // v517: lista przęseł w rozdzialy/kurhan.js (cmentarz.plot), stąd też zderzenia
        const sk = 118 / TO.width, sp = new P.Sprite(TO);
        sp.anchor.set(0.5, 0.85); sp.scale.set(sk * lu, sk); sp.position.set(z.x + dx, z.y + dy); sp.zIndex = z.y + dy; sp.tint = cieplej(0x7c7e80);
        aktorzy.addChild(sp);
        cienieBud.beginFill(0x000000, 0.62); cienieBud.drawEllipse(z.x + dx, z.y + dy - 1, 58, 11); cienieBud.endFill();
      }
      // 4. K2b (Ati, 20 XII): ciemna zieleń i mech między grobami oraz przy przęsłach płotu (zamiast gołej szarej ziemi)
      const kepCm = R ? ['trawa_a', 'trawa_b', 'trawa_c', 'trawa_d', 'trawa_e', 'trawa_f', 'mech_a', 'mech_b', 'mech_c', 'mech_d'].filter(n => R[n]) : [];
      if (kepCm.length) {
        let qc = 7711; const lc = () => { qc = (qc * 16807) % 2147483647; return qc / 2147483647; };
        const posadzKepe = (kx, ky, sk, alfa, tint) => {
          const r = R[kepCm[Math.floor(lc() * kepCm.length)]];
          const sp = new P.Sprite(r.t); sp.anchor.set(r.ax, r.ay);
          sp.scale.set((lc() < 0.5 ? -1 : 1) * sk, sk); sp.alpha = alfa; sp.tint = cieplej(tint);
          sp.position.set(kx, ky); ozdoby.addChild(sp);
        };
        for (const k of z.kamienie) {
          for (let j = 0; j < 2; j++) {
            const ox = (lc() - 0.5) * 62, oy = 4 + lc() * 18;
            posadzKepe(z.x + k.dx + ox, z.y + k.dy + oy, 0.52 + lc() * 0.34, 0.68 + lc() * 0.22, 0x6c7c66);
          }
        }
        for (const [dx, dy] of z.plot || []) {
          posadzKepe(z.x + dx + (lc() - 0.5) * 44, z.y + dy + 6 + lc() * 14, 0.58 + lc() * 0.32, 0.64 + lc() * 0.2, 0x5c6c58);
        }
      }
      continue;
    }
    if (z.id === 'cmentarz' && obrazyKurhanu['nagrobek-1']) {                // v235: nagrobki z grafiki (8 rodzajów), zamiast rysowanych kodem
      z.kamienie.forEach((k, i) => { const im = obrazyKurhanu['nagrobek-' + (1 + (i * 5 + (k.krzyz ? 3 : 0)) % 8)]; if (!im) return;
        const sp = new P.Sprite(P.Texture.from(im)), sk = (k.h * 1.15 + 40) / im.height; sp.anchor.set(0.5, 0.97); sp.scale.set(i % 3 ? sk : -sk, sk);
        sp.position.set(z.x + k.dx, z.y + k.dy); sp.zIndex = z.y + k.dy; sp.tint = cieplej(0xbcbcc6); aktorzy.addChild(sp);
        cienieBud.beginFill(0x000000, 0.45); cienieBud.drawEllipse(z.x + k.dx, z.y + k.dy - 3, im.width * sk * 0.45, 8); cienieBud.endFill(); });
      continue;
    }
    for (const k of z.kamienie) {
      const g = new P.Graphics(), x = z.x + k.dx, y = z.y + k.dy; g.position.set(x, y); g.zIndex = y;
      g.beginFill(0x000000, 0.35); g.drawEllipse(0, 2, k.w * 0.7, k.w * 0.22); g.endFill();
      if (k.mur && z.id === 'kopalnia') { g.lineStyle(3, 0x0a0806); g.beginFill(0x3a2a1e); g.drawRect(-k.w / 2 + 14, -k.h, k.w - 28, k.h); g.endFill(); }
      else if (k.mur) {
        g.lineStyle(2.5, 0x0a0806); g.beginFill(0x3e3b35);
        const n = 4, pts = [-k.w / 2, 0, k.w / 2, 0];
        for (let i = n; i >= 0; i--) pts.push(-k.w / 2 + k.w * i / n, -k.h * (0.75 + ((i * 37 + k.h) % 10) / 40));
        g.drawPolygon(pts); g.endFill();
        g.lineStyle(1.5, 0x1e1c18, 0.8); for (let yy = -14; yy > -k.h * 0.7; yy -= 16) { g.moveTo(-k.w / 2 + 3, yy); g.lineTo(k.w / 2 - 3, yy); }
      } else if (k.krzyz) {
        g.rotation = k.krzywy * 0.6; g.lineStyle(2.5, 0x0a0806); g.beginFill(0x45423b);
        g.drawRect(-5, -k.h - 10, 10, k.h + 10); g.drawRect(-k.w * 0.45, -k.h + 6, k.w * 0.9, 9); g.endFill();
      } else {
        g.rotation = k.krzywy * 0.4; g.lineStyle(2.5, 0x0a0806); g.beginFill(0x45423b);
        g.moveTo(-k.w / 2, 0); g.lineTo(-k.w / 2, -k.h + k.w / 2); g.arc(0, -k.h + k.w / 2, k.w / 2, Math.PI, 0); g.lineTo(k.w / 2, 0); g.closePath(); g.endFill();
        g.lineStyle(1.5, 0x1e1c18, 0.9); g.moveTo(-k.w * 0.25, -k.h * 0.55); g.lineTo(k.w * 0.25, -k.h * 0.55); g.moveTo(-k.w * 0.2, -k.h * 0.42); g.lineTo(k.w * 0.15, -k.h * 0.42);
      }
      aktorzy.addChild(g);
    }
  }
  for (const r of RZECZY) if (r.sznur) {                                         // wisielcze drzewo: przecięty sznur na gałęzi
    const g = new P.Graphics(); g.zIndex = r.y + 0.01; g.lineStyle(4, 0x6a5236);
    g.moveTo(r.x + 70, r.y - 134); g.quadraticCurveTo(r.x + 73, r.y - 104, r.x + 68, r.y - 76); g.moveTo(r.x + 62, r.y - 79); g.lineTo(r.x + 75, r.y - 72);
    aktorzy.addChild(g);
  }
  // Pochodnie na palach na bagnie (27 XI): zapalona to pełny rysunek pochodni z płomieniem; zgaszona to sam osmalony kosz (rysunek ucięty nad koszem).
  const latarnieS = R && R.pochodnia ? LATARNIE.map(l => {
    // v887 (Sal: „w powietrzu stoi ścienna pochodnia”): zamiast kinkietu żerdź z pochodnią wbita w ziemię (ten sam rysunek co pochodnia rzucana, wyższa)
    const tex = P.Texture.from(new URL('../grafika/pochodnia-ziemia.webp', import.meta.url).href), WYSP = 108;
    const daj = tint => { const q = new P.Sprite(tex); q.anchor.set(0.49, 0.955); q.position.set(l.x, l.y); q.zIndex = l.y; q.tint = tint; const u = () => q.scale.set((l.x % 20 ? -1 : 1) * WYSP / tex.height, WYSP / tex.height); if (tex.baseTexture.valid) u(); else tex.baseTexture.once('loaded', u); aktorzy.addChild(q); return q; };
    return { pal: daj(0xffffff), zgas: daj(0xa8a49a), blask: null, x: l.x + 1, y: l.y - WYSP + 12 };
  }) : [];
  // Totemy z fioletowym dymem: tu wychodzą potwory zamiast z mgły. Każdy zaczyna pętlę w innym miejscu.
  const totemyS = [], PLOMIEN_TOTEMU = { dx: 0, dy: 42 };
  if (R && R.totem_czaszka_00) TOTEMY.forEach((t, i) => {
    if (t.wzorzec) return;   // v590: kamień ze znakiem Bagna stoi w całości z wzorca
    const f = R[t.rys + '_00'], sp = rysunek(t.rys + '_00', t.x, t.y, t.wys / (f.h * f.ay) * f.w); sp.zIndex = t.y; aktorzy.addChild(sp);
    totemyS.push({ sp, t, i, faza: i * 7 });
  });

  // v253 (Ati, zasada 5: mgła nad gruntem, ale pod górami budynków): płaty mgły leżą na ziemi i sortują się jak postacie (zIndex to ich
  // środek), więc płat przed domem zakrywa jego dół, a płat za domem chowa się za ścianą. Płyną powoli. Przy obozach rzadziej (walka).
  // v253 (Ati, 3 XII 16:42: mgla-warstwa, bezszwowa): jedna warstwa mgły na całej mapie, nad ziemią i drogami, pod domami,
  // drzewami i postaciami. Płynie dwiema warstwami w różne strony, gęstnieje nocą.
  const mglaW = [];
  if (RYS.mglaNisko && obrazyKurhanu['mgla-warstwa']) {   // E0.3ar: niska mgła z danych rozdziału
    const tm = P.Texture.from(obrazyKurhanu['mgla-warstwa']);
    for (const [sk, a, tint] of ROZDZIAL.id === 'kurhan' ? [[2.6, 0.06, 0x9aa6b8], [1.7, 0.035, 0xaab4c6]] : [[2.6, 0.2, 0xb4bccc], [1.7, 0.13, 0xc8cedc]]) {   // v882 (Sal: „mleczny powidok”): ta warstwa leżała jasną zasłoną na całym Kurhanie
      const t = new P.TilingSprite(tm, SZER, WYS); t.tileScale.set(sk, sk * 0.62); t.tint = tint; t.alpha = 0;
      swiat.addChildAt(t, swiat.getChildIndex(aktorzy)); mglaW.push({ t, a, sk });
    }
  }
  const mglyZiemi = [];
  if (RYS.mglaNisko) { let q = 77; const l = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
    for (let i = 0, n = 0; i < 400 && n < (mglaW.length ? 36 : 64); i++) {
      const x = l() * SZER, y = 220 + l() * (WYS - 280), w = 520 + l() * 560, przyObozie = OBOZY.some(o => Math.hypot(x - o.x, (y - o.y) * 1.4) < 420);
      if (przyObozie && l() < 0.8) continue;
      const sp = new P.Sprite(T.mgla[n % 3]); sp.anchor.set(0.5, 0.6); sp.width = w; sp.height = w * 0.24; sp.tint = 0xa8b2c4; sp.alpha = 0; sp.zIndex = y;
      aktorzy.addChild(sp); mglyZiemi.push({ sp, x, y, a: ((przyObozie ? 0.07 : 0.1) + l() * 0.1) * (ROZDZIAL.id === 'kurhan' ? 0.35 : 1), f: l() * 6.28 }); n++;
    }
  }
  // bohater: obraz z Gemini (bohS) albo grafika rysowana kodem co klatkę (bohG)
  const bohG = new P.Graphics(); aktorzy.addChild(bohG);
  // v187 (Patryk: postacie „naklejone”, świat narysowany tuszem, a postacie są filmowe): filtr „tuszu” na postaciach. Ciemna kreska
  // po obrysie i po silnych zmianach jasności (krawędzie zbroi, płaszcza, twarzy), kolory lekko uproszczone i przygaszone, jak na
  // rysunkach chat i drzew. Jeden filtr dla wszystkich postaci; tylko z kartą graficzną; ?bezkreski pokazuje jak było.
  const TUSZ_GLSL = `
    precision highp float;
    varying vec2 vTextureCoord; uniform sampler2D uSampler; uniform vec4 inputPixel; uniform vec4 inputClamp; uniform float uSila;
    vec4 t(vec2 o) { return texture2D(uSampler, clamp(vTextureCoord + o * inputPixel.zw, inputClamp.xy, inputClamp.zw)); }
    float lum(vec4 c) { return c.a > 0.01 ? dot(c.rgb / c.a, vec3(0.299, 0.587, 0.114)) : 0.0; }
    void main() {
      vec4 c = t(vec2(0.0));
      float am = max(max(t(vec2(1.6, 0.0)).a, t(vec2(-1.6, 0.0)).a), max(t(vec2(0.0, 1.6)).a, t(vec2(0.0, -1.6)).a));
      float l00 = lum(t(vec2(-1.0, -1.0))), l10 = lum(t(vec2(0.0, -1.0))), l20 = lum(t(vec2(1.0, -1.0)));
      float l01 = lum(t(vec2(-1.0, 0.0))), l21 = lum(t(vec2(1.0, 0.0)));
      float l02 = lum(t(vec2(-1.0, 1.0))), l12 = lum(t(vec2(0.0, 1.0))), l22 = lum(t(vec2(1.0, 1.0)));
      float gx = -l00 - 2.0 * l01 - l02 + l20 + 2.0 * l21 + l22, gy = -l00 - 2.0 * l10 - l20 + l02 + 2.0 * l12 + l22;
      float e = smoothstep(0.5, 1.0, length(vec2(gx, gy))) * step(0.5, c.a);
      vec3 rgb = c.a > 0.01 ? c.rgb / c.a : vec3(0.0);
      float L = dot(rgb, vec3(0.299, 0.587, 0.114));
      rgb = mix(rgb, vec3(L) * vec3(1.02, 1.0, 0.95), 0.2 * uSila);
      rgb = mix(rgb, floor(rgb * 8.0 + 0.5) / 8.0, 0.25 * uSila);
      rgb *= 1.0 - 0.5 * e * uSila;
      float ol = clamp(am - c.a, 0.0, 1.0) * uSila * 0.9;
      gl_FragColor = vec4(rgb * c.a, c.a) + vec4(vec3(0.02, 0.018, 0.015) * ol, ol) * (1.0 - c.a);
    }`;
  const filtrTuszu = (() => {
    if (!karta || /bezkreski/.test(location.search)) return null;
    try { const f = new P.Filter(undefined, TUSZ_GLSL, { uSila: 1 }); f.padding = 2; return f; } catch (e) { return null; }
  })();
  const bohS = new P.Sprite(); bohS.oswietl = true; if (filtrTuszu) bohS.filters = [filtrTuszu]; aktorzy.addChild(bohS); const bohPop = new P.Sprite(); bohPop.oswietl = true; bohPop.visible = false; if (filtrTuszu) bohPop.filters = [filtrTuszu]; aktorzy.addChild(bohPop);   // v788: poprzednia poza, gaśnie przy zmianie ruchu
 
  const przyOgniu = b => Math.max(0, Math.min(1, 1.4 - Math.hypot(b.x - OGNISKO.x, (b.y - OGNISKO.y) * 1.3) / 130));   // v867: 1 tuż przy ognisku, 0 od około 180 j.
  const RYS_JASNOSC_BOH = 0.5, bohJas = new P.Sprite(); bohJas.blendMode = P.BLEND_MODES.ADD; bohJas.visible = false; aktorzy.addChild(bohJas);   // v683
  // v754 (uwaga Groka): „impact frame”, czyli na mgnienie cały obraz w ostrej czerni i bieli, tylko gdy ciężki cios z ładowania kogoś trafi. Wyłącznik wstrząsów w pauzie wyłącza też to
  let uderzenieDo = 0; const klatkaUderzenia = () => { const v = renderer.view; if (!opcje.wstrzasy || !v || !v.style || uderzenieDo) return; uderzenieDo = 1; v.style.filter = 'grayscale(1) contrast(2.1) brightness(1.25)'; setTimeout(() => { v.style.filter = ''; uderzenieDo = 0; }, 65); };
  const ostrzeZar = new P.Sprite(), ostrzeBlask = new P.Sprite(); ostrzeBlask.blendMode = P.BLEND_MODES.ADD; ostrzeZar.visible = ostrzeBlask.visible = false; aktorzy.addChild(ostrzeZar, ostrzeBlask);   // v747: rozżarzone ostrze
  const bohCien = new P.Sprite(T.cien); bohCien.anchor.set(0.5); cienie.addChild(bohCien);
  const bohStyk = new P.Sprite(T.cien); bohStyk.anchor.set(0.5); bohStyk.visible = false; cienie.addChild(bohStyk);   // v849: druga, węższa warstwa cienia pod samymi podeszwami
  const skazaObraz = zrobSkaze(P, cienie, aktorzy);   // v617: strużki i cień Skazy wg progów
  const iskryOgnia = zrobIskry(P, aktorzy, texIskraOgnia);   // v620
  if (typeof window !== 'undefined') window.__iskry = iskryOgnia;
  const szarzaObraz = zrobSzarze(P, vfxZiemia, kurz);   // v619
  let efUm = null, smugiC = null;   // v681, v742
  const rodzajSmugi = c => c.rodzaj === 'szeroki' || c.rodzaj === 'ciezki' ? c.rodzaj : c.mocny || c.taniec || c.rozplata ? null : c.rodzaj || (c.finisz ? 'finisz' : c.etap === 2 ? 'powrot' : 'skos');
  const klatwaObraz = zrobKlatwe(P, vfxZiemia, aktorzy);   // v618: wyładowanie Klątwy
  if (typeof window !== 'undefined') window.__skazaObraz = skazaObraz;

  // nad ciemnością
  const mgla = new P.Container();
  const kleby = [];
  for (const k in MGLY) {
    const m = MGLY[k];
    // Mgła: wiele przygaszonych, postrzępionych pasm w chłodnym szarym kolorze, nisko przy ziemi, wolno dryfuje.
    // Przy bohaterze rzednie, żeby go nie zakrywać.
    for (let i = 0; i < 14; i++) {
      const s = new P.Sprite(T.mgla[i % 3]); s.anchor.set(0.5); s.tint = 0x9aa6b8;
      kleby.push({ s, m, a: i / 14 * TAU + losuj(-0.2, 0.2), r: m.r * losuj(0.1, 0.75), v: losuj(0.02, 0.06) * (i % 2 ? 1 : -1),
        roz: m.r * losuj(0.55, 1.05), splaszcz: losuj(0.42, 0.6), alfa: losuj(0.28, 0.48), faza: losuj(0, TAU), obrot: losuj(-0.15, 0.15) });
      mgla.addChild(s);
    }
  }
  const znaki = new P.Graphics();                  // zapowiedzi ataków, garda, ogłuszenie
  const blaski = new P.Container();
  const rysujEcha = ROZDZIAL.echa ? rysownikEch(P, { aktorzy, blaski, okna: Object.fromEntries(ROZDZIAL.echa.map(e => [e.id, e.okna])), dzien: () => DZIEN.ile, sciana: ([x, y]) => { let m = 1; for (const [pl, bd] of budowle) if (Math.abs(bd.x - x) < bd.szer / 2 && y < bd.y && y > bd.y - bd.szer * 1.5) for (const q of pl.paski || []) if (!q.tyl && x > q.x0 - 4 && x < q.x1 + 4) m = Math.min(m, q.sp.alpha); return Math.max(0, (m - 0.45) / 0.55); } }) : null;   // v624
  const rysujWybory = ROZDZIAL.rekwizytyWyborow ? rysownikWyborow(P, { aktorzy, blaski, lista: ROZDZIAL.rekwizytyWyborow, noc: NOC_KURHANU }) : null;   // v625
  // SPEC M1/M2: detale narracyjne + 4 nowe wycięte grafiki Sala (po deklaracji blaski!)
  if (KURHAN) {
    const m1G = new P.Graphics();
    // A1: zaschnięty ślad krwi od rozbitego wozu (1680, 4955) do padłego konia (945, 4920)
    for (const [bx, by, rx, ry] of [
      [1985, 7265, 16, 6], [1965, 7270, 9, 4], [1890, 7272, 12, 5], [1745, 7278, 14, 5],
      [1595, 7268, 11, 4], [1460, 7248, 15, 6], [1325, 7226, 20, 8], [1302, 7232, 12, 5],
    ]) { m1G.beginFill(0x280707, 0.48); m1G.drawEllipse(bx, by, rx, ry); m1G.endFill(); }
    // B3: wygasłe palenisko uciekiniera przy Skrzyni-4 (3895, 4815) — ciemny popiół i kamienie, ZERO ognia
    m1G.beginFill(0x141414, 0.72); m1G.drawEllipse(5195, 7215, 22, 11); m1G.endFill();
    for (let a = 0; a < 7; a++) {
      const ang = a / 7 * Math.PI * 2;
      m1G.beginFill(0x504c46, 0.9); m1G.drawCircle(3895 + Math.cos(ang) * 20, 4815 + Math.sin(ang) * 10, 4.5); m1G.endFill();
    }
    ozdoby.addChild(m1G);
    // M2b: czysta oś Mostka (bez czerwonej plamy światła i bez koła w wodzie — detale dorobimy na osobnym etapie!)

    const wstawNowy = (plik, x, y, szer, ay, tint, warstwa, zOff = 0, cienAlfa = 0.72) => {
      const im = new Image();
      im.onload = () => {
        const k = szer / im.width, c = new P.Container();
        if (cienAlfa > 0) {
          const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = szer * 0.96; cs.height = szer * 0.30; cs.alpha = cienAlfa; cs.y = 4;
          c.addChild(cs);
        }
        const sp = new P.Sprite(P.Texture.from(im)); sp.anchor.set(0.5, ay); sp.scale.set(k); sp.tint = cieplej(tint);
        c.addChild(sp); c.position.set(x, y);
        if (warstwa === 'aktorzy') { c.zIndex = y + zOff; aktorzy.addChild(c); }
        else { warstwa.addChild(c); }
      };
      im.src = new URL(`../grafika/kurhan/${plik}`, import.meta.url).href;
    };
  }
  // audyt_v348 (02_Bagno Paczka 2.5 #3): 4 leniwie dryfujące błędne ogniki nad wodą na obrzeżach wyspy
  for (const [bx, by, kol] of RYS.ognikiStale) {   // E0.3an: lista z rozdziału (dziś tylko Bagno)
    const bl = new P.Sprite(T.cieplo); bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD; bl.tint = kol; bl.width = bl.height = 56;
    const rd = new P.Sprite(T.iskra); rd.anchor.set(0.5); rd.blendMode = P.BLEND_MODES.ADD; rd.tint = 0xe8fff4; rd.scale.set(0.7);
    blaski.addChild(bl, rd);
    bagnoOgniki.push({ bx, by, bl, rd, faza: bx * 0.017 + by * 0.011 });
  }
  // K3a (Sal + Ati, 20 XII): Czysta, monumentalna kompozycja Grobowca z 4 nowymi grafikami Sala (posąg mnicha, żelazne koksowniki, roślinność Kurhanu, błotnisty trakt)
  const grobLatarnie = [];
  if (GROBOWIEC && !RYS.krok1Czysty) {
    // 1. Tylko 2 tylne rozwalone skrzydła muru po bokach (otwarty, szeroki front dziedzińca do walki w Nocy 3!)
    {
      const imMr = new Image();
      imMr.onload = () => {
        const texMr = P.Texture.from(imMr);
        for (const [x, y, szer, fl] of [
          [7178, 5627, 168, 1],    // tylne skrzydło lewe
          [7858, 5627, 168, -1],   // tylne skrzydło prawe
        ]) {
          const k = szer / imMr.width, c = new P.Container();
          const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = szer * 1.06; cs.height = szer * 0.34; cs.alpha = 0.80; cs.y = 6;
          const sp = new P.Sprite(texMr); sp.anchor.set(0.5, 0.78); sp.scale.set(k * fl, k); sp.tint = cieplej(0xa4a098);
          c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
        }
      };
      imMr.src = new URL('../grafika/murek_grobowiec.png', import.meta.url).href;
    }
    // 2. Nowy posąg płaczącego mnicha od Sala (posag-mnich.png) na wschodnim boku schodów Grobowca
    {
      const imPos = new Image();
      imPos.onload = () => {
        const texPos = P.Texture.from(imPos), wys = 178, k = wys / imPos.height;
        const c = new P.Container();
        const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = imPos.width * k * 1.08; cs.height = imPos.width * k * 0.42; cs.alpha = 0.84; cs.y = 4;
        const sp = new P.Sprite(texPos); sp.anchor.set(0.5, 0.86); sp.scale.set(k, k); sp.tint = cieplej(0xbab6ae);
        c.addChild(cs, sp); c.position.set(5565, 3950); c.zIndex = 3952; aktorzy.addChild(c);
      };
      imPos.src = new URL('../grafika/kurhan/posag-mnich.png', import.meta.url).href;
    }
    // 3. 4 nowe żelazne koksowniki od Sala (koksownik-kurhan.png) na kamiennych postumentach — 2 u szerokiego wejścia na plac + 2 przy schodach
    {
      const imKok = new Image();
      imKok.onload = () => {
        const texKok = P.Texture.from(imKok);
        for (const [x, y, wys, fl] of [
          [7353, 5847, 126, 1],
          [7683, 5847, 126, -1],
          [7323, 5587, 114, 1],
          [7628, 5557, 114, -1],
        ]) {
          const k = wys / imKok.height, c = new P.Container();
          const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = 66; cs.height = 24; cs.alpha = 0.84; cs.y = 3;
          const sp = new P.Sprite(texKok); sp.anchor.set(0.5, 0.90); sp.scale.set(k * fl, k); sp.tint = cieplej(0xc2bcb2);
          c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y + 2; aktorzy.addChild(c);
          // ciepły żar nad misą + delikatne bursztynowe odbicie na mokrym kamieniu
          const bl = new P.Sprite(T.cieplo); bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD;
          bl.tint = 0xff9838; bl.position.set(x, y - wys * 0.72); blaski.addChild(bl);
          grobLatarnie.push({ bl, x, y: y - wys * 0.72, faza: x * 0.03 + y * 0.01 });
          const odb = new P.Sprite(T.cieplo); odb.anchor.set(0.5); odb.blendMode = P.BLEND_MODES.ADD;
          odb.tint = 0xff8c2c; odb.alpha = 0.24; odb.width = 185; odb.height = 82;
          odb.position.set(x, y + 10); blaski.addChild(odb);
        }
      };
      imKok.src = new URL('../grafika/kurhan/koksownik-kurhan.png', import.meta.url).href;
    }
    // 4. Nowa roślinność Kurhanu od Sala (roslinnosc-kurhan.png: 6 kępek — wrzosy, ciernie, zwiędła trawa, czarne osty, mroczna paproć, mszysty korzeń) + gruz przy 2 tylnych skrzydłach muru
    {
      const imRos = new Image();
      imRos.onload = () => {
        const bt = P.BaseTexture.from(imRos); bt.mipmap = P.MIPMAP_MODES.ON;
        const tRos = Array.from({ length: 6 }, (_, i) => new P.Texture(bt, new P.Rectangle(i * 240, 0, 240, 240)));
        let qk = 31991; const lk = () => { qk = (qk * 16807) % 2147483647; return qk / 2147483647; };
        // [x, y, wariant 0..5, szer] — wszystkie poza deskami mostka i poza środkiem strumyka!
        const kompozycja = [
          // obrzeża otwartego dziedzińca Grobowca, przy skrzydłach muru i posągu mnicha
          [7118, 5667, 0, 96], [7233, 5677, 3, 84], [7153, 5577, 4, 92], [7263, 5547, 2, 86],
          [7803, 5667, 4, 92], [7903, 5657, 1, 96], [7793, 5587, 0, 84], [7693, 5617, 2, 74],
          [7293, 5887, 0, 88], [7213, 5837, 3, 86], [7743, 5887, 2, 88], [7823, 5827, 4, 92],
          [7363, 5497, 4, 84], [7653, 5477, 0, 86], [7853, 5537, 5, 108],
          // zewnętrzne pobocza nowego błotnistego traktu między mostkiem a Grobowcem
          [7093, 5877, 2, 92], [6953, 5797, 0, 94], [6813, 5697, 3, 88], [6683, 5597, 4, 92],
          [7053, 5557, 1, 92], [6913, 5457, 2, 88], [6783, 5357, 0, 90], [6099, 5051, 4, 86],
          // zewnętrzne brzegi strumyka z dala od desek mostka (dist > 230 od 4240,3585)
          [5614, 5121, 4, 90], [5569, 4941, 2, 86], [6099, 4791, 0, 92], [5999, 4741, 4, 88],
          // wschodnie wyjście z placu Grobowca
          [7933, 5867, 0, 92], [8033, 5767, 3, 86], [7913, 5697, 2, 84],
        ];
        for (const [x, y, wIdx, szer] of kompozycja) {
          // twarda blokada: nigdy na mostku (4240, 3585) ani w środku strumyka!
          if (Math.hypot(x - 4240, y - 3585) < 225) continue;
          if (STRUMYK.some(q => Math.hypot(x - q.x, y - q.y) < 90) || WZORCE.some(w => w.woda && wWielokacie(x, y, w.wielObszar))) continue;
          const tex = tRos[wIdx], k = szer / 240, fl = lk() < 0.5 ? -1 : 1;
          const c = new P.Container();
          const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = szer * 0.72; cs.height = szer * 0.22; cs.alpha = 0.56; cs.y = 2;
          const sp = new P.Sprite(tex); sp.anchor.set(0.5, 0.90); sp.scale.set(k * fl, k); sp.tint = cieplej(0xa4a096);
          c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
        }
      };
      imRos.src = new URL('../grafika/kurhan/roslinnosc-kurhan.png', import.meta.url).href;
    }
    // 5. Subtelny gruz tylko u końców 2 tylnych skrzydeł muru
    zaladujAti(P, 'gruz').then(tGruz => {
      if (!tGruz.length) return;
      for (const [x, y, szer, fl, idx] of [
        [7103, 5642, 108, 1, 0], [7253, 5647, 96, -1, 1],
        [7783, 5647, 96, 1, 2], [7933, 5642, 108, -1, 0],
      ]) {
        const tex = tGruz[idx % tGruz.length], k = szer / tex.width, c = new P.Container();
        const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = szer * 1.02; cs.height = szer * 0.32; cs.alpha = 0.74; cs.y = 4;
        const sp = new P.Sprite(tex); sp.anchor.set(0.5, 0.82); sp.scale.set(k * fl, k); sp.tint = cieplej(0x88847c);
        c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y + 2; aktorzy.addChild(c);
      }
    });
  }
  // audyt_v348 (04_Miasto #1–3): 2 gruzowiska zasłaniające prostokątne dziury w bruku, rozbity wóz na placu i płonący koksownik przy pręgierzu
  let miastoKoksownik = null;
  if (MIASTO) {   // E0.3ar: tylko na mapie z miastem
    // 1. Organiczne ciemne plamy mokrego błota i brakujących płyt pod gruzowiskami (maskują ostre czarne prostokąty bruku)
    const plG = new P.Graphics();
    const zD = (x, y) => ROMB.zDawnego(x, y);   // v524: rekwizyty rynku z dawnych współrzędnych, za powiększonym miastem
    const GRUZ_RYNKU = (ROZDZIAL.mapa && ROZDZIAL.mapa.miasto && ROZDZIAL.mapa.miasto.gruzRynku) || [[3923, 2911, 290, 1], [3133, 2811, 280, -1]];   // A2: miejsca gruzu w rozdzialy/kurhan.js
    for (const [gx0, gy0, szG] of GRUZ_RYNKU) { const rx = szG * 0.67, ry = szG * 0.29; const { x: gx, y: gy } = zD(gx0, gy0);
      plG.beginFill(0x11100d, 0.5); plG.drawEllipse(gx, gy + 4, rx * 0.86, ry * 0.8);   /* v702: mniejsza i lżejsza, robiła się z niej gładka czarna łata */ plG.endFill();
      plG.beginFill(0x1c1a15, 0.36); plG.drawEllipse(gx - 28, gy + 12, rx * 0.72, ry * 0.65); plG.drawEllipse(gx + 34, gy - 6, rx * 0.68, ry * 0.6); plG.endFill();
    }
    try { plG.filters = [new P.BlurFilter(14, 2)]; } catch (e) { /* bez rozmycia */ }
    brukC.addChild(plG);

    // 1b. 2 kępy miejskiego gruzu i cegieł (za pręgierzem po prawej i za straganem w górze po lewej)
    {
      const imGr = new Image();
      imGr.onload = () => {
        const texGr = P.Texture.from(imGr);
        for (const [x0, y0, szer, fl] of GRUZ_RYNKU) { const { x, y } = zD(x0, y0);
          const k = szer / imGr.width, c = new P.Container();
          const cs1 = new P.Sprite(T.cien); cs1.anchor.set(0.5); cs1.width = szer * 1.12; cs1.height = szer * 0.42; cs1.alpha = 0.85; cs1.y = 6;
          const sp = new P.Sprite(texGr); sp.anchor.set(0.5, 0.74); sp.scale.set(k * fl, k); sp.tint = cieplej(0xaeaeb4);
          c.addChild(cs1, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
        }
      };
      imGr.onerror = () => console.warn('[MIASTO] brak gruz_miasto.png');
      imGr.src = new URL('../grafika/gruz_miasto.png', import.meta.url).href;
    }

    // 2. Rozbity drewniany wóz z beczkami i skrzyniami przełamujący pusty plac (prawa-dolna część rynku)
    {
      const imWz = new Image();
      imWz.onload = () => {
        const texWz = P.Texture.from(imWz), { x, y } = zD(...((ROZDZIAL.mapa.miasto || {}).wozRynku || [3743, 3221])), szer = 242, k = szer / imWz.width;
        const c = new P.Container();
        const cs1 = new P.Sprite(T.cien); cs1.anchor.set(0.5); cs1.width = szer * 1.14; cs1.height = szer * 0.40; cs1.alpha = 0.84; cs1.y = 8;
        const cs2 = new P.Sprite(T.cien); cs2.anchor.set(0.5); cs2.width = szer * 0.74; cs2.height = szer * 0.25; cs2.alpha = 0.94; cs2.y = 4;
        const sp = new P.Sprite(texWz); sp.anchor.set(0.5, 0.76); sp.scale.set(k); sp.tint = cieplej(0xb4b0aa);
        c.addChild(cs1, cs2, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
      };
      imWz.onerror = () => console.warn('[MIASTO] brak rozbity_woz.png');
      imWz.src = new URL('../grafika/rozbity_woz.png', import.meta.url).href;
    }

    // 3. Kuty koksownik z ogniem przy pręgierzu. v855: po przebudowie miasta został w lesie, w gałęziach drzewa; stoi tylko, gdy rozdział poda miejsce
    if (ROZDZIAL.mapa.miasto?.koksownik) {
      const imKk = new Image();
      imKk.onload = () => {
        const texKk = P.Texture.from(imKk), [x, y] = ROZDZIAL.mapa.miasto.koksownik, wys = 104, k = wys / imKk.height;
        const c = new P.Container();
        const cs1 = new P.Sprite(T.cien); cs1.anchor.set(0.5); cs1.width = 76; cs1.height = 24; cs1.alpha = 0.88; cs1.y = 4;
        const sp = new P.Sprite(texKk); sp.anchor.set(0.5, 0.92); sp.scale.set(k); sp.tint = 0xe8ded2;
        c.addChild(cs1, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
        const bl = new P.Sprite(T.cieplo); bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD;
        bl.tint = 0xff9a3c; bl.position.set(x, y - 48); blaski.addChild(bl);
        miastoKoksownik = { x, y, bl, faza: 1.7 };
      };
      imKk.onerror = () => console.warn('[MIASTO] brak koksownik_ognisty.png');
      imKk.src = new URL('../grafika/koksownik_ognisty.png', import.meta.url).href;
    }
  }
  // audyt_v348 (05_Cmentarz #1–3): nowe rozkopane mogiły, kamienne nagrobki ze świecami, zardzewiała brama, świece w ruinach kaplicy i niska mgła cmentarna
  let swiatloWrot = null;   // A3: zimne światło z grobowca
  const cmentarzSwiece = [], cmentarzMgla = [];
  {   // E0.3ar: tylko tam, gdzie mapa ma zakątek „cmentarz”
    const zCm = ZAKATKI.find(z => z.id === 'cmentarz');
    if (zCm && !zCm.wzorzec) {
      // 1a. Rozkopane mogiły (3 szt.)
      {
        const imMg = new Image();
        imMg.onload = () => {
          const texMg = P.Texture.from(imMg);
          for (const k of zCm.kamienie) {
            if (k.typ !== 'rozkopana') continue;
            const x = zCm.x + k.dx, y = zCm.y + k.dy, szer = 108 * (k.sk || 1), sc = szer / imMg.width;
            const c = new P.Container();
            const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = szer * 1.08; cs.height = szer * 0.34; cs.alpha = 0.78; cs.y = 4;
            const sp = new P.Sprite(texMg); sp.anchor.set(0.5, 0.78); sp.scale.set(sc * (k.fl || 1), sc); sp.tint = cieplej(0xa8a49c);
            sp.rotation = k.rot || 0;   // v522: przechył zapadniętego grobu
            c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
          }
        };
        imMg.onerror = () => console.warn('[CMENTARZ] brak mogila_rozkopana.png');
        imMg.src = new URL('../grafika/mogila_rozkopana.png', import.meta.url).href;
      }
      // 1b. Kamienne nagrobki ze świecami (4 szt.) + ciepły pulsujący blask na świecy każdego nagrobka
      {
        const imNg = new Image();
        imNg.onload = () => {
          const texNg = P.Texture.from(imNg);
          for (const k of zCm.kamienie) {
            if (k.typ !== 'kamienny') continue;
            const x = zCm.x + k.dx, y = zCm.y + k.dy, wys = 112 * (k.sk || 1), sc = wys / imNg.height, fl = k.fl || 1;
            const c = new P.Container();
            const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.width = wys * 0.96; cs.height = wys * 0.32; cs.alpha = 0.80; cs.y = 4;
            const sp = new P.Sprite(texNg); sp.anchor.set(0.5, 0.84); sp.scale.set(sc * fl, sc); sp.tint = cieplej(0xb2aea6);
            sp.rotation = k.rot || 0;   // v522: przechył zapadniętego grobu
            c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y; aktorzy.addChild(c);
            const sx = x - fl * wys * 0.16, sy = y - wys * 0.30;
            const bl = new P.Sprite(T.cieplo); bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD;
            bl.tint = 0xffa84c; bl.position.set(sx, sy); blaski.addChild(bl);
            cmentarzSwiece.push({ bl, r0: 66, faza: x * 0.04 + y * 0.03 });
          }
        };
        imNg.onerror = () => console.warn('[CMENTARZ] brak nagrobek_kamienny.png');
        imNg.src = new URL('../grafika/nagrobek_kamienny.png', import.meta.url).href;
      }
      // 2. Zardzewiała brama cmentarna odsunięta na nowe zachodnie wejście (4545, 3965) — uchylony środek w pełni drożny!
      {
        const imBr = new Image();
        imBr.onload = () => {
          const zB = (ZAKATKI.find(q => q.id === 'cmentarz') || {}).brama, x = zB ? zB.x : 4545, y = zB ? zB.y : 3965, odb = zB && zB.odb != null ? zB.odb : (zB ? -1 : 1);   // K2b: szanuje zB.odb
          const texBr = P.Texture.from(imBr), szer = 205, sc = szer / imBr.width;
          const c = new P.Container();
          const csL = new P.Sprite(T.cien); csL.anchor.set(0.5); csL.position.set(-58, -22 * odb); csL.width = 66; csL.height = 20; csL.alpha = 0.84;
          const csR = new P.Sprite(T.cien); csR.anchor.set(0.5); csR.position.set(58, 22 * odb); csR.width = 66; csR.height = 20; csR.alpha = 0.84;
          const sp = new P.Sprite(texBr); sp.anchor.set(0.5, 0.84); sp.scale.set(sc * odb, sc); sp.tint = cieplej(0x86847e);
          c.addChild(csL, csR, sp); c.position.set(x, y); c.zIndex = y - 18; aktorzy.addChild(c);
        };
        imBr.onerror = () => console.warn('[CMENTARZ] brak brama_cmentarz.png');
        imBr.src = new URL('../grafika/brama_cmentarz.png', import.meta.url).href;
      }
      // 3. 2 migoczące świece / znicze na płycie ołtarza w ruinach kaplicy (względem zCm)
      for (const [cx, cy] of [[zCm.x + 558, zCm.y - 160], [zCm.x + 586, zCm.y - 150]]) {
        const gZ = new P.Graphics();
        gZ.beginFill(0xd8ccb4, 0.92); gZ.drawRect(cx - 2.5, cy - 8, 5, 9); gZ.endFill();
        gZ.beginFill(0xffd278, 0.95); gZ.drawCircle(cx, cy - 10, 2.6); gZ.endFill();
        gZ.zIndex = cy + 60; aktorzy.addChild(gZ);
        const bl = new P.Sprite(T.cieplo); bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD;
        bl.tint = 0xff9e3c; bl.position.set(cx, cy - 10); blaski.addChild(bl);
        cmentarzSwiece.push({ bl, r0: 96, faza: cx * 0.05 });
      }
      // 4. Niska, półprzezroczysta mgła pełzająca między grobami w 3 kwaterach
      for (let i = 0; i < 7; i++) {
        const mSp = new P.Sprite(T.mgla[i % 3]);
        mSp.anchor.set(0.5); mSp.tint = 0x9aaab6; mSp.alpha = 0.14;   // v520 (Sal): 0,22 → 0,14, mgła nie wypłukuje kontrastu nagrobków
        const mx = zCm.x - 240 + i * 110, my = zCm.y + (i % 3 === 0 ? -120 : i % 3 === 1 ? 115 : 10);
        mSp.width = 410 + (i % 2) * 95; mSp.height = 160 + (i % 3) * 32;
        mSp.position.set(mx, my);
        nad.addChild(mSp);
        cmentarzMgla.push({ sp: mSp, x0: mx, y0: my, v: (i % 2 ? 1 : -1) * (8 + i * 2), faza: i * 1.5 });
      }
    }
  }
  let zywaMgla = null;   // v555 (Sal: „żeby ta mgła żyła na cmentarzu”): pasy płynącej mgły między postaciami (mgla.js); bez karty graficznej zostają stare kłęby
  if (!lekko) try { zywaMgla = zrobMgle(P, WZORCE, aktorzy); } catch (e) { console.warn('[MGŁA]', e); }
  const zimneOpary = lekko ? null : zrobOpary(P, T.mgla, WZORCE, aktorzy);   // v570 (B5): zimny opar z szybu kopalni
  const znakiKlatwy = zrobRuny(P, T, WZORCE, blaski, aktorzy);   // v567 (B4): runa na progu Samotnej Chaty
  let zywyOgien = null; if (karta) try { zywyOgien = zrobPlomienie(P, WZORCE, obrazyKurhanu, aktorzy, ROZDZIAL.id === 'kurhan' ? [[OGNISKO.x, OGNISKO.y - 12, 230, OGNISKO.y - 60]] : null); for (const o of zywyOgien ? zywyOgien.wnetrza : []) wnetrzaWz.find(q => q.id === o.id && q.nr === o.nr)?.ognie.push(o.u); } catch (e) { console.warn('[OGIEŃ]', e); }
  const zywyKrag = zywyOgien ? zywyOgien.wnetrza.filter(o => o.nr === 'ognisko').map(o => o.u) : [];   // v587: płomień w kręgu z wzorca zamiast starego obrazka; siła zależy od drewna (gra.ogien)
  if (CHATA.wz) kragOgnia.visible = false; if (zywyKrag.length) { if (ogien) ogien.visible = ogienBlask.visible = false; kamienie.visible = false; }
    // v559: żywe płomienie w koszach i ruchome światło z wrót
  for (const w of WZORCE) if (!zywaMgla || !w.gestosc) w.mgly.forEach(([x, y, sz, wy], i) => { const m = new P.Sprite(T.mgla[i % 3]); m.anchor.set(0.5); m.tint = 0x9fb0b8; m.alpha = 0.14; m.width = sz; m.height = wy; m.position.set(x, y); nad.addChild(m); cmentarzMgla.push({ sp: m, x0: x, y0: y, v: (i % 2 ? 1 : -1) * (7 + i * 1.6), faza: i * 1.5, gesta: true }); });   // v552: pełzająca mgła wzorca
  if (GROB_A3 && GROB_A3.drzwi) try {   // v548: zimne światło ze szpary wrót: blask w progu i smuga po posadzce w dół schodów
    const c = document.createElement('canvas'); c.width = 260; c.height = 260; const g = c.getContext('2d'); g.filter = 'blur(9px)';
    const gr = g.createLinearGradient(150, 60, 70, 235); gr.addColorStop(0, 'rgba(150,205,255,0.75)'); gr.addColorStop(0.35, 'rgba(120,180,235,0.4)'); gr.addColorStop(1, 'rgba(90,150,210,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(136, 84); g.lineTo(162, 92); g.lineTo(150, 245); g.lineTo(12, 200); g.closePath(); g.fill();
    g.fillStyle = 'rgba(170,215,255,0.6)'; g.beginPath(); g.moveTo(136, 14); g.lineTo(158, 20); g.lineTo(160, 90); g.lineTo(136, 84); g.closePath(); g.fill();
    const s = new P.Sprite(tx(c)); { const z = GROB_A3.drzwiSkala || 1; s.scale.set(z); s.position.set(GROB_A3.drzwi[0] - 143 * z, GROB_A3.drzwi[1] - 88 * z); } s.blendMode = P.BLEND_MODES.ADD; s.alpha = 0.8; nad.addChild(s); swiatloWrot = s;
  } catch (e) { console.warn('[A3] światło wrót:', e); }
  if (GROB_A3 && GROB_A3.drzwi) {   // A3: zimne opary ze szpary uchylonych wrót, spływające po schodach tarasu
    const [dx0, dy0] = GROB_A3.drzwi, sch = GROB_A3.pt(0, GROB_A3.polN), ile = 9;   // od szpary wrót w dół schodów aż na plac
    for (let i = 0; i < ile; i++) { const t = i / (ile - 1);
      const mSp = new P.Sprite(T.mgla[i % 3]); mSp.anchor.set(0.5); mSp.tint = 0xb8c8da; mSp.alpha = 0.16;
      const mx = dx0 + (sch.x - dx0) * t * 1.15, my = dy0 + 30 + (sch.y + 20 - dy0) * t * 1.1; mSp.width = 120 + t * 220; mSp.height = 46 + t * 60; mSp.position.set(mx, my); nad.addChild(mSp);
      cmentarzMgla.push({ sp: mSp, x0: mx, y0: my, v: (i % 2 ? 1 : -1) * (4 + i * 1.5), faza: i * 2.1, zakres: 40 + t * 50, opary: true });
    }
  }
  const blaskOgnia = new P.Sprite(T.cieplo); blaskOgnia.anchor.set(0.5); blaskOgnia.blendMode = P.BLEND_MODES.ADD;
  const blaskOkna = new P.Sprite(T.cieplo); blaskOkna.anchor.set(0.5); blaskOkna.blendMode = P.BLEND_MODES.ADD; blaskOkna.alpha = 0.7;
  const blaskIzby = new P.Sprite(T.cieplo); blaskIzby.anchor.set(0.5); blaskIzby.blendMode = P.BLEND_MODES.ADD;
  blaski.addChild(blaskOgnia, blaskOkna, blaskIzby);
  const plomienie = new P.Graphics(); plomienie.blendMode = P.BLEND_MODES.ADD; plomienie.zIndex = OGNISKO.y + 0.5;
  aktorzy.addChild(plomienie);
  const STRAZ_CZEKA = ROZDZIAL.posagiObozu ? WZORCE.flatMap(w => (w.cokoly || []).map(([x, y]) => ({ x, y, stan: 'spi', t: 0, strona: x < w.srodek[0] ? 1 : -1, cokol: (ROZDZIAL.posagiObozu[3] || {}).cokoly || 63 }))) : [];   // v559: przed 3. nocą Gwardia stoi na cokołach jako rzeźby (budzi się dopiero w nocy przy Grobowcu)
  const oczy = new P.Container();
  const iskry = new P.Container();
  const smugi = new P.Graphics();
  const smugiBlask = new P.Graphics(); smugiBlask.blendMode = P.BLEND_MODES.ADD;   // 30 XI: światło smugi cięcia (dodawane), iskry z czubka
  const iskryMiecza = [], blyskiStali = [], strzepy = [], PAZURY = new Set(['ghul', 'topielec', 'utopiec', 'umarlak', 'zebozer']);
  // v593: iskry stali: lecą wachlarzem wokół kąta `kat`, spadają i raz odbijają się od ziemi (zie: wysokość stóp)
  function iskryStali(x, y, ile, kat, roz, v0, v1, zie) {
    for (let i = 0; i < ile && iskryMiecza.length < 90; i++) { const a = kat + (Math.random() + Math.random() - 1) * roz, v = v0 + Math.random() * (v1 - v0);
      iskryMiecza.push({ x: x + (Math.random() - 0.5) * 16, y: y + (Math.random() - 0.5) * 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 20, t: 0, czas: 0.28 + Math.random() * 0.36, kol: i % 4 === 0 ? 0xffffff : i % 2 ? 0xffd090 : 0xffa850, g: 760, zie: zie + Math.random() * 14 - 5 }); }
  }
  // v713: odpryski pancerza: płytki lecą od ciosu, koziołkują i zostają chwilę na ziemi, do tego drobny pył
  function odpryski(x, y, h, kol, ile, kat = -Math.PI / 2) {
    for (let k = 0; k < ile; k++) { const a = kat + losuj(-1.3, 1.3), v = losuj(70, 250), d = k % 3 === 0; strzepy.push({ x: x + losuj(-10, 10), y: y + losuj(-4, 4), z: h + losuj(-14, 16), vx: Math.cos(a) * v, vy: Math.sin(a) * v * PERSP, vz: losuj(110, 290), r: losuj(0, TAU), vr: losuj(-16, 16), w: d ? losuj(8, 13) : losuj(3, 6.5), h: d ? losuj(5, 8) : losuj(2, 4), kol: kol[k % kol.length], t: 0, czas: losuj(1.4, 2.6) }); }
    for (let k = 0; k < 7; k++) obloczek(x + losuj(-16, 16), y - h * 0.6 + losuj(-8, 8), Math.cos(kat) * losuj(10, 60), losuj(-34, -6), 5, losuj(14, 24), losuj(0.35, 0.7), 0.4, kol[1], false);
  }
  const STRZEPY = { umarlak: { sucho: true, kol: [0xb9aa84, 0x8d8060, 0x4a4034] }, bosakowiec: { sucho: true, kol: [0xb9aa84, 0x8d8060, 0x3c3630] }, posag: { sucho: true, kol: [0x8c8f8c, 0x6a6d6c, 0xa9aba6] },
    szermierz: { kol: [0x7f858a, 0x3a3230, 0x5a2320] }, rycerz: { kol: [0x7f858a, 0x2c2826, 0x5a2320] }, upior: { sucho: true, kol: [0x8b93a8, 0x5d6480] }, woskowy: { sucho: true, kol: [0xc9b98a, 0xa08c5a] },
    calunnik: { kol: [0xa9a08c, 0x6e6656] }, topielec: { kol: [0x3f4a38, 0x59644c, 0x2a3026] }, utopiec: { kol: [0x3f4a38, 0x59644c, 0x2a3026] }, inne: { kol: [0x2e2620, 0x46382c, 0x5a1f1a] } };
  const duch = new P.Graphics(); duch.alpha = 0.33;
  // Duch bohatera za chatą albo drzewem: jasna, płaska sylwetka, a nie przezroczysta kopia, żeby nie wyglądało, że stoi na dachu.
  const duchS = new P.Sprite(), duchZar = new P.Sprite(); duchS.alpha = 0.5; duchZar.visible = false;   // v752: żar na mieczu także w sylwetce, która przebija przez tłum
  try { const cm = new P.ColorMatrixFilter(); cm.matrix = [0, 0, 0, 0, 0.62, 0, 0, 0, 0, 0.76, 0, 0, 0, 0, 0.9, 0, 0, 0, 1, 0]; duchS.filters = [cm]; duchS.szary = [cm]; } catch (e) { duchS.alpha = 0.33; }
  // v749 (nagranie Sala: ciemny płaszcz Wędrowca ginie na ciemnej ziemi): chłodny brzeg od księżyca (z lewej góry), im ciemniej, tym wyraźniejszy. Ta sama klatka jako płaska sylwetka, przesunięta o 2 px, pod postacią
  const brzegW = new P.Sprite(); brzegW.visible = false; try { const cm = new P.ColorMatrixFilter(); cm.matrix = [0, 0, 0, 0, 0.66, 0, 0, 0, 0, 0.77, 0, 0, 0, 0, 0.9, 0, 0, 0, 1, 0]; brzegW.filters = [cm]; aktorzy.addChild(brzegW); } catch (e) { brzegW.brak = true; }
  const rozjW = new P.Sprite(); rozjW.visible = false; rozjW.blendMode = P.BLEND_MODES.ADD; aktorzy.addChild(rozjW);   // i trochę światła na sam płaszcz
  const brzegWedrowca = (sp, gra) => { const m = Math.min(1, Math.max(0, ((gra.mroczek || 0) - 0.12) / 0.3)); if (brzegW.brak || m <= 0 || sp.alpha < 0.05) return; for (const s of [brzegW, rozjW]) { s.visible = true; s.texture = sp.texture; s.anchor.copyFrom(sp.anchor); s.scale.copyFrom(sp.scale); s.rotation = sp.rotation; s.skew.copyFrom(sp.skew); }
    brzegW.position.set(sp.x - 1.9, sp.y - 2.2); brzegW.zIndex = sp.zIndex - 0.02; brzegW.alpha = sp.alpha * m * (ROZDZIAL.id === 'kurhan' ? 0 : 0.8);   /* v882 (Sal: „wędrowiec ma białe na krawędzi”): na Kurhanie bez jasnego brzegu */
    rozjW.position.copyFrom(sp.position); rozjW.zIndex = sp.zIndex + 0.004; rozjW.alpha = sp.alpha * m * 0.7; };
  // Poświata pod bohaterem (27 XI, Patryk: w ciemnych falach ginie w tłumie). ?poswiata=0 bez, 1 ciepła (domyślna), 2 chłodna i mocniejsza.
  // W1a (Ati, 17 XII, do poprawy #12): domyślnie bez jasnego kółka pod butami („latarka”), sam ciemny cień AO; ?poswiata=1 przywraca starą
  const WARIANT_POSWIATY = Number(new URLSearchParams(location.search).get('poswiata') ?? 0);
  const poswiata = new P.Sprite(T.cieplo); poswiata.anchor.set(0.5); poswiata.blendMode = P.BLEND_MODES.ADD;
  poswiata.tint = WARIANT_POSWIATY === 2 ? 0x9fb8ff : 0xffb060; swiat.addChildAt(poswiata, swiat.getChildIndex(aktorzy));
  const blaskBoh = new P.Sprite(T.cieplo); blaskBoh.anchor.set(0.5); blaskBoh.blendMode = P.BLEND_MODES.ADD; blaski.addChild(blaskBoh);
  const blaskBossa = new P.Sprite(T.cieplo); blaskBossa.anchor.set(0.5); blaskBossa.blendMode = P.BLEND_MODES.ADD; blaskBossa.tint = 0xff5a20; blaski.addChild(blaskBossa);   // żar klątwy w rycerzu
  // v254: latarnie miasta (Ati: pęknięta szybka, migocząca poświata) i blask sekretów, które jeszcze czekają (kapliczka złota, ołtarz fioletowy)
  let plamaOgniska = null; if (ROZDZIAL.id === 'kurhan') { plamaOgniska = new P.Sprite(T.cieplo); plamaOgniska.anchor.set(0.5); plamaOgniska.blendMode = P.BLEND_MODES.ADD; plamaOgniska.tint = 0xff9a4a; plamaOgniska.position.set(OGNISKO.x, OGNISKO.y + 8); blaski.addChild(plamaOgniska); }   // v551: światło ogniska obozu na kamieniu
  const kominy = [...BUDOWLE.filter(b => zPodstawy(b, 'komin')).map(b => punktBudowli(b, zPodstawy(b, 'komin'))), ...(CHATA_WIEDZMY ? [CHATA_WIEDZMY.komin] : [])];
  const PLAMA_OGNIA = ROZDZIAL.id === 'polana' ? 0xff8a38 : 0xffc890;   // v841 (Sal: „na tym słupku taki czerwony połysk”): plama światła na ziemi była czerwona na brzegach, teraz jest ciepła
  const latarnieWOW = [...BUDOWLE.filter(b => b.swieci), ...BUDOWLE.filter(b => zPodstawy(b, 'ogien')).map(b => { const [x, y, yz] = zPodstawy(b, 'ogien'), o = punktBudowli(b, [x, y]), g = punktBudowli(b, [x, yz]); return { x: o.x, y: g.y, szer: 48, h: 1, swieci: true, plomien: true, og: g.y - o.y, sila: 0.8 }; }), ...WZORCE.flatMap(w => w.swiatla.map(([x, y, og, sila, zywy, nadWoda]) => ({ nadWoda, x, y, szer: 48, h: 1, swieci: true, plomien: true, og, sila, zywy: zywy && zywyOgien })))].map((b, i) => { const s = new P.Sprite(T.cieplo); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0xffb060; blaski.addChild(s);
    let k = null; if ((b.plomien || b.rys === 'latarnia') && !b.nadWoda) {   // v640: latarnia wisząca nad wodą nie rzuca plamy na ziemię
      k = new P.Sprite(T.cieplo); k.anchor.set(0.5); k.blendMode = P.BLEND_MODES.ADD; k.tint = PLAMA_OGNIA; blaski.addChild(k); }   // v550: ciepła plama ognia na kamieniu wokół kosza
    let g = null; if (b.rys === 'latarnia' && obrazyKurhanu['latarnia-szyba']) { g = new P.Sprite(P.Texture.from(obrazyKurhanu['latarnia-szyba'])); g.anchor.set(0.5, 1); g.scale.set(b.szer / g.texture.width); g.position.set(b.x, b.y); blaski.addChild(g); }   // v783: zapalone szybki
    const swk = b.og && (RYS.swieczki || []).filter(q => Math.hypot(q[0] - b.x, q[1] - b.y + b.og) < 18);   // v887: to świeczki na pieńku, nie ognisko
    return { b, s, k, g, f: i * 2.3, swk: swk && swk.length ? swk : null, lat: RYS.swieczki && CHATA_WIEDZMY && b.og > 50 && Math.hypot(b.x - CHATA_WIEDZMY.prog.x, b.y - CHATA_WIEDZMY.prog.y) < 450 ? [[b.x, b.y - b.og + 9]] : null }; });   // v888: lat: latarnia przy chacie, płomyk rysowany w szybce (klatki ognia zostawiały dookoła jasne smugi)
  const plomykiSwiec = latarnieWOW.some(l => l.swk || l.lat) ? new P.Graphics() : null;   // v887
  const blaskiSekretow = BUDOWLE.filter(b => b.rodzaj === 'kapliczka').map(b => { const s = new P.Sprite(T.cieplo); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = b.rodzaj === 'oltarz' ? 0x9a50ff : 0xffd27a; blaski.addChild(s); return { b, s }; });
  // v602 (SKLEP_EKONOMIA §2B): świeca zapalona przed zmrokiem przy kapliczce albo na cmentarzu pali się do świtu
  const swieceNocy = MIEJSCA_SWIEC.map(q => {
    const g = new P.Graphics(); g.beginFill(0x000000, 0.35); g.drawEllipse(0, 1, 9, 3.4); g.endFill();
    g.beginFill(0x2a2018); g.drawRoundedRect(-5.2, -14.6, 10.4, 16, 2.6); g.drawEllipse(0, 0.6, 7.4, 2.8); g.endFill(); g.beginFill(0xb08a58); g.drawEllipse(0, 0.2, 6.4, 2); g.drawRoundedRect(-4.2, -13.6, 8.4, 14, 2); g.endFill();
    g.beginFill(0xd8b880); g.drawRoundedRect(-3.4, -13.2, 3.6, 12, 1.6); g.drawEllipse(0, -13.4, 3.8, 1.5); g.endFill(); g.beginFill(0x3a2616); g.drawRect(-0.6, -17, 1.2, 3.6); g.endFill();
    const f = new P.Graphics(); f.beginFill(0xf08a2c, 0.9); f.moveTo(0, -12); f.quadraticCurveTo(4.4, -3.5, 0, 0.6); f.quadraticCurveTo(-4.4, -3.5, 0, -12); f.endFill(); f.beginFill(0xffdf98); f.moveTo(0, -8); f.quadraticCurveTo(2.4, -2.4, 0, 0); f.quadraticCurveTo(-2.4, -2.4, 0, -8); f.endFill(); f.y = -15.5; g.addChild(f);
    g.position.set(q.zx, q.zy); g.zIndex = q.zy; g.visible = false; aktorzy.addChild(g);
    const s = new P.Sprite(T.cieplo); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0xffb45c; s.position.set(q.zx, q.zy - 18); s.visible = false; blaski.addChild(s); return { g, f, s };
  });
  // v605 (SKLEP_EKONOMIA §4): latarnia z błędnym ogniem. Cienie płyną pod wodą do miejsca, z którego wyjdą, a przy pasie bohatera tli się zielony ogień
  const cienieWody = !WODA ? [] : Array.from({ length: 8 }, () => { const g = new P.Container(), c = new P.Sprite(), s = new P.Sprite(T.cieplo), g2 = new P.Container(), c2 = new P.Sprite(), o = new P.Graphics(); g.addChild(c); g2.addChild(c2); g.scale.y = g2.scale.y = 0.7; c.tint = 0x23503e; c2.tint = 0x3fae78; c2.blendMode = P.BLEND_MODES.ADD; swiat.addChildAt(g, swiat.getChildIndex(aktorzy)); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0x5cffa0; o.blendMode = P.BLEND_MODES.ADD; for (const [r, a, k] of [[4.2, 0.3, 0x9dffc4], [1.6, 0.95, 0xeafff2]]) { o.beginFill(k, a); o.drawCircle(-2.6, 0, r); o.drawCircle(2.6, 0.4, r); o.endFill(); } blaski.addChild(s, g2, o); g.visible = g2.visible = s.visible = o.visible = false; return { g, c, g2, c2, s, o, krag: 0 }; });
  const blednyOgien = WODA ? (() => { const s = new P.Sprite(T.cieplo); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0x6affac; s.visible = false; blaski.addChild(s); const o = new P.Graphics(); o.blendMode = P.BLEND_MODES.ADD; o.beginFill(0x8effc0, 0.35); o.drawCircle(0, 0, 5); o.endFill(); o.beginFill(0xe8fff0, 0.9); o.drawCircle(0, 0, 2.1); o.endFill(); o.visible = false; blaski.addChild(o); return { s, o, moc: 0 }; })() : null;
  function rysujCieniePodWoda(gra, czas, dt) {
    const l = maLatarnie(gra) && gra.faza === 'walka' ? gra.kolejka.filter(q => q.cien) : [];
    cienieWody.forEach((q, i) => { const c = l[i] && l[i].cien, fw = c && (filmW[l[i].typ] || filmW.topielec); q.g.visible = q.g2.visible = q.s.visible = q.o.visible = !!fw; if (!fw) return;
      const w = Math.min(1, (gra.czas - c.od) / c.T), u = w * w * (3 - 2 * w), pocz = Math.min(1, (gra.czas - c.od) / 0.7), kr = w >= 1;
      const dx = c.x - c.x0, dy = c.y - c.y0, dl = Math.hypot(dx, dy) || 1, x = c.x0 + dx * u + (kr ? Math.cos(czas * 1.6 + c.faza) * 12 : -dy / dl * Math.sin(w * 5 + c.faza) * 9), y = c.y0 + dy * u + (kr ? Math.sin(czas * 1.6 + c.faza) * 7 : dx / dl * Math.sin(w * 5 + c.faza) * 6);
      const kat = (kr ? czas * 1.6 + c.faza + Math.PI / 2 : Math.atan2(dy, dx)) + 0.12 * Math.sin(czas * 4 + c.faza), k = klatkaPetliW(fw, 'chod', czas * 0.55 / (fw.ulCh || 1) + c.faza), lewo = Math.cos(kat) < 0 ? -1 : 1, sk = fw.skala * 0.92;
      for (const [g, sp, al] of [[q.g, q.c, 0.72], [q.g2, q.c2, 0.34 + 0.06 * Math.sin(czas * 3 + c.faza)]]) { g.position.set(x, y); g.alpha = pocz * al; sp.texture = k.t; sp.anchor.set(k.ax, k.ay * 0.55); sp.rotation = kat + Math.PI / 2; sp.scale.set(sk * lewo * (fw.patrzy < 0 ? -1 : 1), sk); }
      const gl = k.t.frame.height * k.ay * 0.45 * sk; q.o.position.set(x + Math.cos(kat) * gl, y + Math.sin(kat) * gl * 0.7); q.o.rotation = kat + Math.PI / 2; q.o.alpha = pocz * (0.7 + 0.3 * Math.sin(czas * 9 + c.faza));
      q.s.position.set(x, y); q.s.width = 190; q.s.height = 120; q.s.alpha = pocz * (0.42 + 0.08 * Math.sin(czas * 3 + c.faza));
      if ((q.krag -= dt) <= 0) { q.krag = 0.55; pierscienie.push({ x, y, r0: 5, r1: 34, t: 0, czas: 1, kolor: 0x9fe8c0, ziemia: true, gr: 1.6, alfa: 0.4 }); } });
    if (blednyOgien) { const B = blednyOgien, b = gra.bohater, ma = maLatarnie(gra) && !b.wChacie && b.stan !== 'upadl'; B.s.visible = B.o.visible = ma; if (!ma) return;
      B.moc += ((l.length ? 1 : 0.35) - B.moc) * Math.min(1, dt * 3); const m = B.moc * (0.85 + 0.15 * Math.sin(czas * 6.1) * Math.sin(czas * 2.3)), x = b.x - 12 + Math.sin(czas * 1.7) * 2.5, y = b.y - 27 + Math.sin(czas * 2.9) * 1.8; B.o.position.set(x, y); B.o.alpha = 0.5 + 0.5 * m; B.s.position.set(x, y); B.s.width = B.s.height = 60 + 70 * m; B.s.alpha = 0.6 * m; }
  }
  // v604 (SKLEP_EKONOMIA §4): sidła na ziemi. Otwarte leżą pod nogami, zatrzaśnięte trzymają potwora od przodu
  const sidlaG = VT['sidla-otwarte'] && VT['sidla-zamkniete'] ? Array.from({ length: 6 }, () => { const s = new P.Sprite(VT['sidla-otwarte'][0]); s.visible = false; aktorzy.addChild(s); return s; }) : [];
  const blaskiTotemow = TOTEMY.map(() => { const s = new P.Sprite(T.cieplo); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0x9a50ff; blaski.addChild(s); return s; });
  // portale klątwy (27 XI): czarna rana w ziemi z fioletowym brzegiem i wirem, blask nad ciemnością, światło wycięte w mroku
  const portaleG = new P.Graphics(); swiat.addChildAt(portaleG, swiat.getChildIndex(aktorzy));
  const NPORT = 6;
  const blaskiPortali = Array.from({ length: NPORT }, () => { const s = new P.Sprite(T.cieplo); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0xa040ff; s.visible = false; blaski.addChild(s); return s; });
  // druga wersja (27 XI, Patryk: „lepsze te portale”): pionowa szczelina w powietrzu, sortowana z postaciami, z trzeszczącym brzegiem
  const szczeliny = Array.from({ length: NPORT }, () => { const g = new P.Graphics(); g.visible = false; aktorzy.addChild(g); return g; });
  // v180 (Patryk 30 XI, rysunki Antigravity): pęknięta ziemia z korzeniami pod spodem i poszarpana szczelina nad nią.
  // Na bagnie te same obrazy w zgniłej zieleni. Bez obrazów zostaje dawna szczelina z kodu.
  const texPZ = obrazPortaluZiemi ? P.Texture.from(obrazPortaluZiemi) : null, texPS = obrazPortaluSzczeliny ? P.Texture.from(obrazPortaluSzczeliny) : null;
  const portalZiemiaC = new P.Container(); swiat.addChildAt(portalZiemiaC, swiat.getChildIndex(portaleG));
  // v183 (Antigravity, 30 XI): na bagnie zamiast pękniętej ziemi wir w wodzie (grafika/portal-wir.webp). Obraz stoi, a środek
  // wiru kręci się: druga kopia obrazu obracana w kole (spłaszczonym jak obraz) i widoczna tylko w środku, przez miękką maskę.
  // v659 (grafiki Sala z Gemini: „te teleporty teraz biednie wyglądają”): rozdarta ziemia i rana w powietrzu w trzech warstwach (narzedzia/portal.py): całość, wnętrze (trzy kopie
  // rosnące ku nam, stąd głębia) i żar na brzegu. RP.odmiana: '-ziel' = ta sama grafika w zgniłej zieleni (Bagno). Wir został tylko dla portali w wodzie.
  const RP = RYS.portal, wirBagna = RP.wir && texPZ && texPZ.width < 700, texPor = n => P.Texture.from(new URL(`../grafika/portal-${n}${RYS.portal.odmiana || ''}.webp`, import.meta.url).href);   // E0.3ai: kolory portali z rozdziału
  const portaleZ = Array.from({ length: NPORT }, () => {
    if (wirBagna) {
      const k = new P.Container(); k.visible = false; portalZiemiaC.addChild(k);
      const W = texPZ.width, H = texPZ.height, sk = 1.15, ax = 0.505, ay = 0.485;
      const baza = new P.Sprite(texPZ); baza.anchor.set(ax, ay); baza.scale.set(sk); k.addChild(baza);
      const sp = new P.Container(); sp.scale.y = H / W; k.addChild(sp);
      const obr = new P.Sprite(texPZ); obr.anchor.set(ax, ay); obr.scale.set(sk, sk * W / H); obr.alpha = 0.75; sp.addChild(obr);
      const m = new P.Sprite(T.maskaWiru); m.anchor.set(0.5); m.width = W * sk * 0.62; m.height = H * sk * 0.62; k.addChild(m); sp.mask = m;
      k.wir = obr; return k;
    }
    return null;
  });
  const rozpadliny = Array.from({ length: NPORT }, () => { const s = new P.Sprite(texPor('rozpadlina')); s.anchor.set(0.5, 0.53); s.visible = false; if (RP.ziemia != null) s.tint = RP.ziemia; portalZiemiaC.addChild(s); return s; });
  // v668: ziemia pod portalem rozchodzi się naprawdę (gra/rozdarcie.js); stary obrazek zostaje tylko wtedy, gdy karta nie umie
  const nici = zrobNici(P, { renderer, rodzic: aktorzy });   // v735: malowana nić Guślarza
  const rozdarcia = zrobRozdarcia(P, { renderer, rodzic: portalZiemiaC, blaski, odmiana: RP.odmiana || '', zar: RP.obwodka, grunt: () => [ziemia, plamy, ...(grunt ? [grunt] : []), brukC, droga, drogaPolnoc, ozdoby, podworko, slady, krewC] });
  // v252 + audyt_v348: wir bagienny na podłożu (płasko w portalZiemiaC pod bohaterem/obiektami) — ciągły ciężki obrót, ciemny lej w środku, miękka maska na krawędziach i fade-in/fade-out
  const wirSp = (() => {
    const k = new P.Container(); k.visible = false; portalZiemiaC.addChild(k);
    const tw = P.Texture.from(new URL('../grafika/portal-wir.webp', import.meta.url).href);
    const zew = new P.Container(); zew.scale.y = PERSP; k.addChild(zew); k.zew = Array.from({ length: 6 }, () => { const s = new P.Sprite(P.Texture.EMPTY); s.anchor.set(0.5); s.visible = false; zew.addChild(s); return s; }); k.fala = k.zew.pop();   // v730: malowany muł zbiega z całego zasięgu do leja; fala: pierścień po wybuchu
    const sp = new P.Container(); k.addChild(sp);
    const baza = new P.Sprite(tw); baza.anchor.set(0.505, 0.485); baza.alpha = 0.56; baza.tint = 0x7e9c72; sp.addChild(baza);
    const obr = new P.Sprite(tw); obr.anchor.set(0.505, 0.485); obr.alpha = 0.88; obr.tint = 0xa8c89a; sp.addChild(obr);
    // Ciemny cień/głębia w samym środku leja
    const lej = new P.Sprite(T.cien); lej.anchor.set(0.5); lej.alpha = 0.86; k.addChild(lej);
    // Miękka okrągła maska na brzegach (zero twardego kwadratowego wycięcia)
    const m = new P.Sprite(T.maskaWiru); m.anchor.set(0.5); k.addChild(m); sp.mask = m;
    k.baza = baza; k.sp = sp; k.obr = obr; k.lej = lej; k.maska = m; return k;
  })();
  // v787 (Sal: „fioletowy nie pasuje, wygląda jak wklejone, trzeba pomyśleć inaczej”): zamiast rany w powietrzu słup tuszowego dymu z głębi szczeliny. Kłęby rodzą się w rozpadlinie,
  // rosną, skręcają i rwą się u góry; na dole prześwituje przez nie żar. Tekstura: grafika/portal-dym.webp (narzedzia/portal-zar.py).
  // v806 (Sal: „ten dym trzeba wygenerować i najlepiej w arkuszu”): klatki z filmu Sala (narzedzia/portal-dym-film.py). 0…19 dym wydobywa się z pustej szczeliny, 20…67 pętla.
  // Dwa słupy: z tyłu odbity i pół pętli później, więc gdy jeden się rwie, drugi jest pełny. Osobny arkusz „-zar”: światło szczeliny na brzuchach kłębów, w kolorze mapy
  const klatkiDymu = (plik, w, h) => { const b = P.BaseTexture.from(new URL(`../grafika/${plik}.webp`, import.meta.url).href); return Array.from({ length: 68 }, (_, n) => new P.Texture(b, new P.Rectangle(n % 12 * w, (n / 12 | 0) * h, w, h))); };
  const KLEBY = klatkiDymu('portal-dym-film', 192, 336), KLEBY_ZAR = klatkiDymu('portal-dym-film-zar', 96, 168);
  const portaleS = Array.from({ length: RP.rana && !ROZDZIAL.bezPortali ? 0 : NPORT + 3 }, () => {   // zapas: dym zamkniętego portalu rozwiewa się jeszcze chwilę, gdy otwiera się następny
    const k = new P.Container(); k.visible = false; aktorzy.addChild(k);
    k.kleby = [[14, -7, -0.76, 0.66, 13.1, 1.2], [0, 5, 0.84, 0.74, 12.2, 0]].map(([x, y, sx, sy, kls, poz], n) => {
      const s = new P.Sprite(KLEBY[0]); s.anchor.set(0.5, 0.934); s.position.set(x, y + 5); s.d = { sx, sy, kls, poz, n, y: y + 5 };
      s.zar = new P.Sprite(KLEBY_ZAR[0]); s.zar.anchor.set(0.5, 0.934); s.zar.position.set(x, y + 5); s.zar.blendMode = P.BLEND_MODES.ADD; s.zar.tint = RP.dymZar ?? RP.blask ?? 0xff6a24; k.addChild(s, s.zar); return s;
    });
    return k;
  });
  // v807: Rana Sala na Polanie; Kurhan pożycza rysunek portalu od Polany, ale portale ma wyłączone
  const przejscia = PORTAL.klab && !ROZDZIAL.bezPortali ? zrobPrzejscia(P, { aktorzy, ziemia: portalZiemiaC, ...(RP.krag ? { otwor: OTWOR_KREGU, srodek: 86, start: 50, oczy: true, czern: 0x151d1c } : {}) }) : null;   // v812
  const rana = RP.rana && !ROZDZIAL.bezPortali ? (RP.krag ? zrobKrag : zrobRane)(P, { aktorzy, ziemia: portalZiemiaC, ile: NPORT + 2, kleby: KLEBY, klebyZar: KLEBY_ZAR }) : null;
  if (RP.blask != null) for (const b of blaskiPortali) b.tint = RP.krag ? 0xb09a70 : rana ? 0xff3420 : RP.blask;   // v815: krąg na Bagnie świeci brudno, jak białko oka
  const blaskiPochodni = plomienieRzeczy.map(() => { const s = new P.Sprite(T.cieplo); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0xffa860; blaski.addChild(s); return s; });
  for (const L of latarnieS) { L.blask = new P.Sprite(T.cieplo); L.blask.anchor.set(0.5); L.blask.blendMode = P.BLEND_MODES.ADD; L.blask.tint = 0xffa050; L.blask.visible = false; blaski.addChild(L.blask); }
  const blaskKlatwy = new P.Sprite(T.cieplo); blaskKlatwy.anchor.set(0.5); blaskKlatwy.blendMode = P.BLEND_MODES.ADD; blaskKlatwy.tint = 0xa060ff; blaski.addChild(blaskKlatwy);
  // v169: kocioł wiedźmy świeci na zielono (wywar), z lekkim bulgotaniem światła
  const blaskKotla = CHATA_WIEDZMY ? new P.Sprite(T.cieplo) : null;   // E0.3an: kocioł stoi przy chacie wiedźmy
  if (blaskKotla) { blaskKotla.anchor.set(0.5); blaskKotla.blendMode = P.BLEND_MODES.ADD; blaskKotla.tint = 0x58ff78; blaski.addChild(blaskKotla); }
  const napisy = new P.Container();
  const blyskiC = new P.Container();              // iskry z arkusza Przemka: nad ciemnością, świecą
  const wypadyC = new P.Container(), wypadyN = new P.Container();   // v271: łup wyskakujący ze skrzyni (nad ciemnością) i nazwy nad nim
  nad.addChild(mgla, znaki, blaski, oczy, smugi, smugiBlask, iskry, blyskiC, duch, duchS, duchZar, wypadyC, wypadyN, napisy);
  mgla.visible = totemyS.length === 0 && !TOTEMY.some(t => t.wzorzec);           // z totemami mgły nie ma: potwory wychodzą spod totemów

  // ciemność z wyciętym światłem (rysowana do osobnej tekstury w połowie rozdzielczości)
  const ciemnoscC = new P.Container();
  const ciemnoscG = new P.Graphics();
  const kreski = new P.TilingSprite(T.kreski, 16, 16);
  const stemple = new P.Container();
  const stempel = () => { const s = new P.Sprite(T.stempel); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ERASE; stemple.addChild(s); return s; };
  const swiatloBoh = stempel(), swiatloOgnia = stempel(), swiatloOkna = stempel(), swiatloIzby = stempel(), swiatloDrzwi = stempel();
  const swiatlaTotemow = TOTEMY.map(() => stempel());
  const swiatloBossa = stempel(); const swiatlaPortali = Array.from({ length: NPORT }, () => stempel()); let dymBossaNa = 0, pierscienBossaNa = 0, bossTrup = null;
  const swiatlaPochodni = plomienieRzeczy.map(() => stempel());
  const swiatlaLatarni = latarnieS.map(() => stempel());
  const swiatloKotla = CHATA_WIEDZMY ? stempel() : null;
  const swiatlaWOW = latarnieWOW.map(() => stempel());   // v254
  const rzeczyZiemi = zrobRzeczyZiemi(P, { ziemiaC: znakiZiemia, aktorzy, blaski, cieplo: T.cieplo, stempel, plomyk: (...a) => plomykVfx(...a), iskry: (x, y, z) => iskryOgnia.sypnij(x, y, z), obloczek: (...a) => obloczek(...a) });   // v791
  swiatloBoh.texture = T.stempelBoh;
  const kr = ROZDZIAL.mapa === 'sale' ? przygotujKrypte(P, { swiat, ziemia, aktorzy, nad, stempel, obrazy: obrazyKurhanu || {}, filmW, T }) : null;   // rozdział 4: krypta. E0.3az: mapa z sal i korytarzy (rozdzialy/krypta.js mapa: 'sale', jak w swiat.js)
  ciemnoscC.addChild(ciemnoscG, kreski, stemple);
  let ciemnoscRT = null; const ciemnosc = new P.Sprite();

  const deszcz = new P.Graphics();
  const bagnoBlyskG = new P.Graphics(); bagnoBlyskG.blendMode = P.BLEND_MODES.SCREEN;
  const winieta = new P.Sprite();
  const bolG = new P.Graphics();
  // plan 3.12: czerwień rany i fiolet klątwy tylko na brzegach ekranu (środek czysty)
  const brzegTx = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 70, 128, 128, 182);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return P.Texture.from(c); })();
  // v593: mrok od strony ciosu: pas, który ciemnieje ku prawej krawędzi, obracany tam, skąd bohater oberwał
  const mrokS = new P.Sprite((() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
    for (let x = 0; x < 128; x++) { const q = Math.max(0, (x - 74) / 54); g.fillStyle = `rgba(${Math.round(26 * (1 - q))},0,0,${0.92 * q * q * (3 - 2 * q)})`; g.fillRect(x, 0, 1, 128); }
    const m = g.createLinearGradient(0, 0, 0, 128); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(0.3, 'rgba(0,0,0,1)'); m.addColorStop(0.7, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 128, 128); return P.Texture.from(c); })());
  mrokS.anchor.set(0.5); mrokS.visible = false;
  const brzegRana = new P.Sprite(brzegTx), brzegFiolet = new P.Sprite(brzegTx); brzegRana.tint = 0x9a0000;
  // v713 (pomysł 5): ostatnie 15% życia: brzegi gasną, środek zostaje czytelny, ciemność lekko zaciska się z każdym uderzeniem serca
  const brzegMalo = new P.Sprite((() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 44, 128, 128, 176); r.addColorStop(0, 'rgba(6,2,4,0)'); r.addColorStop(0.42, 'rgba(6,2,4,0.42)'); r.addColorStop(1, 'rgba(8,2,4,0.96)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return P.Texture.from(c); })()); brzegMalo.anchor.set(0.5); brzegMalo.visible = false;
   brzegFiolet.tint = 0x7a30d0;
  // Słońce o świcie (26 XI): ciepła poświata z prawego górnego rogu i kilka ukośnych promieni, nad ciemnością i deszczem.
  const slonceC = new P.Container(); slonceC.visible = false;
  const slonceS = new P.Sprite(T.cieplo); slonceS.anchor.set(0.5); slonceS.blendMode = P.BLEND_MODES.ADD; slonceS.tint = 0xd8d2c0;   // blade, chłodne światło przez mgłę, nie ciepły zachód (Patryk, 26 XI 11:43: żeby nie zepsuć mrocznego stylu)
  const promienie = [0, 1, 2, 3, 4].map(i => { const r = new P.Sprite(T.cieplo); r.anchor.set(0.5, 0); r.blendMode = P.BLEND_MODES.ADD; r.tint = 0xe6e0cc; return { r, kat: 0.5 + i * 0.13, faza: i * 1.7, szer: 0.6 + (i % 3) * 0.35 }; });
  slonceC.addChild(slonceS, ...promienie.map(p => p.r));
  // v317 (Patryk: „przejście z dnia na noc jest słabe”): zachód. Czerwone, nisko leżące światło z lewej (słońce za lasem), ciepłe
  // zabarwienie całego obrazu i ukośne promienie; rośnie na początku zapadania nocy i gaśnie, gdy przychodzi ciemność (gra.zachod).
  const zachodC = new P.Container(); zachodC.visible = false;
  const zachodS = new P.Sprite(T.cieplo); zachodS.anchor.set(0.5); zachodS.blendMode = P.BLEND_MODES.ADD; zachodS.tint = 0xc8502a;
  const zachodW = new P.Graphics();
  const zachodP = [0, 1, 2, 3].map(i => { const r = new P.Sprite(T.cieplo); r.anchor.set(0.5, 0); r.blendMode = P.BLEND_MODES.ADD; r.tint = 0xd87040; return { r, kat: -1.95 - i * 0.16, faza: i * 2.1, szer: 0.7 + (i % 2) * 0.4 }; });
  zachodC.addChild(zachodW, zachodS, ...zachodP.map(p => p.r));
  ekran.addChild(deszcz, bagnoBlyskG, winieta, slonceC, zachodC, bolG, brzegMalo, mrokS, brzegRana, brzegFiolet);
  const wnMrok = new P.Sprite(P.Texture.WHITE); wnMrok.tint = 0x000000; wnMrok.visible = false; ekran.addChild(wnMrok);   // v785: przejście do wnętrza
  // Głębia (v168, Patryk 30 XI 20:56: z góry korony drzew przed kamerą nie mają sensu): nisko płynąca mgła przed kamerą.
  // Kłęby płyną z wiatrem i przesuwają się 1,4 raza szybciej niż ziemia, więc obraz ma warstwy. Gęstsze przy brzegach ekranu
  // (maska), w środku prawie ich nie ma. ?bezobrobki wyłącza.
  const przodC = new P.Container();
  const przodRzeczy = [], maskaPrzodu = new P.Sprite();
  if (karta && !new URLSearchParams(location.search).has('bezobrobki')) {
    const kc = document.createElement('canvas'); kc.width = 256; kc.height = 128; const kg = kc.getContext('2d');
    let ziarno = 7; const los = () => (ziarno = (ziarno * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 14; i++) {                                         // kłąb z kilkunastu miękkich plam
      const x = 50 + los() * 156, y = 40 + los() * 48, r = 24 + los() * 30;
      const g = kg.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      kg.fillStyle = g; kg.fillRect(0, 0, 256, 128);
    }
    const tk = P.Texture.from(kc);
    for (let i = 0; i < 120; i++) {
      const sp = new P.Sprite(tk); sp.anchor.set(0.5); const k = 1.6 + los() * 2.2; sp.scale.set(k * (los() < 0.5 ? -1 : 1), k * 0.7);
      sp.tint = RYS.przod.mgla; sp.position.set(los() * SZER, los() * WYS); sp.v = 6 + los() * 10; sp.faza = los() * 6.28;
      przodC.addChild(sp); przodRzeczy.push(sp);
    }
    const mc = document.createElement('canvas'); mc.width = 256; mc.height = 144; const mg = mc.getContext('2d');
    const gr = mg.createRadialGradient(128, 72, 20, 128, 72, 150); gr.addColorStop(0, 'rgba(255,255,255,0.15)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.3)'); gr.addColorStop(0.75, 'rgba(255,255,255,1)');
    mg.setTransform(1, 0, 0, 144 / 256 * 1.25, 0, 72 - 72 * 144 / 256 * 1.25); mg.fillStyle = gr; mg.fillRect(0, -200, 256, 600);
    maskaPrzodu.texture = P.Texture.from(mc); przodC.mask = maskaPrzodu;
  }
  // v290 (plan 7.1, Ati 4 XII 19:21): ciemny pierwszy plan 2.5D przy dolnym brzegu ekranu (gałęzie i paprocie, trzciny, gruz z cierniami).
  // Przesuwa się 1,6 raza szybciej niż ziemia, więc obraz ma głębię. Obraz jest sklejony z lustrem, żeby powtarzał się bez szwu.
  // audyt_v348 (01_Polana Paczka 2.5 #2): unoszące się iskry/popiół na warstwie pierwszego planu (paralaksa 1.15x) + subtelna winieta z ciemnych gałęzi w rogach ekranu
  const przodIskry = [];
  if (RYS.przod.iskry) for (let i = 0; i < 12; i++) {   // E0.3am: przód z rozdziału (rysunek.przod)
    const sp = new P.Sprite(texIskraOgnia); sp.anchor.set(0.5); sp.blendMode = P.BLEND_MODES.ADD;   // v620: było miękkie kółko, które wyglądało jak rozmyta plama
    sp.tint = i % 3 === 0 ? 0xffb860 : i % 3 === 1 ? 0xff7a30 : 0xc8b8a8;
    const odKociolka = i % 3 === 0;
    sp.bx = OGNISKO.x + (odKociolka ? 118 : 0) + (Math.random() - 0.5) * 260;
    sp.by = OGNISKO.y + (odKociolka ? -58 : 0) + (Math.random() - 0.5) * 180;
    sp.position.set(sp.bx, sp.by);
    sp.vy = 18 + Math.random() * 26; sp.vx = -8 - Math.random() * 14; sp.faza = Math.random() * 6.28; sp.life = Math.random();
    { const w = 0.35 + Math.random() * 0.3; sp.scale.set(w, w * 0.9); }
    przodC.addChild(sp); przodIskry.push(sp);
  }
  const winietaGalezi = new P.Graphics();
  try { winietaGalezi.filters = [new P.BlurFilter(3, 1)]; } catch (e) { /* */ }
  function rysujWinieteGalezi() {
    winietaGalezi.clear();
    if (!RYS.przod.winieta || lekko) return;
    const s = Math.min(vw, vh);
    const rog = (x0, y0, sx, sy) => {
      winietaGalezi.beginFill(0x060708, 0.42);
      winietaGalezi.drawPolygon([x0, y0, x0 + sx * s * 0.28, y0, x0 + sx * s * 0.14, y0 + sy * s * 0.08, x0 + sx * s * 0.06, y0 + sy * s * 0.22, x0, y0 + sy * s * 0.30]);
      winietaGalezi.endFill();
      winietaGalezi.lineStyle(Math.max(3, s * 0.008), 0x050607, 0.52);
      winietaGalezi.moveTo(x0, y0 + sy * s * 0.04); winietaGalezi.lineTo(x0 + sx * s * 0.16, y0 + sy * s * 0.11); winietaGalezi.lineTo(x0 + sx * s * 0.23, y0 + sy * s * 0.06);
      winietaGalezi.moveTo(x0 + sx * s * 0.08, y0 + sy * s * 0.07); winietaGalezi.lineTo(x0 + sx * s * 0.13, y0 + sy * s * 0.18);
      winietaGalezi.lineStyle(0);
    };
    rog(0, 0, 1, 1); rog(vw, 0, -1, 1); rog(0, vh, 1, -1); rog(vw, vh, -1, -1);
  }
  const paral = obrazyVfx.paralaksa && !new URLSearchParams(location.search).has('bezobrobki') ? new P.TilingSprite(P.Texture.from(obrazyVfx.paralaksa), 100, 100) : null;
  if (paral) { paral.alpha = 0.72; paral.tint = 0x8e909c; }   // głębia 2.5D: pierwszy plan ciemniejszy, nie walczy o uwagę ze środkiem
  const klimatC = new P.Container(); if (KLIMAT && paral) paral.tint = 0x34363e;   // v844: gałęzie na rogach
  scena.addChild(swiat, ciemnosc, nad, przodC, maskaPrzodu, ...(paral ? [paral] : []), winietaGalezi, klimatC, ekran);
  if (typeof window !== 'undefined') window.__edytorRef = { budowle, drzewa, ozdobyS, brukC, droga, ziemia, wodaG, ciemnosc, obrazyKurhanu, R, VT, ozdoby, aktorzy };   // v527: edytor na żywo (F8) sięga po pocięte budowle, drzewa, bruk i ciemność; v529: też tekstury do katalogu „Dodaj”


  // ---------- rozmiar i kamera ----------
  let vw = 1, vh = 1, zoom = 1;
  // plan naprawczy 3.2: kółko myszy przybliża i oddala kamerę (0,85–1,9; v514 Sal: „bardziej przybliżyć”, było do 1,35; v797 Sal: „za blisko, niewyraźne się robi”: najwyżej 1,4), płynnie
  const BLISKO = 1.25;   // v888 (rada Atiego od Sala): bliżej stare malunki się rozmywają; było 1,4
  let kolko = 1, kolkoCel = 1; try { kolkoCel = kolko = Math.min(BLISKO, Math.max(0.85, +localStorage.getItem('noc-kolko') || 1)); } catch (e) { /* */ }
  if (typeof addEventListener !== 'undefined') addEventListener('wheel', e => { if (!(e.target instanceof HTMLCanvasElement)) return; kolkoCel = Math.min(BLISKO, Math.max(0.85, kolkoCel * (e.deltaY > 0 ? 0.93 : 1.075))); try { localStorage.setItem('noc-kolko', kolkoCel.toFixed(3)); } catch (er) { /* */ } }, { passive: true });
  const kam = { x: OGNISKO.x, y: OGNISKO.y, gotowa: false };
  function rozmiar() {
    vw = innerWidth; vh = innerHeight;
    renderer.resize(vw, vh);
    zoom = window.__oddal || ogr(Math.min(vw, vh) / 560, 0.5, 1.05);     // na telefonie w pionie widać około 560 jednostek wszerz; v180 (Patryk: na pełnym ekranie za blisko): najwyżej 1,05, było 1,4
    { const pg = typeof location !== 'undefined' && Number(new URLSearchParams(location.search).get('podglad')); if (pg) zoom = pg; }   // do testów: ?podglad=0.4 pokazuje całą mapę
    if (ciemnoscRT) ciemnoscRT.destroy(true);
    ciemnoscRT = P.RenderTexture.create({ width: vw, height: vh, resolution: renderer.resolution * 0.5 });
    ciemnosc.texture = ciemnoscRT;
    kreski.width = vw; kreski.height = vh; kreski.tileScale.set(1 / (renderer.resolution * 0.5));
    kreski.visible = !lekko;
    if (winieta.texture && winieta.texture !== P.Texture.EMPTY) winieta.texture.destroy(true);
    winieta.texture = tx(O.winieta(Math.min(vw, 900), Math.min(vh, 900))); winieta.width = vw; winieta.height = vh;
    winieta.visible = !lekko;
    rysujWinieteGalezi();
  }
  rozmiar();

  const ekranNaSwiat = (px, py) => ({ x: (px - swiat.x) / swiat.scale.x, y: (py - swiat.y) / swiat.scale.y });
  const swiatNaEkran = (x, y) => ({ x: swiat.x + x * swiat.scale.x, y: swiat.y + y * swiat.scale.y });

  // ---------- krótkie animacje: padające ciała, błyski cięć, kurz i oddech ----------
  const padajace = [], ciecia = [], obloczki = [], pioruny = [], kropleWody = [], iskryKlatwy = [], zarOgnia = [];
  const jestGuslarz = (w) => w === 'wiedzma' && RYS.wiedzmaGuslarz && !!NOWY_BOH.guslarz;
  function nowyPadajacy(s) {
    const typ = WROGOWIE[s.wrog], fw = filmW[s.wrog];
    if (jestGuslarz(s.wrog)) return { s, gus: true, t: 0, czas: 1.4, gasnie: -1 };   // v466/v469: Guślarz pada sam, bez filmu śmierci wiedźmy
    if (fw) return { s, fw, ciezki: !!typ.ciezki, dir: -s.sx, t: 0, czas: s.przeciety ? (typ.ciezki ? 0.65 : 0.42) : fw.smierc, gasnie: -1, kon: null };
    return { s, at: atlasy[s.wrog] || atlasy.ghul, sk: typ.skala, ciezki: !!typ.ciezki, dir: -s.sx, wiersz: s.sx < 0 ? 1 : 0, t: 0, czas: typ.ciezki ? 0.65 : 0.42, gasnie: -1, kon: null };
  }
  // Ciało leży jako zwykły obraz w pełnej ostrości (tekstura śladów ma połowę rozdzielczości).
  const trupy = [];
  // Ciała wsiąkają w ziemię: po WSIAKA s ciemnieją, spłaszczają się i znikają przez 5 s. Krew zostaje w śladach
  // (Patryk, 27 XI: pod koniec nocy polana była dywanem trupów — „tak niech wsiąkają”).
  const WSIAKA = 40, WSIAKA_DL = 5;
  function zostaw(lista) {
    for (const k of lista) {
      const sp = new P.Sprite(k.tex); sp.anchor.set(k.ax, k.ay); sp.position.set(k.x, k.y); sp.rotation = k.rot; sp.scale.set(k.sx, k.sy);
      sp.tint = RYS.trup * 0x010101;   // v195: ciało w cieniu, nie jaśniejsze od żywych (topielce leżały prawie białe)
      trupyC.addChild(sp); trupy.push({ sp, k, od: czas });
    }
    // audyt_v348 (01_Polana Paczka 3): optymalizacja 3. fali (Horda) — niższe limity zwłok, cząsteczek i plam krwi
    let nad = trupy.length - 18;
    for (const t of trupy) { if (nad <= 0) break; if (t.k.znika >= 1e7) continue; if (czas - t.od < (t.k.znika || WSIAKA)) { t.k.znika = Math.max(0, czas - t.od); } nad--; }
  }
  function obloczek(x, y, vx, vy, r0, r1, czas, alfa, kolor, ziemia, mieki) { if (obloczki.length < 45) obloczki.push({ x, y, vx, vy, r0, r1, t: 0, czas, alfa, kolor, ziemia, mieki }); }
  // v736 (plan animacji, krok 3): spod stóp potwora, gdy bierze zamach (faza 1, trochę) i gdy się rzuca (faza 2, za siebie). Na Bagnie błoto, w wodzie bryzgi, gdzie indziej pył i grudki ziemi
  function spodStop(e, typ, faza) {
    const moc = (typ.boss ? 1.25 : typ.ciezki ? 1.5 : typ.pocisk ? 0.55 : 1) * (faza === 2 ? 1 : 0.6), mokro = !!WODA && glebia(e.x, e.y) > 0, tyl = (e.kat || 0) + Math.PI, r = e.promien * 0.6;
    if (typ.pocisk && faza === 2) return;
    if (mokro) pierscienie.push({ x: e.x, y: e.y, r0: e.promien * 0.8, r1: e.promien * (2 + moc), t: 0, czas: 0.45, kolor: 0x9fb4a8, gr: 1.6, alfa: 0.5, ziemia: true });
    else if (obloczki.length < 34) for (let i = 0, n = Math.round(4 * moc) + 1; i < n; i++) { const a = faza === 2 ? tyl + losuj(-0.7, 0.7) : losuj(0, TAU), v = losuj(15, 90) * moc, rr = r * losuj(0.4, 1.8); obloczek(e.x + Math.cos(a) * rr + losuj(-6, 6), e.y + Math.sin(a) * rr * PERSP + losuj(-1, 5), Math.cos(a) * v, Math.sin(a) * v * PERSP - 6, 3, losuj(12, 20) * Math.min(1.5, moc), losuj(0.45, 0.8), (WODA ? 0.42 : 0.55) * Math.min(1.3, moc), WODA ? 0x5a4c36 : 0x9c9079, true, true); }
    if (strzepy.length < 60) for (let i = 0, n = Math.round((mokro ? 9 : WODA ? 8 : 6) * moc); i < n; i++) { const a = faza === 2 ? tyl + losuj(-0.8, 0.8) : losuj(0, TAU), v = losuj(20, 85) * moc;
      strzepy.push({ x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r * PERSP, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * PERSP, vz: losuj(45, 130) * Math.min(1.3, moc), r: losuj(0, TAU), vr: losuj(-9, 9), w: losuj(2, mokro ? 3 : 4.6), h: losuj(1.7, 3.2), kol: mokro ? 0x8fa59a : WODA ? (i % 2 ? 0x33291c : 0x4a3d29) : (i % 2 ? 0x5a4830 : 0x7d6a4c), t: 0, czas: losuj(0.45, 0.8) }); }
  }
  function kurz(x, y, kat, ile, moc = 1) {
    for (let i = 0; i < ile; i++) {
      const a = kat + losuj(-0.6, 0.6), v = losuj(20, 60) * moc;
      obloczek(x + losuj(-6, 6), y + losuj(-3, 3), Math.cos(a) * v, Math.sin(a) * v * PERSP, 3, losuj(9, 15) * moc, losuj(0.35, 0.55), 0.32 * Math.min(1.4, moc), 0x8a7f6c, true);
    }
  }

  // v593: zapiera się nogą: z tyłu za bohaterem but wbija się w grunt (bryzg błota albo wody i dwa głębsze ślady). kat: kierunek do wroga
  function zapora(b, kat, moc) {
    const kc = Math.cos(kat), ks = Math.sin(kat), x = b.x - kc * 15, y = b.y - ks * 9 + 1;
    if (WODA && glebia(b.x, b.y) > 0) { for (let i = 0; i < 5; i++) obloczek(x + losuj(-7, 7), y, -kc * losuj(20, 80) + losuj(-20, 20), -losuj(35, 80), 2, losuj(5, 9), losuj(0.3, 0.45), 0.5, 0x7a8a7c, false); return; }
    kurz(x, y, kat + Math.PI, Math.round(4 * moc) + 1, 1.05); for (let i = 0; i < 4; i++) strzepy.push({ x, y, z: 1, vx: -kc * losuj(30, 110) * moc + losuj(-25, 25), vy: (-ks * losuj(30, 90) * moc + losuj(-15, 15)) * PERSP, vz: losuj(70, 150), r: losuj(0, TAU), vr: losuj(-9, 9), w: losuj(2, 4), h: losuj(1.4, 2.6), kol: [0x3a2f24, 0x2a221a, 0x4c3e2e][i % 3], t: 0, czas: losuj(0.5, 0.9) });
    if (sladyButowG && !b.wChacie) for (const m of [-1, 1]) sladyButow.push({ x: b.x - kc * (m < 0 ? 15 : -9) - ks * 4 * m, y: b.y - ks * (m < 0 ? 9 : -5) + 1, kat, t: 0, w: m < 0 ? 1.5 : 1.2 });
  }

  // ---------- ślady na ziemi (krew, ciała, cienie drzew) ----------
  const KALUZE = ['kaluza_a', 'kaluza_b', 'kaluza_c', 'kaluza_d'];
  const BRYZGI = ['bryzg_a', 'bryzg_b', 'bryzg_c', 'bryzg_d', 'bryzg_e', 'bryzg_f', 'bryzg_g', 'bryzg_h'];
  // v695 (nagranie Sala 24 XII): po pięciu falach plac pod kamieniem był czerwonym dywanem i ginął na nim Wędrowiec. W jednym miejscu zostają na stałe
  // najwyżej dwie zaschnięte plamy, reszta wsiąka do końca; plama spychana przez nowe zasycha, zamiast zostać świeża na zawsze
  const krewGesto = new Map(), KREW_POLE = [130, 85], KREW_W_POLU = 2, KREW_SUCHA = 0.45;
  function zostajeKrew(x, y, waga) { const k = Math.floor(x / KREW_POLE[0]) + ',' + Math.floor(y / KREW_POLE[1]), n = krewGesto.get(k) || 0; if (n >= KREW_W_POLU) return false; krewGesto.set(k, n + waga); return true; }
  function swiezaKrew(sp, x, y) { if (sp.parent) sp.parent.removeChild(sp); krewC.addChild(sp); krewZ.push({ sp, od: czas, zostaje: zostajeKrew(x, y, Math.min(1, sp.width / 70)), a0: sp.alpha, sx: sp.scale.x, sy: sp.scale.y, woda: WODA && glebia(x, y) > 0 }); }
  const KREW_SWIEZA = 2, KREW_WSIAKA = 20, KREW_MAX = 80;   // audyt_v348 (Paczka 3): optymalizacja Hordy (było 260)
  function krewWsiaka() {
    if (!krewZ.length) return;
    let wsiakla = null, nad = krewZ.length - KREW_MAX;
    for (let i = 0; i < krewZ.length; i++) {
      const z = krewZ[i], wiek = czas - z.od, sp = z.sp;
      const nadmiar = nad-- > 0, k = nadmiar ? 1 : Math.max(0, Math.min(1, (wiek - KREW_SWIEZA) / (KREW_WSIAKA - KREW_SWIEZA))), q = k * k * (3 - 2 * k);
      if (z.woda) { sp.alpha = z.a0 * (1 - q); sp.scale.set(z.sx * (1 + 0.5 * q), z.sy * (1 + 0.5 * q)); }
      else {
        sp.alpha = z.a0 * (1 - (z.zostaje ? 1 - KREW_SUCHA : 1) * q);
        const r = Math.round(255 - 135 * q), g = Math.round(255 - 165 * q), b = Math.round(255 - 170 * q);   // ku brązowi zaschniętej krwi
        sp.tint = (r << 16) | (g << 8) | b;
      }
      if (wiek >= KREW_WSIAKA || nadmiar) { if (!z.woda && z.zostaje) (wsiakla || (wsiakla = new P.Container())).addChild(sp); else sp.destroy(); z.koniec = true; }
    }
    if (wsiakla) { renderer.render(wsiakla, { renderTexture: sladyRT, clear: false }); wsiakla.destroy({ children: true }); }
    for (let i = krewZ.length - 1; i >= 0; i--) if (krewZ[i].koniec) krewZ.splice(i, 1);
  }
  const dzwiekiRys = [];   // v318: dźwięki z miejsc bez dostępu do gry, oddawane w klatce do gra.zdarzenia
  function dorysujSlady(lista) {
    if (!lista.length) return;
    const c = new P.Container();
    for (const s of lista) {
      if (s.typ === 'cialo' && s.pada) { padajace.push(nowyPadajacy(s));                // najpierw upadek, ślad później
        // v306 (gify Atiego): z ciała ulatuje duch; wędrowiec znika w fioletowym wirze
        if (s.wrog === 'wedrowiec') dzwiekiRys.push({ typ: 'probka', n: 'wir-wedrowca', glos: 0.85, odstep: 3 });   // v318
        if (s.wrog === 'wedrowiec') vfx('vfx-wir-wedrowca-anim', s.x, s.y - 60, { szer: 260, czas: 1.6, fps: 10, add: false, alfa: 0.9 });
        else vfx('vfx-smierc-potwora-anim', s.x, s.y - 45, { szer: WROGOWIE[s.wrog] && WROGOWIE[s.wrog].ciezki ? 240 : 180, czas: 0.8, fps: 10, add: false, alfa: 0.9 });   // v320: popiół i iskry (gif Atiego)
        if (s.wrog !== 'wedrowiec') vfx('duch-ulatuje', s.x, s.y - 70, { szer: WROGOWIE[s.wrog] && WROGOWIE[s.wrog].ciezki ? 150 : 110, czas: 1.1, alfa: 0.55 });
        continue; }
      if (s.typ === 'cialo' && jestGuslarz(s.wrog)) continue;            // v466: po Guślarzu zostaje tylko krew
      if (s.typ === 'cialo' && filmW[s.wrog]) {
        const fw = filmW[s.wrog], k = fw.k[fw.anim.trup[0]], sp = new P.Sprite(k.t); sp.anchor.set(k.ax, k.ay);
        const sk = fw.skala * (fw.kaluza || 1); sp.position.set(s.x, s.y); sp.scale.set(sk * (s.sx === fw.patrzy ? 1 : -1), sk); c.addChild(sp);
      } else if (s.typ === 'cialo') {
        const at = atlasy[s.wrog] || atlasy.ghul, w = at.wzor, sk = (s.wrog === 'kolos' ? 2.3 : 1.25) / O.PX;
        const sp = new P.Sprite(at.martwy); sp.anchor.set(w.ox / w.w, w.oy / w.h);
        sp.position.set(s.x, s.y); sp.rotation = s.obrot; sp.scale.set(sk * s.sx, sk); c.addChild(sp);
      } else if (R && (s.typ === 'kaluza' || (s.typ === 'kropla' && (s.r || 2) >= 1))) {
        // krew z arkusza Przemka: kałuża pod trupem, rozbryzg tam, gdzie spadła kropla (spłaszczony jak ziemia)
        const kal = s.typ === 'kaluza', n = kal ? (s.duza ? KALUZE : BRYZGI)[(Math.random() * 4) | 0] : BRYZGI[(Math.random() * BRYZGI.length) | 0];
        const szer = kal ? (s.duza ? losuj(70, 95) : losuj(38, 52)) : s.r * losuj(5, 8);
        const sp = rysunek(n, s.x, s.y, szer, Math.random() < 0.5);
        if (!kal) { sp.rotation = losuj(-0.5, 0.5); sp.scale.y *= 0.7; }
        sp.alpha = kal ? 0.92 : losuj(0.7, 0.9); swiezaKrew(sp, s.x, s.y);
      } else if (s.typ === 'kaluza' || s.typ === 'kropla') {
        const n = s.typ === 'kaluza' ? (s.duza ? 7 : 3) : 1, roz = s.typ === 'kaluza' ? 1 : 0.3;
        for (let i = 0; i < n; i++) {
          const sp = new P.Sprite(T.krew[(Math.random() * 3) | 0]); sp.anchor.set(0.5);
          sp.position.set(s.x + losuj(-14, 14) * roz, s.y + losuj(-7, 7) * roz);
          const r = s.typ === 'kaluza' ? losuj(4, 13) : (s.r || 2) * losuj(0.8, 1.4);
          sp.width = r * 2; sp.height = r * losuj(1.1, 1.5); sp.rotation = losuj(0, Math.PI); sp.alpha = losuj(0.4, 0.75);
          swiezaKrew(sp, s.x, s.y);
        }
      } else if (s.typ === 'wielokat') {                                 // v188: cień pod pomostem chaty wiedźmy, rozmyty
        const g = new P.Graphics(); g.beginFill(0x000000, s.alfa); g.drawPolygon(s.pkt); g.endFill();
        try { g.filters = [new P.BlurFilter(s.rozmycie || 14, 3)]; } catch (e) { /* bez rozmycia */ }
        c.addChild(g);
      } else if (s.typ === 'cien') {
        const sp = new P.Sprite(T.cien); sp.anchor.set(0.5); sp.position.set(s.x, s.y); sp.width = s.w; sp.height = s.h; sp.alpha = s.alfa || 1; c.addChild(sp);
      }
    }
    renderer.render(c, { renderTexture: sladyRT, clear: false });
    c.destroy({ children: true });
    lista.length = 0;
  }
  const blyski = [], vfxL = []; let czasRys = 0;            // iskry i rozbryzgi z arkusza (etap B, niżej)
  function wyczysc() {
    padajace.length = 0; ciecia.length = 0; obloczki.length = 0; smugiKlL.length = 0; kropleWody.length = 0; iskryKlatwy.length = 0; pioruny.length = 0; bossTrup = null;
    for (const f of blyski) f.sp.destroy(); blyski.length = 0;
    for (const f of vfxL) f.c.destroy({ children: true }); vfxL.length = 0;
    for (const t of trupy) t.sp.destroy(); trupy.length = 0;
    for (const z of krewZ) z.sp.destroy(); krewZ.length = 0; krewGesto.clear();
    renderer.render(new P.Container(), { renderTexture: sladyRT, clear: true });
    const CI = RYS.cienie;   // E0.3ak: cienie przy ziemi z rozdziału
    dorysujSlady(DRZEWA.map(d => ({ typ: 'cien', x: d.x + 14, y: d.y + 3, w: d.h * CI.drzewa.w, h: d.h * CI.drzewa.h, alfa: CI.drzewa.alfa })));   // v225: Kurhan, szersze korony i korzenie
    // v188 (Antigravity przez Patryka: „osadzić” rzeczy w ziemi): ciasny, ciemny cień kontaktowy tuż przy podstawie pni, beczek,
    // drewna, totemów i pali; na bagnie cień pomostu na wodzie, cień pod kładkami i mokra ciemna plama przy każdym słupie chaty.
    const kont = [];
    // v227 (Patryk: „drzewa latają w powietrzu”): drzewa Kurhanu mają szeroko rozłożone korzenie, więc ciemna plama leży pod całym
    // splotem korzeni (od podstawy pnia w dół), dwie warstwy jedna na drugiej, a nie tylko kółko przy pniu.
    for (const d of DRZEWA) if (CI.korzenie && /^kd_/.test(d.rys)) kont.push({ typ: 'cien', x: d.x, y: d.y - d.h * 0.05, w: d.h * 0.62, h: d.h * 0.2, alfa: 1 },
      { typ: 'cien', x: d.x, y: d.y - d.h * 0.05, w: d.h * 0.42, h: d.h * 0.13, alfa: 1 }, { typ: 'cien', x: d.x, y: d.y - d.h * 0.06, w: d.h * 0.2, h: d.h * 0.07, alfa: 1 });
    for (const d of DRZEWA) {
      const p = CI.korzenie && /^kd_/.test(d.rys) ? d.h * 0.1 : d.promien || 15;
      // audyt_v348 (02_Bagno Paczka 1 #3): na Bagnie mocniejszy ciemny cień kontaktowy AO u podstawy drzew na brzegu wyspy (rozdzialy/*.js: cienie.podDrzewem)
      const cz = d.czern ?? 1; for (const [dx, dy, w, h] of CI.podDrzewem) kont.push({ typ: 'cien', x: d.x + dx, y: d.y + dy, w: p * w, h: p * h, alfa: cz });
      if (d.nowaNasada || (RYS.noweDrzewa && RYS.noweDrzewa.length && !d.niski && d.promien > 0)) {   // v500: AO pod korzeniami wszystkich nowych drzew Bagna; v492: szeroki, miękki AO pod rozłożonymi korzeniami nowych drzew przy wejściu
        kont.push({ typ: 'cien', x: d.x, y: d.y - 2, w: d.h * 0.72, h: d.h * 0.2, alfa: 0.5 * cz },   // v586: pnie Sala są smuklejsze niż stare rozłożyste korzenie, więc i cień węższy (stary zostawał czarną kreską obok pnia)
          { typ: 'cien', x: d.x, y: d.y - 1, w: d.h * 0.46, h: d.h * 0.13, alfa: 0.7 * cz });
      }
    }
    // audyt_v348 (01_Polana Paczka 2.5 #5 + 02_Bagno Paczka 1 #3): mocniejszy wielowarstwowy cień kontaktowy (AO) pod beczkami i stosem polan
    for (const r of RZECZY) if (r.szer) {
      for (const [dx, dy, w, h, alfa] of CI.podRzecza) kont.push({ typ: 'cien', x: r.x + dx, y: r.y + dy, w: r.szer * w, h: r.szer * h, alfa });
    }
    // v525 (Sal: „lewitująca kłoda”): pod kłodą 4 nachodzące na siebie spłaszczone cienie wzdłuż całej ukośnej osi pnia
    // (te same punkty osi co KLODY w swiat.js: t 0,15 / 0,45 / 0,75 / 0,95, przesunięte 5 j. w dół)
    for (const d of DRZEWA) if (d.rys === 'kloda' && ROZDZIAL.id === 'bagno') { const k = d.h / (209 * 0.943), sx = d.lustro ? -1 : 1;
      for (const t of [0.15, 0.45, 0.75, 0.95]) { const px = 45 + 190 * t - 52.5, py = 180 - 95 * t - 197;
        kont.push({ typ: 'cien', x: d.x + sx * px * k, y: d.y + py * k + 5, w: d.h * 0.42, h: d.h * 0.13, alfa: 0.95 }, { typ: 'cien', x: d.x + sx * px * k, y: d.y + py * k + 4, w: d.h * 0.24, h: d.h * 0.07, alfa: 1 }); } }
    for (const t of TOTEMY) if (!t.wzorzec) kont.push({ typ: 'cien', x: t.x + 2, y: t.y + 2, w: (t.promien || 20) * 2.8, h: (t.promien || 20) * 0.9, alfa: 1 });
    for (const l of LATARNIE) kont.push({ typ: 'cien', x: l.x + 1, y: l.y + 2, w: 30, h: 10, alfa: 1 });
    if (CHATA_WIEDZMY) {   // E0.3ak: chata wiedźmy jest tylko tam, gdzie rozdział ją ma (dziś Bagno)
      const cw = CHATA_WIEDZMY;
      if (!cw.wz) kont.push({ typ: 'wielokat', pkt: cw.pod.flatMap(q => [q.x + 6, q.y + 26]), alfa: 0.55, rozmycie: 26 });   // v193: mocniejszy cień pod pomostem
      for (const l of cw.slupy) kont.push({ typ: 'cien', x: l.x + 2, y: l.y + 3, w: 34, h: 12, alfa: 1 }, { typ: 'cien', x: l.x + 4, y: l.y + 4, w: 22, h: 7, alfa: 1 });
    }
    dorysujSlady(kont);
  }
  wyczysc();

  // ---------- iskry i rozbryzgi z arkusza Przemka (etap B) ----------
  smugiC = zrobSmugiCiec(P, blyskiC, vfxZiemia, { renderer, scena: aktorzy, woda: (x, y) => !!WODA && glebia(x, y) > 0, pyl: (x, y, kat, mokro) => {   // v747: po uderzeniu kurz rozchodzi się od pęknięcia, a w wodzie kręgi i krople
    if (!mokro) { for (let i = 0; i < 7; i++) kurz(x + losuj(-46, 46), y + losuj(-14, 18), losuj(0, TAU), 1, 1.5); return; }
    for (const [r0, r1, czas] of [[16, 96, 0.6], [6, 60, 0.8]]) pierscienie.push({ x, y, r0, r1, t: 0, czas, kolor: 0x9fb4a8, gr: 1.8, alfa: 0.5, ziemia: true });
    for (let i = 0; i < 16 && strzepy.length < 60; i++) { const a = losuj(0, TAU), v = losuj(40, 150); strzepy.push({ x, y, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * PERSP, vz: losuj(90, 210), r: losuj(0, TAU), vr: losuj(-9, 9), w: losuj(2, 3.2), h: losuj(1.7, 2.6), kol: 0x8fa59a, t: 0, czas: losuj(0.5, 0.9) }); }
  } });
  efUm = zrobEfektyUm(P, blyskiC, vfxZiemia, (x, y, t) => obloczek(x + losuj(-4, 4), y - 2, losuj(-9, 9), losuj(-46, -24), 4, losuj(12, 22), losuj(0.7, 1.3), t < 1 ? 0.5 : 0.34, t < 0.5 ? 0x1c1210 : 0x0c090b, false));   // v681
  // Rysunki kierunkowe lecą w prawo do góry z lewego dolnego rogu, więc obracamy je o kat + 45°.
  function blysk(n, x, y, kat, szer, czas, nadCiemnoscia) {
    if (!R || !R[n]) return;
    const sp = rysunek(n, x, y, szer, false);
    if (kat != null) { sp.anchor.set(0.12, 0.88); sp.rotation = kat + Math.PI / 4; } else sp.rotation = losuj(0, TAU);
    if (nadCiemnoscia) { sp.blendMode = P.BLEND_MODES.ADD; blyskiC.addChild(sp); } else { sp.zIndex = y + 60; aktorzy.addChild(sp); }
    blyski.push({ sp, t: 0, czas, k: sp.scale.x });
  }
  function ruszBlyski(dt) {
    for (let i = blyski.length - 1; i >= 0; i--) {
      const f = blyski[i]; f.t += dt; const q = f.t / f.czas;
      if (q >= 1) { f.sp.destroy(); blyski.splice(i, 1); continue; }
      const k = f.k * (0.7 + 0.45 * Math.sqrt(q)); f.sp.scale.set(k, Math.abs(k)); f.sp.alpha = q < 0.4 ? 1 : 1 - (q - 0.4) / 0.6;
    }
  }
  // ---------- v289: efekty z gifów Gemini (Ati, 4 XII 20:03, plan 3.7, 3.13–3.15, 3.17) ----------
  // Arkusz „-anim” to 8 klatek w jednym rzędzie; zwykły obraz to jedna klatka. vfx() puszcza efekt raz (albo w pętli przez czas),
  // vfxStaly() daje obraz na tę jedną klatkę (telegrafy i krąg pod stopami), chowany na początku następnej.
  function vfx(n, x, y, o = {}) {   // o: szer, czas, fps (pętla), ziemia (spłaszczony), kat, flip, add, gdzie ('nad' | 'ziemia' | 'aktorzy'), za (podąża za), alfa, rosnie
    const T = VT[n]; if (!T) return null;
    const c = new P.Container(), sp = new P.Sprite(T[0]); sp.anchor.set(o.ax ?? 0.5, o.ay ?? 0.5);
    const k = (o.szer || 150) / T[0].width;
    if (o.cien) { const cs = new P.Sprite(TEX_CIEN); cs.anchor.set(0.5); cs.width = (o.szer || 150) * o.cien; cs.height = cs.width * 0.32; cs.alpha = 0.75; cs.y = T[0].height * k * ((o.ay ?? 0.5) > 0.5 ? 0.02 : 0.4); c.addChild(cs); }   // głębia 2.5D: zwierzę ma cień przy łapach
    c.addChild(sp); sp.scale.set(k * (o.flip ? -1 : 1), k * (o.flipY ? -1 : 1)); if (o.kat != null) sp.rotation = o.kat;
    if (o.ziemia) c.scale.y = PERSP;
    if (o.add !== false) sp.blendMode = P.BLEND_MODES.ADD; if (o.barwa) sp.tint = o.barwa;
    (o.gdzie === 'ziemia' ? vfxZiemia : o.gdzie === 'aktorzy' ? aktorzy : blyskiC).addChild(c);
    c.position.set(x, y); const f = { c, sp, n, t: 0, czas: o.czas || 0.5, fps: o.fps || 0, za: o.za || null, vx: o.vx || 0, vy: o.vy || 0, wej: o.wej, fadeOut: o.fadeOut || 0, dy: o.dy || 0, alfa: o.alfa ?? 1, rosnie: o.rosnie || 0, k, obrot: o.obrot || 0 };
    vfxL.push(f); ruszJedenVfx(f, 0); return f;
  }
  function ruszJedenVfx(f, dt) {
    f.t += dt; const q = f.t / f.czas, T = VT[f.n];
    f.sp.texture = T[f.fps ? Math.floor(f.t * f.fps) % T.length : Math.min(T.length - 1, Math.floor(q * T.length))];
    if (f.za) { f.c.position.set(f.za.x, f.za.y + f.dy); if (f.c.parent === aktorzy) f.c.zIndex = f.za.y + 3; }
    else if (f.vx || f.vy) { f.c.x += f.vx * dt; f.c.y += f.vy * dt; if (f.c.parent === aktorzy) f.c.zIndex = f.c.y; }   // v307: zwierzęta idą przez ekran
    if (f.obrot) f.sp.rotation += f.obrot * dt;
    const wej = f.rosnie ? Math.min(1, f.t / f.rosnie) : f.wej ? Math.min(1, f.t / f.wej) : 1;
    const wyj = f.fadeOut ? Math.min(1, Math.max(0, (f.czas - f.t) / f.fadeOut)) : (f.fps ? Math.min(1, (f.czas - f.t) / 0.3) : q < 0.6 ? 1 : (1 - q) / 0.4);
    f.c.alpha = f.alfa * Math.max(0, Math.min(wej * 1.5, wyj)); if (f.rosnie) f.sp.scale.y = f.k * (0.2 + 0.8 * wej);
    return q >= 1;
  }
  // v707 (pomysł 2, Sal: „możesz lecieć z punktem 2”): zanim wyjdą dłonie, ziemia pęka: najpierw cienka rysa, potem się rozchodzi; gdy ręce puszczą, zapada się z powrotem
  const SZCZELINA = { wyjscie: 0.26, zamyka: 0.45 }, szczelinyReki = [], TX_SZCZELINY = P.Texture.from(new URL('../grafika/reka-szczelina.webp', import.meta.url).href);
  function pekaZiemia(x, y, szer, dl, reka) {
    const sp = new P.Sprite(TX_SZCZELINY); sp.anchor.set(0.5, 0.5); sp.position.set(x, y); sp.alpha = 0; sp.rotation = losuj(-0.09, 0.09); vfxZiemia.addChild(sp);
    szczelinyReki.push({ sp, x, y, szer, dl, t: 0, k: szer / 420 * (Math.random() < 0.5 ? -1 : 1), reka, wyszla: false });
  }
  function ruszSzczeliny(dt) {
    for (let i = szczelinyReki.length - 1; i >= 0; i--) {
      const s = szczelinyReki[i], S = SZCZELINA; s.t += dt; const a = Math.min(1, s.t / (S.wyjscie * 0.5)), b = Math.min(1, Math.max(0, (s.t - S.wyjscie * 0.45) / (S.wyjscie * 0.55))), z = Math.min(1, Math.max(0, (s.t - s.dl) / S.zamyka));
      s.sp.scale.set(s.k * (0.25 + 0.75 * a) * (1 - 0.15 * z), Math.abs(s.k) * (0.14 + 0.86 * b * b) * (1 - 0.8 * z)); s.sp.alpha = Math.min(1, a * 2) * (1 - z * z);
      if (!s.wyszla && s.t < S.wyjscie) { s.sp.x = s.x + losuj(-1.2, 1.2); if (Math.random() < dt * 26) kurz(s.x + losuj(-0.4, 0.4) * s.szer, s.y + losuj(-4, 4), -Math.PI / 2 + losuj(-0.8, 0.8), 1, 0.9); }
      if (!s.wyszla && s.t >= S.wyjscie) { s.wyszla = true; s.sp.x = s.x; for (let j = 0; j < 7; j++) kurz(s.x + losuj(-0.35, 0.35) * s.szer, s.y + losuj(-5, 5), -Math.PI / 2 + losuj(-1.1, 1.1), 1, 1.7); s.reka(); }
      if (z >= 1) { s.sp.destroy(); szczelinyReki.splice(i, 1); }
    }
  }
  function ruszVfx(dt) { ruszSzczeliny(dt); for (let i = vfxL.length - 1; i >= 0; i--) if (ruszJedenVfx(vfxL[i], dt)) { vfxL[i].c.destroy({ children: true }); vfxL.splice(i, 1); } }
  const vfxPule = {};
  function vfxStaly(n, rodzic) {
    if (!VT[n]) return null; const p = vfxPule[n + (rodzic === vfxZiemia ? 'z' : 'n')] ||= { l: [], i: 0 };
    if (p.i >= p.l.length) { const c = new P.Container(), sp = new P.Sprite(VT[n][0]); sp.anchor.set(0.5); c.addChild(sp); rodzic.addChild(c); p.l.push({ c, sp }); }
    const o = p.l[p.i++]; o.c.visible = true; return o;
  }
  const UMIETNOSCI_REKA_CZAS = () => UMIEJETNOSCI.reka.czas;
  function vfxPuleSchowaj() { for (const p of Object.values(vfxPule)) { for (const o of p.l) o.c.visible = false; p.i = 0; } }
  // v304 (Ati 21:50, vfx-ogien-anim): żywy płomień z gifa nad namalowanym płomieniem pochodni; każda pochodnia w innej fazie
  function plomykVfx(x, y, szer, faza, alfa) {
    const o = vfxStaly('vfx-ogien-anim', blyskiC); if (!o) return;
    const T = VT['vfx-ogien-anim']; o.sp.texture = T[Math.floor(czas * 11 + faza * 3) % T.length]; o.sp.blendMode = P.BLEND_MODES.ADD;
    o.sp.anchor.set(0.5, 0.62); o.sp.scale.set(szer / T[0].width * 2.4); o.c.position.set(x, y + 4); o.c.alpha = alfa;
  }

  // ---------- v290 (plan 7.15, Ati 4 XII 20:03): kruki na drzewach ----------
  // Siedzą na kilku drzewach; kiedy bohater podejdzie, zrywają się z krakaniem i odlatują od niego, a po ziemi sunie ich cień.
  // Po minucie siada nowy kruk na innym drzewie, daleko od bohatera.
  const KRUK_NA_BECZCE = 0.9;   // kruk na wieku beczki: 90% wysokości rysunku beczki (wieko widziane z góry)
  const KRUK = { ile: 7, plosz: 240, szer: 40, szerLot: 63,   // v457 (Sal 18 XII): jeden mniejszy rozmiar dla wszystkich kruków, też w locie (było 72 / 115)
    v: 300, vz: 150, wraca: [30, 55] };
  const kruki = [], krukC = new P.Container(), krukCienie = [];
  const drzewaKruka = DRZEWA.filter(d => (d.h || 0) > 120 && d.x > 150 && d.x < SZER - 150 && d.y > 250 && !/brzoza/.test(d.rys || ''));   // Paczka 1: bez brzóz (cienki pień, kruk wisiał obok w powietrzu)
  function posadzKruka(b) {
    if (!VT['kruk-siedzi'] || !drzewaKruka.length) return;
    for (let p = 0; p < 12; p++) { const d = drzewaKruka[(Math.random() * drzewaKruka.length) | 0];
      if ((b && Math.hypot(d.x - b.x, d.y - b.y) < 700) || kruki.some(k => k.d === d)) continue;
      const sp = new P.Sprite(VT['kruk-siedzi'][0]); sp.anchor.set(0.5, 0.92); const k = KRUK.szer / sp.texture.width, sx = Math.random() < 0.5 ? -1 : 1;
      sp.scale.set(k * sx, k); sp.tint = RYS.kruk; aktorzy.addChild(sp);
      kruki.push({ d, sp, x: d.x + losuj(-0.03, 0.03) * d.h, y: d.y + 2, z: d.h * losuj(0.62, 0.72), lot: null, k }); return; }   // Paczka 1: przy pniu, w koronie, nie obok
  }
  nad.addChildAt(krukC, nad.getChildIndex(blyskiC));
  for (let i = 0; i < KRUK.ile; i++) posadzKruka(null);
  // Paczka 1 (11 XII, Patryk): kruk przy ognisku Polany siedzi na twardym obiekcie: na wieku tylnej beczki przy obozie
  if (RYS.kruki.naBeczce && VT['kruk-siedzi']) {   // E0.3am: kruki z rozdziału (rysunek.kruki)
    const be = RZECZY.filter(r => r.rys === 'beczka' && Math.hypot(r.x - OGNISKO.x, r.y - OGNISKO.y) < 300).sort((a, c) => a.y - c.y)[0];   // tylna beczka (mniejsze y)
    if (be) { const sp = new P.Sprite(VT['kruk-siedzi'][0]); sp.anchor.set(0.5, 0.92); const k = KRUK.szer / sp.texture.width;
      sp.scale.set(-k, k); sp.tint = RYS.kruk; aktorzy.addChild(sp);
      kruki.push({ d: null, plosz: 95, sp, x: be.x, y: be.y + 4, z: be.sp ? Math.abs(be.sp.height) * KRUK_NA_BECZCE : (be.szer || 40) * 1.2, lot: null, k }); }
  }
  // audyt_v348 (02_Bagno Paczka 2.6 #2): 2 pewne kruki na dachu chaty wiedźmy i martwym dębie (zrywają się przy podejściu)
  if (RYS.kruki.stale.length && VT['kruk-siedzi']) {
    for (const [kx0, ky0, kz0, sx, plosz] of RYS.kruki.stale) {
      const sp = new P.Sprite(VT['kruk-siedzi'][0]); sp.anchor.set(0.5, 0.92);
      const k = KRUK.szer / sp.texture.width;
      sp.scale.set(k * sx, k); sp.tint = RYS.kruk; aktorzy.addChild(sp);
      kruki.push({ d: null, plosz, sp, x: kx0, y: ky0, z: kz0, lot: null, k });
    }
  }
  if (typeof window !== 'undefined') window.__kruki = kruki;   // do testów
  let krukZa = 0;
  // ---------- v307 (gify Atiego, serie B–D): żywy świat ----------
  // Zwierzęta i drobiazgi pojawiają się poza ekranem albo przy bohaterze i przechodzą przez kadr. Każde ma swoją mapę i porę.
  // v322 (Sal i Ati: owady i chochliki przelatywały przez chatę wiedźmy): prostokąt chaty z obrazu (obraz 1400 px, 0,4 j. na piksel w skali 2048) z zapasem
  const wChacieW = (x, y) => !!CHATA_WIEDZMY && x > 1190 && x < 1955 && y > 290 && y < 1125;
  const zabySiedza = [];   // v516 (Sal: „dłużej siedziały i skakały do wody, bardziej żywe”): żaby na brzegu, siedzą kilka sekund i skaczą do wody
  const lisy = [];   // v460: lisy w biegu (dobiegają do krawędzi kadru, nie znikają w połowie)
  const zycie = { nietoperz: 6, szczur: 12, lis: 30, zaba: 3, wazka: 5, ognik: 0, lisc: 2, mgla: 2, kropla: 0, krag: 0, piorun: 25 }, ogniki = [], mgly = [];
  const ZY = RYS.zycie;   // E0.3aj: co żyje na mapie, z rozdziału
  function ruszZycie(dt, gra) {
    const b = gra.bohater, noc = Math.min(1, (gra.mroczek || 0) / 0.6), a0 = ekranNaSwiat(0, 0), a1 = ekranNaSwiat(vw, vh);
    const W = a1.x - a0.x, H = a1.y - a0.y, rnd = (a, c) => a + Math.random() * (c - a);
    if (b.wypala > 0) {   /* v311: rytuał piołunu: gorzki szary dym znad żaru i fiolet ulatujący z ręki; v312: dym z gifa Atiego */
      { const o = vfxStaly('vfx-piolun-dym-anim', blyskiC), T = VT['vfx-piolun-dym-anim']; if (o) { const q = Math.min(1, b.wypala / 0.5, (PIOLUN.wypalCzas - b.wypala) / 0.4); o.sp.texture = T[Math.floor(czas * 9) % T.length]; o.sp.blendMode = P.BLEND_MODES.NORMAL; o.sp.anchor.set(0.5, 0.95); o.sp.scale.set(190 / T[0].height); o.c.position.set(OGNISKO.x, OGNISKO.y - 8); o.c.zIndex = OGNISKO.y + 5; o.c.alpha = 0.85 * q; } }
      if (Math.random() < dt * 14) obloczek(OGNISKO.x + rnd(-18, 18), OGNISKO.y - rnd(10, 30), rnd(-14, 14), rnd(-70, -40), 6, rnd(26, 42), rnd(1.6, 2.4), 0.5, 0x9a96a4, false);
      if (Math.random() < dt * 8) obloczek(b.x + rnd(-10, 10), b.y - rnd(40, 70), rnd(-20, 20), rnd(-60, -30), 3, rnd(10, 16), rnd(0.6, 1.1), 0.6, 0x9a5ae0, false);
    }
    if (ZY.iskry && (gra.ogien ?? 1) > 0.15) { for (let k = dt * 15 * (gra.ogien ?? 1); k > 0; k--) if (Math.random() < k) iskryOgnia.sypnij(OGNISKO.x, OGNISKO.y - 26, OGNISKO.y + 3, 1, { rozrzut: 15 }); }   // plan 5.12: iskry lecą w górę i gasną; v620: ostre i drobne
    const przez = (n, szer, v, y, o = {}) => {   // od lewej albo prawej krawędzi przez cały kadr
      const wLewo = Math.random() < 0.5, x = o.calaMapa ? (wLewo ? SZER + szer : -szer) : wLewo ? a1.x + szer : a0.x - szer, vx = (wLewo ? -1 : 1) * v;   // v464: calaMapa = od krawędzi mapy do drugiej (lis)
      if (o.ziemia) { let ok = false; for (let p = 0; p < 8 && !ok; p++) { if (p) y = rnd(a0.y + H * 0.3, a1.y - H * 0.1); ok = true;   /* v312 (Patryk: lis szedł przez dom): biegnie tylko pasem bez przeszkód */
        for (let xx = a0.x - szer; xx <= a1.x + szer; xx += 40) { const q = { x: xx, y }; zderzenia(q, 22); if (Math.abs(q.x - xx) > 1 || Math.abs(q.y - y) > 1 || (o.gdzie && !o.wszedzie && CHATA && xx > CHATA.x - 40 && xx < CHATA.x + CHATA.obrazSzer * CHATA.skala + 40 && y > CHATA.y && y < CHATA.podstawa + 30)) { ok = false; break; } } }
        if (!ok) return null; }
      if (o.omin) for (let i = 0; i <= 24; i++) { const t = i / 24; if (o.omin(x + vx * (W + szer * 2) / v * t, y + (o.vy || 0) * (W + szer * 2) / v * t)) return null; }   // v322: tor nie przez chatę wiedźmy
      const f = vfx(n, x, y, { szer, cien: o.ziemia ? 0.62 : 0, czas: ((o.calaMapa ? SZER : W) + szer * 2) / v, fps: o.fps || 12, add: false, flip: o.patrzyLewo ? !wLewo : wLewo, vx, vy: o.vy || 0, gdzie: o.gdzie, alfa: o.alfa ?? 1, wej: 0.01, ay: o.ay });
      if (f && o.ao) { const cr = new P.Sprite(TEX_CIEN); cr.anchor.set(0.5); cr.width = szer * o.ao; cr.height = cr.width * 0.24; cr.alpha = 0.9; cr.y = 1; f.c.addChildAt(cr, 1); }   // v460: ciemny cień kontaktowy pod łapami (AO)
      if (f && o.tint) f.sp.tint = o.tint;
      if (f && o.gdzie === 'aktorzy') f.c.zIndex = y; return f;
    };
    for (const k in zycie) zycie[k] -= dt;
    { const b = gra.bohater;   // v318: serce klątwy przy wysokim żarze w walce, skrzypiąca szubienica przy wisielcu w Kurhanie
      if (gra.faza === 'walka' && (gra.przemiana || 0) >= PIOLUN.prog && b.zycie > 0 && Math.random() < dt / 7) gra.zdarzenia.push({ typ: 'probka', n: 'serce-klatwa', glos: 0.6, odstep: 6 });
      if (ZY.szubienica) { const w = ZAKATKI.find(z => z.id === 'wisielec'); if (w && Math.hypot(w.x - b.x, w.y - b.y) < 520 && Math.random() < dt / 9) gra.zdarzenia.push({ typ: 'probka', n: 'szubienica-skrzyp', glos: 0.45, odstep: 7 }); } }
    if (!ZY.dzikie) return;   // krypta: bez nietoperzy, lisa, liści, deszczu i błyskawic
    if (ZY.nietoperze && noc > 0.5 && zycie.nietoperz <= 0) { zycie.nietoperz = rnd(9, 18); const ile = 1 + (Math.random() * 3 | 0), y = rnd(a0.y + H * 0.1, a0.y + H * 0.5);
      gra.zdarzenia.push({ typ: 'probka', n: 'nietoperz-skrzydla', glos: 0.35, odstep: 4 }); for (let i = 0; i < ile; i++) przez('nietoperz-lot', rnd(55, 80), rnd(170, 230), y + rnd(-40, 40), { vy: rnd(-20, 20), fps: 14 }); }
    if (ZY.miasto && wMiescie(b.x, b.y, 200) && noc > 0.3 && zycie.szczur <= 0) { zycie.szczur = rnd(16, 30); gra.zdarzenia.push({ typ: 'probka', n: 'szczur-pisk', glos: 0.4, odstep: 3 }); przez('szczur-bieg', 58, rnd(130, 170), rnd(a0.y + H * 0.3, a1.y - H * 0.1), { gdzie: 'aktorzy', fps: 16, ziemia: true }); }   /* v312 (Patryk): szczury tylko w mieście Kurhanu */
    if (ZY.lis && zycie.lis <= 0 && gra.faza !== 'walka' && Math.hypot(b.x - OGNISKO.x, b.y - OGNISKO.y) > 650) { zycie.lis = rnd(40, 70); const lisyNowy = przez('lis-bieg', 105, rnd(210, 260), Math.random() < 0.5 ? rnd(a0.y + H * 0.06, a0.y + H * 0.18) : rnd(a1.y - H * 0.14, a1.y - H * 0.06),   // plan naprawczy 2.4: lis tylko skrajem kadru (linia lasu), nigdy przez plac przy ognisku ani w walce
      { gdzie: 'aktorzy', fps: 14, ziemia: true, patrzyLewo: true, calaMapa: true, ay: 197 / 256, ao: 0.42, tint: 0xb4a090 });   /* v460 (do poprawy, 01_Polana + Sal 18 XII 12:26: lewitował, za jaskrawy): łapy na kotwicy (dół łap w klatkach 191–203 z 256), cień pod łapami, stonowany pomarańcz */
      if (lisyNowy) lisy.push(lisyNowy); }   /* v312: lis w gifie patrzy w lewo */
    for (let i = lisy.length - 1; i >= 0; i--) { const f = lisy[i]; if (!f.c.parent || f.c.destroyed) { lisy.splice(i, 1); continue; }   // v460 (Sal: „lis biegnie i w połowie mapy znika”): czas liczony z szerokości kadru przy starcie, a kamera jedzie za bohaterem; dopóki lis jest w kadrze, biegnie dalej
      { const ahead = { x: f.c.x + Math.sign(f.vx) * 55, y: f.c.y }; zderzenia(ahead, 24);   // v464 (Sal 12:51: „żeby omijał drzewa, a nie biegł przez nie”): patrzy 55 j. przed siebie i skręca w bok od przeszkody
        const dy = ahead.y - f.c.y, cel = Math.abs(dy) > 0.5 ? Math.sign(dy) * 170 : 0; f.vy += (cel - f.vy) * Math.min(1, dt * 6);
        const tu = { x: f.c.x, y: f.c.y }; zderzenia(tu, 17)/* v573: 17, bo 18 stawia na wolnej ziemi (wezwani umarli), a lis by przeskakiwał */; f.c.x = tu.x; f.c.y = tu.y; f.c.zIndex = f.c.y; }
      if (f.t < 90 && f.c.x > a0.x - 160 && f.c.x < a1.x + 160 && f.c.y > a0.y - 160 && f.c.y < a1.y + 160) f.czas = Math.max(f.czas, f.t + 0.5); }
    if (ZY.zaby && zycie.zaba <= 0) { zycie.zaba = rnd(3, 6);   // v516: było: pojawiała się na 0,9 s w skoku i znikała
      if (zabySiedza.length < 3 && VT['zaba-skok']) for (let p = 0; p < 24; p++) {   // miejsce na brzegu: ląd, a 45–80 j. dalej woda
        const a = rnd(0, TAU), d = rnd(170, 400), x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d * 0.6;
        if (glebia(x, y) > 0 || wChacieW(x, y) || zabySiedza.some(z => Math.hypot(z.x - x, z.y - y) < 120)) continue;
        let cel = null; for (let k = 0; k < 8 && !cel; k++) { const ka = rnd(0, TAU), kd = rnd(45, 80), tx = x + Math.cos(ka) * kd, ty = y + Math.sin(ka) * kd * 0.6; if (glebia(tx, ty) > 0.35) cel = { x: tx, y: ty }; }
        if (!cel) continue;
        const T = VT['zaba-skok'], c = new P.Container(), cs = new P.Sprite(TEX_CIEN), sp = new P.Sprite(T[5]), k = 46 / T[0].width;
        cs.anchor.set(0.5); cs.width = 26; cs.height = 8; cs.alpha = 0.7; sp.anchor.set(0.5, 0.72); sp.scale.set(k * (cel.x > x ? -1 : 1), k);   // w gifie żaba patrzy w lewo
        c.addChild(cs, sp); c.position.set(x, y); c.zIndex = y; c.alpha = 0; aktorzy.addChild(c);
        zabySiedza.push({ c, cs, sp, k, x, y, cel, stan: 'siedzi', t: 0, czas: rnd(4, 8), faza: rnd(0, TAU) });
        if (Math.random() < 0.6) gra.zdarzenia.push({ typ: 'probka', n: 'zaba-kumkanie', glos: 0.3, odstep: 6 });
        break;
      } }
    for (let i = zabySiedza.length - 1; i >= 0; i--) { const z = zabySiedza[i], T = VT['zaba-skok']; z.t += dt;
      if (z.stan === 'siedzi') {
        z.c.alpha = Math.min(1, z.t / 0.5); z.sp.texture = T[5]; z.sp.scale.y = z.k * (0.96 + 0.04 * Math.sin(z.t * 4 + z.faza));   // oddycha
        if (z.t > z.czas || Math.hypot(b.x - z.x, b.y - z.y) < 95) { z.stan = 'skacze'; z.t = 0; if (Math.random() < 0.5) gra.zdarzenia.push({ typ: 'probka', n: 'zaba-kumkanie', glos: 0.34, odstep: 3 }); }
      } else {
        const q = Math.min(1, z.t / 0.5), zx = z.x + (z.cel.x - z.x) * q, zy = z.y + (z.cel.y - z.y) * q, h = Math.sin(Math.PI * q) * 26;
        z.sp.texture = T[Math.min(2, Math.floor(q * 3))]; z.sp.scale.y = z.k; z.sp.y = -h; z.c.position.set(zx, zy); z.c.zIndex = zy;
        if (q >= 1) {
          if (BAGNO) { bagnoDeszczKregi.push({ x: z.cel.x, y: z.cel.y, t: 0, czas: 0.85, r1: 22 }); bagnoDeszczKregi.push({ x: z.cel.x, y: z.cel.y, t: 0.12, czas: 0.95, r1: 32 }); }
          for (let k = 0; k < 4; k++) obloczek(z.cel.x + losuj(-6, 6), z.cel.y, losuj(-22, 22), losuj(-42, -18), 1.6, 3.2, 0.36, 0.65, 0x8eb8a8, false);
          z.c.destroy({ children: true }); zabySiedza.splice(i, 1);
        }
      }
      if (z.c.destroyed) continue;
      if (Math.hypot(b.x - z.x, b.y - z.y) > 900) { z.c.destroy({ children: true }); zabySiedza.splice(i, 1); }
    }
    if (ZY.wazki && zycie.wazka <= 0) { zycie.wazka = rnd(6, 12); for (let p = 0; p < 6; p++) if (przez('wazka-bagno', 46, rnd(80, 120), rnd(a0.y + H * 0.2, a1.y - H * 0.2), { vy: rnd(-25, 25), fps: 18, alfa: 0.9, omin: wChacieW })) break; }
    if (ZY.ogniki && noc > 0.4 && ogniki.length < 5 && zycie.ognik <= 0) { zycie.ognik = rnd(1, 3);
      for (let k = 0; k < 6; k++) { const x = rnd(a0.x, a1.x), y = rnd(a0.y, a1.y); const cz = rnd(5, 9), vx = rnd(-14, 14), vy = rnd(-6, 6);
        if (glebia(x, y) > 0.2 && ![0, 0.5, 1].some(t => wChacieW(x + vx * cz * t, y - 30 + vy * cz * t))) { const f = vfx('vfx-ogniki-anim', x, y - 30, { szer: 90, czas: cz, fps: 7, alfa: 0.8, vx, vy, wej: 1 }); if (f) ogniki.push(f); break; } } }
    for (let i = ogniki.length - 1; i >= 0; i--) if (!ogniki[i].c.parent) ogniki.splice(i, 1);
    if (ZY.liscie && zycie.lisc <= 0) { zycie.lisc = rnd(3, 6); vfx('liscie-opad', rnd(a0.x, a1.x), a0.y + rnd(0, H * 0.4), { szer: 70, czas: 4.5, fps: 7, add: false, alfa: 0.85, vx: rnd(-35, -10), vy: rnd(30, 55), wej: 0.5 }); }
    if (ZY.mgla && DZIEN.ile < 0.5 && mgly.length < 4 && zycie.mgla <= 0) { zycie.mgla = rnd(4, 8); const f = vfx('mgla-pelzajaca', rnd(a0.x, a1.x + W * 0.3), rnd(a0.y + H * 0.2, a1.y), { szer: rnd(380, 520), czas: rnd(9, 14), fps: 5, add: false, alfa: ROZDZIAL.id === 'kurhan' ? 0.1 : 0.3, gdzie: 'ziemia', vx: -rnd(8, 18), wej: 2.5 }); if (f) mgly.push(f); }
    for (let i = mgly.length - 1; i >= 0; i--) if (!mgly[i].c.parent) mgly.splice(i, 1);
    if (!lekko && zycie.kropla <= 0) { zycie.kropla = rnd(0.15, 0.4);   // deszcz pada zawsze; v723 (Sal): kółka tylko na wodzie, nie na dachu, deskach i suchej ziemi
      for (let k = 0; k < 4; k++) { const x = rnd(a0.x, a1.x), y = rnd(a0.y, a1.y); if (!naTafli(x, y)) continue; vfx('kropla-kaluza', x, y, { szer: ZY.mokryDeszcz ? 60 : 38, czas: 0.6, add: false, alfa: ZY.mokryDeszcz ? 0.55 : 0.3, gdzie: 'ziemia' }); break; } }
    if (ZY.kregi && zycie.krag <= 0) { zycie.krag = rnd(0.8, 1.8); for (let k = 0; k < 4; k++) { const x = rnd(a0.x, a1.x), y = rnd(a0.y, a1.y); if (glebia(x, y) > 0.3 && naTafli(x, y)) { vfx('woda-kregi', x, y, { szer: rnd(65, 100), czas: 1.8, add: false, alfa: 0.13, gdzie: 'ziemia' }); break; } } }   // v496: teksturowe kręgi przygaszone i mniejsze
    ruszWilka(dt, gra, a0, a1);
    if (ZY.pioruny && !lekko && noc > 0.6 && zycie.piorun <= 0) { zycie.piorun = rnd(35, 70); gra.zdarzenia.push({ typ: 'probka', n: 'blyskawica-grzmot', glos: 0.7, odstep: 8, po: 0.5 }); vfx('blyskawica', rnd(a0.x + W * 0.1, a1.x - W * 0.1), a0.y + H * 0.18, { szer: rnd(220, 320), czas: 0.4, alfa: 0.9 }); }
  }
  // v308 (Ati i Sal): wilk. Raz na jakiś czas nocą siada na skraju kadru, wyje, wstaje i ucieka w las, dalej od bohatera.
  const wilkS = new P.Sprite(); wilkS.anchor.set(0.5, 208 / 256); wilkS.visible = false; aktorzy.addChild(wilkS);
  const wilkCien = new P.Sprite(T.cien); wilkCien.anchor.set(0.5); wilkCien.visible = false; cienie.addChild(wilkCien);   // głębia 2.5D (plan Patryka, 5 XII): cień pod wilkiem
  let wilk = null, wilkZa = 50; window.__wilk = () => { wilkZa = 0; };   // do testów
  function ruszWilka(dt, gra, a0, a1) {
    const b = gra.bohater, TW = VT['wilk-wycie'], TS = VT['wilk-wstaje-anim10'], TB = VT['wilk-bieg'];
    if (!TW || !TS || !TB || !ZY.wilk) return;
    if (!wilk) {
      wilkZa -= dt; if (wilkZa > 0 || (gra.mroczek || 0) < 0.55 || gra.wrogowie.length > 2) return;
      const zPrawej = Math.random() < 0.5, x = zPrawej ? a1.x - (a1.x - a0.x) * 0.2 : a0.x + (a1.x - a0.x) * 0.2, y = a0.y + (a1.y - a0.y) * (0.3 + Math.random() * 0.25);
      if (Math.hypot(x - b.x, y - b.y) < 300 || Math.hypot(x - OGNISKO.x, y - OGNISKO.y) < 750 || gra.faza === 'walka') { wilkZa = 5; return; }   // plan naprawczy 1.4: wilk tylko na skraju lasu, nigdy przy ognisku ani w walce
      // v318 (Patryk: wilk w mieście „leciał przez całe miasto, jakby nie było budynków”): wilk tylko w lesie, z dala od miasta,
      // i tylko tam, gdzie droga ucieczki (w bok, za ekran) jest wolna od budynków, wody i drzew
      if (ZY.miasto && (wMiescie(b.x, b.y, 500) || wMiescie(x, y, 400))) { wilkZa = 20; return; }
      { const kier = zPrawej ? 1 : -1; let wolna = true;
        for (let d = 0; d < (a1.x - a0.x) * 0.45 && wolna; d += 50) { const px = x + kier * d, py = y - d * 0.125, q = { x: px, y: py }; zderzenia(q, 22);
          if (Math.hypot(q.x - px, q.y - py) > 1 || (ZY.miasto && wMiescie(px, py, 150))) wolna = false; }
        if (!wolna) { wilkZa = 8; return; } }
      wilkZa = 120 + Math.random() * 120; wilk = { x, y, kier: zPrawej ? 1 : -1, faza: 'wyje', t: 0 }; gra.zdarzenia.push({ typ: 'probka', n: 'wilk-wycie', glos: 0.7, odstep: 5 });
      if (ZY.wilkMysl && !gra.wilkMysl && gra.mysl.czas <= 0) { gra.wilkMysl = true; Object.assign(gra.mysl, { tekst: 'Wilk. Nawet one uciekają stąd przed nocą.', czas: 4.3, kto: null }); }   // v319: głos P2 (Ati)
    }
    const w = wilk; w.t += dt; let T = TW, k = 0;
    if (w.faza === 'wyje') { k = Math.floor(w.t * 6) % 8; if (w.t > 2.7 || gra.wrogowie.length > 0 || Math.hypot(w.x - b.x, w.y - b.y) < 220) { w.faza = 'wstaje'; w.t = 0; } }
    if (w.faza === 'wstaje') { T = TS; k = Math.min(9, Math.floor(w.t / 0.11)); if (w.t > 1.15) { w.faza = 'biegnie'; w.t = 0; } }
    if (w.faza === 'biegnie') { T = TB; k = Math.floor(w.t * 14) % 8; w.x += w.kier * 320 * dt; w.y -= 40 * dt;
      if (w.x < a0.x - 200 || w.x > a1.x + 200) { wilk = null; wilkS.visible = wilkCien.visible = false; return; } }
    const sk = 125 / (T[0].orig ? T[0].orig.height : 256);   // plan naprawczy 1.4 (01:59: wilk rósł i malał): skala z wysokości klatki danej animacji, nie stałe 256 px
    wilkS.texture = T[k]; wilkS.anchor.set(0.5, 208 / 256); wilkS.scale.set(sk * w.kier, sk); wilkS.position.set(w.x, w.y); wilkS.zIndex = w.y; wilkS.visible = true; wilkS.tint = 0xe8e8f0;
    wilkCien.position.set(w.x, w.y + 1); wilkCien.width = w.faza === 'wyje' ? 70 : 95; wilkCien.height = 22; wilkCien.alpha = 0.8; wilkCien.visible = true;
  }
  function cmyVfx(x, y, faza) {   // v307: dwie ćmy krążą przy świetle nocą
    const o = vfxStaly('cma-latarnia', blyskiC); if (!o) return; const T = VT['cma-latarnia'];
    o.sp.texture = T[Math.floor(czas * 12 + faza * 3) % T.length]; o.sp.blendMode = P.BLEND_MODES.NORMAL; o.sp.anchor.set(0.5); o.sp.scale.set(70 / T[0].width * 1.3); o.c.position.set(x + Math.sin(czas * 1.3 + faza) * 10, y + Math.cos(czas * 1.7 + faza) * 6); o.c.alpha = 0.9;
  }
  function ruszKruki(dt, gra) {
    const b = gra.bohater;
    for (let i = kruki.length - 1; i >= 0; i--) {
      const r = kruki[i];
      if (!r.lot) { r.sp.position.set(r.x, r.y - r.z); r.sp.zIndex = r.y + 1;
        if (Math.hypot(b.x - r.x, b.y - r.y) < (r.plosz || KRUK.plosz) || (gra.faza === 'walka' && Math.random() < dt * 0.02)) {
          const sx = r.x >= b.x ? 1 : -1; r.lot = { t: 0, vx: sx * KRUK.v * losuj(0.8, 1.15), vy: -losuj(30, 90) }; r.sp.parent.removeChild(r.sp); krukC.addChild(r.sp);
          r.sp.anchor.set(0.5); r.k = KRUK.szerLot / VT['kruk-leci-anim'][0].width; r.sp.scale.set(r.k * sx, r.k); gra.zdarzenia.push({ typ: 'kruk_leci', x: r.x, y: r.y }); }
        continue; }
      const L = r.lot; L.t += dt; r.x += L.vx * dt; r.y += L.vy * dt; r.z += KRUK.vz * dt * (1 - Math.min(0.6, L.t * 0.2));
      r.sp.texture = VT['kruk-leci-anim'][Math.floor(L.t * 13) % 8]; r.sp.position.set(r.x, r.y - r.z);
      znakiZiemia.beginFill(0x000000, 0.28 * Math.max(0, 1 - r.z / 900)); znakiZiemia.drawEllipse(r.x + r.z * 0.25, r.y, 24, 8); znakiZiemia.endFill();   // cień sunie po ziemi
      if (L.t > 7 || r.x < -200 || r.x > SZER + 200) { r.sp.destroy(); kruki.splice(i, 1); krukZa = losuj(KRUK.wraca[0], KRUK.wraca[1]); }
    }
    if (kruki.length < KRUK.ile && (krukZa -= dt) <= 0) { posadzKruka(b); krukZa = losuj(KRUK.wraca[0], KRUK.wraca[1]); }
  }

  // krąg z kolcami pod uderzeniem kolosa: jeden na kolosa, chowany co klatkę, jeśli nikt go nie użył
  const ostrzezenia = zrobOstrzezenia(P, znakiZiemia, nad, napisy, id => id === 'blok' ? 'prawy przycisk' : etykieta(id));   // v667: znak „odskocz” nad bohaterem i maź Wiedźmy
  const kregi = []; let kregiUzyte = 0;
  function krag(x, y, r, q) {
    if (!R || !R.krag_kolce) return false;
    if (kregiUzyte >= kregi.length) { const sp = rysunek('krag_kolce', 0, 0, 100, false); znakiZiemia.parent.addChildAt(sp, znakiZiemia.parent.getChildIndex(znakiZiemia) + 1); kregi.push(sp); }
    const sp = kregi[kregiUzyte++], f = R.krag_kolce; sp.visible = true; sp.position.set(x, y);
    const w = r * 2.25 / f.w; sp.scale.set(w, r * 2.25 * PERSP / f.h); sp.rotation = 0;
    sp.alpha = 0.55 + 0.45 * q; sp.tint = q > 0.75 && Math.floor(czasRys * 14) % 2 ? 0xffb0a0 : 0xffffff;
    return true;
  }

  // ---------- pule obiektów ----------
  function pula(rodzic, nowy) {
    const lista = []; let n = 0;
    return {
      start() { n = 0; },
      wez() { let o = lista[n]; if (!o) { o = nowy(); lista.push(o); rodzic.addChild(o); } o.visible = true; o.rotation = 0; if (o.skew) o.skew.x = 0; n++; return o; },   // v327: obrót zerowany (wbity miecz)
      koniec() { for (let i = n; i < lista.length; i++) lista[i].visible = false; },
    };
  }
  const pulaWrogow = pula(aktorzy, () => { const s = new P.Sprite(); s.oswietl = true; s.tusz = true; if (filtrTuszu) s.filters = [filtrTuszu]; return s; });
  const pulaRzezb = pula(aktorzy, () => { const s = new P.Sprite(); s.oswietl = true; return s; }), pulaStop = pula(aktorzy, () => { const s = new P.Sprite(TEX_CIEN); s.anchor.set(0.5); return s; });   // v850: rzeźby na cokołach bez tuszowego konturu postaci i ich cień na płycie
  // v698 (Sal o duchach: „jak płaskie wycinanki”): upiór na siatce, którą co klatkę faluje powietrze: im niżej, tym mocniej, a w ruchu dół zostaje z tyłu.
  // Rdzeń z tuszu jest prawie pełny, za nim druga, bledsza i większa warstwa mgły. Warstwa znika, gdy upiór gęstnieje do ciosu (wtedy miecz go rani).
  const OCZY_UPIORA = [[93,-199],[96,-201],[97,-204],[97,-204],[97,-201],[95,-197],[93,-194],[92,-194]];   // środek oczu w klatkach upior-dym.webp, od punktu zaczepienia
  const ZJ = { kol: 5, wie: 9 }, zjawy = [];
  const pulaZjaw = pula(aktorzy, () => { const m = new P.SimplePlane(P.Texture.WHITE, ZJ.kol, ZJ.wie); m.autoResize = false; return m; });
  function siatkaZjawy(m, q, alfa, tint, wieksza, moc, faza, zPos) {
    const { sp, e } = q, t = sp.texture, w = t.orig.width, h = t.orig.height, buf = m.geometry.getBuffer('aVertexPosition'), d = buf.data; m.texture = t;
    const znX = Math.sign(sp.scale.x) || 1, wlecze = Math.max(-1, Math.min(1, (e._zjVx || 0) / 90)) * znX; let i = 0;
    for (let r = 0; r < ZJ.wie; r++) { const v = r / (ZJ.wie - 1), dol = v * v, fx = (Math.sin(czasRys * 3.1 + faza - v * 5.2) * 0.075 + Math.sin(czasRys * 5.3 + faza * 1.7 - v * 8) * 0.03) * dol * moc - wlecze * dol * 0.13;
      for (let c = 0; c < ZJ.kol; c++) { const u = c / (ZJ.kol - 1), x = (u - 0.5) * wieksza + 0.5 + fx + (u - 0.5) * 0.10 * Math.sin(czasRys * 2.3 + faza + v * 3) * dol * moc, y = (v - 0.5) * wieksza + 0.5 + Math.sin(czasRys * 2.7 + faza + u * 4) * 0.018 * dol * moc;
        d[i++] = (x - sp.anchor.x) * w; d[i++] = (y - sp.anchor.y) * h; } }
    buf.update(); m.position.copyFrom(sp.position); m.scale.copyFrom(sp.scale); m.rotation = sp.rotation; m.skew.x = sp.skew.x; m.zIndex = zPos; m.alpha = alfa; m.tint = tint;
  }
  function rysujZjawy() {
    pulaZjaw.start();
    for (const q of zjawy) { const { sp, e, g } = q, a = q.widac; if (e._gf === undefined) e._gf = Math.random() * 8;
      siatkaZjawy(pulaZjaw.wez(), q, a * (0.42 - 0.3 * g), 0x8fa8c8, 1.13, 2.1, e._gf + 1.4, sp.zIndex - 0.01);
      siatkaZjawy(pulaZjaw.wez(), q, a * (0.86 + 0.14 * g), sp.tint, 1, 1 - 0.5 * g, e._gf, sp.zIndex); sp.alpha = 0; }
    pulaZjaw.koniec(); zjawy.length = 0;
  }
  // A3: śpiący posąg na cokole jako zwykła rzeźba — szara kopia klatki (bez fioletowych świateł), robiona raz na teksturę
  const kamienneKlatki = new Map();
  // v862: klatka wycina się z arkusza w tle (createImageBitmap), bo rozpakowanie całego arkusza w środku klatki zatrzymywało grę na 0,1 s przy pierwszym posągu
  const posagKamienny = (t) => { if (kamienneKlatki.has(t)) return kamienneKlatki.get(t); const src = t.baseTexture.resource && t.baseTexture.resource.source, f = t.frame; if (!src || !globalThis.createImageBitmap) return zKamienia(t, null);
    kamienneKlatki.set(t, null); bitmapa(src, f.x, f.y, f.width, f.height).then(b => { zKamienia(t, b); b.close(); }).catch(() => zKamienia(t, null)); return null; };
  const zKamienia = (t, wyciety) => { let wyn = null;
    try { const src = wyciety || t.baseTexture.resource && t.baseTexture.resource.source, f = t.frame, o = t.orig || f, tr = t.trim;
      if (src && !t.rotate) { const c = document.createElement('canvas'); c.width = o.width; c.height = o.height; const g = c.getContext('2d');
        if (wyciety) g.drawImage(wyciety, tr ? tr.x : 0, tr ? tr.y : 0); else g.drawImage(src, f.x, f.y, f.width, f.height, tr ? tr.x : 0, tr ? tr.y : 0, f.width, f.height);
        const d = g.getImageData(0, 0, c.width, c.height), a = d.data;
        for (let i = 0; i < a.length; i += 4) { const l = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11, m = Math.min(l, (a[i] + a[i + 1]) * 0.5 + 6); a[i] = a[i + 1] = a[i + 2] = Math.min(255, 255 * Math.pow(m / 255, 0.62) * 1.05); }
        // v850 (Sal: „posąg nadal mocno odstaje konturem”): bliżej malowanego kamienia: czarny kontur szarzeje, światła gasną, dół w cieniu, na wierzchu ziarno
        if (KLIMAT?.posagi) for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const n = i / 4, y = (n / c.width | 0) / c.height, z = ((Math.imul(n, 73856093) ^ Math.imul(n >> 5, 19349663)) & 255) / 255 - 0.5, v = Math.max(0, (78 + (a[i] - 78) * 0.74 + z * 13) * (1.12 - 0.3 * y)); a[i] = a[i + 1] = a[i + 2] = v; }   // v557: jaśniejszy kamień, w tonie cokołu
        g.putImageData(d, 0, 0); wyn = P.Texture.from(c); } } catch (e) { wyn = null; }
    kamienneKlatki.set(t, wyn); return wyn; };
  // v184 (Patryk: „zakryć efekt 2D”): bryła postaci z samego kształtu klatki. Shader patrzy, czy obok piksela w stronę światła
  // jest jeszcze postać: jeśli nie, to brzeg zwrócony do światła (świeci w kolorze źródła); po drugiej stronie brzeg w cieniu
  // (przyciemniony). Daje to obwódkę światła od ogniska i ciemniejszy bok, więc postać wygląda na wypukłą, a nie wyciętą z kartki.
  // Każda kopia ma własny filtr (inne światło); tylko z kartą graficzną.
  const KRAWEDZ_GLSL = `
    precision highp float;
    varying vec2 vTextureCoord; uniform sampler2D uSampler; uniform vec4 inputPixel; uniform vec4 inputClamp;
    uniform vec2 uDir; uniform vec3 uKolor; uniform float uTlo; uniform float uCien;
    float al(vec2 p) { if (any(lessThan(p, inputClamp.xy)) || any(greaterThan(p, inputClamp.zw))) return 0.0; return texture2D(uSampler, p).a; }   // v303: poza klatką nic (bez tego karta czytała stare piksele i rysowała kreski)
    void main() {
      float a = texture2D(uSampler, vTextureCoord).a;
      if (a < 0.01) { gl_FragColor = vec4(0.0); return; }
      vec2 o = uDir * inputPixel.zw;
      float b = 0.5 * al(vTextureCoord + o) + 0.3 * al(vTextureCoord + o * 2.0) + 0.2 * al(vTextureCoord + o * 3.5);
      float e = a * smoothstep(0.25, 1.0, 1.0 - b / a);   // przez a: przezroczystość kopii skaluje wszystkie piksele tak samo
      if (uCien > 0.5) { gl_FragColor = vec4(0.0, 0.0, 0.0, e); return; }
      float k = e + uTlo * a;
      gl_FragColor = vec4(uKolor * k, k);
    }`;
  const filtrKrawedzi = (cien) => {
    if (!karta || /bezbryly/.test(location.search)) return null;
    try { const f = new P.Filter(undefined, KRAWEDZ_GLSL, { uDir: new Float32Array([0, -1]), uKolor: new Float32Array([1, 0.6, 0.3]), uTlo: 0.2, uCien: cien ? 1 : 0 }); f.blendMode = cien ? P.BLEND_MODES.NORMAL : P.BLEND_MODES.ADD; f.padding = 0; return f; } catch (e) { return null; }
  };
  const pulaPoswiaty = pula(aktorzy, () => { const s = new P.Sprite(); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0xff9a50; const f = filtrKrawedzi(false); if (f) { s.filters = [f]; s.krawedz = f; } return s; });
  const pulaBocznegoCienia = pula(aktorzy, () => { const s = new P.Sprite(); const f = filtrKrawedzi(true); if (f) { s.filters = [f]; s.krawedz = f; } return s; });
  const pulaCieni = pula(cienie, () => { const s = new P.Sprite(T.cien); s.anchor.set(0.5); return s; });
  // v181 (Patryk 30 XI: „zakryć efekt 2D”): cienie rzucane od ognia, pochodni i magii. Ta sama klatka co postać, czarna,
  // położona na ziemi w stronę od światła; im bliżej źródła, tym krótsza i ciemniejsza. Rozmyta, w warstwie pod postaciami.
  const cienieRzucaneC = new P.Container(); cienie.addChild(cienieRzucaneC);
  if (!new URLSearchParams(location.search).has('bezobrobki')) try { const bf = new P.BlurFilter(2.2, 2); cienieRzucaneC.filters = [bf]; cienieRzucaneC.filterArea = renderer.screen; } catch (e) { /* bez rozmycia */ }   // v303: rozmycie na cały ekran, bez brzegów ramki wokół bohatera
  const klimat = KLIMAT ? zrobKlimat(P, KLIMAT, { ognisko: OGNISKO, cienieC: cienieRzucaneC, ziemiaC: znakiZiemia.parent || swiat, mokro: WODA ? (x, y) => glebia(x, y) > 0.02 : naRzece ? (x, y) => naRzece(x, y) > 0 : null, plamki: zrobPlamki, ziemiaPod: znakiZiemia }) : null; if (klimat) { klimatC.addChild(klimat.galezie); if (lasKlimat) klimat.las = lasKlimat.gestosc; }
  const pulaCieniRzuc = pula(cienieRzucaneC, () => { const s = new P.Sprite(); s.tint = 0x000000; return s; });
  const pulaOczu = pula(oczy, () => { const s = new P.Sprite(T.okoCzerwone); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; return s; });
  const pulaKawalkow = pula(aktorzy, () => new P.Sprite());
  // v619 (Sal, 22 XII: „Czytelność sylwetki w 2. fazie”): spod zwęglonej zbroi Rycerza przebija żar. Ten sam rysunek osiem razy pod spodem, jednym kolorem, wystaje na 2–3 px dookoła sylwetki i miecza;
  // przy zamachu mocniejszy, żeby cios było widać w ciemnej trawie. Do tego rzadkie iskry i płatki popiołu.
  let zarC = null, zarCM = null, zarNa = 0;
  function obwodkaZaru(e, sp, dt) {
    if (!zarC) { zarC = new P.Container(); zarCM = new P.ColorMatrixFilter(); zarCM.resolution = renderer.resolution; const mgl = new P.BlurFilter(1.5, 2); mgl.resolution = renderer.resolution; zarC.filters = [zarCM, mgl]; for (let i = 0; i < 8; i++) zarC.addChild(new P.Sprite()); aktorzy.addChild(zarC); }
    const bije = e.stan === 'zamach' || e.stan === 'skok' || e.stan === 'szerm'; e._zar = (e._zar || 0) + ((bije ? 1 : 0) - (e._zar || 0)) * Math.min(1, dt * 9);
    const oddech = 0.5 + 0.5 * Math.sin(czas * 2.1), r = 2.2 + 0.4 * oddech + 0.5 * e._zar, c = 0.72 + 0.2 * e._zar;
    zarCM.matrix = [0, 0, 0, 0, c, 0, 0, 0, 0, 0.44 * c, 0, 0, 0, 0, 0.2 * c, 0, 0, 0, 1, 0];
    zarC.children.forEach((s, i) => { const a = i / 8 * TAU; s.texture = sp.texture; s.anchor.copyFrom(sp.anchor); s.scale.copyFrom(sp.scale); s.rotation = sp.rotation; s.skew.x = sp.skew.x; s.position.set(sp.x + Math.cos(a) * r, sp.y + Math.sin(a) * r); });
    zarC.visible = true; zarC.zIndex = sp.zIndex - 0.01; zarC.alpha = Math.min(1, sp.alpha * (0.4 + 0.1 * oddech + 0.27 * e._zar)) * (e.stan === 'przemiana' ? ogr(e.t / e.typ.przemiana.czas * 2.2 - 0.4, 0, 1) : 1);   // v831: żar wychodzi na brzeg dopiero z rogami
    zarNa -= dt; if (zarNa <= 0) { zarNa = 0.16; const x = e.x + losuj(-26, 26), y = e.y - losuj(20, 105);
      if (Math.random() < 0.45) obloczek(x, y, losuj(-10, 10), losuj(-46, -24), 1.1, 1.9, losuj(0.7, 1.2), 0.8, 0xff8a3c, false); else obloczek(x, y, losuj(-14, 14), losuj(-30, -12), 1.4, 2.6, losuj(1, 1.7), 0.35, 0x8a8078, false); }
  }
  const pulaBlyskow = pula(aktorzy, () => { const s = new P.Sprite(); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0xffd8c8; return s; });   // potwór rozbłyska, gdy dostaje
  // v717: tusz i żar: brzeg jednolity, żarzący się, pod spodem; na nim atramentowa sylwetka. Filtr działa tylko wtedy, gdy są powidoki.
  const echaZar = new P.Container(), echaTusz = new P.Container(); echaS.addChild(echaZar, echaTusz); echaZar.visible = echaTusz.visible = false;
  const jednolity = (r, g, b) => { const f = new P.ColorMatrixFilter(); f.matrix = [0, 0, 0, 0, r, 0, 0, 0, 0, g, 0, 0, 0, 0, b, 0, 0, 0, 1, 0]; return f; };
  try { echaZar.filters = [jednolity(1, 0.4, 0.1)]; echaZar.filters[0].blendMode = P.BLEND_MODES.ADD; echaTusz.filters = [jednolity(0.035, 0.022, 0.035)]; } catch (e) { echaZar.alpha = 0.5; }
  const pulaZar = pula(echaZar, () => new P.Sprite()), pulaTusz = pula(echaTusz, () => new P.Sprite());
  const pulaEch = pula(echaS, () => { const s = new P.Sprite(); s.tint = 0x9fb4cc; return s; });
  const pulaLupu = pula(aktorzy, () => { const s = new P.Sprite(); return s; });
  // plan 2.18 (Ati): każda rzecz na ziemi ma własny podpis, więc po podniesieniu jednej druga dalej mówi, co leży
  const pulaPodpisow = pula(napisy, () => { const t = new P.Text('', { fontFamily: 'Alegreya SC, Georgia, serif', fontSize: 17, fontWeight: '700', fill: 0xe8c060, stroke: 0x000000, strokeThickness: 4 }); t.anchor.set(0.5, 1); return t; });
  const pulaCieniLupu = pula(cienie, () => { const s = new P.Sprite(T.cien); s.anchor.set(0.5); return s; });   // głębia 2.5D: łup rzuca cień na ziemię
  const ikonyRzeczy = {};
  const ikonaRzeczy = id => ikonyRzeczy[id] || (ikonyRzeczy[id] = P.Texture.from(new URL(`../grafika/przedmioty/${id}.webp`, import.meta.url).href));
  // kartka z dziennika rycerza leży na ziemi i ciepło się żarzy, żeby było ją widać w ciemności (25 XI)
  const kartkaS = new P.Sprite(obrazKartki ? P.Texture.from(obrazKartki) : P.Texture.WHITE); kartkaS.anchor.set(0.5, 0.7); kartkaS.visible = false; aktorzy.addChild(kartkaS);
  // Handlarz (27 XI): stoi przy drodze między falami, z latarnią, która wycina światło w mroku. Patrzy na bohatera.
  const handlK = (() => {
    if (!obrazHandlarza) return null;
    const baza = new P.BaseTexture(obrazHandlarza); baza.mipmap = P.MIPMAP_MODES.ON; const k = {};
    for (const n in KH.KLATKI) { const f = KH.KLATKI[n]; k[n] = { ...f, t: new P.Texture(baza, new P.Rectangle(f.x, f.y, f.w, f.h)) }; }
    return k;
  })();
  const handlS = new P.Sprite(); handlS.visible = false; aktorzy.addChild(handlS);
  const handlCien = new P.Sprite(T.cien); handlCien.anchor.set(0.5); handlCien.visible = false; cienie.addChild(handlCien);
  const blaskLatarni = new P.Sprite(T.cieplo); blaskLatarni.anchor.set(0.5); blaskLatarni.blendMode = P.BLEND_MODES.ADD; blaskLatarni.tint = 0xffc070; blaskLatarni.visible = false; blaski.addChild(blaskLatarni);
  const blaskFiolki = new P.Sprite(T.cieplo); blaskFiolki.anchor.set(0.5); blaskFiolki.blendMode = P.BLEND_MODES.ADD; blaskFiolki.tint = 0xfff0b0; blaskFiolki.visible = false; blaski.addChild(blaskFiolki);
  const swiatloLatarni = stempel();
  if (!obrazKartki) { kartkaS.tint = 0xd8c8a0; kartkaS.width = 26; kartkaS.height = 18; } else { kartkaS.scale.set(0.27); kartkaS.tint = 0xb8a482; }   // v898: była wielka i biała
  const blaskKartki = new P.Sprite(T.cieplo); blaskKartki.anchor.set(0.5); blaskKartki.blendMode = P.BLEND_MODES.ADD; blaskKartki.tint = 0xff9a50; blaskKartki.visible = false; blaski.addChild(blaskKartki);
  const strzepyG = new P.Graphics(); powietrze.addChild(strzepyG);
  const pulaKrwi = pula(powietrze, () => { const s = new P.Sprite(T.krew[0]); s.anchor.set(0.5); return s; });
  const pulaIskier = pula(iskry, () => { const s = new P.Sprite(T.iskra); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; return s; });

  // napisy nad głową: „Sparowane!”, „+7”…
  const styleNapisu = { fontFamily: 'Alegreya SC, Georgia, serif', fontSize: 22, fontWeight: '700', fill: 0xf0e6d6, stroke: 0x000000, strokeThickness: 5 };
  const wolneNapisy = [], aktywneNapisy = [];
  // v696: liczby (obrażenia, „+2”, leczenie) z gotowego kroju cyfr. Dawniej każda rysowała się od nowa na płótnie i szła osobno do karty, więc Wir w dużej grupie przycinał
  const wolneLiczby = []; let krojLiczb = null;
  function liczba(tekst, kolor) {
    if (!krojLiczb) { try { P.BitmapFont.from('noc-liczby', { ...styleNapisu, fill: 0xffffff }, { chars: '0123456789+-', resolution: 2, padding: 6 }); krojLiczb = 'noc-liczby'; } catch (e) { krojLiczb = 'brak'; } }
    if (krojLiczb === 'brak') return null;
    let t = wolneLiczby.pop(); if (!t) { t = new P.Container(); t.lb = new P.BitmapText('', { fontName: krojLiczb, fontSize: 22 }); t.lb.anchor.set(0.5, 1); t.addChild(t.lb); t.liczba = true; napisy.addChild(t); }
    t.lb.text = tekst; t.lb.tint = kolor; return t;
  }
  const liczbyObrazen = () => { try { return localStorage.getItem('noc-liczby') !== '0'; } catch (e) { return true; } };   // plan 3.5: wyłączane w pauzie
  function napis(tekst, x, y, kolor = 0xf0e6d6, ikona = null) {
    let t = karta && /^[+-]?\d+$/.test(tekst) ? liczba(tekst, kolor) : null; const lb = !!t;
    if (!lb) { t = wolneNapisy.pop();
      if (!t) { t = new P.Text(tekst, styleNapisu); t.anchor.set(0.5, 1); napisy.addChild(t); } else t.text = tekst;
      t.style.fill = kolor; }
    t.visible = true; t.position.set(x, y); t.alpha = 1;
    // ikona za napisem, np. moneta przy „+2” (27 XI, arkusz Gemini)
    if (ikona) {
      if (!t.ikona) { t.ikona = new P.Sprite(); t.ikona.anchor.set(0, 0.5); t.addChild(t.ikona); }
      t.ikona.visible = false; if (!lb) t.updateText(true); const w = lb ? t.lb.textWidth : t.texture.orig.width, h = lb ? t.lb.textHeight : t.texture.orig.height;   // sam tekst, bez ikony
      t.ikona.texture = ikona; t.ikona.scale.set(26 / 128); t.ikona.position.set(w / 2 + 3, -h / 2); t.ikona.visible = true;   // ikony z arkusza mają 128 px
    } else if (t.ikona) t.ikona.visible = false;
    // plan 3.6: następny napis staje wyżej. v666 (film Sala, 15:07): liczy się prawdziwa szerokość napisu, bo długie nachodziły na siebie
    const sk = 1.1 / Math.max(0.8, zoom); t.scale.set(sk); const w = t.width, h = 25 * sk;
    if (lb && !ikona) for (const dx of [0, 0.75, -0.75, 1.5, -1.5]) { const nx = x + dx * (w + 6); if (!aktywneNapisy.some(n => n.czas < 0.8 && Math.abs(n.t.x - nx) < (n.w + w) / 2 && Math.abs(n.t.y - y) < h)) { x = nx; t.x = x; break; } }   // v696: przy wielu trafieniach liczby rozchodzą się na boki, zamiast rosnąć w słup
    for (let i = 0, jest = true; i < 8 && jest; i++) { jest = false;
      for (const n of aktywneNapisy) if (n.czas < 0.8 && Math.abs(n.t.x - x) < (n.w + w) / 2 + 6 && Math.abs(n.t.y - y) < h) { y = n.t.y - h - 1; jest = true; } }
    t.y = y; const n = { t, czas: 0, y, w }; aktywneNapisy.push(n); return n;
  }
  // v666 (film Sala, 15:07: po bossie siedem napisów naraz zlało się w jedną plamę): zdobycze (rzeczy, mikstury, punkty) czekają w kolejce
  // i pokazują się po jednej nad głową bohatera, a te same naraz łączą się w „×2”
  const kolejkaZdobyczy = []; let przerwaZdobyczy = 0;
  const wiesciEl = document.getElementById('wiesci');
  function wiesc(tekst, kolor) {   // v741 (Sal i Gork, v27: „ściana napisów na środku ekranu”): w walce zdobycze i nauka lądują pod portretem, a nie nad głową
    if (!wiesciEl || stanRys.fazaGry !== 'walka') return false;
    const el = document.createElement('div'); el.textContent = tekst; el.style.color = '#' + kolor.toString(16).padStart(6, '0'); wiesciEl.append(el); while (wiesciEl.children.length > 4) wiesciEl.firstChild.remove();
    setTimeout(() => el.classList.add('gasnie'), 3200); setTimeout(() => el.remove(), 3700); return true;
  }
  function zdobycz(tekst, kolor) { if (wiesc(tekst, kolor)) return; const o = kolejkaZdobyczy.find(q => q.tekst === tekst); if (o) o.ile++; else kolejkaZdobyczy.push({ tekst, kolor, ile: 1 }); }
  function ruszZdobycze(dt, b) {
    przerwaZdobyczy -= dt; if (!kolejkaZdobyczy.length || przerwaZdobyczy > 0) return;
    const q = kolejkaZdobyczy.shift(), n = napis(q.tekst + (q.ile > 1 ? ` ×${q.ile}` : ''), b.x, b.y - 124, q.kolor);
    n.za = b; n.dy = n.y - b.y; n.trwa = 1.6; przerwaZdobyczy = 0.8;
  }

  // v271 (Patryk 4 XII 0:43: „otworzyłem skrzynkę ale nic nie dostałem, musi coś wypadać i znikać”): łup ze skrzyni i monety z sakwy
  // wyskakują łukiem, odbijają się od ziemi, leżą chwilę w poświacie (rzecz z nazwą nad sobą) i lecą do bohatera, gdzie gasną iskrą.
  const wypady = [];
  const styleWypadu = { fontFamily: 'Alegreya SC, Georgia, serif', fontSize: 19, fontWeight: '700', fill: 0xe8c060, stroke: 0x000000, strokeThickness: 5 };
  function dodajWypad(id, x0, y0, x1, y1, rozmiar, wys, opozn, lezy, nazwa, kolor, swiatlo = 0.6) {
    const bl = new P.Sprite(T.cieplo); bl.anchor.set(0.5); bl.blendMode = P.BLEND_MODES.ADD; bl.tint = kolor || 0xffd890; bl.visible = false;
    const sp = new P.Sprite(ikonaRzeczy(id)); sp.anchor.set(0.5, 0.75); sp.visible = false;
    wypadyC.addChild(bl, sp);
    const cs = new P.Sprite(T.cien); cs.anchor.set(0.5); cs.visible = false; cienie.addChild(cs);   // głębia 2.5D: cień łupu na ziemi, mniejszy, gdy łup leci wysoko
    let t = null; if (nazwa) { t = new P.Text(nazwa, { ...styleWypadu, fill: kolor || 0xe8c060 }); t.anchor.set(0.5, 1); t.alpha = 0; wypadyN.addChild(t); }
    wypady.push({ sp, bl, t, cs, x0, y0, x1, y1, rozmiar, wys, lezy, swiatlo, czas: -opozn, obrot: losuj(-1, 1) * 4 });
  }
  function wypadnij(z, b) {
    const rz = z.rzeczy || [], ileM = Math.min(9, Math.ceil((z.monety || 0) / 2)), bok = b && b.x > z.x ? -1 : 1;   // rzeczy lądują z boku skrzyni, z dala od bohatera
    rz.forEach((r, i) => dodajWypad(r.id, z.x, z.y - 40, z.x + bok * (80 + i * 62) + losuj(-5, 5), z.y + 26 + i * 16, 52, 135, i * WYPAD.odstep, WYPAD.lezy, r.nazwa, r.kolor));
    for (let i = 0; i < ileM; i++) {
      const a = losuj(0.2, Math.PI - 0.2), d = losuj(45, 100);
      dodajWypad('moneta', z.x + losuj(-8, 8), z.y - 40, z.x + Math.cos(a) * d, z.y + 12 + Math.sin(a) * d * 0.5, 22, losuj(70, 115), i * 0.04, WYPAD.lezyMonety + i * 0.05, null, 0xffc050, 0.22);
    }
  }
  function ruszWypady(dt, b) {
    const L = WYPAD.lot, O = L + WYPAD.odbicie;
    for (let i = wypady.length - 1; i >= 0; i--) {
      const w = wypady[i]; w.czas += dt; const c = w.czas;
      if (c < 0) continue;
      const Z = O + w.lezy, K = Z + WYPAD.doBohatera, cx = b.x, cy = b.y - 46;
      let x, y, sk = 1, al = 1, rot = 0, blask = w.swiatlo;
      if (c < L) { const q = c / L; x = w.x0 + (w.x1 - w.x0) * q; y = w.y0 + (w.y1 - w.y0) * q - w.wys * 4 * q * (1 - q); rot = w.obrot * (1 - q) * q * 4; sk = 0.55 + 0.45 * Math.min(1, q * 2.5); }
      else if (c < O) { const q = (c - L) / WYPAD.odbicie; x = w.x1; y = w.y1 - w.rozmiar * 0.3 * Math.sin(Math.PI * q); }
      else if (c < Z) { x = w.x1; y = w.y1 - Math.abs(Math.sin((c - O) * 4)) * 3; blask = w.swiatlo * (1 + 0.4 * Math.sin((c - O) * 7)); }
      else if (c < K) { const q = (c - Z) / WYPAD.doBohatera, p = q * q; x = w.x1 + (cx - w.x1) * p; y = w.y1 + (cy - w.y1) * p - 46 * Math.sin(Math.PI * q); sk = 1 - 0.7 * p; al = 1 - 0.35 * p; }
      else {
        if (w.t) blysk('iskry_gwiazda', cx, cy, null, 80, 0.3, true);
        w.sp.destroy(); w.bl.destroy(); w.cs.destroy(); if (w.t) w.t.destroy(); wypady.splice(i, 1); continue;
      }
      const tx = w.sp.texture; w.sp.visible = tx.valid; w.bl.visible = true;
      if (tx.valid) w.sp.scale.set(w.rozmiar / Math.max(tx.width, tx.height) * sk);
      w.sp.position.set(x, y); w.sp.rotation = rot; w.sp.alpha = al;
      { const gy = c < L ? (w.y0 + 40) + (w.y1 - w.y0 - 40) * (c / L) : c < Z ? w.y1 : y + 46, wy = Math.max(0, gy - y - w.rozmiar * 0.2), q = Math.max(0.35, 1 - wy / 160);
        w.cs.visible = c < Z; w.cs.position.set(x, gy + 1); w.cs.width = w.rozmiar * 0.8 * q * sk; w.cs.height = w.rozmiar * 0.28 * q * sk; w.cs.alpha = 0.65 * q * al; }
      w.bl.position.set(x, y - w.rozmiar * 0.25); w.bl.width = w.bl.height = w.rozmiar * (w.t ? 2.4 : 1.6) * sk; w.bl.alpha = blask * al;
      if (w.t) {
        w.t.alpha = c >= L && c < Z ? Math.min(1, (c - L) / 0.15) : Math.max(0, w.t.alpha - dt * 8);
        w.t.position.set(w.x1, w.y1 - w.rozmiar - 6 - Math.min(12, Math.max(0, c - L) * 10)); w.t.scale.set(1 / Math.max(0.8, zoom));
      }
    }
  }

  // krótkie efekty: pierścienie (parowanie, uderzenie kolosa)
  const pierscienie = [], widma = [];   // v274: widmowe ostrza miecza wędrowca

  // ---------- bohater ----------
  // Miecz (Patryk, 24 XI 13:27: wyciągania „nie widać”, chowanie „za szybkie”): wyciąga przez 1 s, chowa przez 1,3 s,
  // a chowa dopiero 1,5 s po tym, jak zrobi się spokojnie. Oba ruchy widać też w marszu, a cios, unik i blok kończą wyciąganie od razu.
  const MIECZ = { wyciaga: 0.9, chowa: 1.25, spokojPrzed: 1.5 };
  const stanRys = {
    miecz: 'schowany', mieczP: 0, spokoj: 0, blokOd: 0, blokowal: false, blokCios: -9, parowanieOd: -9,   // mieczP: 0 w pochwie, 1 w dłoni
    upadlOd: -1, poprzZycie: BOHATER.zycie, slad: [], poprzStan: 'wolny',
    zadyszka: 0, oddech: 0, cykl: 0,          // po walce oddycha ciężej i szybciej
    odepchniecie: 0, pchniecie: 0, ranaKier: 1, // odrzut po bloku, wypad po parowaniu, skąd przyszła rana
    kop: { x: 0, y: 0 }, ucisk: 0, fiolet: 0,      // fiolet: błysk ekranu i światła po uderzeniu klątwy
                // kamera drgnie w stronę cięcia; mocny cios lekko przybliża
    bezDachu: 0,                                  // 0: chata z dachem, 1: dach zdjęty, bohater w izbie
    px: null, py: null, krok: 0, szedl: false, dochodzi: 0, kierKroku: 1, ruch: 'bieg', walka: 0,   // walka: ile jeszcze sekund trzyma gardę po ostatnim wrogu w pobliżu   // gdzie był klatkę temu, ile cykli chodu przeszedł, czy dokańcza krok po zatrzymaniu
  };

  const latwo = q => 1 - (1 - q) * (1 - q);
  const ku = (a, b2, t) => a + Math.atan2(Math.sin(b2 - a), Math.cos(b2 - a)) * t;   // obrót o część kąta najkrótszą drogą

  // Poza bohatera: gdzie jest miecz i jak ustawione jest ciało.
  // pochyl: > 0 pochyla się do przodu, < 0 odchyla do tyłu; przysiad: < 1 przykuca, > 1 wyciąga się; wykrok: przednia noga idzie naprzód.
  // Cięższy miecz (waga) mocniej rzuca ciałem.
  function poza(b, gra) {
    const bron = gra.bron, L = bron.dlugosc, ciezar = bron.obrazenia, waga = 0.8 + 0.12 * ciezar;
    const sx = Math.cos(b.kat) >= 0 ? 1 : -1;
    const spoczynek = b.kat + (0.6 + 0.1 * ciezar) * sx;              // ciężki miecz wisi niżej, prawie wlecze się po ziemi
    const p = { sx, a: spoczynek, lift: 10 + 6 * ciezar, drgaj: 0, smuga: null, blok: false, reka: 13, blask: 0, L, szer: bron.szerokosc, pochyl: 0, przysiad: 1, wykrok: 0, wstecz: false };
    if (b.stan === 'cios' && b.cios) {
      const c = b.cios, kier = Math.sign(c.do - c.od) || 1;
      p.sx = Math.cos(c.kat) >= 0 ? 1 : -1;
      const cofniecie = 0.45 + 0.15 * ciezar;                          // jak daleko miecz idzie do tyłu przed cięciem
      const unies = -L * (0.2 + 0.15 * ciezar);                        // i jak wysoko się unosi (cięższy wyżej)
      if (c.faza === 'zamach') {
        const w = latwo(Math.min(1, c.t / Math.max(0.001, c.czasZamachu)));
        p.a = c.od - kier * cofniecie * w; p.lift = p.lift + (unies - p.lift) * w;
        p.pochyl = -0.13 * w * waga; p.przysiad = 1 - 0.07 * w; p.wykrok = 0.35 * w;      // bierze zamach: odchyla się i ugina nogi
      } else if (c.faza === 'laduje') {
        p.a = c.od - kier * (cofniecie + 0.2 * c.naladowanie); p.lift = unies * (1 + 0.2 * c.naladowanie);
        p.drgaj = 0.4 + c.naladowanie * 1.2; p.blask = 0;
        p.pochyl = -(0.15 + 0.07 * c.naladowanie) * waga; p.przysiad = 0.92 - 0.04 * c.naladowanie; p.wykrok = 0.45;
      } else if (c.faza === 'ciecie') {
        const q = Math.min(1, c.t / c.czasCiecia), r = (1 - q) * (1 - q), e = latwo(q);
        p.a = c.aktualny - kier * cofniecie * r; p.lift = unies * r + 6 * (1 - r);
        p.smuga = { od: c.od - kier * cofniecie, do: p.a, alfa: 1, mocny: c.mocny || c.finisz, finisz: c.finisz && !c.mocny, utknal: c.utknal, l0: unies, l1: p.lift, qf: q, gora: cieciezGory(c) };
        if (c.mocny) p.blask = 1 - q;
        p.pochyl = (-0.14 + (c.mocny ? 0.46 : 0.36) * e) * waga;                          // tnie: całe ciało idzie za mieczem
        p.przysiad = 1 + 0.07 * Math.sin(q * Math.PI) - 0.04 * e; p.wykrok = 0.45 + 0.55 * e;
      } else {                                                          // powrót: miecz ciągnie dalej, potem wraca do ręki
        const koniec = c.czasPowrotu + (c.utknal ? BOHATER.miecz.grzeznie : 0), k = Math.min(1, c.t / Math.max(0.001, koniec));
        const cel = c.utknal ? c.aktualny : c.do + kier * 0.18 * Math.min(1, k * 3);
        p.a = k < 0.6 ? cel : ku(cel, spoczynek, (k - 0.6) / 0.4); p.lift = 6 + (p.lift - 6) * Math.max(0, (k - 0.6) / 0.4);
        if (c.utknal) { p.drgaj = 1.6; p.pochyl = -0.12 * waga; p.wykrok = 0.9; p.przysiad = 0.95; }   // wyszarpuje miecz z cielska
        else { const r2 = Math.max(0, (k - 0.25) / 0.75); p.pochyl = 0.22 * waga * (1 - latwo(r2)); p.wykrok = 1 - latwo(r2); p.przysiad = 0.96 + 0.04 * r2; }
        if (c.t < 0.12) p.smuga = { od: c.od - kier * cofniecie, do: c.utknal ? c.aktualny : c.do, alfa: 1 - c.t / 0.12, mocny: c.mocny || c.finisz, finisz: c.finisz && !c.mocny, utknal: c.utknal, l0: unies, l1: 6, qf: 1 + c.t / 0.12 * 0.25, gora: cieciezGory(c) };
      }
    } else if (b.blok) {
      p.blok = true; p.reka = 16; p.pochyl = 0.06; p.przysiad = 0.94; p.wykrok = 0.4;    // garda: nisko, na szerokich nogach
    } else if (b.stan === 'unik') {
      const q = ogr(b.t / (b.unikCzas || BOHATER.unik.czas), 0, 1);
      p.wstecz = Math.cos(b.unikKat - b.kat) < -0.3;                                     // odskok do tyłu: dalej patrzy na wroga
      if (!p.wstecz) p.sx = Math.cos(b.unikKat) >= 0 ? 1 : -1;
      p.a = b.unikKat + Math.PI * 0.85 * p.sx; p.lift = 10;
      p.pochyl = (p.wstecz ? -0.22 : 0.32) * Math.sin(Math.min(1, q * 1.6) * Math.PI / 2) * (1 - q * 0.6);
      p.przysiad = 0.84 + 0.16 * q; p.wykrok = 0.8 * (1 - q);
    } else if (b.stan === 'zachwiany') {
      p.a = b.kat + 1.35 * sx; p.lift = 24; p.drgaj = 2.2; p.pochyl = -0.22; p.przysiad = 0.93;
    } else if (b.stan === 'wir') {
      p.drgaj = b.wirWciaga && !b.wirWybuchl ? 0.9 : 0;
    } else if (b.stan === 'klatwa') {                                    // klątwa: drży, gdy unosi rękę, potem przykuca z pięścią w ziemi
      const L = KLATWA.ladowanie, U = KLATWA.uderzenie;
      if (b.t < L) { const w = b.t / L; p.drgaj = 0.7 * w; p.przysiad = 1 - 0.04 * w; p.pochyl = -0.06 * w; }
      else if (b.t < L + U) { p.przysiad = 0.8; p.pochyl = 0.25; p.a = b.kat + 1.5 * sx; p.lift = 30; }
      else { const q = latwo(Math.min(1, (b.t - L - U) / KLATWA.wstawanie)); p.przysiad = 0.8 + 0.2 * q; p.pochyl = 0.25 * (1 - q); p.a = b.kat + 1.5 * sx; p.lift = 30 * (1 - q) + 10 * q; }
    } else if (b.idzie) p.pochyl = 0.07;
    return p;
  }

  // Klatka animacji bohatera z filmów. Cios idzie za fazą (zamach, cięcie, powrót), a nie za zegarem,
  // więc ten sam film pasuje do lekkiego i do wielkiego miecza. Chód idzie za przebytą drogą.
  const klatkaZ = (n, q) => { const l = A[n]; return l[Math.min(l.length - 1, Math.max(0, Math.floor(q * l.length)))]; };
  const klatkaPetli = (n, cykle) => { const l = A[n]; return l[((Math.floor(cykle * l.length) % l.length) + l.length) % l.length]; };
  const unikPionowy = (b) => Math.abs(Math.sin(b.unikKat)) > 0.7 && A.przewrot_przod && A.przewrot_tyl;   // w górę albo w dół, najwyżej 45° od pionu
  // Cięcie z góry (filmy Patryka z Flow, 30 XI): drugie cięcie w serii, to idące „w drugą stronę” (kier -1), gdy jest film.
  const cieciezGory = c => c && c.kier < 0 && !!A.zamach_g;
  function klatkaBohatera(b, tUp) {
    // v270: obóz Kurhanu. Przy ogniu wbija miecz w ziemię i klęczy na nim (klatki wiru, bez wiru), na posłaniu leży (ostatnia klatka upadku)
    if (RYS.spiLezac && b.spi && A.upadek) return A.upadek[A.upadek.length - 1];   // E0.3ap: cecha rozdziału
    // v286 (Ati z Flow, plan 5.10, Patryk: „siadanie normalnie, a nie że wbija miecz”): siada na ziemi, miecz kładzie obok, potem wstaje
    if (b.siedzi && A.siada) { const t = b.siedziT || 0; return t < 1.0 ? klatkaZ('siada', t) : A.siedzi[Math.floor((t - 1.0) * 6) % A.siedzi.length]; }
    if (b.wstajeZOgnia > 0 && A.wstaje_o) return klatkaZ('wstaje_o', 1 - b.wstajeZOgnia / OBOZ.siedzi.wstaje);
    if (b.siedzi && A.wir_lad) { const t = b.siedziT || 0; return t < 0.7 ? klatkaZ('wir_lad', t / 0.7) : A.wir_trzyma[Math.floor((t - 0.7) * 3) % A.wir_trzyma.length]; }
    if (b.wstajeZOgnia > 0 && A.wir_wstaje) return klatkaZ('wir_wstaje', 1 - b.wstajeZOgnia / OBOZ.siedzi.wstaje);
    if (b.stan === 'wir') {                                               // v252: Wir z bagna: wbija miecz, klęczy na nim, wyrywa ostrze
      const W = WIR, t = b.t, tr = W.wciaga + W.wybuch;
      if (!A.wir_lad) return t < W.wbija ? klatkaZ('klatwa_lad', t / W.wbija) : t < W.wbija + tr ? klatkaZ('klatwa_uderz', 1) : klatkaZ('klatwa_wstaje', (t - W.wbija - tr) / W.wstaje);
      if (t < W.wbija) return klatkaZ('wir_lad', t / W.wbija);
      if (t < W.wbija + tr) return klatkaZ('wir_trzyma', (t - W.wbija) / tr);
      return klatkaZ('wir_wstaje', (t - W.wbija - tr) / W.wstaje);
    }
    if (b.stan === 'doskok' && A.doskok_o) {                              // v280: Doskok wędrowca (dar po wędrowcu)
      const U = UMIEJETNOSCI.doskok, t = b.t;
      if (t < U.przysiad) return klatkaZ('doskok_z', t / U.przysiad);
      if (t < U.przysiad + U.lot) return klatkaZ('doskok_l', (t - U.przysiad) / U.lot);
      if (t < U.przysiad + U.lot + U.obrot) return klatkaZ('doskok_o', (t - U.przysiad - U.lot) / U.obrot);
      return klatkaZ('doskok_k', (t - U.przysiad - U.lot - U.obrot) / U.wstaje);
    }
    if (b.stan === 'klatwa') {
      const L = KLATWA.ladowanie, U = KLATWA.uderzenie;
      if (b.t < L) return klatkaZ('klatwa_lad', b.t / L);
      if (b.t < L + U) return klatkaZ('klatwa_uderz', (b.t - L) / U);
      return klatkaZ('klatwa_wstaje', (b.t - L - U) / KLATWA.wstawanie);
    }
    if (b.stan === 'upadl') return klatkaZ('upadek', (czas - stanRys.upadlOd) / 1.4);   // osuwa się na kolana i pada na bok
    if (b.stan === 'zachwiany') return klatkaZ('rana', 0.15 + 0.8 * Math.min(1, b.t / Math.max(0.01, b.trwanie)));
    // v266: rzut bombą i nożami; v268: film rzutu z Flow (Patryk, wybór Atiego). Klatka 11 animacji to wyrzut: do niej zamach
    // (noże zaczynają od klatki r.od, miecz już w lewej ręce), po niej ręka wyciągnięta i miecz wraca do gardy.
    if (b.rzut && b.stan === 'wolny' && (A.rzut || A.klatwa_lad)) {
      const r = b.rzut;
      if (!A.rzut) return A.klatwa_lad[r.t < r.wypusc * 0.45 ? 0 : r.t < r.wypusc + 0.08 ? 1 : 0];
      const L = A.rzut, W = 11, od = Math.min(r.od || 0, W);
      const i = r.t < r.wypusc ? od + Math.floor((W - od) * r.t / r.wypusc) : W + Math.floor((L.length - 1 - W) * Math.min(1, (r.t - r.wypusc) / Math.max(0.01, r.czas - r.wypusc)));
      return L[Math.min(L.length - 1, i)];
    }
    if (b.stan === 'cios' && b.cios) {
      const c = b.cios, g = c.finisz && A.zamach_f ? '_f' : cieciezGory(c) ? '_g' : '';   // v202: finisz (co trzeci cios) ma własny film z Flow            // co drugie cięcie w serii z góry (Patryk, 30 XI: „jak z góry mieczem tnie”)
      if (c.faza === 'zamach') return klatkaZ('zamach' + g, c.t / Math.max(0.001, c.czasZamachu));
      if (c.faza === 'laduje') return klatkaZ('zamach' + g, 1);
      if (c.faza === 'ciecie') return klatkaZ('ciecie' + g, c.t / Math.max(0.001, c.czasCiecia));
      const koniec = c.czasPowrotu + (c.utknal ? BOHATER.miecz.grzeznie : 0);
      return klatkaZ('powrot' + g, c.utknal ? 0 : c.t / Math.max(0.001, koniec));
    }
    // cofanie się w gardzie z filmu (dwuręczny, Patryk z Flow, 24 XI 19:46): jeden krok filmu na jeden krok gardy z walka.js
    // v202 (Patryk z Flow, 1 XII): udane parowanie to własny film: podrywa miecz, iskry na ostrzu, wraca do gardy
    if (A.parowanie && czas - stanRys.parowanieOd < 0.45) return klatkaZ('parowanie', (czas - stanRys.parowanieOd) / 0.45);
    if (b.blok && b.idzie && A.cofa && czas - stanRys.blokCios >= 0.4 && czas - stanRys.blokOd >= 0.2) return klatkaPetli('cofa', stanRys.cofaFaza * (A === AB ? 0.5 : 1));   // film zwykłego miecza ma w pętli dwa kroki
    if (b.blok && A.blok_trzyma) {
      // blok z filmu (Patryk, 24 XI 15:17: „żeby lepiej wygląda animacja blokowania”): unosi miecz w 0,2 s, trzyma
      // (klatki tam i z powrotem, powoli), a cios w ostrze odpycha go na 0,4 s i wraca do trzymania
      const tc = czas - stanRys.blokCios;
      if (tc < 0.4) return klatkaZ('blok_cios', tc / 0.4);
      const tu = czas - stanRys.blokOd;
      if (tu < 0.2) return klatkaZ('blok_unosi', tu / 0.2);
      const l = A.blok_trzyma.length, i = Math.floor((tu - 0.2) * 6) % (2 * l - 2); return A.blok_trzyma[i < l ? i : 2 * l - 2 - i];
    }
    if (b.blok) return klatkaZ('blok', Math.min(0.99, (czas - stanRys.blokOd) / 0.15));   // unosi miecz do bloku w 0,15 s, potem trzyma
    if (b.flash > 0) return klatkaZ('rana', (1 - b.flash / 0.25) * 0.55);
    if (b.stan === 'unik') {   // unik to przewrót w stronę uniku; w górę i w dół koziołek plecami albo przodem (niżej)
      if (unikPionowy(b)) return klatkaZ(Math.sin(b.unikKat) > 0 ? 'przewrot_przod' : 'przewrot_tyl', b.t / (b.unikCzas || BOHATER.unik.czas));
      return klatkaZ('przewrot', b.t / (b.unikCzas || BOHATER.unik.czas));
    }
    // Wyciąga miecz, gdy zaczyna się walka, i chowa go po niej (film Patryka z Flow, 24 XI; chowanie to ten sam film wstecz).
    // Ma pierwszeństwo przed chodem, żeby było go widać także w ruchu.
    if (stanRys.miecz === 'wyciaga' || stanRys.miecz === 'chowa') return klatkaZ('wyciaga', stanRys.mieczP);
    // picie mikstury i podnoszenie z ziemi (filmy Patryka, 27 XI): tylko gdy stoi; ruch albo walka przerywa
    if (stanRys.jedno && czas >= stanRys.jedno.od) {
      const j = stanRys.jedno, q = j.schyla ? (b.schyla > 0 ? 1 - b.schyla / j.dl : 1) : (czas - j.od) / j.dl;   // skłon po łup idzie równo z postojem w walka.js
      if (q >= 1 || (b.idzie && !(b.schyla > 0)) || b.stan !== 'wolny' || b.blok || !A[j.n]) stanRys.jedno = null; else return klatkaZ(j.n, q);   // b.schyla: w klatce podniesienia jeszcze szedł, więc skłon nie może tego przerwać (Patryk, 27 XI 10:59)
    }
    if (b.idzie || stanRys.dochodzi > 0) return klatkaPetli(stanRys.ruchR || stanRys.ruch, stanRys.krok);
    // W walce stoi w gardzie z mieczem uniesionym przed sobą; gdy wokół pusto, opuszcza miecz i oddycha (Patryk, 24 XI).
    // Klatki gardy idą tam i z powrotem, powoli, jak ważenie miecza w dłoniach.
    if (A.wyciaga ? stanRys.miecz === 'w_dloni' : stanRys.walka > 0) { const l = A.gotowosc.length, i = Math.floor(czas * 4) % (2 * l - 2); return A.gotowosc[i < l ? i : 2 * l - 2 - i]; }
    // Poza walką, z mieczem w pochwie, stoi prosto przodem do nas (Patryk, 24 XI 14:54: dawny oddech z filmu wyglądał,
    // „jakby był cały czas na chodzie”). Klatki idą tam i z powrotem, powoli, jak oddech.
    if (A.stoi && stanRys.miecz === 'schowany') { const l = A.stoi.length, i = Math.floor(czas * 3) % (2 * l - 2); return A.stoi[i < l ? i : 2 * l - 2 - i]; }
    return klatkaPetli('spoczynek', czas * 8 / A.spoczynek.length);       // oddech jak w filmie: 8 klatek na sekundę
  }
  // ustawia obraz bohatera: stopy w (x, y), pochylenie lx, przysiad sy (szerokość zmienia się odwrotnie, żeby ciało nie traciło masy)
  // Patryk (6 XII 23:22): jedna stała wysokość sylwetki bohatera dla wszystkich zestawów animacji (walka i przyszła eksploracja z Paczki 5).
  // Nowy zestaw z wideo skalować tak, żeby stojąca postać miała WYS_SYLWETKI jednostek od podeszew do czubka głowy (bez miecza nad głową),
  // anchor (0,5; 1,0) na podeszwach. Wtedy przy przełączaniu animacji postać nie zmienia rozmiaru.
  const WYS_SYLWETKI = 88.16;   // kanoniczny wzrost z planu wizualnego; zgodny z komentarzem skali posłania (~88,2 px)
  function ustawPostac(sp, k, sx, x, y, lx, sy, obrot) {
    sp.texture = k.t; sp.anchor.set(k.ax, k.ay);
    sp.scale.set(SKALA_B * (PATRZY_B === sx ? 1 : -1) / Math.sqrt(sy), SKALA_B * sy);
    sp.skew.set(-lx, 0); sp.rotation = obrot; sp.position.set(x, y);
  }

  // rysuje bohatera kodem do grafiki g, stopy w (0,0); p to poza z poza()
  function rysujBohatera(g, b, gra, p, alfaCala = 1) {
    const sx = p.sx, X = v => v * sx;
    const krok = b.idzie && b.stan !== 'unik' ? Math.sin(b.chod) : 0;
    const pod = b.idzie && b.stan !== 'unik' ? Math.abs(Math.cos(b.chod)) * 2 : 0;
    const wk = p.wykrok;
    const dj = p.drgaj ? (Math.random() - 0.5) * p.drgaj : 0;
    const oy = -pod;
    const wiel = (pts) => { const w = new Array(pts.length); for (let i = 0; i < pts.length; i += 2) { w[i] = X(pts[i]) + dj; w[i + 1] = pts[i + 1] + oy; } return w; };
    const ksztalt = (pts, kolor, lw = 1.6) => { g.lineStyle(lw, OB, alfaCala); g.beginFill(kolor, alfaCala); g.drawPolygon(wiel(pts)); g.endFill(); };
    const elipsa = (x, y, rx, ry, kolor, lw = 1.6) => { g.lineStyle(lw, OB, alfaCala); g.beginFill(kolor, alfaCala); g.drawEllipse(X(x) + dj, y + oy, rx, ry); g.endFill(); };

    // ręka z mieczem: dłoń w świecie, nie odbijana
    const srodek = { x: dj, y: -44 + oy };
    let hx, hy, tx2, ty2;
    if (p.blok) {
      hx = srodek.x + Math.cos(b.kat) * p.reka; hy = srodek.y + Math.sin(b.kat) * p.reka * PERSP - 6;
      const kp = b.kat - sx * (Math.PI / 2 - 0.55);
      tx2 = hx + Math.cos(kp) * p.L * 0.85; ty2 = hy + Math.sin(kp) * p.L * 0.85 * PERSP - 14;
    } else {
      hx = srodek.x + Math.cos(p.a) * p.reka; hy = srodek.y + Math.sin(p.a) * p.reka * PERSP;
      tx2 = hx + Math.cos(p.a) * p.L; ty2 = hy + Math.sin(p.a) * p.L * PERSP + p.lift;
    }
    const mieczZa = ty2 < hy - 8;              // ostrze w górę ekranu: chowa się za plecami
    p.ostrze = { hx, hy: hy, tx: tx2, ty: ty2 };

    const ramie = { x: X(8) + dj, y: -56 + oy };
    if (mieczZa) { rysujMiecz(g, hx, hy, tx2, ty2, alfaCala, p); rysujReke(g, ramie, hx, hy, alfaCala); }

    // futro zwisające z pleców
    ksztalt([-8, -62, -17, -50, -21, -30, -19, -14, -15, -19, -12, -11, -8, -18, -4, -13, -2, -56], 0x2f2b28);
    g.lineStyle(1, 0x4a4540, alfaCala); g.moveTo(X(-12) + dj, -50 + oy); g.lineTo(X(-15) + dj, -20 + oy); g.moveTo(X(-7) + dj, -52 + oy); g.lineTo(X(-8) + dj, -22 + oy);
    // druga ręka
    g.lineStyle(6.2, OB, alfaCala); g.moveTo(X(-8) + dj, -56 + oy); g.lineTo(X(-11 - krok * 2) + dj, -36 + oy);
    g.lineStyle(4, 0x5a4a3c, alfaCala); g.moveTo(X(-8) + dj, -56 + oy); g.lineTo(X(-11 - krok * 2) + dj, -36 + oy);
    // nogi i buty: od bioder do stóp; w wykroku przednia noga idzie naprzód, tylna się zapiera
    for (const [bx0, cx, kol] of [[-4, -5 + krok * 4 - wk * 6, 0x37302a], [4, 4 - krok * 4 + wk * 8, 0x433a32]]) {
      ksztalt([bx0 - 3.8, -34, bx0 + 3.8, -34, cx + 3.3, -7, cx - 3.3, -7], kol);
      ksztalt([cx - 4, -9, cx + 4, -9, cx + 7.5, -1, cx - 4.2, -1], 0x2a231d);
    }
    // tułów: połatana skórzana kurta
    ksztalt([-11, -61, 11, -61, 13, -31, -13, -31], 0x433830);
    g.lineStyle(0); g.beginFill(0x55473b, alfaCala); g.drawRect(X(sx > 0 ? -8 : 2) + dj, -52 + oy, 6, 7); g.endFill();
    g.lineStyle(0.8, 0x1a1410, alfaCala);
    for (let k = 0; k < 3; k++) { const x0 = X(-8 + k * 2.2) + dj; g.moveTo(x0, -53 + oy); g.lineTo(x0, -51 + oy); }
    // kolczuga spod kurty
    ksztalt([-13, -32, 13, -32, 13, -25, 10, -22, 7, -25, 4, -22, 1, -25, -2, -22, -5, -25, -8, -22, -11, -25, -13, -22], 0x767a81, 1.2);
    // pas
    ksztalt([-13.5, -35, 13.5, -35, 13.5, -31, -13.5, -31], 0x2b221b, 1.2);
    elipsa(2, -33, 2.2, 1.8, 0xa29d92, 0.8);
    // wilcze futro na ramionach
    ksztalt([-17, -56, -15, -64, -11, -62, -8, -68, -3, -64, 1, -70, 5, -65, 9, -67, 12, -62, 16, -58, 12, -53, 5, -56, -4, -54, -12, -52], 0x8f897e);
    g.lineStyle(1, 0x5c574f, alfaCala);
    g.moveTo(X(-9) + dj, -60 + oy); g.lineTo(X(-6) + dj, -57 + oy); g.moveTo(X(1) + dj, -63 + oy); g.lineTo(X(3) + dj, -58 + oy);
    // naramiennik z ciemnej stali
    elipsa(9, -57, 7.2, 5, 0x8d939b, 1.4);
    g.lineStyle(0); g.beginFill(0xd8dce0, alfaCala); g.drawCircle(X(9) + dj, -58 + oy, 1); g.endFill();
    // głowa
    elipsa(3, -71, 7.8, 7.8, 0xb48d72);
    ksztalt([-5, -71, -6, -78, -2, -81.5, 3, -80.5, 8, -80, 10.5, -76.5, 9, -74, 5, -77, 0, -76, -3, -72.5], 0x231d19, 1.2);
    g.lineStyle(0); g.beginFill(0x1a1310, alfaCala); g.drawCircle(X(7.2) + dj, -71.5 + oy, 1.1); g.endFill();
    g.lineStyle(1.1, 0x7a3a30, alfaCala); g.moveTo(X(4.5) + dj, -69 + oy); g.lineTo(X(8.5) + dj, -66 + oy);   // blizna na policzku

    if (!mieczZa) { rysujReke(g, ramie, hx, hy, alfaCala); rysujMiecz(g, hx, hy, tx2, ty2, alfaCala, p); }
    return p;
  }

  function rysujReke(g, ramie, hx, hy, al) {
    g.lineStyle(7, OB, al); g.moveTo(ramie.x, ramie.y); g.lineTo(hx, hy);
    g.lineStyle(4.6, 0xa98670, al); g.moveTo(ramie.x, ramie.y); g.lineTo(hx, hy);
    // bandaż i czarne żyły klątwy
    const mx = (ramie.x + hx) / 2, my = (ramie.y + hy) / 2;
    g.lineStyle(4.6, 0xd6ccb8, al); g.moveTo(mx + (hx - mx) * 0.15, my + (hy - my) * 0.15); g.lineTo(mx + (hx - mx) * 0.55, my + (hy - my) * 0.55);
    g.lineStyle(0.9, 0x150f18, al); g.moveTo(ramie.x + 1, ramie.y + 2); g.lineTo(mx - 1, my); g.lineTo(mx + 1, my + 1);
    // karwasz przy nadgarstku
    g.lineStyle(5.4, 0x4a3c30, al); g.moveTo(hx + (ramie.x - hx) * 0.22, hy + (ramie.y - hy) * 0.22); g.lineTo(hx + (ramie.x - hx) * 0.08, hy + (ramie.y - hy) * 0.08);
  }

  function rysujMiecz(g, hx, hy, tx2, ty2, al, p) {
    const dx = tx2 - hx, dy = ty2 - hy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux;
    // łańcuch od głowicy do nadgarstka
    const gx = hx - ux * 10, gy = hy - uy * 10;
    g.lineStyle(1.3, 0x2a1a10, al); g.beginFill(0x8a5630, al);
    for (let i = 1; i <= 4; i++) { const t = i / 5; g.drawEllipse(gx + (hx - gx) * t - px * 2 + Math.sin(i) * 1.5, gy + (hy - gy) * t + 3 + i * 1.6, 1.8, 1.3); }
    g.endFill();
    // rękojeść i głowica
    g.lineStyle(4.4, OB, al); g.moveTo(gx, gy); g.lineTo(hx + ux * 3, hy + uy * 3);
    g.lineStyle(2.6, 0x3a2a1e, al); g.moveTo(gx, gy); g.lineTo(hx + ux * 3, hy + uy * 3);
    g.lineStyle(1.2, OB, al); g.beginFill(0x6f747b, al); g.drawCircle(gx, gy, 2.6); g.endFill();
    // jelec
    const jx = hx + ux * 4, jy = hy + uy * 4;
    g.lineStyle(5, OB, al); g.moveTo(jx - px * 8, jy - py * 8); g.lineTo(jx + px * 8, jy + py * 8);
    g.lineStyle(3, 0x4d4842, al); g.moveTo(jx - px * 8, jy - py * 8); g.lineTo(jx + px * 8, jy + py * 8);
    // ostrze: ciemne żelazo z jasną krawędzią i wyszczerbieniem
    const bx = hx + ux * 6, by = hy + uy * 6, sz = p.szer;
    const pts = [bx + px * sz, by + py * sz, tx2 - ux * 8 + px * sz * 0.8, ty2 - uy * 8 + py * sz * 0.8, tx2, ty2,
      tx2 - ux * 8 - px * sz * 0.8, ty2 - uy * 8 - py * sz * 0.8,
      bx + ux * L * 0.55 - px * sz * 0.95, by + uy * L * 0.55 - py * sz * 0.95,
      bx + ux * (L * 0.55 - 3) - px * sz * 0.35, by + uy * (L * 0.55 - 3) - py * sz * 0.35,
      bx + ux * (L * 0.55 - 6) - px * sz, by + uy * (L * 0.55 - 6) - py * sz,
      bx - px * sz, by - py * sz];
    g.lineStyle(1.6, OB, al); g.beginFill(0x5c6067, al); g.drawPolygon(pts); g.endFill();
    g.lineStyle(1, 0x34373c, al); g.moveTo(bx, by); g.lineTo(bx + ux * L * 0.7, by + uy * L * 0.7);
    g.lineStyle(1.1 + p.blask * 1.6, p.blask > 0.05 ? 0xffd890 : 0xdfe3e8, 0.9 * al); g.moveTo(bx + px * sz * 0.8, by + py * sz * 0.8); g.lineTo(tx2 - ux * 6 + px * sz * 0.6, ty2 - uy * 6 + py * sz * 0.6);
  }


  // Światło na postaciach (v167): każda postać ma kolor od świateł, przy których stoi. Daleko od ognia jest chłodniejsza i ciemniejsza,
  // przy ognisku, pochodni albo latarni ciepła i jasna. Mnoży kolor, który postać już ma (błysk rany, kolor zastępczy).
  // ?bezobrobki wyłącza też to.
  const oswietlenie = !new URLSearchParams(location.search).has('bezobrobki');
  // v169 (Patryk 30 XI: „dynamiczne światło ognisk, pochodni i zielonej magii”): każde światło ma kolor. Ogień i pochodnie grzeją
  // na pomarańczowo, klątwa (portale, totemy, kule wiedźmy, R bohatera) barwi postacie na fioletowo, kocioł wiedźmy na zielono.
  // Magiczne źródła bierzemy z blasków na ziemi (każdy blask w kolorze innym niż ogień świeci też na postacie).
  const CIEPLY = [1, 0.86, 0.66];
  const kolorSwiatla = (t) => [0.5 + 0.5 * ((t >> 16) & 255) / 255, 0.5 + 0.5 * ((t >> 8) & 255) / 255, 0.5 + 0.5 * (t & 255) / 255];
  function oswietlPostacie(gra, fx, fy, ogienSila, ogienSkala, czas) {
    if (!oswietlenie) return;
    const noc = Math.min(1, (gra.mroczek || 0) / 0.6);
    const zr = [[fx, fy - 15, 560 * ogienSkala, 0.95 * (0.35 + 0.65 * ogienSila) * (0.92 + 0.08 * Math.sin(czas * 9.1)), CIEPLY]];
    for (const p of plomienieRzeczy) zr.push([p.x, p.y + 10, 300, 0.8, CIEPLY]);
    if (rzeczyZiemi) for (const [x, y, r, m] of rzeczyZiemi.swiatla(gra)) zr.push([x, y, r, m, CIEPLY]);   // v791
    latarnieS.forEach((L, i) => { const o = gra.latarnie ? gra.latarnie[i].ogien : 0; if (o > 0.001) zr.push([L.x, L.y + 10, LATARNIA.zasieg * 1.4, 0.8 * Math.min(1, o * 1.5), CIEPLY]); });
    for (const bl of blaski.children) {
      const t = bl.tint; if (!bl.visible || bl.alpha < 0.05 || (t & 255) < ((t >> 16) & 255) * 0.8) continue;   // ciepłe blaski już są wyżej
      zr.push([bl.x, bl.y + 10, Math.max(160, bl.width * 1.5), Math.min(1, bl.alpha * 1.2), kolorSwiatla(t)]);
    }
    for (const p of gra.pociski || []) if (!p.noz) zr.push([p.x, p.y, 240, 1, kolorSwiatla(p.gus ? 0x9ac070 : 0xff5058)]);   // v465: ognik Guślarza świeci zielonkawo   // kula leci i oświetla po drodze
    stanRys.zrodla = zr;
    pulaPoswiaty.start(); pulaCieniRzuc.start(); pulaBocznegoCienia.start();
    // v862: postacie wpisuje na listę dodanie do warstwy, zamiast szukania ich co klatkę wśród 12 tysięcy obrazków
    if (noweAkt.length) { for (const c of noweAkt) if (c.oswietl && !oswietleni.includes(c)) oswietleni.push(c); noweAkt.length = 0; }
    const lista = oswietleni.filter(sp => sp.parent === aktorzy && sp.visible && sp.texture && sp.texture !== P.Texture.EMPTY).sort((q, w) => q.zIndex - w.zIndex);
    // plan 3.16 (spadek do 51 kl./s przy 34 potworach): każdy filtr na postaci to osobne przejście karty graficznej. W tłumie
    // brzegi światła i tusz dostaje tylko 12 postaci najbliżej bohatera, dalsze sam kolor światła
    const bh = gra.bohater, tlum = lista.length > 14, blisko = new Set(tlum ? lista.slice().sort((a, c) => Math.hypot(a.x - bh.x, a.y - bh.y) - Math.hypot(c.x - bh.x, c.y - bh.y)).slice(0, 12) : lista);
    for (const sp of lista) if (filtrTuszu && sp.tusz) { const chce = blisko.has(sp); if (chce !== !!(sp.filters && sp.filters.length)) sp.filters = chce ? [filtrTuszu] : null; }
    for (const sp of lista) {                                          // v181: cień od dwóch najmocniejszych źródeł
      let a = null, b2 = null;
      for (const z of zr) {
        const dx = sp.x - z[0], dy = (sp.y - z[1]) * 1.3, d = Math.hypot(dx, dy); if (d >= z[2] || d < 30) continue;   // v184: bliżej niż 30 to własny blask postaci (klątwa w dłoni), nie źródło z boku
        const q = 1 - d / z[2], m = q * z[3]; if (m < 0.08) continue;
        const o = { dx, dy: sp.y - z[1], d, m, q };
        if (!a || m > a.m) { b2 = a; a = o; } else if (!b2 || m > b2.m) b2 = o;
      }
      sp._sw = a;
      for (const o of [a, b2]) {
        if (!o) continue;
        const L = Math.hypot(o.dx, o.dy) || 1, ux = o.dx / L, uy = o.dy / L;
        const c = pulaCieniRzuc.wez(); c.texture = sp.texture; c.anchor.copyFrom(sp.anchor); c.position.set(sp.x, sp.y + 1);
        const dl = 0.35 + 0.75 * (1 - o.q);                                    // daleko od ognia dłuższy
        c.scale.set(sp.scale.x, -Math.abs(sp.scale.y) * dl * (0.55 + 0.45 * Math.abs(uy)));   // odbity w dół, spłaszczony przy świetle z boku
        c.rotation = Math.atan2(-ux, uy);                                      // wierzchołek cienia w stronę od światła
        c.alpha = Math.min(0.55, 0.65 * o.m) * sp.alpha * (0.4 + 0.6 * noc);
      }
    }
    pulaCieniRzuc.koniec();
    const aR = 1 - 0.2 * noc, aG = 1 - 0.16 * noc, aB = 1 - 0.07 * noc;            // noc: chłodny półmrok
    for (const sp of lista) {
      let w = 0, kr = 0, kg = 0, kb = 0;
      for (const [x, y, r, s, c] of zr) { const d = Math.hypot(sp.x - x, (sp.y - y) * 1.3); if (d < r) { const q = 1 - d / r, m = q * q * s; w += m; kr += m * c[0]; kg += m * c[1]; kb += m * c[2]; } }
      if (w > 0.001) { kr /= w; kg /= w; kb /= w; }
      w = Math.min(1, w) * (sp === bohS && KLIMAT?.bohOgien ? 1 - 0.55 * KLIMAT.bohOgien * przyOgniu(sp) : 1);
      const r = aR + (kr - aR) * w, g = aG + (kg - aG) * w, b = aB + (kb - aB) * w;
      const t = sp.tint;
      sp.tint = (Math.round(((t >> 16) & 255) * Math.min(1, r)) << 16) | (Math.round(((t >> 8) & 255) * Math.min(1, g)) << 8) | Math.round((t & 255) * Math.min(1, b));
      // kierunek światła na ekranie: do najmocniejszego źródła, a bez źródła z góry z lewej (księżyc nad lasem)
      const sw = sp._sw, hh = Math.abs(sp.texture.height * sp.scale.y) * 0.5;
      let lx = -0.45, ly = -0.9, sila = 0;
      if (sw) { const dx = -sw.dx, dy = -(sw.dy - hh * 0.6), L = Math.hypot(dx, dy) || 1; lx = dx / L; ly = dy / L; sila = Math.min(1, sw.m * 1.4); }
      { const L = Math.hypot(lx, ly) || 1; lx /= L; ly /= L; }
      const px = 2.4 * (renderer.resolution || 1) * Math.max(0.6, zoom);   // grubość brzegu w pikselach ekranu
      if (!blisko.has(sp)) continue;   // plan 3.16
      { const c = pulaBocznegoCienia.wez();                               // ciemny bok od strony z dala od światła: zawsze, mocniej przy ogniu
        c.texture = sp.texture; c.anchor.copyFrom(sp.anchor); c.scale.copyFrom(sp.scale); c.skew.copyFrom(sp.skew); c.rotation = sp.rotation;
        c.position.copyFrom(sp.position); c.zIndex = sp.zIndex + 0.001; c.alpha = sp.alpha * (0.28 + 0.32 * sila) * (0.5 + 0.5 * noc);
        if (c.krawedz) { const u = c.krawedz.uniforms.uDir; u[0] = -lx * px * 1.6; u[1] = -ly * px * 1.6; } else c.visible = false; }
      if ((w > 0.04 && noc > 0.2) || (sila > 0.05 && noc > 0.2)) {   // blask na postaci: światło w kolorze źródeł, najmocniej na brzegu od ognia
        const o = pulaPoswiaty.wez(); o.texture = sp.texture; o.anchor.copyFrom(sp.anchor); o.scale.copyFrom(sp.scale); o.skew.copyFrom(sp.skew);
        o.rotation = sp.rotation; o.position.copyFrom(sp.position); o.zIndex = sp.zIndex + 0.002;
        const nas = (v) => Math.max(0, Math.min(1, (v - 0.55) * 2.2));   // z koloru światła z powrotem pełny kolor blasku
        if (o.krawedz) {
          const f = o.krawedz.uniforms; f.uDir[0] = lx * px; f.uDir[1] = ly * px; f.uKolor[0] = nas(kr); f.uKolor[1] = nas(kg); f.uKolor[2] = nas(kb); f.uTlo = 0.04;
          o.tint = 0xffffff; o.alpha = sp.alpha * Math.min(0.6, 0.7 * Math.max(w, sila)) * noc * (sp === bohS && KLIMAT?.bohOgien ? 1 - 0.7 * KLIMAT.bohOgien * przyOgniu(sp) : 1) * (ROZDZIAL.id === 'kurhan' ? 1 - 0.75 * DZIEN.ile : 1);   // v900, paczka 1: w dzień złote plamy na brzegach siedzącego Wędrowca wyglądały jak resztki starej ławki
        } else { o.alpha = sp.alpha * 0.3 * w * noc; o.tint = (Math.round(255 * nas(kr)) << 16) | (Math.round(255 * nas(kg)) << 8) | Math.round(255 * nas(kb)); }
      }
    }
    pulaPoswiaty.koniec(); pulaBocznegoCienia.koniec();
  }
  // ---------- jedna klatka ----------
  let czas = 0;
  let deszczW = null;   // v866
  const krople = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random(), v: 0.9 + Math.random() * 0.6, d: 0.6 + Math.random() * 0.8 }));

  // Uderzenie klątwy: fala po ziemi, pioruny w górę, odłamki, pęknięcia zostają na ziemi.
  // v252: wybuch Wiru z bagna: zielono-czarna fala błota, bryzgi i pęknięcia jak po klątwie, ale w kolorach bagna
  function wybuchWiru(z) {
    vfx('vfx-wyjscie-ziemia-anim', z.x, z.y - 42, { szer: 330, czas: 0.8, add: false, barwa: 0xb4c886, gdzie: 'aktorzy' }); efUm.wirWybuch(z.x, z.y, z.zasieg);   // v730: korona błota zamiast zielonych kółek
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, w = i % 2; obloczek(z.x + Math.cos(a) * (w ? 34 : 62), z.y + Math.sin(a) * (w ? 18 : 36), Math.cos(a) * losuj(60, 130), Math.sin(a) * 50 - (w ? losuj(120, 230) : losuj(30, 80)), 8, losuj(22, 46), losuj(0.55, 1.05), 0.62, w ? 0x141a0e : 0x2b3420, false); }
    stanRys.kop.y += 10; stanRys.ucisk = 1.4;   // audyt_v348: nie zerujemy stanRys.wir od razu — wir kręci się dalej i miękko zanika po pełnym czasie trwania
    fala({ x: z.x, y: z.y, czas: 0.6, r0: 20, r1: z.zasieg * 2.2, sila: 24, kolor: KOLOR_FALI.wir });
    napis('Wir z bagna', z.x, z.y - 110, 0x9ef0a0);
  }
  // v262: bomba z prochem: pomarańczowy błysk, ziemia i dym w górę, fala jak po przemianie
  function wybuchBomby(z) {
    pierscienie.push({ x: z.x, y: z.y, r0: 16, r1: z.zasieg * 1.3, t: 0, czas: 0.45, kolor: 0xff9a40, ziemia: true, gr: 4 });
    pierscienie.push({ x: z.x, y: z.y, r0: 8, r1: z.zasieg * 0.8, t: 0, czas: 0.2, kolor: 0xfff0c0, ziemia: true });
    for (let i = 0; i < 26; i++) { const a = losuj(0, TAU), v = losuj(160, 380); obloczek(z.x, z.y - 6, Math.cos(a) * v, Math.sin(a) * v * PERSP - losuj(40, 120), 2, losuj(4, 9), losuj(0.35, 0.7), 0.9, Math.random() < 0.6 ? 0x2a2018 : 0xff8a30, false); }
    for (let i = 0; i < 12; i++) { const a = losuj(0, TAU); obloczek(z.x + Math.cos(a) * 30, z.y + Math.sin(a) * 14, Math.cos(a) * 40, -losuj(40, 90), 6, losuj(26, 44), losuj(0.9, 1.5), 0.55, 0x2a2622, false); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; kurz(z.x + Math.cos(a) * 16, z.y + Math.sin(a) * 8, a, 1, 2.4); }
    if (!vfx('vfx-bomba-anim', z.x, z.y - 34, { szer: Math.max(240, z.zasieg * 2.4), czas: 0.95, add: false })) blysk('iskry_wybuch', z.x, z.y - 30, null, 220, 0.45, true);   // v304: wybuch z gifa Atiego
    else vfx('vfx-bomba-anim', z.x, z.y, { szer: Math.max(200, z.zasieg * 2), czas: 0.6, ziemia: true, alfa: 0.5 });   // i jego odbicie na ziemi
    stanRys.kop.y += 6;
    fala({ x: z.x, y: z.y, czas: 0.5, r0: 20, r1: z.zasieg * 2, sila: 28, kolor: KOLOR_FALI.przemiana });
  }
  function uderzenieKlatwy(z) {
    klatwaObraz.wybuch(z.x, z.y, z.zasieg); stanRys.kop.y += 10; stanRys.kop.x += losuj(-6, 6); stanRys.ucisk = 1.6;   // v618: czarny pierścień i odłamki zamiast plamy
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; kurz(z.x + Math.cos(a) * 14, z.y + Math.sin(a) * 7, a, 1, 2.2); }
    for (let i = 0; i < 10; i++) { const a = losuj(0, TAU), v = losuj(120, 260); obloczek(z.x, z.y - 6, Math.cos(a) * v, Math.sin(a) * v * PERSP, 2, 4, losuj(0.3, 0.5), 0.9, 0x1a0f24, true); }
    // osmalona ziemia: krótkie kreski na zewnątrz, rysowane raz do śladów
    const g = new P.Graphics();
    for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + losuj(-0.1, 0.1), r = z.zasieg * losuj(0.5, 0.78), d = losuj(14, 46); g.lineStyle(losuj(2, 4.5), 0x0b0710, losuj(0.22, 0.42)); g.moveTo(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r * PERSP); g.lineTo(z.x + Math.cos(a) * (r + d), z.y + Math.sin(a) * (r + d) * PERSP); }
    renderer.render(g, { renderTexture: sladyRT, clear: false }); g.destroy();
    stanRys.zadyszka += 0.15;
    fala({ x: z.x, y: z.y, czas: 0.6, r0: 20, r1: z.zasieg * 1.5, sila: 30, kolor: KOLOR_FALI.klatwa });
  }

  // ---------- potwory z filmów Przemka ----------
  // Klatka zależy od stanu z walka.js: zamach i skok idą za czasem ataku, chód za przebytą drogą,
  // trafienie (rozpoznane po błysku) przerywa chód krótkim wstrząsem, ogłuszenie pokazuje cały film trafienia.
  // Potwory w wodzie (Patryk, 28 XI 02:45: „potwory jak debile się wynurzają z wody”): stały i chodziły po wodzie całe,
  // a wynurzanie było przesunięciem całej postaci. Teraz klatka jest ucięta na linii wody: widać tylko to, co nad nią.
  // W płytkiej wodzie po kolana, w głębokiej po pas; wynurzający się wychodzi spod tej linii.
  const ucieteKlatki = new Map();
  // v713: najdalej wysunięty w przód i w górę kawałek sylwetki, czyli czubek uniesionych pazurów (raz na klatkę, z obrazu)
  const szpony = new Map();
  // v862: wycinek arkusza powstaje w tle, a do tego czasu wynik to undefined i wołający pyta w następnej klatce (wcześniej pierwszy pazur każdego potwora rozpakowywał cały arkusz w środku walki)
  function szpon(t, przod, wyciety) {
    const kl = t.baseTexture.uid + '/' + t.frame.x + '/' + t.frame.y + '/' + przod; if (szpony.has(kl)) return szpony.get(kl); let naj = null;
    if (!wyciety && globalThis.createImageBitmap && t.baseTexture.resource && t.baseTexture.resource.source) { const r = t.baseTexture.resolution, f = t.frame; szpony.set(kl, undefined); createImageBitmap(t.baseTexture.resource.source, f.x * r, f.y * r, f.width * r, f.height * r).then(b => { szpony.delete(kl); szpon(t, przod, b); b.close(); }).catch(() => szpony.set(kl, null)); return undefined; }
    try { const im = t.baseTexture.resource && t.baseTexture.resource.source, r = t.baseTexture.resolution, f = t.frame, sk = Math.min(1, 72 / f.width), c = document.createElement('canvas'), w = c.width = Math.ceil(f.width * sk), h = c.height = Math.ceil(f.height * sk), g = c.getContext('2d', { willReadFrequently: true });
      if (wyciety) g.drawImage(wyciety, 0, 0, w, h); else g.drawImage(im, f.x * r, f.y * r, f.width * r, f.height * r, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; let mx = -1e9;
      for (let y = 0; y < h * 0.7; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 150) { const v = x * przod - y * 0.45; if (v > mx) { mx = v; naj = { x: x / sk, y: y / sk }; } } } catch (e) { naj = null; }
    szpony.set(kl, naj); return naj;
  }
  function ucieta(k, czesc) {                                            // czesc: jaka część wysokości (stopy → czubek) jest pod wodą
    const st = Math.min(15, Math.round(czesc * 16)); if (st <= 0) return null;
    let l = ucieteKlatki.get(k.t); if (!l) ucieteKlatki.set(k.t, l = []);
    if (!l[st]) { const fr = k.t.frame; l[st] = new P.Texture(k.t.baseTexture, new P.Rectangle(fr.x, fr.y, fr.width, Math.max(2, fr.height * k.ay * (1 - st / 16)))); }
    return l[st];
  }
  let dtKl = 1 / 60;
  // v526: kierunek wędrowca z przesunięcia między klatkami (wygładzony). Klatki z arkusza tylko przy ruchu głównie w pionie:
  // wchodzi, gdy pion > 1,3 × poziom, wraca do chodu z boku, gdy pion < 0,9 × poziom (próg, żeby nie migał na skosie).
  function pionWedrowca(o) {   // -1 idzie w górę (tyłem), 1 w dół (przodem), 0 w bok albo stoi
    const dx = o.x - (o._gdX ?? o.x), dy = o.y - (o._gdY ?? o.y), q = Math.min(1, dtKl * 10), dt = Math.max(dtKl, 1e-3);
    o._gdX = o.x; o._gdY = o.y;
    o._gdVx = (o._gdVx || 0) + (dx / dt - (o._gdVx || 0)) * q; o._gdVy = (o._gdVy || 0) + (dy / dt - (o._gdVy || 0)) * q;
    const ax = Math.abs(o._gdVx), ay = Math.abs(o._gdVy);
    o._gdPion = ay < 12 || ay < ax * (o._gdPion ? 0.9 : 1.3) ? 0 : Math.sign(o._gdVy);
    return o._gdPion;
  }
  // 3 klatki na kierunek w pętli 1–2–3–2 (krok, przejście, krok, przejście), jeden pełny cykl na `dl` jednostek drogi.
  // Skala 0,5 względem filmu daje ten sam wzrost (ok. 88 px), tint 0xd1dbee ściąga cieplejszy arkusz do barw filmu.
  const WEDR_GD_PETLA = [0, 1, 2, 1];
  function klatkaWedrGD(kier, droga, dl) {
    if (WEDR_GD_FILM) { const A = ARKUSZE_ATI.wedrGoraDolFilm, j = ((Math.floor(droga / dl * 24) % 24) + 24) % 24 + (kier > 0 ? 24 : kier < 0 ? 0 : 48); return { t: WEDR_GD_FILM[j], ax: A.ax[j], ay: A.ay[j], s: kier ? 0.555 : 0.533, gd: kier }; }   // v816 (Sal, 28.12): pełny krok z filmu, szabla w prawej ręce
    const i = WEDR_GD_PETLA[((Math.floor(droga / dl * 4) % 4) + 4) % 4] + (kier > 0 ? 3 : 0);
    return { t: WEDR_GD[i], ax: 0.5, ay: ARKUSZE_ATI.wedrGoraDol.ay[i], s: 0.5, tint: 0xd1dbee, gd: kier };
  }
  // v240: wędrowiec jako towarzysz (walka.js wedrowiec): siedzi przy ognisku, chodzi za bohaterem, tnie potwory
  function rysujWedrowca(w, fw, gra) {
    const W = WEDROWIEC, kier = pionWedrowca(w); let k; 
    if (w.stan === 'siada') k = klatkaW(fw, 'siada', Math.min(0.999, w.t / 1.2));
    else if (w.stan === 'wstaje') k = klatkaW(fw, 'siada', Math.max(0, 1 - w.t / 0.7));
    else if (w.stan === 'siedzi') k = klatkaPetliW(fw, 'siedzi', w.anim * 0.18);
    else if (w.stan === 'zamach') k = klatkaW(fw, 'zamach', w.t / W.zamach);
    else if (w.stan === 'ciecie') k = klatkaW(fw, 'skok', w.t / W.ciecie);
    else if (w.stan === 'odpoczynek') k = klatkaW(fw, 'odpoczynek', w.t / W.odpoczynek);
    else if (w.stan === 'paruje') k = klatkaW(fw, 'parowanie', Math.min(0.999, w.t / 0.5));   // v250: obrona i przyklęknięcie
    else if (w.stan === 'trafiony') k = klatkaW(fw, 'trafienie', Math.min(0.999, 0.45 * w.t / 0.45));
    else if (w.stan === 'odskok') k = fw.anim.odskok ? klatkaW(fw, 'odskok', Math.min(0.999, w.t / 0.75)) : klatkaPetliW(fw, 'stoi', w.anim * 0.22);
    else if (w.stan === 'przyklek') k = fw.anim.przyklek ? klatkaW(fw, 'przyklek', Math.min(0.999, w.t / 0.6)) : klatkaW(fw, 'trafienie', 0.9);
    else if (w.stan === 'kleczy') k = fw.anim.kleczy ? klatkaPetliW(fw, 'kleczy', w.anim * 0.25) : klatkaW(fw, 'trafienie', 0.9);
    else if (w.stan === 'wstaje_k') k = fw.anim.wstaje_k ? klatkaW(fw, 'wstaje_k', Math.min(0.999, w.t / 0.9)) : klatkaPetliW(fw, 'stoi', 0);
    else if (w.stan === 'idzie' && kier && WEDR_GD) k = klatkaWedrGD(kier, w.droga, w.biegnie ? 100 : 80);   // v526: w górę tyłem, w dół przodem
    else if (w.stan === 'idzie' && !w.biegnie && WEDR_GD_FILM) k = klatkaWedrGD(0, w.droga, 72);   // v817 (film Sala, 28.12): spokojny chód w bok, szabla opuszczona
    else if (w.stan === 'idzie') k = w.biegnie ? klatkaPetliW(fw, 'bieg', w.droga / 115) : klatkaPetliW(fw, 'chod', w.droga / (80 * (fw.ulCh || 1)));
    else k = klatkaPetliW(fw, 'stoi', w.anim * 0.22);
    const zn = w.strona === fw.patrzy ? 1 : -1, sp = pulaWrogow.wez();
    sp.texture = k.t; sp.anchor.set(k.ax, k.ay); sp.scale.set(fw.skala * (k.s || 1) * (k.gd ? 1 : zn), fw.skala * (k.s || 1)); sp.rotation = 0;   // v526: tył i przód bez odbicia (miecz w prawej ręce)
    sp.position.set(w.x, w.y); sp.zIndex = w.y; sp.alpha = w.widac ?? 1; sp.tint = k.tint || 0xffffff;   // v628: na zwiad znika w ciemności
    if (w.stan === 'siedzi' && VT['oboz-wedrowiec-siedzi']) { const T = siedziBez.length ? siedziBez : VT['oboz-wedrowiec-siedzi'], l = T.length, i = Math.floor(czas * 5) % (2 * l - 2), k = 74 / 200;   // Paczka 4: siedzi na kłodzie bez miecza, grzeje ręce (ping-pong 5 kl./s), przodem do ognia
      sp.texture = T[i < l ? i : 2 * l - 2 - i]; sp.anchor.set(0.5, 0.9); sp.scale.set(k * (Math.sign(OGNISKO.x - w.x) || 1), k); }
    if (NOC_KURHANU === 1 && ['siedzi', 'siada', 'wstaje'].includes(w.stan) && Math.hypot(w.x - OGNISKO.x - W.siedzi.dx, w.y - OGNISKO.y - W.siedzi.dy) < 14) sp.zIndex = w.y + 30;   // v706: obóz 1: przed grubą kłodą, na której siedzi
    brzegWedrowca(sp, gra);
    const cs = pulaCieni.wez(); cs.position.set(w.x, w.y + 1); cs.width = 16 * fw.cien; cs.height = 16 * 1.3; cs.alpha = w.widac ?? 1;
    if (w.zycie != null && gra.faza === 'walka' && (w.zycie < W.zycie || w.stan === 'kleczy')) {   // v839 (Ati): tylko w walce i niebieski; czerwony przy ognisku wyglądał jak wróg   // v250: pasek życia wędrowca nad głową, gdy jest ranny
      const q = Math.max(0, w.zycie / W.zycie), x0 = w.x - 22, y0 = w.y - 112;
      znaki.beginFill(0x000000, 0.55).drawRect(x0 - 1, y0 - 1, 46, 6).endFill();
      znaki.beginFill(w.stan === 'kleczy' ? 0x8a8a8a : 0x5c8db4, 0.9).drawRect(x0, y0, 44 * (w.stan === 'kleczy' ? Math.min(1, w.t / W.kleczy) : q), 4).endFill();
    }
  }
  // v312 (Ati, 5 XII): ozdoby Kurhanu z gifów: sztandary na bramach i wieży, iskry z kowadła co chwilę, pajęczyny w ruinach,
  // blask nad zamkniętymi skrzyniami i nurt na stawie. Miejsca liczone z BUDOWLE i ZAKATKI.
  const OZDOBY_GIF = (() => {
    const L = [];   // E0.3ap: budowle i zakątki ma tylko mapa, która je opisuje (dziś Kurhan)
    for (const bd of BUDOWLE) {
      const H = bd.szer * (bd.h || 1);
      // M2 NOWE MURY: usunięte samotne wiszące czerwone sztandary przy bramach miasta
      if (false && bd.rys === 'kowadlo') L.push({ n: 'kowal-iskry', x: bd.x - 4, y: bd.y - H * 0.6, szer: 115, iskry: true, f: 0 });   // v317 (Patryk: „po co to tu jest”): bez iskier na kowadle przy ulicy, nikt tam nie kuje
      if (bd.rys === 'grobowiec' || bd.rys === 'ruiny-kosciol' || bd.rys === 'wieza-ruina') {
        L.push({ n: 'pajeczyna', x: bd.x - bd.szer * 0.36, y: bd.y - H * 0.42, szer: bd.szer * 0.22, f: bd.y, wolno: true });
        L.push({ n: 'pajeczyna', x: bd.x + bd.szer * 0.33, y: bd.y - H * 0.3, szer: bd.szer * 0.18, f: bd.x, wolno: true, lustro: true });
      }
      if (bd.otwarta) L.push({ n: 'vfx-skarb-blask-anim', x: bd.x, y: bd.y - bd.szer * 0.25, szer: bd.szer * 1.3, skrzynia: bd, f: bd.x });
    }
    // v317 (Patryk: „animacja lepsza”): zamiast jednej rozciągniętej plamy wiele mniejszych płatów nurtu w różnych fazach, po całej wodzie
    { let q = 5; const l = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
      for (const z of ZAKATKI) if (z.id === 'jezioro') for (let y = z.y - z.r * 0.36; y <= z.y + z.r * 0.36; y += 170) for (let x = z.x - z.r * 0.7; x <= z.x + z.r * 0.7; x += 330) {
        const px = x + (l() - 0.5) * 120, py = y + (l() - 0.5) * 40;
        if (Math.hypot((px - z.x) / (z.r * 0.7), (py - z.y) / (z.r * 0.36)) < 1) L.push({ n: VT['jezioro-refleksy-anim'] ? 'jezioro-refleksy-anim' : 'woda-nurt-anim', x: px, y: py, szer: 280 + l() * 90, nurt: true, alfaN: 0.3, f: l() * 8, lustro: l() < 0.5 }); } }
    return L;
  })();
  const T_CIEPLO = T.cieplo;
  function ozdobyZGifow(gra) {
    const n = Math.min(1, (gra.mroczek || 0) / 0.7);
    for (const o of OZDOBY_GIF) {
      const T = VT[o.n]; if (!T) continue;
      if (o.skrzynia && gra.sekrety && gra.sekrety[o.skrzynia.sekret]) { if (o.lsn) o.lsn.visible = false; continue; }   // otwarta: już nie kusi
      if (o.skrzynia && ROZDZIAL.id === 'kurhan') {   // v897 (Sal, zrzuty z Kurhanu): gęste iskry wyglądały jak piasek rozsypany na skrzyni; zostaje miękkie, ciepłe światło
        const s = o.lsn || (o.lsn = blyskiC.addChild(new P.Sprite(T_CIEPLO))); s.anchor.set(0.5); s.blendMode = P.BLEND_MODES.ADD; s.tint = 0xffb060; s.position.set(o.x, o.y - o.skrzynia.szer * 0.12); s.width = o.skrzynia.szer * 2.1; s.height = o.skrzynia.szer * 1.5;
        s.visible = true; s.alpha = (0.16 + 0.12 * n) * (0.85 + 0.15 * Math.sin(czas * 1.7 + o.f)); continue; }
      let k, alfa = 1, rodzic = powietrze, add = false;
      if (o.iskry) { const cykl = (czas + o.f) % 2; if (cykl > 1) continue; k = Math.floor(cykl * T.length); rodzic = blyskiC; add = true; }   // uderzenie młota co 2 s
      else k = Math.floor(czas * (o.wolno ? 4 : o.nurt ? 6 : 10) + o.f) % T.length;
      if (o.n === 'vfx-skarb-blask-anim') { rodzic = blyskiC; add = true; alfa = 0.35 + 0.4 * n; }
      if (o.nurt) { rodzic = vfxZiemia; add = true; alfa = o.alfaN || 0.3; }
      if (o.wolno) alfa = 0.55;
      const s = vfxStaly(o.n, rodzic); if (!s) continue;
      s.sp.texture = T[k]; s.sp.blendMode = add ? P.BLEND_MODES.ADD : P.BLEND_MODES.NORMAL; s.sp.anchor.set(0.5, o.n === 'sztandar-wiatr' ? 0.92 : 0.5);
      const sk = o.szer / T[0].width; s.sp.scale.set(sk * (o.lustro ? -1 : 1), sk * (o.nurt ? PERSP : 1)); s.sp.tint = add ? 0xffffff : 0xb4b4be;
      s.c.position.set(o.x, o.y); s.c.alpha = alfa; s.c.zIndex = o.y;
    }
  }
  // v312 (Ati, 5 XII): stanie w miejscu z gifów 8×1; s, ax, ay policzone tak, żeby postać miała wzrost i stopy jak w filmie
  const STOI_GIF = { posag: { n: 'posag-idle-anim', s: 0.8167, ax: 0.5059, ay: 0.9853 }, rycerz: { n: 'rycerz-idle-anim', s: 0.6507, ax: 0.3385, ay: 0.9465 },
    szermierz: { n: 'szermierz-idle-anim', s: 0.5539, ax: 0.4331, ay: 0.9541 }, topielec: { n: 'topielec-idle-anim', s: 0.5527, ax: 0.3386, ay: 0.9755 },
    umarlak: { n: 'umarlak-idle-anim', s: 0.5463, ax: 0.4031, ay: 0.9613 }, wedrowiec: { n: 'wedrowiec-idle-anim', s: 0.5475, ax: 0.4625, ay: 0.9574 },
    wiedzma: { n: 'wiedzma-idle-anim', s: 0.5787, ax: 0.6289, ay: 0.9806 } };
  STOI_GIF.czarownica = STOI_GIF.wiedzma;
  // v561: ślad ciosu potwora. Ostrze zostawia zimny łuk, pazury trzy ciemne rysy; tylko zwykłe cięcia (pięści kolosa, pociski i skoki mają swoje efekty).
  const OSTRZA = { szermierz: 1, rycerz: 1, posag: 1, umarlak: 1, wedrowiec: 1, bosakowiec: 1, calunnik: 1 };
  function smugaWroga(e, typ, czasy, fw) {
    if (typ.nazwa === 'rycerz' && e.at && e.at.ciosy && fw.flow) {   // v630: seria i kombo z filmów: smuga przy każdym ciosie, przy szponie ognista
      if (e.t < (e._smT ?? 9)) e._smN = 0; e._smT = e.t; const n = e._smN, q = e.t / (czasy.skok || 1); if (n < e.at.ciosy.length && q >= e.at.ciosy[n] - 0.05) { e._smN++; smugaCiecia(e, typ, fw, false, e.at.nazwa === 'seria' && n === 1); }
      return; }
    const odP = smugiC && smugiC.gotowe ? smugiC.odPotwora(typ.nazwa) : null;   // v750: Kolos, Bestia i Pełzacz mają własne drogi pięści, łap i łba
    if (odP != null) { if (!e._smuga && e.t >= (czasy.skok || 0.2) * odP) { e._smuga = true; smugiC.potwor(e, typ.nazwa, Math.cos(e.kat) >= 0 ? 1 : -1, e.y + 16); } return; }
    if (e._smuga || e.t < (czasy.skok || 0.2) * (e.at && maRytm(typ.nazwa, e.at.nazwa) ? Math.max(0.1, (e.at.trafW || 0.5) - 0.09) : !e.at && OSTRZA[typ.nazwa] ? 0 : 0.22) || typ.pocisk || typ.duch || typ.doskok || (typ.ciezki && !OSTRZA[typ.nazwa]) || (e.at && (e.at.leci || !/ciecie|miecz|pazur/.test(e.at.nazwa)))) return;
    e._smuga = true; smugaCiecia(e, typ, fw);
  }
  function smugaCiecia(e, typ, fw, odDolu = false, szpon = false) {
    const kc = Math.cos(e.kat), ks = Math.sin(e.kat), ostrze = OSTRZA[typ.nazwa] && !szpon && !(e.at && /pazur/.test(e.at.nazwa)), T = NOWY_BOH.smugaSkos;
    { const w = Math.min(190, 62 + -fw.oko.y * 0.85); if (smugiC && smugiC.potwor(e, null, kc >= 0 ? 1 : -1, e.y + (ks > 0.4 ? 30 : 14), { pazury: !ostrze, odDolu, x: Math.abs(kc) * w * (ostrze && !e.at ? 0.2 : 0.34), y: fw.oko.y * 0.52 + ks * w * 0.2, r: w * (ostrze && !e.at ? 0.42 : ostrze ? 0.52 : 0.38), barwa: szpon ? 0xff7a2c : null })) return; }   // v750: ten sam pędzel co u bohatera, w warstwie postaci
    if (!T) return;
    const w = Math.min(190, 62 + -fw.oko.y * 0.85), zn = kc >= 0 ? 1 : -1, lista = stanRys.smugiBerserk || (stanRys.smugiBerserk = []), ile = ostrze ? 1 : 3;
    for (let i = 0; i < ile; i++) { const sp = new P.Sprite(T[0]); sp.anchor.set(0.5); sp.blendMode = P.BLEND_MODES.ADD; const k = w / 320 * (ostrze ? 1 : 0.62 + 0.13 * i); sp.scale.set(k * zn, k * (odDolu ? -1 : ostrze ? 1 : 0.8)); sp.rotation = ks * zn * 0.55 + (ostrze ? 0 : (i - 1) * 0.10 * zn);
      sp.tint = ostrze ? 0xaebdc6 : szpon ? 0xff7a2c : 0xa8604c; blyskiC.addChild(sp); const dx = kc * w * 0.34, dy = fw.oko.y * 0.52 + ks * w * 0.2 + (ostrze ? 0 : (i - 1) * 9); sp.position.set(e.x + dx, e.y + dy); lista.push({ sp, tex: T, t: -0.012 * i, czas: ostrze ? 0.2 : 0.17, dx, dy, alfa: ostrze ? 0.62 : 0.5, za: e }); }
  }
  // v631 (R3 §6): kamień ze znakiem na 4. nocy: pasek życia, rysy, biały ślad dłoni, to co płynie z ręki, odłamki i zgaszona latarnia po wszystkim
  let kamRys = null;
  function rysujKamien(gra, dt) {
    const K = gra.kamien, X = KAMIEN_RYT.x, Y = KAMIEN_RYT.y, b = gra.bohater; if (!K) { if (kamRys) { kamRys.C.visible = kamRys.pas.visible = false; } return; }
    if (!kamRys) {
      const C = new P.Container(), rysy = new P.Container(), slad = new P.Container(), pas = new P.Graphics(), lat = obrazyKurhanu['grob-latarnia'] ? new P.Sprite(P.Texture.from(obrazyKurhanu['grob-latarnia'])) : null, odl = new P.Container();
      C.zIndex = (runaWz ? runaWz.z : Y) + 0.6; C.addChild(rysy, slad); pas.zIndex = 99999; aktorzy.addChild(C, pas, odl); odl.zIndex = Y + 40;
      // v695 (nagranie Sala 24 XII): pęknięcia i ślad dłoni malowane (narzedzia/plac/kamien-rysy.py), a nie łamane kreski i kółka z kodu
      for (const [g, n, t] of [[rysy, 'kamien-rysy', 0xd8d2d0], [slad, 'kamien-dlon', 0xb9b4ae]]) { const im = obrazyKurhanu[n]; if (!im) continue; const q = new P.Sprite(P.Texture.from(im)); q.anchor.set(170 / 340, 440 / 520); q.scale.set(0.5); q.tint = t; g.addChild(q); }
      C.position.set(X, Y); slad.position.set(9, 33);   // v701: ślad tam, gdzie sięga dłoń
      if (lat) { lat.anchor.set(0.5, 0.95); lat.scale.set(54 / lat.texture.height); lat.tint = 0x8b8a94; lat.position.set(X + 118, Y + 52); lat.zIndex = Y + 52; aktorzy.addChild(lat); }
      const im = obrazyKurhanu['k-kamienie']; if (im) for (const [dx, dy, s, o] of [[-96, 34, 40, 0.2], [58, 52, 34, 2.1], [104, 6, 30, 3.4], [-40, 58, 24, 1.2]]) { const q = new P.Sprite(P.Texture.from(im)); q.anchor.set(0.5, 0.8); q.scale.set(s / im.width * (o > 2 ? -1 : 1), s / im.width); q.tint = 0x8f8a80; q.position.set(X + dx, Y + dy); odl.addChild(q); }
      kamRys = { C, rysy, slad, pas, lat, odl, p: 0 };
    }
    const R = kamRys, pekl = K.pekl != null, dzien = gra.faza === 'wedrowka' || gra.faza === 'odchodzi'; R.C.visible = true;
    R.rysy.alpha = pekl ? 1 : K.zycie != null && K.zycie < 100 ? Math.max(0, 0.75 * (1 - K.zycie / 100)) : 0; R.odl.visible = pekl; R.slad.visible = K.wybor === 'KAMIEN_NAKARMIONY' ? K.krok !== 'scena' || K.ef === 'huk' : dzien; if (R.lat) R.lat.visible = dzien;
    R.pas.visible = K.krok === 'walka' && K.zycie > 0; if (R.pas.visible) { const w = 92, q = K.zycie / 100, bl = gra.czas - (K.traf ?? -9) < 0.12; R.pas.clear(); R.pas.beginFill(0x08060c, 0.8); R.pas.drawRect(X - w / 2 - 2, Y + 44, w + 4, 8); R.pas.beginFill(bl ? 0xffffff : 0x9a63e8, 0.95); R.pas.drawRect(X - w / 2, Y + 46, w * q, 4); R.pas.endFill(); }
    // z ręki do kamienia (ciągnie), bielejąca dłoń, moc płynąca do Wędrowca w kręgu
    const rx = X - 22, ry = Y - 16;
    if (K.krok === 'scena' && (K.ef === 'ciagnie' || K.ef === 'biala' || K.ef === 'dotyk') && Math.random() < dt * (K.ef === 'dotyk' ? 10 : 34)) obloczek(rx + losuj(-9, 9), ry + losuj(-4, 16), losuj(-6, 14), losuj(-70, -28), 2, losuj(3, 6), losuj(0.7, 1.3), 0.9, K.ef === 'biala' && Math.random() < 0.6 ? 0xf0e8ff : 0xb070ff, true);
    if (K.leczy) { const e = gra.wrogowie.find(o => o.typ.boss); if (e && Math.random() < dt * 22) { const t = losuj(0.6, 0.9), x = X + losuj(-20, 20), y = Y - losuj(30, 90); obloczek(x, y, (e.x - x) / t, (e.y - 40 - y) / t, 3, 6, t, 0.8, 0xa86cff, true); } }
    if (K.laduje > 0 && Math.random() < dt * 40) { const a = losuj(0, 6.28), r = losuj(120, 230); obloczek(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.62, -Math.cos(a) * r * 1.3, -Math.sin(a) * r * 0.8, 2, 5, 0.7, 0.8, 0xb070ff, true); }
  }
  function kamienZdarzenie(z) {
    const X = z.x, Y = z.y, krag = (r1, czasT, kolor) => pierscienie.push({ x: X, y: Y, r0: 40, r1, t: 0, czas: czasT, kolor, ziemia: true });
    if (z.co === 'puls') krag(300, 0.9, 0xa86cff); else if (z.co === 'biala') krag(260, 1.4, 0xe8dcff); else if (z.co === 'huk') { krag(340, 0.7, 0x8a3ae0); krag(220, 0.5, 0xffffff); } else if (z.co === 'gasnie') krag(200, 1.6, 0x30283c);
    else if (z.co === 'traf') { for (let i = 0; i < 7; i++) obloczek(X + losuj(-46, 46), Y - losuj(10, 70), losuj(-60, 60), losuj(-70, 10), 2, 4, 0.5, 0.9, i % 2 ? 0xb070ff : 0x8a8494, i % 2 === 1); }
    else if (z.co === 'pekl') { krag(360, 0.8, 0xb070ff); for (let i = 0; i < 46; i++) obloczek(X + losuj(-60, 60), Y - losuj(0, 150), losuj(-150, 150), losuj(-120, 40), losuj(3, 6), losuj(6, 13), losuj(0.7, 1.5), 0.85, i % 3 ? 0x8a8494 : 0xb070ff, i % 3 === 0); }
    else if (z.co === 'krew') for (let i = 0; i < 12; i++) obloczek(X + losuj(-8, 14), Y - losuj(26, 44), losuj(-20, 20), losuj(6, 46), 1.6, 2.6, losuj(0.4, 0.8), 0.95, 0x8e1414, false);
  }
  // v629: krok szermierza zamiast chodu, póki krąży blisko bohatera. Faza kroku rośnie z drogą, a gdy odstępuje, cofa się. Zwraca true, gdy ma stać w tej postawie.
  function krokSzermierza(e, b, fw) {
    if (!pojedynkuje(e) || (e.stan !== 'idzie' && e.stan !== 'cofa')) { e._krokT = null; return false; }
    const d = Math.hypot(b.x - e.x, b.y - e.y); if (d > (e._krokT != null ? 270 : 225) && e.stan !== 'cofa') { e._krokT = null; return false; }
    const dt = e._krokT == null ? 0 : Math.min(0.1, czas - e._krokT); e._krokT = czas;
    const vx = e.vx || 0, vy = e.vy || 0, wPrzod = d > 1 ? (vx * (b.x - e.x) + vy * (b.y - e.y)) / d : 0, v = Math.hypot(vx, vy); if (e._krokZn == null || Math.abs(wPrzod) > 16) e._krokZn = wPrzod < -16 ? -1 : 1;
    e._krokF = (e._krokF || 0) + e._krokZn * v * dt / (fw.drogaKrok || 100); return true;
  }
  function rysujWrogaZFilmu(e, fw, b, gra) {
    const typ = e.typ;
    const sx = Math.cos(typ.pancerz && e.kier !== undefined ? e.kier : e.stan === 'idzie' || e.stan === 'wynurza' || e.stan === 'przemiana' || (e.stan === 'odpoczynek' && !typ.boss && !e.utkwila) ? Math.atan2(b.y - e.y, b.x - e.x) : e.kat) >= 0 ? 1 : -1;   // pełzacz patrzy tam, gdzie się obrócił
    if (e.flash > (e._fl || 0) + 0.001) e._trafOd = czas;                 // nowy cios: błysk urósł
    e._fl = e.flash;
    const odTraf = czas - (e._trafOd === undefined ? -9 : e._trafOd);
    const kierGD = typ.nazwa === 'wedrowiec' ? pionWedrowca(e) : 0;   // v526: liczone w każdej klatce, żeby kierunek był świeży
    let k, oczy = false;
    const at = e.at ? '_' + e.at.nazwa : '', czasy = e.at || e.czar || typ, nAt = e.at ? e.at.nazwa : '', wTraf = e.at && !e.at.ciosy ? e.at.trafW || 0.5 : 0;            // boss: każdy atak ma własne klatki (zamach_ciecie, skok_pazur…)
    const trafA = typ.boss && e.faza === 2 && !typ.czary ? null : 'trafienie';             // po przemianie nie ma filmu trafienia: zostaje błysk
    if (e.stan === 'wynurza' && (typ.nazwa === 'umarlak' || typ.nazwa === 'posag') && !e._wyszedl && !e.zPosagu) { e._wyszedl = true; vfx('vfx-wyjscie-ziemia-anim', e.x, e.y - 24, { szer: 180, czas: 1.2, alfa: 0.85 }); }   /* v312: ziemia pęka, kurz i dym (Ati) */
    if (e.stan === 'wynurza' && fw.anim.wstaje) k = klatkaW(fw, 'wstaje', Math.min(0.999, e.widac));   // v232: umarlak wstaje z ziemi, posąg się budzi, upiór się zjawia
    else if (e.stan === 'przemiana') k = fw.anim.przemiana ? klatkaW(fw, 'przemiana', e.t / typ.przemiana.czas) : klatkaPetliW(fw, 'trafienie', e.t * 0.9);
    else if (e.stan === 'szerm' && e.sz) {   // v595: cięcia Wędrowca z bliska. Klatki z jego filmów: miecz nad głową albo przy biodrze, potem cięcie
      const z = e.sz, st = z.zamach + z.stop, n = (a, i) => { const l = animW(fw, a); return fw.k[l[Math.min(i, l.length - 1)]]; }, q = Math.min(1, e.t / z.zamach); oczy = true;
      if (e.t >= st) { const c = Math.min(0.999, (e.t - st) / typ.szermierka.lot); e._poSz = { r: z.r, od: gra.czas }; k = fw.anim.sz_ciecie ? klatkaW(fw, z.r === 'nisko' ? 'sz_nisko_c' : 'sz_ciecie', c) : z.r === 'nisko' ? n('skok', 1 + Math.floor(c * 3)) : n('seria', 6 + Math.floor(c * 6)); if (!z.smuga) { z.smuga = true; smugaCiecia(e, typ, fw, z.r === 'nisko'); } }
      else if (fw.anim.sz_wysoko && z.r === 'nisko') k = klatkaW(fw, 'sz_nisko', Math.min(0.999, q * 1.25));   // v629: filmy Flow
      else if (fw.anim.sz_wysoko && z.stop && e.t >= z.zamach) k = klatkaW(fw, 'sz_stop', Math.min(0.999, (e.t - z.zamach) / z.stop));   // zmyłka: zaczyna cięcie, zatrzymuje, obraca szablę
      else if (fw.anim.sz_wysoko && !(z.r === 'riposta' && e.t < z.zamach * 0.5)) k = klatkaW(fw, 'sz_wysoko', Math.min(0.999, z.r === 'riposta' ? q * 2 - 1 : q * 1.2));
      else if (z.r === 'nisko') k = n('mlynek_z', 1 + Math.min(3, Math.floor(q * 6)));
      else if (z.r === 'riposta' && e.t < z.zamach * 0.5) k = n('parowanie', 5 + Math.floor(e.t / (z.zamach * 0.5) * 4));
      else k = n('zamach', Math.min(z.stop && e.t < z.zamach ? 6 : 7, 1 + Math.floor(Math.min(1, q * 1.5) * 6)));   // finta: miecz staje w górze
    }
    else if (e.stan === 'zwarcie' && !fw.anim.zwarcie && fw.anim.parowanie) { k = fw.k[animW(fw, 'parowanie')[9]]; oczy = true; }
    else if (typ.paruje && fw.anim.parowanie && gra.czas - (e.parujeOd ?? -9) < 0.6) k = klatkaW(fw, 'parowanie', (gra.czas - e.parujeOd) / 0.6);   // v240
    else if (e.stan === 'rzutNozy') { const N = WEDR_BOSS.noze; k = e.t < N.zamach ? klatkaW(fw, 'zamach', Math.min(0.999, e.t / N.zamach)) : klatkaW(fw, 'skok', Math.min(0.999, (e.t - N.zamach) / (N.koniec - N.zamach))); oczy = true; }   // v270: noże z płaszcza
    else if (e.stan === 'wypad') { const Y = WEDR_BOSS.wypad; k = e.t < Y.zamach ? klatkaW(fw, 'zamach', Math.min(0.999, e.t / Y.zamach)) : klatkaW(fw, 'skok', Math.min(0.999, (e.t - Y.zamach) / Y.lot)); oczy = true;   // v272: przeszywający wypad
      const o = e.wypadOd || e, ux = Math.cos(e.kat), uy = Math.sin(e.kat);
      const fw2 = e.t < Y.zamach ? vfxStaly('vfx-fala-wedrowca-anim', blyskiC) : null;   // v289 (plan 3.15): pas dymu z runami z gifa zamiast prostokąta
      if (fw2) { const q = e.t / Y.zamach, T = VT['vfx-fala-wedrowca-anim']; fw2.sp.texture = T[Math.floor(czas * 12) % T.length]; fw2.sp.anchor.set(0.04, 0.5); fw2.sp.blendMode = P.BLEND_MODES.ADD;
        fw2.c.position.set(o.x, o.y); fw2.c.scale.set(1, 1); fw2.sp.rotation = Math.atan2(uy, ux); fw2.sp.scale.set(Y.dl * 1.08 / T[0].width, Y.szer * 3.2 / T[0].height); fw2.c.alpha = (0.45 + 0.55 * q) * (0.85 + 0.15 * Math.sin(czas * 30)); }
      else if (e.t < Y.zamach) { const q = e.t / Y.zamach; const mig = 0.75 + 0.25 * Math.sin(czas * 30); znakiZiemia.lineStyle(Y.szer * 1.5, 0xb050ff, (0.3 + 0.45 * q) * mig); znakiZiemia.moveTo(o.x, o.y); znakiZiemia.lineTo(o.x + ux * Y.dl, o.y + uy * Y.dl); znakiZiemia.lineStyle(4, 0xf4dcff, 0.25 + 0.6 * q); znakiZiemia.moveTo(o.x, o.y); znakiZiemia.lineTo(o.x + ux * Y.dl, o.y + uy * Y.dl); znakiZiemia.lineStyle(0); }
      else { znakiZiemia.lineStyle(14, 0xe8e0ff, 0.45); znakiZiemia.moveTo(o.x, o.y); znakiZiemia.lineTo(e.x, e.y); znakiZiemia.lineStyle(0); } }
    else if (e.stan === 'mlynek') { const M = WEDR_BOSS.mlynek; oczy = true;   // v272: obrotowe cięcie wokół siebie
      if (e.t < M.zamach) { const q = e.t / M.zamach; k = klatkaW(fw, fw.anim.mlynek_z ? 'mlynek_z' : 'zamach', Math.min(0.999, q)); znakiZiemia.lineStyle(6, 0xc060ff, 0.4 + 0.5 * q); znakiZiemia.beginFill(0xb050ff, 0.1 + 0.2 * q); znakiZiemia.drawEllipse(e.x, e.y, M.zasieg, M.zasieg * PERSP); znakiZiemia.endFill(); znakiZiemia.lineStyle(0); }
      else { const q = Math.min(0.999, (e.t - M.zamach) / M.obrot); k = klatkaW(fw, fw.anim.mlynek ? 'mlynek' : fw.anim.seria ? 'seria' : 'skok', q);   // v279: film młynka
        znakiZiemia.lineStyle(10, 0xf0e8ff, 0.5 * (1 - q)); znakiZiemia.arc(e.x, e.y, M.zasieg * 0.9, q * TAU * 1.5, q * TAU * 1.5 + 2.2); znakiZiemia.lineStyle(0); } }
    else if (e.stan === 'odpoczynek' && fw.anim.mlynek_k && e.poMlynku !== undefined && gra.czas - e.poMlynku < WEDR_BOSS.mlynek.odpoczynek) k = klatkaW(fw, 'mlynek_k', Math.min(0.999, (gra.czas - e.poMlynku) / WEDR_BOSS.mlynek.odpoczynek));   // v279: powrót do postawy po młynku
    else if (e.stan === 'zwarcie' && fw.anim.zwarcie) { k = klatkaW(fw, 'zwarcie', 0); oczy = true; }   // v594
    else if (fw.anim.krok && krokSzermierza(e, b, fw)) { k = klatkaPetliW(fw, 'krok', e._krokF || 0); oczy = true; }   // v629: krąży z gotowym mieczem, zawsze przodem do bohatera (także gdy obchodzi go z góry)
    else if (e.stan === 'odpoczynek' && e._poSz && fw.anim['odpoczynek_' + e._poSz.r] && gra.czas - e._poSz.od < 0.62) k = klatkaW(fw, 'odpoczynek_' + e._poSz.r, Math.min(0.999, e.t / 0.6));   // v629
    else if (e.stan === 'cofa' && e.t < POJEDYNEK.cofa.idzie) { k = klatkaPetliW(fw, 'chod', -e.anim * 70 / (fw.drogaChod || fw.droga)); oczy = true; }   // v594: odstępuje, twarzą do bohatera
    else if (e.stan === 'garda' && fw.anim.garda) { k = klatkaW(fw, 'garda', Math.min(0.999, e.t / ((typ.garda && typ.garda.telegraf) || 0.45))); oczy = true; }   // v475: Rycerz zbija cios; v478: unosi miecz w czasie telegrafu
    else if (e.stan === 'wezwanie' && VT['wedrowiec-przyzwanie-anim']) { const T = VT['wedrowiec-przyzwanie-anim']; k = { t: T[Math.floor(e.t * 9) % T.length], ax: 0.55, ay: 0.99, s: 0.53, fx: -1 }; oczy = true; }   /* v312: wezwanie umarłych z gifa Atiego (fiolet w dłoni) */
    else if (e.stan === 'wezwanie') k = e.t < 0.6 && fw.anim.przyklek ? klatkaW(fw, 'przyklek', Math.min(0.999, e.t / 0.6)) : fw.anim.kleczy ? klatkaPetliW(fw, 'kleczy', e.t * 0.6) : klatkaW(fw, 'trafienie', 0.9);   // v270: wezwanie umarłych
    else if (RYS.wiedzmaGuslarz && typ.nazwa === 'wiedzma' && NOWY_BOH.guslarz) {   // E0.3au: cecha rozdziału
      // audyt_v348 (01_Polana Paczka 3 + 3.2 #4): Skażony Guślarz z subtelną fioletową poświatą przy rzucaniu zaklęcia (czytelny na ciemnym tle)
      const G = NOWY_BOH.guslarz;
      const rzuca = e.stan === 'zamach' || e.stan === 'skok';
      const ki = rzuca ? 3 : (Math.hypot(e.vx || 0, e.vy || 0) > 10 || e.stan === 'idzie') ? (1 + (Math.floor(czas * 6 + (e.anim || 0)) % 2)) : 0;
      k = { t: G[ki], ax: 0.5, ay: 244 / 256, s: 100 / 256, fx: 1 }; oczy = false;
      const pulsG = 0.78 + 0.22 * Math.sin(czas * (rzuca ? 14 : 5));
      znakiZiemia.lineStyle(rzuca ? 2.4 : 1.4, rzuca ? 0xd8a8ff : 0x9a64d8, (rzuca ? 0.68 : 0.28) * pulsG);
      znakiZiemia.beginFill(0x8a4ad8, (rzuca ? 0.22 : 0.08) * pulsG);
      znakiZiemia.drawEllipse(e.x, e.y, rzuca ? 34 : 24, (rzuca ? 34 : 24) * PERSP);
      znakiZiemia.endFill(); znakiZiemia.lineStyle(0);
    }
    else if (e.stan === 'zamach') { k = klatkaRytmu(fw, typ.nazwa, nAt, 'zamach', e.t / czasy.zamach) || klatkaW(fw, 'zamach' + at, e.t / czasy.zamach); oczy = !typ.ciezki; }   // kolos unosi pięść nad głowę i zasłania oczy; ostrzega go krąg na ziemi
    else if (e.stan === 'skok') k = klatkaRytmu(fw, typ.nazwa, nAt, 'skok', e.t / czasy.skok, 0, wTraf) || klatkaW(fw, 'skok' + at, e.t / czasy.skok);
    else if (e.stan === 'ogluszony' && trafA) k = klatkaW(fw, trafA, Math.min(1, e.t / (e.ogluszCzas || 1.2)));
    else if (e.chwiejeDo > gra.czas && trafA && !typ.boss) k = klatkaW(fw, trafA, Math.min(0.999, 1 - (e.chwiejeDo - gra.czas) / (e.chwiejeIle || 0.42)));   // v704: cały film trafienia, a nie sam początek
    else if (odTraf < fw.trafienie && trafA && !(typ.boss && e.stan === 'odpoczynek') && !(typ.odpAnim && e.stan === 'odpoczynek' && e.t < typ.odpAnim)) k = klatkaW(fw, trafA, 0.4 * odTraf / fw.trafienie);
    else if (e.stan === 'odpoczynek' && typ.boss && e.at) k = klatkaRytmu(fw, typ.nazwa, nAt, 'odpoczynek', e.t / Math.max(0.3, e.odpoczynek * 0.85), Math.max(0.3, e.odpoczynek * 0.85)) || klatkaW(fw, 'odpoczynek' + at, e.t / Math.max(0.3, e.odpoczynek * 0.85));
    else if (e.utkwila && fw.anim.odpoczynek) k = klatkaW(fw, 'odpoczynek', e.t > e.odpoczynek - 0.4 ? 1 - (e.odpoczynek - e.t) : 0.3);   // v673
    else if (e.stan === 'odpoczynek' && e.t < (typ.odpAnim || 0.6) && fw.anim.odpoczynek) k = klatkaRytmu(fw, typ.nazwa, '', 'odpoczynek', e.t / (typ.odpAnim || 0.6), typ.odpAnim || 0.6) || klatkaW(fw, 'odpoczynek', e.t / (typ.odpAnim || 0.6));   // v252: posąg dłużej wyrywa miecz z ziemi
    else if (typ.nazwa === 'upior' && VT['upior-idle-anim']) { const T = VT['upior-idle-anim']; if (e._gf === undefined) e._gf = Math.random() * 8;   /* v310 (Sal): upiór unosi się z gifa Atiego (fioletowe oczy, mgła u dołu), atak, trafienie i śmierć zostają z filmu */
      k = { t: T[Math.floor(czas * 9 + e._gf) % T.length], ax: 0.277, ay: 0.943, s: 114 / 212 }; { const q = OCZY_UPIORA[T.indexOf(k.t) % OCZY_UPIORA.length]; k.oko = { x: q[0], y: q[1] }; } oczy = true; }
    else if (STOI_GIF[typ.nazwa] && VT[STOI_GIF[typ.nazwa].n] && Math.hypot(e.vx || 0, e.vy || 0) < 14 && !(typ.boss && e.faza === 2)) { const G = STOI_GIF[typ.nazwa], T = VT[G.n]; if (e._gf === undefined) e._gf = Math.random() * 8;   /* v312: stoi w miejscu z gifa Atiego, ruch i ataki z filmu */
      k = { t: T[Math.floor(czas * 8 + e._gf) % T.length], ax: G.ax, ay: G.ay, s: G.s }; oczy = true; }
    else if (kierGD && WEDR_GD && !(typ.boss && e.faza === 2 && fw.anim.chod2)) k = klatkaWedrGD(kierGD, e.anim * 70, 95);   // v526: wędrowiec-boss w pionie tyłem albo przodem (bez świecących oczu: ich miejsce jest liczone pod profil)
    else { k = klatkaPetliW(fw, typ.boss && e.faza === 2 && fw.anim.chod2 ? 'chod2' : 'chod', e.anim * 70 / (typ.boss && e.faza === 1 && fw.drogaChod ? fw.drogaChod : fw.droga)); oczy = true; }   // boss w 1. fazie: 2 cykle kroków w liście (ok. 95 jednostek na cykl), w 2.: ok. 4,6 cyklu (Patryk, 25 XI 21:59: „jeździ po mapie”)
    if (pojedynkuje(e)) oczy = false;   // v594: przed przemianą iskra oka lądowała na szyi albo ramieniu
    const zn = sx === fw.patrzy ? 1 : -1, odB = e.x >= b.x ? 1 : -1;
    let rot = 0, skx = 1, sky = 1;
    // Wbicie i doskok mają już filmy (Veo z pierwszej i ostatniej klatki), więc przenikanie póz zniknęło.
    // Doskok dostaje tylko łuk lotu z kodu, bo w filmie podskakuje w miejscu, a w grze leci na bohatera.
    let nast = null, przenik = 0, wzlot = 0;
    if (fw.plynnie && !typ.boss) { const l = fw.anim.chod, c = e.anim * 70 / fw.droga * l.length, i = Math.floor(c), m = (j) => ((j % l.length) + l.length) % l.length;   // v471 (Sal: płynniej): kolos przenika między klatkami chodu
      if (k === fw.k[l[m(i)]]) { nast = fw.k[l[m(i + 1)]]; przenik = c - i; } }
    if (typ.boss && e.at && e.at.leci && e.stan === 'skok') { const kk = Math.min(1, e.t / (czasy.skok * czasy.trafW)); wzlot = 45 * Math.sin(Math.PI * kk); }
    if (typ.doskok && e.stan === 'skok') wzlot = 18 * Math.sin(Math.PI * Math.min(1, e.t / typ.skok));
    // v561: waga ciała (cialo.js): zamach, rzut w przód, ugięcie po ciosie, odgięcie od trafienia, kołysanie w chodzie
    const cW = cialoWroga(e, typ, dtKl, { odB, krok: e.anim * 70 / (typ.boss && e.faza === 1 && fw.drogaChod ? fw.drogaChod : fw.droga), zamach: czasy.zamach, skok: czasy.skok, lot: wzlot > 0 || !!typ.doskok || !!(e.at && e.at.leci) || !!typ.pocisk, rytm: maRytm(typ.nazwa, nAt), stoi: !!fw.anim.stoi, kontra: e.kontraDo > gra.czas, trafiony: odTraf === 0 ? (czas - (stanRys.mocneTraf ?? -9) < 0.06 ? 2 : 1) : 0, czas });
    skx *= cW.sx; sky *= cW.sy; const cx = cW.x, cy = cW.y, csk = cW.skew;
    if (cW.stopa && !typ.duch && obloczki.length < 26 && !(WODA && glebia(e.x, e.y) > 0)) kurz(e.x, e.y + 2, Math.atan2(0, -cW.ux), typ.ciezki ? 4 : 1, typ.ciezki ? 1.1 : 0.45);
    if (cW.stopa && typ.ciezki) { const dB = Math.hypot(b.x - e.x, b.y - e.y); if (dB < 340) stanRys.kop.y += 1.5 * (1 - dB / 340); if (typ.nazwa === 'kolos' && dB < 700) gra.zdarzenia.push({ typ: 'krok_kolosa', blisko: 1 - dB / 700 }); }   // ciężki stawia stopę, ziemia drży
    if (cW.rusza && !typ.duch && e.widac > 0.6) spodStop(e, typ, cW.rusza);   // v736
    if (e.stan === 'skok') smugaWroga(e, typ, czasy, fw); else e._smuga = false;
    const sp = pulaWrogow.wez(); sp.skew.x = csk;
    if (e.wielki) { skx *= e.wielki; sky *= e.wielki; }                  // v327: strażnik kopalni większy
    sp.texture = k.t; sp.anchor.set(k.ax, k.ay); sp.scale.set(fw.skala * (k.s || 1) * (k.fx || 1) * (k.gd ? 1 : zn) * skx, fw.skala * (k.s || 1) * sky); sp.rotation = rot + (e.utkwila && !typ.ciezki ? sx * (0.2 + 0.03 * Math.sin(czas * 17)) : 0);
    let zan = 0;
    if (WODA && wzlot <= 0) {
      const g = glebia(e.x, e.y), cel = g <= 0 ? 0 : g < 1 ? 0.06 + 0.22 * g : 0.28 + 0.14 * Math.min(1, (g - 1) / 0.5);   // v169: w głębi po pas
      e._zan = e._zan === undefined ? cel : e._zan + (cel - e._zan) * Math.min(1, dtKl * 6);
      zan = e._zan;
      if (e.zWody && e.stan === 'wynurza') zan = Math.max(zan, 0.94 * (1 - e.widac));   // wyłazi spod wody
    }
    if (WODA) brodzenie(e, zan);
    else if (STRUMYK.length && wzlot <= 0 && wStrumyku(e)) { zan = 0.1; brodzenie(e, zan); if (zywaWoda) zywaWoda.wNurcie.push(e); }   // głębia 2.5D: potwór w strumyku brodzi po kostki, z kręgami na wodzie
    { const kv = Math.hypot(e.kx || 0, e.ky || 0);                      // v176: odrzut, ciało sunie i kurzy spod stóp
      if (kv > 70 && zan < 0.04 && Math.random() < dtKl * 30) kurz(e.x, e.y, Math.atan2(e.ky, e.kx) + Math.PI, 1, Math.min(1.5, kv / 220)); }
    const tz = zan > 0.03 ? ucieta(k, zan) : null;
    if (tz) { sp.texture = tz; sp.anchor.set(k.ax, 1); }                  // linia wody w miejscu stóp
    const widac = e.stan === 'wynurza' && e.zWody && WODA ? Math.min(1, e.widac * 3) : e.widac;
    sp.position.set(e.x + (e.drzy || 0) + cx, e.y - wzlot + cy + (e.utkwila ? 5 : 0)); sp.zIndex = e.y; sp.alpha = e.stan === 'wynurza' && e.zPosagu ? 1 : e.stan === 'wynurza' && fw.anim.wstaje ? Math.min(1, widac * 4) : e.stan === 'wynurza' || e.stan === 'mgla' ? widac : 1;
    if (typ.duch) { const g = (e.stan === 'zamach' && e.t > typ.zamach * 0.35) || e.stan === 'skok' || (e.stan === 'odpoczynek' && e.t < typ.okno) || e.stan === 'ogluszony'; e._gest = (e._gest || 0) + ((g ? 1 : 0) - (e._gest || 0)) * Math.min(1, dtKl * 8); if (karta) { const vx = dtKl > 0 && e._zjX !== undefined ? (e.x - e._zjX) / dtKl : 0; e._zjX = e.x; e._zjVx = (e._zjVx || 0) + (Math.max(-260, Math.min(260, vx)) - (e._zjVx || 0)) * Math.min(1, dtKl * 5); zjawy.push({ sp, e, g: e._gest, widac: sp.alpha }); }   // v698
      sp.alpha *= 0.68 + 0.32 * e._gest; }   // upiór: mgła, gęstnieje do ciosu (jak gesty() w walka.js); v237 (Patryk: „mało co widać te duchy”): było 0,4 w mgle, teraz 0,68
    sp.mask = null; const prz = przejscia && e.klab ? przejscia.ustaw(e, sp) : 0;   // v812: przeciska się przez Ranę
    if (typ.nazwa === 'wedrowiec') brzegWedrowca(sp, gra);
    sp.tint = k.tint || fw.zastepczy || 0xffffff; if (prz) sp.tint = RP.krag ? 0x151d1c : 0x030204;   // v477: klatki z nowych arkuszy przyciemnione pod stary film
    if (e.wOgniu > 0.05) { const k = Math.min(1, e.wOgniu) * (0.75 + 0.25 * Math.sin(czasRys * 9 + e.x)); sp.tint = mieszajKolor(sp.tint, 0xff9050, 0.75 * k); }   // v219: ogień go parzy                                                   // z filmu każdy ma własne kolory (kolor topielca jest tylko dla zastępczego ghula)
    if (nast && przenik > 0.02) {
      const s2 = pulaWrogow.wez(); s2.tint = sp.tint; s2.texture = nast.t; s2.anchor.set(nast.ax, nast.ay); s2.scale.copyFrom(sp.scale); s2.rotation = rot; s2.skew.x = csk;
      s2.position.copyFrom(sp.position); s2.zIndex = e.y + 0.005; s2.alpha = przenik; sp.alpha = 1 - 0.6 * przenik;
    }
    if (typ.nazwa === 'rycerz' && e.faza === 2 && e.stan !== 'martwy') obwodkaZaru(e, sp, dtKl);   // v619
    if (e.stan === 'przemiana' && fw.filmPrzemiany) {   // v831: na zbliżeniu widać żyły żaru i pancerz: ta sama klatka dodana światłem, najmocniej w środku filmu
      const q = ogr(e.t / typ.przemiana.czas, 0, 1), bl = pulaBlyskow.wez(); bl.texture = sp.texture; bl.anchor.copyFrom(sp.anchor); bl.scale.copyFrom(sp.scale); bl.rotation = rot; bl.skew.x = csk; bl.tint = typ.czary ? 0xc8f0c8 : 0xffc8a8;
      bl.position.copyFrom(sp.position); bl.zIndex = sp.zIndex + 0.01; bl.alpha = sp.alpha * (typ.czary ? 0.4 : 0.62) * ogr(q * 5, 0, 1) * ogr((1 - q) * 6, 0, 1) * (0.88 + 0.12 * Math.sin(czas * 7));
    }
    if (e.flash > 0) {                                                     // rozbłysk przy trafieniu
      const bl = pulaBlyskow.wez(); bl.texture = sp.texture; bl.anchor.copyFrom(sp.anchor); bl.scale.copyFrom(sp.scale); bl.rotation = rot; bl.skew.x = csk;
      bl.position.copyFrom(sp.position); bl.zIndex = e.y + 0.01; bl.alpha = 0.6 * e.flash / 0.12; bl.tint = 0xffd8c8;
    } else if (((e.stan === 'zamach' && !(pojedynkuje(e) && e.at && !e.at.nisko)) || (e.stan === 'szerm' && e.at && e.at.nisko)) && e.t < 0.22 && !typ.duch && typ.nazwa !== 'ghul') {   // v727 (Sal: „może wywalić ten czerwony efekt, że się świecą”): Ghul bez czerwieni w szale i przy zamachu, zostają małe oczy w chodzie (w ataku plamka oka lądowała na szyi), kłąb kurzu na początku szału i błysk na pazurach
                // plan 3.9: czerwony błysk tuż przed ciosem
      const bl = pulaBlyskow.wez(); bl.texture = sp.texture; bl.anchor.copyFrom(sp.anchor); bl.scale.copyFrom(sp.scale); bl.rotation = rot; bl.skew.x = csk; bl.tint = 0xff2a18;
      bl.position.copyFrom(sp.position); bl.zIndex = e.y + 0.01; bl.alpha = 0.55 * (1 - e.t / 0.22);
    }
    if (e.stan === 'ogluszony' && (typ.pancerz || e.gardaKoniec != null && gra.czas - e.gardaKoniec - e.t < 0.1)) {   // v713 (pomysł 3): odsłonięty: szczeliny żarzą się bursztynem i gasną, gdy okno się zamyka
      const zost = 1 - e.t / (e.ogluszCzas || 1.2), bl = pulaBlyskow.wez(); bl.texture = sp.texture; bl.anchor.copyFrom(sp.anchor); bl.scale.copyFrom(sp.scale); bl.rotation = rot; bl.skew.x = csk; bl.tint = typ.boss ? 0xffa860 : 0xd8681e;
      bl.position.copyFrom(sp.position); bl.zIndex = e.y + 0.009; bl.alpha = sp.alpha * Math.min(1, zost * 3) * (typ.boss ? 3 : 1) * (0.24 + 0.12 * Math.sin(czasRys * 9 + e.x));
      if (Math.random() < dtKl * 9) strzepy.push({ x: e.x + losuj(-14, 14), y: e.y + losuj(-3, 3), z: losuj(14, 40), vx: losuj(-22, 22), vy: losuj(-8, 8), vz: losuj(10, 60), r: losuj(0, TAU), vr: losuj(-8, 8), w: losuj(2, 4), h: losuj(1.5, 3), kol: typ.pancerz ? 0x6f7a52 : 0x8d949a, t: 0, czas: losuj(0.7, 1.2) });
    }
    if (PAZURY.has(typ.nazwa)) {   // v713 (pomysł 4): tuż przed ciosem błysk na uniesionych pazurach, widać go też w ciemności
      if (e.stan !== 'zamach') e._pazur = false;
      else if (!e._pazur && czasy.zamach - e.t < 0.17) { const q = szpon(sp.texture, (Math.cos(e.kat) < 0 ? -1 : 1) * (sp.scale.x < 0 ? -1 : 1)); e._pazur = q !== undefined; if (q) { const x = sp.x + (q.x - sp.anchor.x * sp.texture.width) * sp.scale.x, y = sp.y + (q.y - sp.anchor.y * sp.texture.height) * sp.scale.y; const tl = (stanRys.tlok || 0) >= 5; blysk('iskry_gwiazda', x, y, null, tl ? 38 : 20, tl ? 0.18 : 0.14, true); blyskiStali.push({ x, y, kat: Math.cos(e.kat) < 0 ? 2.1 : 1.04, t: 0, czas: tl ? 0.24 : 0.2, sk: tl ? 0.46 : 0.26, kol: 0xffe6d4, jasny: true }); } }
    }
    if (e.podNicia && e.stan !== 'martwy') {   // v674: osłona nici Guślarza: zielona poświata na sylwetce
      const bl = pulaBlyskow.wez(); bl.texture = sp.texture; bl.anchor.copyFrom(sp.anchor); bl.scale.copyFrom(sp.scale); bl.rotation = rot; bl.skew.x = csk; bl.tint = 0x64d048;
      bl.position.copyFrom(sp.position); bl.zIndex = e.y + 0.009; bl.alpha = sp.alpha * (0.42 + 0.14 * Math.sin(czasRys * 5 + e.x));
    }
    const cs = pulaCieni.wez(); cs.position.set(e.x, e.y + 1); cs.width = e.promien * fw.cien; cs.height = e.promien * 1.3; cs.alpha = sp.alpha * Math.max(0, 1 - zan * 4);   // w wodzie bez cienia
    const zanY = zan * k.t.frame.height * k.ay * fw.skala;                 // o tyle głowa jest niżej
    if (oczy && !prz && zan < 0.8 && !e.utkwila && !(typ.nazwa === 'ghul' && e.stan !== 'idzie')) {                                                            // oczy świecą w ciemności; przed atakiem rozbłyskują
      const oko = pulaOczu.wez(); oko.texture = typ.ciezki ? T.okoBursztyn : typ.duch ? T.okoFiolet : T.okoCzerwone;
      const ok = k.oko ? { x: k.oko.x * fw.skala * k.s, y: k.oko.y * fw.skala * k.s } : fw.oko;   // v698: klatki spoza filmu mają oczy gdzie indziej (upiorowi świecił bark)
      oko.position.set(e.x + (e.drzy || 0) + cx + sx * ok.x - Math.sin(csk) * -ok.y, e.y + cy + ok.y * sky + zanY);   // v561: oczy idą za głową
      const mocOka = e.stan === 'zamach' ? 1.7 + Math.sin(czas * 40) * 0.3 : 1;
      oko.width = oko.height = (typ.ciezki ? 16 : typ.nazwa === 'ghul' ? 6 : 11) * mocOka; oko.alpha = sp.alpha * 0.8; oko.tint = typ.pocisk ? 0xc890ff : 0xffffff;   // wiedźma ma fioletowe oczy
    }
    const gw = (e.stan === 'ogluszony' || e.utkwila) && VT['status-oglusz'] ? vfxStaly('status-oglusz', blyskiC) : null;   // v306: złote gwiazdki z gifa Atiego
    if (gw) { const T = VT['status-oglusz']; gw.sp.texture = T[Math.floor(czas * 12 + e.anim * 5) % T.length]; gw.sp.blendMode = P.BLEND_MODES.ADD; gw.sp.anchor.set(0.5); gw.sp.scale.set(78 / T[0].width * 1.05); gw.c.position.set(e.x + sx * fw.oko.x * 0.6, e.y + fw.oko.y - 14); gw.c.alpha = 0.55 * Math.min(1, e.t * 5); }
    else if (e.stan === 'ogluszony' || e.utkwila) {                                          // wiruje mu w głowie (i dostaje podwójne obrażenia)
      for (let i = 0; i < 3; i++) {
        const a = czas * 6 + i * TAU / 3, x = e.x + sx * fw.oko.x * 0.6 + Math.cos(a) * 12, y = e.y + fw.oko.y - 16 + Math.sin(a) * 4;
        znaki.lineStyle(0); znaki.beginFill(0xffe2a0, 0.9); znaki.drawCircle(x, y, 2.4); znaki.endFill();
      }
    }
    zapowiedzKolosa(e, gra);
  }
  // v675: fala po uderzeniu Kolosa: wał ziemi biegnie kręgiem, za nim ciemna bruzda, na grzbiecie lecą grudy
  function rysujFaleZiemi(gra) {
    for (const f of gra.faleZiemi || []) {
      const a = Math.min(1, f.r / 60) * Math.min(1, (GORA.zasieg - f.r) / 70 + 0.25);
      if (!f._fx) { f._fx = true; fala({ x: f.x, y: f.y, czas: GORA.zasieg / GORA.szybkosc, r0: 10, r1: GORA.zasieg * 0.8, szer1: 40, sila: 9, blask: 0.04, kolor: KOLOR_FALI.cios }); for (const k of [0, 1.05, 2.1, 3.14, 4.2, 5.2]) kurz(f.x, f.y, k, 3, 1.5); }
      const los = (k, m) => { const v = Math.sin(k * 127.1 + m * 311.7 + f.x) * 43758.5; return v - Math.floor(v); }, N = 60;   // nierówny brzeg o stałym kształcie: fala nie migocze
      const pkt = (k, dr) => { const kat = k / N * TAU, r = Math.max(4, f.r + dr + (los(k % N, 1) - 0.5) * 13); return [f.x + Math.cos(kat) * r, f.y + Math.sin(kat) * r * PERSP]; };
      for (const [dr, gr, al] of [[-34, 26, 0.13], [-20, 18, 0.22], [-9, 11, 0.36]]) { const r = Math.max(4, f.r + dr); znakiZiemia.lineStyle(gr, 0x0c0906, al * a); znakiZiemia.drawEllipse(f.x, f.y, r, r * PERSP); }
      for (let k = 0; k < N; k++) {   // grzbiet fali z kawałków różnej grubości i jasności
        const [x0, y0] = pkt(k, 0), [x1, y1] = pkt(k + 1, 0), g = 0.6 + los(k, 2) * 0.9;
        znakiZiemia.lineStyle(9 * g, 0x4a3826, 0.8 * a); znakiZiemia.moveTo(x0, y0); znakiZiemia.lineTo(x1, y1);
        znakiZiemia.lineStyle(7 * g, 0x8a6e4c, 0.6 * a); znakiZiemia.moveTo(x0, y0 - 3 * g); znakiZiemia.lineTo(x1, y1 - 3 * g);
        if (los(k, 3) > 0.35) { znakiZiemia.lineStyle(1.8, 0xe2c79a, 0.8 * a); znakiZiemia.moveTo(x0, y0 - 5 * g); znakiZiemia.lineTo(x1, y1 - 5 * g); }
      }
      znakiZiemia.lineStyle(0);
      for (let k = 0; k < 44; k++) {   // kamyki podskakują nad grzbietem
        const kat = (k + los(k, 4)) / 44 * TAU, r = f.r + (los(k, 5) - 0.6) * 34, h = Math.abs(Math.sin(f.r * 0.045 + los(k, 6) * 6)) * (8 + los(k, 7) * 20), w = 1.6 + los(k, 8) * 3.4, x = f.x + Math.cos(kat) * r, y = f.y + Math.sin(kat) * r * PERSP - h;
        znakiZiemia.beginFill(los(k, 9) > 0.5 ? 0x7a6246 : 0x3c2e20, 0.95 * a); znakiZiemia.drawPolygon([x - w, y, x - w * 0.2, y - w * 0.9, x + w, y - w * 0.2, x + w * 0.3, y + w * 0.8]); znakiZiemia.endFill();
      }
      for (let i = 0; i < 5; i++) { const k = losuj(0, TAU), x = f.x + Math.cos(k) * f.r, y = f.y + Math.sin(k) * f.r * PERSP; obloczek(x, y - 4, Math.cos(k) * 60, losuj(-150, -60), 2, losuj(4, 10), losuj(0.25, 0.5), 0.7, i % 2 ? 0x4a3826 : 0x6a5236, false); }
    }
  }
  // v674: nić Guślarza: trzy splecione pasma od jego dłoni do osłanianego potwora i światełka, które po niej płyną
  function rysujNici(gra, dt = 0.016) {
    const sznury = [];   // v735: malowany splot; linie niżej dają już tylko poświatę
    for (const g of gra.wrogowie) for (const nic of g.stan !== 'martwy' && g.nici || []) {
      const o = nic.o;
      const kier = o.x >= g.x ? 1 : -1, x0 = g.x + kier * 16, y0 = g.y - 46, x1 = o.x, y1 = o.y - 30 * o.typ.skala, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      const q = nic.t < 1 ? 1 - (1 - nic.t) ** 2 : 1, n = Math.max(6, Math.round(L * q / 14)), puls = 0.8 + 0.2 * Math.sin(czas * 6);
      const pkt = (u, f) => { const luk = Math.sin(Math.PI * u), w = (Math.sin(u * 13 - czas * 5 + f) * 6 + Math.sin(u * 5 + czas * 2.3) * 5) * luk; return [x0 + dx * u + nx * w, y0 + dy * u + ny * w + luk * Math.min(26, L * 0.09)]; };
      const malowana = !!nici; if (nici) sznury.push({ nic, q, pkt: u => pkt(u, 0), z: Math.max(g.y, o.y) + 0.5, y0: g.y, y1: o.y, petla: { x: x1, y: y1 - 5 * o.typ.skala, r: o.promien * 1.2, z: o.y + 0.02 } });
      for (const [f, gr, kol, a] of malowana ? [[0, 26, 0x2c6a26, 0.12]] : [[0, 11, 0x2c6a26, 0.2], [0, 2.4, 0x58a840, 0.6], [2.1, 1.5, 0xa0cc78, 0.5], [4.2, 1.5, 0x3f8a34, 0.6]]) {
        smugiBlask.lineStyle(gr, kol, a * puls);
        for (let i = 0; i <= n; i++) { const [x, y] = pkt(q * i / n, f); if (i) smugiBlask.lineTo(x, y); else smugiBlask.moveTo(x, y); }
      }
      smugiBlask.lineStyle(0);
      for (let i = 0; i < 4; i++) { const u = (czas * 0.55 + i / 4) % 1; if (u > q) continue; const [x, y] = pkt(u, 0), a = Math.sin(Math.PI * u);
        smugiBlask.beginFill(0x7cf060, (malowana ? 0.2 : 0.3) * a); smugiBlask.drawCircle(x, y, malowana ? 7 : 6); smugiBlask.endFill(); smugiBlask.beginFill(malowana ? 0x9cf078 : 0xe8ffd8, (malowana ? 0.45 : 0.9) * a); smugiBlask.drawCircle(x, y, malowana ? 3 : 2); smugiBlask.endFill(); }
    }
    if (nici) nici.rysuj(sznury, dt);
  }
  // v169 (Patryk 30 XI, nagranie 17:11: wiedźma „stoi w tej wodzie”, ma wyglądać, że przez nią idzie): przy linii wody jasny krąg,
  // w ruchu rozchodzą się fale i pryskają krople, im głębiej i szybciej, tym więcej.
  function brodzenie(e, zan) {
    const px = e._bx === undefined ? e.x : e._bx, py = e._by === undefined ? e.y : e._by; e._bx = e.x; e._by = e.y;
    if (zan < 0.04 || e.stan === 'mgla') return;
    const v = Math.hypot(e.x - px, e.y - py) / Math.max(dtKl, 0.001), R = e.promien * (1.1 + zan * 1.6), w = Math.min(1, zan * 5);
    if (mokradlo) mokradlo.brodzi.push({ e, zan });   // v712: na Bagnie wodę przy nogach rysuje mokradlo.js
    if (!zywaWoda && !mokradlo) {   // v680: w żywym strumieniu wodę przy nogach rysuje woda.js
    znakiZiemia.lineStyle(2, 0xc4d0c4, 0.4 * w); znakiZiemia.beginFill(0x0c1410, 0.25 * w); znakiZiemia.drawEllipse(e.x, e.y, R, R * PERSP); znakiZiemia.endFill();
    znakiZiemia.lineStyle(1.2, 0xe0e8e0, 0.25 * w); znakiZiemia.beginFill(0, 0); znakiZiemia.drawEllipse(e.x, e.y + 1, R * 0.7, R * 0.7 * PERSP); znakiZiemia.endFill(); znakiZiemia.lineStyle(0);
    znaki.lineStyle(0); znaki.beginFill(0x18221e, 0.55 * w); znaki.drawEllipse(e.x, e.y, R * 0.62, 4); znaki.endFill();   // miękka linia wody na ciele (bez ostrego cięcia)
    znaki.beginFill(0xc8d4cc, 0.14 * w); znaki.drawEllipse(e.x, e.y - 2, R * 0.66, 2.2); znaki.endFill();
    }
    const ruch = Math.min(1, v / 60);
    e._fala = (e._fala || 0) - dtKl;
    if (!zywaWoda && !mokradlo && ruch > 0.15 && e._fala <= 0 && pierscienie.length < 60) {
      e._fala = 0.22 / ruch;
      pierscienie.push({ x: e.x, y: e.y, r0: R * 0.9, r1: R * 2.6, t: 0, czas: 1.1, kolor: 0xb0bfb0, ziemia: true, gr: 2, alfa: 0.55 * w });
    }
    if (ruch > 0.15 && kropleWody.length < 120 && Math.random() < dtKl * 30 * ruch * w) {
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * TAU, sz = losuj(30, 80) * (0.6 + ruch);
        kropleWody.push({ x: e.x + Math.cos(a) * R * 0.8, y: e.y + Math.sin(a) * R * PERSP * 0.8, z: 2, vx: Math.cos(a) * sz + (e.x - px) / Math.max(dtKl, 0.001) * 0.4, vy: Math.sin(a) * sz * PERSP, vz: losuj(90, 190) * (0.5 + zan), r: losuj(1.2, 2.4) });
      }
    }
  }
  // v174 (Antigravity przez Patryka, 30 XI): klątwa widać na bohaterze. Gdy pasek klątwy rośnie, z ręki z mieczem sączy się
  // ciemnofioletowy dym i lecą iskry; przy pełnym pasku (R gotowe) gęsto i szybciej.
  function dymKlatwy(b, sx, m) {
    const k = b.klatwa || 0; if (k < 0.25 || b.wChacie) return;
    const gd = stanRys.gest && stanRys.gest.id === 'dotyk' ? (Math.cos(stanRys.gest.kat) < 0 ? -1 : 1) : 0;   // v701: iskry idą z dłoni, która dotyka
    if (!gd) return;   // v706 (Sal: „tego fioletowego efektu z bohatera miało już nie być”): dym i iskry tylko w chwili dotknięcia totemu albo kamienia
    const lw = (b.siadQ || 0) > 0.5 && b.lawka;   // v589: na kłodzie ręka leży na kolanie
    const q = (k - 0.25) / 0.75, pelna = k >= 1, x = lw ? b.x + (lw.lustro ? -1 : 1) * (lw.tyl ? 29 : 14) : b.x + (gd ? gd * 46 : sx * 15), y = lw ? b.y - (lw.tyl ? 35 : 32) : b.y - (gd ? 58 : 46);
    if (Math.random() < m * dtKl * (pelna ? 16 : 2 + 8 * q)) obloczek(x + losuj(-4, 4), y + losuj(-6, 6), losuj(-8, 8) + sx * 6, losuj(-34, -18), 2.5, losuj(6, 13), losuj(0.8, 1.3), (pelna ? 0.26 : 0.16 + 0.1 * q), 0x5a2a86, false);   /* v682: delikatniej, przy pełnym pasku robiła się z tego gęsta fioletowa kula */
    if (iskryKlatwy.length < 60 && Math.random() < m * dtKl * (pelna ? 14 : 1 + 6 * q)) iskryKlatwy.push({ x: x + losuj(-5, 5), y: y + losuj(-8, 4), vx: losuj(-20, 20), vy: losuj(-60, -25), t: 0, czas: losuj(0.4, 0.8), r: losuj(1, 1.9) });
  }
  function ruszIskryKlatwy(dt) {
    for (let i = iskryKlatwy.length - 1; i >= 0; i--) {
      const k = iskryKlatwy[i]; k.t += dt; if (k.t >= k.czas) { iskryKlatwy.splice(i, 1); continue; }
      k.x += (k.vx + Math.sin(k.t * 14 + i) * 18) * dt; k.y += k.vy * dt; const a = 1 - k.t / k.czas;
      znaki.lineStyle(0); znaki.beginFill(0x9a50ff, 0.35 * a); znaki.drawCircle(k.x, k.y, k.r * 2.6); znaki.endFill();
      znaki.beginFill(0xe8c8ff, 0.9 * a); znaki.drawCircle(k.x, k.y, k.r); znaki.endFill();
    }
  }
  function ruszKropleWody(dt) {
    for (let i = kropleWody.length - 1; i >= 0; i--) {
      const k = kropleWody[i]; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.vz -= 620 * dt;
      if (k.z <= 0) { kropleWody.splice(i, 1); if (pierscienie.length < 60) pierscienie.push({ x: k.x, y: k.y, r0: 1, r1: 6, t: 0, czas: 0.45, kolor: 0x93a69c, ziemia: true, gr: 0.8, alfa: 0.26 }); continue; }
      para.lineStyle(k.r * 0.75, 0x9fb4ab, 0.5); para.moveTo(k.x, k.y - k.z); para.lineTo(k.x - k.vx * 0.022, k.y - k.z + (k.vz - k.vy) * 0.022); para.lineStyle(0);   // v712: drobna smużka w stronę lotu (było białe kółko)
    }
  }
  // kolos zapowiada uderzenie kręgiem na ziemi, a gdy wali, ziemia faluje
  function zapowiedzKolosa(e, gra) {
    if (e.typ.doskok && e.stan === 'zamach' && e.celSkoku && e.t >= e.typ.zamach * 0.4) {   // bestia: zamrożony skok, smuga i krąg lądowania
      const q = Math.min(1, (e.t - e.typ.zamach * 0.4) / (e.typ.zamach * 0.6)), c = e.celSkoku;
      znakiZiemia.lineStyle(10, 0xff4a2a, 0.12 + 0.18 * q); znakiZiemia.moveTo(e.x, e.y); znakiZiemia.lineTo(c.x, c.y);
      znakiZiemia.lineStyle(2.5, 0xff5a3a, 0.5 + 0.4 * q); znakiZiemia.beginFill(0xff3a1a, 0.08 + 0.2 * q); znakiZiemia.drawEllipse(c.x, c.y, 34, 34 * PERSP); znakiZiemia.endFill(); znakiZiemia.lineStyle(0);
    }
    if (e.typ.ciezki && e.stan === 'zamach' && e.cel) {
      if (ROZDZIAL.moce && e.typ.falaZiemi && e.at && e.at.nazwa === 'falaZiemi') { znakiZiemia.lineStyle(2, 0xff7a4a, 0.35); znakiZiemia.drawEllipse(e.x, e.y, GORA.zasieg, GORA.zasieg * PERSP); znakiZiemia.lineStyle(0); }   // v675: dotąd dobiegnie fala
      const q = ogr(e.t / (e.at || e.typ).zamach, 0, 1);
      if (pojedynkuje(e) && !(e.at && e.at.dookola)) {   // v594: w pojedynku czyta się sylwetkę i miecz; na ziemi zostaje tylko cień zasięgu
        znakiZiemia.lineStyle(0); znakiZiemia.beginFill(0x000000, 0.1 + 0.12 * q); znakiZiemia.drawEllipse(e.cel.x, e.cel.y, (e.at || e.typ).strefa, (e.at || e.typ).strefa * PERSP); znakiZiemia.endFill(); e._uderzyl = false; return;
      }
      { const zK = krag(e.cel.x, e.cel.y, (e.at || e.typ).strefa, q); znakiZiemia.lineStyle(zK ? 0 : 3, 0xff5a3a, 0.85); znakiZiemia.beginFill(0xff3a1a, 0.1 + 0.25 * q);
        znakiZiemia.drawEllipse(e.cel.x, e.cel.y, (e.at || e.typ).strefa, (e.at || e.typ).strefa * PERSP); znakiZiemia.endFill(); }
      znakiZiemia.lineStyle(0); znakiZiemia.beginFill(0xff6a3a, 0.3); znakiZiemia.drawEllipse(e.cel.x, e.cel.y, (e.at || e.typ).strefa * q, (e.at || e.typ).strefa * PERSP * q); znakiZiemia.endFill();
    }
    if (e.typ.ciezki && e.stan === 'skok' && e.cel && !e._uderzyl && e.t >= (e.at || e.typ).skok * ((e.at && e.at.trafW) || (maRytm(e.typ.nazwa, e.at ? e.at.nazwa : '') ? e.at && e.at.ciosy ? e.at.ciosy[0] : 0.5 : 0))) {   // doskok: kurz dopiero przy lądowaniu
      e._uderzyl = true;
      if (!pojedynkuje(e) || !e.at || e.at.nazwa === 'uderzenie' || e.at.dookola)   // v594: cięcie w pojedynku nie wali w ziemię
        pierscienie.push({ x: e.cel.x, y: e.cel.y, r0: 20, r1: (e.at || e.typ).strefa * 1.4, t: 0, czas: 0.4, kolor: 0xd8c8b0, ziemia: true });
      kurz(e.cel.x, e.cel.y, 0, 6, 1.4); kurz(e.cel.x, e.cel.y, Math.PI, 6, 1.4);
      for (let i = 0; i < 8; i++) gra.slady.push({ typ: 'kropla', x: e.cel.x + losuj(-40, 40), y: e.cel.y + losuj(-20, 20), r: 0.1 });
    }
    if (e.stan !== 'skok') e._uderzyl = false;
  }
  // v466 (Sal): Guślarz nie ma filmu śmierci; jego postać przewraca się od bohatera i gaśnie w dymie
  function padaGuslarz(f, i, dt) {
    const s = f.s, fw = filmW.wiedzma, G = NOWY_BOH.guslarzSmierc || NOWY_BOH.guslarz, q = Math.min(1, f.t / f.czas);
    const zn = s.sx === fw.patrzy ? 1 : -1, dx = Math.cos(s.kat), dy = Math.sin(s.kat), sl = 14 * latwo(Math.min(1, q * 2));
    const x = s.x + dx * sl, y = s.y + dy * sl, sk = fw.skala * 100 / 256;
    const film = !!NOWY_BOH.guslarzSmierc, t = film ? G[Math.min(G.length - 1, Math.floor(q * G.length))] : G[0], ax = film ? 110 / 320 : 0.5;
    const al = f.gasnie >= 0 ? Math.max(0, 1 - f.gasnie / 0.15) : 1;
    const sp = pulaKawalkow.wez(); sp.texture = t; sp.anchor.set(ax, 244 / 256); sp.position.set(x, y); sp.scale.set(sk * zn, sk); sp.zIndex = y; sp.alpha = al;
    if (f.t < 0.12) { const bl = pulaBlyskow.wez(); bl.tint = 0xffd8c8; bl.texture = t; bl.anchor.set(ax, 244 / 256); bl.scale.copyFrom(sp.scale); bl.rotation = 0; bl.position.set(x, y); bl.zIndex = y + 0.01; bl.alpha = 0.7 * (1 - f.t / 0.12); }
    if (q >= 1 && f.gasnie < 0) { zostaw([{ tex: t, ax, ay: 244 / 256, x, y, rot: 0, sx: sk * zn, sy: sk, znika: 0 }]); f.gasnie = 0; kurz(x - zn * 25, y, s.kat, 3, 0.8); }
    else if (f.gasnie >= 0) { f.gasnie += dt; if (f.gasnie > 0.15) padajace.splice(i, 1); }
  }
  // śmierć z filmu: potwór pada (ghul na plecy, kolos na twarz), a ostatnia klatka zostaje na ziemi
  function padaZFilmu(f, i, dt) {
    const s = f.s, fw = f.fw, q = Math.min(1, f.t / f.czas);
    const dx = Math.cos(s.kat), dy = Math.sin(s.kat), slizg = (f.ciezki ? 8 : 18) * latwo(Math.min(1, q * 2));
    const x = s.x + dx * slizg, y = s.y + dy * slizg, zn = s.sx === fw.patrzy ? 1 : -1;
    const al = f.gasnie >= 0 ? Math.max(0, 1 - f.gasnie / 0.15) : 1;
    const k = klatkaW(fw, 'smierc', q);
    // wiedźma rozpływa się w kałużę: w filmie kałuża jest trzy razy szersza od niej, więc pod koniec ją zmniejszamy
    const kz = fw.kaluza ? 1 - (1 - fw.kaluza) * latwo(ogr((q - 0.5) / 0.35, 0, 1)) : 1, sk = fw.skala * kz;
    const sp = pulaKawalkow.wez(); sp.texture = k.t; sp.anchor.set(k.ax, k.ay); sp.position.set(x, y); sp.rotation = 0;
    sp.scale.set(sk * zn, sk); sp.zIndex = y; sp.alpha = al;
    if (f.t < 0.12) { const bl = pulaBlyskow.wez(); bl.tint = 0xffd8c8; bl.texture = k.t; bl.anchor.set(k.ax, k.ay); bl.scale.copyFrom(sp.scale); bl.rotation = 0; bl.position.set(x, y); bl.zIndex = y + 0.01; bl.alpha = 0.7 * (1 - f.t / 0.12); }
    if (q >= 1 && f.gasnie < 0) {
      const kt = fw.k[fw.anim.trup[0]];
      zostaw([{ tex: kt.t, ax: kt.ax, ay: kt.ay, x, y, rot: 0, sx: sk * zn, sy: sk, boss: !!(WROGOWIE[f.s.wrog] || {}).boss, znika: f.s.wrog === 'wedrowiec' ? 1e7 : fw.kaluza ? 20 : 0 }]); f.gasnie = 0;   // plan 4.8: wędrowiec zostaje tam, gdzie padł
      if (f.ciezki) { pierscienie.push({ x: x + zn * 60, y, r0: 20, r1: 110, t: 0, czas: 0.4, kolor: 0xb8a890, ziemia: true }); kurz(x + zn * 60, y, 0, 6, 1.6); kurz(x + zn * 60, y, Math.PI, 6, 1.6); stanRys.kop.y += 6; }
      else kurz(x - zn * 25, y, s.kat, 3, 0.8);
    } else if (f.gasnie >= 0) { f.gasnie += dt; if (f.gasnie > 0.15) padajace.splice(i, 1); }
  }

  function rysuj(gra, dt, zdarzenia) {
    dtKl = dt; klatkaPol(dt);
    czas += dt;
    if (kr) kr.klatka(gra, dt, czas, zdarzenia);
    // bagno: deszcz i bąble robią kręgi na głębokiej wodzie
    if (WODA && pierscienie.length < 40) for (let i = 0; i < 3; i++) if (Math.random() < dt * 4) {
      const x = gra.bohater.x + (Math.random() - 0.5) * 1400, y = gra.bohater.y + (Math.random() - 0.5) * 900; if (glebia(x, y) < 1.05 || !naTafli(x, y)) continue;   // v663: nie na deskach pod chatą wiedźmy
      pierscienie.push({ x, y, r0: 2, r1: 10 + Math.random() * 16, t: 0, czas: 0.9 + Math.random() * 0.8, kolor: 0x7c8c74, ziemia: true, gr: 1.5, alfa: 0.45 });
    }
    const b = gra.bohater;
    if (chataWiedzmyWz) {   // v591: jak na Polanie: dach gaśnie po wejściu, drzwi uchylają się, a zza chaty (północna wyspa) widać bohatera przez dach
      const cw = CHATA_WIEDZMY, { izba, zamk, otw, wn } = chataWiedzmyWz, o = gra.drzwiW ? gra.drzwiW.o : 1, e = o * o * (3 - 2 * o), wProguW = o > 0.5 && Math.abs(b.x - cw.prog.x) < 26 && Math.abs(b.y - cw.prog.y) < 14;
      stanRys.izbaW = ogr((stanRys.izbaW || 0) + (b.wIzbieW || wProguW ? 1 : -1) * dt * 4, 0, 1); const f = stanRys.izbaW;
      const za = f < 0.5 && !b.wIzbieW && cw.zaChata(b.x, b.y) && [20, 55, 85].some(h => wWielokacie(b.x, b.y - h, cw.dach)); stanRys.zaChataW = (stanRys.zaChataW ?? 1) + ((za ? 0.4 : 1) - (stanRys.zaChataW ?? 1)) * Math.min(1, dt * 7);
      const t = Math.round(255 - 40 * Math.min(1, (gra.mroczek || 0) / 0.8)), zA = Math.max(stanRys.zaChataW, f);
      wn.wlasna = (1 - f) * stanRys.zaChataW; for (const s of wn.odwr) { s.alpha = f * RYS_PRZOD_IZBY; s.visible = f > 0.01; if (s.texture !== s.waski) s.texture = s.waski; }
      // v703 (runda 5b Groka, R5b-04): pod daszkiem ganku bohater znikał za dachem i słupem: blednie sam kawałek zasłony wokół niego
      const ganek = ROZDZIAL.mapa.ganekWiedzmy, pod = !!ganek && !b.wIzbieW && f < 0.5 && b.x > ganek[0] && b.x < ganek[1] && b.y > ganek[2] && b.y < ganek[3], g0 = stanRys.ganekW || 0, g1 = ogr(g0 + (pod ? 1 : -1) * dt * 4, 0, 1); stanRys.ganekW = g1;
      if (g1 > 0 || g0 > 0) for (const s of wn.lista) { const d = Math.abs(s.x + s.width / 2 - b.x), k = s.zIndex > b.y + 1 ? g1 * 0.56 * ogr((112 - d) / 60, 0, 1) : 0, al = wn.wlasna * (1 - k); s.alpha = al; s.visible = al > 0.01; const q = al > 0.99 ? s.pelny : s.waski; if (s.texture !== q) s.texture = q; }
      if (izba) { izba.alpha = f; izba.visible = f > 0.01; izba.tint = (t << 16) | (Math.round(t * 0.97) << 8) | Math.round(t * 0.93); }
      const kl = chataWiedzmyWz.klatki;
      if (kl) { const T = kl[Math.round(e * (kl.length - 1))], zO = e < 0.5 ? zamk.zIndex : chataWiedzmyWz.zOtw; if (otw.texture !== T) otw.texture = T; if (otw.zIndex !== zO) otw.zIndex = zO; otw.visible = true; otw.alpha = zA * (1 - 0.8 * f * e); }
      else { if (zamk) { zamk.visible = e < 0.97; zamk.scale.x = zamk.sx * (1 - 0.7 * e); zamk.alpha = zA * Math.min(1, (1 - e) * 2.5); } if (otw) { otw.visible = e > 0.01; otw.alpha = zA * Math.min(1, e * 4) * (1 - 0.8 * f); } } }
    // kałuża po wiedźmie wsiąka w ziemię: po 20 s blednie przez 4 s i znika (Patryk, 25 XI 16:57)
    // każde inne ciało po WSIAKA s ciemnieje, spłaszcza się i znika; krew pod nim zostaje
    const wsiaka = !RYS.wsiaka ? WSIAKA : RYS.wsiaka.przy && gra.wrogowie.some(e => e.typ.nazwa === RYS.wsiaka.przy) ? RYS.wsiaka.wtedy : RYS.wsiaka.zwykle;   // v781: w błocie Bagna toną szybciej, a przy walce z Wiedźmą jeszcze szybciej, bo tam patrzy się pod nogi
    for (let i = trupy.length - 1; i >= 0; i--) {
      const t = trupy[i], q = (czas - t.od - (t.k.znika || (t.k.boss ? WSIAKA : wsiaka))) / (t.k.znika === 20 ? 4 : WSIAKA_DL); if (q <= 0) continue;
      if (q >= 1) { t.sp.destroy(); trupy.splice(i, 1); continue; }
      const c0 = RYS.trup, c = Math.round(c0 - (c0 - 90) * Math.min(1, q * 1.6));
      t.sp.tint = (c << 16) | (Math.round(c * 0.9) << 8) | Math.round(c * 0.8);
      t.sp.alpha = 1 - q * q; t.sp.scale.y = t.k.sy * (1 - 0.35 * q);
    }
    // dach znika w ćwierć sekundy, gdy bohater wejdzie do izby, i wraca, gdy wyjdzie (jak w Tibii)
    const wProgu = b.x > CHATA.przejscie.x0 && b.x < CHATA.przejscie.x1 && b.y > CHATA.przejscie.y0 && b.y < CHATA.przejscie.y1 + 6;   // w progu dach już gaśnie
    if (bezDachu || CHATA.wz) stanRys.bezDachu = ogr(stanRys.bezDachu + (b.wChacie || wProgu ? 1 : -1) * dt * 4, 0, 1);
    const fD = stanRys.bezDachu;
    // audyt_v348 (01_Polana Paczka 2.5 #4): prześwitywanie dachu chaty (Occlusion Fade), gdy bohater wchodzi za połać dachu
    const zaDachem = CHATA.wz ? fD < 0.5 && CHATA.zaChata(b.x, b.y) && [20, 55, 85].some(h => wWielokacie(b.x, b.y - h, CHATA.dach)) : CHATA_POLANY && fD < 0.5 && b.y < CHATA.podstawa && b.y > CHATA.y + 30 * CHATA.skala && b.x > CHATA.x + 110 * CHATA.skala && b.x < CHATA.x + 880 * CHATA.skala;
    stanRys.zaChataA = (stanRys.zaChataA ?? 1) + ((zaDachem ? 0.40 : 1) - (stanRys.zaChataA ?? 1)) * Math.min(1, dt * 7);
    chata.alpha = (1 - fD) * stanRys.zaChataA; chata.visible = fD < 1 && !CHATA.wz;
    izbaSpod.alpha = izbaPrzod.alpha = podworkoIzby.alpha = fD; izbaSpod.visible = izbaPrzod.visible = podworkoIzby.visible = fD > 0;
    for (const s2 of plotyIzby) { s2.alpha = fD; s2.visible = fD > 0; }
    { const n = Math.min(1, 0.5 + (gra.mroczek || 0) / 0.8), k = (v, m) => Math.round(255 - (255 - v) * m);   // v179: izba ciemniejsza, ciepła (obraz jest jasny jak w dzień)
      // v192c (Patryk: po wejściu przy płocie ciemniej, po wyjściu jasno): nowa chata jest już ciemniejsza (×1,4), więc izba i podwórko
      // bez przyciemnienia, tak samo jasne jak z dachem; bez tego przy wejściu podwórko przeskakiwało, a na linii ścian był szew
      izbaSpod.tint = izbaPrzod.tint = podworkoIzby.tint = 0xffffff; izbaSpod.tint = 0xd4cdc4; void k; void n; }   // głębia 2.5D: podłoga izby lekko ciemniejsza od podwórka
    const oD = gra.drzwi ? gra.drzwi.o : 0, eD = oD * oD * (3 - 2 * oD);                 // skrzydło zwalnia na końcu obrotu
    if (chataWz) { const { izba, zamk, otw, wn } = chataWz, nc = Math.min(1, (gra.mroczek || 0) / 0.8), t = Math.round(255 - 40 * nc), wzT = CHATA.wz.tint || 0xffffff; void wzT;
      wn.wlasna = (1 - fD) * stanRys.zaChataA; for (const s of wn.odwr) { s.alpha = fD; s.visible = fD > 0.01; const q = fD > 0.99 ? s.pelny : s.waski; if (s.texture !== q) s.texture = q; }
      if (izba) { izba.alpha = fD; izba.visible = fD > 0.01; izba.tint = (t << 16) | (Math.round(t * 0.97) << 8) | Math.round(t * 0.93); }
      const kl = chataWz.klatki; if (kl) { const T = kl[Math.round(eD * (kl.length - 1))]; if (otw.texture !== T) otw.texture = T; otw.visible = true;
        const [dA, dB] = CHATA.drzwiLinia, zaDrzw = b.wChacie && !gra.drzwi?.otwarte && Math.abs(b.x - (dA.x + dB.x) / 2) < 46 && b.y > Math.min(dA.y, dB.y) - 78; stanRys.zaDrzwA = (stanRys.zaDrzwA ?? 1) + ((zaDrzw ? 0.42 : 1) - (stanRys.zaDrzwA ?? 1)) * Math.min(1, dt * 8);   // v898: kto stoi w izbie tuż za zamkniętymi drzwiami, tego widać przez skrzydło
        otw.alpha = Math.max(stanRys.zaChataA, fD) * stanRys.zaDrzwA; }   // v892: jedno skrzydło na zawiasie, jak na Bagnie
      else { if (zamk) { zamk.visible = eD < 0.5; zamk.scale.x = zamk.sx * Math.max(0.02, 1 - 2 * eD); zamk.alpha = Math.max(stanRys.zaChataA, fD); } if (otw) { otw.visible = eD >= 0.5; otw.scale.x = otw.sx * Math.max(0.02, 2 * eD - 1); otw.alpha = Math.max(stanRys.zaChataA, fD); } } }
    drzwiC.visible = !CHATA.wz && oD > 0.001 && fD < 1; drzwiC.alpha = 1 - fD;
    drzwiIzby.alpha = fD * (1 - eD); drzwiIzby.visible = drzwiIzby.alpha > 0.01; drzwiIzbyPodloga.alpha = drzwiIzby.alpha; drzwiIzbyPodloga.visible = drzwiIzby.visible; drzwiIzbyPodloga.tint = izbaSpod.tint;
    lisc.scale.x = CHATA.skala * (1 - 0.8 * eD); lisc.skew.y = -0.32 * eD;              // obraca się do środka: węższe i uniesione z prawej
    const cien = Math.round(255 - 110 * eD), tI = izbaSpod.visible ? izbaSpod.tint : 0xffffff, m = (c) => Math.round(cien * c / 255);   // v179: skrzydło drzwi w izbie przyciemnione jak izba
    lisc.tint = (m((tI >> 16) & 255) << 16) | (m((tI >> 8) & 255) << 8) | m(tI & 255);

    // zdarzenia, które widać na obrazie
    for (const z of zdarzenia) {
      if (z.typ === 'wypad') wypadnij(z, b);   // v271: łup ze skrzyni
      if (z.typ === 'umiejetnosc' && z.id === 'rozplatanie') {
        stanRys.rozplOd = czas; efUm.rozplat(b, b.kat, (x, y) => { gra.wstrzas = Math.max(gra.wstrzas || 0, 6); for (let n = 0; n < 4; n++) kurz(x + Math.cos(b.kat) * n * 30, y + Math.sin(b.kat) * n * 30 * PERSP, b.kat + (n % 2 ? 1.3 : -1.3), 2, 1.1); }); }   // v729: bez ognistego wachlarza, który zasłaniał bohatera; rysę w ziemi dokłada efUm w chwili uderzenia
      if (z.typ === 'doskok_obrot') efUm.ladowanie(z.x, z.y, z.krag, !b.brodzi);   // v737: ziemia pęka pod lądującym
      if (z.typ === 'umiejetnosc' && GEST[z.id]) stanRys.gest = { id: z.id, od: czas, kat: b.kat };   // v681: Grad, Łańcuch i Ręka mają gest (dotąd bohater stał bez ruchu)
      if (z.typ === 'portal_zamkniety' && !RP.rana) { pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: 90, t: 0, czas: 0.45, kolor: RP.obwodka, ziemia: true }); }
      if (z.typ === 'chwieje') for (let i = 0; i < (z.mocny ? 9 : 6); i++) kurz(z.x + losuj(-10, 10), z.y + losuj(-3, 4), z.kat + losuj(-0.5, 0.5), 1, z.mocny ? 1.6 : 1.2);   // v704: ziemia spod nóg
      if (z.typ === 'dotyk') stanRys.gest = { id: 'dotyk', od: czas, kat: z.kat };   // v701
      if (z.typ === 'totem_budzi' && stanRys.gest && stanRys.gest.id === 'dotyk') { const dx = b.x + (Math.cos(stanRys.gest.kat) < 0 ? -46 : 46), dy = b.y - 58; pierscienie.push({ x: dx, y: dy, r0: 4, r1: 58, t: 0, czas: 0.45, kolor: 0xe0c0ff }); for (let i = 0; i < 14; i++) obloczek(dx + losuj(-5, 5), dy + losuj(-6, 6), losuj(-26, 26), losuj(-60, -14), 2, losuj(3, 7), losuj(0.5, 0.9), 0.85, 0xb070ff, true); }
      if (z.typ === 'totem_budzi') { pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: 420, t: 0, czas: 1.2, kolor: 0xa040ff, ziemia: true }); pierscienie.push({ x: z.x, y: z.y - 90, r0: 10, r1: 160, t: 0, czas: 0.6, kolor: 0xe0c0ff }); stanRys.totemBudzi = czas; }
      if (z.typ === 'mikstura' || z.typ === 'napar') { const zPl = BOH_FLOW.jest.miksturaFilm && stanRys.miecz === 'schowany' && !b.idzie && !b.siedzi && b.stan === 'wolny'; stanRys.jedno = { n: 'pije', od: czas + (zPl ? 0.45 : 0), dl: 1.5 }; if (zPl) { stanRys.miecz = 'wyciaga'; stanRys.dobadz = 2; stanRys.spokoj = -0.4; stanRys.wolaM = null; } }   // v818: miecz z pleców nie przeskakuje do ręki, tylko szybko go dobywa, potem pije
      else if (z.typ === 'drewno' || z.typ === 'kartka') stanRys.jedno = { n: 'podnosi', od: czas, dl: 1.3 };
      else if (z.typ === 'podniesione' || z.typ === 'schyla') stanRys.jedno = { n: 'podnosi', od: czas, dl: 0.9, schyla: true };   // łup z ziemi: szybki skłon (walka.js, b.schyla)
      if (z.typ === 'parowanie') fala({ x: z.x ?? b.x, y: (z.y ?? b.y - 40) + 30, czas: 0.26, r0: 6, r1: 96, szer0: 10, szer1: 26, sila: 6, blask: 0.1, kolor: KOLOR_FALI.parowanie });
      if (z.typ === 'parowanie') napis('Sparowane!', b.x, b.y - 96, 0xffe2a0);
      else if (z.typ === 'lancuch') efUm.lancuch(z.pkt);   // v275; v681: błyskawica w um-efekty.js
      else if (z.typ === 'reka_umarlych') {   // v289 (plan 3.14): kościane ręce z gifa wychodzą spod każdego złapanego potwora i trzymają go
        const cz = UMIETNOSCI_REKA_CZAS(); let ile = 0;
        for (const e of gra.wrogowie) if ((e.typ.boss ? e.rekaDo > gra.czas : e.stan === 'ogluszony' && e.t < 0.1) && Math.hypot(e.x - z.x, e.y - z.y) - (e.promien || 20) <= z.zasieg) { ile++;
          const szer = 104 + (e.promien || 20) * 1.8; pekaZiemia(e.x, e.y + 5, szer * 1.15, cz, () => vfx('reka-umarlych-anim', e.x, e.y, { szer, czas: cz - SZCZELINA.wyjscie, fps: 9, gdzie: 'aktorzy', za: e, dy: 6, add: false, ay: 0.72, rosnie: 0.18, barwa: 0xb4acc4, alfa: 0.94 })); }
        if (!ile) { const rx = z.x + Math.cos(b.kat) * 70, ry = z.y + Math.sin(b.kat) * 40; pekaZiemia(rx, ry + 5, 180, 1.1, () => vfx('reka-umarlych-anim', rx, ry, { szer: 170, czas: 0.9, fps: 9, gdzie: 'aktorzy', add: false, ay: 0.72, rosnie: 0.18 })); }
        pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: z.zasieg, t: 0, czas: 0.5, kolor: 0x8aa080, ziemia: true, gr: 2, alfa: 0.4 }); napis('Ręka umarłych', b.x - 40, b.y - 110, 0xb8d0a8); }
      else if (z.typ === 'cien') { napis('Cień', b.x - 10, b.y - 110, 0xc8c0ff); pierscienie.push({ x: b.x, y: b.y - 40, r0: 10, r1: 80, t: 0, czas: 0.4, kolor: 0x9090c0 }); }
      else if (z.typ === 'garda_mocny') napis('Żelazna garda', b.x - 40, b.y - 110, 0xf0d8a0);
      else if (z.typ === 'widmo') widma.push({ x: z.x, y: z.y, kat: z.kat, dl: z.dl, t: 0 });   // v274
      else if (z.typ === 'sprzet_wypadl') { const k = parseInt(RZADKOSC[EKWIPUNEK[z.id].rz].kolor.slice(1), 16); pierscienie.push({ x: z.x, y: z.y, r0: 10, r1: 110, t: 0, czas: 0.6, kolor: k, ziemia: true }); if (gra.lup.some(l => l.id === z.id && l.wbity)) napis(EKWIPUNEK[z.id].nazwa, z.x, z.y - 80, k); }   // v666: nad rzeczą na ziemi nazwa już stoi; miecz wbity w ziemię jej nie ma
      else if (z.typ === 'punkt_ksiegi') { zdobycz(`+1 punkt księgi: ${z.za}`, 0xe8c4ff); pierscienie.push({ x: b.x, y: b.y - 40, r0: 10, r1: 110, t: 0, czas: 0.6, kolor: 0xb98cff }); }   // v298 (3.1)
      else if (z.typ === 'pasek_pekl') { vfx('vfx-awans-anim', b.x, b.y, { szer: 190, czas: 1.2, za: b, dy: -70, alfa: 0.75 }); /* v306 */ zdobycz(`Pasek pełny! +${DOSWIADCZENIE.punkty} punkty atrybutów${z.ksiega ? ' i punkt księgi' : ''}`, 0xf0c860); for (let i = 0; i < 3; i++) pierscienie.push({ x: b.x, y: b.y - 40, r0: 10 + i * 8, r1: 90 + i * 40, t: 0, czas: 0.5 + i * 0.2, kolor: 0xf0c860 }); pierscienie.push({ x: b.x, y: b.y, r0: 20, r1: 140, t: 0, czas: 0.7, kolor: 0xd9a441, ziemia: true }); }   // v273
      else if (z.typ === 'grosze_z') napis(`+${z.ile}`, z.x - 12, z.y - 70, 0xe8c060, ikonaRzeczy('moneta'));
      else if (z.typ === 'grzeznie') napis('Miecz grzęźnie', b.x, b.y - 96, 0xc9ccd2);
      else if (z.typ === 'chwyt') { napis('Trzyma! Tnij!', b.x, b.y - 96, 0x9fd0b0); pierscienie.push({ x: b.x, y: b.y, r0: 50, r1: 20, t: 0, czas: 0.3, kolor: 0x6a9a80, ziemia: true }); }
      else if (z.typ === 'wynurza') for (let i = 0; i < 3; i++) pierscienie.push({ x: z.x, y: z.y, r0: 6 + i * 10, r1: 50 + i * 30, t: 0, czas: 0.7 + i * 0.25, kolor: 0x90a890, ziemia: true, gr: 2.5, alfa: 0.6 });
      else if (z.typ === 'unikniety' && b.zycie > 0 && b.stan !== 'upadl') napis('Unik', b.x, b.y - 96, 0xa8c4e0);
      else if (z.typ === 'przeciete') { napis(`Przecięte: ${z.ile}`, b.x, b.y - 96, 0xe8b070); const n = aktywneNapisy[aktywneNapisy.length - 1]; n.skala = 0.8; n.trwa = 0.7; }
      else if (z.typ === 'lotWiedzmy') {                                 // v195: smuga fioletowego dymu tam, dokąd przeniosła się wiedźma
        const n = 14; for (let i = 0; i <= n; i++) { const q = i / n, x = z.x0 + (z.x1 - z.x0) * q, y = z.y0 + (z.y1 - z.y0) * q - 40 * Math.sin(q * Math.PI) - 30;
          obloczek(x + losuj(-6, 6), y + losuj(-4, 4), losuj(-8, 8), losuj(-14, -4), 6, losuj(18, 28), 0.7 + q * 0.5, 0.42, 0x8a4ad0, false); } }
      else if (z.typ === 'mgla') { pierscienie.push({ x: z.x, y: z.y, r0: 10, r1: 130, t: 0, czas: 0.6, kolor: 0xa8c4b0, ziemia: true }); }
      else if (z.typ === 'zapowiedzWiedzmy') pierscienie.push({ x: z.x, y: z.y, r0: z.r, r1: 24, t: 0, czas: z.czas, kolor: 0x9a5cff, ziemia: true });   // v191
      else if (z.typ === 'falaWiedzmy') { fala({ x: z.x, y: z.y, czas: 0.5, r0: 20, r1: z.r * 1.3, szer1: 50, sila: 16, blask: 0.6, kolor: KOLOR_FALI.kula }); pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: z.r, t: 0, czas: 0.4, kolor: 0xb070ff, ziemia: true }, { x: z.x, y: z.y, r0: 10, r1: z.r * 0.7, t: 0, czas: 0.3, kolor: 0xe0c0ff, ziemia: true }); }
      else if (z.typ === 'falaOgnia') { fala({ x: z.x, y: z.y, czas: 0.6, r0: 20, r1: z.r * 1.3, szer1: 60, sila: 18, blask: 0.5, kolor: KOLOR_FALI.przemiana }); pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: z.r, t: 0, czas: 0.45, kolor: 0xff6a2a, ziemia: true }, { x: z.x, y: z.y, r0: 10, r1: z.r * 0.8, t: 0, czas: 0.3, kolor: 0xffd090, ziemia: true }); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; kurz(z.x + Math.cos(a) * 30, z.y + Math.sin(a) * 14, a, 1, 2); } }
      else if (z.typ === 'kurzBossa') kurz(z.x + losuj(-14, 14), z.y + losuj(-4, 4), losuj(0, TAU), 1, 1.4);   // v188: szarża rycerza wzbija kurz
      else if (z.typ === 'przemiana') { fala({ x: z.x, y: z.y, czas: 0.9, r0: 20, r1: 340, szer1: 90, sila: 26, blask: 0.4, kolor: KOLOR_FALI.przemiana }); ekranFala = 1; pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: 260, t: 0, czas: 0.8, kolor: 0xff6a2a, ziemia: true }); pierscienie.push({ x: z.x, y: z.y - 80, r0: 10, r1: 140, t: 0, czas: 0.5, kolor: 0xffb070 }); }
      else if (z.typ === 'kamien') kamienZdarzenie(z);
      else if (z.typ === 'bossPadl') { bossTrup = { x: z.x, y: z.y, od: czas }; pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: 300, t: 0, czas: 1.1, kolor: 0xff6a2a, ziemia: true }); pierscienie.push({ x: z.x, y: z.y - 60, r0: 10, r1: 160, t: 0, czas: 0.7, kolor: 0x2a1410 }); }
      else if (z.typ === 'odkryte') pierscienie.push({ x: z.x, y: z.y, r0: 10, r1: 60, t: 0, czas: 0.5, kolor: 0xffe0a0, ziemia: true });
      else if (z.typ === 'pocisk_zgasl' && z.noz) blysk('iskry_gwiazda', z.x, z.y, null, 50, 0.2, true);   // v270: nóż odbity
      else if (z.typ === 'pocisk_zgasl') { fala({ x: z.x, y: z.y, czas: 0.3, r0: 6, r1: 70, szer0: 14, szer1: 26, sila: 12, blask: 0.5, kolor: z.gus ? KOLOR_FALI.ognik : KOLOR_FALI.krwista }); pierscienie.push({ x: z.x, y: z.y, r0: 8, r1: 46, t: 0, czas: 0.25, kolor: z.gus ? 0x9fdc78 : 0xe0505c }); }   // v830 (Sal: „guślarz atakuje zielonym, to czemu odbija mi fioletowym?”): błysk w kolorze pocisku, fiolet zostaje dla magii bohatera
      // animacje ciała i uderzenia
      if (z.typ === 'zamach') {
        stanRys.zadyszka += z.mocny ? 0.1 : 0.04 + 0.015 * gra.bron.obrazenia;
        const ka = b.cios ? b.cios.kat : b.kat;
        kurz(b.x - Math.cos(ka) * 10, b.y - Math.sin(ka) * 5, ka + Math.PI, z.mocny ? 5 : 2 + gra.bron.obrazenia, z.mocny ? 1.4 : 0.8 + 0.15 * gra.bron.obrazenia);
        // Etap 1 (12 XII): stare smugi vfx-ciecie / vfx-smuga-ciecia-anim i szary kurz vfx-mocny-atak wyłączone — zastąpione 1 spójną smugą Berserk VFX w fazie ciecie
      } else if (z.typ === 'trafienie') {
        if (z.mocny) stanRys.mocneTraf = czas;
        if (b.cios && b.cios.rodzaj === 'ciezki') klatkaUderzenia();
        const nowaS = smugiC.gotowe && b.cios && stanRys.smugaC === b.cios, rT = nowaS && rodzajSmugi(b.cios);
        if (nowaS && stanRys.trafC !== b.cios) { stanRys.trafC = b.cios; for (const m of (z.gdzie || []).slice(0, rT === 'obrot' ? 3 : 1)) smugiC.traf(rT, m.x, m.y - m.wys, m.y, b.cios.kat); }
        for (const m of z.gdzie || []) {
          if (!(czas - (stanRys.rozplOd ?? -9) < 0.4)) blysk(['bryzg_lot_a', 'bryzg_lot_b', 'bryzg_lot_c', 'bryzg_lot_d'][(Math.random() * 4) | 0], m.x, m.y - m.wys, m.kat + losuj(-0.3, 0.3), z.mocny ? 85 : 55, 0.28, false);
          if (z.mocny && !nowaS && !(czas - (stanRys.rozplOd ?? -9) < 0.4)) blysk('bryzg_wybuch', m.x, m.y - m.wys, null, 80, 0.26, false);
          if (!vfx('vfx-trafienie-krew', m.x, m.y - Math.max(24, m.wys), { szer: z.mocny ? 155 : 115, czas: z.mocny ? 0.26 : 0.2, kat: Math.atan2(m.y - b.y, m.x - b.x), ax: 0.15, add: false, alfa: 0.52, barwa: nowaS ? 0xb09a8a : null })) vfx('vfx-trafienie-anim', m.x, m.y - m.wys, { szer: z.mocny ? 140 : 95, czas: z.mocny ? 0.26 : 0.2, kat: losuj(0, TAU), alfa: z.mocny ? 0.65 : 0.52 });
        }
        for (const m of z.gdzie || []) fala({ x: m.x, y: m.y - m.wys + 8, czas: z.mocny ? 0.26 : 0.18, r0: 4, r1: z.mocny ? 62 : 38, szer0: 8, szer1: 16, sila: z.mocny ? 6 : 4, blask: z.mocny ? 0.14 : 0.08, kolor: [1.0, 0.55, 0.4] });   // trafienie: krótkie uderzenie powietrza w miejscu cięcia
        if (!lekko) for (const m of z.gdzie || []) {   // v593: krew i strzępy lecą w stronę cięcia, a nie na boki
          const w = gra.wrogowie.find(e => Math.abs(e.x - m.x) < 2 && Math.abs(e.y - m.y) < 2), n = w ? w.typ.nazwa : '', kO = Math.atan2(m.y - b.y, m.x - b.x), kx = Math.cos(m.kat) + Math.cos(kO) * 0.7, ky = Math.sin(m.kat) + Math.sin(kO) * 0.7, kz = Math.atan2(ky, kx);
          const K = STRZEPY[n] || STRZEPY.inne, ile = z.mocny ? 9 : 4;
          if (!K.sucho) for (let i = 0; i < (z.mocny ? 12 : 5); i++) { const v = losuj(110, z.mocny ? 330 : 230), a = kz + losuj(-0.3, 0.3); gra.krew.push({ x: m.x, y: m.y, z: m.wys + losuj(0, 26), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: losuj(30, 150), r: losuj(0.8, z.mocny ? 2.3 : 1.8) }); }
          for (let i = 0; i < ile && strzepy.length < 60; i++) { const v = losuj(70, z.mocny ? 260 : 180), a = kz + losuj(-0.5, 0.5); strzepy.push({ x: m.x, y: m.y, z: m.wys + losuj(4, 30), vx: Math.cos(a) * v, vy: Math.sin(a) * v * PERSP, vz: losuj(60, 190), r: losuj(0, TAU), vr: losuj(-14, 14), w: losuj(2, z.mocny ? 6.5 : 4.5), h: losuj(1, 2.4), kol: K.kol[(Math.random() * K.kol.length) | 0], t: 0, czas: losuj(0.7, 1.5) }); }
        }
        if (!nowaS) for (const m of z.gdzie || []) ciecia.push({ x: m.x, y: m.y - m.wys, kat: m.kat, t: 0, czas: z.mocny ? 0.2 : 0.14, dl: z.mocny ? 78 : 40 + 9 * gra.bron.obrazenia });
        const ka = b.cios ? b.cios.kat : b.kat, sila = z.mocny ? 9 : 2.5 + gra.bron.obrazenia * 1.5;
        stanRys.kop.x += Math.cos(ka) * sila; stanRys.kop.y += Math.sin(ka) * sila * PERSP;
        if (z.mocny) stanRys.ucisk = 1;
      } else if (z.typ === 'brak_tchu') { stanRys.brakTchu = 1;
      } else if (z.typ === 'rana') { stanRys.ranaKier = Math.sign(b.odrzutX) || -(Math.cos(b.kat) >= 0 ? 1 : -1); stanRys.nowaRana = stanRys.ranaKier; stanRys.zadyszka += 0.12;
        stanRys.oberwalOd = czas; if (Math.hypot(b.odrzutX, b.odrzutY) > 60) { stanRys.mrokKat = Math.atan2(-b.odrzutY, -b.odrzutX); stanRys.mrok = 1; } }   // v593: skąd przyszedł cios
      else if (z.typ === 'blok') {
        // v593 (SKLEP_EKONOMIA_PROPOZYCJA pkt 6): zwykły blok: iskry sypią się po ostrzu w dół i odbijają od ziemi, tylny but orze grunt
        if (z.x != null) { const kb = z.kat ?? b.kat;
          const tylem = Math.sin(kb) < -0.55; iskryStali(z.x, z.y, tylem ? 5 : 13, Math.PI / 2, 1.0, 40, 200, b.y); if (tylem) { iskryStali(z.x, z.y, 6, 0.25, 0.5, 90, 230, b.y - 20); iskryStali(z.x, z.y, 6, Math.PI - 0.25, 0.5, 90, 230, b.y - 20); } else iskryStali(z.x, z.y, 5, kb + Math.PI, 0.7, 120, 240, b.y);
          blysk('iskry_gwiazda', z.x, z.y, null, 54, 0.12, true); zapora(b, kb, 1); }
        stanRys.nowyBlok = true; stanRys.odepchniecie = 1; stanRys.blokOd = Math.min(stanRys.blokOd, czas - 0.06); stanRys.blokCios = czas; }   // cios w miecz: ręce na chwilę uginają się
      else if (z.typ === 'totem_traf') blysk('iskry_gwiazda', z.x + losuj(-12, 12), z.y - 70, null, 60, 0.22, true);
      else if (z.typ === 'totem_rozbity') {
        blysk('iskry_wybuch', z.x, z.y - 70, null, 170, 0.5, true); pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: 200, t: 0, czas: 0.5, kolor: 0xb070ff, ziemia: true });
        for (let i = 0; i < 10; i++) obloczek(z.x + losuj(-20, 20), z.y - losuj(20, 120), losuj(-60, 60), losuj(-50, 10), 8, losuj(18, 30), losuj(0.6, 1.1), 0.5, 0x8a5cc8, false);
        napis(z.cicha ? 'Totem rozbity' : 'Pękł', z.x, z.y - 190, 0xc9a0ff);
      }
      else if (z.typ === 'kartka') pierscienie.push({ x: z.x, y: z.y, r0: 10, r1: 70, t: 0, czas: 0.4, kolor: 0xffb070, ziemia: true });
      else if (z.typ === 'mikstura') {   // W1a (do poprawy #1): bez czerwono-pomarańczowej plamy na całej sylwetce (stary vfx-mikstura-anim usunięty), tylko dyskretna smuga ciemnej czerwieni przy piersi
        if (z.ile >= 0.5) { napis(`+${Math.round(z.ile)}`, b.x + 18, b.y - 84, 0x9fdc7a); stanRys.pil = true; }   // v688: tylko prawdziwe leczenie (dawniej „+40” też przy podniesieniu mikstury, kupnie oleju i przy pełnym życiu)
        for (let i = 0; i < 7; i++) obloczek(b.x + losuj(-8, 8), b.y - losuj(44, 62), losuj(-8, 8), losuj(-34, -16), 1.6, losuj(4, 7), losuj(0.5, 0.85), 0.32, i % 2 ? 0x6e1614 : 0x8e2420, false); }
      else if (z.typ === 'liczba') { if (liczbyObrazen()) { napis(String(z.ile), z.x + losuj(-14, 14), z.y, z.k === 'mocny' ? 0xffd24a : z.k === 'klatwa' ? 0xc58cff : 0xf4f0e8); aktywneNapisy[aktywneNapisy.length - 1].skala = z.k === 'mocny' ? 0.95 : 0.7; } }   // plan 3.5
      else if (z.typ === 'podniesione') { if (!z.mowi) zdobycz(z.rzecz ? (PRZEDMIOTY[z.rzecz] || EKWIPUNEK[z.rzecz]).nazwa : 'Mikstura', z.rzecz ? 0xe8d8b0 : 0xf0b0b0); }   // v666: mowi: bohater sam wypowiada nazwę, więc bez drugiego napisu
      else if (z.typ === 'parzy') { for (let i = 0; i < 7; i++) obloczek(z.x + losuj(-12, 12), z.y - losuj(20, 50), losuj(-30, 30), losuj(-80, -40), 2, losuj(6, 11), losuj(0.35, 0.6), 0.7, 0xff8a40, false); for (let i = 0; i < 3; i++) obloczek(z.x + losuj(-10, 10), z.y - 30, losuj(-15, 15), losuj(-50, -25), 4, losuj(12, 18), losuj(0.6, 1), 0.4, 0x4a4440, false); }   // v221: sparzony: żar i dym
      else if (z.typ === 'ogienDusi') { for (let i = 0; i < 6; i++) obloczek(z.x + losuj(-14, 14), z.y - 24, losuj(-25, 25), losuj(-70, -30), 3, losuj(9, 15), losuj(0.5, 0.9), 0.55, 0x3a3430, false); }   // v219: żar przydeptany walką
      else if (z.typ === 'napar') { vfx('vfx-mikstura-anim', b.x, b.y, { szer: 130, czas: 0.8, za: b, dy: -50, alfa: 0.7 }); for (let i = 0; i < 10; i++) obloczek(b.x + losuj(-14, 14), b.y - losuj(30, 60), losuj(-25, 25), losuj(-70, -30), 3, losuj(8, 14), losuj(0.6, 1), 0.55, 0x9a5ae0, false); }   // v311: gorzki napar: fiolet ulatuje
      else if (z.typ === 'wypal') { pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: 90, t: 0, czas: 0.6, kolor: 0xb070ff, ziemia: true }); }   // v311: piołun w żarze
      else if (z.typ === 'trucizna_ostrze') { for (let i = 0; i < 12; i++) obloczek(b.x + losuj(-16, 16), b.y - losuj(30, 60), losuj(-30, 30), losuj(-60, -20), 3, losuj(8, 14), losuj(0.5, 0.9), 0.6, 0x6fd04a, false); pierscienie.push({ x: b.x, y: b.y, r0: 10, r1: 60, t: 0, czas: 0.4, kolor: 0x7adf5a, ziemia: true }); }   // v267: miecz zatruty
      else if (z.typ === 'trucizna_tik') { vfx('status-trucizna', z.x, z.y - 50, { szer: 80, czas: 0.7, alfa: 0.85 }); /* v306 */ for (let i = 0; i < 5; i++) obloczek(z.x + losuj(-12, 12), z.y + losuj(-8, 8), losuj(-15, 15), losuj(-45, -15), 2, losuj(6, 11), losuj(0.4, 0.7), 0.6, 0x5ac040, false); }   // v267: trucizna gryzie
      else if (z.typ === 'zmierzchZycie') {   // v324: zmierzch: nietoperze, kruk i niska mgła z brzegów kadru
        const a0 = ekranNaSwiat(0, 0), a1 = ekranNaSwiat(vw, vh), H = a1.y - a0.y, W = a1.x - a0.x;
        for (let i = 0; i < 3; i++) vfx('nietoperz-lot', (i % 2 ? a1.x + 60 : a0.x - 60), a0.y + H * (0.12 + 0.1 * i), { szer: 64, czas: (W + 120) / 210, fps: 14, add: false, flip: !(i % 2), vx: (i % 2 ? -1 : 1) * 210, vy: losuj(-20, 10), alfa: 1, wej: 0.01 });
        vfx('kruk-leci-anim', a1.x + 70, a0.y + H * 0.3, { szer: 90, czas: (W + 140) / 260, fps: 12, add: false, flip: true, vx: -260, vy: -40, alfa: 1, wej: 0.01 });
        for (let i = 0; i < 2; i++) vfx('mgla-pelzajaca', i ? a1.x - W * 0.05 : a0.x + W * 0.05, a1.y - H * 0.15, { szer: 520, czas: 9, fps: 5, add: false, alfa: 0.35, gdzie: 'ziemia', vx: i ? -22 : 22, wej: 1.5 });
      }
      else if (z.typ === 'krukDzwon') {   // v327 (Ati): dzwon w katedrze: kruk zrywa się nad kadrem
        const a0 = ekranNaSwiat(0, 0), a1 = ekranNaSwiat(vw, vh), H = a1.y - a0.y, W = a1.x - a0.x;
        for (let i = 0; i < 2; i++) vfx('kruk-leci-anim', b.x + losuj(-80, 80), b.y - H * 0.35, { szer: 90, czas: (W * 0.6) / 240, fps: 12, add: false, flip: !!i, vx: (i ? -1 : 1) * 240, vy: -70, alfa: 1, wej: 0.01 });
      }
      else if (z.typ === 'zmierzchOgien') {   // v324: ognisko bucha snopem iskier
        iskryOgnia.sypnij(OGNISKO.x, OGNISKO.y - 25, OGNISKO.y + 3, 46, { moc: 2, strzal: 0.3, wiel: 1.25 });
        stanRys.buchOgnia = 1.6;
      }
      else if (z.typ === 'dorzucone') { iskryOgnia.sypnij(OGNISKO.x, OGNISKO.y - 30, OGNISKO.y + 3, 30, { moc: 1.9, strzal: 0.35, wiel: 1.15 }); for (let i = 0; i < 8; i++) obloczek(z.x + losuj(-10, 10), z.y - 20, losuj(-30, 30), losuj(-90, -40), 3, losuj(8, 14), losuj(0.4, 0.8), 0.3, 0x7a6650, false); }
      else if (z.typ === 'iskry_w' && z.noz) { iskryStali(z.x, z.y, 7, z.kat + Math.PI, 0.9, 90, 260, z.y + 48); vfx('parowanie-iskra', z.x, z.y, { szer: 46, czas: 0.16, alfa: 0.7 }); }   // v681: nóż o przeszkodę tylko iskrzy (dotąd wielki wybuch światła jak przy parowaniu)
      else if (z.typ === 'iskry_w') { vfx('parowanie-iskra', z.x, z.y, { szer: 140, czas: 0.34, alfa: 0.8 }); /* v306; v681: mniejszy */   // v240: wędrowiec paruje cios; v251 (Ati): wyraźniej, metaliczny błysk, potwór ogłuszony do dobicia
        blysk('iskry_wybuch', z.x, z.y, null, 100, 0.3, true); blysk(['iskry_a', 'iskry_b'][(Math.random() * 2) | 0], z.x, z.y, Math.random() * TAU, 100, 0.32, true);
        pierscienie.push({ x: z.x, y: z.y, r0: 6, r1: 60, t: 0, czas: 0.3, kolor: 0xfff2c0, gr: 3, alfa: 0.9 });
      }
      else if (z.typ === 'nic_pekla') {   // v674: nić pęka na całej długości
        for (let i = 0; i <= 14; i++) { const u = i / 14, m = nici ? 0.4 : 1; obloczek(z.x + (z.x2 - z.x) * u + losuj(-6, 6), z.y - 44 + (z.y2 - z.y) * u, losuj(-60, 60), losuj(-70, 30), 2, losuj(3, 8) * m, losuj(0.3, 0.6), 0.75, nici && i % 3 ? 0x5a4630 : 0x7cf060, false); }   // v735: drzazgi z korzeni i tylko trochę zieleni
        pierscienie.push({ x: z.x2, y: z.y2, r0: 10, r1: 70, t: 0, czas: 0.35, kolor: 0x9cf078, gr: 3, alfa: 0.7 });
      }
      else if (z.typ === 'utkwila') { const px = z.x + Math.cos(z.kat) * 26; for (let i = 0; i < 14; i++) obloczek(px + losuj(-22, 22), z.y + losuj(-4, 6), losuj(-90, 90), losuj(-120, -40), 2, losuj(5, 12), losuj(0.35, 0.7), 0.55, 0x4a3a2a, false); }   // v673: ziemia spod pazurów
      else if (z.typ === 'szal') { for (let i = 0; i < 6; i++) obloczek(z.x + losuj(-14, 14), z.y - losuj(15, 50), losuj(-35, 35), losuj(-55, -20), 2, losuj(7, 13), losuj(0.4, 0.75), 0.5, 0xb02418, false); }   // v671
      else if (z.typ === 'szal_koniec') pierscienie.push({ x: z.x, y: z.y, r0: 20, r1: 190, t: 0, czas: 0.5, kolor: 0xd86a50, gr: 3, alfa: 0.55 });
      else if (z.typ === 'garda_blysk') {   // v478 (Pomysły pkt 7): telegraf gardy Rycerza — ostry biało-stalowy błysk na ostrzu
        blysk('iskry_gwiazda', z.x, z.y, null, 90, 0.35, true); blysk('iskry_gwiazda', z.x, z.y, null, 50, 0.22, true);
        pierscienie.push({ x: z.x, y: z.y, r0: 4, r1: 46, t: 0, czas: 0.3, kolor: 0xe8f0ff, gr: 2, alfa: 0.9 });
      }
      else if (z.typ === 'garda_klang' && z.n) {   // v594: w pojedynku tylko stal o stal, bez wybuchu; iskry lecą na bohatera
        const kg = Math.atan2(b.y - 40 - z.y, b.x - z.x); blyskiStali.push({ x: z.x, y: z.y, kat: kg + Math.PI / 2 + losuj(-0.3, 0.3), t: 0, czas: 0.2 });
        iskryStali(z.x, z.y, 12, kg, 0.8, 150, 380, b.y); iskryStali(z.x, z.y, 6, Math.PI / 2, 1.2, 40, 150, b.y);
      }
      else if (z.typ === 'postawa') {   // v594: miecz wysoko łapie zimne światło, miecz przy biodrze ciemną czerwień
        const kx = Math.cos(z.kat) >= 0 ? 1 : -1, m = z.maly ? 1 : 0, px = z.x - kx * (z.niska ? (m ? 30 : 40) : m ? 22 : 34), py = z.y - (z.niska ? (m ? 26 : 20) : m ? 92 : 97);   // koniec klingi: przy biodrze za plecami albo nad głową
        blyskiStali.push(z.niska ? { x: px, y: py, kat: kx > 0 ? Math.PI - 0.35 : 0.35, t: 0, czas: 0.6, sk: 0.42, kol: 0xa8200e } : { x: px, y: py, kat: -Math.PI / 2 + kx * 0.3, t: -0.18, czas: 0.36, sk: 0.42, kol: 0xcfe2ff, jasny: true });
      }
      else if (z.typ === 'zwarcie') {
        blyskiStali.push({ x: z.x, y: z.y, kat: z.kat + Math.PI / 2, t: 0, czas: 0.3 });
        iskryStali(z.x, z.y, 14, z.kat, 1.1, 120, 360, b.y); iskryStali(z.x, z.y, 14, z.kat + Math.PI, 1.1, 120, 360, b.y); kurz(b.x, b.y, z.kat + Math.PI, 5, 1.1);
      }
      else if (z.typ === 'zwarcie_blysk') {   // to jest ta chwila
        blyskiStali.push({ x: z.x, y: z.y, kat: 0, t: 0, czas: 0.36 }, { x: z.x, y: z.y, kat: Math.PI / 2, t: 0, czas: 0.36 });
        pierscienie.push({ x: z.x, y: z.y, r0: 46, r1: 8, t: 0, czas: POJEDYNEK.zwOkno, kolor: 0xffffff, gr: 3, alfa: 0.9 }); napis('Teraz!', z.x, z.y - 74, 0xffffff);
      }
      else if (z.typ === 'zwarcie_koniec') { if (!z.wygral) stanRys.oberwalOd = czas; const kz = z.wygral ? z.kat : z.kat + Math.PI;
        blyskiStali.push({ x: z.x, y: z.y, kat: kz, t: 0, czas: 0.26 }); iskryStali(z.x, z.y, 22, kz, 0.7, 180, 480, b.y);
        if (z.wygral) { stanRys.pchniecie = 1; stanRys.parowanieOd = czas; stanRys.noweParowanie = true; } stanRys.kop.x += Math.cos(kz) * 8; stanRys.kop.y += Math.sin(kz) * 8 * PERSP;
      }
      else if (z.typ === 'garda_klang') {   // v478: sparowany cios — iskry Berserk, cząsteczki stali, mikro-hitstop (walka.js)
        if (!vfx('vfx-parowanie-berserk', z.x, z.y, { szer: 210, czas: 0.32, kat: losuj(-0.3, 0.3), alfa: 0.95 })) vfx('parowanie-iskra', z.x, z.y, { szer: 200, czas: 0.4 });
        for (let k = 0; k < 14 && iskryMiecza.length < 70; k++) { const a = losuj(0, TAU), spd = losuj(150, 330); iskryMiecza.push({ x: z.x, y: z.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd * PERSP - 60, t: 0, czas: losuj(0.18, 0.36), kol: k % 3 ? 0xffd890 : 0xfff6e0 }); }
        pierscienie.push({ x: z.x, y: z.y, r0: 6, r1: 70, t: 0, czas: 0.28, kolor: 0xfff2c0, gr: 3, alfa: 0.9 });
      }
      else if (z.typ === 'nastawienie') napis(`${z.nazwa} do świtu`, z.x, z.y - 124, 0xe8c890);   // v721
      else if (z.typ === 'bestia_poznana') { if (!wiesc(`Poznany zwyczaj: ${z.nazwa}`, 0xe8c890)) napis(`Poznany zwyczaj: ${z.nazwa}`, z.x, z.y - 124, 0xe8c890); }   // v719
      else if (z.typ === 'przewaga') napis(`Wiesz, skąd przyjdzie fala ${z.nr}`, z.x, z.y - 96, 0xe8b27a);   // v716
      else if (z.typ === 'laczenie') { const L = { sidla: ['Głęboka rana!', 0xe08a6a], woda: ['Po wodzie!', 0xc79aff], rece: ['Trzymany!', 0xffb070], trucizna: ['Zatruty!', 0x9ccf7a] }[z.co]; if (L) napis(L[0], z.x - 42, z.y - 92, L[1]); }   // v715
      else if (z.typ === 'riposta') { blyskiStali.push({ x: z.x, y: z.y, kat: z.kat, t: 0, czas: 0.2 }); iskryStali(z.x, z.y, 12, z.kat, 0.4, 220, 480, z.y + 34); napis('Riposta!', z.x - 34, z.y - 58, 0xffe2a0); }   // v714
      else if (z.typ === 'dobicie') { for (const k of [0.8, -0.8]) blyskiStali.push({ x: z.x, y: z.y, kat: z.kat + k, t: 0, czas: 0.3 }); iskryStali(z.x, z.y, 18, z.kat, 0.9, 160, 420, z.y + 34); fala({ x: z.x, y: z.y + 26, czas: 0.3, r0: 8, r1: 120, szer0: 12, szer1: 30, sila: 7, blask: 0.12, kolor: KOLOR_FALI.parowanie }); napis('Dobicie!', z.x - 34, z.y - 62, 0xffb070); gra.wstrzas = Math.max(gra.wstrzas, 9); }
      else if (z.typ === 'pancerz_pek') { odpryski(z.x, z.y, 26, [0x5c6646, 0x3d4630, 0x7e8460, 0x2b2f22], 14, z.kat); napis('Pancerz pęka!', z.x - 48, z.y - 84, 0xffc27a); { const n = aktywneNapisy[aktywneNapisy.length - 1]; n.skala = 0.8; n.trwa = 0.7; } gra.wstrzas = Math.max(gra.wstrzas || 0, 6);   // v713 (pomysł 3)
        blysk('iskry_wybuch', z.x, z.y - 22, null, 120, 0.22, true); pierscienie.push({ x: z.x, y: z.y, r0: 14, r1: 92, t: 0, czas: 0.36, kolor: 0xffc890, ziemia: true, gr: 3, alfa: 0.6 }); }
      else if (z.typ === 'garda_pek') { odpryski(z.x, z.y, 58, [0x6d747a, 0x4a4f55, 0x868d93, 0x3a3230], 11, Math.atan2(z.y - b.y, z.x - b.x));   // v478: ciężki cios rozbija gardę — rozprysk i chwiejąca się sylwetka
        blysk('iskry_wybuch', z.x, z.y - 60, null, 210, 0.45, true); blysk(['iskry_a', 'iskry_b'][(Math.random() * 2) | 0], z.x, z.y - 60, Math.random() * TAU, 160, 0.4, true);
        pierscienie.push({ x: z.x, y: z.y, r0: 16, r1: 130, t: 0, czas: 0.4, kolor: 0xffe0a0, ziemia: true, gr: 4, alfa: 0.85 });
        napis('Garda pęka!', z.x - 40, z.y - 130, 0xffd27a);
      }
      else if (z.typ === 'zastaw' && (z.co === 'przepadl' || z.co === 'ocalal')) napis(z.co === 'ocalal' ? 'Zastaw ocalał' : 'Zastaw przepadł', z.x - 50, z.y - 124, z.co === 'ocalal' ? 0xffd27a : 0xd89080);   // v609
      else if (z.typ === 'talizman_pek') {   // v608: zimny trzask na piersi, okruchy lecą na boki, a drobny proch długo opada
        const px = z.x, py = z.y - 56;
        for (const [k, c, sk] of [[Math.PI / 4, 0.42, 0.7], [-Math.PI / 4, 0.42, 0.7], [Math.PI / 2, 0.55, 1]]) blyskiStali.push({ x: px, y: py, kat: k, t: 0, czas: c, sk, kol: 0xd8c8ff, jasny: true });
        pierscienie.push({ x: z.x, y: z.y, r0: 14, r1: 170, t: 0, czas: 0.7, kolor: 0xcdb8ff, ziemia: true, gr: 3, alfa: 0.7 });
        for (let k = 0; k < 26; k++) { const a = losuj(0, TAU), v = losuj(120, 380); iskryMiecza.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 40, t: 0, czas: losuj(0.3, 0.7), kol: k % 3 ? 0xc8b0ff : 0xffffff, g: 420 }); }
        for (let k = 0; k < 9; k++) { const a = losuj(0, TAU), v = losuj(50, 150); strzepy.push({ x: z.x, y: z.y, z: losuj(48, 62), vx: Math.cos(a) * v, vy: Math.sin(a) * v * PERSP, vz: losuj(90, 210), r: losuj(0, TAU), vr: losuj(-14, 14), w: losuj(4, 7.5), h: losuj(3, 5), kol: [0xb9aed0, 0x8d7440, 0x6e6484][k % 3], t: 0, czas: losuj(1.6, 2.4) }); }
        for (let k = 0; k < 46; k++) { const a = losuj(0, TAU), v = losuj(6, 70); strzepy.push({ x: z.x + losuj(-9, 9), y: z.y + losuj(-4, 4), z: losuj(40, 74), vx: Math.cos(a) * v, vy: Math.sin(a) * v * PERSP, vz: losuj(-10, 130), r: 0, vr: 0, w: losuj(1.2, 2.4), h: losuj(1.2, 2.2), kol: k % 4 ? 0xcfc6de : 0xf4eeff, t: 0, czas: losuj(1.1, 2.2) }); }
        napis('Talizman pęka!', z.x - 52, z.y - 130, 0xd8c8ff);
      }
      else if (z.typ === 'cien') for (let k = 0; k < 9; k++) obloczek(z.x + losuj(-26, 26), z.y - losuj(0, 70), losuj(-30, 30), losuj(-30, -6), 6, losuj(22, 34), losuj(0.7, 1.2), 0.7, 0x050306, false);   // v251: szermierz z ciemności
      else if (z.typ === 'posag_budzi') pierscienie.push({ x: z.x, y: z.y, r0: 10, r1: 110, t: 0, czas: 0.8, kolor: 0x9a40ff, ziemia: true, gr: 3, alfa: 0.8 });
      else if (z.typ === 'parowanie') { stanRys.pchniecie = 1; stanRys.parowanieOd = czas; stanRys.noweParowanie = true; if (z.x != null) {   // v593: jasny krzyż światła na styku ostrzy, wachlarz iskier w stronę wroga, wróg się zatacza (cialo.js)
        const kp = z.kat ?? b.kat;
        if (!vfx('vfx-parowanie-berserk', z.x, z.y, { szer: 125, czas: 0.24, kat: losuj(-0.3, 0.3), alfa: 0.3 })) vfx('vfx-parowanie', z.x, z.y, { szer: 195, czas: 0.28, add: false });
        blyskiStali.push({ x: z.x, y: z.y, kat: kp + Math.PI / 2 + losuj(-0.25, 0.25), t: 0, czas: 0.24 });
        iskryStali(z.x, z.y, 16, kp, 0.75, 170, 430, b.y); iskryStali(z.x, z.y, 8, Math.PI / 2, 1.2, 40, 160, b.y); zapora(b, kp + Math.PI, 0.7);
        stanRys.kop.x += Math.cos(kp) * 6; stanRys.kop.y += Math.sin(kp) * 6 * PERSP; stanRys.ucisk = Math.max(stanRys.ucisk, 0.8);
      } }
      else if (z.typ === 'szarza') { stanRys.szarza = { od: czas, kat: z.kat }; szarzaObraz.start(b, z.kat);   // v472 (#18): smuga szarży z arkusza (tusz, bez ADD)
        efUm.smuga(z.x, z.y, z.kat, 150); vfx('vfx-kurz-uniku-anim', z.x, z.y - 4, { szer: 170, czas: 0.45, add: false, alfa: 0.7, ziemia: true }); }   // v681: smugi pędu i kurz zamiast czarnych kresek tuszu
      else if (z.typ === 'kurzUniku') {                                   // v198 (Antigravity): kontakt z ziemią przy przewrocie
        if (z.woda) { for (let i = 0; i < (z.ladowanie ? 7 : 5); i++) { const a = z.kat + losuj(-1, 1), v = losuj(40, 110); obloczek(z.x + losuj(-8, 8), z.y - losuj(0, 6), Math.cos(a) * v, Math.sin(a) * v * PERSP - losuj(30, 70), 2, losuj(6, 11), losuj(0.3, 0.5), 0.5, 0x6a7a6c, false); }
          pierscienie.push({ x: z.x, y: z.y, r0: 8, r1: 46, t: 0, czas: 0.45, kolor: 0x9ab0a0, ziemia: true, gr: 2, alfa: 0.5 }); }
        // audyt_v348 (01_Polana Paczka 2.5 #1): wyraźny, krótki tuman kurzu/błota przy starcie i wyjściu z przewrotu
        else { kurz(z.x, z.y, z.kat, z.ladowanie ? 7 : 6, z.ladowanie ? 1.35 : 1.15); vfx('vfx-kurz-uniku-anim', z.x, z.y - 4, { szer: z.ladowanie ? 145 : 118, czas: z.ladowanie ? 0.46 : 0.36, add: false, alfa: z.ladowanie ? 0.72 : 0.58, ziemia: true }); }   // v306
      }
      else if (z.typ === 'snop' && czas - (stanRys.rozplOd ?? -9) < 0.4) stanRys.ucisk = 1;   // v729: przy Rozpłataniu światło daje łuk i rysa, snop iskier zasłaniał miecz
      else if (z.typ === 'snop' && stanRys.smugaC === b.cios && b.cios) stanRys.ucisk = 1;   // v742: finisz ma własne uderzenie w ziemię z tuszem i żarem
      else if (z.typ === 'snop') {                                        // v198 (Antigravity: hit-stop): snop iskier i krwi w linii ostrza
        blysk(['iskry_a', 'iskry_b', 'iskry_c'][(Math.random() * 3) | 0], z.x, z.y, z.kat, z.boss ? 150 : 120, 0.34, true);
        blysk('iskry_gwiazda', z.x, z.y, null, z.boss ? 90 : 70, 0.26, true);
        for (let k = 0; k < 10 && iskryMiecza.length < 70; k++) { const a = z.kat + losuj(-0.45, 0.45), sp = losuj(160, 380); iskryMiecza.push({ x: z.x, y: z.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * PERSP - 40, t: 0, czas: losuj(0.2, 0.4), kol: k % 3 ? 0xffd8a0 : 0xffffff }); }
        stanRys.ucisk = 1;
      }
      else if (z.typ === 'zamach' && z.finisz && !smugiC.gotowe) pierscienie.push({ x: b.x, y: b.y, r0: 24, r1: gra.bron.zasieg * 0.9, t: 0, czas: 0.26, kolor: 0xd8e4f0, ziemia: true });   // v198: finisz serii
      else if (z.typ === 'skaza_prog') skazaObraz.wybuch(b, z.prog, z.wczesniej);   // v617
      else if (z.typ === 'bicie_serca') skazaObraz.serce();   // v621
      else if (z.typ === 'klatwa_laduje') skazaObraz.koszt(b);   // v618: Klątwa podbija Skazę, więc tusz podnosi się spod stóp
      else if (z.typ === 'klatwa') uderzenieKlatwy(z);
      else if (z.typ === 'wir_laduje') { stanRys.wirOd = czas; }
      else if (z.typ === 'boss') { const w = gra.wrogowie.find(e => e.typ.nazwa === 'wedrowiec'); if (w) { vfx('vfx-wir-wedrowca-anim', w.x, w.y - 60, { szer: 260, czas: 1.4, fps: 10, add: false, alfa: 0.9 }); gra.zdarzenia.push({ typ: 'probka', n: 'wir-wedrowca', glos: 0.85, odstep: 3 }); } }   // v306: wędrowiec wchodzi w wirze
      else if (z.typ === 'wir_wciaga') { stanRys.wir = { x: z.x, y: z.y, od: czas, R: z.zasieg, czas: z.czas || WIR.trwa || 4.2, kat1: 0, kat2: 0 }; efUm.wir(z.x, z.y, z.zasieg, z.czas || WIR.trwa || 4.2, WIR.wciaga); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kurz(z.x + Math.cos(a) * 10, z.y + Math.sin(a) * 5, a, 1, 1.2); } }
      else if (z.typ === 'wir_wybuch') { if (z.bomba) wybuchBomby(z); else wybuchWiru(z); }
    }
    if (b.trucizna > 0 && Math.random() < dt * 9) obloczek(b.x + losuj(-22, 22), b.y - losuj(20, 55), losuj(-6, 6), losuj(10, 30), 1.5, losuj(3, 5), losuj(0.35, 0.6), 0.7, 0x7adf5a, false);   // v267: zielone krople z ostrza
    stanRys.zadyszka = ogr(stanRys.zadyszka - dt * 0.05, 0, 1);
    stanRys.oddech += dt * (2 + 2.8 * stanRys.zadyszka);
    stanRys.odepchniecie = Math.max(0, stanRys.odepchniecie - dt * 5); stanRys.pchniecie = Math.max(0, stanRys.pchniecie - dt * 5);
    // v198: kurz albo bryzg przy uniku idzie ze zdarzenia kurzUniku (odbicie i lądowanie)
    // „Krew za krew”: życie wróciło po ciosie
    if (b.stan !== 'upadl' && !b.pije && !stanRys.pil && b.zycie > stanRys.poprzZycie + 0.5 && gra.faza !== 'przerwa') napis(`+${Math.round(b.zycie - stanRys.poprzZycie)}`, b.x + 18, b.y - 84, 0x9fdc7a);
    stanRys.poprzZycie = b.zycie; stanRys.pil = !!b.pije;
    // kałuża pod bohaterem, gdy upada
    if (b.stan === 'upadl' && stanRys.poprzStan !== 'upadl') { stanRys.upadlOd = czas; stanRys.kaluzaPo = BOH_FLOW.maUpadek() ? 1.1 : 0; }
    if (b.stan === 'upadl' && stanRys.kaluzaPo != null && czas - stanRys.upadlOd >= stanRys.kaluzaPo) { stanRys.kaluzaPo = null; gra.slady.push({ typ: 'kaluza', x: b.x, y: b.y, duza: true }); }   // v767: krew dopiero, gdy pada, a nie gdy jeszcze stoi
    stanRys.poprzStan = b.stan;
    // tryb walki: wróg w promieniu 700 (albo cios w toku) trzyma miecz w gardzie, 2 s po ostatnim opuszcza go
    if (b.stan === 'cios' || gra.wrogowie.some(e => e.stan !== 'wynurza' && Math.abs(e.x - b.x) < 700 && Math.abs(e.y - b.y) < 700)) stanRys.walka = 2; else stanRys.walka = Math.max(0, stanRys.walka - dt);
    A = gra.bronKlucz === 'wielki' ? ABW : AB;
    if (AB.wyciaga) {                                                     // miecz: schowany, wyciaga, w dłoni, chowa
      // walka: cały etap nocy (od chwili, gdy wychodzą potwory) albo wróg blisko; chowa po chwili spokoju
      const walczy = (gra.faza === 'walka' || stanRys.walka > 0) && !b.wChacie && b.stan !== 'upadl';
      stanRys.spokoj = walczy ? 0 : stanRys.spokoj + dt;
      const m = stanRys.miecz;
      // v755: klawisz „miecz” (domyślnie X). Wola gracza trwa do następnej walki, ciosu, bloku albo siadania; w marszu czeka, aż bohater stanie
      if (walczy && !stanRys.walczyl) stanRys.wolaM = null; stanRys.walczyl = walczy;
      if (gra.klawiszMiecz) { gra.klawiszMiecz = false; if (b.stan !== 'upadl' && !b.siedzi && !b.spi) stanRys.wolaM = m === 'w_dloni' || m === 'wyciaga' ? 'schowaj' : 'wyciagnij'; }
      // v753 (Sal: „musimy zrobić chowanie broni i wyciąganie”): ruch gra na stojąco; w marszu miecz zostaje tam, gdzie jest. Cios i blok wyjmują go od razu, żeby walka nie czekała na rysunek
      stanRys.stoiT = b.idzie ? 0 : (stanRys.stoiT || 0) + dt;
      if (b.stan === 'cios' || b.stan === 'doskok' || b.blok) { if (b.stan === 'cios' && stanRys.mieczP < 0.5) stanRys.zPlecow = b.cios; stanRys.miecz = 'w_dloni'; stanRys.mieczP = 1; stanRys.spokoj = 0; if (stanRys.wolaM === 'schowaj') stanRys.wolaM = null; }
      else if (b.siedzi || b.spi || b.lawka) { stanRys.wolaM = null; stanRys.miecz = 'schowany'; stanRys.mieczP = 0; }
      else if (b.stan === 'wolny' && !b.idzie) {
        if (stanRys.wolaM === 'schowaj') { if (m === 'w_dloni' || m === 'wyciaga') stanRys.miecz = 'chowa'; }
        else if (stanRys.wolaM === 'wyciagnij') { if (m === 'schowany' || m === 'chowa') stanRys.miecz = 'wyciaga'; }
        else if (walczy && (m === 'chowa' || m === 'schowany' && stanRys.stoiT > 0.1)) stanRys.miecz = 'wyciaga';
        else if (stanRys.spokoj > MIECZ.spokojPrzed && stanRys.stoiT > 0.35 && (m === 'w_dloni' || m === 'wyciaga')) stanRys.miecz = 'chowa';
      } else if (m === 'wyciaga' || m === 'chowa') { const wReku = stanRys.mieczP > 0.4; stanRys.miecz = wReku ? 'w_dloni' : 'schowany'; stanRys.mieczP = wReku ? 1 : 0; }   // ruszył w połowie: kończy w bliższą stronę
      if (stanRys.miecz === 'wyciaga') { stanRys.mieczP = Math.min(1, stanRys.mieczP + dt * (stanRys.dobadz || 1) / MIECZ.wyciaga); if (stanRys.mieczP >= 1) stanRys.miecz = 'w_dloni'; } else stanRys.dobadz = 1;
      if (stanRys.miecz === 'chowa') { stanRys.mieczP = Math.max(0, stanRys.mieczP - dt / MIECZ.chowa); if (stanRys.mieczP <= 0) stanRys.miecz = 'schowany'; }
    }
    dorysujSlady(gra.slady); krewWsiaka(); if (dzwiekiRys.length) gra.zdarzenia.push(...dzwiekiRys.splice(0));

    for (const S of saleWn) if (S.a > 0) { const za = S.w.odProgu(b.x, b.y).s > -22; if (S.za !== za) { S.za = za; for (const s of S.lista) if (s.przed) s.zIndex = za ? S.w.tyl - 1 : s.przed; } }   // v843 (Sal: zrzut spod karczmy): kto stoi w drzwiach albo na zewnątrz, ten jest przed ścianą
    for (const S of saleWn) if (S.lista.length && (S.a > 0) !== !!S.tyly) {   // v844 (Sal: „kościół z środka kiepsko wygląda”): mur miasta, gruz i krzaki zza budynku nie wchodzą na tylną ścianę wnętrza
      if (S.tyly) { for (const [s, z] of S.tyly) if (s.zIndex < S.w.tyl - 2) s.zIndex = z; S.tyly = null; continue; }
      const bd = BUDOWLE.find(q => q.rys === S.w.dom), W = swiatPodstawy(bd)[0], linia = (x) => { let y = -1e9; for (let i = 0, j = W.length - 1; i < W.length; j = i++) { const p = W[i], q = W[j]; if ((p.x <= x) !== (q.x <= x)) y = Math.max(y, p.y + (q.y - p.y) * (x - p.x) / (q.x - p.x)); } return y; }, swoje = new Set(S.lista), x0 = Math.min(...W.map(q => q.x)), x1 = Math.max(...W.map(q => q.x)); S.tyly = [];
      for (const s of aktorzy.children) { if (swoje.has(s) || s.oswietl || s.zIndex <= S.w.tyl - 2 || s.zIndex > S.w.y + S.w.wys) continue; const q = s.getBounds(), xa = (q.x - swiat.x) / swiat.scale.x, xb = xa + q.width / swiat.scale.x, ya = (q.y - swiat.y) / swiat.scale.y; if (xb < x0 || xa > x1 || ya > S.w.y + S.w.wys) continue;
        const x = Math.max(x0 + 1, Math.min(x1 - 1, (xa + xb) / 2)); if (s.zIndex < linia(x) - 3) { S.tyly.push([s, s.zIndex]); s.zIndex = S.w.tyl - 3 - (S.w.y + S.w.wys - s.zIndex) * 1e-3; } }
    }
    for (const S of saleWn) { const cel = S.w.id === gra.wnetrze ? 1 : 0; if (S.a === cel && !cel) continue; S.a = cel ? Math.min(1, S.a + dt / 0.4) : Math.max(0, S.a - dt / 0.4); const wa = Math.min(1, S.a * 4); for (const s of S.lista) { s.visible = S.a > 0; s.alpha = s.blendMode === P.BLEND_MODES.ADD ? s.a0 * S.a * (1 - 0.7 * DZIEN.ile) : s.a0 * wa; } }   // v898 (film 51:50, 52:40): wnętrze jest całe, zanim dach zacznie gasnąć, więc nie prześwituje przez nie mur miasta; w dzień świece nie palą podłogi na pomarańczowo   // v842: dach gaśnie w drzwiach, jak w chacie
    { const z = gra.wnPrz ? Math.min(1, 1.15 * (1 - Math.abs(gra.wnPrz.t - 1))) : 0; wnMrok.visible = z > 0; if (z > 0) { wnMrok.alpha = z; wnMrok.width = vw; wnMrok.height = vh; } }
    // kamera — audyt_v348 (Paczka 1B): wyzerowany lookahead od kursora myszy (kamera stabilnie wyśrodkowana na bohaterze)
    const edK = typeof window !== 'undefined' && window.__edytorKam;   // v529: wolna kamera edytora F8 (bohater stoi, widok jedzie)
    const film = gra.kamien ? gra.kamien.film || 0 : 0, fq = film * film * (3 - 2 * film);   // v631: kamera na kamień i dwie postacie
    // v826: Rycerz staje na wejściu i mówi: widok zjeżdża na niego (przychodzi od południa, więc stałby pod napisem i paskiem życia), potem wraca do bohatera
    const mowca = gra.wrogowie.find(e => (e.staje && (gra.scenaBossa || e.stanal)) || (gra.scenaBossa && e.stan === 'przemiana')) || (gra.kleczy && gra.kleczy.scena > 0 ? gra.kleczy : null); if (mowca) stanRys.mowca = mowca;
    const przem = !!mowca && (mowca.stan === 'przemiana' || mowca === gra.kleczy); stanRys.blisko = Math.max(0, Math.min(1, (stanRys.blisko || 0) + (przem ? dt / 1.6 : -dt / 0.7))); const bq = stanRys.blisko ** 2 * (3 - 2 * stanRys.blisko);   // v831: przy przemianie widok jeszcze się przybliża
    stanRys.naMowce = Math.max(0, Math.min(1, (stanRys.naMowce || 0) + (mowca ? dt / 0.9 : -dt / 0.45))); const mq = 1.05 * stanRys.naMowce ** 2 * (3 - 2 * stanRys.naMowce), mX = mq && stanRys.mowca ? (stanRys.mowca.x - b.x) * mq : 0, mY = mq && stanRys.mowca ? (stanRys.mowca.y - b.y) * mq + bq * (40 - 0.05 * (stanRys.mowca.y - b.y) - 0.055 * vh / (zoom * kolko * 2.1)) : 0;   // v831: stopy tuż nad napisem
    const celX = edK ? edK.x : b.x + mX + (KAMIEN_RYT ? (KAMIEN_RYT.x - 40 - b.x) * fq : 0), celY = edK ? edK.y : b.y - 40 + mY + (KAMIEN_RYT ? (KAMIEN_RYT.y - 46 - b.y + 40) * fq : 0);
    if (!kam.gotowa || edK) { kam.x = celX; kam.y = celY; kam.gotowa = true; }   // v529 (Sal): w edytorze kamera bez pływania
    const k = Math.min(1, dt * 5); kam.x += (celX - kam.x) * k; kam.y += (celY - kam.y) * k;
    const zg = Math.exp(-dt * 16); stanRys.kop.x *= zg; stanRys.kop.y *= zg; stanRys.ucisk = Math.max(0, stanRys.ucisk - dt * 5);
    kolko += (kolkoCel - kolko) * Math.min(1, dt * 8);
    const zbl = gra.zblizenie || 0, zach = gra.zachod > 0 && gra.zachod < 1 ? Math.sin(Math.PI * gra.zachod) : 0, zz = zoom * kolko * (1 + 0.045 * stanRys.ucisk * stanRys.ucisk) * (1 + 0.14 * zbl * zbl * (3 - 2 * zbl)) * (1 + 0.32 * fq) * (1 + 1.1 * bq) * (1 - 0.08 * zach);   // v324: zmierzch oddala kamerę o 8%   // v172: zwolnienie przybliża   // mocny cios: kamera na chwilę się przybliża
    const pw = vw / 2 / zz, ph = vh / 2 / zz;
    // telefon w pionie (28 XI): przy dolnym brzegu mapy (start na grobli) bohater stał pod przyciskami. Kamera schodzi wtedy niżej niż mapa.
    const zapas = vh > vw * 1.2 ? ph * 0.45 : 0;
    const kx = ogr(kam.x, pw, SZER - pw), ky = ogr(kam.y, ph, WYS - ph + zapas);
    const drz = opcje.wstrzasy ? gra.wstrzas * 0.8 : 0; if (!opcje.wstrzasy) stanRys.kop.x = stanRys.kop.y = 0;   // v640: wyłącznik w pauzie
    // v866 (Sal: „niby cały czas 60 klatek, a wrażenie dalej mam”): widok bez zaokrąglania do pół piksela. W marszu świat przesuwał się raz o 3, raz o 3,5 piksela, a bohater drgał względem ekranu
    const ox = vw / 2 - kx * zz + ((Math.random() - 0.5) * drz + stanRys.kop.x) * zz;
    const oy = vh / 2 - ky * zz + ((Math.random() - 0.5) * drz + stanRys.kop.y) * zz;
    for (const w of [swiat, nad]) { w.scale.set(zz); w.position.set(ox, oy); }
    if (paral) { const th = paral.texture.height, H = Math.min(vh * 0.14, 170) * zz / zoom, k = H / th;
      paral.width = vw; paral.height = H; paral.tileScale.set(k); paral.position.set(0, vh - H * 0.85 + Math.min(H * 0.25, Math.max(0, (ky + ph - WYS) * zz * 0.6)));
      paral.tilePosition.x = -(kx * zz * 1.16) + stanRys.kop.x * zz; }   // audyt_v348 (Paczka 2.5 #2): paralaksa pierwszego planu 1.16x
    if (przodRzeczy.length || przodIskry.length) {
      // audyt_v348 (01_Polana Paczka 2.5 #2): paralaksa pierwszego planu 1.15x (smugi mgły + unoszące się iskry/popiół nad ogniskiem i kociołkiem)
      const PZ = 1.15; przodC.scale.set(zz * PZ); przodC.position.set(vw / 2 - kx * zz * PZ, vh / 2 - ky * zz * PZ);
      const gest = (klimat ? 0.4 : 1) * RYS.przod.gestosc * (0.6 + 0.4 * Math.min(1, (gra.mroczek || 0) / 0.6)) * (1 - 0.8 * (gra.slonce || 0)) * (1 - DZIEN.ile);   // v888 (Sal: „jak przybliżam, dalej mleczny”): jasne kłęby przed kamerą tylko po zmroku, za dnia dawały mleko na zbliżeniu
      for (const sp of przodRzeczy) {                                       // płynie z wiatrem (w lewo, jak deszcz), za brzegiem mapy wraca
        sp.x -= sp.v * dt; if (sp.x < -300) sp.x += SZER + 600;
        const ex = (przodC.position.x + sp.x * zz * PZ) / vw - 0.5, ey = (przodC.position.y + sp.y * zz * PZ) / vh - 0.5;
        sp.visible = Math.abs(ex) < 1.2 && Math.abs(ey) < 1.2; sp.alpha = gest * (0.75 + 0.25 * Math.sin(czas * 0.3 + sp.faza));
      }
      const ogSil = gra.ogien == null ? 1 : gra.ogien;
      for (const sp of przodIskry) {
        sp.life += dt * 0.38;
        if (sp.life >= 1) { sp.life = 0; sp.x = sp.bx + (Math.random() - 0.5) * 90; sp.y = sp.by + (Math.random() - 0.5) * 40; }
        const vxI = sp.vx + Math.sin(czas * 2.2 + sp.faza) * 14; sp.x += vxI * dt; sp.rotation = Math.atan2(-sp.vy, vxI) + Math.PI / 2;
        sp.y -= sp.vy * dt;
        sp.alpha = Math.sin(Math.PI * sp.life) * (0.35 + 0.45 * ogSil);
      }
      if (maskaPrzodu.width !== vw || maskaPrzodu.height !== vh) { maskaPrzodu.width = vw; maskaPrzodu.height = vh; }
    }
    // audyt_v348 (01_Polana Paczka 3): wyłączenie kosztownych filtrów blur przy dużej hordzie (>= 8 wrogów)
    if (winietaGalezi) winietaGalezi.visible = !(klimat && KLIMAT.galezie) && RYS.przod.winieta && !lekko && (gra.wrogowie ? gra.wrogowie.length < 8 : true);
    window.__ekran = { ox, oy, zz };                // do testów: świat → ekran

    // widoczny kawałek świata (z zapasem na wysokie drzewa)
    const L = -ox / zz - 140, Pr = (vw - ox) / zz + 140, G = -oy / zz - 60, D = (vh - oy) / zz + 380;
    for (let i = 0; i < drzewa.length; i++) {
      const d = DRZEWA[i], sp = drzewa[i]; sp.visible = d.x > L && d.x < Pr && d.y > G && d.y < D;
      if (sp.visible) {
        // audyt_v348 (01_Polana Paczka 2.5 #4 i #5): delikatne kołysanie koron drzew na wietrze + prześwitywanie (Occlusion Fade), gdy bohater jest za drzewem
        const wiatr = Math.sin(czas * 1.45 + d.x * 0.017 + d.y * 0.011) * 0.022 + Math.sin(czas * 2.85 + d.x * 0.031) * 0.009;
        sp.skew.x = -Math.asin(Math.max(-0.4, Math.min(0.4, POCHYL * (d.x - kx)))) + wiatr;
        const hW = d.hW || d.h, zaDrz = b.y < d.y && b.y > d.y - hW * 0.92 && Math.abs(b.x - d.x) < hW * 0.34;
        sp.zaDrz = zaDrz; sp.alpha += ((zaDrz ? sp.celA || 0.42 : 1) - sp.alpha) * Math.min(1, dt * 7);   // 18 XII (Sal: „za bardzo znikają te drzewa”): 0,38 → 0,42: drzewo nie znika, a bohater dalej prześwituje
      }
    }
    for (const p of lasDod) p.visible = p.x > L - 100 && p.x < Pr + 100 && p.y > G - 100 && p.y < D;
    for (const m of lasMgla) { m.sp.visible = m.x0 > L - 200 && m.x0 < Pr + 200 && m.sp.y > G - 60 && m.sp.y < D; if (m.sp.visible) { m.sp.x = m.x0 + Math.sin(czas * 0.11 + m.faza) * 46; m.sp.alpha = (0.09 + 0.03 * Math.sin(czas * 0.4 + m.faza)) * (1 - Math.min(0.55, gra.slonce || 0)); } }
    const dtU = Math.min(dt, 0.05);
    // v865: ozdób jest na Kurhanie kilka tysięcy i wszystkie były przeglądane co klatkę (dwa razy). Teraz tylko te koło kadru; spis odnawia się, gdy kadr wyjdzie poza okolicę
    if (!ozdW || L < ozdW[0] || Pr > ozdW[1] || G < ozdW[2] || D > ozdW[3] || ozdIle !== ozdobyS.length) { ozdW = [L - 400, Pr + 400, G - 400, D + 400]; ozdIle = ozdobyS.length; ozdBlisko.length = 0;
      for (const e of ozdobyS) { const o = e[1]; if (o.x > ozdW[0] && o.x < ozdW[1] && o.y > ozdW[2] - 100 && o.y < ozdW[3]) ozdBlisko.push(e); else e[0].visible = false; } }
    for (const [sp, o] of ozdBlisko) {
      sp.visible = o.x > L && o.x < Pr && o.y > G - 100 && o.y < D;
      if (!sp.visible) continue;
      // Polana P3 (Sal 18 XII 08:36: „trawa, żeby reagowała na chodzenie”): kępa trawy ugina się od bohatera (górą na zewnątrz, do 0,24 rad; P3b, Sal 09:06: „trochę za bardzo”, było 0,45)
      // i lekko przysiada, a po przejściu wraca sprężyście (krótkie dobicie). Działa też na płaskich kępach trawy, które dotąd stały sztywno.
      // Krzaki zostają przy lekkim odchyleniu. Skos dodatni przechyla górę w lewo, więc kępa na prawo od bohatera dostaje skos ujemny.
      const trawa = o.kepa || /^trawa/.test(o.rys);
      if (!o.stoi && !trawa) continue;
      const R0 = trawa ? 46 : 44, dB = Math.hypot(b.x - o.x, (b.y - o.y) * 1.3);
      const nacisk = dB < R0 ? 1 - dB / R0 : 0;
      const celUg = nacisk ? (o.x >= b.x ? -1 : 1) * (trawa ? 0.24 : 0.14) * nacisk : 0;
      if (o.ugiecie === undefined) { o.ugiecie = 0; o.ugV = 0; o.sy0 = sp.scale.y; }
      if (celUg || o.ugiecie || o.ugV) {
        o.ugV += ((celUg - o.ugiecie) * 140 - o.ugV * 13) * dtU;   // sprężyna: szybko się ugina, wraca z małym dobiciem
        o.ugiecie += o.ugV * dtU;
        if (!celUg && Math.abs(o.ugiecie) < 0.002 && Math.abs(o.ugV) < 0.01) { o.ugiecie = 0; o.ugV = 0; }
        if (trawa) sp.scale.y = o.sy0 * (1 - 0.08 * Math.min(1, Math.abs(o.ugiecie) / 0.24));   // przysiada pod krokiem (P3b: 0,14 → 0,08)
      }
      // audyt_v348 (01_Polana Paczka 2.5 #5): mikro-wiatr i pochylenie perspektywy tylko dla stojących; płaskie kępy tylko się uginają
      sp.skew.x = o.stoi ? -Math.asin(Math.max(-0.4, Math.min(0.4, POCHYL * (o.x - kx)))) + Math.sin(czas * 2.1 + o.x * 0.04 + o.y * 0.02) * 0.024 + o.ugiecie : o.ugiecie;
    }


    // bohater: poza, potem ciało (pochylenie, przysiad, oddech, odrzut po ranie i bloku)
    if (b.blok && !stanRys.blokowal) stanRys.blokOd = czas; stanRys.blokowal = b.blok;
    const pz = poza(b, gra), zad = stanRys.zadyszka;
    if (b.stan === 'unik' && trybBohatera === 'gemini' && maObraz) pz.sx = Math.cos(b.unikKat) >= 0 ? 1 : -1;   // przewrót w stronę uniku
    let lx = pz.sx * pz.pochyl, sy = pz.przysiad;
    if (b.flash > 0 && b.stan !== 'upadl') lx += stanRys.ranaKier * 0.32 * (b.flash / 0.25);
    lx += pz.sx * (0.14 * stanRys.pchniecie - 0.2 * stanRys.odepchniecie);
    const spokoj = b.stan === 'wolny' && !b.idzie && !b.blok;
    if (spokoj) { sy *= 1 + Math.sin(stanRys.oddech) * (0.008 + 0.025 * zad); lx += pz.sx * 0.05 * zad; }
    lx = ogr(lx, -0.5, 0.5);
    const sxs = 1 / Math.sqrt(sy);
    const wSwiecie = (x, y) => ({ x: b.x + sxs * x - Math.sin(lx) * sy * y, y: b.y + Math.cos(lx) * sy * y });   // punkt ciała (stopy w 0,0) na świecie
    const upadl = b.stan === 'upadl', padaN = upadl && trybBohatera === 'gemini' && !!BOH_FLOW.maUpadek(), tUp = upadl ? Math.min(1, (czas - stanRys.upadlOd) / 0.35) : 0;
    const gemF = trybBohatera === 'gemini' && maObraz;                      // z filmu upadek pokazuje sam film, bez obracania
    const bezB = typeof window !== 'undefined' && !!window.__edytorKam;   // v530 (Sal): w edytorze F8 bohatera nie widać
    const zB = b.nadNiskim != null ? Math.max(b.y, b.nadNiskim + 46) : b.y;   // v786 (Sal): przewrót nad kłodą i pniakiem leci przed nimi, a nie za nimi
    const obrot = upadl && !gemF && !padaN ? -pz.sx * 1.45 * tUp : 0, alfaB = bezB ? 0 : upadl ? (gemF || padaN ? 1 : 1 - Math.max(0, czas - stanRys.upadlOd - 1.4) * 0.6) : (b.nietykalny > 0 && b.stan !== 'unik' ? 0.75 : 1);
    // audyt_v348 (01_Polana Paczka 2.5 #3): najbliższe źródło ognia (ognisko, kociołek, pochodnia, okno chaty) — ciepły blask + dynamiczny cień
    let ogMoc = 0, ogDx = 0, ogDy = 0;
    {
      const ogS = gra.ogien == null ? 1 : gra.ogien, mig = 0.9 + 0.1 * Math.sin(czas * 9.3 + b.x * 0.02);
      const zrodla = [
        [OGNISKO.x, OGNISKO.y, 260, 0.95 * (0.4 + 0.6 * ogS)],
        [OGNISKO.x + KOCIOLEK_M()[0], OGNISKO.y + KOCIOLEK_M()[1], 135, 0.55],
      ];
      if (CHATA_POLANY) {   // E0.3ao: okno i pochodnie przy chacie Polany
        zrodla.push([CHATA.okno.x, CHATA.okno.y + 45, 165, 0.6]);
        for (const r of RZECZY) if (r.swiatlo) zrodla.push([r.x, r.y, 180, 0.72]);
      }
      if (miastoKoksownik) zrodla.push([miastoKoksownik.x, miastoKoksownik.y, 240, 0.88]);
      for (const [sx, sy, zas, sila] of zrodla) {
        const d = Math.hypot(b.x - sx, (b.y - sy) * 1.25);
        if (d < zas) {
          const m = (1 - d / zas) * (1 - d / zas) * sila * mig;
          if (m > ogMoc) { ogMoc = m; ogDx = b.x - sx; ogDy = b.y - sy; }
        }
      }
    }
    // żar klątwy + ciepły blask ognia na bohaterze
    const zarR = Math.min(255, Math.round(255 - 30 * (gra.przemiana || 0) + 18 * ogMoc));
    const zarG = Math.min(255, Math.round(255 - 95 * (gra.przemiana || 0) + 8 * ogMoc));
    const zarB = Math.max(120, Math.round(255 - 120 * (gra.przemiana || 0) - 34 * ogMoc));
    const tint = b.flash > 0 ? 0xff8080 : (pz.blask > 0.05 && !(b.cios && (b.cios.rodzaj === 'ciezki' || b.cios.rodzaj === 'szeroki')) ? 0xffe6c0 : (zarR << 16) | (zarG << 8) | zarB);
    const gem = trybBohatera === 'gemini' && maObraz;
    const wPoslaniu = (b.spi || b.wstajePosl > 0) && !!NOWY_BOH.poslanieSen;
    const ukryty = wPoslaniu || (b.spi && (!RYS.spiLezac || !!VT['oboz-sen'])); bohG.visible = !gem && !ukryty; bohS.visible = gem && !ukryty; bohCien.visible = !b.spi && !(b.wstajePosl > 0);   // audyt_v348: 8-klatkowa animacja posłania i snu rysuje bohatera i posłanie razem
    // chód: klatki biegną z przebytą drogą. W filmie bohater idzie w bok i trochę do nas, więc idąc tyłem
    // (od celu albo w górę ekranu) film leci wstecz. Rusza i staje w chwili, gdy nogi się mijają, bez przeskoku.
    if (stanRys.px === null) { stanRys.px = b.x; stanRys.py = b.y; }
    const ddx = b.x - stanRys.px, ddy = b.y - stanRys.py, dd = Math.hypot(ddx, ddy);
    stanRys.px = b.x; stanRys.py = b.y;
    const chodzi = b.idzie && b.stan === 'wolny' && !b.blok;
    if (chodzi && dd > 0 && dd < 40) {                                      // w górę ekranu plecami, z zapasem, żeby nie migało
      if (stanRys.ruch === 'bieg' && ddy < -0.8 * dd) { stanRys.ruch = 'chod_tyl'; }
      else if (stanRys.ruch === 'bieg' && ddy > 0.8 * dd && AB.chod_przod) { stanRys.ruch = 'chod_przod'; }   // w dół przodem, gdy jest film; z mieczem w pochwie osobny film (27 XI, niżej ruchR)
      else if (stanRys.ruch === 'chod_tyl' && ddy > -0.5 * dd) { stanRys.ruch = 'bieg'; }
      else if (stanRys.ruch === 'chod_przod' && ddy < 0.5 * dd) { stanRys.ruch = 'bieg'; }
    }
    // W walce, z mieczem w dłoni, biegnie z mieczem przed sobą (Patryk, 24 XI: „jak szarżuje … to z bronią w reku”).
    // Przy zmianie biegu na bieg z mieczem faza kroku przesuwa się tak, żeby nogi były w tym samym miejscu cyklu.
    const ruchR = stanRys.ruch === 'bieg' && stanRys.miecz === 'w_dloni' && A.bieg_miecz ? 'bieg_miecz'
      : stanRys.ruch === 'chod_przod' && stanRys.miecz !== 'w_dloni' && A.chod_przod_s ? 'chod_przod_s' : stanRys.ruch;
    if (stanRys.ruchR && ruchR !== stanRys.ruchR && RUCH[ruchR] && RUCH[stanRys.ruchR]) stanRys.krok += RUCH[ruchR].mijanie[0] - RUCH[stanRys.ruchR].mijanie[0];
    stanRys.ruchR = ruchR;
    const RU = RUCH[ruchR];
    const faza = () => ((stanRys.krok % 1) + 1) % 1;
    const doMijania = (kier) => { const d = Math.min(...RU.mijanie.map(m => ((kier * (m - faza())) % 1 + 1) % 1)); return d > 0.995 ? 0 : d; };   // ile cyklu do najbliższego mijania nóg
    if (chodzi && !stanRys.szedl && stanRys.dochodzi <= 0) {                 // rusza: od nóg razem, nie z pół kroku
      const f = faza(), m = RU.mijanie.reduce((a, c) => Math.abs(c - f) < Math.abs(a - f) ? c : a);
      stanRys.krok += m - f;
    }
    if (b.idzie && b.stan !== 'unik' && dd > 0 && dd < 40) {
      stanRys.kierKroku = stanRys.ruch === 'chod_tyl' ? (ddy <= 0 ? 1 : -1) : stanRys.ruch === 'chod_przod' ? (ddy >= 0 ? 1 : -1) : (ddx * pz.sx + 0.3 * ddy >= -0.15 * dd ? 1 : -1);
      stanRys.krok += stanRys.kierKroku * dd / RU.droga;
      stanRys.dochodzi = 0;
    } else if (stanRys.szedl && !chodzi && b.stan === 'wolny' && !b.blok && b.flash <= 0) {
      stanRys.dochodzi = doMijania(stanRys.kierKroku) > 0.02 ? 0.3 : 0;      // stanął w pół kroku: dostawia nogę
    }
    if (stanRys.dochodzi > 0) {
      const ile = Math.min(doMijania(stanRys.kierKroku), 1.6 * dt);       // dostawia w tempie marszu, najdłużej 0,3 s
      stanRys.krok += stanRys.kierKroku * ile;
      stanRys.dochodzi = doMijania(stanRys.kierKroku) < 0.005 || b.idzie || b.stan !== 'wolny' ? 0 : stanRys.dochodzi - dt;
    }
    stanRys.szedl = chodzi;
    let kB = null;
    if (gem) {
      kB = klatkiB[klatkaBohatera(b, tUp)];
      lx *= 0.5;                                     // film sam porusza ciałem, kod tylko dodaje trochę wagi
      const dj = pz.drgaj ? (Math.random() - 0.5) * pz.drgaj : 0;
      // krok w gardzie: przy każdym kroku lekko ugina kolana i podnosi się (fala prędkości z walka.js)
      // Z filmem cofania faza filmu idzie za krokiem gardy; idąc do przodu (w stronę, w którą patrzy) film leci wstecz.
      if (b.blok && b.idzie) { const f = (b.krokGardy || 0) / TAU; stanRys.cofaFaza = ddx * pz.sx > 0.2 * dd ? -f : f; }
      const krokG = b.blok && b.idzie && !A.cofa ? 0.5 - 0.5 * Math.cos(b.krokGardy || 0) : 0;
      // trucht w górę i w dół: najwyżej, gdy nogi się mijają, najniżej przy postawieniu stopy (lekkie ugięcie)
      // v162 (Patryk, 30 XI: dalej jak zwykłe iście): mocniej. Ciało szybko odbija się od stopy i krótko „leci” (potęga 0,6 daje
      // ostre dno i płaski szczyt), przy postawieniu stopy wyraźnie ugina się i rozpłaszcza, w locie lekko wydłuża, a barki kołyszą się
      // na boki raz na krok, jak w biegu truchtem.
      const tr = RU && RU.trucht && chodzi && dd > 0.05 ? Math.pow(Math.abs(Math.cos(TAU * faza())), 0.6) : null;
      const podskok = tr === null ? 0 : (b.biegnie ? 9 : 7) * tr, ugiecie = tr === null ? 0 : 0.06 * (1 - tr) * (1 - tr) - 0.025 * tr;
      const kolys = tr === null ? 0 : 0.035 * Math.sin(TAU * faza());
      // audyt_v348 (01_Polana Paczka 3.1 / 3.3): całkowite odcięcie starych sprite'ów bohatera — zawsze NOWY_BOH we wszystkich 8 kierunkach + płynna 8-klatkowa pętla biegu bez ślizgania
      if (stanRys.kierX == null) stanRys.kierX = 1;
      if (b.stan === 'unik' && Math.abs(Math.cos(b.unikKat || 0)) > 0.15) stanRys.kierX = Math.cos(b.unikKat) >= 0 ? 1 : -1;
      else if ((b.stan === 'cios' || b.blok) && Math.abs(Math.cos(b.kat || 0)) > 0.15) stanRys.kierX = Math.cos(b.kat) >= 0 ? 1 : -1;
      else if (!b.idzie && czas - Math.max(stanRys.oberwalOd ?? -9, stanRys.blokCios, stanRys.parowanieOd) < 0.45) { /* v593: pchnięty ciosem nie odwraca się i nie biegnie, tylko sunie do tyłu */ }
      else if (Math.abs(b.vx || 0) > 1) stanRys.kierX = b.vx < 0 ? -1 : 1;
      else if (Math.abs(ddx) > 0.12) stanRys.kierX = ddx < 0 ? -1 : 1;

      if ((!upadl || padaN) && !b.spi && NOWY_BOH.idle) {
        const qLawki = b.lawka ? b.siadQ || 0 : 0;
        let filmK = null, flowK = null, texN = null, yOff = 0, skYMult = 1, skXMult = 1, flipX = stanRys.kierX, oddechG = 1, skewN = 0, rotN = 0, anchorYN = 244 / 256;
        const parN = czas - stanRys.parowanieOd < 0.42;
        const wolnyG = b.stan === 'wolny' && !b.blok && !b.siedzi && !b.wChacie;   // v681: gest rzutu i umiejętności; ruch ucina go po wyrzucie
        { const KD = gra.kamien, dlonK = !!KD && KD.krok === 'scena' && ['dotyk', 'ciagnie', 'biala'].includes(KD.ef);   // v701: w scenie przy kamieniu trzyma dłoń, aż ją wyrwie
          if (dlonK) { const T0 = GEST.dotyk.trzyma; if (!stanRys.gest || stanRys.gest.id !== 'dotyk') stanRys.gest = { id: 'dotyk', od: czas, kat: 0 }; else if (czas - stanRys.gest.od > T0) stanRys.gest.od = czas - T0; } }
        if (stanRys.gest && (!wolnyG || czas - stanRys.gest.od > GEST[stanRys.gest.id].czas || b.idzie && czas - stanRys.gest.od > 0.22)) stanRys.gest = null;
        const gestK = stanRys.gest ? GEST[stanRys.gest.id] : null, rzutU = wolnyG && b.rzut ? b.rzut : gestK && gestK.rzut ? { t: czas - stanRys.gest.od, ...gestK } : null;
        // v682: dalsze filmy z Flow, które nowy bohater zasłaniał: wbicie miecza (Wir z bagna), zachwianie po ciosie, schylenie po łup; po zwykłym trafieniu krótkie skurczenie się
        const tRany = czas - (stanRys.oberwalOd ?? -9);
        const filmB = kB && (b.stan === 'wir' && AB.wir_lad || b.stan === 'zachwiany' || stanRys.jedno && stanRys.jedno.n === 'podnosi' && b.stan === 'wolny' && !b.blok) ? kB
          : wolnyG && !b.idzie && !b.rzut && tRany >= 0 && tRany < 0.24 && AB.rana ? klatkiB[AB.rana[tRany < 0.05 ? 1 : tRany < 0.16 ? 3 : tRany < 0.2 ? 2 : 1]] : null;
        const rzutK = rzutU && AB.rzut ? klatkiB[rzutU.kl ? AB.rzut[klatkaGestu(rzutU, rzutU.t)] : klatkaRzutu(AB.rzut, rzutU)] : null;
        // v762: te same czynności w nowym stylu; miecz jest w dłoni, więc po wszystkim sam wraca na plecy. Powalony na ziemię (długie zachwianie) zostaje przy filmie upadku.
        const ruszaSie0 = b.idzie && !(b.schyla > 0); let akcjaK = null, plecyK = false; if (BOH_FLOW.maAkcje()) {
          const kier = kat => { const c = Math.cos(kat || 0), s = Math.sin(kat || 0), pion = Math.abs(s) > 0.55 && Math.abs(s) > Math.abs(c) * 0.95; return [pion && s < 0, pion && s > 0, pion ? 1 : c < 0 ? -1 : 1]; }, stoi = [stanRys.kierG === 'g', stanRys.kierG === 'd', stanRys.kierG === 'g' || stanRys.kierG === 'd' ? 1 : stanRys.kierX];
          let K = null, kl = null;
          const tSz = stanRys.szarza ? czas - stanRys.szarza.od : 9;
          // v763: szarża, klątwa z lewej pięści, gesty umiejętności i Wir (miecz wbity w ziemię) tą samą postacią
          if (padaN) { K = stoi; kl = BOH_FLOW.pada(K[0], K[1], czas - stanRys.upadlOd); }   // v767: śmierć tą samą postacią
          else if (b.stan === 'zachwiany' && (b.trwanie || 0) > 0.6 && BOH_FLOW.maUpadek()) { K = kier(b.kat); kl = BOH_FLOW.powalony(K[0], K[1], Math.min(0.999, b.t / Math.max(0.01, b.trwanie))); }
          else if (tSz < 0.45 && (b.stan === 'wolny' || b.stan === 'cios')) { K = kier(stanRys.szarza.kat); kl = BOH_FLOW.szarzuje(K[0], K[1], tSz); }
          else if (b.stan === 'klatwa') { K = stoi; kl = BOH_FLOW.klnie(K[0], K[1], b.t || 0, KLATWA); }
          else if (b.stan === 'wir') { K = stoi; kl = BOH_FLOW.wbija(K[0], K[1], b.t || 0, WIR); }
          else if (gestK && !gestK.rzut) { K = kier(stanRys.gest.kat); kl = BOH_FLOW.gest(K[0], K[1], czas - stanRys.gest.od, gestK.czas); }
          else if (b.stan === 'zachwiany' && (b.trwanie || 0) <= 0.6) { K = kier(b.kat); kl = BOH_FLOW.chwieje(K[0], K[1], Math.min(0.999, b.t / Math.max(0.01, b.trwanie))); }
          else if (rzutU && rzutU.kl) { K = kier(stanRys.gest.kat); kl = BOH_FLOW.dotyka(K[0], K[1], rzutU.t, rzutU.czas); }
          else if (rzutU) { K = kier(b.rzut ? b.kat : stanRys.gest.kat); kl = BOH_FLOW.rzuca(K[0], K[1], rzutU); }
          else if (wolnyG && !b.idzie && !gestK && tRany >= 0 && tRany < 0.24) { K = stoi; kl = BOH_FLOW.rana(K[0], K[1], tRany / 0.24); }
          else if (wolnyG && !gestK && !ruszaSie0 && stanRys.jedno && stanRys.jedno.n === 'podnosi' && BOH_FLOW.maOgnisko()) { const wD = stanRys.miecz === 'w_dloni' || stanRys.miecz === 'wyciaga'; K = wD ? [false, false, stanRys.kierX] : stoi; kl = BOH_FLOW.schyla(K[0], K[1], (czas - stanRys.jedno.od) / stanRys.jedno.dl, wD); plecyK = !wD; }
          else if (wolnyG && !gestK && stanRys.jedno && stanRys.jedno.n === 'pije' && czas >= stanRys.jedno.od && czas - stanRys.jedno.od < 1.15) { K = stoi; kl = BOH_FLOW.pije(K[0], K[1], (czas - stanRys.jedno.od) / 1.15); }
          if (kl) { stanRys.lustroSt = false; akcjaK = { kl, flip: K[2] }; if (plecyK) { stanRys.miecz = 'schowany'; stanRys.mieczP = 0; } else if (stanRys.miecz !== 'w_dloni') { stanRys.miecz = 'w_dloni'; stanRys.mieczP = 1; } if (K !== stoi) stanRys.kierG = K[0] ? 'g' : K[1] ? 'd' : 'b'; }
        }
        const ciosBlokN = czas - stanRys.blokCios < 0.34;
        if (b.stan === 'cios' || b.stan === 'doskok') stanRys.poCiosie = czas;
        const ruszaSie = !!(b.idzie || ((b.vx || 0) !== 0 || (b.vy || 0) !== 0 || dd > 0.12) && czas - Math.max(stanRys.poCiosie ?? -9, (stanRys.oberwalOd ?? -9) + 0.2) > 0.25);   // v561: po ciosie resztka rozpędu nie wrzuca na mgnienie klatki biegu
        if (b.siedzi || b.wstajeZOgnia > 0 || b.wypala > 0) {
          // audyt_v348: dedykowana niska poza klęku/siadu przy ognisku z opartym wielkim mieczem (unikDol[5..7]), oddech i płynne wstawanie
          let naZiemiTyl = 0; const arkSiad = NOWY_BOH.unikDol, lawkaB = b.lawka, qL = qLawki;
          const FK = lawkaB && FILM_KLODY[lawkaB.tyl ? 'tyl' : 'przod'];
          if (BOH_FLOW.maOgnisko() && !(lawkaB && lawkaB.tyl && FK && FK.T)) {   // v788 (Sal: „nie jest to czyste siadnięcie”): tyłem do nas gra film Sala od początku do końca, jedna postać i jeden ruch. v765 (Sal: „klęczenie przy ognisku niezbyt mi pasuje od siedzenia”): nowa postać, na kłodzie i na ziemi zawsze siada, twarzą do ognia
            const ox = OGNISKO.x - b.x, oy = OGNISKO.y - b.y, pion = Math.abs(oy) > 0.45 * Math.abs(ox), g = lawkaB ? !!lawkaB.tyl : pion && oy < 0, d = lawkaB ? !lawkaB.tyl : pion && oy > 0, lu = lawkaB ? (lawkaB.lustro ? -1 : 1) : ox < -8 ? -1 : 1;
            const siad = b.siedzi || b.wstajeZOgnia > 0, wst = !b.siedzi && b.wstajeZOgnia > 0, sT = b.siedziT || 0; if (b.siedzi && !lawkaB) stanRys.przyklekP = Math.min(1, sT / SIADANIE_Z_OGNIA);
            const p = lawkaB ? b.siadP || 0 : wst ? (stanRys.przyklekP ?? 1) * Math.min(1, b.wstajeZOgnia / WSTAWANIE_Z_OGNIA) : stanRys.przyklekP ?? 1;
            const naK = lawkaB && siad ? BOH_FLOW.naKlodzie(g, wst ? Math.min(0.999, p) : p, sT) : null; if (lawkaB) stanRys.lustroSt = lu < 0;   // v770
            const kl = siad ? BOH_FLOW.siada(g, d, wst ? Math.min(0.999, p) : p, sT, !!lawkaB) : BOH_FLOW.dorzuca(g, d), q = lawkaB ? b.siadQ || 0 : 0, k = kl.s;
            // środek siedziska w pozie 4 leży nad stopami, więc przy siadaniu rysunek zsuwa się tak, żeby siedzisko trafiło w kłodę
            texN = kl.t; naZiemiTyl = lu; stanRys.kierG = g ? 'g' : d ? 'd' : 'b'; if (!lawkaB && siad) stanRys.klek = [czas, p, lu];
            if (naK) { const od = Math.max(0, 1 - p / 0.35); texN = naK.t; filmK = { ax: naK.ax, ay: naK.ay, k: naK.s, lu, x: lawkaB.siad.x + (lawkaB.stoi.x - lawkaB.siad.x - lu * (g ? 12 : 10.6)) * od, y: lawkaB.siad.y + (lawkaB.stoi.y - lawkaB.siad.y - (g ? -9 : 26)) * od }; } else
            filmK = { ax: kl.ax, ay: kl.ay, k, lu, x: b.x + (g || d ? 8.4 : 16.2) * k * lu * q, y: b.y + (g ? 35.4 : 48.6) * k * q };
          } else if (FK && FK.T) {   // v592 (Sal, filmy z Google Flow): siada na kłodzie klatka po klatce, potem oddycha (tyłem grzeje dłonie). Rysunek stoi względem kłody, a nie stóp
            const pS = b.siadP || 0, n = FK.petla, m = Math.floor(Math.max(0, (b.siedziT || 0) - SIADANIE_NA_LAWCE) * FK.tempo) % (2 * n - 2);
            texN = b.siedzi && pS >= 1 ? FK.T[FK.siad + (m < n ? m : 2 * n - 2 - m)] : FK.T[Math.min(FK.siad - 1, Math.floor(pS * FK.siad))];
            const qO = Math.max(0, Math.min(1, (pS - 0.35) / 0.4)), od = 1 - qO * qO * (3 - 2 * qO), lu = lawkaB.tyl && lawkaB.lustro ? -1 : 1, k = FK.skala;   // v788 (Sal: „jakby jechał po powierzchni”): stoi tam, gdzie stanął, a różnica do kłody schodzi dopiero, gdy ciało i tak opada
            filmK = { ax: (FK.srX - FK.x) / (FK.cw * k), ay: (FK.srY - FK.y) / (FK.ch * k), k, lu, x: lawkaB.siad.x + (lawkaB.stoi.x - lawkaB.siad.x - lu * FK.stX) * od, y: lawkaB.siad.y + (lawkaB.stoi.y - lawkaB.siad.y - FK.stY) * od };
          } else if (lawkaB && lawkaB.tyl && NOWY_BOH.siadTyl && NOWY_BOH.unikGora) {   // v589: na bliższych kłodach siada tyłem do nas. Nogi zostają za kłodą, więc z obniżaniem ucinamy je od dołu
            skXMult = skYMult = 1.08;
            if (qL > 0.96) { texN = NOWY_BOH.siadTyl[0]; anchorYN = 150 / 256; skYMult *= 1 + 0.012 * Math.sin(czas * 2.2); }
            else {
              const st = NOWY_BOH.unikGora[7], Z = NOWY_BOH.zejscieTyl || (NOWY_BOH.zejscieTyl = Array.from({ length: 12 }, (_, i) => new P.Texture(st.baseTexture, new P.Rectangle(st.frame.x, st.frame.y, 320, 246 - Math.round(i / 11 * 82)))));
              texN = Z[Math.min(11, Math.round(qL * 11))]; anchorYN = 244 / texN.frame.height; yOff = 41 * qL;
            }
          } else if (lawkaB && NOWY_BOH.siadanie) {   // na dalszej kłodzie siada przodem; bez klatek klęku na ziemi
            const S8 = NOWY_BOH.siadanie;
            texN = qL < 0.97 ? S8[qL < 0.2 ? 0 : qL < 0.62 ? 1 : 5] : S8[[5, 6, 7, 6][Math.floor((czas * 1.6)) % 4]];
            anchorYN = 229 / 256; skXMult = 1.1302; skYMult = 1.1302;
          } else if (!lawkaB && FILM_KLODY.ziemia.T && b.y - OGNISKO.y > 0.45 * Math.abs(b.x - OGNISKO.x)) {   // v724 (Sal: „jakby zapadał się pod ziemię”): ogień jest nad nim, więc obraca się tyłem do nas, klęka i grzeje dłonie. Wcześniej gra ucinała mu nogi od dołu
            const Z = FILM_KLODY.ziemia, sT = b.siedziT || 0, n = Z.petla;
            if (b.siedzi) stanRys.przyklekP = Math.min(1, Math.max(0, (sT - Z.obrot) / Z.czas));
            const wst = !b.siedzi && b.wstajeZOgnia > 0, pS = wst ? (stanRys.przyklekP ?? 1) * Math.min(1, b.wstajeZOgnia / WSTAWANIE_Z_OGNIA) : stanRys.przyklekP ?? 1, m = Math.floor(Math.max(0, sT - Z.obrot - Z.czas) * Z.tempo) % (2 * n - 2);
            const lu = b.x > OGNISKO.x + 30 ? -1 : 1, bokiem = (b.siedzi && sT < Z.obrot || wst && b.wstajeZOgnia < 0.09) && BOH_FLOW.obrot();
            naZiemiTyl = lu; stanRys.klek = [czas, pS, lu];
            if (bokiem) flowK = bokiem;
            else { texN = pS >= 1 ? Z.T[Z.siad + (m < n ? m : 2 * n - 2 - m)] : Z.T[Math.min(Z.siad - 1, Math.floor(pS * Z.siad))];
              filmK = { ax: 0.53, ay: (284 + 38 * Math.min(1, pS * 1.8)) / Z.ch, k: Z.skala, lu, x: b.x, y: b.y }; }
          } else if (NOWY_BOH.siadanie) {
            // Paczka 1 (11 XII, Patryk): bohater-nowy-siadanie.png — siadanie klatki 1->8 (potem oddycha na 6–8), wstawanie 8->1
            const S8 = NOWY_BOH.siadanie;
            if (b.wstajeZOgnia > 0) texN = S8[Math.max(0, Math.min(7, Math.floor((b.wstajeZOgnia / WSTAWANIE_Z_OGNIA) * 8)))];
            else {
              const sT = b.siedziT || 0;
              texN = sT < SIADANIE_Z_OGNIA ? S8[Math.min(7, Math.floor(sT / SIADANIE_Z_OGNIA * 8))] : S8[[5, 6, 7, 6][Math.floor((sT - SIADANIE_Z_OGNIA) * 1.6) % 4]];
            }
            anchorYN = 229 / 256; skXMult = 1.1302; skYMult = 1.1302; yOff = 0;
          } else if (arkSiad) {
            if (b.wstajeZOgnia > 0) {
              const pWst = 1 - Math.min(1, b.wstajeZOgnia / 0.42);
              texN = arkSiad[pWst < 0.35 ? 5 : pWst < 0.72 ? 6 : 7];
              skYMult = 1; yOff = pWst < 0.45 ? 2 : 0;
            } else {
              const sT = b.siedziT || 0;
              texN = arkSiad[sT < 0.16 ? 6 : 5];
              skYMult = 1 + 0.015 * Math.sin(czas * 2.2);
              yOff = 2;
            }
          } else {
            texN = NOWY_BOH.idle[0];
            skYMult = 0.86 + 0.014 * Math.sin(czas * 2.2); yOff = 6;
          }
          flipX = lawkaB ? (lawkaB.lustro ? -1 : 1) : naZiemiTyl || (OGNISKO.x < b.x ? 1 : -1);
        } else if (akcjaK) {
          flowK = akcjaK.kl; flipX = akcjaK.flip;
        } else if (filmB) {
          flowK = { t: filmB.t, ax: filmB.ax, ay: filmB.ay, s: 0.5 }; if (b.stan === 'zachwiany' && Math.abs(Math.cos(b.kat || 0)) > 0.15) flipX = Math.cos(b.kat) < 0 ? -1 : 1;
        } else if (b.stan === 'klatwa' && NOWY_BOH.klatwa) {
          texN = NOWY_BOH.klatwa[klatkaKlatwy(b.t || 0, KLATWA)];   // v618: wyładowanie z pięści (6 klatek od Atiego)
          anchorYN = 286 / 320; skXMult = 1.1302; skYMult = 1.1302; yOff = 0;
        } else if (rzutK) {   // v681: film rzutu z Flow (był w plikach, ale nowy bohater go zasłaniał i przy rzucie stał bez ruchu)
          flowK = { t: rzutK.t, ax: rzutK.ax, ay: rzutK.ay, s: 0.5 }; flipX = Math.cos(b.rzut ? b.kat : stanRys.gest.kat) < 0 ? -1 : 1;
        } else if (gestK && NOWY_BOH.klatwa) {
          texN = NOWY_BOH.klatwa[klatkaGestu(gestK, czas - stanRys.gest.od)]; anchorYN = 286 / 320; skXMult = skYMult = 1.1302; flipX = Math.cos(stanRys.gest.kat) < 0 ? -1 : 1;
        } else if (b.stan === 'wir' && NOWY_BOH.wirPiesc) {
          // audyt_v348: 8-klatkowy cios pięścią w ziemię (1-2 zamach 10-12 FPS, 3-4 impakt, 5-6 wir błota 8-9 FPS, 7-8 powstanie) — stały pivot na linii stóp (224/256)
          const tW = b.t || 0, tKoniecWciag = WIR.wbija + WIR.wciaga + WIR.wybuch;
          let idxW = 0;
          if (tW < 0.09) idxW = 0;
          else if (tW < 0.19) idxW = 1;
          else if (tW < WIR.wbija) idxW = 2;
          else if (tW < WIR.wbija + 0.15) idxW = 3;
          else if (tW < WIR.wbija + 0.44) idxW = 4;
          else if (tW < tKoniecWciag) idxW = 5;
          else if (tW < tKoniecWciag + WIR.wstaje * 0.52) idxW = 6;
          else idxW = 7;
          texN = NOWY_BOH.wirPiesc[idxW];
          anchorYN = 224 / 256;
          skXMult = 1.1244; skYMult = 1.1244;
          yOff = 0;
        } else if (b.stan === 'unik' && (NOWY_BOH.unik || NOWY_BOH.unikGora || NOWY_BOH.unikDol)) {
          const pU = Math.min(0.999, b.t / (b.unikCzas || BOHATER.unik.czas));
          // audyt_v348: czytelniejszy rozkład 8 klatek (szczyt koziołka w klatkach 3–5, miękkie wyhamowanie w 6–7, pozycja bojowa na 8)
          const idxU = pU < 0.09 ? 0 : pU < 0.21 ? 1 : pU < 0.36 ? 2 : pU < 0.52 ? 3 : pU < 0.68 ? 4 : pU < 0.82 ? 5 : pU < 0.92 ? 6 : 7;
          const sU = Math.sin(b.unikKat || 0), cU = Math.cos(b.unikKat || 0);
          const wGoreU = sU < -0.55 && Math.abs(sU) > Math.abs(cU) * 0.95 && !!NOWY_BOH.unikGora;
          const wDolU = sU > 0.55 && Math.abs(sU) > Math.abs(cU) * 0.95 && !!NOWY_BOH.unikDol;
          if (wGoreU) { texN = NOWY_BOH.unikGora[idxU]; flipX = 1; skXMult = 1.0585; skYMult = 1.0585; yOff = 2; }
          else if (wDolU) { texN = NOWY_BOH.unikDol[idxU]; flipX = 1; skXMult = 1.0383; skYMult = 1.0383; yOff = 2; }
          const pelny = wGoreU ? NOWY_BOH.przewrotGora : wDolU ? NOWY_BOH.przewrotDol : NOWY_BOH.przewrotBok;
          if (pelny) { const n = pelny.length; texN = pelny[pU < 0.05 ? 0 : pU < 0.11 ? 1 : pU < 0.8 ? 2 + Math.floor((pU - 0.11) / 0.69 * (n - 5)) : pU < 0.87 ? n - 3 : pU < 0.94 ? n - 2 : n - 1];
            if (!wGoreU && !wDolU) { skXMult = skYMult = 0.9954; yOff = 3; } }
          else if (NOWY_BOH.unik && !texN) { texN = NOWY_BOH.unik[idxU]; skXMult = 0.9954; skYMult = 0.9954; yOff = 3; }
          if ((flowK = BOH_FLOW.przewrot(wGoreU, wDolU, pU))) yOff = 0;
        } else if ((parN || ciosBlokN) && NOWY_BOH.blok && !NOWY_BOH.blokBok) {   // v593: stary arkusz (inny kierunek i wmalowany wybuch) tylko, gdy brak nowych klatek gardy
          const qB = parN ? Math.min(0.999, (czas - stanRys.parowanieOd) / 0.42) : Math.min(0.999, (czas - stanRys.blokCios) / 0.34);
          texN = NOWY_BOH.blok[4 + Math.min(3, Math.floor(qB * 4))];
          skXMult = 1.0333; skYMult = 1.0333;
        } else if ((b.blok || b.stan === 'zwarcie' || ((parN || ciosBlokN) && b.stan === 'wolny')) && (NOWY_BOH.blokBok || NOWY_BOH.blokDol || NOWY_BOH.blokGora || NOWY_BOH.cofanieGarda || NOWY_BOH.blok)) {
          // Etap 1 (12 XII): 4-kierunkowy blok i chód w gardzie (blokDol S, blokGora W, blokBok A/D z flipX; 4 klatki, sztywny chwyt oburącz, footY=286/320)
          const tu = czas - stanRys.blokOd;
          const ruchBlok = !!(b.idzie || Math.hypot(b.vx || 0, b.vy || 0) > 4 || dd > 0.12);
          const katB = b.kat || 0, cB = Math.cos(katB), sB = Math.sin(katB);
          const wGoreB = sB < -0.55 && Math.abs(sB) > Math.abs(cB) * 0.95 && !!NOWY_BOH.blokGora;
          const wDolB = sB > 0.55 && Math.abs(sB) > Math.abs(cB) * 0.95 && !!NOWY_BOH.blokDol;
          const arkBlok = wGoreB ? NOWY_BOH.blokGora : wDolB ? NOWY_BOH.blokDol : NOWY_BOH.blokBok;
          if (arkBlok) {
            flipX = (wGoreB || wDolB) ? 1 : (cB < -0.15 ? -1 : cB > 0.15 ? 1 : stanRys.kierX);
            anchorYN = 286 / 320;
            const skBl = 1.1302;
            if (ruchBlok && b.blok && !parN && !(ciosBlokN && !b.idzie)) {   // v593: odepchnięty ciosem zapiera się w miejscu, nie przebiera nogami
              // E0.5a (18 XII 02:24, Sal: „jak trzymasz obronę… teraz to wygląda jak jeździ po mapie”): klatki kroku idą za krokami z walka.js
              // (b.krokGardy: jeden obrót = jeden krok, 1,9 kroku/s, prędkość najwyższa w połowie kroku), a nie stałe 6,4 kl./s, więc stopy nie ślizgają się.
              // 4 klatki = dwa kroki (lewa, prawa); cofanie w gardzie puszcza je od tyłu.
              // 18 XII 02:35: prawdziwy chód w gardzie od Sala (6 kl. = dwa kroki): bokiem, przodem (w dół), plecami (w górę), jeśli plik jest
              const chodB = wGoreB ? NOWY_BOH.gardaChodGora : wDolB ? NOWY_BOH.gardaChodDol : NOWY_BOH.gardaChodBok;
              // v438 (Sal 18 XII 03:20): cofanie w gardzie bokiem z własnego arkusza (8 kl. = dwa kroki do tyłu), puszczany normalnie, nie od tyłu
              const cofB = b.cofanieWGardzie && !wGoreB && !wDolB ? NOWY_BOH.gardaCofBok : null;
              const arkR = cofB || chodB || arkBlok, krokF = (b.krokGardy || 0) / TAU * ((cofB || chodB) ? arkR.length / 2 : 2);
              const idxG0 = ((Math.floor(krokF) % arkR.length) + arkR.length) % arkR.length;
              const idxG = b.cofanieWGardzie && !cofB ? (arkR.length - 1 - idxG0) : idxG0;
              texN = arkR[idxG];
              const skR = (cofB || chodB) ? 1.0 : skBl;   // v438: wszystkie arkusze chodu wycięte na tę samą wysokość postaci (ok. 84 px przy 1,0)
              skXMult = skR; skYMult = skR; yOff = 0; skewN = 0; rotN = 0;
              stanRys.gardaKrok = (stanRys.gardaKrok || 0) + dt * Math.max(0.35, Math.min(2.2, Math.hypot(b.vx || 0, (b.vy || 0) / 0.8) / (wGoreB || wDolB ? 62 : 78))) * (b.cofanieWGardzie ? -1 : 1);   // v769 (Sal: „żeby stawianie kroków było płynniejsze”): 24 klatki. v799: w bok 78 pikseli świata na dwa kroki, tyle przesuwa się stopa na filmie
              // v803 (Sal: „dalej to chodzenie na boki tak jest złe”): patrzy w dół albo w górę, a idzie prosto w bok: na czas ruchu obraca się w stronę marszu i idzie prawdziwym krokiem z filmu. Do czasu filmów krok_w_bok
              const vBok = (wGoreB || wDolB) && Math.abs(b.vx || 0) > Math.abs(b.vy || 0) * (stanRys.bokiemB ? 1.4 : 1.7); stanRys.bokiemB = vBok; if (vBok) { flipX = b.vx < 0 ? -1 : 1; stanRys.gardaBok = (stanRys.gardaBok || 0) + dt * Math.max(0.35, Math.min(2.2, Math.abs(b.vx) / 78)); }
              flowK = BOH_FLOW.blok(wGoreB && !vBok, wDolB && !vBok, tu, null, vBok ? stanRys.gardaBok : stanRys.gardaKrok);
            } else {
              texN = arkBlok[0];
              flowK = BOH_FLOW.blok(wGoreB, wDolB, tu, parN ? (czas - stanRys.parowanieOd) / 0.42 : ciosBlokN ? (czas - stanRys.blokCios) / 0.34 : null, null);   // v760: sparowanie też nową postacią
              if (!flowK && parN && !wGoreB && !wDolB) flowK = BOH_FLOW.odbicie(Math.min(0.999, (czas - stanRys.parowanieOd) / 0.42));   // v633: sparowany cios odbija całym mieczem
              skXMult = skBl; oddechG = 1 + 0.008 * Math.sin(czas * 2.6); skYMult = skBl; yOff = 0;
            }
          } else if (ruchBlok && NOWY_BOH.cofanieGarda) {
            const dotPrz = (b.vx || 0) * cB + (b.vy || 0) * sB;
            const kierFazy = dotPrz > 12 ? -1 : 1;
            stanRys.gardaFaza = (stanRys.gardaFaza || 0) + dt * 9.0 * kierFazy;
            const idxG = ((Math.floor(stanRys.gardaFaza) % 8) + 8) % 8;
            texN = NOWY_BOH.cofanieGarda[idxG];
            skXMult = 1.0383; skYMult = 1.0383; yOff = 0; skewN = 0; rotN = 0;
          } else if (tu < 0.20 && NOWY_BOH.blok) {
            texN = NOWY_BOH.blok[Math.min(2, Math.floor(tu / 0.20 * 3))];
            skXMult = 1.0333; skYMult = 1.0333;
          } else {
            texN = NOWY_BOH.cofanieGarda ? NOWY_BOH.cofanieGarda[0] : NOWY_BOH.blok[3];
            const skG = NOWY_BOH.cofanieGarda ? 1.0383 : 1.0333;
            skXMult = skG; skYMult = skG * (1 + 0.008 * Math.sin(czas * 2.6));
            yOff = 0;
          }
        } else if (stanRys.jedno && stanRys.jedno.n === 'pije' && czas >= stanRys.jedno.od && (czas - stanRys.jedno.od) < 1.15 && b.stan === 'wolny' && !b.blok && NOWY_BOH.mikstura) {
          // Etap 1 (12 XII): 8-klatkowa animacja picia mikstury leczniczej (bohater-nowy-mikstura.png, footY=286/320)
          const pMik = Math.min(0.999, Math.max(0, (czas - stanRys.jedno.od) / 1.15));
          texN = NOWY_BOH.mikstura[Math.min(7, Math.floor(pMik * 8))];
          flipX = stanRys.kierX;
          anchorYN = 286 / 320;
          skXMult = 1.1302; skYMult = 1.1302; yOff = 0;
        } else if (NOWY_BOH.szarza && stanRys.szarza && czas - stanRys.szarza.od < 0.45) {   // v472 (#18): szarża z arkusza (6 kl.: rozbieg, wypad, cięcie, powrót)
          const q = (czas - stanRys.szarza.od) / 0.45;
          texN = NOWY_BOH.szarza[Math.min(5, Math.floor(q * 6))];
          flipX = Math.cos(stanRys.szarza.kat) < 0 ? -1 : 1; flowK = BOH_FLOW.szarza(q);
          anchorYN = 286 / 320;
          skXMult = 1.1302; skYMult = 1.1302; yOff = 0;
        } else if (((b.stan === 'cios' && b.cios) || b.stan === 'doskok') && (NOWY_BOH.combo1 || NOWY_BOH.atakCiecie || NOWY_BOH.atakPrawo || NOWY_BOH.atak)) {
          // Etap 1 (12 XII): pełny zestaw 4- i 8-klatkowych animacji ładowania oraz combo 4-kierunkowego (W/S/A/D) z dopasowaniem faz wind-up -> active -> recovery
          const katA = (b.cios ? b.cios.kat : b.kat) || 0;
          const cX = Math.cos(katA), sY = Math.sin(katA);
          const wGore = sY < -0.55 && Math.abs(sY) > Math.abs(cX) * 0.95 && !!(NOWY_BOH.comboGora1 || NOWY_BOH.atakGora);
          const wDol = sY > 0.55 && Math.abs(sY) > Math.abs(cX) * 0.95 && !!(NOWY_BOH.comboDol1 || NOWY_BOH.atakDol);
          const ladujeMocny = !!(b.cios && b.cios.faza === 'laduje');
          const indeksFazy = (cA, nKl) => {
            const fz = cA.faza;
            if (nKl === 4) {
              if (fz === 'zamach') return 0;
              if (fz === 'ciecie') return Math.min(2, 1 + Math.floor(Math.min(0.999, cA.t / Math.max(0.04, cA.czasCiecia)) * 2));
              const pR = Math.min(0.999, cA.t / Math.max(0.05, cA.czasPowrotu));
              return (cA.lancuchOd != null || pR >= 0.45) ? 3 : 2;
            }
            if (fz === 'zamach') return Math.min(2, Math.floor(Math.min(0.999, cA.t / Math.max(0.04, cA.czasZamachu)) * 3));
            if (fz === 'ciecie') return 3 + Math.min(1, Math.floor(Math.min(0.999, cA.t / Math.max(0.04, cA.czasCiecia)) * 2));
            const idxN = 5 + Math.min(2, Math.floor(Math.min(0.999, cA.t / Math.max(0.05, cA.czasPowrotu)) * 3));
            if (cA.lancuchOd != null) {
              const i0 = 5 + Math.min(2, Math.floor(Math.min(0.999, cA.lancuchOd / Math.max(0.05, cA.czasPowrotu)) * 3));
              return Math.min(7, i0 + Math.round((7 - i0) * Math.min(1, (cA.t - cA.lancuchOd) / Math.max(0.02, CIECIA.lancuch))));
            }
            return idxN;
          };
          if (ladujeMocny && (NOWY_BOH.ladowanie || NOWY_BOH.atakCiecie || NOWY_BOH.cofanieGarda)) {
            // Ładowanie ciężkiego ataku (bohater-nowy-ladowanie.png, 4 klatki, symetria flipX L/P, stopy twardo na ziemi)
            const nal = Math.min(1, b.cios.naladowanie || 0);
            flipX = cX < -0.15 ? -1 : cX > 0.15 ? 1 : stanRys.kierX;
            // E0.5a (18 XII, Sal: „jak ładujesz mocny cios, nie możesz obracać w każdą stronę, tylko w lewo i prawo”): w górę i w dół własna poza.
            // Te same progi co combo góra/dół, więc po puszczeniu LPM ciężki cios idzie z tego samego arkusza (combo-góra-3 / combo-dół-3).
            const ladPion = wGore ? (NOWY_BOH.ladowanieGora || NOWY_BOH.comboGora3 || NOWY_BOH.comboGora1) : wDol ? (NOWY_BOH.ladowanieDol || NOWY_BOH.comboDol3 || NOWY_BOH.comboDol1) : null;
            if (ladPion) flipX = 1;
            stanRys.ladFlipX = flipX;
            if (ladPion) {
              const wlasny = ladPion === NOWY_BOH.ladowanieGora || ladPion === NOWY_BOH.ladowanieDol;
              const idxP = wlasny ? Math.min(ladPion.length - 1, Math.floor(nal * ladPion.length)) : ladPion.length >= 8 ? (nal < 0.3 ? 0 : nal < 0.65 ? 1 : 2) : 0;   // combo: klatki zamachu 0–2, na pełnym trzyma 2
              texN = ladPion[Math.min(idxP, ladPion.length - 1)];
              anchorYN = 286 / 320;
              const skP = wlasny ? 1.06 : wGore ? 1.1302 : 1.1876;   // jak combo-góra-3 / combo-dół-3 przy mocnym ciosie; własne arkusze Sala: 1,06, wysokość zmierzona od stóp do czubka głowy (bez miecza) jak w reszcie arkuszy w przykucnięciu (18 XII 02:23, Sal: „każdemu arkuszowi daj tę samą wysokość”, po puszczeniu ciosu postać nie może rosnąć)
              skXMult = skP * (1 + 0.025 * nal);
              skYMult = skP * (0.98 - 0.03 * nal);
            } else if (NOWY_BOH.ladowanieBok) {   // E0.5a (18 XII, Sal: „dodać taki sam arkusz ataku z prawa czy lewa”): bok w stylu góry i dołu, ta sama skala
              const lb = NOWY_BOH.ladowanieBok;
              texN = lb[Math.min(lb.length - 1, Math.floor(nal * lb.length))];
              anchorYN = 286 / 320;
              skXMult = 1.06 * (1 + 0.025 * nal);
              skYMult = 1.06 * (0.98 - 0.03 * nal);
            } else if (NOWY_BOH.ladowanie) {
              const idxL = nal < 0.22 ? 0 : nal < 0.52 ? 1 : nal < 0.82 ? 2 : 3;
              texN = NOWY_BOH.ladowanie[idxL];
              anchorYN = 286 / 320;
              skXMult = 1.1302 * (1 + 0.025 * nal);
              skYMult = 1.1302 * (0.98 - 0.03 * nal);
            } else {
              texN = NOWY_BOH.atakCiecie ? NOWY_BOH.atakCiecie[0] : NOWY_BOH.cofanieGarda[0];
              const bazaSk = NOWY_BOH.atakCiecie ? 1.1186 : 1.0383;
              skXMult = bazaSk * (1 + 0.03 * nal);
              skYMult = bazaSk * (0.95 - 0.04 * nal);
            }
            yOff = 1;
            skewN = (Math.random() - 0.5) * (0.015 + 0.028 * nal);
            const chodL = b.idzie ? (wGore ? NOWY_BOH.ladowanieChodGora : wDol ? NOWY_BOH.ladowanieChodDol : NOWY_BOH.ladowanieChodBok) : null;
            if (chodL) {   // 18 XII 02:51: prawdziwy chód z naładowanym mieczem od Sala (6 kl. = dwa kroki, za krokami b.chod z walka.js)
              // v437 (Sal 18 XII 03:01, nagranie: „nie ma tego jak biegnie”): za krokami b.chod szło tylko ok. 2,6 kl./s (ładowanie = 30% prędkości), więc pokaz slajdów; teraz stałe 8 kl./s jak bieg (8,2)
              // v437 (Sal 03:02: „dorobić cofanie do tyłu”): gdy idzie przeciw stronie, w którą patrzy (bok: flipX, góra/dół: celownik), klatki lecą od tyłu
              const fvx = (wGore || wDol) ? 0 : flipX, fvy = wGore ? -1 : wDol ? 1 : 0;
              const vxC = b.vx || 0, vyC = b.vy || 0, vC = Math.hypot(vxC, vyC) || 1;
              const cofaL = (vxC * fvx + vyC * fvy) / vC < -0.25;
              // v438 (Sal 03:20): cofanie bokiem z własnego arkusza (8 kl.); faza liczona w cyklach (1,33 cyklu/s = 8 kl./s przy 6 kl.), więc arkusz 8-klatkowy idzie tym samym krokiem
              const cofL = cofaL && !wGore && !wDol ? NOWY_BOH.ladowanieCofBok : null;
              const arkL = cofL || chodL;
              stanRys.ladChodCykl = (stanRys.ladChodCykl || 0) + dt * (8 / 6) * (cofaL && !cofL ? -1 : 1);
              const iC = ((Math.floor(stanRys.ladChodCykl * arkL.length) % arkL.length) + arkL.length) % arkL.length;
              texN = arkL[iC]; anchorYN = 286 / 320; yOff = 0; skewN *= 0.3;
              if (wGore || wDol) flipX = 1;
              const skCh = 1.0;   // v438: wszystkie arkusze chodu wycięte na tę samą wysokość postaci (ok. 84 px przy 1,0)
              skXMult = skCh * (1 + 0.015 * nal); skYMult = skCh;
              // v756 (Sal: „jak idzie, to miecz jest jaki był… postać jest inna trochę… ma taką obwódkę białą”): w ruchu ta sama postać i to samo czerniejące ostrze co w miejscu
              // v758: nogi z nowych rysunków, 18 klatek na dwa kroki; faza idzie za prawdziwą drogą (72 px na dwa kroki), więc stopy się nie ślizgają; cofanie to te same klatki od tyłu
              stanRys.ladKrok = (stanRys.ladKrok || 0) + dt * Math.max(0.35, Math.min(2.2, Math.hypot(vxC, vyC / 0.8) / (wGore || wDol ? 64 : 83))) * (cofaL ? -1 : 1);
              const vBokL = (wGore || wDol) && Math.abs(vxC) > Math.abs(vyC) * (stanRys.bokiemL ? 1.4 : 1.7); stanRys.bokiemL = vBokL; if (vBokL) { flipX = vxC < 0 ? -1 : 1; stanRys.ladBok = (stanRys.ladBok || 0) + dt * Math.max(0.35, Math.min(2.2, Math.abs(vxC) / 83)); }   // v803: jak w bloku
              if ((flowK = BOH_FLOW.ladujeIdzie(wGore && !vBokL, wDol && !vBokL, b.cios, vBokL ? stanRys.ladBok : stanRys.ladKrok))) skewN *= 0.5;
            } else if (b.idzie) {   // E0.5a (18 XII, Sal: „jeździ po mapie”): bez arkusza chodu: postać lekko podskakuje i kołysze się w rytm kroków (b.chod z walka.js)
              const fk = (b.chod || 0) * 0.8;
              yOff = 1 - Math.abs(Math.sin(fk)) * 2.4;
              skewN += Math.sin(fk) * 0.035;
            }
            if (!chodL && (flowK = BOH_FLOW.laduje(wGore, wDol, b.cios))) { yOff = 0; skewN *= 0.4; }
            if (Math.random() < dt * (10 + 18 * nal)) kurz(b.x + losuj(-14, 14), b.y + 2, losuj(0, TAU), 0.45 + 0.4 * nal, 0.4);
            if (nal > 0.35 && Math.random() < dt * (8 + 16 * nal) && iskryMiecza.length < 70) {
              iskryMiecza.push({ x: b.x + losuj(-16, 16), y: b.y - 4, vx: losuj(-38, 38), vy: losuj(-75, -35), t: 0, czas: losuj(0.18, 0.34), kol: nal >= 1 ? 0xff5a34 : 0xb02014 });
            }
          } else if (b.stan === 'cios' && b.cios && wGore && NOWY_BOH.comboGora1) {
            // Combo Góra (W) — 3 dedykowane 8-klatkowe arkusze od pleców (comboGora1 -> comboGora2 -> comboGora3; mocny -> comboGora3)
            const cA = b.cios, et = cA.mocny ? 3 : (cA.etap || 1);
            const ark = et === 1 ? NOWY_BOH.comboGora1 : (et === 2 && NOWY_BOH.comboGora2 ? NOWY_BOH.comboGora2 : (NOWY_BOH.comboGora3 || NOWY_BOH.comboGora1));
            const skG = et === 1 ? 1.1687 : et === 2 ? 1.2732 : 1.1302;
            texN = ark[indeksFazy(cA, ark.length)];
            flipX = 1; anchorYN = 286 / 320;
            skXMult = skG; skYMult = skG;
          } else if (b.stan === 'cios' && b.cios && wDol && NOWY_BOH.comboDol1) {
            // Combo Dół (S) — comboDol1 (4 kl.) -> comboDol2 (8 kl.) -> comboDol3 (8 kl. ciężki finisz w dół; mocny -> comboDol3)
            const cA = b.cios, et = cA.mocny ? 3 : (cA.etap || 1);
            const ark = et === 1 ? NOWY_BOH.comboDol1 : (et === 2 && NOWY_BOH.comboDol2 ? NOWY_BOH.comboDol2 : (NOWY_BOH.comboDol3 || NOWY_BOH.comboDol1));
            const skD = et >= 3 ? 1.1876 : 1.1302;
            texN = ark[indeksFazy(cA, ark.length)];
            flipX = 1; anchorYN = 286 / 320;
            skXMult = skD; skYMult = skD;
          } else if (b.stan === 'cios' && b.cios && (b.cios.mocny || b.cios.wyskok) && NOWY_BOH.combo5) {
            // Ciężki cios / finisz po ładowaniu na boki (bohater-nowy-combo-5.png, 8 kl., flipX L/P, bez kolizji z combo 1–4)
            const cA = b.cios;
            texN = NOWY_BOH.combo5[indeksFazy(cA, NOWY_BOH.combo5.length)];
            flipX = cX < -0.15 ? -1 : cX > 0.15 ? 1 : stanRys.kierX;
            anchorYN = 286 / 320;
            skXMult = 1.1442; skYMult = 1.1442;
          } else if (b.stan === 'cios' && b.cios && !b.cios.mocny && !wGore && !wDol && NOWY_BOH.combo1) {
            // Combo na boki (A/D z flipX): etap 1 -> combo1 (4 kl.), etap 2 -> combo2 (8 kl.), etap 3 -> combo4 (4 kl. finisz), etap >= 4 -> combo5 (8 kl.)
            const cA = b.cios, et = cA.etap || 1;
            let ark = NOWY_BOH.combo1, skC = 1.1528, aYC = 286 / 320;
            if (et === 2 && NOWY_BOH.combo2) { ark = NOWY_BOH.combo2; skC = 1.1302; aYC = 286 / 320; }   // W1a: nowy arkusz bokiem, stopy na 286/320, pełne ostrze w kl. 1–2
            else if (et === 3 && NOWY_BOH.combo4) { ark = NOWY_BOH.combo4; skC = 1.1302; aYC = 286 / 320; }
            else if (et >= 4 && NOWY_BOH.combo5) { ark = NOWY_BOH.combo5; skC = 1.1442; aYC = 286 / 320; }
            texN = ark[indeksFazy(cA, ark.length)];
            flipX = cX < -0.15 ? -1 : cX > 0.15 ? 1 : stanRys.kierX;
            skXMult = skC; skYMult = skC; anchorYN = aYC;
          } else if (!ladujeMocny && b.cios && (b.cios.wyskok || b.cios.mocny) && NOWY_BOH.atakWyskok) {
            // Atak 3 / mocny po puszczeniu: 8-klatkowe ciężkie cięcie z wyskoku (klatki 0–3 wyskok, klatka 4 uderzenie w ziemię, klatki 5–7 follow-through)
            const cA = b.cios, fz = cA.faza;
            let idxW = 0;
            if (fz === 'zamach') idxW = Math.min(3, Math.floor(Math.min(0.999, cA.t / Math.max(0.05, cA.czasZamachu || COMBO_CZASY.cios3Zamach)) * 4));
            else if (fz === 'ciecie') {
              // Po puszczeniu naładowanego mocnego ciosu: szybki przeskok przez 2->3->4 (pełny wyskok i uderzenie znad głowy!)
              const pC = Math.min(0.999, cA.t / Math.max(0.05, cA.czasCiecia || COMBO_CZASY.cios3Ciecie));
              idxW = cA.mocny ? (pC < 0.25 ? 2 : pC < 0.52 ? 3 : 4) : 4;
            } else {
              const pR = Math.min(0.999, cA.t / Math.max(0.05, cA.czasPowrotu || COMBO_CZASY.cios3Follow));
              idxW = pR < 0.45 ? 5 : pR < 0.82 ? 6 : 7;
            }
            texN = NOWY_BOH.atakWyskok[idxW];
            flipX = cX < -0.15 ? -1 : cX > 0.15 ? 1 : stanRys.kierX;
            skXMult = 1.2471; skYMult = 1.2471;
          } else if (!wGore && !wDol && NOWY_BOH.atakCiecie) {
            // Atak 1: 8-klatkowe szybkie szerokie cięcie poziome (klatki 0–2 zamach, klatki 3–4 aktywne cięcie, klatki 5–7 powrót)
            let idxC = 3;
            if (b.stan === 'doskok') {
              idxC = 3 + (Math.floor(czas * 16) % 2);
            } else {
              const cA = b.cios, fz = cA.faza;
              if (fz === 'zamach' || fz === 'laduje') idxC = Math.min(2, Math.floor(Math.min(0.999, cA.t / Math.max(0.04, cA.czasZamachu || 0.16)) * 3));
              else if (fz === 'ciecie') idxC = 3 + Math.min(1, Math.floor(Math.min(0.999, cA.t / Math.max(0.04, cA.czasCiecia || 0.13)) * 2));
              else {
                // Follow-through: trzyma końcową klatkę cięcia (5-6) przez 75% recovery, dopiero na końcu wraca do 7 (idle)
                const pR = Math.min(0.999, cA.t / Math.max(0.05, cA.czasPowrotu || 0.18));
                idxC = pR < 0.45 ? 5 : pR < 0.82 ? 6 : 7;
              }
            }
            texN = NOWY_BOH.atakCiecie[idxC];
            flipX = cX < -0.15 ? -1 : cX > 0.15 ? 1 : stanRys.kierX;
            skXMult = 1.1186; skYMult = 1.1186;
          } else if (NOWY_BOH.atakPrawo && NOWY_BOH.atakDol) {
            const arkA = wGore ? NOWY_BOH.atakGora : wDol ? NOWY_BOH.atakDol : NOWY_BOH.atakPrawo;
            const atakSkala = wGore ? 1.2260 : wDol ? 1.1604 : 1.1186;
            let idxA = 0;
            if (b.stan === 'doskok') {
              idxA = 2 + (Math.floor(czas * 14) % 3);
            } else {
              const cA = b.cios, fz = cA.faza;
              if (fz === 'zamach' || fz === 'laduje') idxA = Math.floor(Math.min(0.999, cA.t / Math.max(0.04, cA.czasZamachu || 0.12)) * 2);
              else if (fz === 'ciecie') idxA = 2 + Math.floor(Math.min(0.999, cA.t / Math.max(0.04, cA.czasCiecia || 0.10)) * 2);
              else idxA = 4 + Math.floor(Math.min(0.999, cA.t / Math.max(0.05, cA.czasPowrotu || 0.18)) * 2);
            }
            texN = arkA[Math.min(5, Math.max(0, idxA))];
            flipX = (wGore || wDol) ? 1 : (cX < -0.15 ? -1 : cX > 0.15 ? 1 : stanRys.kierX);
            skXMult = atakSkala; skYMult = atakSkala;
          } else if (b.stan === 'doskok') {
            texN = NOWY_BOH.atak[4 + (Math.floor(czas * 16) % 3)];
            flipX = -stanRys.kierX;
          } else {
            const cA = b.cios, fz = cA.faza;
            let idxA = 2;
            if (fz === 'zamach' || fz === 'laduje') idxA = 2 + Math.floor(Math.min(0.999, cA.t / Math.max(0.04, cA.czasZamachu || 0.12)) * 2);
            else if (fz === 'ciecie') idxA = 4 + Math.floor(Math.min(0.999, cA.t / Math.max(0.04, cA.czasCiecia || 0.10)) * 2);
            else idxA = 6 + Math.floor(Math.min(0.999, cA.t / Math.max(0.05, cA.czasPowrotu || 0.18)) * 2);
            texN = NOWY_BOH.atak[idxA];
            flipX = -stanRys.kierX;
          }
        } else if (ruszaSie && NOWY_BOH.bieg) {
          const vKr = dt > 0.0005 ? Math.min(420, Math.hypot(ddx, ddy / 0.8) / dt) : stanRys.vKrok || 0; stanRys.vKrok = (stanRys.vKrok || (b.biegnie ? 206 : 145)) + (vKr - (stanRys.vKrok || (b.biegnie ? 206 : 145))) * (1 - Math.exp(-dt * 12));
          stanRys.lustroSt = false; stanRys.biegFaza = (stanRys.biegFaza || 0) + dt * Math.max(3.2, stanRys.vKrok * 8 / (stanRys.miecz === 'w_dloni' && stanRys.kierG === 'b' ? 114 : 122));   // v798: z boku z mieczem w dłoni dwa kroki to 114 (zmierzone na filmie Sala)
            // v768 (Sal: „to chodzenie wygląda tragicznie”): nogi idą tak szybko, jak postać naprawdę się przesuwa; na filmie cały cykl (dwa kroki) to 122 piksele świata, więc stopa stoi w miejscu
          const chce = (b.vx || 0) !== 0 || (b.vy || 0) !== 0;   // v771: patrzy tam, gdzie prowadzi klawisz; dawniej drzewo albo skała, spychając go w bok, obracały go na chwilę plecami
          const mvx = chce ? b.vx || 0 : ddx * 60;
          const mvy = chce ? b.vy || 0 : ddy * 60;
          let arkB = NOWY_BOH.bieg, skB = 1.0;
          if (Math.abs(mvy) > Math.abs(mvx) * 0.9) {
            if (mvy < 0 && NOWY_BOH.biegGora) { arkB = NOWY_BOH.biegGora; flipX = 1; skB = 1.0690; }
            else if (mvy > 0 && NOWY_BOH.biegDol) { arkB = NOWY_BOH.biegDol; flipX = 1; skB = 1.0093; }
          } else {
            if (mvx < 0 && NOWY_BOH.biegLewo) { arkB = NOWY_BOH.biegLewo; flipX = 1; skB = 1.0433; }
            else if (mvx > 0 && NOWY_BOH.biegPrawo) { arkB = NOWY_BOH.biegPrawo; flipX = 1; skB = 1.0188; }
          }
          skXMult = skB; skYMult = skB;
          let bGora = arkB === NOWY_BOH.biegGora, bDol = arkB === NOWY_BOH.biegDol, hamuje = !b.idzie && !!stanRys.kierG; if (hamuje) { bGora = stanRys.kierG === 'g'; bDol = stanRys.kierG === 'd'; }   // v759: puszczony klawisz: hamuje twarzą tam, gdzie biegł, choć zepchnie go drzewo
          flowK = BOH_FLOW.bieg(bGora, bDol, stanRys.biegFaza, stanRys.miecz === 'w_dloni');
          { const kG = bGora ? 'g' : bDol ? 'd' : 'b'; if (stanRys.biegTik !== undefined && czas - stanRys.biegTik > 0.1) stanRys.kierP = null, stanRys.kierOd = czas; else if (kG !== stanRys.kierG) { stanRys.kierP = stanRys.kierG; stanRys.kierOd = czas; } stanRys.kierG = kG; stanRys.biegTik = czas; }
          if (flowK) flipX = bGora || bDol ? 1 : hamuje ? stanRys.kierX : mvx < 0 ? -1 : 1;
          texN = arkB[Math.floor(stanRys.biegFaza * arkB.length / 8) % arkB.length];
          yOff = -(0.5 - 0.5 * Math.cos((stanRys.biegFaza - 1) * Math.PI / 2)) * (b.biegnie ? 4.2 : 2.6);   // v561: najniżej, gdy stopa spada (klatki 1 i 5), najwyżej, gdy nogi się mijają
          if (flowK) yOff = 0;   // na filmie ciało unosi się samo
          stanRys.biegK = flowK ? [flowK, flipX] : null;
        } else {
          // audyt_v348 (01_Polana): zakotwiczony idle bez pływania stóp (klatka 0 na sztywno + subtelny oddech 1.4% na scaleY przy stopach 0.5, 244/256)
          texN = NOWY_BOH.idle[0];
          skYMult = 1 + 0.014 * Math.sin(czas * 2.4);
          yOff = 0;
          if (stanRys.kierP && stanRys.biegTik - stanRys.kierOd < 0.24) stanRys.kierG = stanRys.kierP;   // v759: ostatnie ułamki sekundy w bok to ześlizg po przeszkodzie, nie skręt
          stanRys.kierP = null; if (stanRys.miecz === 'schowany') { const kG = stanRys.kierG || 'd'; if ((flowK = BOH_FLOW.stoi(kG === 'g', kG === 'd', czas - (stanRys.biegTik || 0)))) { flipX = kG === 'b' ? stanRys.kierX : stanRys.lustroSt ? -1 : 1; oddechG = /^st/.test(flowK.k) ? 1 : skYMult; } }   // v759 (Sal: „przy każdej czynności taki sam”): stoi ta sama postać, która wyciąga miecz
          else { const gG = stanRys.kierG === 'g', dG = stanRys.kierG === 'd'; if ((flowK = BOH_FLOW.miecz(gG, dG, stanRys.mieczP))) { flipX = gG || dG ? 1 : stanRys.kierX; oddechG = stanRys.miecz === 'w_dloni' ? skYMult : 1; } else skYMult *= 1 - 0.035 * Math.min(1, stanRys.mieczP / 0.1); }
          const tSt = czas - stanRys.biegTik; if (stanRys.miecz === 'w_dloni' && stanRys.biegK && tSt < 0.3) { const st = tSt < 0.06 ? null : BOH_FLOW.staje(stanRys.kierG === 'g', stanRys.kierG === 'd', (tSt - 0.06) / 0.24); flowK = st || stanRys.biegK[0]; flipX = stanRys.biegK[1]; oddechG = 1; }   // v788 (Sal: „biegnie i się zatrzymuje, wygląda źle”): ostatni krok, wypad z mieczem i dopiero garda
             // v773 (Sal, nagranie 26 XII): przy zmianie kierunku między jednym a drugim klawiszem miecz na ułamek sekundy skakał do gardy
        }
        const kN = 104 / 256;
        if (!flowK && b.stan === 'cios' && b.cios && b.cios.faza !== 'laduje' && !(stanRys.szarza && czas - stanRys.szarza.od < 0.45)) {   // v633: trzy różne ciosy w każdą stronę i mocny znad głowy
          const kF = b.cios.kat || 0, cF = Math.cos(kF), sF = Math.sin(kF), pionF = Math.abs(sF) > 0.55 && Math.abs(sF) > Math.abs(cF) * 0.95;
          if ((flowK = BOH_FLOW.cios(pionF && sF < 0, pionF && sF > 0, b.cios, stanRys.zPlecow === b.cios))) { stanRys.kierG = pionF ? sF < 0 ? 'g' : 'd' : 'b'; flipX = pionF ? 1 : cF < -0.15 ? -1 : cF > 0.15 ? 1 : stanRys.kierX; yOff = 0; }
        }
        if (flowK) { skYMult = flowK.s / kN; skXMult = skYMult * (flowK.sx || 1); } if (oddechG !== 1) skYMult *= oddechG;
        bohS.texture = flowK ? flowK.t : texN; stanRys.flowK = flowK;
        bohS.anchor.set(flowK ? flowK.ax : 0.5, flowK ? flowK.ay : anchorYN);
        bohS.scale.set(kN * skXMult * flipX, kN * skYMult);
        // v561: waga ciała (cialo.js): pochylenie, przysiad i wypad doliczone do każdej klatki
        const spokojC = padaN || b.siedzi || b.wstajeZOgnia > 0 || b.wypala > 0 || b.stan === 'klatwa' || b.stan === 'wir';
        const cB = spokojC ? null : cialoBohatera(stanRys, b, dt, { bieg: ruszaSie && b.stan === 'wolny' && !b.blok, faza: stanRys.biegFaza || 0, vx: dt > 0.001 ? ddx / dt : 0, vy: dt > 0.001 ? ddy / dt : 0, czas, rana: stanRys.nowaRana || 0, zablokowal: stanRys.nowyBlok, sparowal: stanRys.noweParowanie });
        stanRys.nowaRana = 0; stanRys.nowyBlok = false; stanRys.noweParowanie = false;
        if (cB && flowK) { cB.skew *= 0.35; cB.sx = 1 + (cB.sx - 1) * 0.5; cB.sy = 1 + (cB.sy - 1) * 0.5; }   // v633: ciężar ciała jest już na filmie
        if (cB) { bohS.scale.set(kN * skXMult * flipX * cB.sx, kN * skYMult * cB.sy); skewN += cB.skew;
          if (cB.stopa && !b.wChacie && !b.brodzi) gra.zdarzenia.push({ typ: 'krok', kamien: naBrukuMiasta(b.x, b.y) || (GROBOWIEC && Math.abs(b.x - GROB_CX) < 240 && Math.abs(b.y - GROB_CY) < 160), biegnie: !!b.biegnie });   // v766: odgłos kroku razem z kurzem spod buta
          if (cB.stopa && !b.wChacie) kurz(b.x - Math.sign(ddx) * 6, b.y + 2, Math.atan2(-ddy, -ddx), b.biegnie ? 3 : 1, b.biegnie ? 0.85 : 0.5); }
        bohS.skew.set(skewN, 0); bohS.rotation = rotN;
        bohS.position.set(b.x + (ruszaSie || b.stan !== 'wolny' ? dj : 0) + (cB ? cB.x : 0), b.y + yOff + (cB ? cB.y : 0));
        if (filmK) { bohS.anchor.set(filmK.ax, filmK.ay); bohS.scale.set(filmK.k * filmK.lu, filmK.k); bohS.position.set(filmK.x, filmK.y); }
        bohS.zIndex = filmK && b.lawka ? b.y + (b.lawka.tyl ? ((b.siadP || 0) > 0.3 ? 84 : 0) : 42 * Math.min(1, (b.siadP || 0) * 6)) : zB + (b.lawka && (!b.lawka.tyl || qLawki > 0.96) ? (b.lawka.tyl ? 84 : 42) * Math.min(1, qLawki * 3) : 0); bohS.alpha = alfaB;   // v589: siedzi na kłodzie, a nie za nią (kłody zasłaniają tych, którzy stoją z tyłu)
        // tonowanie pod nocne światło Polany (nie wygląda na „wklejony” w bloku i w ruchu)
        // audyt_v348 (02_Bagno Paczka 2.5 #2–4): falowanie tataraku, poświata latarni, odbicia w wodzie, kręgi deszczu, błędne ogniki i zielona poświata kociołka
    if (sladyButowG) {   // Sal 18 XII 11:06: ślady butów (wyżej, przy warstwie śladów)
      const I = CHATA.izba, wIzbieChaty = b.x > I.x0 && b.x < I.x1 && b.y > I.y0 && b.y < I.y1 + 4;
      if (b.idzie && !b.spi && b.stan === 'wolny' && dd > 0.1 && dd < 45 && !wIzbieChaty) {
        sbDyst += dd;
        if (sbDyst >= SB.krok) {
          sbDyst -= SB.krok; sbStrona = -sbStrona;
          const ka = Math.atan2(ddy, ddx), bok = sbStrona * 5.5;
          if (!sladyBloto || !sladyBloto.stopa(b.x - Math.sin(ka) * bok, b.y + Math.cos(ka) * bok * 0.6, ddx, ddy, sbStrona, b.sprint ? 1.15 : 1)) sladyButow.push({ x: b.x - Math.sin(ka) * bok, y: b.y + Math.cos(ka) * bok * 0.6, kat: ka, t: 0 });
          if (sladyButow.length > SB.ile) sladyButow.shift();
        }
      }
      if (sladyBloto) sladyBloto.tik(dt);
      sladyButowG.clear();
      for (let i = sladyButow.length - 1; i >= 0; i--) {
        const s = sladyButow[i]; s.t += dt;
        if (s.t >= SB.czas) { sladyButow.splice(i, 1); continue; }
        const al = SB.alfa * Math.min(1, (1 - s.t / SB.czas) * 2), cx = Math.cos(s.kat) * 2.2, cy = Math.sin(s.kat) * 1.4;
        sladyButowG.beginFill(SB.kolor, al);
        const sw = SB.wielkosc * (s.w || 1);
        sladyButowG.drawEllipse(s.x - cx * 1.5, s.y - cy * 1.5, 4.4 * sw, 2.4 * sw);   // przód buta
        sladyButowG.drawEllipse(s.x + cx * 1.5, s.y + cy * 1.5, 3.2 * sw, 2.0 * sw);   // pięta
        sladyButowG.endFill();
      }
    }
    if (mokradlo) { mokradlo.tik(dt); if (mokradlo.odbicia) mokradlo.odbicia(dt); }
    for (const w of ruchomaWoda) w.sp.tilePosition.set(czas * w.vx, czas * w.vy);   // v497: subtelny prąd przesuwa dwa wzory w różnych kierunkach
    if (RYS.rekwizyty) {   // E0.3av: ruch rekwizytów, odbicia, kręgi, ślady i błyskawice tam, gdzie rozdział ma rekwizyty
      for (const t of bagnoTatarak) t.sp.skew.x = Math.sin(czas * 1.9 + t.faza) * 0.055;
      for (const l of bagnoLatarnie) {
        const pL = 0.88 + 0.12 * Math.sin(czas * 4.2 + l.faza) * Math.sin(czas * 1.7 + l.faza);
        l.bl.width = l.bl.height = 175 * pL; l.bl.alpha = 0.42 * pL;
      }
      for (const og of bagnoOgniki) {
        const ox = og.bx + Math.sin(czas * 0.55 + og.faza) * 38;
        const oy = og.by + Math.cos(czas * 0.42 + og.faza * 1.3) * 20 - 18 + Math.sin(czas * 1.6 + og.faza) * 6;
        const pO = 0.55 + 0.45 * Math.sin(czas * 2.1 + og.faza);
        og.bl.position.set(ox, oy); og.bl.alpha = 0.28 * pO; og.bl.width = og.bl.height = 46 + 18 * pO;
        og.rd.position.set(ox, oy); og.rd.alpha = 0.72 * pO;
      }
      if (bagnoWodaEfekty && !pomin(0)) {
        const dt = POL.dt2; bagnoWodaEfekty.clear(); bagnoPlamki.od();
        const fal = Math.sin(czas * 2.6);
        // Falujące odbicia pali pod chatą w wodzie
        for (const [px, py, dl] of RYS.rekwizyty.odbiciaPali) {
          for (let s = 0; s < 4; s++) {
            const wy = py + 5 + s * (dl / 4), wx = px + Math.sin(czas * 3.1 + s * 1.4 + px * 0.05) * 3.5;
            bagnoPlamki.d(wx, wy, 10 - s * 1.2, 3.2, 0x0b1214, 0.40 - s * 0.07);
          }
        }
        // Zielone falujące odbicie kociołka na wodzie pod pomostem
        if (false && CHATA_WIEDZMY && CHATA_WIEDZMY.kociol) {   // v484 (Sal 18 XII: „źle wklejone”): zielona plama pod pomostem wyglądała jak naklejka, wyłączona
          const kc = CHATA_WIEDZMY.kociol, pK = 0.75 + 0.25 * Math.sin(czas * 3.4);
          bagnoWodaEfekty.beginFill(0x48e070, 0.14 * pK);
          bagnoWodaEfekty.drawEllipse(kc.x + fal * 4, kc.y + 42, 46 * pK, 15 * pK);
          bagnoWodaEfekty.endFill();
          bagnoWodaEfekty.beginFill(0x78ff98, 0.10 * pK);
          bagnoWodaEfekty.drawEllipse(kc.x - fal * 3, kc.y + 52, 26 * pK, 8 * pK);
          bagnoWodaEfekty.endFill();
        }
        // Odbicia światła nowych latarni na pobliskiej wodzie
        for (const l of bagnoLatarnie) {
          odbicieOgnia(bagnoPlamki, l.lx, l.y + 14, 62, 15, 0.6, czas, l.faza, glebia);
        }
        for (const l of latarnieWOW) if (l.b.nadWoda > 1) odbicieOgnia(bagnoPlamki, l.b.x, l.b.nadWoda, 105, 17, 0.7 + 0.2 * Math.min(1, (gra.mroczek || 0) / 0.6), czas, l.f, glebia);   // v723: latarnia u okapu chaty wisi nad wodą (nadWoda: linia wody pod nią)
        const KW = klimat && KLIMAT.woda, mW = KW ? Math.min(1, (gra.mroczek || 0) / 0.5) * (1 - (gra.slonce || 0)) : 0;   // v845
        if (KW) { if (mokradlo) mokradlo.klimat((KW.olej ?? 1) * (0.55 + 0.45 * mW), (KW.mgla ?? 1) * mW * (1 - DZIEN.ile)); if (mW > 0.02) for (const o of KW.odbicia || []) if (Math.abs(o.x - kam.x) < 1100 && Math.abs(o.y - kam.y) < 800) odbicieSwiatla(bagnoPlamki, { ...o, moc: o.moc * mW * (1 - 0.7 * DZIEN.ile) }, czas, wodaPod); }
        bagnoPlamki.reszta();
        // Losowe kręgi od kropel deszczu na tafli wody + rzadkie bąble bagienne
        if (bagnoDeszczKregi.length < (KW ? 26 : 18) && Math.random() < dt * 14) {
          const rx = kam.x + (Math.random() - 0.5) * 900, ry = kam.y + (Math.random() - 0.5) * 560;
          if (naTafli(rx, ry)) bagnoDeszczKregi.push({ x: rx, y: ry, t: 0, czas: KW ? 1.5 + Math.random() * 1.1 : 0.55 + Math.random() * 0.35, r1: KW ? 13 + Math.random() * 11 : 9 + Math.random() * 8 });   // v845 (Sal): powolne kręgi
        }
        for (let i = bagnoDeszczKregi.length - 1; i >= 0; i--) {
          const k = bagnoDeszczKregi[i]; k.t += dt;
          if (k.t >= k.czas) { bagnoDeszczKregi.splice(i, 1); continue; }
          const q = k.t / k.czas, r = 2 + (k.r1 - 2) * q;
          bagnoWodaEfekty.lineStyle(KW ? 1 : 0.8, KW ? 0xa9bab2 : 0x87938c, (KW ? 0.34 : 0.17) * (1 - q));   // v485: kręgi deszczu mają być subtelnym stalowym błyskiem, nie jasną obwódką
          bagnoWodaEfekty.drawEllipse(k.x, k.y, r, r * PERSP); if (KW && q > 0.22) { bagnoWodaEfekty.lineStyle(0.8, 0x9fb0a8, 0.2 * (1 - q)); bagnoWodaEfekty.drawEllipse(k.x, k.y, r * 0.55, r * 0.55 * PERSP); }
          bagnoWodaEfekty.lineStyle(0);
        }
        if (bagnoBable.length < 6 && Math.random() < dt * 1.8) {
          const bx = kam.x + (Math.random() - 0.5) * 850, by = kam.y + (Math.random() - 0.5) * 520;
          if (glebia(bx, by) > 0.5 && naTafli(bx, by)) bagnoBable.push({ x: bx, y: by, t: 0, czas: 0.9 + Math.random() * 0.6 });
        }
        for (let i = bagnoBable.length - 1; i >= 0; i--) {
          const bb = bagnoBable[i]; bb.t += dt;
          if (bb.t >= bb.czas) { bagnoBable.splice(i, 1); continue; }
          const q = bb.t / bb.czas;
          if (q < 0.72) {
            const r = 1.5 + 3.2 * (q / 0.72);
            bagnoWodaEfekty.beginFill(0x527a60, 0.42); bagnoWodaEfekty.drawCircle(bb.x, bb.y, r); bagnoWodaEfekty.endFill();
            bagnoWodaEfekty.beginFill(0xb8e8cc, 0.5); bagnoWodaEfekty.drawCircle(bb.x - r * 0.3, bb.y - r * 0.3, r * 0.3); bagnoWodaEfekty.endFill();
          } else {
            const pq = (q - 0.72) / 0.28, r = 4 + 9 * pq;
            bagnoWodaEfekty.lineStyle(1.2, 0x8cc8a4, 0.38 * (1 - pq));
            bagnoWodaEfekty.drawEllipse(bb.x, bb.y, r, r * PERSP);
            bagnoWodaEfekty.lineStyle(0);
          }
        }
      }
      // Drobne ciemne rozpryski błota/wody spod stóp podczas biegu i uniku na Bagnie
      if ((b.idzie || b.stan === 'unik') && !b.wChacie && Math.random() < dt * (b.stan === 'unik' ? 28 : 13)) {
        const ka = b.stan === 'unik' ? (b.unikKat || 0) + Math.PI : Math.atan2(-(b.vy || 0), -(b.vx || 1));
        obloczek(b.x + losuj(-8, 8), b.y + 1, Math.cos(ka) * losuj(25, 65) + losuj(-15, 15), Math.sin(ka) * losuj(12, 32) - losuj(22, 48), 1.8, losuj(3.5, 6), losuj(0.22, 0.38), 0.62, 0x2a241a, false);
      }
      // audyt_v348 (02_Bagno Paczka 2.6 #1–3): kołysanie rzęsy, reagujące żaby, ślady butów w błocie + kroki (błoto vs deski), dalekie błyskawice
      for (const rz of bagnoRzesa) {
        rz.sp.y = rz.y0 + Math.sin(czas * 1.45 + rz.faza) * 1.8;
        rz.sp.rotation = rz.rot0 + Math.sin(czas * 1.1 + rz.faza) * 0.032;
      }
      for (const z of bagnoZaby) {
        if (z.stan === 'siedzi') {
          z.g.visible = true;
          z.g.scale.set(1, 0.94 + 0.06 * Math.sin(czas * 3.8 + z.faza));
          if (Math.hypot(b.x - z.x0, b.y - z.y0) < 105) {
            z.stan = 'skacze'; z.t = 0;
            gra.zdarzenia.push({ typ: 'probka', n: 'zaba-kumkanie', glos: 0.34, odstep: 3 });
          }
        } else if (z.stan === 'skacze') {
          z.t += dt; const q = Math.min(1, z.t / 0.42);
          const zx = z.x0 + (z.tx - z.x0) * q, zy = z.y0 + (z.ty - z.y0) * q;
          z.g.position.set(zx, zy - Math.sin(Math.PI * q) * 26); z.g.zIndex = zy; z.g.scale.set(1, 1);
          if (q >= 1) {
            z.stan = 'ukryta'; z.t = 0; z.g.visible = false;
            bagnoDeszczKregi.push({ x: z.tx, y: z.ty, t: 0, czas: 0.85, r1: 24 });
            bagnoDeszczKregi.push({ x: z.tx, y: z.ty, t: 0.12, czas: 0.95, r1: 34 });
            for (let k = 0; k < 4; k++) obloczek(z.tx + losuj(-6, 6), z.ty, losuj(-22, 22), losuj(-42, -18), 1.6, 3.2, 0.36, 0.65, 0x8eb8a8, false);
          }
        } else {
          z.t += dt;
          if (z.t > 22 && Math.hypot(b.x - z.x0, b.y - z.y0) > 220) {
            z.stan = 'siedzi'; z.g.position.set(z.x0, z.y0); z.g.zIndex = z.y0; z.g.visible = true;
          }
        }
      }
      // Ślady butów w błocie + dźwięk kroków zależny od podłoża (deski kładek/schodów vs błoto)
      if (b.idzie && !b.spi && b.stan === 'wolny' && dd > 0.1 && dd < 45) {
        bagnoKrokDyst += dd;
        if (bagnoKrokDyst >= 32) {
          bagnoKrokDyst -= 32;
          const odOdcB = (px, py, a, c) => {
            const dx = c.x - a.x, dy = c.y - a.y, l2 = dx * dx + dy * dy || 1;
            const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / l2));
            return Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
          };
          const naDeskach = wIzbieWiedzmy(b) || strefaChatyWiedzmy(b) || KLADKI.some(k => odOdcB(b.x, b.y, k.a, k.b) < k.szer + 4);
          gra.zdarzenia.push({ typ: 'krok_bagno', deski: naDeskach });
          if (!naDeskach) {
            const ka = Math.atan2(ddy, ddx);
            bagnoKrokStrona = -bagnoKrokStrona;
            const bok = bagnoKrokStrona * 5.5;
            bagnoSlady.push({ x: b.x - Math.sin(ka) * bok, y: b.y + Math.cos(ka) * bok * 0.6, kat: ka, t: 0, czas: 2.6 });
            if (bagnoSlady.length > 36) bagnoSlady.shift();
          }
        }
      }
      if (bagnoSladyG) {
        bagnoSladyG.clear();
        for (let i = bagnoSlady.length - 1; i >= 0; i--) {
          const s = bagnoSlady[i]; s.t += dt;
          if (s.t >= s.czas) { bagnoSlady.splice(i, 1); continue; }
          const al = 0.44 * (1 - s.t / s.czas);
          const cx = Math.cos(s.kat) * 2.2, cy = Math.sin(s.kat) * 1.4;
          bagnoSladyG.beginFill(0x0b0d08, al);
          bagnoSladyG.drawEllipse(s.x - cx, s.y - cy, 4.4, 2.4);
          bagnoSladyG.drawEllipse(s.x + cx, s.y + cy, 3.2, 2.0);
          bagnoSladyG.endFill();
        }
      }
      // Dalekie błyskawice co 20–40 s + opóźniony głuchy grzmot (1.2–1.8 s)
      bagnoBlyskZa -= dt;
      if (bagnoBlyskZa <= 0 && !lekko) {
        bagnoBlyskZa = 20 + Math.random() * 20;
        bagnoBlyskT = 0.36;
        gra.zdarzenia.push({ typ: 'probka', n: 'blyskawica-grzmot', glos: 0.48, odstep: 12, po: 1.2 + Math.random() * 0.6 });
      }
      if (bagnoBlyskT > 0) {
        bagnoBlyskT = Math.max(0, bagnoBlyskT - dt);
        const q = 1 - bagnoBlyskT / 0.36;
        const fl = q < 0.22 ? Math.sin((q / 0.22) * Math.PI) : q > 0.38 && q < 0.72 ? 0.55 * Math.sin(((q - 0.38) / 0.34) * Math.PI) : 0;
        if (bagnoWodaEfekty && fl > 0.02) {
          bagnoWodaEfekty.beginFill(0x9ec4e8, 0.14 * fl);
          bagnoWodaEfekty.drawRect(kam.x - vw, kam.y - vh, vw * 2, vh * 2);
          bagnoWodaEfekty.endFill();
        }
        bagnoBlyskG.clear();
        if (fl > 0.01) {
          bagnoBlyskG.beginFill(0xb8d4ff, 0.20 * fl);
          bagnoBlyskG.drawRect(0, 0, vw, vh);
          bagnoBlyskG.endFill();
        }
      } else {
        bagnoBlyskG.clear();
      }
      // Sporadyczne kumkanie żab w oddali
      if (Math.random() < dt * 0.065) gra.zdarzenia.push({ typ: 'probka', n: 'zaba-kumkanie', glos: 0.22, odstep: 14 });
    }
    // audyt_v348 (03_Jezioro #2–3): kołysanie trzcin, falujące odbicia drzew na tafli, gęsty deszcz na jeziorze i niska mgła wodna z paralaksą 1.14×
    if (TAFLA) {   // E0.3aq: jezioro powstaje tylko na mapie, która je ma (dziś Kurhan)
      const dJez = Math.hypot(kam.x - JEZ_SR.x, (kam.y - JEZ_SR.y) * 1.2), zKam = Math.max(0, Math.min(1, (2100 - dJez) / 500)); jezioroDeszcz.clear();
      if (zKam > 0) {
        for (const tr of trzcinyJeziora) if (tr.sp.visible) tr.sp.skew.x = Math.sin(czas * 1.9 + tr.faza) * 0.045;
        if (jezioroDeszczKregi.length < 26 && Math.random() < dt * 24) { const rx = kam.x + (Math.random() - 0.5) * 1500, ry = kam.y + (Math.random() - 0.5) * 900; if (odJeziora(rx, ry) > 16 && TAFLA.deska(rx, ry) < -8) jezioroDeszczKregi.push({ x: rx, y: ry, t: 0, czas: 0.52 + Math.random() * 0.34, r1: 10 + Math.random() * 9 }); }
        for (let i = jezioroDeszczKregi.length - 1; i >= 0; i--) { const k = jezioroDeszczKregi[i]; k.t += dt; if (k.t >= k.czas) { jezioroDeszczKregi.splice(i, 1); continue; } const q = k.t / k.czas, r = 2 + (k.r1 - 2) * q; jezioroDeszcz.lineStyle(1.15, 0xb6d0e4, 0.28 * (1 - q)); jezioroDeszcz.drawEllipse(k.x, k.y, r, r * PERSP); }
      }
      // niska mgła nad wodą: dryf wahadłem, gaśnie miękko ku brzegowi i z odległością kamery (v523)
      for (const m of jezioroMgla) { m.sp.visible = zKam > 0; if (!m.sp.visible) continue; const px = m.x0 + Math.sin(czas * m.v / 210 + m.faza) * 190 + (m.x0 - kam.x) * 0.1, py = m.y0 + Math.sin(czas * 0.6 + m.faza) * 10 + (m.y0 - kam.y) * 0.1, b = Math.max(0, Math.min(1, (odJeziora(px, py) + 50) / 130));
        m.sp.position.set(px, py); m.sp.alpha = (0.17 + 0.07 * Math.sin(czas * 0.45 + m.faza)) * (1 - Math.min(0.6, (gra.slonce || 0))) * b * b * (3 - 2 * b) * zKam; }
    }
    if (grobLatarnie.length) {
      const ncG = Math.max(0.35, (gra.mroczek || 0) / 0.8);
      for (const l of grobLatarnie) {
        const mL = 0.88 + 0.12 * Math.sin(czas * 8.4 + l.faza) * Math.sin(czas * 3.1 + l.faza);
        l.bl.width = l.bl.height = 165 * mL;
        l.bl.alpha = 0.56 * mL * ncG;
      }
    }
    for (const k of kominy) if (Math.hypot(k.x - kam.x, k.y - kam.y) < 1500 && Math.random() < dt * 2.1) obloczek(k.x + losuj(-5, 5), k.y, losuj(-20, -6), losuj(-36, -20), 5, losuj(24, 38), losuj(2, 3.2), 0.17, 0x8e8c88, false);   // v553: dym z kominów kuźni i piekarni
    if (miastoKoksownik) {
      const mk = miastoKoksownik, ncK = Math.max(0.4, (gra.mroczek || 0) / 0.8);
      const pul = 0.88 + 0.08 * Math.sin(czas * 9.5 + mk.faza) + 0.05 * Math.sin(czas * 15.2);
      mk.bl.width = mk.bl.height = 290 * pul;
      mk.bl.alpha = 0.62 * pul * ncK;
      if (Math.hypot(kam.x - mk.x, kam.y - mk.y) < 1200) {
        if (Math.random() < dt * 7.5) obloczek(mk.x + losuj(-12, 12), mk.y - 52, losuj(-18, -4), losuj(-72, -34), 1.4, 2.4, losuj(0.7, 1.3), 0.92, Math.random() < 0.5 ? 0xffb850 : 0xff7a28, true);
        if (Math.random() < dt * 3.8) obloczek(mk.x + losuj(-10, 10), mk.y - 62, losuj(-24, -8), losuj(-38, -18), 6, losuj(20, 30), losuj(1.4, 2.3), 0.20, 0x9e9c98, false);
      }
    }
    // v748 (Sal: „tu nie prześwituje”): kto stoi za rozbitą chatą, widzi ją bladą w całości, tak jak domy w mieście
    const zaDachem = (p, q) => q.lista.some(o => { const h = o.pelny.frame.height * o.scale.y; return h > 60 && p.y < o.zIndex && p.y > o.y + 26 && p.y - 100 < o.y + h && p.x > o.x - 20 && p.x < o.x + o.pelny.frame.width * o.scale.x + 20; });
    for (const q of wnetrzaWz) { if (Math.hypot(kam.x - q.x, kam.y - q.y) > 1600) continue;
      const cel = wWielokacie(b.x, b.y, q.w) || gra.wrogowie.some(e => e.stan !== 'martwy' && wWielokacie(e.x, e.y, q.w)) ? q.alfa : q.dom && zaDachem(b, q) ? Math.max(q.alfa, 0.4) : 1; if (q.wlasna != null) { if (q.a === q.wlasna) continue; q.a = q.wlasna; for (const s of q.lista) { s.alpha = q.a; s.visible = q.a > 0.01; const t = q.a === 1 ? s.pelny : s.waski; if (s.texture !== t) s.texture = t; } continue; }   // v587: dach chaty Polany gaśnie razem z wejściem do izby
      if (q.a === cel) continue;
      q.a += (cel - q.a) * Math.min(1, dt * 7); if (Math.abs(q.a - cel) < 0.01) q.a = cel; for (const s of q.lista) { s.alpha = Math.min(q.a, s.prz ?? 1); const t = s.alpha === 1 ? s.pelny : s.waski; if (s.texture !== t) s.texture = t; } for (const u of q.ognie) u.uMoc = (q.a - q.alfa) / (1 - q.alfa); }
    ulozSkosne(b); ulozKlody(b);
    przeswit.krok(dt, b, gra.wedr && !gra.wedr.nieMa ? [...gra.wrogowie, gra.wedr] : gra.wrogowie);
    if (zyweDrogi) zyweDrogi.krok(czas);
    if (zywaWoda) zywaWoda.tik(dt); if (zywaTafla) zywaTafla.tik(dt); for (const q of nurtyWz) q.tik(dt); for (const q of kolaWz) q.tik(dt);
    if (swieceNocy.length) { const n = gra.przygot && gra.przygot.noc === NOC_KURHANU && gra.przygot.lista.includes('swieca') ? gra.przygot.swieca : -1;   // v602
      swieceNocy.forEach((q, i) => { q.g.visible = q.s.visible = i === n; if (i !== n) return; const p = 0.86 + 0.14 * Math.sin(czas * 7.3) * Math.sin(czas * 3.1 + 1); q.f.scale.set(0.95 + 0.1 * Math.sin(czas * 5.7), p); q.f.rotation = 0.08 * Math.sin(czas * 2.3); q.s.width = q.s.height = 126 * p; q.s.alpha = 0.5 * p; }); }
    if (WODA) rysujCieniePodWoda(gra, czas, dt);   // v605
    if (sidlaG.length) { const l = gra.sidla || [];   // v604
      sidlaG.forEach((s, i) => { const q = l[i]; s.visible = !!q && q.noc === NOC_KURHANU; if (!s.visible) return; const z = q.zamkniete, w = gra.czas - q.t, tex = VT[z ? 'sidla-zamkniete' : 'sidla-otwarte'][0]; if (s.texture !== tex) s.texture = tex;
        s.anchor.set(104 / 240, z ? 112 / 150 : 78 / 150); s.position.set(q.x, q.y); s.zIndex = z ? q.y + 3 : q.y - 14; const k = z ? 1 + 0.35 * Math.max(0, 1 - w / 0.16) : 1; s.scale.set(0.27 / Math.sqrt(k), 0.27 * k); s.alpha = z ? Math.max(0.75, 1 - w * 0.05) : 1; }); }
    if (zywyOgien) zywyOgien.krok(czas, { L, P: Pr, G, D });
    const zgasl = (id) => !!id && !!gra.sekrety && gra.sekrety[id] === NOC_KURHANU;   // v569: runy ołtarza przygasają, gdy tej nocy już odpowiedziały
    if (zimneOpary) zimneOpary.krok(dt, czas, { L, P: Pr, G, D }, (0.7 + 0.3 * Math.min(1, (gra.mroczek || 0) / 0.6)) * (1 - 0.6 * (gra.slonce || 0)) * (1 - 0.6 * DZIEN.ile));
    if (znakiKlatwy) znakiKlatwy.krok(czas, { L, P: Pr, G, D }, 1 - 0.55 * (gra.slonce || 0), zgasl);
    for (const q of zarWz) { const cel = zgasl(q.sekret) ? 0.3 : 1; q.m = q.m == null ? cel : q.m + (cel - q.m) * Math.min(1, dt * 1.2); q.s.alpha = q.m * (0.8 + 0.16 * Math.sin(czas * 1.7 + q.f) + 0.04 * Math.sin(czas * 5.3 + q.f * 3)) * (1 - 0.45 * (gra.slonce || 0)) * (1 - 0.6 * DZIEN.ile); }
    if (zywaMgla) zywaMgla.krok(dt, czas, (0.6 + 0.4 * Math.min(1, (gra.mroczek || 0) / 0.6)) * (1 - 0.75 * (gra.slonce || 0)) * (1 - 0.5 * DZIEN.ile), { L, P: Pr, G, D }, b, gra.wrogowie);
    if (cmentarzSwiece.length || cmentarzMgla.length) {
      const bliskoXY = (x, y) => Math.hypot(kam.x - x, kam.y - y) < 1500;   // v552: było na sztywno od starego miejsca cmentarza
      const ncC = Math.max(0.45, (gra.mroczek || 0) / 0.8);
      for (const sw of cmentarzSwiece) {
        sw.bl.visible = bliskoXY(sw.bl.x, sw.bl.y);
        if (!sw.bl.visible) continue;
        const p = 0.84 + 0.16 * Math.sin(czas * 7.8 + sw.faza) * Math.sin(czas * 3.4 + sw.faza * 1.7);
        sw.bl.width = sw.bl.height = sw.r0 * p;
        sw.bl.alpha = 0.56 * p * ncC;
      }
      if (swiatloWrot) swiatloWrot.alpha = (zywyOgien ? 0.35 : 1) * (GROB_A3?.drzwiMoc ?? 1) * (0.46 + 0.09 * Math.sin(czas * 0.9) + 0.04 * Math.sin(czas * 3.7)) * (1 - Math.min(0.8, gra.slonce || 0));
      for (const m of cmentarzMgla) {
        m.sp.visible = bliskoXY(m.x0, m.y0);
        if (!m.sp.visible) continue;
        const Z = m.zakres || 240, dryf = ((czas * m.v + m.faza * 40) % Z) - Z / 2;
        m.sp.position.set(m.x0 + dryf, m.y0 + Math.sin(czas * 0.7 + m.faza) * 8);
        m.sp.alpha = (m.opary ? 0.34 + 0.08 * Math.sin(czas * 0.6 + m.faza) : m.gesta ? 0.17 + 0.05 * Math.sin(czas * 0.5 + m.faza) : 0.10 + 0.04 * Math.sin(czas * 0.5 + m.faza)) * (1 - Math.min(0.6, gra.slonce || 0));   // A3: opary z wrót gęstsze
      }
    }
    if (b.flash > 0) {
          bohS.tint = 0xff8080;
        } else {
          const nocM = 0.86 + 0.14 * Math.min(1, ogMoc * 1.4);
          const rN = Math.min(255, Math.round(zarR * nocM));
          const gN = Math.min(255, Math.round(zarG * nocM * 0.98));
          const bN = Math.min(255, Math.round(zarB * nocM * (0.96 - 0.08 * ogMoc)));
          const tn = !flowK && tonArkusza(NOWY_BOH, texN) || [1, 1, 1];   // v561: bieg i ciosy w tym samym odcieniu co postój
          bohS.tint = (Math.round(rN * tn[0]) << 16) | (Math.round(gN * tn[1]) << 8) | Math.round(bN * tn[2]);
        }
      } else {
        ustawPostac(bohS, kB, pz.sx, b.x + dj, b.y - podskok, lx, sy * (1 - 0.02 * krokG - ugiecie), obrot + kolys);
        if (b.stan === 'unik') {
          bohS.skew.set(0, 0); bohS.rotation = 0;
          bohS.position.set(b.x + dj, b.y + 4);
        }
        bohS.zIndex = zB; bohS.alpha = alfaB; bohS.tint = tint;
      }

      if (RYS.dymKlatwyOdRazu || gra.faza !== 'wstep' || gra.odkryte.includes('totem')) dymKlatwy(b, stanRys.kierX || pz.sx, gra.faza === 'walka' ? 1 : 0.35);   // poza walką (start z pełnym paskiem) tylko lekko; v188 (Antigravity): na polanie dopiero po dotknięciu totemu
    } else {
      bohG.clear(); rysujBohatera(bohG, b, gra, pz);
      bohG.position.set(b.x, b.y); bohG.skew.set(-lx, 0); bohG.scale.set(sxs, sy); bohG.rotation = obrot;
      bohG.zIndex = zB; bohG.alpha = alfaB; bohG.tint = tint;
    }
    const spiNaPoslaniu = !!(b.spi || b.wstajePosl > 0);
    {   // v683 (tester: „ciemna sylwetka zlewa się z drogą”): ta sama klatka dodana jaśniej na wierzch; ciemne płótno i skóra odcinają się od ziemi
      { // v788: gdy bohater przechodzi z jednego ruchu w drugi (bieg, stanie, siadanie, blok), poprzedni rysunek gaśnie w 0,1 s na nowym, zamiast przeskoczyć. Ciosów i przewrotów nie dotyczy
        const nK0 = stanRys.flowK ? stanRys.flowK.k || 'x' : 'film', nK = nK0, rodz = b.stan !== 'wolny' || !bohS.visible || b.flash > 0 ? null : (/^(st[bdg]|j[bdg]|br[bdg]|z[au][bdg]\d+|[swhf][bdg]\d+)/.exec(nK) || ['x'])[0].replace(/\d+/, m => /^z[au]/.test(nK) && +m > 23 ? +m > 29 ? 'r' : 's' : '') + (bohS.scale.x < 0 ? '-' : '+');
        const krokT = /^(st|br|j|[swx]|zm)[bdg]\d/.test(nK), oba = krokT && stanRys.krokP; stanRys.krokP = krokT; if (oba) stanRys.przen = null;   // v828 (Sal: „na 23:35 co to jest?”): ruszanie, stawanie i zwroty bez nakładania dwóch rysunków, bo głowy mijały się o pół szerokości i widać było dwie
        if (!oba && rodz && stanRys.rodzP && rodz !== stanRys.rodzP && stanRys.klP) { const q = stanRys.klP; bohPop.texture = q.t; bohPop.anchor.set(q.ax, q.ay); bohPop.scale.set(q.sx, q.sy); bohPop.skew.set(q.k, 0); stanRys.przen = { od: czas, dx: q.dx, dy: q.dy }; }
        const u = stanRys.przen && rodz ? 1 - (czas - stanRys.przen.od) / 0.1 : 0; if (u <= 0) stanRys.przen = null;
        bohPop.visible = u > 0; if (u > 0) { bohPop.position.set(b.x + stanRys.przen.dx, b.y + stanRys.przen.dy); bohPop.zIndex = bohS.zIndex + 0.004; bohPop.alpha = bohS.alpha * u * (2 - u); bohPop.tint = bohS.tint; }
        stanRys.rodzP = rodz; stanRys.klP = rodz ? { t: bohS.texture, ax: bohS.anchor.x, ay: bohS.anchor.y, sx: bohS.scale.x, sy: bohS.scale.y, k: bohS.skew.x, dx: bohS.x - b.x, dy: bohS.y - b.y } : null;
      }
      bohJas.visible = bohS.visible && !(b.flash > 0) && RYS_JASNOSC_BOH > 0;
      if (bohJas.visible) { bohJas.texture = bohS.texture; bohJas.anchor.copyFrom(bohS.anchor); bohJas.position.copyFrom(bohS.position); bohJas.scale.copyFrom(bohS.scale); bohJas.skew.copyFrom(bohS.skew); bohJas.rotation = bohS.rotation; bohJas.zIndex = bohS.zIndex + 0.01; bohJas.alpha = bohS.alpha * RYS_JASNOSC_BOH * (1 - 0.6 * Math.min(1, gra.slonce || 0)) * (1 - (KLIMAT?.bohOgien || 0) * przyOgniu(b)) * (1 - 0.5 * (klimat ? ileDnia(KLIMAT, gra.mroczek || 0) : 0)); bohJas.tint = bohS.tint; }
      // v747 (Sal: „ten miecz robi tego koloru i widzisz też wtedy, kiedy masz już załadowane”): żar na ostrzu; przy pełnym dochodzi drugie, świecące
      const fZ = stanRys.flowK, zK = bohS.visible && b.stan === 'cios' && fZ && fZ.k && fZ.t === bohS.texture && BOH_FLOW.zar && BOH_FLOW.zar[fZ.k], gor = zK ? BOH_FLOW.goraco(b.cios) : 0, pelneZ = gor > 0 && (b.cios.faza !== 'laduje' || (b.cios.naladowanie || 0) >= 1);
      ostrzeZar.visible = gor > 0.004; ostrzeBlask.visible = pelneZ && gor > 0.3;
      if (ostrzeZar.visible) { const r = zK.s / fZ.s; for (const s of [ostrzeZar, ostrzeBlask]) { s.texture = zK.t; s.anchor.set(zK.ax, zK.ay); s.position.copyFrom(bohS.position); s.scale.set(bohS.scale.x * r, bohS.scale.y * r); s.skew.copyFrom(bohS.skew); s.rotation = bohS.rotation; }
        ostrzeZar.zIndex = bohS.zIndex + 0.012; ostrzeBlask.zIndex = bohS.zIndex + 0.013; {   // v803 (Sal: „niech cały miecz się robi czerwonoczarny przy ładowaniu”): czerwień wchodzi razem z czernią i rośnie z ładowaniem, a przy pełnym rozbłyska (v754 trzymało do pełnego samą czerń)
            const lad = b.cios.faza === 'laduje' && (b.cios.naladowanie || 0) < 1, c = stanRys.zarSwiatlo = lad ? 0.2 + 0.42 * Math.min(1, b.cios.naladowanie || 0) : Math.min(1, (stanRys.zarSwiatlo ?? 1) + dt * 9), sw = Math.round(26 + 229 * c), n = Math.min(1, (b.cios.naladowanie || 0) / 0.4);
            ostrzeZar.tint = (sw << 16) | (sw << 8) | sw; ostrzeZar.alpha = bohS.alpha * (lad ? n * n * (3 - 2 * n) : gor); } ostrzeBlask.alpha = bohS.alpha * gor * (0.1 + 0.1 * Math.sin(czas * 13)); }
    }
    poswiata.visible = WARIANT_POSWIATY > 0 && !upadl && !spiNaPoslaniu && !bezB;
    if (poswiata.visible) { const mocP = (WARIANT_POSWIATY === 2 ? 1 : 0.8) * Math.min(1, gra.mroczek / 0.5) * (0.92 + 0.08 * Math.sin(czas * 2.3)); poswiata.position.set(b.x, b.y - 2); poswiata.width = 150; poswiata.height = 64; poswiata.alpha = mocP; }
    // audyt_v348 (01_Polana Paczka 2.5 #1 i #3 / 3.1): stabilny cień kontaktowy przy ziemi + dynamiczne wydłużanie od ognia (całkowicie ukryty podczas snu na posłaniu)
    bohCien.visible = !spiNaPoslaniu && !bezB;
    if (!spiNaPoslaniu && !bezB) {
      const baseW = NOWY_BOH.idle ? 48 : (kB ? Math.min(62, Math.max(40, kB.w * SKALA_B * 0.55)) : 40);
      const baseH = Math.max(15, baseW * 0.34);
      if (b.stan === 'unik') {
        const pU = Math.min(1, b.t / (b.unikCzas || BOHATER.unik.czas));
        const kulka = Math.sin(Math.PI * Math.min(1, pU / 0.85));
        bohCien.position.set(b.x, b.y + 2);
        bohCien.width = baseW * (1.02 - 0.14 * kulka);
        bohCien.height = baseH * (0.94 + 0.14 * kulka);
        bohCien.rotation = 0; bohCien.alpha = 0.88 + 0.08 * kulka;
      } else if (b.siedzi || b.wstajeZOgnia > 0 || b.wypala > 0) {
        bohCien.position.set(b.x, b.y + 2);
        bohCien.width = baseW * 1.14;
        bohCien.height = baseH * 1.06;
        bohCien.rotation = 0; bohCien.alpha = 0.92;
      } else if (b.blok) {
        const ugC = b.idzie ? (0.5 - 0.5 * Math.cos(b.krokGardy || 0)) : 0;
        bohCien.position.set(b.x, b.y + 1.5);
        bohCien.width = baseW * (1.04 + 0.06 * ugC);
        bohCien.height = baseH * 0.96;
        bohCien.rotation = 0; bohCien.alpha = 0.90;
      } else if (ogMoc > 0.06) {
        const dOg = Math.hypot(ogDx, ogDy) || 1, ux = ogDx / dOg, uy = ogDy / dOg;
        const wydl = 1 + 0.42 * ogMoc;
        bohCien.position.set(b.x + ux * 11 * ogMoc, b.y + 1 + uy * 5 * ogMoc);
        bohCien.width = baseW * wydl; bohCien.height = baseH * (0.95 + 0.12 * ogMoc);
        bohCien.rotation = Math.atan2(uy * 0.45, ux) * 0.25 * ogMoc;
        bohCien.alpha = 0.85 + 0.12 * ogMoc;
      } else {
        bohCien.position.set(b.x, b.y + 1); bohCien.width = baseW; bohCien.height = baseH; bohCien.rotation = 0; bohCien.alpha = 0.85;
      }
    }
    // Sal 18 XII 09:40 („ogólnie wywal ten mały cień pod nim”): bez plamy cienia pod bohaterem. Cień rzucany od ognia i pochodni zostaje.
    bohCien.visible = bohStyk.visible = false;
    // v849 (Sal: „bardzo wąski, miękki cień kontaktowy ściśle pod samymi stopami”): nie wraca duży owal; przy ogniu gaśnie, bo tam jest długi cień kierunkowy
    if (KLIMAT?.stopy && !upadl && !spiNaPoslaniu && !bezB && !b.siedzi && !b.brodzi) { bohCien.visible = true; bohCien.position.set(b.x, b.y - 0.5); bohCien.width = b.stan === 'unik' ? 40 : 52; bohCien.height = 15; bohCien.rotation = 0; bohCien.alpha = KLIMAT.stopy * (1 - 0.6 * Math.min(1, ogMoc));
      bohStyk.visible = true; bohStyk.position.set(b.x, b.y - 1); bohStyk.width = b.stan === 'unik' ? 30 : 42; bohStyk.height = 11; bohStyk.alpha = bohCien.alpha; }
    if (stanRys.klek && stanRys.klek[0] === czas) { const [, p, lu] = stanRys.klek; bohCien.visible = true; bohCien.position.set(b.x - 7 * lu, b.y - 5); bohCien.width = 92; bohCien.height = 34; bohCien.rotation = 0; bohCien.alpha = Math.min(1, p * 1.5); }   // v740 (Sal: „w powietrzu siedzi”): klęczący dotyka ziemi, więc płaszcz i kolano rzucają cień tuż pod sobą
    if (rysujEcha) rysujEcha(gra, czas, dt);   // v624
    if (rysujWybory) rysujWybory(gra, czas);   // v625
    skazaObraz.krok(dt, b, gra.skazaProg || 0, spiNaPoslaniu || bezB, Math.sign(bohS.scale.x) || 1); klatwaObraz.krok(dt); szarzaObraz.krok(dt, b); iskryOgnia.krok(dt, czas);   // v617, v618
    // ciepły blask, gdy ładuje mocny cios lub stoi w zasięgu ognia (audyt_v348 Paczka 2.5 #3)
    const sr = wSwiecie(0, -50);
    blaskBoh.position.set(sr.x, sr.y); blaskBoh.width = blaskBoh.height = pz.blask > 0.05 ? 150 : 120;
    const krwisty = b.cios && (b.cios.rodzaj === 'ciezki' || b.cios.rodzaj === 'szeroki') && pz.blask > 0.05;   // v754: cios z ładowania nie rozlewa już pomarańczowej łuny, tylko słaby krwisty odblask
    blaskBoh.tint = krwisty ? 0xc02a18 : 0xffffff;
    blaskBoh.alpha = (upadl || spiNaPoslaniu) ? 0 : Math.max(pz.blask * (krwisty ? 0.3 : 0.75), ogMoc * 0.24);
    // v252 + audyt_v348: animowany wir bagienny na podłożu (wir-bagienny-anim.png — 8 klatek w pętli + ciężki obrót, oddech skali ±3%, ciemny lej, bąble i płynny fade-in/fade-out)
    {
      const wr = stanRys.wir, k = wirSp;
      if (wr) {
        const wiek = czas - wr.od, czasTrw = wr.czas || WIR.trwa || 4.2;
        if (wiek >= czasTrw) {
          stanRys.wir = null;
          k.visible = false;
        } else {
          const fadeIn = Math.min(1, wiek / 0.25);
          const fadeOut = Math.min(1, (czasTrw - wiek) / 0.45);
          const alfaW = fadeIn * fadeOut;
          const oddech = 1 + 0.03 * Math.sin(wiek * 3.4);
          const wzrost = 0.78 + 0.22 * Math.sqrt(fadeIn);
          const animW = NOWY_BOH.wirAnim;
          if (animW && animW.length === 8) {
            // v730: jedna klatka z pianą, która się obraca; przeskakiwanie klatek przy obrocie szarpało. Otwarcie 0–3, zamknięcie 6–7
            const idxV = wiek < 0.24 ? Math.min(3, Math.floor(wiek / 0.06)) : czasTrw - wiek < 0.2 ? 7 : czasTrw - wiek < 0.42 ? 6 : 4;
            const tv = animW[idxV];
            k.obr.texture = tv;
            k.obr.anchor.set(0.5, 0.5);
            k.baza.visible = false;
            const sk = (wr.R * 1.05) / 256;   // v730: lej większy
            k.sp.scale.set(1, 0.64);
            k.obr.scale.set(sk, sk / 0.76);   // v730: rysunek jest spłaszczony do 0,76, więc najpierw koło, potem perspektywa; inaczej przy obrocie się chwiał
            if (k.maska) { k.maska.width = wr.R * 1.16; k.maska.height = wr.R * 0.78; }
            if (k.lej) { k.lej.width = wr.R * 0.34; k.lej.height = wr.R * 0.22; k.lej.alpha = 0.55; }
            wr.kat2 = (wr.kat2 || 0) - dt * (0.9 + 3.4 * Math.max(0, Math.min(1, 1 - (wiek - WIR.wciaga) / 0.8)));
            k.obr.rotation = wr.kat2;
            const ss = Math.max(0, Math.min(1, 1 - (wiek - WIR.wciaga) / 0.7)); wr.faza = (wr.faza || 0) + dt * (0.35 + 1.15 * ss);
            k.zew.forEach((s, j) => { const f = (wr.faza + j / 5) % 1, z = wr.R * ((0.38 + 0.69 * ss) * Math.pow(1 - f, 0.8) + 0.24) / 95; s.visible = true; s.texture = animW[4 + j % 2]; s.scale.set(z, z / 0.76); s.rotation = wr.kat2 * 0.8 + j * 1.9; s.alpha = Math.min(1, f * 3.2, (1 - f) * 2.5) * (0.4 + 0.35 * ss) * Math.min(1, wiek / 0.2); });
            const ft = wiek - WIR.wciaga; k.fala.visible = ft > 0 && ft < 0.5; if (k.fala.visible) { const q = ft / 0.5, z = wr.R * (0.3 + 1.0 * (1 - (1 - q) * (1 - q))) / 88; k.fala.texture = animW[1]; k.fala.scale.set(z, z / 0.76); k.fala.alpha = 0.95 * (1 - q) * (1 - q * 0.4); }
          } else {
            const tw = k.obr.texture;
            k.baza.visible = true;
            if (tw.valid) {
              const W = tw.width, H = tw.height, sk = (wr.R * 1.45) / W;
              k.sp.scale.set(1, H / W);
              k.baza.scale.set(sk * 1.06, sk * 1.06 * W / H);
              k.obr.scale.set(sk, sk * W / H);
              if (k.maska) { k.maska.width = W * sk * 1.02; k.maska.height = H * sk * 1.02; }
              if (k.lej) { k.lej.width = W * sk * 0.46; k.lej.height = H * sk * 0.44; }
            }
            const mocWciag = wiek < WIR.wciaga ? 1.55 : 1.0;
            wr.kat1 = (wr.kat1 || 0) - dt * 0.85 * mocWciag;
            wr.kat2 = (wr.kat2 || 0) - dt * 1.35 * mocWciag;
            k.baza.rotation = wr.kat1;
            k.obr.rotation = wr.kat2;
          }
          k.visible = true;
          k.position.set(wr.x, wr.y);
          k.scale.set(wzrost * oddech);
          k.alpha = alfaW * 0.92;
          // Bąbelki bagienne i delikatna mgiełka ściągane ku środkowi leja
          if (Math.random() < dt * (wiek < WIR.wciaga ? 26 : 12) * alfaW) {
            const a = Math.random() * TAU, d = wr.R * losuj(0.18, 0.72), x0 = wr.x + Math.cos(a) * d, y0 = wr.y + Math.sin(a) * d * PERSP;
            obloczek(x0, y0, (wr.x - x0) * 1.2 - Math.sin(a) * 68, (wr.y - y0) * 1.2 + Math.cos(a) * 34, 3.2, 1.4, losuj(0.55, 0.95), 0.55 * alfaW, Math.random() < 0.55 ? 0x2d4f32 : 0x7fd882, true);
          }
        }
      } else if (k.visible) {
        k.visible = false;
      }
    }
    // fioletowy żar przeklętej ręki: rośnie, gdy ją unosi, przy uderzeniu przechodzi w ziemię
    stanRys.fiolet = Math.max(0, stanRys.fiolet - dt * 2.5);
    blaskKlatwy.visible = false;   // plan naprawczy (Patryk 6 XII 23:21): bez fioletowego żaru ręki i poświaty przy ataku specjalnym
    if (b.stan === 'klatwa' && b.t < KLATWA.ladowanie) {
      const w = b.t / KLATWA.ladowanie, rk = gem ? wSwiecie(-pz.sx * 16, -68) : wSwiecie(-pz.sx * 10, -48);
      blaskKlatwy.position.set(rk.x, rk.y); blaskKlatwy.width = blaskKlatwy.height = 40 + 90 * w; blaskKlatwy.alpha = 0.35 + 0.55 * w;
    } else {
      blaskKlatwy.position.set(b.x, b.y - 10); blaskKlatwy.width = blaskKlatwy.height = 120 + 380 * stanRys.fiolet; blaskKlatwy.alpha = stanRys.fiolet;
    }
    // oddech w zimnej nocy: obłoczek przy każdym wydechu, gęstszy po walce
    const cykl = Math.floor(stanRys.oddech / TAU);
    if (cykl !== stanRys.cykl) {
      stanRys.cykl = cykl;
      if (!upadl && gra.mroczek > 0.3) { const u = gem ? wSwiecie(pz.sx * 8, -85) : wSwiecie(pz.sx * 9, -67); obloczek(u.x, u.y, pz.sx * 16, -8, 2, 9 + 7 * zad, 0.9, 0.1 + 0.25 * zad, 0xd8dde4, false); }
    }

    // powidoki uniku
    // (czas gry, więc w zwolnionym tempie i w pauzie powidoki stoją razem z grą)
    echa.clear();
    const sl = stanRys.slad, ost = sl[sl.length - 1];
    if (false && b.stan === 'unik' && (!ost || gra.czas - ost.t > 0.03)) {   // plan naprawczy (Patryk 6 XII): przewrót bez smug i ech w powietrzu
      sl.push(gem ? { x: bohS.x, y: bohS.y, t: gra.czas, tex: bohS.texture, ax: bohS.anchor.x, ay: bohS.anchor.y, sx: bohS.scale.x, sy: bohS.scale.y, skx: bohS.skew.x, rot: bohS.rotation } : { x: b.x, y: b.y, t: gra.czas });
    }
    while (sl.length && (gra.czas - sl[0].t > 0.16 || gra.czas < sl[0].t)) sl.shift();
    pulaEch.start();
    // v717 (pomysł „tusz i żar”, Sal 25 XII): za szarżującym zostają atramentowe powidoki z żarzącym się brzegiem; najstarszy gaśnie pierwszy
    { const T = stanRys.tusz || (stanRys.tusz = []), Z = stanRys.szarza, trwa = 0.55;
      if (gem && Z && czas - Z.od < 0.34 && bohS.visible) { const o = T[T.length - 1]; if (!o || o.nr !== Z.od || Math.hypot(b.x - o.bx, b.y - o.by) > 46) T.push({ nr: Z.od, kat: Z.kat, bx: b.x, by: b.y, x: bohS.x, y: bohS.y, t: gra.czas, tex: bohS.texture, ax: bohS.anchor.x, ay: bohS.anchor.y, sx: bohS.scale.x, sy: bohS.scale.y, skx: bohS.skew.x, rot: bohS.rotation, dym: 0 }); }
      while (T.length && (gra.czas - T[0].t > trwa || gra.czas < T[0].t)) T.shift();
      pulaZar.start(); pulaTusz.start(); echaZar.visible = echaTusz.visible = T.length > 0;
      for (const o of T) {
        if (Math.hypot(b.x - o.bx, b.y - o.by) < 16) continue;   // pod samym bohaterem niepotrzebny
        const q = (gra.czas - o.t) / trwa, al = 1 - q * q, cof = 18 * q, dx = -Math.cos(o.kat) * cof, dy = -Math.sin(o.kat) * cof * PERSP, br = 2.6 - 1.4 * q;
        const klad = (e, mx, my, alfa) => { e.texture = o.tex; e.anchor.set(o.ax, o.ay); e.position.set(o.x + dx + mx, o.y + dy + my); e.scale.set(o.sx, o.sy); e.skew.set(o.skx, 0); e.rotation = o.rot || 0; e.alpha = alfa; };
        for (const [mx, my] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) klad(pulaZar.wez(), mx * br, my * br, 0.4 * Math.pow(1 - q, 1.7));
        klad(pulaTusz.wez(), 0, 0, Math.min(0.96, 1.5 * al));
        if (o.dym < 3 && q > o.dym * 0.22) { o.dym++; obloczek(o.x + dx + losuj(-12, 12), o.y + dy - losuj(14, 62), dx * 1.2, losuj(-26, -8), 5, losuj(16, 26), losuj(0.35, 0.6), 0.42, 0x0a070a, false); }
      }
      pulaZar.koniec(); pulaTusz.koniec(); }
    for (const s of sl) {
      const al = 1 - (gra.czas - s.t) / 0.16;
      if (s.tex) { const e = pulaEch.wez(); e.texture = s.tex; e.anchor.set(s.ax, s.ay); e.position.set(s.x, s.y); e.scale.set(s.sx, s.sy); e.skew.set(s.skx, 0); e.rotation = s.rot || 0; e.alpha = 0.4 * al; }
      else { echa.lineStyle(0); echa.beginFill(0x9fb4cc, 0.22 * al); echa.drawEllipse(s.x, s.y - 40, 11, 30); echa.endFill(); }
    }
    pulaEch.koniec();

    // duch bohatera, gdy zasłania go chata
    duch.clear();
    let zasloniety = stanRys.bezDachu < 0.5 && b.y < CHATA.podstawa && (chataZaslania(b.x, b.y - 30) || chataZaslania(b.x, b.y - 60) || chataZaslania(b.x, b.y - 90));   // tułów na pikselach chaty, razem z kominem
    // Drzewo, które zasłania bohatera, samo przygasa, a bohater zostaje zwykły, jak za totemem
    // (Patryk, 24 XI 19:41: niebieski duch za drzewem „trochę słabo” wygląda). Przygasanie płynne, w około 0,2 s.
    // v195 (Antigravity, polana 4: za gęstym świerkiem nie widać ani bohatera, ani zapowiedzi ciosu bossa): to samo dla bossa
    // i dla stojących krzaków; liczą się bohater i żywi bossowie.
    const kryci = [b.stan !== 'upadl' && !bezB ? b : null, ...gra.wrogowie.filter(e => e.typ.boss && e.stan !== 'martwy')].filter(Boolean);
    // plan 6.1: korony i mury przygasają też nad zwykłymi potworami, żeby nie zasłaniały walki
    const wszyscy = gra.faza === 'walka' ? [...kryci, ...gra.wrogowie.filter(e => !e.typ.boss && e.stan !== 'martwy' && e.zycie > 0).slice(0, 40)] : kryci;
    if (gra.wnetrze) zasloniety = false;   // v842: w kościele i karczmie nie jest za domem, tylko w nim
    const kryciDomy = gra.wedr && !gra.wedr.nieMa ? [...wszyscy, gra.wedr] : wszyscy;   // v253: za domem przygasa też to, co zasłania wędrowca
    const zaslania = (sp, dy, dh, minW, lista = kryci, brzeg = 0.12) => lista.some(p => {
      if (!(dy > p.y && dy - p.y < dh)) return false;
      const w = Math.abs(sp.width), h = Math.abs(sp.height), ax = sp.scale.x < 0 ? 1 - sp.anchor.x : sp.anchor.x;
      const xL = sp.x - ax * w + w * brzeg, xR = sp.x - ax * w + w * (1 - brzeg), yT = sp.y - sp.anchor.y * h;
      return p.x > xL && p.x < xR && p.y - minW > yT;
    });
    const przygas = (sp, zaNim, cel0) => { const cel = zaNim ? cel0 : 1, a = sp.alpha; sp.alpha = Math.abs(cel - a) < 0.01 ? cel : a + (cel - a) * Math.min(1, dt * 10); };
    // v681: w gęstym lesie kilka przygaszonych drzew naraz razem zasłaniało bohatera całkiem. Im więcej ich przed nim, tym jaśniejsze każde, razem przepuszczają tyle, co jedno
    const przedB = !bezB && RYS.drzewaPrzygasaja ? drzewa.map((sp, i) => sp.visible && (sp.zaDrz || zaslania(sp, DRZEWA[i].y, (DRZEWA[i].hW || DRZEWA[i].h * 1.1), 50, [b], 0.03))) : [], ileB = przedB.filter(Boolean).length, celB = ileB > 1 ? 1 - Math.pow(0.58, 1 / ileB) : 0.42;
    smugiC.sufit = przedB.reduce((m, p, i) => p ? Math.min(m, drzewa[i].zIndex) : m, Infinity);   // v754
    for (let i = 0; i < drzewa.length; i++) { const cA = drzewa[i].celA = przedB[i] ? celB : 0.42; przygas(drzewa[i], przedB[i] || RYS.drzewaPrzygasaja && zaslania(drzewa[i], DRZEWA[i].y, (DRZEWA[i].hW || DRZEWA[i].h * 1.1), 50, wszyscy), cA); }   // W1a: mocniej i wcześniej (było 1.1 / 0.38); 18 XII (Sal: „za bardzo znikają te drzewa, praktycznie ich nie widać”): 0,24 → 0,55 → 0,42 (Sal 07:23: „trochę bardziej przygasić, ale nie za dużo”) i zasięg z powrotem 1,1   // v229: martwe drzewa Kurhanu nie przygasają (bez liści i tak widać bohatera między gałęziami; przygaszony pień dawał „stoi w drzewie”)
    for (const [sp, o] of ozdBlisko) if (o.stoi && !o.kepa && sp.visible) przygas(sp, zaslania(sp, o.y, 90, 20), 0.5);
    // Polana P3: drugie uginanie kęp (v348, ciągnęło skos w przeciwną stronę niż pętla wyżej i się z nią biło) usunięte; jedno uginanie w pętli ozdobyS
    const KURHAN_ZAN = ROZDZIAL.id === 'kurhan';
    const OKNO_MURU = ROZDZIAL.id === 'kurhan' ? [110, 340, 0.48] : [130, 290, 0.14];   // v841 (Sal: „za bardzo prześwitują te budynki i prawie nie widać”): mur i dom zostają widoczne tak jak chata na Polanie
    for (const [pl, bd] of budowle) {
      if (bd.rys === 'kopalnia') continue;   // v529 (Sal): bryła kopalni nie przygasa, bohater nie prześwituje przez wejście do szybu
      if (bd.podst) {   // v253 (Ati, zasada 4): przygasają tylko paski, które zasłaniają postać, z miękkim przejściem na boki (okno ok. 200 j.)
        const otw = zPodstawy(bd, 'otwarte');   // v556: pod otwartym domem zostaje ten sam malunek, więc można przygasić mocniej, a dom nie znika
        // v746 (Sal i Gork: dom cięty pionowymi pasami): dom z miasta blednie cały naraz, a nie oknem wokół postaci. Za domem albo w środku bohater widzi go jak cień, dla potworów i Wędrowca blednie do połowy
        if (bd.rys.startsWith('dom-') && !pl.paski.some(q => q.dach)) {
          const zakryty = p => zaMalunkiem(bd, p, pl) && pl.paski.some(q => p.y < q.z && p.y > q.gora + 30 && p.y - 110 < q.dol && p.x > q.x0 - 34 && p.x < q.x1 + 34), mojD = kryciDomy.includes(b) && zakryty(b), obcyD = !mojD && kryciDomy.some(zakryty), wDomu = pl.srodek && (wWielokacie(b.x, b.y, pl.srodek) || gra.wrogowie.some(e => e.stan !== 'martwy' && wWielokacie(e.x, e.y, pl.srodek)));   // v784: w środku front znika całkiem, a podłoga i tylne ściany zostają
          const sW = pl.sW !== undefined ? pl.sW : (pl.sW = saleWn.find(S => S.w.dom === bd.rys && S.lista.length) || null); if (sW && (sW.a > 0 || pl.sWbyl)) { pl.sWbyl = sW.a > 0; for (const q of pl.lista) q.alpha = 1 - Math.max(0, (sW.a - 0.25) / 0.75); continue; }   // v842
          for (const q of pl.paski) { const cel = wDomu ? (q.tyl ? 1 : 0.04) : mojD ? (q.tyl ? 0.22 : 0.42) : obcyD ? (q.tyl ? 0.15 : 0.5) : 1, a = q.sp.alpha; q.sp.alpha = Math.abs(cel - a) < 0.01 ? cel : a + (cel - a) * Math.min(1, dt * 7); }
          continue; }
        const dachBlednie = pl.paski.some(q => q.dach && kryciDomy.some(p => zaMalunkiem(bd, p, pl) && p.y < q.z && p.y > q.gora + 30 && p.y - 110 < q.dol && p.x > q.x0 - 30 && p.x < q.x1 + 30));   // v679: cały dach blednie naraz, nie okienko wokół postaci
        for (const q of pl.paski) { const mn = otw && !q.tyl ? 0.2 : 0.24;   // v654: było 0.42 i za murami miasta bohatera prawie nie było widać
          let cel = 1; if (q.dach) { cel = !dachBlednie ? 1 : KLIMAT?.dach || 0.2;   // v849 (Sal: „postać renderuje się NA dachu kuźni”): dach zostaje wyraźny nad bohaterem, prawie znikający wyglądał jak podłoga pod nogami
          const a = q.sp.alpha; q.sp.alpha = Math.abs(cel - a) < 0.01 ? cel : a + (cel - a) * Math.min(1, dt * 7); continue; }
          for (const p of kryciDomy) { if (!(p.y < q.z && p.y > q.gora - 120 && p.y - 110 < q.dol)) continue; const d = Math.abs((q.x0 + q.x1) / 2 - p.x), wp = Math.min(1, (p.y - q.gora + 120) / 150) * Math.min(1, (q.z - p.y) / 24); const [dA, dB, mP] = p === b ? OKNO_MURU : [45, 120, mn]; cel = Math.min(cel, 1 - wp * (1 - (d < dA ? mP : d < dB ? mP + (d - dA) / (dB - dA) * (1 - mP) : 1))); }   // v697 (Grok R5-01, R5-02): przy wąskim oknie bohater wyglądał, jakby stał na baszcie; szersze pokazuje ziemię, po której idzie
          q.cel = cel; if (KURHAN_ZAN) continue; const a = q.sp.alpha; q.sp.alpha = Math.abs(cel - a) < 0.01 ? cel : a + (cel - a) * Math.min(1, dt * 10);
        }
        if (KURHAN_ZAN) {   // v841 (Sal: „nie zostawało na krawędziach niedocięte”): sąsiednie paski blakną stopniowo, bez pionowej kreski przez wieżę i łuk bramy
          const L = pl.poX || (pl.poX = [pl.paski.filter(q => !q.dach && !q.tyl), pl.paski.filter(q => !q.dach && q.tyl)].map(l => l.sort((u, v) => u.x0 - v.x0)));
          for (const l of L) { for (let i = 1; i < l.length; i++) l[i].cel = Math.min(l[i].cel, l[i - 1].cel + 0.05 * Math.max(1, (l[i].x0 - l[i - 1].x0) / 22)); for (let i = l.length - 2; i >= 0; i--) l[i].cel = Math.min(l[i].cel, l[i + 1].cel + 0.05 * Math.max(1, (l[i + 1].x0 - l[i].x0) / 22)); }
          for (const l of L) for (const q of l) { const a = q.sp.alpha; q.sp.alpha = Math.abs(q.cel - a) < 0.01 ? q.cel : a + (q.cel - a) * Math.min(1, dt * 10); } }
        continue;
      }
      const z = !bd.lezy && zaslania(pl.ramka, bd.y, bd.szer * bd.h * 1.05, 40, kryciDomy); for (const sp of pl.lista) przygas(sp, z, 0.45);
    }   // v229 (Ati): leżący koń nie przygasa
    duchS.visible = false;
    // v741 (Sal i Gork, v27 o 14:14: „bohater całkowicie znika za potworami”): im więcej potworów stoi przed nim, tym mocniej jego sylwetka przebija przez tłum
    let przed = 0, tlok = 0; if (gra.wrogowie.length) for (const e of gra.wrogowie) { if (e.zycie <= 0 || e.stan === 'martwy' || e.typ.duch) continue; const dx = Math.abs(e.x - b.x), dy = e.y - b.y; if (dx < 140 && Math.abs(dy) < 110) tlok++; const sz = e.typ.ciezki || e.typ.boss ? 1.7 : 1; if (dy > 0 && dy < 62 * sz && dx < 40 * sz) przed += (1 - dx / (40 * sz)) * (1 - dy / (62 * sz)) * 2 * sz; }
    stanRys.fazaGry = gra.faza; stanRys.tlok = tlok; stanRys.wTlumie = (stanRys.wTlumie || 0) + (Math.min(1, przed) - (stanRys.wTlumie || 0)) * Math.min(1, dt * 8);
    duchS.alpha = zasloniety ? (duchS.szary ? 0.5 : 0.33) : 0.62 * stanRys.wTlumie; duchS.filters = zasloniety && duchS.szary || null; duchS.tint = zasloniety ? 0xffffff : 0xdfe6ee;   // za budynkiem płaska sylwetka, w tłumie jego własne kolory, żeby odkryte części się nie zmieniały
    if ((zasloniety || gem && stanRys.wTlumie > 0.12) && b.stan !== 'upadl' && !bezB) {
      if (gem && NOWY_BOH.idle) {
        duchS.visible = true; duchS.texture = bohS.texture; duchS.anchor.set(bohS.anchor.x, bohS.anchor.y);
        duchS.scale.set(bohS.scale.x, bohS.scale.y); duchS.skew.set(0, 0); duchS.rotation = bohS.rotation; duchS.position.set(bohS.x, bohS.y);
      } else if (gem) { duchS.visible = true; ustawPostac(duchS, kB, pz.sx, bohS.x, bohS.y, lx, sy, bohS.rotation); }
      else { rysujBohatera(duch, b, gra, pz); duch.position.set(b.x, b.y); duch.skew.set(-lx, 0); duch.scale.set(sxs, sy); }
    }
    duchZar.visible = duchS.visible && !zasloniety && ostrzeZar.visible; if (duchZar.visible) { duchZar.texture = ostrzeZar.texture; duchZar.tint = ostrzeZar.tint; duchZar.anchor.copyFrom(ostrzeZar.anchor); duchZar.position.copyFrom(ostrzeZar.position); duchZar.scale.copyFrom(ostrzeZar.scale); duchZar.rotation = ostrzeZar.rotation; duchZar.alpha = Math.min(1, duchS.alpha * 1.5) * ostrzeZar.alpha; }

    // smuga cięcia i garda
    smugi.clear(); smugiBlask.clear(); znaki.clear(); znakiZiemia.clear(); efUm.czysc(); vfxPuleSchowaj();
    if (plytaWz) { const { s, Q } = plytaWz, q = gra.kopiec ? Math.min(1, gra.kopiec.t / 1.8) : 0; s.visible = q < 1; s.position.set(Q.x + (gra.kopiec && q < 1 ? losuj(-1.5, 1.5) : 0), Q.y + Q.h * q * q);   // v562: płyta portalu z wzorca A4
      if (gra.kopiec && q < 1 && Math.random() < dt * 40) obloczek(Q.prog[0] + losuj(-50, 40), Q.prog[1] + losuj(-14, 10), losuj(-34, 34), losuj(-40, -12), 2.2, 4, 1.3, 0.7, 0xa09888, false); }
    if (plytaG.parent) {                                                  // v276: płyta kopca
      plytaG.clear(); const Pq = WEJSCIE_KOPCA.plyta, q = gra.kopiec ? Math.min(1, gra.kopiec.t / (kopiecOtw ? 1.2 : 2.5)) : 0;
      if (kopiecOtw && (q >= 1) !== kopiecOtwarty) {                    // v280: podmiana na otwarty kopiec, kurz zasłania przejście
        kopiecOtwarty = q >= 1; for (const sp of kopiecPl.lista) sp.visible = !kopiecOtwarty; for (const sp of kopiecOtw.lista) sp.visible = kopiecOtwarty;
        if (kopiecOtwarty) for (let i = 0; i < 70; i++) obloczek(losuj(Pq.x0 - 160, Pq.x1 + 160), losuj(Pq.y0 + 40, Pq.y1 + 90), losuj(-70, 70), losuj(-60, -10), losuj(2.5, 4), losuj(5, 9), 1.6, 0.85, 0xa09888, false);
      }
      if (plytaS) { const h = Pq.y1 - Pq.y0, drg = gra.kopiec && q < 1 ? losuj(-1.5, 1.5) : 0; plytaS.visible = q < 1; plytaS.position.set(Pq.x0 + drg, Pq.y0 + h * q * q);
        if (q < 1 && gra.kopiec && Math.random() < dt * 30) obloczek(losuj(Pq.x0, Pq.x1), Pq.y1 + 4, losuj(-30, 30), losuj(-40, -15), 2.2, 4, 1.2, 0.7, 0xa09888, false); }
      else if (q < 1) {
        const h = Pq.y1 - Pq.y0, top = Pq.y0 + h * q * q, drg = gra.kopiec && q < 1 ? losuj(-1.5, 1.5) : 0;
        plytaG.beginFill(0x45464d, 1); plytaG.lineStyle(4, 0x1c1c22, 1); plytaG.drawRect(Pq.x0 + drg, top, Pq.x1 - Pq.x0, Pq.y1 - top); plytaG.endFill();
        plytaG.lineStyle(2, 0x3a3c44, 0.9);
        for (const [x0, y0, x1, y1] of [[0.2, 0.15, 0.35, 0.6], [0.35, 0.6, 0.3, 0.95], [0.7, 0.1, 0.62, 0.45], [0.62, 0.45, 0.8, 0.8]]) {
          const a = Pq.y0 + h * y0, c = Pq.y0 + h * y1; if (c < top) continue;
          plytaG.moveTo(Pq.x0 + (Pq.x1 - Pq.x0) * x0 + drg, Math.max(top, a)); plytaG.lineTo(Pq.x0 + (Pq.x1 - Pq.x0) * x1 + drg, c);
        }
        const sx = (Pq.x0 + Pq.x1) / 2, sy = Pq.y0 + h * 0.5;   // znak jak na kamieniu: gwiazda wyryta w płycie
        if (sy > top) { plytaG.lineStyle(3, 0x7a5aa8, 0.85); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; plytaG.moveTo(sx - Math.cos(a) * 26, Math.max(top, sy - Math.sin(a) * 26)); plytaG.lineTo(sx + Math.cos(a) * 26, Math.max(top, sy + Math.sin(a) * 26)); } }
        plytaG.lineStyle(0);
        if (gra.kopiec && Math.random() < dt * 30) obloczek(losuj(Pq.x0, Pq.x1), Pq.y1 + 4, losuj(-30, 30), losuj(-40, -15), 2.2, 4, 1.2, 0.7, 0xa09888, false);
      }
    }
    if (gra.bohater.stan === 'doskok') {                                  // v280: smuga obrotu Doskoku na ziemi
      const U = UMIEJETNOSCI.doskok, b = gra.bohater, q = (b.t - U.przysiad - U.lot) / U.obrot;
      if (q > 0 && q < 1) efUm.obrot(b, q, U.krag);   // v681: sierp ostrza zamiast równej kreski
    }
    for (let i = widma.length - 1; i >= 0; i--) {                        // v274: widmowe ostrze leci 0,3 s, ogon gaśnie za nim
      const wd = widma[i]; wd.t += dt; const q = wd.t / 0.3; if (q >= 1.4) { widma.splice(i, 1); continue; }
      const ux = Math.cos(wd.kat), uy = Math.sin(wd.kat), g = Math.min(1, q) * wd.dl, o = Math.max(0, q - 0.4) * wd.dl, al = q < 1 ? 1 : 1 - (q - 1) / 0.4;
      znakiZiemia.lineStyle(26, 0xf0c860, 0.22 * al); znakiZiemia.moveTo(wd.x + ux * o, wd.y + uy * o); znakiZiemia.lineTo(wd.x + ux * g, wd.y + uy * g);
      znakiZiemia.lineStyle(8, 0xfff4d8, 0.8 * al); znakiZiemia.moveTo(wd.x + ux * o, wd.y + uy * o); znakiZiemia.lineTo(wd.x + ux * g, wd.y + uy * g); znakiZiemia.lineStyle(0);
    }
    if (gra.ogien != null && (gra.faza === 'walka' || gra.faza === 'przerwa')) {   // v219 (Ati): ciepły krąg blasku na ziemi, kurczy się z paliwem
      const os = oslonaOgnia(gra);
      if (os.s > 0.02) {
        const pul = 0.75 + 0.25 * Math.sin(czasRys * 2.3), a = (0.22 + 0.25 * os.s) * pul;   // v221: wyraźniej (było 0.1 + 0.12)
        znakiZiemia.lineStyle(0); znakiZiemia.beginFill(0xff8a30, a * 0.12); znakiZiemia.drawEllipse(OGNISKO.x, OGNISKO.y, os.r, os.r * PERSP); znakiZiemia.endFill();
        znakiZiemia.lineStyle(16, 0xff8a30, a * 0.35); znakiZiemia.drawEllipse(OGNISKO.x, OGNISKO.y, os.r, os.r * PERSP);
        znakiZiemia.lineStyle(3, 0xffb060, a); znakiZiemia.drawEllipse(OGNISKO.x, OGNISKO.y, os.r, os.r * PERSP); znakiZiemia.lineStyle(0);
      }
    }
    if (gra.kaluze) for (const k of gra.kaluze) {                          // v191: kałuże wiedźmy: zapowiedź, potem trujące błoto
      if (k.t < 0) continue;
      // v195 (Patryk, bagno 4: „neonowe kręgi”): mętna maź z miękkim brzegiem zamiast jasnej obwódki; zapowiedź to ciemniejąca plama
      const Z = znakiZiemia, el = (sk, kol, al, dx = 0, dy = 0) => { Z.beginFill(kol, al); Z.drawEllipse(k.x + dx, k.y + dy, k.r * sk, k.r * PERSP * sk); Z.endFill(); };
      if (k.wosk) {                                                        // krypta: rozlany wosk Woskowego (blady, gorący środek, zastyga pod koniec)
        const z = k.t - k.zap, a = k.t < k.zap ? k.t / k.zap : Math.min(1, (k.trwa - z) / 0.8), go = k.t < k.zap ? 1 : Math.max(0, 1 - z / k.trwa);
        for (const [sk, al] of [[1.05, 0.08], [0.95, 0.1], [0.82, 0.12]]) el(sk, 0xb8a77e, al * a, Math.sin(k.x) * 4, 0);   // miękki, nierówny brzeg
        el(0.7, 0xd8c79c, 0.16 * a, -3, -1); el(0.45, 0xff9c40, 0.2 * a * go, -4, -2); el(0.22, 0xffe0a0, 0.25 * a * go, -6, -3);
        continue;
      }
      if (k.zyje) { const z = k.t - k.zap, a = Math.min(1, z / 0.2) * Math.min(1, (k.trwa - z) / 0.6);   // v667: samą maź rysuje ostrzezenia.js, tu zostają pęcherze
        for (let i = 0; i < 5; i++) { const f = (czas * 0.8 + i * 0.29 + k.x * 0.01) % 1, bx = k.x + Math.sin(i * 2.3 + k.y) * k.r * 0.55, by = k.y + Math.cos(i * 1.7 + k.x) * k.r * PERSP * 0.5;
          Z.lineStyle(1.2, 0xc8dc7c, 0.7 * a * (1 - f)); Z.beginFill(0x5a7426, 0.45 * a * (1 - f)); Z.drawCircle(bx, by, 1.5 + 4 * f); Z.endFill(); }
        Z.lineStyle(0); }
    }
    {                                                                    // kółko kondycji przy głowie (27 XI 19:11, Przemek: „kondycja powinna być bardziej czytelna”)
      const b = gra.bohater, f = Math.max(0, Math.min(1, b.sila / BOHATER.sila)), malo = b.sila < kosztUniku(gra, b);
      stanRys.tchuPelny = f >= 0.995 && !malo ? (stanRys.tchuPelny || 0) + dt : 0;
      stanRys.tchuAlfa = ogr((stanRys.tchuAlfa || 0) + (stanRys.tchuPelny > 0.7 || b.stan === 'upadl' || b.spi || b.wChacie ? -dt * 3 : dt * 6), 0, 1);
      stanRys.brakTchu = Math.max(0, (stanRys.brakTchu || 0) - dt * 2.5);
      const puls = stanRys.brakTchu, a = stanRys.tchuAlfa * Math.max(malo ? 1 : 0.2 + 0.8 * (1 - f), puls);   // im mniej kondycji, tym wyraźniejsze (Przemek, 19:20)
      if (a > 0.01) {
        const x = b.x + 30, y = b.y - 92, r = 10 + 4 * puls;
        znaki.lineStyle(5, 0x000000, 0.5 * a); znaki.drawCircle(x, y, r);
        const kol = malo ? 0xe04030 : 0xe8c060;
        if (f > 0.01) { znaki.lineStyle(3.5, puls > 0 ? 0xff5030 : kol, (0.85 + 0.15 * puls) * a); znaki.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + f * TAU); }
        if (puls > 0) { znaki.lineStyle(2, 0xff5030, puls * a); znaki.drawCircle(x, y, r + 6 + (1 - puls) * 10); }
        znaki.lineStyle(0);
      }
    }
    if (b.rzut && b.rzut.id === 'grad' && !b.rzut.puszczony && b.stan === 'wolny') { const q = Math.min(1, b.rzut.t / b.rzut.wypusc), s = Math.cos(b.rzut.kat) < 0 ? -1 : 1; if (q > 0.25) efUm.wDloni(b.x - s * (20 + 14 * q), b.y - 66 - 12 * q, s, (q - 0.25) / 0.75); }   // v730: widmowe noże zapalają się między palcami w zamachu
    for (const r of gra.lecace || []) {                                  // v262: bomba (łukiem, lont iskrzy) i noże (lecą ostrzem naprzód)
      efUm.pocisk(smugi, r, czas);   // v681: garnek z lontem i prawdziwa klinga
    }
    // v718: nóż z Gradu, który przestał lecieć, wbija się w ziemię tam, gdzie był
    { const L = (gra.lecace || []).filter(r => r.widmo), M = stanRys.nozeGradu || (stanRys.nozeGradu = []); for (const r of M) if (!L.includes(r) && !gra.wrogowie.some(e => e.typ.duch && Math.hypot(e.x - r.x, e.y - r.y) < 20)) efUm.wbity(r.x + Math.cos(r.kat) * losuj(14, 34), r.y + Math.sin(r.kat) * losuj(8, 20) + losuj(-6, 10), r.kat, r.z || 40); stanRys.nozeGradu = L; }
    efUm.krok(dt); smugiC.krok(dt);
    if (stanRys.pulaGus) stanRys.pulaGus.start();
    rysujNici(gra, dt); rysujFaleZiemi(gra);
    for (const p of gra.pociski || []) {                                 // kule wiedźmy: od v741 karmazynowe, bo fiolet to magia bohatera (Sal i Gork, v27): poświata, jasne jądro, krótki ogon
      if (p.noz) {                                                       // v270: nóż wędrowca, jak noże bohatera, ale ciemniejszy
        const y = p.y - p.z, d = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / d, uy = p.vy / d * PERSP;
        smugi.lineStyle(0); smugi.beginFill(0x000000, 0.3); smugi.drawEllipse(p.x, p.y, 8, 3.5); smugi.endFill();
        smugi.lineStyle(2, 0xffd0a0, 0.3); smugi.moveTo(p.x - ux * 60, y - uy * 60); smugi.lineTo(p.x - ux * 16, y - uy * 16);
        smugi.lineStyle(4.5, 0xd0d4de, 1); smugi.moveTo(p.x - ux * 5, y - uy * 5); smugi.lineTo(p.x + ux * 22, y + uy * 22);
        smugi.lineStyle(5, 0x2a1810, 1); smugi.moveTo(p.x - ux * 16, y - uy * 16); smugi.lineTo(p.x - ux * 5, y - uy * 5);
        smugi.lineStyle(0); continue;
      }
      const y = p.y - p.z, d = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / d, uy = p.vy / d, puls = 1 + 0.15 * Math.sin(czas * 30 + p.t * 7);
      if (p.gus && NOWY_BOH.guslarzPocisk) {   // v467: zielony ognik z arkusza Sala, głową w stronę lotu
        if (!stanRys.pulaGus) stanRys.pulaGus = pula(smugi.parent, () => { const o = new P.Sprite(); o.blendMode = P.BLEND_MODES.NORMAL; return o; });
        const T = NOWY_BOH.guslarzPocisk, o = stanRys.pulaGus.wez();
        o.texture = T[Math.floor(czas * 14 + p.t * 3) % T.length]; o.anchor.set(0.82, 0.4); o.position.set(p.x, y);
        o.rotation = Math.atan2(uy * PERSP, ux); const sk = (p.odbita ? 96 : 78) / 320; o.scale.set(sk, sk); o.zIndex = 1e6; o.alpha = p.odbita ? 1 : 0.82; o.tint = p.odbita ? 0xffffff : 0x9aa890;   // v468 (Sal: wpasować w otoczenie): ciemniej, mniejszy, przygaszony
        smugi.lineStyle(0); smugi.beginFill(0x000000, 0.22); smugi.drawEllipse(p.x, p.y, 10, 4); smugi.endFill();
        continue; }
      if (p.gus) {   // v465 (do poprawy: Guślarz ma inny pocisk niż fioletowa kula wiedźmy): blady, zielonkawy ognik zgnilizny z dymnym ogonem, bez piorunów
        smugi.lineStyle(0);
        for (let i = 7; i >= 1; i--) { const w = Math.sin(czas * 12 + i * 1.3) * 3; smugi.beginFill(i > 3 ? 0x2a3420 : 0x5f8a44, 0.07 * (8 - i)); smugi.drawCircle(p.x - ux * i * 8 - uy * w, y - uy * i * 8 * PERSP + ux * w, p.promien * (1.15 - i * 0.09)); smugi.endFill(); }
        smugi.beginFill(0x4f7a3a, 0.32); smugi.drawCircle(p.x, y, p.promien * 1.5 * puls); smugi.endFill();
        smugi.beginFill(0xb8d88a, 0.8); smugi.drawCircle(p.x, y, p.promien * 0.8 * puls); smugi.endFill();
        smugi.beginFill(0xf0f4dc, 0.95); smugi.drawCircle(p.x, y, p.promien * 0.35); smugi.endFill();
        continue; }
      smugi.lineStyle(0);
      for (let i = 4; i >= 1; i--) { smugi.beginFill(0xff3050, 0.13 * (5 - i)); smugi.drawCircle(p.x - ux * i * 9, y - uy * i * 9 * PERSP, p.promien * (1 - i * 0.15)); smugi.endFill(); }
      smugi.beginFill(0xc01030, 0.4); smugi.drawCircle(p.x, y, p.promien * 1.6 * puls); smugi.endFill();
      smugi.beginFill(0xff5a60, 0.9); smugi.drawCircle(p.x, y, p.promien * 0.85 * puls); smugi.endFill();
      smugi.beginFill(0xfff0e4, 0.95); smugi.drawCircle(p.x, y, p.promien * 0.4); smugi.endFill();
      for (let j = 0; j < 4; j++) {                                      // trzaskające pioruny wokół kuli, jak w filmie wiedźmy
        const a0 = Math.random() * TAU, n = 4, r0 = p.promien * 0.6, r1 = p.promien * (1.8 + Math.random() * 1.2);
        smugi.lineStyle(j ? 1.2 : 2, j ? 0xff9a8a : 0xffffff, 0.9);
        smugi.moveTo(p.x + Math.cos(a0) * r0, y + Math.sin(a0) * r0);
        for (let k = 1; k <= n; k++) { const r = r0 + (r1 - r0) * k / n, a = a0 + (Math.random() - 0.5) * 0.9; smugi.lineTo(p.x + Math.cos(a) * r, y + Math.sin(a) * r); }
      }
      smugi.lineStyle(0);
      for (let i = 1; i <= 5; i++) { smugi.beginFill(0x2c0a12, 0.18 * (6 - i) / 5); smugi.drawCircle(p.x - ux * i * 15 + Math.sin(p.t * 20 + i) * 3, y - uy * i * 15 * PERSP - i * 2, p.promien * (0.5 + i * 0.18)); smugi.endFill(); }   // ciemny dym za kulą
      znakiZiemia.lineStyle(0); znakiZiemia.beginFill(0x000000, 0.25); znakiZiemia.drawEllipse(p.x, p.y, p.promien, p.promien * PERSP); znakiZiemia.endFill();
    }
    if (stanRys.pulaGus) stanRys.pulaGus.koniec();
    ostrzezenia.klatka(gra, czas, dt); for (const k of kregi) k.visible = false; kregiUzyte = 0; czasRys = czas; ruszBlyski(dt); ruszVfx(dt);
    { const bb = gra.bohater; if (bb && bb.stan === 'doskok' && stanRys.stanVfx !== 'doskok' && bb.doskok) { efUm.skok(bb, Math.atan2(bb.doskok.vy, bb.doskok.vx)); vfx('vfx-kurz-uniku-anim', bb.x, bb.y - 4, { szer: 150, czas: 0.4, add: false, alfa: 0.7, ziemia: true }); } if (bb) stanRys.stanVfx = bb.stan; }   // plan naprawczy: szarża Berserka
    ruszKruki(dt, gra); ruszZycie(dt, gra);
    // Smuga z filmu (30 XI, Patryk z nagraniem: „jak tniesz (…) nie zgrywają się te efekty z ruchem”). Film cięcia jest zawsze bokiem:
    // ostrze idzie zza pleców, dołem przed nogami, i w jednej-dwóch klatkach staje wyprostowane na wysokości piersi.
    // Stara smuga szła po ziemi wokół kąta cięcia, więc przy cięciu w górę czy w dół rozjeżdżała się z ostrzem z filmu.
    // Teraz idzie po tej samej elipsie co czubek ostrza w klatkach (zmierzone w obu filmach, miecz i dwuręczny: z tyłu ok. (-120, -75),
    // z przodu (162, -95) pikseli klatki od stóp) i w tym samym tempie: głowa smugi dochodzi do przodu w pierwszych 18% cięcia.
    // v198 (Antigravity: „fioletowo-czarne smugi klątwy wciągają się w ostrze”): przy ładowaniu mocnego ciosu dym klątwy płynie do miecza
    // plan naprawczy (Patryk 6 XII 23:21): ładowanie bez fioletowych iskier, poświaty, kręgu run i wiru — usunięte całkiem
    // smugi: krążą spiralą do ostrza i zostawiają gasnący ogon; przy ostrzu miękka poświata rośnie z naładowaniem
    smugiKl.clear();
    { const lad = b.stan === 'cios' && b.cios && b.cios.faza === 'laduje' && pz;
      for (let i = smugiKlL.length - 1; i >= 0; i--) {
        const m = smugiKlL[i]; m.t += dt; const q = Math.min(1, m.t / m.czas);
        if (lad) { m.cel.x = b.x - pz.sx * 26; m.cel.y = b.y - 78; }
        const rr = m.r * (1 - q * q), aa = m.a + q * 2.2;
        m.x = m.cel.x + Math.cos(aa) * rr; m.y = m.cel.y + Math.sin(aa) * rr * 0.6;
        m.sl.unshift({ x: m.x, y: m.y }); if (m.sl.length > 9) m.sl.pop();
        if (q >= 1 && m.sl.length < 2) { smugiKlL.splice(i, 1); continue; }
        if (q >= 1) { m.sl.pop(); m.sl.pop(); }
        for (let j = 1; j < m.sl.length; j++) {
          const f = 1 - j / m.sl.length;
          smugiKl.lineStyle(1 + 4 * f, m.kol, 0.55 * f * Math.min(1, m.t * 6)); smugiKl.moveTo(m.sl[j - 1].x, m.sl[j - 1].y); smugiKl.lineTo(m.sl[j].x, m.sl[j].y);
        }
        if (m.sl.length) { smugiKl.lineStyle(0); smugiKl.beginFill(0xe8d0ff, 0.5 * (1 - q * 0.5)); smugiKl.drawCircle(m.sl[0].x, m.sl[0].y, 1.6); smugiKl.endFill(); }
      }
      if (!lad || b.cios.naladowanie < 1) stanRys.pelneLad = false;
    }
    if (smugiC.gotowe && b.stan === 'cios' && b.cios && b.cios.faza === 'laduje' && b.cios.t > 0.09) { const s = Math.sin(b.cios.kat), c = Math.cos(b.cios.kat), pio = Math.abs(s) > 0.55 && Math.abs(s) > Math.abs(c) * 0.95; smugiC.laduj(b, pio ? (s < 0 ? 'gora' : 'dol') : 'bok', bohS.scale.x < 0 ? -1 : 1, Math.max(0, b.cios.naladowanie || 0), dt); }   // v745: tusz i żar schodzą się do ostrza
    { const T = smugiC.gotowe ? null : VT['vfx-ladowanie'], lad = T && b.stan === 'cios' && b.cios && b.cios.faza === 'laduje';   // 1→2→3 przy trzymaniu, pełne: pulsuje 3↔4
      // E0.5a (18 XII 02:23, Sal: „wtopić bardziej ten vfx ładowania, widać że stoi na tej grafice zamiast wyglądać jak się kumuluje wokół niego”):
      // wir jest teraz w dwóch warstwach: tył na ziemi pod bohaterem, a przednia połowa (poniżej stóp) w aktorach przed nim, więc owija postać.
      // Do tego wir oddycha do środka (zbiera się, a nie leży), lekko się chwieje, a krawędzie gasną miękko zamiast twardo.
      if (T && !ladSp) {
        ladSp = new P.Sprite(T[0]); vfxZiemia.addChild(ladSp);
        ladSp.przod = new P.Sprite(T[0]); ladSp.maska = new P.Graphics(); ladSp.przod.mask = ladSp.maska;
        aktorzy.addChild(ladSp.przod); vfxZiemia.addChild(ladSp.maska);
      }
      if (ladSp) { const wid = !!lad && !b.spi; ladSp.visible = wid; ladSp.przod.visible = wid; ladSp.maska.visible = wid;
        if (lad) { const n = Math.max(0, b.cios.naladowanie || 0), iL = n >= 1 ? 2 + (Math.floor(czas * 6) % 2) : Math.min(2, Math.floor(n * 3));
          // Etap 1 (12 XII): symetryczne kotwiczenie kręgu ładowania wokół środka sylwetki dla lewej i prawej strony (flipX)
          const skL = 175 / T[0].width, syM = [1.0, 1.0, 0.74, 0.62][iL], fLad = stanRys.ladFlipX || 1;
          const zb = 1 + 0.07 * (0.5 + 0.5 * Math.sin(czas * (5 + 4 * n))) * (1 - 0.4 * n);   // zbieranie się: wir pulsuje do środka, szybciej przy pełnym
          const px = b.x + fLad * [4, 4, 6, 6][iL], py = b.y - [12, 14, 24, 26][iL], al = Math.min(0.9, 0.35 + 0.6 * n);
          for (const sp of [ladSp, ladSp.przod]) {
            sp.texture = T[iL]; sp.anchor.set([0.5, 0.47, 0.51, 0.5][iL], [0.74, 0.73, 0.56, 0.5][iL]);
            sp.position.set(px, py); sp.scale.set(skL * fLad * zb, skL * syM * zb); sp.rotation = 0.05 * Math.sin(czas * 3.1) * fLad;
          }
          ladSp.alpha = al * 0.8;                       // tył trochę ciszej, pod nogami
          ladSp.przod.alpha = al * 0.7; ladSp.przod.zIndex = b.y + 1;
          const m = ladSp.maska; m.clear(); m.beginFill(0xffffff); m.drawRect(px - 200, b.y - 6, 400, 220); m.endFill();   // przód wiru: wszystko poniżej stóp
        } } }
    // Etap 1 (12 XII): 3 nowe 6-klatkowe smugi VFX Berserk (skos / pion / poziom), odpalane dokładnie w fazie aktywnej (ciecie), 1 spójna smuga na cios
    { const listaSB = stanRys.smugiBerserk || (stanRys.smugiBerserk = []);
      if (b.stan === 'cios' && b.cios && b.cios.faza === 'ciecie' && stanRys.ostatniCiosSmuga !== b.cios && NOWY_BOH.smugaSkos) {
        stanRys.ostatniCiosSmuga = b.cios;
        const cA = b.cios, ka = cA.kat || b.kat || 0, cX = Math.cos(ka), sY = Math.sin(ka);
        const wGoreS = sY < -0.55 && Math.abs(sY) > Math.abs(cX) * 0.95;
        const wDolS = sY > 0.55 && Math.abs(sY) > Math.abs(cX) * 0.95;
        const etS = cA.etap || 1, mocS = !!(cA.mocny || cA.wyskok);
        const fXS = cX < -0.15 ? -1 : cX > 0.15 ? 1 : (stanRys.kierX || 1);
        let texArr = NOWY_BOH.smugaSkos, dx = fXS * 34, dy = -42, rot = 0, sx = fXS, sy = etS === 2 ? -1 : 1, szer = 148, alfa = 0.78, czasS = 0.25, zaPlecy = false;
        if ((wDolS || wGoreS) && (etS >= 3 || mocS) && NOWY_BOH.smugaPion) {
          texArr = NOWY_BOH.smugaPion;
          if (wGoreS) { dx = 6; dy = -72; rot = 0; sx = 1; sy = -1; szer = 136; alfa = 0.58; czasS = 0.28; zaPlecy = true; }
          else { dx = 4; dy = -16; rot = 0; sx = 1; sy = 1; szer = 156; alfa = 0.92; czasS = 0.28; }
        } else if (!wGoreS && !wDolS && (mocS || etS >= 3) && NOWY_BOH.smugaPoziom) {
          texArr = NOWY_BOH.smugaPoziom;
          dx = fXS * 38; dy = -38; rot = 0; sx = fXS; sy = 1; szer = mocS ? 186 : 164; alfa = mocS ? 0.94 : 0.86; czasS = 0.28;
        } else if (wGoreS) {
          texArr = NOWY_BOH.smugaSkos;
          dx = etS === 2 ? 10 : -10; dy = -68; rot = -Math.PI * 0.5; sx = 1; sy = etS === 2 ? -1 : 1; szer = 136; alfa = 0.52; czasS = 0.25; zaPlecy = true;
        } else if (wDolS) {
          texArr = NOWY_BOH.smugaSkos;
          dx = etS === 2 ? -8 : 8; dy = -18; rot = Math.PI * 0.5; sx = 1; sy = etS === 2 ? -1 : 1; szer = 146; alfa = 0.78; czasS = 0.25;
        }
        const spS = new P.Sprite(texArr[0]);
        spS.anchor.set(0.5, 0.5);
        spS.blendMode = P.BLEND_MODES.ADD;
        const kS = szer / 320;
        spS.scale.set(kS * sx, kS * sy);
        spS.rotation = rot;
        const olejS = !!gra.olej,   /* v499: olej na noc */ rzBS = gra.ekw && gra.ekw.bron && EKWIPUNEK[gra.ekw.bron].rz;
        spS.tint = olejS ? 0xffe4a8 : rzBS === 'przeklety' ? 0xe4b8ff : rzBS === 'boss' ? 0xffe8a0 : rzBS === 'rzadki' ? 0xcce0ff : 0xffffff;
        const rC = rodzajSmugi(cA); if (rC && smugiC.gotowe) { alfa = 0; stanRys.smugaC = cA; }   // v742: smugi z rysunków Gemini, gra/smugi-ciec.js
        if (cA.taniec) { alfa = 0; efUm.taniec(b, ka); }   // v737: łuk tuszu z żarem zamiast białej smugi
        if (cA.rozplata) alfa = 0;   // v681: pod ognistym łukiem Rozpłatania smuga miecza tylko się żarzy
        const srebroS = Math.min(4, (gra.trwale && gra.trwale.okuwka) || 0) / 4;   // v607: okuwka, każda wtopiona porcja srebra rozjaśnia smugę
        if (srebroS) spS.tint = mieszajKolor(spS.tint, 0xeef5ff, srebroS * 0.7);
        if (stanRys.smugaC === cA && (rC === 'szeroki' || rC === 'ciezki' || rC === 'finisz')) { const m = rC === 'ciezki' ? 13 : rC === 'finisz' ? 10 : 8; stanRys.kop.x += Math.cos(ka) * m; stanRys.kop.y += Math.sin(ka) * m * PERSP; }   // v754 (uwaga Groka): kamera szarpie w stronę cięcia w chwili puszczenia ciosu
        if (stanRys.smugaC === cA) smugiC.tnij(b, rC, wGoreS ? 'gora' : wDolS ? 'dol' : 'bok', bohS.scale.x < 0 ? -1 : 1, ka, gra.bron.zasieg, spS.tint);
        (zaPlecy ? vfxZiemia : blyskiC).addChild(spS);
        spS.position.set(b.x + dx, b.y + dy);
        const poBiegu = stanRys.szarza && czas - stanRys.szarza.od < 0.1 ? -0.17 : 0;   // v619: przy szarży najpierw widać wypad, smuga cięcia dopiero na końcu
        listaSB.push({ sp: spS, tex: texArr, t: poBiegu, czas: czasS, dx, dy, alfa });
        if (srebroS) {   // drugi, zimny blask na tej samej smudze: tym mocniejszy, im więcej srebra
          const spO = new P.Sprite(texArr[0]); spO.anchor.set(0.5, 0.5); spO.blendMode = P.BLEND_MODES.ADD; spO.rotation = rot; spO.tint = 0xcfe2ff;
          spO.scale.set(kS * sx * 1.04, kS * sy * 1.04); spO.position.set(b.x + dx, b.y + dy);
          (zaPlecy ? vfxZiemia : blyskiC).addChild(spO);
          listaSB.push({ sp: spO, tex: texArr, t: poBiegu, czas: czasS * (1 + srebroS * 0.35), dx, dy, alfa: alfa * srebroS * 0.75 });
        }
      }
      for (let i = listaSB.length - 1; i >= 0; i--) {
        const m = listaSB[i]; m.t += dt;
        if (m.t >= m.czas) { if (m.sp.parent) m.sp.parent.removeChild(m.sp); m.sp.destroy(); listaSB.splice(i, 1); continue; }
        const q = m.t / m.czas;
        m.sp.texture = m.tex[Math.max(0, Math.min(m.tex.length - 1, Math.floor(q * m.tex.length)))];
        const cz = m.za || b; m.sp.position.set(cz.x + m.dx, cz.y + m.dy);
        m.sp.alpha = m.t < 0 ? 0 : m.alfa * (q > 0.72 ? Math.max(0, 1 - (q - 0.72) / 0.28) : 1);
      }
    }
    const ukryjSmugeStara = !!NOWY_BOH.smugaSkos;
    if (pz && pz.smuga && gem && pz.smuga.qf != null && !ukryjSmugeStara) {
      const s = pz.smuga, qf = s.qf, sxF = pz.sx * SKALA_B;
      // Z góry (30 XI): czubek idzie łukiem w płaszczyźnie postaci, znad głowy w dół przed nią, a nie po elipsie na ziemi.
      // Zmierzone w filmach: zwykły miecz od (15, -172) przez (97, -66) do (70, -20), dwuręczny od (27, -180) do (27, 7)
      // pikseli klatki od stóp; głowa smugi dochodzi do końca w 45% cięcia (dalej ostrze stoi przy ziemi).
      const G = s.gora ? (gra.bronKlucz === 'wielki' ? { a0: -1.95, a1: 1.53, r0: 80, r1: 107, cx: 25, cy: -100 } : { a0: -1.66, a1: 0.96, r0: 72, r1: 100, cx: 10, cy: -100 }) : null;
      const pG = G ? latwo(Math.min(1, qf / 0.45)) : latwo(Math.min(1, qf / 0.18)), pO = G ? Math.min(1, Math.max(0, (qf - 0.3) / 1.0)) : Math.min(1, Math.max(0, (qf - 0.15) / 1.1));
      const glowa = Math.PI * (1 - pG), ogon = Math.PI * (1 - pO);
      if (ogon - glowa > 0.02) {
        const el = G ? (t, r) => { const p = 1 - t / Math.PI, a = G.a0 + (G.a1 - G.a0) * p, R = (G.r0 + (G.r1 - G.r0) * p) * r; const w = wSwiecie(sxF * (G.cx + R * Math.cos(a)), SKALA_B * (G.cy + R * Math.sin(a))); return [w.x, w.y]; }
          : (t, r) => { const x = 20 + 142 * Math.cos(t) * r, y = -85 + 38 * Math.sin(t) * r - 10 * Math.cos(t); const w = wSwiecie(sxF * x, SKALA_B * y); return [w.x, w.y]; };
        // v198 (Antigravity: ulepszenia widoczne na śladzie cięcia): kolor smugi zależy od ostrza u kowala i oleju
        const poz = (gra.sprzet && gra.sprzet.ostrze) || 0, olej = !!gra.olej;   // v499: olej na noc
        const rzB = gra.ekw && gra.ekw.bron && EKWIPUNEK[gra.ekw.bron].rz, KR = { dobry: [0xe4fadc, 0x9ae080, 0x60c040, 0xeaffe0], rzadki: [0xe0ecff, 0x80a8ff, 0x4f7cf0, 0xe8f0ff], przeklety: [0xf2e2ff, 0xc888ff, 0x9a40ff, 0xf4e6ff], boss: [0xfff2c8, 0xf0c860, 0xe0a020, 0xfff4d8] };   // v274: miecz barwi smugę na kolor rzadkości
        const zwykly = olej ? [0xf0e0b0, 0xd8b060, 0xffb040, 0xfff0c0] : KR[rzB] ? KR[rzB] : poz >= 3 ? [0xffe0c0, 0xff9a50, 0xff6a20, 0xffd8a0] : poz >= 2 ? [0xd8e6f4, 0x8fb0d8, 0x5f8cd0, 0xe8f2ff] : [0xe6ecf2, 0xb8d0ff, 0x7fb0ff, 0xe0f0ff];
        const n = 18, kol = s.utknal ? 0xffd090 : (s.mocny && !s.finisz ? 0xfff0d0 : zwykly[0]), kolP = s.utknal ? 0xff9a40 : (s.mocny && !s.finisz ? 0xffd890 : zwykly[1]);
        const moc = (s.mocny ? 0.6 : 0.48) * s.alfa;
        const kat = f => ogon + (glowa - ogon) * f;                       // f = 0 ogon, 1 głowa (przy ostrzu)
        smugi.lineStyle(0);
        for (const [zew, wew, kl, mn] of [[s.mocny ? 1.14 : 1.1, s.mocny ? 0.52 : 0.6, kolP, 0.55], [1, s.mocny ? 0.7 : 0.76, kol, 1]]) {
          for (let i = 0; i < n; i++) {
            const f0 = i / n, f1 = (i + 1) / n, al = moc * mn * Math.pow(f1, 1.5);
            if (al < 0.01) continue;
            const r0 = 1 - (1 - wew) * Math.pow(f0, 1.2), r1 = 1 - (1 - wew) * Math.pow(f1, 1.2);
            const [ax, ay] = el(kat(f0), zew), [bx, by] = el(kat(f1), zew), [ci, di] = el(kat(f1), r1), [ei, gi] = el(kat(f0), r0);
            smugi.beginFill(kl, al); smugi.drawPolygon([ax, ay, bx, by, ci, di, ei, gi]); smugi.endFill();
          }
        }
        for (let i = Math.floor(n * 0.35); i < n; i++) {               // ostra krawędź na zewnątrz łuku
          const [ax, ay] = el(kat(i / n), 1), [bx, by] = el(kat((i + 1) / n), 1);
          smugi.lineStyle(s.mocny ? 3 : 2, 0xffffff, 0.8 * s.alfa * Math.pow((i + 1) / n, 1.4)); smugi.moveTo(ax, ay); smugi.lineTo(bx, by);
        }
        // Światło (30 XI, Patryk: „da się jeszcze ładniej te smugi zrobić … bardziej efektownie”): szeroka miękka łuna
        // i jasny rdzeń przy krawędzi, dodawane do obrazu (świecą w ciemności), rozbłysk na czubku i iskry, które z niego lecą.
        const kolS = s.utknal ? 0xff8a30 : (s.mocny && !s.finisz ? 0xffc070 : zwykly[2]), kolR = s.utknal ? 0xffd0a0 : (s.mocny && !s.finisz ? 0xfff0c8 : zwykly[3]);
        smugiBlask.lineStyle(0);
        for (let i = 0; i < n; i++) {
          const f0 = i / n, f1 = (i + 1) / n, al = 0.22 * s.alfa * Math.pow(f1, 1.3);
          if (al < 0.01) continue;
          const [ax, ay] = el(kat(f0), 1.22), [bx, by] = el(kat(f1), 1.22), [ci, di] = el(kat(f1), 0.82), [ei, gi] = el(kat(f0), 0.82);
          smugiBlask.beginFill(kolS, al); smugiBlask.drawPolygon([ax, ay, bx, by, ci, di, ei, gi]); smugiBlask.endFill();
        }
        for (const [gr, al0] of [[s.mocny ? 7 : 5, 0.35], [s.mocny ? 2.5 : 1.8, 0.9]])
          for (let i = Math.floor(n * 0.4); i < n; i++) {
            const [ax, ay] = el(kat(i / n), 0.99), [bx, by] = el(kat((i + 1) / n), 0.99);
            smugiBlask.lineStyle(gr, kolR, al0 * s.alfa * Math.pow((i + 1) / n, 2)); smugiBlask.moveTo(ax, ay); smugiBlask.lineTo(bx, by);
          }
        smugiBlask.lineStyle(0);
        if (pG < 0.999 && s.alfa > 0.5) {                               // czubek jeszcze leci: rozbłysk i iskry
          const [hx, hy] = el(glowa, 1), [px, py] = el(glowa + 0.08, 1), r = s.mocny ? 16 : 11;
          smugiBlask.beginFill(kolS, 0.35); smugiBlask.drawCircle(hx, hy, r); smugiBlask.endFill();
          smugiBlask.beginFill(kolR, 0.85); smugiBlask.drawCircle(hx, hy, r * 0.38); smugiBlask.endFill();
          const vx = hx - px, vy = hy - py, vl = Math.hypot(vx, vy) || 1;
          for (let k = 0; k < (s.mocny ? 3 : 2) && iskryMiecza.length < 60; k++) {
            const sp = 80 + Math.random() * 160, rozrzut = (Math.random() - 0.5) * 1.2, a = Math.atan2(vy, vx) + rozrzut;
            iskryMiecza.push({ x: hx, y: hy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, czas: 0.18 + Math.random() * 0.22, kol: kolR });
          }
        }
      }
    }
    for (let i = iskryMiecza.length - 1; i >= 0; i--) {               // iskry z czubka miecza: lecą, opadają i gasną
      const q = iskryMiecza[i]; q.t += dt; if (q.t >= q.czas) { iskryMiecza.splice(i, 1); continue; }
      q.vy += (q.g || 420) * dt; q.vx *= 1 - (q.g ? 1.6 : 3) * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.zie !== undefined && q.y > q.zie && q.vy > 0) { q.y = q.zie; q.vy *= -0.36; q.vx *= 0.6; }   // v593: odbicie od ziemi
      const z = (1 - q.t / q.czas) * (q.y < smugiC.sufit && smugiC.sufit < Infinity ? 0.3 : 1);   /* v754: iskry pod koroną drzewa tylko prześwitują */ smugiBlask.lineStyle(q.g ? 1.15 : 1.6, q.kol, (q.g ? 1 : 0.9) * z); smugiBlask.moveTo(q.x, q.y); smugiBlask.lineTo(q.x - q.vx * (q.g ? 0.045 : 0.025), q.y - q.vy * (q.g ? 0.045 : 0.025));
    }
    smugiBlask.lineStyle(0);
    for (let i = blyskiStali.length - 1; i >= 0; i--) {   // v593: błysk na styku ostrzy: długi promień wzdłuż klingi, krótki w poprzek i jasny środek
      const q = blyskiStali[i]; q.t += dt; if (q.t >= q.czas) { blyskiStali.splice(i, 1); continue; } if (q.t < 0) continue;
      const p = q.t / q.czas, ro = 0.45 + 0.55 * Math.min(1, p * 5), za = (1 - p) * (1 - p);
      for (const [kr, dl, gr, al] of [[q.kat, 84, 5, 0.95], [q.kat + Math.PI / 2, 36, 3.6, 0.75], [q.kat, 46, 13, 0.25]]) { const c = Math.cos(kr), n = Math.sin(kr), sk = q.sk || 1, L = dl * ro * sk, G = gr * (1 - p * 0.7) * Math.sqrt(sk);
        smugiBlask.beginFill(q.kol || (gr > 10 ? 0xffc070 : 0xfff6e2), al * za); smugiBlask.drawPolygon([q.x + c * L, q.y + n * L, q.x - n * G / 2, q.y + c * G / 2, q.x - c * L, q.y - n * L, q.x + n * G / 2, q.y - c * G / 2]); smugiBlask.endFill(); }
      smugiBlask.beginFill(q.kol && !q.jasny ? q.kol : 0xffffff, 0.85 * za); smugiBlask.drawCircle(q.x, q.y, 7 * (1 - p) * Math.sqrt(q.sk || 1)); smugiBlask.endFill();
    }
    if (pz && pz.smuga && !(gem && pz.smuga.qf != null)) {
      // Smuga miecza. Patryk, 25 XI: „jakby wychodził z niego to ostrze co leci zamach i dziwacznie to wygląda”.
      // Było: sierp od samego ciała, od punktu za plecami, i dorysowany drugi miecz na czele łuku.
      // Teraz: tylko cienki sierp na końcu ostrza (zewnętrzne ~25% zasięgu), krótki ogon za ostrzem,
      // bez drugiego miecza: ostrze rysuje już klatka z filmu.
      const s = pz.smuga, sc = wSwiecie(0, -44), cx = sc.x, cy = sc.y, n = 16;
      const r2 = Math.max(pz.L + 16, gra.bron.zasieg * (s.mocny ? 1.05 : 0.92));
      const kier = Math.sign(s.do - s.od) || 1, ogon = Math.min(Math.abs(s.do - s.od), s.mocny ? 1.7 : 1.25), od = s.do - kier * ogon;
      const kol = s.utknal ? 0xffd090 : (s.mocny ? 0xfff0d0 : 0xe6ecf2);
      const pkt = (f, r) => { const a = od + (s.do - od) * f, l = (s.l0 + (s.l1 - s.l0) * f) * r / r2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * PERSP + l]; };
      const wew = f => r2 * (1 - (s.mocny ? 0.3 : 0.22) * Math.pow(f, 1.3));   // sierp gruby przy ostrzu, ostry na ogonie
      const moc = (s.mocny ? 0.55 : 0.42) * s.alfa;
      smugi.lineStyle(0);
      // poświata pod sierpem (30 XI): szersza, miękka, ciepła przy ostrzu, żeby cięcie miało światło, nie tylko kształt
      const kolP = s.utknal ? 0xff9a40 : (s.mocny ? 0xffd890 : 0xb8d0ff), r3 = r2 + (s.mocny ? 26 : 18), wew2 = f => r2 * (1 - (s.mocny ? 0.5 : 0.42) * Math.pow(f, 1.1));
      for (let i = 0; i < n; i++) {
        const f0 = i / n, f1 = (i + 1) / n, al = moc * 0.7 * Math.pow(f1, 1.2);
        if (al < 0.01) continue;
        const [ax, ay] = pkt(f0, r3), [bx, by] = pkt(f1, r3), [ci, di] = pkt(f1, wew2(f1)), [ei, gi] = pkt(f0, wew2(f0));
        smugi.beginFill(kolP, al); smugi.drawPolygon([ax, ay, bx, by, ci, di, ei, gi]); smugi.endFill();
      }
      for (let i = 0; i < n; i++) {
        const f0 = i / n, f1 = (i + 1) / n, al = moc * Math.pow(f1, 1.6);
        if (al < 0.01) continue;
        const [ax, ay] = pkt(f0, r2), [bx, by] = pkt(f1, r2), [ci, di] = pkt(f1, wew(f1)), [ei, gi] = pkt(f0, wew(f0));
        smugi.beginFill(kol, al); smugi.drawPolygon([ax, ay, bx, by, ci, di, ei, gi]); smugi.endFill();
      }
      for (let i = Math.floor(n * 0.3); i < n; i++) {                 // ostra krawędź na zewnątrz łuku
        const [ax, ay] = pkt(i / n, r2), [bx, by] = pkt((i + 1) / n, r2);
        smugi.lineStyle(s.mocny ? 3 : 2, 0xffffff, 0.75 * s.alfa * Math.pow((i + 1) / n, 1.4)); smugi.moveTo(ax, ay); smugi.lineTo(bx, by);
      }
    }
    // ładowany miecz żarzy się nad ciemnością
    if (!gem && pz.blask > 0.02 && pz.ostrze && b.stan !== 'upadl') {
      const o = pz.ostrze, p1 = wSwiecie(o.hx, o.hy), p2 = wSwiecie(o.tx, o.ty), x1 = p1.x, y1 = p1.y, x2 = p2.x, y2 = p2.y;
      smugi.lineStyle(9, 0xff9a30, 0.28 * pz.blask); smugi.moveTo(x1, y1); smugi.lineTo(x2, y2);
      smugi.lineStyle(3, 0xfff0c8, 0.85 * pz.blask); smugi.moveTo(x1, y1); smugi.lineTo(x2, y2);
    }
    // W1a (Ati, 17 XII, do poprawy #14, Wariant 1): wskaźnik kierunku na ziemi — żelazny grot (celowanie, wydłuża się przy ładowaniu),
    // półksiężyc (blok PPM), ciepły błysk starego złota (okno parowania i udane parowanie). Tylko obraz, zero wpływu na logikę.
    const wskGotowy = !!(NOWY_BOH.wskGrot && NOWY_BOH.wskPolk);
    if (wskGotowy && !stanRys.wskC) {
      const c = new P.Container(); c.scale.y = PERSP;
      const g = new P.Sprite(NOWY_BOH.wskGrot); g.anchor.set(0.12, 0.5);
      const p = new P.Sprite(NOWY_BOH.wskPolk); p.anchor.set(0.3, 0.5);
      c.addChild(g, p); vfxZiemia.addChild(c);
      stanRys.wskC = c; stanRys.wskG = g; stanRys.wskP = p; stanRys.wskA = 0;
    }
    if (stanRys.wskC) {
      const c = stanRys.wskC, g = stanRys.wskG, p = stanRys.wskP;
      const lad = b.stan === 'cios' && b.cios && b.cios.faza === 'laduje';
      const bojowy = gra.faza === 'walka' || b.blok || b.stan === 'cios';
      const widac = bojowy && b.stan !== 'upadl' && b.stan !== 'unik' && !b.spi && !b.siedzi && !b.wChacie && !(b.wstajePosl > 0);
      stanRys.wskA += ((widac ? 1 : 0) - stanRys.wskA) * Math.min(1, dt * 8);
      c.visible = stanRys.wskA > 0.01;
      if (c.visible) {
        const kat = (b.stan === 'cios' && b.cios ? b.cios.kat : b.kat) || 0;
        const oknoPar = b.blok && gra.czas - b.blokOd < BOHATER.blok.oknoParowania;
        const blyskPar = Math.max(0, 1 - (czas - (stanRys.parowanieOd ?? -9)) / 0.35);
        c.position.set(b.x, b.y);
        g.visible = !b.blok; p.visible = !!b.blok || blyskPar > 0;
        if (g.visible) {
          const n = lad ? Math.min(1, b.cios.naladowanie || 0) : 0, r = 48 + 12 * n, sk = 38 / NOWY_BOH.wskGrot.height;
          g.rotation = kat; g.position.set(Math.cos(kat) * r, Math.sin(kat) * r);
          g.scale.set(sk * (1 + 0.5 * n), sk);
          g.alpha = (0.35 + 0.3 * n) * stanRys.wskA; g.tint = n >= 1 ? 0xffd8a0 : 0xcfcac0;
        }
        if (p.visible) {
          const r = 34, sk = 82 / NOWY_BOH.wskPolk.height, zloto = oknoPar || blyskPar > 0;
          p.rotation = kat; p.position.set(Math.cos(kat) * r, Math.sin(kat) * r);
          p.scale.set(sk * (1 + 0.12 * blyskPar), sk * (1 + 0.12 * blyskPar));
          p.alpha = Math.max(b.blok ? (oknoPar ? 0.85 : 0.5) : 0, 0.95 * blyskPar) * stanRys.wskA; p.tint = zloto ? 0xffdc90 : 0xc4c8d0;
        }
      }
    }
    if (b.blok && !wskGotowy) {
      const parowanie = gra.czas - b.blokOd < BOHATER.blok.oknoParowania;
      const cx = b.x, cy = b.y - 30, r = 46, od = b.kat - BOHATER.blok.kat, doK = b.kat + BOHATER.blok.kat;
      znaki.lineStyle(parowanie ? 4 : 2.5, parowanie ? 0xfff0c0 : 0xa8c4e0, parowanie ? 0.95 : 0.45);
      for (let i = 0; i <= 14; i++) { const a = od + (doK - od) * i / 14, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * PERSP; if (i) znaki.lineTo(x, y); else znaki.moveTo(x, y); }
    }

    // wrogowie
    brzegW.visible = rozjW.visible = false; pulaWrogow.start(); pulaRzezb.start(); pulaStop.start(); pulaCieni.start(); pulaOczu.start(); pulaBlyskow.start(); if (zarC) zarC.visible = false;
    if (gra.wedr && !gra.wedr.nieMa && filmW.wedrowiec) rysujWedrowca(gra.wedr, filmW.wedrowiec, gra);   // v240: towarzysz
    // v251: posągi w obozie: nieruchoma szara klatka; budzony pulsuje fioletem, drży i sypie kamiennym pyłem
    if (filmW.posag) for (const st of STRAZ_CZEKA.length && NOC_KURHANU < 3 ? [...(gra.posagi || []), ...STRAZ_CZEKA] : gra.posagi || []) {
      if ((st.stan !== 'spi' && st.stan !== 'budzi') || st.x < L - 100 || st.x > Pr + 100 || st.y < G || st.y > D) continue;
      const fw = filmW.posag, k = klatkaW(fw, 'wstaje', 0), q = st.stan === 'budzi' ? Math.min(1, st.t / 2.5) : 0, drz = q ? Math.sin(czas * 55) * 2.5 * q : 0;
      const lift = (st.cokol || 0) * (1 - q);   // A3: na cokole stoi wyżej, przy budzeniu schodzi
      const ust = (sp) => { sp.texture = k.t; sp.anchor.set(k.ax, k.ay); sp.scale.set(fw.skala * (st.strona === fw.patrzy ? 1 : -1), fw.skala); sp.rotation = 0; sp.position.set(st.x + drz, st.y - lift); sp.zIndex = st.y + (st.cokol ? 30 : 0); };
      const sp = (KLIMAT?.posagi && st.stan === 'spi' && st.cokol ? pulaRzezb : pulaWrogow).wez(); ust(sp); sp.alpha = 1; sp.tint = 0x8c8a88;
      if (st.stan === 'spi' && st.cokol) { const kt = posagKamienny(k.t); if (kt) { sp.texture = kt; sp.tint = KLIMAT?.posagi || 0xa2a6a0; if (dzienWz.length && DZIEN.ile > 0.01) { const m = 1 - 0.3 * DZIEN.ile, c = sp.tint; sp.tint = (Math.round((c >> 16) * m) << 16) | (Math.round((c >> 8 & 255) * m) << 8) | Math.round((c & 255) * m); } } }   // A3: przed 2. falą zwykła rzeźba: szary kamień bez fioletu
      const cs = pulaCieni.wez(); cs.position.set(st.x, st.y + 1 - lift); cs.width = 28 * fw.cien; cs.height = 28 * 1.3; cs.alpha = 1;
      if (KLIMAT?.posagi && lift > 1) for (const [w, h, a] of [[96, 34, 0.9], [62, 18, 1]]) { const c2 = pulaStop.wez(); c2.scale.set(w / TEX_CIEN.width, h / TEX_CIEN.height); c2.position.set(st.x + (w - 62) * 0.12, st.y - lift + 1); c2.zIndex = st.y + 29.9; c2.alpha = a * (1 - q); }   // v850: cień na płycie cokołu, pod stopami posągu
      if (q) {
        const puls = 0.5 + 0.5 * Math.sin(czas * (8 + 10 * q));
        const s2 = pulaWrogow.wez(); ust(s2); s2.zIndex = st.y + 0.01; s2.tint = 0xb060ff; s2.alpha = (0.25 + 0.45 * q) * (0.5 + 0.5 * puls);
        if (Math.random() < dtKl * 18 * q) obloczek(st.x + losuj(-25, 25), st.y - losuj(10, 120), losuj(-20, 20), losuj(-10, 25), 2, losuj(6, 12), losuj(0.5, 0.9), 0.6, Math.random() < 0.5 ? 0x9a40ff : 0x8a8580, false);
        if (Math.random() < dtKl * 3 * q) pierscienie.push({ x: st.x, y: st.y, r0: 20, r1: 80, t: 0, czas: 0.5, kolor: 0x9a40ff, ziemia: true, gr: 2, alfa: 0.6 });
        gra.wstrzas = Math.max(gra.wstrzas, 1.5 * q);
      }
    }
    for (const e of gra.wrogowie) {
      if (e.x < L - 100 || e.x > Pr + 100 || e.y < G || e.y > D) continue;
      if (filmW[e.typ.nazwa]) { rysujWrogaZFilmu(e, filmW[e.typ.nazwa], b, gra); continue; }
      const at = atlasy[e.typ.nazwa] || atlasy.ghul, w = at.wzor, sk = e.typ.skala;   // topielec bez obrazu: jak ghul w kolorze mułu
      const sx = Math.cos(e.stan === 'idzie' || e.stan === 'wynurza' || e.stan === 'odpoczynek' ? Math.atan2(b.y - e.y, b.x - e.x) : e.kat) >= 0 ? 1 : -1;
      const zam = e.stan === 'zamach' || e.stan === 'skok';
      const faza = (((e.anim * (e.typ.ciezki ? 3 : 9)) % TAU) + TAU) % TAU;
      const klatka = Math.min(w.klatki - 1, (faza / TAU * w.klatki) | 0);
      const wiersz = (sx < 0 ? 1 : 0) | (zam ? 2 : 0) | (e.flash > 0 ? 4 : 0);
      const sp = pulaWrogow.wez(); sp.tint = e.typ.kolor || 0xffffff;
      sp.texture = at.klatki[wiersz * w.klatki + klatka]; sp.anchor.set(w.ox / w.w, w.oy / w.h);
      const kucniecie = e.stan === 'zamach' && !e.typ.ciezki ? 0.88 : 1;
      // ciało reaguje: odchyla się od ciosu, ghul wyciąga się w skoku, kolos wznosi się i przysiada przy uderzeniu
      const odB = e.x >= b.x ? 1 : -1;
      let rot = 0, skx = 1, sky = kucniecie;
      if (e.flash > 0) { const f = e.flash / 0.12; rot += odB * (e.typ.ciezki ? 0.1 : 0.34) * f; sky *= 1 - 0.12 * f; skx *= 1 + 0.1 * f; }
      if (e.stan === 'skok' && !e.typ.ciezki) { rot -= odB * 0.22; sky *= 1.08; skx *= 0.93; }
      if (e.stan === 'zamach' && e.typ.ciezki) { const q = ogr(e.t / e.typ.zamach, 0, 1); sky *= 1 + 0.06 * q; skx *= 1 - 0.03 * q; rot += odB * 0.08 * q; }
      if (e.stan === 'skok' && e.typ.ciezki) { const u = Math.sin(Math.min(1, e.t / e.typ.skok * 3) * Math.PI / 2); sky *= 1.06 - 0.16 * u; skx *= 0.97 + 0.12 * u; rot -= odB * 0.12 * (1 - u); }
      if (e.stan === 'ogluszony') rot += Math.sin(czas * 11 + e.anim) * 0.14;
      sp.scale.set(sk / O.PX * skx, sk / O.PX * sky); sp.rotation = rot;
      sp.position.set(e.x + (e.drzy || 0), e.y); sp.zIndex = e.y;
      sp.alpha = e.stan === 'wynurza' ? e.widac : 1;
      const cs = pulaCieni.wez(); cs.position.set(e.x, e.y + 1); cs.width = e.promien * 2.8; cs.height = e.promien * 1.05; cs.alpha = sp.alpha;
      // oczy świecą w ciemności; przed atakiem rozbłyskują
      const oko = pulaOczu.wez();
      oko.texture = e.typ.ciezki ? T.okoBursztyn : T.okoCzerwone;
      const okx = w.oko.x * sx * sk * skx, oky = w.oko.y * sk * sky;
      oko.position.set(e.x + (e.drzy || 0) + okx * Math.cos(rot) - oky * Math.sin(rot), e.y + okx * Math.sin(rot) + oky * Math.cos(rot));
      const mocOka = e.stan === 'zamach' ? 1.7 + Math.sin(czas * 40) * 0.3 : (e.stan === 'ogluszony' ? 0.5 : 1);
      oko.width = oko.height = (e.typ.ciezki ? 16 : 11) * mocOka; oko.alpha = (e.stan === 'wynurza' ? e.widac : 1) * 0.8;
      // ogłuszony po parowaniu: wiruje mu w głowie (i dostaje podwójne obrażenia)
      if (e.stan === 'ogluszony') {
        for (let i = 0; i < 3; i++) {
          const a = czas * 6 + i * TAU / 3, x = e.x + Math.cos(a) * 12, y = e.y - 48 * sk / 1.25 + Math.sin(a) * 4;
          znaki.lineStyle(0); znaki.beginFill(0xffe2a0, 0.9); znaki.drawCircle(x, y, 2.4); znaki.endFill();
        }
      }
      // kolos zapowiada uderzenie kręgiem na ziemi
      if (e.typ.ciezki && e.stan === 'zamach' && e.cel) {
        const q = ogr(e.t / e.typ.zamach, 0, 1);
        { const zK = krag(e.cel.x, e.cel.y, e.typ.strefa, q); znakiZiemia.lineStyle(zK ? 0 : 3, 0xff5a3a, 0.85); znakiZiemia.beginFill(0xff3a1a, 0.1 + 0.25 * q);
          znakiZiemia.drawEllipse(e.cel.x, e.cel.y, e.typ.strefa, e.typ.strefa * PERSP); znakiZiemia.endFill(); }
        znakiZiemia.lineStyle(0); znakiZiemia.beginFill(0xff6a3a, 0.3); znakiZiemia.drawEllipse(e.cel.x, e.cel.y, e.typ.strefa * q, e.typ.strefa * PERSP * q); znakiZiemia.endFill();
      }
      if (e.typ.ciezki && e.stan === 'skok' && e.cel && !e._uderzyl) {
        e._uderzyl = true;
        pierscienie.push({ x: e.cel.x, y: e.cel.y, r0: 20, r1: e.typ.strefa * 1.4, t: 0, czas: 0.4, kolor: 0xd8c8b0, ziemia: true });
        for (let i = 0; i < 8; i++) gra.slady.push({ typ: 'kropla', x: e.cel.x + losuj(-40, 40), y: e.cel.y + losuj(-20, 20), r: 0.1 });
      }
      if (e.stan !== 'skok') e._uderzyl = false;
    }
    // plan naprawczy 1.2: po rozmowie wiedźma rozpływa się w bagiennej mgle (2,2 s), zamiast stać jak słup
    const klZnika = gra.kleczy && gra.porozmawiano ? (gra.kleczy.znika ??= czas) : null, klA = klZnika == null ? 1 : Math.max(0, 1 - (czas - klZnika) / 2.2);
    if (gra.kleczy && klZnika != null && klA > 0 && Math.random() < dt * 30) obloczek(gra.kleczy.x + losuj(-40, 40), gra.kleczy.y - losuj(0, 90), losuj(-20, 20), losuj(-40, -15), 8, losuj(30, 55), losuj(1.2, 2), 0.45, Math.random() < 0.5 ? 0x8fa49a : 0x6f8a6a, false);
    if (gra.kleczy && filmW.czarownica && klA > 0) {                      // pokonana wiedźma klęczy (do filmu Patryka: zgięta klatka z filmu trafienia)
      const fw = filmW.czarownica, kl = gra.kleczy; if (kl.od === undefined) kl.od = czas;
      const fK = fw.anim.klekaPetla, fKk = fK && (kl.scena > 0 ? klatkaW(fw, 'kleka', Math.min(0.999, 1 - kl.scena / 6.1)) : fw.k[fK[Math.floor(czas * 6) % fK.length]]);   // v832: film klękania, potem ta sama postać klęczy w pętli
      const TK = VT['wiedzma-kleczy-anim'], poUpadku = czas - kl.od > 2.4 || !fw.anim.upadek;   /* v508: mniejsza (Sal: „za duża jak klęczy”), było s 0.5787; v312: po upadku klęczy z gifa Atiego (zielona poświata w dłoniach) */
      const k = fKk || (TK && poUpadku ? { t: TK[Math.floor(czas * 7) % TK.length], ax: 0.5, ay: 0.953, s: ROZDZIAL.id === 'bagno' ? 0.54 : 0.40 } : fw.anim.upadek ? klatkaW(fw, 'upadek', (czas - kl.od) / 2.4) : klatkaW(fw, 'trafienie', 0.45));   // upuszcza kostur i klęka, potem klęczy
      const sp = pulaWrogow.wez(), zn = kl.sx === fw.patrzy ? 1 : -1, ks = k.s || 1;
      sp.texture = k.t; sp.anchor.set(k.ax, k.ay); sp.scale.set(fw.skala * ks * zn, fw.skala * ks * (fw.anim.upadek || k.s ? 1 : 0.86)); sp.rotation = 0;
      sp.position.set(kl.x, kl.y); sp.zIndex = kl.y; sp.alpha = klA; sp.tint = fw.zastepczy || 0xffffff;
      const cs = pulaCieni.wez(); cs.position.set(kl.x, kl.y + 1); cs.width = 18 * fw.cien; cs.height = 18 * 1.3; cs.alpha = 0.55 * klA;
    }
    rysujZjawy(); pulaWrogow.koniec(); pulaRzezb.koniec(); pulaStop.koniec(); pulaCieni.koniec(); pulaOczu.koniec(); pulaBlyskow.koniec();

    // martwi padają od bohatera; mocny cios albo wielki miecz przecina ich na pół
    pulaKawalkow.start();
    for (let i = padajace.length - 1; i >= 0; i--) {
      const f = padajace[i], at = f.at, s = f.s;
      f.t += dt;
      if (f.gus) { padaGuslarz(f, i, dt); continue; }
      if (f.fw && !s.przeciety) { padaZFilmu(f, i, dt); continue; }
      const q = Math.min(1, f.t / f.czas), sk = f.fw ? f.fw.skala : f.sk / O.PX, w = f.wiersz | (f.t < 0.07 ? 4 : 0);
      const znak = f.fw ? (s.sx === f.fw.patrzy ? 1 : -1) : 1, wys = f.fw ? f.fw.ciecie : CIECIE_WYS[s.wrog] * f.sk;
      const P1 = f.fw ? { gora: f.fw.gora, dol: f.fw.dol, ax: f.fw.ax, ayDol: f.fw.ayDol, mG: f.fw.gora, mD: f.fw.dol } : null;
      const dx = Math.cos(s.kat), dy = Math.sin(s.kat), slizg = (f.ciezki ? 10 : 24) * latwo(q);
      const al = f.gasnie >= 0 ? Math.max(0, 1 - f.gasnie / 0.15) : 1;
      const kawalek = (tex, ax, ay, x, y, r, sy = 1) => { const k = pulaKawalkow.wez(); k.texture = tex; k.anchor.set(ax, ay); k.position.set(x, y); k.rotation = r; k.scale.set(sk * znak, sk * sy); k.zIndex = y; k.alpha = al; };
      if (!s.przeciety) {
        const x = s.x + dx * slizg, y = s.y + dy * slizg;
        kawalek(at.klatki[w * at.wzor.klatki], at.ax, at.ay, x, y, s.obrot * q * q);
        f.kon = [{ tex: at.martwy, ax: at.ax, ay: at.ay, x, y, rot: s.obrot, sx: sk * s.sx, sy: sk }];
      } else {
        // górna połowa leci łukiem i obraca się, dolna chwilę stoi, potem pada
        const h0 = wys, T = f.czas, g = 900, vz = (0.5 * g * T * T - h0) / T, tt = Math.min(f.t, T);
        const hz = Math.max(0, h0 + vz * tt - 0.5 * g * tt * tt), lot = (f.ciezki ? 30 : 48) * q;
        const gx = s.x + dx * lot, gy = s.y + dy * lot, rKon = f.dir * 1.4, rDol = f.dir * 1.1;
        const rG = f.ciezki ? rKon * latwo(q) : f.dir * (TAU + 1.4) * latwo(q);
        const dxD = s.x + dx * slizg * 0.3, dyD = s.y + dy * slizg * 0.3, rD = rDol * Math.pow(Math.max(0, (q - 0.25) / 0.75), 2);
        if (P1) {
          // z filmu (ghul): nogi uginają się w kolanach i siadają w miejscu, zamiast przewracać się sztywno jak deska;
          // z kikuta tryska krew, górna połowa leci łukiem (Patryk, 25 XI 16:57: lepsze padanie przeciętego ghula)
          const ug = latwo(ogr((q - 0.15) / 0.6, 0, 1)), syD = 1 - 0.45 * ug, rDk = f.dir * 0.3 * ug * znak;
          kawalek(P1.dol, P1.ax, P1.ayDol, dxD, dyD, rDk, syD);
          kawalek(P1.gora, P1.ax, 1, gx, gy - hz, rG * znak);
          if (q < 0.7 && Math.random() < 0.6) gra.krew.push({ x: dxD, y: dyD, z: wys * syD, vx: losuj(-40, 40), vy: losuj(-25, 25), vz: losuj(120, 220), r: losuj(1.2, 2.4) });
          f.kon = [{ tex: P1.mD, ax: P1.ax, ay: P1.ayDol, x: dxD, y: dyD, rot: f.dir * 0.3 * znak, sx: sk * znak, sy: sk * 0.55 },
            { tex: P1.mG, ax: P1.ax, ay: 1, x: gx, y: gy, rot: rKon * znak, sx: sk * znak, sy: sk }];
        } else {
          kawalek(at.polowki[w].dol, at.ax, at.ayDol, dxD, dyD, rD);
          kawalek(at.polowki[w].gora, at.ax, 1, gx, gy - hz, rG);
          f.kon = [{ tex: at.martweDol, ax: at.ax, ay: at.ayDol, x: dxD, y: dyD, rot: rDol, sx: sk * s.sx, sy: sk },
            { tex: at.martweGora, ax: at.ax, ay: 1, x: gx, y: gy, rot: rKon, sx: sk * s.sx, sy: sk }];
        }
      }
      if (q >= 1 && f.gasnie < 0) {                                  // leży: zostaje na ziemi, żywa klatka gaśnie nad śladem
        zostaw(f.kon); f.gasnie = 0;
        if (f.ciezki) { pierscienie.push({ x: s.x, y: s.y, r0: 20, r1: 90, t: 0, czas: 0.35, kolor: 0xb8a890, ziemia: true }); kurz(s.x, s.y, s.kat, 7, 1.6); stanRys.kop.y += 5; }
        else kurz(s.x + dx * 20, s.y + dy * 20, s.kat, 2, 0.7);
      } else if (f.gasnie >= 0) { f.gasnie += dt; if (f.gasnie > 0.15) padajace.splice(i, 1); }
    }
    pulaKawalkow.koniec();

    // błysk cięcia tam, gdzie ostrze weszło w ciało
    for (let i = ciecia.length - 1; i >= 0; i--) {
      const c = ciecia[i]; c.t += dt; const q = c.t / c.czas;
      if (q >= 1) { ciecia.splice(i, 1); continue; }
      const ux = Math.cos(c.kat), uy = Math.sin(c.kat) * PERSP, d = Math.hypot(ux, uy) || 1, vx = ux / d, vy = uy / d;
      const dl = c.dl * (0.55 + 0.45 * Math.min(1, q * 4)) / 2, gr = 4.5 * (1 - q);
      smugi.lineStyle(0); smugi.beginFill(0xfff4e0, 0.95 * (1 - q));
      smugi.drawPolygon([c.x - vx * dl, c.y - vy * dl, c.x - vy * gr, c.y + vx * gr, c.x + vx * dl, c.y + vy * dl, c.x + vy * gr, c.y - vx * gr]);
      smugi.endFill();
      if (q < 0.5) { smugi.beginFill(0xffffff, 0.45 * (1 - q * 2)); smugi.drawCircle(c.x, c.y, 6 + 16 * q); smugi.endFill(); }
    }

    // pioruny klątwy
    for (let i = pioruny.length - 1; i >= 0; i--) {
      const p = pioruny[i]; p.t += dt; const q = p.t / p.czas;
      if (q >= 1) { pioruny.splice(i, 1); continue; }
      if (Math.random() < 0.25) continue;                                  // migocze
      for (const [szer, kol, al] of [[4, 0x9a5cff, 0.75], [1.5, 0xf4e8ff, 0.95]]) {
        smugi.lineStyle(szer, kol, al * (1 - q)); smugi.moveTo(p.pkt[0], p.pkt[1]);
        for (let k = 2; k < p.pkt.length; k += 2) smugi.lineTo(p.pkt[k] + losuj(-2, 2), p.pkt[k + 1]);
      }
    }

    // dym z komina: czas rzeczywisty, więc dym idzie także, gdy gra stoi w ciszy chaty
    {
      const dtr = Math.min(0.05, dt);
      dymNa -= dtr;
      if (dymNa <= 0) { dymNa = losuj(0.09, 0.15); if (false && dymy.length < 70 && gra.faza !== 'wedrowka')   /* v461 (Sal 18 XII 12:31: „niech jeden dym będzie, a nie dwa różne”): bez obłoków z elips, zostaje sam gif */   /* v220 (Patryk: rano dym wisiał jak plama z grafiki): rano w chacie już nie pali się */ dymy.push({ x: KOMIN.x + losuj(-4, 4), y: KOMIN.y, vx: losuj(4, 10), vy: losuj(-34, -26), r: losuj(5, 7), t: 0, czas: losuj(4.5, 6), f: losuj(0, TAU) }); }
      dymK.clear();
      const wid = 1 - 0.8 * stanRys.bezDachu;                    // w izbie dach znika, dym zostaje, ale cichszy
      { const T = VT['dym-komin-anim15']; dymKominS.visible = !!T && gra.faza !== 'wedrowka';   /* v312: gif Patryka */
        if (dymKominS.visible) { const s = 170 / T[0].height, CYKL = 4.5; dymKominS.position.set(KOMIN.x + 2, KOMIN.y + 4); dymKominS.alpha = 0.5 * wid;
          dymKominL.forEach((sp, j) => { const q = ((czas / CYKL) + j / 3) % 1;   /* v461: jak para kociołka (v460): klatki od początku do końca, unosi się, rośnie i znika, następna już wchodzi */
            sp.texture = T[Math.min(T.length - 1, Math.floor(q * T.length))]; sp.scale.set(s * (0.88 + 0.24 * q) * (j === 1 ? -1 : 1), s * (0.88 + 0.24 * q)); sp.position.set((j === 1 ? 3 : 0) + 8 * q, -34 * q); sp.alpha = Math.min(1, q / 0.25, (1 - q) / 0.45); }); } }
      for (let i = dymy.length - 1; i >= 0; i--) {
        const d = dymy[i]; d.t += dtr; const q = d.t / d.czas;
        if (q >= 1) { dymy.splice(i, 1); continue; }
        d.vx = Math.min(d.vx + (4 + 2 * Math.sin(czas * 0.4)) * dtr, 26);            // wiatr znosi w prawo, raz mocniej, raz słabiej
        d.vy *= Math.exp(-dtr * 0.15);
        d.x += (d.vx + Math.sin(d.f + d.t * 1.3) * 4) * dtr; d.y += d.vy * dtr;
        const r = d.r + 24 * Math.sqrt(q), al = Math.min(1, q * 25) * Math.pow(1 - q, 1.5) * 0.26 * wid;   /* v312: lżejsze obłoki, smugę daje gif */
        dymK.lineStyle(0);
        dymK.beginFill(q < 0.1 ? 0x4a4846 : q < 0.35 ? 0x7c7f84 : 0x9a9fa7, al); dymK.drawEllipse(d.x, d.y, r, r * 0.82); dymK.drawEllipse(d.x + r * 0.45, d.y - r * 0.3, r * 0.6, r * 0.5); dymK.endFill();   // wyżej jaśniejszy, w świetle księżyca
      }
      // iskry nad paleniskiem w izbie, widać je, gdy dach jest zdjęty
      iskraNa -= dtr;
      if (stanRys.bezDachu > 0.05 && iskraNa <= 0) { iskraNa = losuj(0.12, 0.35); iskryIzby.push({ x: CHATA.palenisko.x + losuj(-14, 14), y: CHATA.palenisko.y + 34, vx: losuj(-8, 8), vy: losuj(-38, -22), t: 0, czas: losuj(0.7, 1.3) }); }
      for (let i = iskryIzby.length - 1; i >= 0; i--) {
        const k = iskryIzby[i]; k.t += dtr; const q = k.t / k.czas;
        if (q >= 1 || stanRys.bezDachu < 0.05) { iskryIzby.splice(i, 1); continue; }
        k.x += (k.vx + Math.sin(k.t * 9 + i) * 10) * dtr; k.y += k.vy * dtr;
        dymK.lineStyle(0); dymK.beginFill(q < 0.5 ? 0xffd27a : 0xff8a3a, (1 - q) * stanRys.bezDachu); dymK.drawCircle(k.x, k.y, 1.6 * (1 - q * 0.5)); dymK.endFill();
      }
    }

    // kurz spod stóp i oddech
    para.clear();
    for (let i = obloczki.length - 1; i >= 0; i--) {
      const o = obloczki[i]; o.t += dt; const q = o.t / o.czas;
      if (q >= 1) { obloczki.splice(i, 1); continue; }
      o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.exp(-dt * 3); o.vy *= Math.exp(-dt * 3);
      const gz = o.ziemia ? znakiZiemia : para, r = o.r0 + (o.r1 - o.r0) * latwo(q);
      gz.lineStyle(0);
      for (const w of o.mieki ? [1, 0.8, 0.6, 0.4, 0.2] : [1]) { gz.beginFill(o.kolor, o.alfa * (1 - q) * (o.mieki ? 0.34 : 1)); gz.drawEllipse(o.x, o.y, r * w, r * w * (o.ziemia ? PERSP : 0.8)); gz.endFill(); }   // v736: miękki brzeg, żeby nie było widać krążka
    }

    ruszKropleWody(dt); ruszIskryKlatwy(dt);
    // krew w powietrzu i iskry
    pulaKrwi.start();
    for (const p of gra.krew) { const s = pulaKrwi.wez(); s.position.set(p.x, p.y - p.z); s.width = s.height = p.r * 2; }
    pulaKrwi.koniec();
    strzepyG.clear();
    for (let i = strzepy.length - 1; i >= 0; i--) { const q = strzepy[i]; q.t += dt; if (q.t >= q.czas) { strzepy.splice(i, 1); continue; }   // v593: strzępy ubrania, sierści i kości: lecą, spadają i chwilę leżą
      if (q.z > 0) { q.vz -= 520 * dt; q.z = Math.max(0, q.z + q.vz * dt); q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; q.vx *= 1 - 1.2 * dt; q.vy *= 1 - 1.2 * dt; }
      const c = Math.cos(q.r) * q.w / 2, n = Math.sin(q.r) * q.w / 2, k = q.h / q.w, y = q.y - q.z; strzepyG.beginFill(q.kol, Math.min(1, (q.czas - q.t) * 4)); strzepyG.drawPolygon([q.x + c - n * k, y + n + c * k, q.x + c + n * k, y + n - c * k, q.x - c * 0.7 + n * k, y - n * 0.7 - c * k, q.x - c - n * k * 0.6, y - n + c * k * 0.6]); strzepyG.endFill(); }
    pulaIskier.start();
    for (const p of gra.iskry) { const s = pulaIskier.wez(); s.position.set(p.x, p.y); s.width = s.height = 10; s.alpha = Math.min(1, p.t * 5); }
    pulaIskier.koniec();

    // v837: fala Wiedźmy ma ten sam krąg co ciosy innych bossów, widoczny aż do wybuchu (sam pierścień gasł, zanim uderzyła)
    for (const e of gra.wrogowie) if (e.wybuch && e.stan === 'mgla') {
      const W = e.wybuch, q = ogr(e.t / W.zap, 0, 1), zK = krag(W.x, W.y, W.r, q);
      znakiZiemia.lineStyle(zK ? 0 : 3, 0xff5a3a, 0.85); znakiZiemia.beginFill(0xff3a1a, 0.1 + 0.25 * q); znakiZiemia.drawEllipse(W.x, W.y, W.r, W.r * PERSP); znakiZiemia.endFill();
      znakiZiemia.lineStyle(0); znakiZiemia.beginFill(0xff6a3a, 0.3); znakiZiemia.drawEllipse(W.x, W.y, W.r * q, W.r * PERSP * q); znakiZiemia.endFill();
    }

    // pierścienie
    for (let i = pierscienie.length - 1; i >= 0; i--) {
      const r = pierscienie[i]; r.t += dt; const q = r.t / r.czas;
      if (q >= 1) { pierscienie.splice(i, 1); continue; }
      const rr = r.r0 + (r.r1 - r.r0) * (1 - (1 - q) * (1 - q));
      const gz = r.ziemia ? znakiZiemia : znaki;
      gz.lineStyle(r.gr || (r.ziemia ? 6 : 3), r.kolor, (r.alfa || 0.8) * (1 - q)); gz.beginFill(0, 0); gz.drawEllipse(r.x, r.y, rr, rr * (r.ziemia ? PERSP : 0.8)); gz.endFill();
    }

    // napisy unoszą się i gasną
    ruszZdobycze(dt, b);
    for (let i = aktywneNapisy.length - 1; i >= 0; i--) {
      const n = aktywneNapisy[i]; n.czas += dt;
      const tr = n.trwa || 1; if (n.za) { n.t.x = n.za.x; n.y = n.za.y + n.dy; }
      n.t.y = n.y - n.czas * 40; n.t.alpha = Math.max(0, 1 - Math.max(0, n.czas - tr + 0.5) / 0.5); n.t.scale.set(1 / Math.max(0.8, zoom) * 1.1 * (n.skala || 1));
      if (n.czas > tr) { n.t.visible = false; (n.t.liczba ? wolneLiczby : wolneNapisy).push(n.t); aktywneNapisy.splice(i, 1); }
    }
    ruszWypady(dt, b);   // v271
    if (nurt) nurt(dt, czas);   // v272: strumyk płynie
    if (mokradlo) { if (b.brodzi && b.stan !== 'martwy') mokradlo.brodzi.push({ e: b, zan: 0.1 }); mokradlo.nogi(aktorzy, mokradlo.brodzi, czas, dt); }   // v712
    if (zywaWoda) { if (b.brodzi && b.stan !== 'martwy') zywaWoda.wNurcie.push(b); zywaWoda.brodza(aktorzy, czas, dt); }
    if ((WODA || STRUMYK.length > 0) && b.brodzi && !zywaWoda && !mokradlo) { const Z = znakiZiemia, f = 0.8 + 0.2 * Math.sin(czas * 2.4);   // głębia 2.5D: stały krąg wody przy nogach bohatera
      Z.lineStyle(1.5, 0xc4d0d8, 0.35 * f); Z.beginFill(0x0c1418, 0.2); Z.drawEllipse(b.x, b.y + 1, 30 * f, 30 * f * PERSP); Z.endFill(); Z.lineStyle(0); }
    if ((WODA || STRUMYK.length > 0) && b.brodzi && !zywaWoda && !mokradlo && stanRys.szedl && (stanRys.plusk = (stanRys.plusk || 0) - dt) <= 0) {   // v272: brodzenie w strumyku: kręgi na wodzie przy nogach
      stanRys.plusk = 0.28; pierscienie.push({ x: b.x + losuj(-6, 6), y: b.y + 2, r0: 6, r1: 34, t: 0, czas: 0.55, kolor: 0xcfe0f0, ziemia: true, gr: 2, alfa: 0.55 });
    }

    // mgła płynie powoli wokół swoich miejsc
    for (const k of kleby) {
      k.a += k.v * dt;
      const x = k.m.x + Math.cos(k.a) * k.r, y = k.m.y + Math.sin(k.a) * k.r * 0.5;
      k.s.position.set(x, y); k.s.rotation = k.obrot + Math.sin(czas * 0.05 + k.faza) * 0.06;
      k.s.width = k.roz * 2 * (1 + Math.sin(czas * 0.11 + k.faza) * 0.08); k.s.height = k.roz * 2 * k.splaszcz;
      const dB = Math.hypot(x - b.x, (y - b.y) * 1.6), qB = Math.min(1, Math.max(0, (dB - 120) / 260));   // plan 3.11: prześwit wokół bohatera, gęsta dalej
      const przyBoh = Math.min(Math.min(1, dB / (k.roz * 0.9)), 0.12 + 0.88 * qB * qB * (3 - 2 * qB));
      k.s.alpha = k.alfa * (0.75 + Math.sin(czas * 0.3 + k.faza) * 0.25) * (0.45 + 0.55 * przyBoh) * (gra.faza === 'swit' || gra.faza === 'koniec' || gra.faza === 'wedrowka' || gra.faza === 'odchodzi' ? Math.max(0.2, gra.mroczek / 0.8) * (1 - 0.85 * (gra.slonce || 0)) : 1);
    }

    // ogień
    const ogienSila = (gra.ogien == null ? 1 : gra.ogien) * (rana ? 1 - 0.42 * rana.cisza() : 1), ogienSkala = 0.45 + 0.55 * ogienSila;   // ognisko gaśnie (walka.js); drewno je podsyca
    // audyt_v348: 8-klatkowa animacja rozkładania posłania i snu (bohater-nowy-poslanie-sen.png) — ciasny cień AO w kształcie sylwetki (zero lewitowania) + delikatny blask ogniska
    const aktywPoslSen = !!(gra.bohater && (gra.bohater.spi || gra.bohater.wstajePosl > 0) && NOWY_BOH.poslanieSen);
    const migPosl = 0.88 + 0.12 * Math.sin(czas * 7.4) * Math.cos(czas * 3.1);
    if (aktywPoslSen) {
      if (!stanRys.poslanieSenC) {
        const pc = new P.Container();
        const kps = 164 / 384;   // W1a (Ati, 17 XII): posłanie ze śpiącym do wzrostu bohatera (~93 px długości, było 126/384 ≈ 72 px)   // audyt_v348 (Paczka 1B): jednolita skala 1:1 z stojącym bohaterem (88.2 px -> klęk 65.3 px, ScaleMult 0.8077 wzgl. kN; koniec puchnięcia przy posłaniu!)
        // Ciasny, 2-warstwowy cień kontaktowy AO w dokładnym kształcie posłania/postaci (bez owalnego „latającego dywanu”)
        const aoOuter = new P.Sprite(NOWY_BOH.poslanieSen[0]);
        aoOuter.anchor.set(0.5, 236 / 256); aoOuter.scale.set(kps * 1.045, kps * 1.03);
        aoOuter.position.set(2.5, 3.0); aoOuter.tint = 0x050302; aoOuter.alpha = 0.34;
        const aoTight = new P.Sprite(NOWY_BOH.poslanieSen[0]);
        aoTight.anchor.set(0.5, 236 / 256); aoTight.scale.set(kps * 1.018, kps * 1.012);
        aoTight.position.set(1.5, 1.8); aoTight.tint = 0x040201; aoTight.alpha = 0.68;
        const ps = new P.Sprite(NOWY_BOH.poslanieSen[0]);
        ps.anchor.set(0.5, 236 / 256); ps.scale.set(kps);
        // Delikatny, ciepły blask ogniska łapiący krawędź futra i płaszcza od strony ognia (lewy-górny bok)
        const rim = new P.Sprite(T.cieplo);
        rim.anchor.set(0.5); rim.blendMode = P.BLEND_MODES.ADD; rim.tint = 0xff943c;
        rim.width = 96; rim.height = 56; rim.position.set(-16, -28); rim.alpha = 0.16;
        pc.addChild(aoOuter, aoTight, ps, rim);
        aktorzy.addChild(pc);
        stanRys.poslanieSenC = pc; stanRys.poslanieSenSp = ps; stanRys.poslanieSenAo1 = aoOuter; stanRys.poslanieSenAo2 = aoTight; stanRys.poslanieSenRim = rim;
      }
      const bh = gra.bohater, pc = stanRys.poslanieSenC, ps = stanRys.poslanieSenSp;
      let idxP = 7;
      if (bh.spi) {
        idxP = Math.min(7, Math.floor(((bh.spiAnimT || 0) / POSLANIE_SEN_CZAS) * 8));
      } else if (bh.wstajePosl > 0) {
        const pW = Math.max(0, Math.min(0.999, bh.wstajePosl / POSLANIE_WSTAN_CZAS));
        idxP = Math.min(6, Math.floor(pW * 7));
      }
      const wLozku = !!(CHATA.wz && bh.wChacie); if (wLozku) idxP = 7;   // v587: w izbie śpi na posłaniu w izbie, a nie przy ognisku
      const texP = NOWY_BOH.poslanieSen[idxP];
      ps.texture = texP;
      stanRys.poslanieSenAo1.texture = texP;
      stanRys.poslanieSenAo2.texture = texP;
      // Lekko przyciemniona baza pod nocne błoto + subtelna pulsacja ciepłego blasku od ognia
      ps.tint = 0xc6b6a2;
      stanRys.poslanieSenRim.alpha = 0.15 * ogienSila * migPosl;
      pc.position.set(OGNISKO.x + POSLANIA.bohater.dx, OGNISKO.y + POSLANIA.bohater.dy + 14);
      if (wLozku) pc.position.set(CHATA.lozko.x, CHATA.lozko.y);
      pc.zIndex = pc.y;
      pc.visible = true;
    } else if (stanRys.poslanieSenC) {
      stanRys.poslanieSenC.visible = false;
    }
    for (const q of pamiatki) if (q.n === 'przylbica') q.sp.visible = q.ci.visible = q.jest && !(gra.rzeczy || []).includes('przylbica-rycerza') && gra.ekw.helm !== 'przylbica-rycerza';   // v722: nie leży, jeśli ma ją ze sobą
    poslania.forEach((c, i) => { const f = i ? (gra.wedrPoslanie || 0) : (gra.poslanie ? gra.poslanie.rozl : 0), e = f * f * (3 - 2 * f);
      if (i === 0 && aktywPoslSen) { c.visible = false; return; }
      c.visible = f > 0.01;
      if (i === 0 && NOWY_BOH.poslaniePuste) {
        // audyt_v348 (Paczka 1B): puste futrzane posłanie (poslanie_puste.png) dopasowane 1:1 do skali poslanieSen (74 px)
        const kp = 96 / NOWY_BOH.poslaniePuste.width;   // W1a: puste posłanie w tej samej skali co śpiące (było 74)
        if (!c._aoPuste) {
          c._spGlowny = c.children[0];
          const aoOuter = new P.Sprite(NOWY_BOH.poslaniePuste);
          aoOuter.anchor.set(0.5, 1); aoOuter.scale.set(-kp * 1.055, kp * 1.055);
          aoOuter.position.set(2.5, 3.0); aoOuter.tint = 0x050302; aoOuter.alpha = 0.36;
          const aoTight = new P.Sprite(NOWY_BOH.poslaniePuste);
          aoTight.anchor.set(0.5, 1); aoTight.scale.set(-kp * 1.022, kp * 1.022);
          aoTight.position.set(1.5, 1.8); aoTight.tint = 0x040201; aoTight.alpha = 0.72;
          const rimP = new P.Sprite(T.cieplo);
          rimP.anchor.set(0.5); rimP.blendMode = P.BLEND_MODES.ADD; rimP.tint = 0xff943c;
          rimP.width = 88; rimP.height = 48; rimP.position.set(-14, -26); rimP.alpha = 0.13;
          c.addChildAt(aoTight, 0);
          c.addChildAt(aoOuter, 0);
          c.addChild(rimP);
          c._aoPuste = aoOuter; c._aoPuste2 = aoTight; c._rimPuste = rimP;
        }
        const sp = c._spGlowny || c.children[c.children.length - 1];
        c.position.set(OGNISKO.x + POSLANIA.bohater.dx, OGNISKO.y + POSLANIA.bohater.dy + 14);
        c.scale.set(1, 1); c.alpha = e;
        sp.texture = NOWY_BOH.poslaniePuste;
        sp.rotation = 0;
        sp.anchor.set(0.5, 1);
        sp.scale.set(-kp, kp);   // odbicie poziome: zwinięta poduszka po prawej stronie (zgodnie z klatkami 4–8 animacji)
        sp.position.set(0, 0);
        sp.tint = 0xbcae9c;      // nocne przyciemnienie wtopione w błoto obozowiska
        if (c._rimPuste) c._rimPuste.alpha = 0.13 * ogienSila * migPosl;
        for (const ch of c.children) if (ch !== sp && ch !== c._aoPuste && ch !== c._aoPuste2 && ch !== c._rimPuste) ch.visible = false;
        return;
      }
      const sp = c._spGlowny || c.children[0];
      const TS = VT['oboz-sen'], TB = VT['oboz-poslanie-bryla'];   // audyt_v348 (01_Polana #2): usunięty stary GIF rozkładania/zwijania — sama docelowa bryła z płynnym fade-in/fade-out
      if (TB && i === 0) { const spi = gra.bohater && gra.bohater.spi && TS;
        sp.texture = TB[0]; sp.rotation = 0; c.scale.y = 1; c.alpha = e;
        const lu = POSLANIA.bohater.dx < 0 ? -1 : 1, ks = 165 / sp.texture.width; sp.scale.set(ks * lu, ks);
        sp.anchor.set(0.5, 1); sp.y = sp.texture.height * ks * 0.5;
        // sen (bohater_sen_sheet): sam śpiący Najemnik nałożony na nieruchomą płachtę, wyśrodkowany na niej
        let sn = c.children[1]; if (!sn && TS) { sn = new P.Sprite(TS[0]); sn.anchor.set(0.5); c.addChild(sn); }
        if (sn) { sn.visible = !!spi; if (spi) { sn.texture = TS[Math.floor(czas * 2.5) % TS.length]; const kn = 95 / sn.texture.width; sn.scale.set(kn * lu, kn); sn.position.set(0, -6); } } }
      else { c.alpha = 1; sp.scale.set(c.k * (0.14 + 0.86 * e), c.k * (0.85 + 0.15 * e)); } });
    if (!obozZbudowany) zbudujOboz();
    if (zimnyKrag) zimnyKrag.sp.visible = Math.hypot(OGNISKO.x - zimnyKrag.x, OGNISKO.y - zimnyKrag.y) > 160;   // v850
    if (kowalNpc) kowalNpc.krok(dt, czas, gra.faza !== 'walka');
    for (const bl of latarnieGrob) { bl.width = bl.height = 120 + Math.sin(czas * 9 + bl.x) * 8 + Math.random() * 6; bl.alpha = (0.35 + 0.4 * (gra.mroczek ?? 1)) * (0.85 + Math.random() * 0.15); }
    { const bh = gra.bohater; for (const o of drzewaBagna) { const za = bh && bh.y < o.c.y && bh.y > o.c.y - o.h && Math.abs(bh.x - o.c.x) < o.w * 0.45; o.sp.alpha += ((za ? 0.42 : 1) - o.sp.alpha) * Math.min(1, dt * 6); } }   // 18 XII (Sal, Bagno: „za bardzo znikają te drzewa”): 0,4 → 0,42
    for (const o of obozRzeczy) if (o.n === 'oboz-kociolek') { if (o.c.blask) o.c.blask.alpha = 0.17 + 0.04 * Math.sin(czas * 6.3) + 0.03 * Math.sin(czas * 10.7 + 1); { const q = 0.5 + 0.5 * Math.sin(czas * 3.1) * Math.sin(czas * 1.7 + 1); const kc = obrazyKurhanu['kociolek-oboz'] ? 0.94 : KOCIOLEK_CIEMN; o.sp.tint = P.utils.rgb2hex([kc, (0.86 + 0.1 * q) * kc * 0.97, (0.74 + 0.12 * q) * kc * 0.9]); }   // v523: jasny krąg kamieni pod kociołkiem przygaszony (Bagno przy chacie, Karawana)
      if (Math.random() < dt * 2.8) obloczek(o.c.x + losuj(-18, 18), o.c.y - 8, losuj(-6, 6), losuj(-40, -22), 1.5, 2.5, losuj(0.7, 1.2), 0.9, 0xff9a40, true);
      // audyt_v348 (03_Karawana #2): delikatna smuga dymu unosząca się z kociołka obozowego
      // v460 (Sal 12:30: „te białe kropki są niepotrzebne, wystarczy jedna animacja dymu”): bez obłoczków pary, jedna smuga z gifa
      // v459/v460 (do poprawy, 01_Polana; Sal 12:30: „jedna animacja dymu, lepiej zapętlić, żeby płynął i ulatywał”): para z gifa dymu komina ze środka otworu kociołka
      // (o.c.x - 1, o.c.y - 37: tekstura 218×200, skala 74/218, kotwica 0.9). Płynna pętla: 3 smugi przesunięte o 1/3 cyklu; każda przez CYKL sekund
      // gra klatki gifa od początku do końca, unosi się o 26 px, rośnie i znika, a następna już wchodzi, więc nie ma przeskoku na początek gifa.
      { const T = VT['dym-komin-anim15']; if (T) { const CYKL = 3.6, s0 = 64 / T[0].height;
        for (let j = 0; j < 3; j++) { const kp = vfxStaly('dym-komin-anim15', blyskiC); if (!kp) break;
          const q = ((czas / CYKL) + j / 3) % 1, wej = Math.min(1, q / 0.25), wyj = Math.min(1, (1 - q) / 0.45);
          kp.sp.texture = T[Math.min(T.length - 1, Math.floor(q * T.length))]; kp.sp.anchor.set(0.22, 0.92); kp.sp.tint = 0xe4e0d8;
          kp.sp.scale.set(s0 * (0.85 + 0.3 * q) * (j === 1 ? -1 : 1), s0 * (0.85 + 0.3 * q));
          kp.c.position.set(o.c.x - 1 + (j === 1 ? 2 : -1) + 4 * q, o.c.y - 37 - 26 * q); kp.c.alpha = 0.42 * Math.min(wej, wyj); } } } }
    if (stanRys.buchOgnia > 0) stanRys.buchOgnia = Math.max(0, stanRys.buchOgnia - dt);
    if (kamienSw) {                                                       // v327: noc 1 uśpiony, 2 słabe tlenie, 3 pulsuje + fioletowa mgła nad kopcem, 4 żywy płomień run
      const n = NOC_KURHANU, otw = !!gra.kopiec, puls = n >= 4 ? 0.72 + 0.28 * Math.sin(czas * 4.2) : n === 3 ? 0.55 + 0.45 * Math.sin(czas * 2.4) : 0.75 + 0.25 * Math.sin(czas * 1.3);
      const K = gra.kamien, ksw = K && K.wybor ? K.sw : 1; kamienSw.alpha = Math.min(1.6, (otw ? 1 : [0, 0, 0.4, 0.75, 1][n] * puls) * ksw) * (1 - 0.74 * DZIEN.ile); if (n >= 4) rysujKamien(gra, dt);   // v631
      if (runaWz) for (const m of runaWz.opary) { const w = [0, 0, 0.25, 0.6, 1][n] * (0.75 + 0.25 * Math.sin(czas * 0.7 + m.f)); m.sp.alpha = m.a * w * Math.min(1.5, ksw) * (1 - 0.6 * DZIEN.ile); m.sp.position.set(m.x + Math.sin(czas * 0.11 + m.f) * m.zak, m.y + Math.sin(czas * 0.23 + m.f * 2) * 14); }   // v562: fioletowa mgła nad kopcem, miękka, bez kół
      else if (!otw && n >= 3 && Math.random() < dt * (n >= 4 ? 5 : 3)) obloczek(KOPIEC.x + losuj(-480, 480), KOPIEC.y - losuj(120, 380), losuj(-14, 14), losuj(-22, -8), losuj(30, 46), losuj(80, 130), losuj(3, 4.5), n >= 4 ? 0.22 : 0.16, 0x7a3ad0, false);
      if (!otw && n >= 4 && Math.random() < dt * 4 * ksw) obloczek(KAMIEN_RYT.x + losuj(-110, 110), KAMIEN_RYT.y - losuj(40, 90), losuj(-8, 8), losuj(-60, -30), 2, 4, losuj(0.8, 1.4), 0.9, 0xc070ff, true);
    }
    const buch = stanRys.buchOgnia > 0 ? 1 + 0.45 * Math.sin(Math.PI * Math.min(1, stanRys.buchOgnia / 1.6)) * (0.85 + 0.15 * Math.sin(czas * 17)) : 1;   // v324: zmierzch: ognisko bucha
    const migot = 0.88 + Math.sin(czas * 9.1) * 0.05 + Math.sin(czas * 13.7 + 1) * 0.04 + Math.sin(czas * 3.3) * 0.03, migotO = migot * ogienSkala * buch;
    plomienie.clear();
    const fx = OGNISKO.x, fy = OGNISKO.y;
    // v175 (Antigravity przez Patryka, 30 XI): żar z ogniska. Iskry wolno unoszą się i płyną z wiatrem (w lewo, jak deszcz),
    // migoczą i gasną z pomarańczowego w czerwień. Im mocniejszy ogień, tym więcej.
    {
      if (zarOgnia.length < 70 && Math.random() < dt * (3 + 9 * ogienSila)) zarOgnia.push({ x: fx + losuj(-16, 16), y: fy - losuj(14, 30), vx: losuj(-14, 6), vy: losuj(-55, -28), t: 0, czas: losuj(1.4, 3), r: losuj(0.9, 1.7), f: losuj(0, 6.28) });
      for (let i = zarOgnia.length - 1; i >= 0; i--) {
        const z = zarOgnia[i]; z.t += dt; if (z.t >= z.czas) { zarOgnia.splice(i, 1); continue; }
        z.vx -= 9 * dt; z.vy *= Math.exp(-dt * 0.4); z.x += (z.vx + Math.sin(z.t * 3 + z.f) * 14) * dt; z.y += z.vy * dt;
        const q = z.t / z.czas, a = (q < 0.1 ? q / 0.1 : 1 - q) * (0.7 + 0.3 * Math.sin(z.t * 17 + z.f)), kol = q < 0.5 ? 0xffb050 : 0xff5a20;
        znaki.lineStyle(0); znaki.beginFill(0xff7a30, 0.22 * a); znaki.drawCircle(z.x, z.y, z.r * 3); znaki.endFill();
        znaki.beginFill(kol, 0.95 * a); znaki.drawCircle(z.x, z.y, z.r); znaki.endFill();
      }
    }
    for (const u of zywyKrag) u.uMoc = 0.25 + 0.75 * Math.min(1, ogienSila * 1.4);
    if (ogien) {
      const nK = 'ogien_' + String(Math.floor(czas * OGIEN_FPS) % OGIEN_KLATEK).padStart(2, '0'), kl = klatkaOgnia[nK] || R[nK].t;
      ogien.texture = kl; ogienBlask.texture = kl; ogienBlask.alpha = (0.15 + 0.25 * ogienSila) * Math.max(0.4, gra.mroczek / 0.8);
      ogien.tint = ogienSila > 0.5 ? 0xffffff : 0xb0a098;
    }
    for (let i = 0; i < (ogien ? 0 : 4); i++) {
      const m = Math.sin(czas * (7 + i * 2.3) + i * 1.7) * 0.5 + 0.5, wys = 24 + m * 16 - i * 3, szer = 9 - i * 1.4, off = (i - 1.5) * 4;
      plomienie.beginFill(i < 2 ? 0xe66e28 : 0xffc86e, 0.55 + m * 0.2);
      plomienie.moveTo(fx + off - szer, fy - 2);
      plomienie.quadraticCurveTo(fx + off - szer * 0.4, fy - wys * 0.6, fx + off + Math.sin(czas * 5 + i) * 3, fy - wys);
      plomienie.quadraticCurveTo(fx + off + szer * 0.4, fy - wys * 0.6, fx + off + szer, fy - 2);
      plomienie.closePath(); plomienie.endFill();
    }
    if (gra.mroczek > 0.4 && ogienSila > 0.3) cmyVfx(fx + 18, fy - 74, 7);   // v307
    // audyt_v348 (03_Karawana #2): szerszy, ciepły blask ogniska spinający całe obozowisko (skrzynie/beczki, kociołek, stos drewna i siedzącą postać)
    const OG = RYS.ogien;   // E0.3ag: blask ogniska z pliku rozdziału (Kurhan szerszy i cieplejszy)
    blaskOgnia.position.set(fx + OG.dx, fy - 10); blaskOgnia.tint = OG.tint;
    blaskOgnia.width = blaskOgnia.height = OG.blask * migotO; blaskOgnia.alpha = OG.alfa * Math.max(0.35, gra.mroczek / 0.8) * (1 - 0.88 * (klimat && !gra.krypta ? ileDnia(KLIMAT, gra.mroczek || 0) : 0));   // v867: za dnia ogień świeci słabiej
    blaskOkna.position.set(CHATA.okno.x, CHATA.okno.y + 20); blaskOkna.width = blaskOkna.height = 170; blaskOkna.alpha = 0.6 * Math.max(0.2, gra.mroczek / 0.8) * (1 - stanRys.bezDachu);
    blaskIzby.position.set(CHATA.palenisko.x, CHATA.palenisko.y + 20); blaskIzby.width = blaskIzby.height = 190 * migot; blaskIzby.alpha = 0.09 * stanRys.bezDachu * Math.max(0.3, gra.mroczek / 0.8); blaskIzby.tint = 0xff9a58;   // v179 (Patryk: „za jasne, nie widać podłogi”): było 0,5 i biel

    // ciemność: zalewamy ekran nocą i wycinamy światło
    // Ciemność nocy. Od 25 XI 16:49 do 26 XI komentarz połykał tu drawRect, więc ciemności nie było wcale (noc robiły same grafiki).
    // Patryk, 26 XI 12:06: „można minimalnie, ale poza krawędziami widać, że noc”: lekka warstwa, kręgi światła ją wycinają.
    ciemnoscG.clear(); ciemnoscG.beginFill(0x05060b, gra.mroczek * 0.55 * (1 - (KLIMAT && KLIMAT.dzien && KLIMAT.dzien.bezMroku || 0) * DZIEN.ile)); ciemnoscG.drawRect(0, 0, vw, vh); ciemnoscG.endFill();
    kreski.alpha = 0;   // ukośne kreskowanie ciemności wyłączone (Patryk, 25 XI 19:10: „usuń je, przeszkadzają”)
    const stawStempel = (s, x, y, r, al) => { s.position.set(ox + x * zz, oy + y * zz); s.width = s.height = r * 2 * zz; s.alpha = al; };
    if (kr) kr.swiatla(gra, czas, stawStempel, plomykVfx);
    stawStempel(swiatloBoh, b.x, b.y - 30, 360 + 260 * stanRys.fiolet, 1);
    stawStempel(swiatloOgnia, fx + RYS.ogien.swiatloDx, fy - 10, RYS.ogien.swiatlo * migotO, 0.95);
    if (rzeczyZiemi) rzeczyZiemi.krok(gra, czas, dt, stawStempel);   // v791
    plomienieRzeczy.forEach((p, i) => {                                   // pochodnia przy furtce
      const m = 0.9 + Math.sin(czas * 11.3 + i) * 0.06 + Math.sin(czas * 7.1 + 2 * i) * 0.05;
      stawStempel(swiatlaPochodni[i], p.x, p.y + 20, 170 * m, 0.8);
      const bl = blaskiPochodni[i]; bl.position.set(p.x, p.y); bl.width = bl.height = 130 * m; bl.alpha = 0.6 * Math.max(0.3, gra.mroczek / 0.8);
      plomykVfx(p.x, p.y, 46 * m, i, 0.85); if (gra.mroczek > 0.4) cmyVfx(p.x, p.y - 34, i);
    });
    if (CHATA_WIEDZMY) for (const l of CHATA_WIEDZMY.slupy)       // v188: woda faluje przy słupach chaty (stoją w wodzie)
      if (Math.random() < dt * 0.35) pierscienie.push({ x: l.x, y: l.y + 2, r0: 9, r1: 30, t: 0, czas: 1.8, kolor: 0x4a5e50, ziemia: true, gr: 1.5, alfa: 0.2 });   // v193 (Antigravity): ciemniejsze, szarozielone
    if (blaskKotla) {
      const k = CHATA_WIEDZMY.kociol, m = 0.9 + 0.07 * Math.sin(czas * 3.1) + 0.05 * Math.sin(czas * 7.7), nc = Math.max(0.3, gra.mroczek / 0.8);
      // audyt_v348 (02_Bagno Paczka 2.5 #4): miękka, pulsująca zielona poświata od kociołka podświetlająca schody, pale i wejście chaty
      if (!bagnoKociolBlask) {
        bagnoKociolBlask = new P.Sprite(T.cieplo); bagnoKociolBlask.anchor.set(0.5); bagnoKociolBlask.blendMode = P.BLEND_MODES.ADD;
        bagnoKociolBlask.tint = 0x58e878; blaski.addChild(bagnoKociolBlask);
      }
      bagnoKociolBlask.position.set(k.x, k.y - 16);
      bagnoKociolBlask.width = bagnoKociolBlask.height = 250 * m;
      bagnoKociolBlask.alpha = 0;   // v500 (Sal 18 XII: „zostawić samo bulgotanie, kółka zielone wywalić”): bez zielonej poświaty
      // subtelna zielona poświata na bohaterze, gdy stoi przy schodach i kociołku (kontrast z ciepłym ogniskiem)
      const dKoc = Math.hypot(b.x - k.x, (b.y - k.y) * 1.25);
      if (dKoc < 210 && b.flash <= 0) {
        const gK = (1 - dKoc / 210) * 0.38 * m;
        const curT = bohS.tint || 0xffffff;
        const cr = Math.max(0, Math.round(((curT >> 16) & 255) * (1 - 0.32 * gK)));
        const cg = Math.min(255, Math.round(((curT >> 8) & 255) + 46 * gK));
        const cb = Math.min(255, Math.round((curT & 255) + 12 * gK));
        bohS.tint = (cr << 16) | (cg << 8) | cb;
      }
      // audyt_v348 (02_Bagno Paczka 2.6 #2–3): ciche bulgotanie kociołka skalowane odległością + leniwa zielona para i iskierki
      if (dKoc < 460 && Math.random() < dt * 0.28) {
        const glK = Math.max(0.10, (1 - dKoc / 460) * 0.52);
        gra.zdarzenia.push({ typ: 'probka', n: 'kociol-bulgot', glos: glK, odstep: 3.8 });
      }
      if (Math.random() < dt * 3.6) {
        obloczek(WYWAR.x + losuj(-9, 9), WYWAR.y - 3, 9 + losuj(-6, 8), losuj(-36, -20), 5, losuj(15, 24), losuj(1.5, 2.3), 0.16, 0xa3b08c, false);   // v500: szara para zamiast zielonej
      }
      if (false && Math.random() < dt * 1.4) {   // v500: bez zielonych iskierek
        obloczek(k.x + losuj(-10, 10), k.y - 22, 10 + losuj(-8, 8), losuj(-56, -30), 1.4, 2.2, losuj(0.7, 1.2), 0.78, 0xa8ff9c, false);
      }
      if (!kociolBable && obrazyKurhanu['kociol-bagno']) kociolBable = zrobKociolBagna(P, obrazyKurhanu['kociol-bagno'], aktorzy, (WZORCE.find(w => w.id === 'chataw') || {}).tint || 0xffffff, przeswit, T.cieplo);   // v884: nowy kocioł, wywar i bąble w kociol-bagno.js
      if (kociolBable && !pomin(1)) kociolBable.krok(POL.dt2, czas);
      if (false) { const kp = vfxStaly('kociol-para', blyskiC); if (kp) {   /* v500: bez zielonych kółek (animacja naparu) */ const T = VT['kociol-para']; kp.sp.texture = T[Math.floor(czas * 9) % T.length]; kp.sp.anchor.set(0.5, 0.75); kp.sp.blendMode = P.BLEND_MODES.ADD; kp.sp.scale.set(95 / T[0].width * 0.6); kp.sp.scale.y *= 0.5; kp.c.position.set(k.x - 4, k.y - 24);   /* v484 (Sal: „źle wklejone”): napar mieści się w misie, nie wylewa się za brzeg */   /* plan naprawczy 2.3: napar o ok. 47% mniejszy, spłaszczony w owal wnętrza kotła */ kp.c.alpha = 0.8; } }   // v307: bulgocze
      blaskKotla.position.set(k.x, k.y - 14); blaskKotla.width = blaskKotla.height = 170 * m; blaskKotla.alpha = 0;   // v500: bez zielonej plamy
      stawStempel(swiatloKotla, k.x, k.y - 10, 150 * m, 0.7);
    }
    latarnieS.forEach((L, i) => {                                         // pochodnie na bagnie: światło maleje, gdy mgła je dusi
      const o = gra.latarnie ? gra.latarnie[i].ogien : 0, jest = o > 0.001;
      const m = (0.9 + Math.sin(czas * 10.7 + i * 1.7) * 0.06 + Math.sin(czas * 6.3 + i) * 0.05) * (0.45 + 0.55 * Math.min(1, o * 1.5)) * (o < 0.15 ? 0.75 + 0.25 * Math.sin(czas * 23 + i) : 1);
      L.pal.visible = jest; L.zgas.visible = !jest;
      stawStempel(swiatlaLatarni[i], L.x, L.y + 20, LATARNIA.zasieg * m, jest ? 0.85 : 0);
      L.blask.visible = jest; L.blask.position.set(L.x, L.y); L.blask.width = L.blask.height = 150 * m; L.blask.alpha = 0.6 * Math.max(0.3, gra.mroczek / 0.8);
      if (jest) { plomykVfx(L.x, L.y, 48 * m, i + 3, 0.85 * Math.min(1, o * 1.5)); if (gra.mroczek > 0.4) cmyVfx(L.x, L.y - 36, i + 2); }
    });
    // Przemiana rycerza (Patryk, 25 XI 21:58: „nie widać, żeby dawał takiego efektu”): żar rośnie w nim i rozświetla noc,
    // z ciała bije czarny dym i iskry, po ziemi co chwilę idzie krąg ognia. Po przemianie żar zostaje słabszy.
    {
      const e = gra.wrogowie.find(w => w.typ.boss);
      let moc = 0, r = 0;
      if (e && e.stan === 'przemiana') {
        const q = ogr(e.t / e.typ.przemiana.czas, 0, 1), fala = Math.sin(Math.PI * q);
        moc = (0.35 + 0.65 * fala) * (0.85 + 0.15 * Math.sin(czas * 23)); r = 220 + 260 * fala;
        const film = filmW[e.typ.nazwa] && filmW[e.typ.nazwa].filmPrzemiany, wiedz = !!e.typ.czary, kolP = wiedz ? 0x7fae6a : 0xff5a20;   // v831: na zbliżeniu film ma być widać, więc dymu mniej, a wstrząs i krąg ognia tylko wtedy, gdy wychodzą rogi, pęka rękawica i łapa idzie w górę
        if (film) { const M = wiedz ? [0.27, 0.86] : [0.25, 0.45, 0.76], i = M.filter(m => q >= m).length; if (i > (e._przemM || 0)) { e._przemM = i; pierscienie.push({ x: e.x, y: e.y, r0: 20, r1: 190 + 40 * i, t: 0, czas: 0.7, kolor: kolP, ziemia: true }); gra.wstrzas = Math.max(gra.wstrzas, i === 2 ? 9 : 5); } moc *= 0.7; }
        dymBossaNa -= dt; pierscienBossaNa -= dt;
        if (dymBossaNa <= 0) {
          dymBossaNa = film ? 0.16 : 0.07;
          if (film) obloczek(e.x + losuj(-46, 46), e.y - losuj(0, 30), losuj(-30, 30), losuj(-50, -20), 8, losuj(20, 32), losuj(0.8, 1.3), 0.22, 0x140c0a, false);
          else obloczek(e.x + losuj(-30, 30), e.y - losuj(30, 120), losuj(-25, 25), losuj(-70, -35), 8, losuj(26, 44), losuj(1, 1.6), 0.3, 0x140c0a, false);
          if (!(film && wiedz) && Math.random() < 0.6) obloczek(e.x + losuj(-40, 40), e.y - losuj(20, 130), losuj(-60, 60), losuj(-140, -60), film ? 0.9 : 2, film ? 1.5 : 3, losuj(0.5, 0.9), 0.95, 0xff9a40, false);
        }
        if (!film && pierscienBossaNa <= 0) { pierscienBossaNa = 0.9 - 0.5 * q; pierscienie.push({ x: e.x, y: e.y, r0: 20, r1: 150 + 120 * fala, t: 0, czas: 0.6, kolor: 0xff5a20, ziemia: true }); gra.wstrzas = Math.max(gra.wstrzas, 3 + 6 * fala); }
      } else if (e && e.faza === 2) { moc = 0.3 + 0.08 * Math.sin(czas * 5); r = 170; }
      if (e && moc === 0 && e.stan !== 'martwy') { blaskBossa.visible = false; stawStempel(swiatloBossa, e.x, e.y - 60, 175 + 10 * Math.sin(czas * 2.2), 0.55); }   // v295 (plan 3.10): bossa zawsze widać w ciemności, miękka plama światła wokół niego
      else if (e) { blaskBossa.visible = moc > 0; blaskBossa.position.set(e.x, e.y - 70); blaskBossa.width = blaskBossa.height = r * 1.8; blaskBossa.alpha = 0.45 * moc * Math.max(0.4, gra.mroczek / 0.8); stawStempel(swiatloBossa, e.x, e.y - 60, r, Math.min(1, moc)); }
      else { blaskBossa.visible = false; swiatloBossa.alpha = 0; }
    }
    // Wstęp: nad nieobejrzanymi miejscami unoszą się drobne złote błyski, żeby było wiadomo, gdzie podejść.
    if (gra.faza === 'wstep') for (const m of MIEJSCA) {
      const wsk = gra.wskazane === m.id;                                // wskazane w podpowiedzi błyska mocniej
      if (gra.odkryte.includes(m.id) || Math.random() > dt * (wsk ? 5 : 2.5) || !miejsceCzeka(gra, m)) continue;
      if (m.opcja && Math.hypot(m.x - gra.bohater.x, m.y - gra.bohater.y) > 380) continue;   // v222: zakątek błyska dopiero z bliska
      obloczek(m.x + losuj(-18, 18), m.y - losuj(10, 40), losuj(-6, 6), losuj(-30, -14), 1.5, 2.6, losuj(0.9, 1.5), 0.9, 0xffe0a0, false);
    }
    // v506 (R2 §3): obejrzane miejsce z warstwą G błyska rzadko i chłodno z bliska: można się przyjrzeć bliżej
    if (gra.faza !== 'walka' && gra.przyjrzane) for (const m of MIEJSCA) {
      if (!m.g || (m.g.noc && m.g.noc !== NOC_KURHANU) || !gra.odkryte.includes(m.id) || gra.przyjrzane.includes(m.id) || Math.random() > dt * 1.6) continue;
      if (Math.hypot(m.x - gra.bohater.x, m.y - gra.bohater.y) > 420) continue;
      obloczek(m.x + losuj(-16, 16), m.y - losuj(10, 40), losuj(-5, 5), losuj(-26, -12), 1.4, 2.4, losuj(0.8, 1.3), 0.8, 0xc8dcff, false);
    }
    // v281 (plan 1.1): rano na bagnie złote błyski na dolnym końcu grobli, tam gdzie się wychodzi do Kurhanu.
    if (RYS.blyskiWyjscia && gra.faza === 'wedrowka' && Math.random() < dt * 6) obloczek(RYS.blyskiWyjscia.x + losuj(-40, 40), WYS - losuj(40, 260), losuj(-6, 6), losuj(-30, -14), 1.5, 2.6, losuj(0.9, 1.5), 0.9, 0xffe0a0, false);
    // Z ciała rycerza schodzi klątwa: najpierw gęsty czarny dym i żar, z każdą sekundą słabszy; o świcie złote drobiny.
    if (bossTrup) {
      const wiek = czas - bossTrup.od, sl = gra.slonce || 0, gestosc = Math.max(0, 1 - wiek / (filmW.wedrowiec ? 4 : 24));   // v839 (Ati, Kurhan): dym nad Wędrowcem schodzi po 4 s, bo przez 24 s zakrywał ciało, kiedy bohater mówi „Wędrowiec leży”
      if (Math.random() < dt * 14 * gestosc) obloczek(bossTrup.x + losuj(-35, 35), bossTrup.y - losuj(0, 30), losuj(-12, 12), losuj(-60, -30), 10, losuj(30, 52), losuj(1.6, 2.4), 0.5 * gestosc + 0.08, 0x140c0a, false);
      if (Math.random() < dt * 8 * gestosc) obloczek(bossTrup.x + losuj(-40, 40), bossTrup.y - losuj(0, 40), losuj(-30, 30), losuj(-110, -50), 2, 3, losuj(0.6, 1.1), 0.9, 0xff8a3a, false);
      if (Math.random() < dt * 10 * sl) obloczek(bossTrup.x + losuj(-70, 70), bossTrup.y - losuj(0, 60), losuj(-10, 10), losuj(-40, -18), 1.5, 2.5, losuj(1.5, 2.6), 0.85, 0xffe6a0, false);
    }
    portaleG.clear();
    // v180: portal z rysunków. 0–0,5 s ziemia pęka (rysa rośnie, czarny dym), 0,55–0,9 s szczelina gwałtownie się rozdziera
    // (z przestrzeleniem), potem oddycha; przy zamykaniu zrasta się w pionową kreskę i znika w czarnym dymie.
    const latwo3 = (q) => q * q * (3 - 2 * q);
    const portalZObrazow = (p, i, g, bl, dt) => {
      const zk = p.zamyka ? Math.max(0, 1 - p.zamyka / PORTAL_ZAMYKANIE) : 1;
      const zi = latwo3(Math.min(1, p.t / 0.5)), zz2 = Math.min(1, zk * 1.6), wWodzie = p._woda ??= !!(wirBagna && portaleZ[i] && glebia(p.x, p.y) > 0);
      const z = wWodzie ? portaleZ[i] : rozpadliny[i]; z.visible = true; z.position.set(p.x, p.y); z.alpha = zi * zz2;
      if (z.wir) {                                                     // wir: kręci się, przy otwarciu szybciej, i wciąga wodę falami do środka
        z.wir.rotation = -(czas * 1.1 + i * 1.7) - 2.5 * (1 - zi);
        if (Math.random() < dt * 1.6 * zk * zi) pierscienie.push({ x: p.x, y: p.y, r0: 95, r1: 18, t: 0, czas: 1.3, kolor: 0x7adf7a, ziemia: true, gr: 2, alfa: 0.35 });
        if (Math.random() < dt * 5 * zk * zi) obloczek(p.x + losuj(-40, 40), p.y + losuj(-14, 14), 0, losuj(-22, -10), 2, losuj(6, 10), losuj(0.5, 0.9), 0.35, 0x5aa860, false);   // bąble i zgniła para
        z.scale.set(0.24 * (0.45 + 0.55 * zi) * (0.85 + 0.15 * zz2), 0.24 * (0.3 + 0.7 * zi) * (0.85 + 0.15 * zz2));
      } else {                                                         // v659: ziemia pęka wzdłuż: najpierw wąska rysa, potem się rozwiera; przy zamykaniu schodzi się z powrotem
        if (rozdarcia?.gotowe()) { z.visible = false; rozdarcia.klatka(p, zk, dt); }
        else z.scale.set(0.30 * (0.55 + 0.45 * zi), 0.30 * (0.12 + 0.88 * zi) * (0.35 + 0.65 * zk));
        if (Math.random() < dt * 7 * zk * zi) obloczek(p.x + losuj(-70, 70), p.y + losuj(-8, 8), losuj(-7, 7), losuj(-34, -16), 5, losuj(14, 26), losuj(1.0, 1.8), 0.34, 0x0a070c, false);   // ciemny dym z głębi
        if (Math.random() < dt * 9 * zk * zi) obloczek(p.x + losuj(-55, 55), p.y + losuj(-6, 6), losuj(-6, 6), losuj(-70, -34), 1.6, 0.6, losuj(0.8, 1.5), 0.9, RP.iskra, false);   // iskry unoszące się ze szczeliny
      }
      let o = p.t < 0.55 ? 0 : Math.min(1, (p.t - 0.55) / 0.35); o = o < 1 ? latwo3(o) * 1.18 : 1 + 0.18 * Math.max(0, 1 - (p.t - 0.9) / 0.25);   // rozdarcie z przestrzeleniem
      const H = 175 * Math.min(1, o) * (0.35 + 0.65 * zk), W = 40 * Math.min(1, o) * zk, sr = p.y + 4;
      if (o > 0.01 && !p.zamyka && !portaleS.some(k => k.p === p)) {   // v806: słup dymu dostaje własne miejsce i zostaje w nim do końca, także po zrośnięciu szczeliny
        const k = portaleS.find(q => !q.p) || portaleS[i]; k.p = p; k.t = k.kon = 0; k.zw = p.x * 7 % 2 < 1 ? 1 : -1; k.tempo = 1 + 0.03 * (p.y % 5 - 2); k.faza = p.x % 6; k.position.set(p.x, p.y); k.zIndex = p.y - 3;
      }
      g.clear(); g.zIndex = p.y - 2.9;
      if (!p._pek && p.t > 0.55) { p._pek = true; gra.wstrzas = Math.max(gra.wstrzas, 4); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; kurz(p.x + Math.cos(a) * 20, p.y + Math.sin(a) * 9, a, 1, 1.6); } }
      if (p.t < 0.55 && Math.random() < dt * 14) obloczek(p.x + losuj(-30, 30), p.y + losuj(-8, 8), losuj(-6, 6), losuj(-40, -20), 3, losuj(10, 16), losuj(0.7, 1.1), 0.45, 0x0c0610, false);   // rysa dymi
      const puls = 0.85 + 0.15 * Math.sin(czas * 7 + i * 2);
      bl.position.set(p.x, p.y - 14); bl.width = Math.max(60, W * 9 + 120 * zi) * puls; bl.height = Math.max(40, H * 0.9 + 50 * zi); bl.alpha = (0.1 + 0.6 * Math.max(0, 1 - Math.abs(p.t - 0.62) / 0.16)) * Math.max(zi * 0.5, Math.min(1, o)) * zk;   // v659: słabiej, żeby wnętrze rany zostało czarne; mocny błysk tylko w chwili rozdarcia
      stawStempel(swiatlaPortali[i], p.x, p.y - 20 - H * 0.4, (90 + H * 0.8) * puls, 0.75 * Math.max(zi * 0.4, Math.min(1, o)) * zk);
    };
    {
      const otwarte = (gra.portale || []).filter(p => p.otwarty && !p.ukryty);   // v251: ukryte portale Kurhanu (noce 1–3) nie są rysowane
      rozdarcia?.ruszaj(dt);
      if (przejscia) przejscia.ruszaj(gra.wrogowie, dt);
      if (rana?.gotowe()) { for (const p of otwarte) if (rana.nowa(p) && !p.zamyka) skazaObraz.serce(); rana.ruszaj(otwarte, dt, czas, b, Math.sign(bohS.scale.x) || 1, przejscia); }   // znak na dłoni pęka i puszcza krew
      for (const k of portaleS) {   // v806: dym z filmu; po zamknięciu odrywa się od ziemi, unosi i rozwiewa przez 1,7 s
        k.visible = !!k.p; if (!k.p) continue;
        const trwa = !k.p.zamyka && otwarte.includes(k.p); if (trwa) k.t = k.p.t - 0.55; else { k.t += dt; k.kon += dt; }
        const e = Math.min(1, k.kon / 1.7), kr = 1 - latwo3(e), rs = 0.75 + 0.25 * Math.min(1, k.t / 0.35), zar = Math.max(0, 1 - k.kon / 0.45); if (e >= 1) { k.p = null; k.visible = false; continue; }
        for (const s of k.kleby) {
          const u = k.t - s.d.poz; s.visible = s.zar.visible = u >= 0; if (u < 0) continue;
          const kl = Math.floor(u < 1 ? u * 20 : 20 + (u - 1) * s.d.kls * k.tempo % 48), kx = s.d.sx * rs * k.zw * (1 + 0.16 * e), ky = s.d.sy * (1 + 0.1 * e);
          s.texture = KLEBY[kl]; s.scale.set(kx, ky); s.y = s.d.y - 60 * e; s.alpha = (s.d.n ? 0.97 : 0.85) * kr; s.tint = RP.dymFilm ?? 0x3a302c;
          s.zar.visible = zar > 0; s.zar.texture = KLEBY_ZAR[kl]; s.zar.scale.set(kx * 2, ky * 2); s.zar.y = s.y; s.zar.alpha = (s.d.n ? 0.42 : 0.3) * zar * (0.8 + 0.2 * Math.sin(czas * 4.7 + k.faza + s.d.n) * Math.sin(czas * 2.1 + k.faza));
        }
      }
      const zeSwiatlem = rana?.swieca ? rana.swieca() : otwarte;
      for (let i = 0; i < NPORT; i++) {
        const p = zeSwiatlem[i], bl = blaskiPortali[i], g = szczeliny[i];
        bl.visible = g.visible = !!p; if (portaleZ[i]) portaleZ[i].visible = false; rozpadliny[i].visible = false;
        if (!p) { swiatlaPortali[i].alpha = 0; continue; }
        if (rana?.gotowe()) {   // v807: światło rany: czerwony odblask na trawie i słaby krąg widoczności
          const m = rana.moc(p), pu = 0.88 + 0.12 * Math.sin(czas * 2.6 + p.x % 6.28); g.clear(); bl.position.set(p.x, p.y - 6); bl.width = 340 * pu; bl.height = 150 * pu; bl.alpha = (RP.krag ? 0.12 : 0.20) * m;
          stawStempel(swiatlaPortali[i], p.x, p.y - 110, 235 * pu, 0.85 * m); if (!p._pek && p.t > (rana.wstrzas ?? RANA.krew + 0.5)) { p._pek = true; gra.wstrzas = Math.max(gra.wstrzas, 4); } continue;
        }
        if (KLEBY[0].baseTexture.valid) { portalZObrazow(p, i, g, bl, dt); continue; }
        const ot = Math.min(1, p.t / 1.1), sm = ot * ot * (3 - 2 * ot), zk = p.zamyka ? Math.max(0, 1 - p.zamyka / PORTAL_ZAMYKANIE) : 1;
        const H = 150 * sm * (0.35 + 0.65 * zk), W = 38 * sm * zk * zk, gora = p.y - 6 - H, sr = p.y - 6 - H / 2;
        const puls = 0.85 + 0.15 * Math.sin(czas * 7 + i * 2);
        // ziemia pod szczeliną: wypalony krąg i obracające się znaki
        const R = 70 * sm * (0.5 + 0.5 * zk);
        portaleG.beginFill(0x050208, 0.75 * zk); portaleG.drawEllipse(p.x, p.y, R, R * 0.42); portaleG.endFill();
        portaleG.lineStyle(2, 0x9a40ff, 0.7 * zk);
        for (let k = 0; k < 12; k++) {                                     // pierścień z przerwami: runy klątwy
          const a0 = czas * 0.9 + k * TAU / 12, a1 = a0 + TAU / 12 * 0.55;
          portaleG.moveTo(p.x + Math.cos(a0) * R * 1.12, p.y + Math.sin(a0) * R * 1.12 * 0.42);
          for (let j = 1; j <= 4; j++) { const a = a0 + (a1 - a0) * j / 4; portaleG.lineTo(p.x + Math.cos(a) * R * 1.12, p.y + Math.sin(a) * R * 1.12 * 0.42); }
        }
        portaleG.lineStyle(1.5, 0xff5a30, 0.5 * zk * puls); portaleG.drawEllipse(p.x, p.y, R * 0.8, R * 0.8 * 0.42); portaleG.lineStyle(0);
        // szczelina: soczewka od ziemi w górę, brzeg drga co klatkę
        g.clear(); g.zIndex = p.y - 3;
        if (H > 2) {
          const N = 14, L = [], Pr = [];
          for (let k = 0; k <= N; k++) {
            const q = k / N, y = gora + q * H, sz = Math.sin(Math.PI * q) * W;
            L.push(p.x - sz * (1 + losuj(-0.18, 0.18)) + losuj(-1.5, 1.5), y); Pr.push(p.x + sz * (1 + losuj(-0.18, 0.18)) + losuj(-1.5, 1.5), y);
          }
          const obrys = [];
          for (let k = 0; k <= N; k++) obrys.push(L[k * 2], L[k * 2 + 1]);
          for (let k = N; k >= 0; k--) obrys.push(Pr[k * 2], Pr[k * 2 + 1]);
          g.lineStyle(10, 0x7a20e0, 0.28 * puls); g.drawPolygon(obrys);
          g.lineStyle(4, 0xb060ff, 0.7); g.beginFill(0x030106, 0.97); g.drawPolygon(obrys); g.endFill();
          g.lineStyle(1.5, 0xf4dcff, 0.9 * puls); g.drawPolygon(obrys); g.lineStyle(0);
          for (let k = 0; k < 4; k++) {                                    // w środku: czerwone drobiny, jak oczy w ciemności
            const q = (czas * 0.35 + k * 0.27 + i * 0.13) % 1, yy = gora + H * (0.2 + 0.6 * q), xx = p.x + Math.sin(czas * 2 + k * 1.7) * W * 0.35 * Math.sin(Math.PI * q);
            g.beginFill(0xff3a1a, 0.6 * Math.sin(Math.PI * q)); g.drawCircle(xx, yy, 1.6); g.endFill();
          }
          if (Math.random() < dt * 4 * zk && W > 6) {                      // wyładowanie z brzegu do ziemi
            const st = Math.random() < 0.5 ? -1 : 1, y0 = gora + H * losuj(0.3, 0.8); let x = p.x + st * W * 0.8, y = y0;
            g.lineStyle(2, 0xe8c8ff, 0.95); g.moveTo(x, y);
            for (let j = 0; j < 5; j++) { x += st * losuj(6, 16); y += losuj(2, 12); g.lineTo(x, y); }
            g.lineStyle(0);
          }
          if (p.t < 0.3) { const fl = 1 - p.t / 0.3; g.beginFill(0xf0d8ff, 0.8 * fl); g.drawEllipse(p.x, sr, 18 + 40 * (1 - fl), H * 0.6); g.endFill(); }   // błysk przy otwarciu
        }
        bl.position.set(p.x, sr); bl.width = Math.max(20, W * 7) * puls; bl.height = Math.max(20, H * 1.7); bl.alpha = 0.6 * sm * zk;
        stawStempel(swiatlaPortali[i], p.x, sr, (90 + H * 0.9) * puls, 0.75 * sm * zk);
        if (Math.random() < dt * 16 * zk * sm) {                           // dym wciągany do środka
          const a = Math.random() * TAU, d = losuj(60, 110), x0 = p.x + Math.cos(a) * d, y0 = sr + Math.sin(a) * d * 0.6;
          obloczek(x0, y0, (p.x - x0) * 1.2, (sr - y0) * 1.2, 3, 1, 0.8, 0.7, Math.random() < 0.3 ? 0x2a0a40 : 0xb070ff, false);
        }
      }
    }
    TOTEMY.forEach((t, i) => {                                            // totemy świecą fioletem, żeby było widać, skąd przyjdą
      const puls = 0.85 + 0.15 * Math.sin(czas * 2.1 + i * 1.7), jest = (totemyS.length > 0 || t.wzorzec) && !(gra.totemy && gra.totemy[i].zniszczony);
      const bud = stanRys.totemBudzi != null ? Math.max(0, 1 - (czas - stanRys.totemBudzi) / 4) : 0;   // rozbłysk, gdy jego dotknięcie budzi noc
      stawStempel(swiatlaTotemow[i], t.x, t.y - 50, 150 * puls * (1 + 1.5 * bud), jest ? 0.3 + 0.6 * bud : 0);   // już tylko znak, nie brama: słabsze światło
      const bl = blaskiTotemow[i]; bl.visible = jest; bl.position.set(t.x, t.y - 30); bl.width = bl.height = 200 * puls; bl.alpha = (0.2 + 0.8 * bud) * Math.max(0.3, gra.mroczek / 0.8); bl.width = bl.height = 200 * puls * (1 + 1.5 * bud);
    });
    mglaW.forEach((m, i) => { m.t.tilePosition.set(czas * (i ? -9 : 6), czas * (i ? 2 : -1.5)); m.t.alpha = m.a * (0.45 + 0.55 * Math.min(1, (gra.mroczek || 0) / 0.8)) * (1 - DZIEN.ile); });   // v253
    { const n = Math.min(1, (gra.mroczek || 0) / 0.7);   // v254: latarnie migoczą, sekrety świecą, dopóki czekają; skrzynia otwarta po E
      for (const l of latarnieWOW) if (l.b.og) { const y = l.b.y - l.b.og, cel = b.y > l.b.y && Math.abs(b.x - l.b.x) < 24 && y > b.y - 96 ? 1 : 0; l.zak = (l.zak || 0) + (cel - (l.zak || 0)) * Math.min(1, dt * 10); if (CHATA_WIEDZMY && Math.abs(l.b.x - CHATA_WIEDZMY.prog.x) < 60 && Math.abs(l.b.y - CHATA_WIEDZMY.prog.y) < 70) l.zg = stanRys.izbaW || 0; }   // v555: bohater stoi przed świecą i zasłania płomień
      for (const l of latarnieWOW) if (l.b.plomien && !l.b.zywy && !l.swk && !l.lat && !(l.zak > 0.9) && !(l.zg > 0.4)) plomykVfx(l.b.x, l.b.og ? l.b.y - l.b.og + 6 : l.b.y - l.b.szer * 0.6, l.b.og ? 20 * l.b.sila : 32, l.f, 0.9 * (1 - (l.zak || 0)));   // v548: żywy ogień w koszach A3
      if (plomykiSwiec && !pomin(0)) { const g = plomykiSwiec; if (!g.parent) { g.blendMode = P.BLEND_MODES.ADD; blyskiC.addChild(g); } g.clear();   // v887 (Sal: „delikatne płomyki świeczek”): płomyk na każdym knocie, 7 j. wysoki
        for (const l of latarnieWOW) if ((l.swk || l.lat) && !(l.zg > 0.4)) (l.swk || l.lat).forEach(([x, y], i) => { const W = l.lat ? 2.1 : 1, f = l.f + i * 1.9, h = W * (6.6 + 0.9 * Math.sin(czas * 6.1 + f) * Math.sin(czas * 2.7 + f)), w = 0.5 * Math.sin(czas * 3.3 + f), a = 0.8 * (1 - (l.zak || 0));
          for (const [k, kol, q] of [[W, 0xe8862c, 0.55], [0.62 * W, 0xffd890, 0.75]]) { g.beginFill(kol, a * q); g.moveTo(x - 1.7 * k, y - 1.4 * W); g.quadraticCurveTo(x - 1.7 * k, y - h * 0.5 * k / W, x + w, y - h * k / W); g.quadraticCurveTo(x + 1.7 * k, y - h * 0.5 * k / W, x + 1.7 * k, y - 1.4 * W); g.quadraticCurveTo(x, y + 0.6 * W, x - 1.7 * k, y - 1.4 * W); g.endFill(); } }); }
      for (const l of latarnieWOW) if (l.b.plomien && !l.swk && !(l.zak > 0.9) && !(l.zg > 0.4) && Math.random() < dt * 1.6 * (l.b.sila || 1) && Math.hypot(l.b.x - b.x, l.b.y - b.y) < 900) iskryOgnia.sypnij(l.b.x, l.b.og ? l.b.y - l.b.og : l.b.y - l.b.szer * 0.6, l.b.y + 3, 1, { rozrzut: 5, moc: 0.75, wiel: 0.85, strzal: 0.06 });   // v620: iskry z pochodni i koszy
      latarnieWOW.forEach((l, i) => { const m = 0.85 + 0.1 * Math.sin(czas * 7.1 + l.f) * Math.sin(czas * 2.3 + l.f) + (l.b.zywy ? 0.05 * Math.sin(czas * 13.7 + l.f * 3) * Math.sin(czas * 5.1 + l.f) : 0), gs = l.b.zywy ? 0.5 : 1, y = l.b.og ? l.b.y - l.b.og : l.b.y - l.b.szer * l.b.h * (l.g ? 0.61 : 0.78), sl = l.b.sila || 1;   // v783: blask w kloszu, nie na haku
        l.s.position.set(l.b.og ? l.b.x : l.b.x + 14, y); l.s.width = l.s.height = 150 * m * sl; l.s.alpha = (0.25 + 0.6 * n) * gs * (1 - 0.7 * (l.zak || 0)) * (1 - (l.zg || 0));   // v592: lampa na ścianie od drzwi gaśnie, gdy ściana znika po wejściu   // v559 (Sal: „zmniejszyć ten blask”): kosze z żywym ogniem świecą o połowę słabiej
        if (l.g) { l.g.alpha = 0.8 + 0.2 * m; if (l.k) l.k.tint = 0xffcf96; l.s.tint = 0xffc47a; l.s.width = l.s.height = 190 * m; l.s.alpha = 0.6 + 0.3 * n; }
        if (l.swk) { l.s.width = l.s.height = 40 * m; l.s.alpha = (0.12 + 0.3 * n) * (1 - 0.7 * (l.zak || 0)) * (1 - 0.6 * DZIEN.ile); }
        stawStempel(swiatlaWOW[i], l.b.x + (l.g ? 13 : 0), y + (l.g ? 10 : 40), (l.k ? 300 : 210) * m * sl, 0.25 + 0.55 * n);
        if (l.k) { const wys = PLAMA_OGNIA !== 0xff8a38 && l.b.og > 90 ? 1 : 0; l.k.position.set(l.b.x, l.b.y + 6 - wys * 34); const q = (l.b.plomien ? 1 : 0.85) * sl * (wys ? 0.8 : 1); l.k.width = 430 * m * q; l.k.height = 235 * m * q; l.k.alpha = (0.42 + 0.3 * n) * (l.b.plomien ? 1 : 0.62) * (l.b.zywy ? 0.6 : 1) * (wys ? 0.6 : 1) * (l.swk ? 0.6 * (1 - 0.85 * DZIEN.ile) : 1); } });   // v841: lampa wysoko na ścianie świeci słabiej i bliżej ściany, nie na poręcz
      if (plamaOgniska) { const m = 1 + 0.05 * Math.sin(czas * 6.3) * Math.sin(czas * 2.1); const q = 1 - 0.35 * DZIEN.ile; plamaOgniska.width = 780 * m * q; plamaOgniska.height = 430 * m * q; plamaOgniska.alpha = (0.34 + 0.3 * n) * (1 - 0.72 * DZIEN.ile); }   // v886: za dnia mały, delikatny krąg przy kamieniach
      for (const q of blaskiSekretow) { const uzyty = gra.sekrety && gra.sekrety[q.b.sekret] === NOC_KURHANU, p = 0.85 + 0.15 * Math.sin(czas * 1.7 + q.b.x);
        q.s.visible = !uzyty; q.s.position.set(q.b.x, q.b.y - q.b.szer * q.b.h * 0.45); q.s.width = q.s.height = q.b.szer * 1.6 * p; q.s.alpha = 0.18 + 0.4 * n;
        if (false && q.b.rodzaj === 'oltarz' && !uzyty) { const o = vfxStaly('oltarz-puls', vfxZiemia); if (o) { const T = VT['oltarz-puls']; o.sp.texture = T[Math.floor(czas * 8) % T.length]; o.sp.blendMode = P.BLEND_MODES.ADD; o.sp.anchor.set(0.5, 0.62); o.sp.scale.set(q.b.szer * 1.9 / T[0].width); o.c.position.set(q.b.x, q.b.y + 6); o.c.alpha = 0.45 + 0.45 * n; } } }   // v308: pulsująca pieczęć pod ołtarzem
      for (const q of skrzynieS) {
        const o = !!(gra.sekrety && gra.sekrety[q.bd.sekret]);
        if (o && !q.otwarta) {
          q.otwarta = true;
          for (const sp of q.zam) sp.visible = false;
          if (czas < 0.25) {
            // Skrzynia była już zebrana w zapisanym stanie: znika od razu bez animacji
            q.znika = 0;
            for (const sp of q.otw) sp.visible = false;
            if (q.cien) q.cien.visible = false;
          } else {
            // Świeżo otwarta skrzynia: płynne zanikanie 0.42 s + krótki błysk/kurz
            q.znika = 0.42;
            for (const sp of q.otw) { sp.visible = true; sp.alpha = 1; }
            for (let k = 0; k < 8; k++) obloczek(q.bd.x + losuj(-22, 22), q.bd.y - losuj(10, 36), losuj(-24, 24), losuj(-55, -18), 2, losuj(6, 11), losuj(0.35, 0.65), 0.72, k % 2 ? 0xffdc90 : 0x8e8a80, k % 2 === 1);
          }
        }
        if (q.otwarta && q.znika > 0) {
          q.znika = Math.max(0, q.znika - dt);
          const al = q.znika / 0.42;
          for (const sp of q.otw) { sp.alpha = al; sp.visible = al > 0.01; }
          if (q.cien) { q.cien.alpha = 0.72 * al; q.cien.visible = al > 0.01; }
        }
      } }
      ozdobyZGifow(gra);
      for (const b of bujaneWz) b.s.rotation = b.kat * (Math.sin(czas * 6.283 / b.okres) + 0.24 * Math.sin(czas * 16.6 / b.okres));   // v568: pętla na dębie
    for (const m of mglyZiemi) { const mx = m.x + Math.sin(czas * 0.05 + m.f) * 120, qB = Math.min(1, Math.max(0, (Math.hypot(mx - b.x, (m.y - b.y) * 1.6) - 160) / 300)); m.sp.position.set(mx, m.y); m.sp.alpha = m.a * (0.65 + 0.35 * Math.sin(czas * 0.13 + m.f * 2)) * (0.3 + 0.7 * qB) * (1 - DZIEN.ile); }   // v253
    for (const o of totemyS) {
      const st = gra.totemy && gra.totemy[o.i];
      if (st && st.zniszczony) {                                          // rozbity: przewrócony, szary, bez dymu
        o.sp.texture = R[o.t.rys + '_00'].t; o.sp.rotation = o.t.x < 1600 ? -1.25 : 1.25; o.sp.tint = 0x5a5560; o.sp.alpha = 0.9; continue;
      }
      const k = Math.floor(czas * TOTEM_FPS + o.faza) % TOTEM_KLATEK; o.sp.texture = R[o.t.rys + '_' + String(k).padStart(2, '0')].t;
      o.sp.rotation = st && st.flash > 0 ? Math.sin(czas * 80) * 0.04 : 0; o.sp.tint = st && st.flash > 0 ? 0xffd0ff : 0xffffff;
      { const pl = vfxStaly('totem-ogien-anim', blyskiC), T = VT['totem-ogien-anim'];   // v320 (gif Atiego): upiorny płomień na czubku totemu
        if (pl) { pl.sp.texture = T[Math.floor(czas * 10 + o.faza) % T.length]; pl.sp.blendMode = P.BLEND_MODES.ADD; pl.sp.anchor.set(0.5, 0.66); pl.sp.scale.set(64 / 256 * 1.5);
          pl.c.position.set(o.t.x + PLOMIEN_TOTEMU.dx, o.t.y - o.t.wys + PLOMIEN_TOTEMU.dy); pl.c.alpha = 0.85; pl.c.zIndex = o.t.y + 1; } }
    }
    // pasek życia totemu, gdy jest naruszony
    if (gra.totemy) for (const t of gra.totemy) {
      if (t.zniszczony || t.zycie >= TOTEM.zycie) continue;
      const w = 54, x = t.x - w / 2, y = t.y - 175, q = Math.max(0, t.zycie / TOTEM.zycie);
      znaki.lineStyle(0); znaki.beginFill(0x000000, 0.6); znaki.drawRect(x - 1, y - 1, w + 2, 7); znaki.endFill();
      znaki.beginFill(0xa868ff, 0.9); znaki.drawRect(x, y, w * q, 5); znaki.endFill();
    }
    // łup na ziemi: mikstury lekko podskakują i świecą
    pulaLupu.start(); pulaCieniLupu.start(); pulaPodpisow.start();
    for (const l of gra.lup || []) {
      const sp = pulaLupu.wez(), f = R && R.mikstura;
      if (!l.wbity) { const cl = pulaCieniLupu.wez(), sz = l.typ === 'sprzet' ? 34 : 26, h = Math.abs(Math.sin(czas * (l.typ === 'sprzet' ? 2.2 : 3) + l.x)); cl.position.set(l.x, l.y + 1); cl.width = sz * (1 - 0.2 * h); cl.height = sz * 0.36 * (1 - 0.2 * h); cl.alpha = 0.7 - 0.2 * h; }
      if (l.typ === 'sprzet') {                                           // v274: sprzęt leży w snopie światła w kolorze rzadkości
        const E = EKWIPUNEK[l.id], kol = parseInt(RZADKOSC[E.rz].kolor.slice(1), 16), pl = 0.8 + 0.2 * Math.sin(czas * 3 + l.x);
        const sn = pulaLupu.wez(); sn.texture = T.iskra; sn.anchor.set(0.5, 0.92); sn.blendMode = P.BLEND_MODES.ADD; sn.tint = kol; sn.width = 34; sn.height = 230 * pl; sn.alpha = 0.55; sn.position.set(l.x, l.y + 4); sn.zIndex = l.y - 1;
        const pd = pulaLupu.wez(); pd.texture = T.iskra; pd.anchor.set(0.5); pd.blendMode = P.BLEND_MODES.ADD; pd.tint = kol; pd.width = 110 * pl; pd.height = 40 * pl; pd.alpha = 0.6; pd.position.set(l.x, l.y); pd.zIndex = l.y - 2;
        const tx = ikonaRzeczy(E.ikona); sp.blendMode = P.BLEND_MODES.NORMAL; sp.tint = 0xffffff; sp.alpha = 1;
        if (l.wbity && tx.valid) {                                         // v327 (Ati): miecz wędrowca wbity w ziemię przy kamieniu, w promieniach świtu
          sn.tint = 0xffd890; sn.width = 46; sn.height = 300 * pl; sn.alpha = 0.4; pd.tint = 0xffd890; pd.alpha = 0.45;
          sp.texture = tx; sp.anchor.set(0.84, 0.13); sp.width = sp.height = 118; sp.rotation = 2.36; sp.position.set(l.x, l.y + 2); sp.zIndex = l.y;
          if (Math.random() < dt * 3) obloczek(l.x + losuj(-10, 10), l.y - losuj(20, 90), 0, losuj(-30, -12), 1.2, 2, 1, 0.8, 0xffe0a0, true);
          continue;
        }
        if (tx.valid) { sp.texture = tx; sp.anchor.set(0.5, 0.85); sp.width = sp.height = 38; } else { sp.texture = T.iskra; sp.anchor.set(0.5); sp.width = sp.height = 26; sp.tint = kol; }
        sp.position.set(l.x, l.y - 6 - Math.abs(Math.sin(czas * 2.2 + l.x)) * 6); sp.zIndex = l.y;
        { const pt = pulaPodpisow.wez(); if (pt.text !== E.nazwa) pt.text = E.nazwa; pt.style.fill = kol; pt.position.set(l.x, l.y - 58); const bb = gra.bohater; pt.alpha = bb && Math.hypot(bb.x - l.x, bb.y - l.y) < 420 ? 1 : 0.6; }
        if (Math.random() < dt * 5) obloczek(l.x + losuj(-12, 12), l.y - 10, 0, losuj(-60, -30), 1.4, 2.2, 0.9, 0.9, kol, true);
        continue;
      }
      if (l.typ !== 'mikstura') {                                         // rzecz do plecaka: ikona z arkusza Gemini (26 XI), lekko podskakuje
        const pr = PRZEDMIOTY[l.typ], tx = ikonaRzeczy(l.typ);
        if (tx.valid) { sp.texture = tx; sp.anchor.set(0.5, 0.85); sp.blendMode = P.BLEND_MODES.NORMAL; sp.tint = 0xffffff; sp.width = sp.height = pr.z === 'rycerz' ? 40 : 30; }
        else { sp.texture = T.iskra; sp.anchor.set(0.5); sp.blendMode = P.BLEND_MODES.ADD; sp.tint = parseInt(pr.kolor.slice(1), 16) | 0x303030; sp.width = sp.height = 24; }
        sp.position.set(l.x, l.y - 2 - Math.abs(Math.sin(czas * 3 + l.x)) * 5); sp.zIndex = l.y; sp.alpha = l.t > LUP.znika - 4 && !l.trwa ? 0.5 + 0.5 * Math.sin(czas * 12) : 1;
        if (Math.random() < dt * 2) obloczek(l.x + losuj(-6, 6), l.y - 10, 0, losuj(-26, -12), 1.2, 2, 0.8, 0.8, 0xffe8b0, false);
        continue;
      }
      sp.blendMode = P.BLEND_MODES.NORMAL; sp.tint = 0xffffff;
      if (!f) { sp.visible = false; continue; }
      sp.texture = f.t; sp.anchor.set(f.ax, f.ay); const k = 26 / f.w; sp.scale.set(k);
      sp.position.set(l.x, l.y - 4 - Math.abs(Math.sin(czas * 3 + l.x)) * 6); sp.zIndex = l.y;
      sp.alpha = 1;
    }
    pulaLupu.koniec(); pulaCieniLupu.koniec(); pulaPodpisow.koniec();
    const kk = gra.kartka; kartkaS.visible = blaskKartki.visible = !!kk && !(CHATA.wz && stanRys.bezDachu < 0.5 && wWielokacie(kk.x, kk.y, CHATA.obrys)) && !(CHATA_WIEDZMY && (stanRys.izbaW || 0) < 0.5 && wWielokacie(kk.x, kk.y, CHATA_WIEDZMY.obrys));   // v587: kartka w izbie nie prześwituje przez dach
    if (kk) {
      kartkaS.position.set(kk.x, kk.y - 2 - Math.abs(Math.sin(czas * 2)) * 3); kartkaS.zIndex = kk.y;
      const pl = 0.75 + 0.25 * Math.sin(czas * 3.1);
      blaskKartki.position.set(kk.x, kk.y - 6); blaskKartki.width = blaskKartki.height = 90 * pl; blaskKartki.alpha = (0.5 - 0.38 * Math.max(DZIEN.ile, stanRys.bezDachu || 0, stanRys.izbaW || 0)) * pl;   // v898 (Sal: biała plama w izbie): w izbie i za dnia kartka tylko lekko się żarzy
    }
    {                                                                     // handlarz przy drodze
      const hs = gra.handlarz, m = hs && hs.zDala || MIEJSCE_HANDLARZA, a = hs && handlK ? hs.widac : 0;   // v627: zDala, światło na skraju mgły
      handlS.visible = handlCien.visible = blaskLatarni.visible = a > 0.01; blaskFiolki.visible = false;
      if (a > 0.01) {
        // Patryk, 27 XI 11:33: monety podrzuca tylko po zakupie albo sprzedaży (film „czeka” raz, 3 s); poza tym stoi spokojnie,
        // na pierwszych klatkach tego filmu, tam i z powrotem jak oddech. Fiolka (film „pokazuje”) czeka na lepsze miejsce.
        const pok = hs.pokazuje > 0, liczy = hs.liczy > 0, cz = KH.ANIMACJE.czeka;
        let f;
        if (pok || liczy) { const l = pok ? KH.ANIMACJE.pokazuje : cz, q = pok ? 1 - hs.pokazuje / 4 : 1 - hs.liczy / 3; f = handlK[l[Math.min(l.length - 1, Math.floor(q * l.length))]]; }
        else if (VT['handlarz-idle-anim']) { const T = VT['handlarz-idle-anim']; f = { t: T[Math.floor(czas * 7) % T.length], ax: 0.473, ay: 0.965, s: 164 / 239 }; }   /* v310 (Sal): stoi z gifa Atiego (oddech, latarnia), monety i fiolka z filmu */
        else { const sp = [cz[0], cz[1], cz[2], cz[1]]; f = handlK[sp[Math.floor(czas * 1.5) % sp.length]]; }
        const strona = gra.bohater.x < m.x ? -1 : 1;
        handlS.texture = f.t; handlS.anchor.set(f.ax, f.ay); handlS.scale.set(KH.SKALA * (f.s || 1) * strona * KH.PATRZY, KH.SKALA * (f.s || 1));
        handlS.position.set(m.x, m.y); handlS.zIndex = m.y; handlS.alpha = a; handlS.tint = 0xd2cbc2;   // audyt_v348 (01_Polana #9): delikatne przyciemnienie i wtopienie w tło
        handlCien.position.set(m.x, m.y + 2); handlCien.width = 76; handlCien.height = 24; handlCien.alpha = 0.92 * a;   // audyt_v348 (01_Polana #9): mocniejszy cień kontaktowy pod stopami
        const lx = m.x - 23 * strona, ly = m.y - 33;
        blaskLatarni.position.set(lx, ly); blaskLatarni.width = blaskLatarni.height = 80 * migot; blaskLatarni.alpha = 0.7 * a;
        stawStempel(swiatloLatarni, lx, ly + 14, 150 * migot, 0.65 * a);
        if (pok && q > 0.3 && q < 0.75) {                                 // świecąca fiolka w wyciągniętej dłoni
          const s = Math.sin((q - 0.3) / 0.45 * Math.PI); blaskFiolki.visible = true;
          blaskFiolki.position.set(m.x + 43 * strona, m.y - 35); blaskFiolki.width = blaskFiolki.height = 60 * s; blaskFiolki.alpha = 0.8 * s * a;
        }
      } else swiatloLatarni.alpha = 0;
    }
    stawStempel(swiatloOkna, CHATA.okno.x, CHATA.okno.y + 30, 150, 0.7 * (1 - stanRys.bezDachu));
    { const oD = gra.drzwi ? gra.drzwi.o : 0;                         // v192 (Antigravity): otwarte drzwi wylewają blask paleniska na próg i podwórko
      stawStempel(swiatloDrzwi, CHATA.drzwi.x, CHATA.drzwi.y + 26, 125 * migot, 0.6 * oD * (1 - stanRys.bezDachu) * RYS.swiatloDrzwi); }
    for (const S of saleWn) { const on = S.a > 0; if (!S.swiatla.length) S.swiatla = S.w.swiatla.map(() => stempel()); S.swiatla.forEach((s, i) => { s.visible = on; if (on) { const q = S.w.swiatla[i]; stawStempel(s, q.x, q.y, q.r * (1 + 0.04 * Math.sin(czas * 7 + i * 2.1) + 0.03 * Math.sin(czas * 11.3 + i)) * 1.25, 0.95 * S.a); } }); }   // v785
    stawStempel(swiatloIzby, CHATA.palenisko.x, CHATA.palenisko.y + 50, 190 * migot, 0.42 * stanRys.bezDachu);   // v193b (Patryk: przy kominku za jasno)   // ogień z paleniska oświetla izbę
    renderer.render(ciemnoscC, { renderTexture: ciemnoscRT, clear: true });

    // ekran: deszcz i czerwony błysk po ranie
    deszcz.clear();
    // v849 (Sal: „wygasić deszcz pod samym zadaszeniem wejścia do kopalni”): 0 pod dachem, 1 na dworze, brzeg miękki; x, y na ekranie
    const wIzb = CHATA.wz && stanRys.bezDachu > 0.05 ? [CHATA.obrys, 1 - stanRys.bezDachu] : CHATA_WIEDZMY && (stanRys.izbaW || 0) > 0.05 ? [CHATA_WIEDZMY.obrys, 1 - stanRys.izbaW] : null;   // v898: na dworze leje dalej, tylko do odkrytej izby nie pada
    const podDachem = KLIMAT && (KLIMAT.dachy.length || wIzb) ? (x, y) => { const wx = (x - ox) / zz, wy = (y - oy) / zz; let m = wIzb && (wWielokacie(wx, wy, wIzb[0]) || wWielokacie(wx, wy + 90, wIzb[0])) ? wIzb[1] : 1; for (const [dx, dy, rx, ry] of KLIMAT.dachy) m = Math.min(m, Math.max(0, Math.min(1, (Math.hypot((wx - dx) / rx, (wy - dy) / ry) - 0.8) / 0.2))); return m; } : null;
    if (!lekko && RYS.deszcz) {   // E0.3au: deszcz na ekranie (w Krypcie pod ziemią go nie ma)
      deszcz.lineStyle(1, 0xbec8d7, 0.22 * (1 - (gra.slonce || 0)));
      // v866: krople należą do świata, więc w marszu uciekają do tyłu razem z ziemią; wcześniej jechały z kamerą i świat wyglądał, jakby szarpał. Polana zostaje (zamknięta)
      const dX = ROZDZIAL.id === 'polana' || deszczW == null || Math.abs(ox - deszczW[0]) > 200 || Math.abs(oy - deszczW[1]) > 200 || zz !== deszczW[2] ? [0, 0] : [(ox - deszczW[0]) / vw, (oy - deszczW[1]) / vh]; deszczW = [ox, oy, zz]; stanRys.deszczD = dX;
      for (const kr of krople) {
        kr.y += kr.v * dt * 1.4 + dX[1]; kr.x -= kr.v * dt * 0.25 - dX[0]; if (dX[0] || dX[1]) { if (kr.x < -0.05) kr.x += 1.25; else if (kr.x > 1.2) kr.x -= 1.25; if (kr.y < -0.06) kr.y += 1.05; }
        if (kr.y > 1) { kr.y -= 1.05; kr.x = Math.random() * 1.2; }
        const x = kr.x * vw, y = kr.y * vh, d = 16 * kr.d;
        if (gra.napisRamka && gra.mysl.czas > 0 && pozaNapisem(gra.napisRamka, x, y) < 0.6) continue;   // v845: nie przez napis
        if (podDachem && podDachem(x, y) < 0.5) continue;   // v849
        deszcz.moveTo(x, y); deszcz.lineTo(x - d * 0.18, y + d);
      }
    }
    {
      const sl = gra.slonce || 0; slonceC.visible = sl > 0.01;
      if (slonceC.visible) {
        const m = Math.max(vw, vh);
        slonceS.position.set(vw * 0.92, -vh * 0.08); slonceS.width = slonceS.height = m * 2.2; slonceS.alpha = 0.3 * sl;
        for (const p of promienie) {
          const fal = 0.75 + 0.25 * Math.sin(czas * 0.4 + p.faza);
          p.r.position.set(vw * 0.92, -vh * 0.08); p.r.rotation = p.kat + 0.03 * Math.sin(czas * 0.15 + p.faza);
          p.r.width = m * 0.09 * p.szer; p.r.height = m * 2.2; p.r.alpha = 0.3 * sl * fal;
        }
      }
    }
    {
      const t = gra.zachod, on = t != null && t > 0 && t < 1 && !lekko, sw = gra.faza === 'swit' && (gra.switT || 0) < 5.5 && !lekko; zachodC.visible = on || sw;
      if (sw && !on) {   // v324: świt odwrotnie: chłodny mleczny błękit (2 s), potem ciepły złoty promień z prawej (1,5 s) i gaśnie
        const s = gra.switT || 0, ble = Math.max(0, 1 - s / 2.2), zl = Math.max(0, Math.min(1, (s - 1.6) / 1.5)) * Math.max(0, Math.min(1, (5.5 - s) / 1.5)), m = Math.max(vw, vh);
        zachodW.clear(); zachodW.beginFill(0x9fb2d4, 0.22 * ble); zachodW.drawRect(0, 0, vw, vh); zachodW.endFill(); zachodW.blendMode = P.BLEND_MODES.SCREEN;
        zachodS.tint = 0xffc070; zachodS.position.set(vw * 1.08, vh * 0.3); zachodS.width = zachodS.height = m * 1.6; zachodS.alpha = 0.55 * zl;
        for (const p of zachodP) { p.r.tint = 0xffd890; p.r.position.set(vw * 1.08, vh * 0.3); p.r.rotation = -p.kat + 0.03 * Math.sin(czas * 0.12 + p.faza); p.r.width = m * 0.08 * p.szer; p.r.height = m * 1.8; p.r.alpha = 0.3 * zl * (0.7 + 0.3 * Math.sin(czas * 0.35 + p.faza)); }
      }
      if (on) {
        zachodS.tint = 0xc8502a; for (const p of zachodP) p.r.tint = 0xd87040;
        const dzw = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15)), 0.8), m = Math.max(vw, vh);   // szczyt około 40%, potem gaśnie
        // v324: najpierw miedź (0–0,3), potem stalowy granat (0,3–0,6), który przechodzi w zwykłą noc
        const mi = Math.min(1, t / 0.3), gr = Math.max(0, Math.min(1, (t - 0.25) / 0.3)) * (1 - Math.max(0, (t - 0.7) / 0.3));
        const kol = ((r, g, b) => (r << 16) | (g << 8) | b)(Math.round(176 + (40 - 176) * gr), Math.round(74 + (60 - 74) * gr), Math.round(36 + (110 - 36) * gr));
        zachodW.clear(); zachodW.beginFill(kol, Math.max(0.3 * dzw * (1 - gr), 0.32 * gr) * (0.6 + 0.4 * mi)); zachodW.drawRect(0, 0, vw, vh); zachodW.endFill(); zachodW.blendMode = P.BLEND_MODES.MULTIPLY;
        zachodS.position.set(-vw * 0.08, vh * (0.55 + 0.25 * t)); zachodS.width = zachodS.height = m * (1.9 - 0.6 * t); zachodS.alpha = 0.75 * dzw;   // słońce schodzi
        for (const p of zachodP) {
          const fal = 0.7 + 0.3 * Math.sin(czas * 0.35 + p.faza);
          p.r.position.set(-vw * 0.08, vh * (0.55 + 0.25 * t)); p.r.rotation = p.kat + 0.03 * Math.sin(czas * 0.12 + p.faza);
          p.r.width = m * 0.08 * p.szer; p.r.height = m * 1.8; p.r.alpha = 0.38 * dzw * fal;
        }
      }
    }
    bolG.clear();
    { const q = b.zycie > 0 && b.zycie <= b.zycieMax * 0.15 && gra.faza === 'walka' ? 1 : 0; stanRys.maloZycia = (stanRys.maloZycia || 0) + (q - (stanRys.maloZycia || 0)) * Math.min(1, dt * (q ? 2.2 : 1.4)); const m = stanRys.maloZycia;
      if (q) { stanRys.sercePuls = (stanRys.sercePuls ?? 0) - dt; if (stanRys.sercePuls <= 0) { stanRys.sercePuls = 1.5; stanRys.serceOd = czas; gra.zdarzenia.push({ typ: 'malo_zycia' }); } } else stanRys.sercePuls = 0;
      brzegMalo.visible = m > 0.01; if (brzegMalo.visible) { const od = czas - (stanRys.serceOd ?? -9), bije = Math.exp(-od * 7) + (od > 0.2 ? 0.7 * Math.exp(-(od - 0.2) * 7) : 0), sk = 1.06 - 0.05 * bije; brzegMalo.position.set(vw / 2, vh / 2); brzegMalo.width = vw * sk; brzegMalo.height = vh * sk; brzegMalo.alpha = m * (0.80 + 0.12 * bije); } }
    brzegRana.visible = b.flash > 0; if (b.flash > 0) { brzegRana.width = vw; brzegRana.height = vh; brzegRana.alpha = Math.min(1, b.flash * 2.2) * (stanRys.mrok > 0 ? 0.55 : 1); }
    if (stanRys.mrok > 0) { stanRys.mrok = Math.max(0, stanRys.mrok - dt / 0.75); const q = stanRys.mrok, kc = Math.abs(Math.cos(stanRys.mrokKat)), ks = Math.abs(Math.sin(stanRys.mrokKat));
      mrokS.visible = q > 0; mrokS.position.set(vw / 2, vh / 2); mrokS.rotation = stanRys.mrokKat; mrokS.width = (kc * vw + ks * vh) * 1.04; mrokS.height = (ks * vw + kc * vh) * 1.9; mrokS.alpha = q > 0.8 ? (1 - q) / 0.2 * 0.95 : 0.95 * (q / 0.8) ** 1.4; } else mrokS.visible = false;
    brzegFiolet.visible = stanRys.fiolet > 0; if (stanRys.fiolet > 0) { brzegFiolet.width = vw; brzegFiolet.height = vh; brzegFiolet.alpha = stanRys.fiolet * stanRys.fiolet * 0.8; }

    if (falaF) {                                                         // fale z kodu (opis przy FALA_GLSL)
      for (const f of fale) f.t += dt;
      for (let i = fale.length - 1; i >= 0; i--) if (fale[i].t > fale[i].czas) fale.splice(i, 1);
      if (b.cios && b.cios.faza === 'ciecie' && ostatniCios !== b.cios) {   // każde cięcie gnie powietrze wzdłuż łuku (30 XI: Patryk „przy cięciach efekt polepszyć”), mocne mocniej
        ostatniCios = b.cios; const m = b.cios.mocny; if (!(smugiC.gotowe && rodzajSmugi(b.cios)) && (!m || !(b.cios.rozplata) && !(stanRys.szarza && czas - stanRys.szarza.od < 0.12)))   // v739: pchnięcie i obrót mają własne smugi; v619: wypad szarży bez fali powietrza na starcie, bo zasłaniała bohatera
        fala({ x: b.x, y: b.y - 20, czas: m ? 0.32 : 0.22, r0: 30, r1: gra.bron.zasieg * (m ? 1.35 : 1.15), szer0: m ? 24 : 16, szer1: m ? 46 : 28, sila: m ? 28 : 18, blask: m ? 0.45 : 0.35, kolor: KOLOR_FALI.cios, kat: gem && !BOH_FLOW.jest.miecz ? (pz.sx > 0 ? 0 : Math.PI) : b.cios.kat, luk: gem ? (m ? 1.5 : 1.2) : gra.bron.luk + (m ? MOCNY.luk : 0) });   // z filmu: w stronę, w którą tnie postać; v633: ciosy w górę i w dół mają własne klatki, więc fala idzie za mieczem
      }
      ekranFala = Math.max(0, ekranFala - dt / 1.4);
      const u = falaF.uniforms, lad = 0;   // plan naprawczy: bez fioletowego falowania ekranu przy ładowaniu ataku specjalnego
      const ostatnie = fale.slice(-4);
      for (let i = 0; i < 4; i++) {
        const f = ostatnie[i];
        if (!f) { u.uFaleS[i * 4] = 0; continue; }
        const q = f.t / f.czas, e = swiatNaEkran(f.x, f.y), w = 1 - (1 - q) * (1 - q);
        u.uFale[i * 4] = e.x; u.uFale[i * 4 + 1] = e.y; u.uFale[i * 4 + 2] = (f.r0 + (f.r1 - f.r0) * w) * zz; u.uFale[i * 4 + 3] = (f.szer0 + (f.szer1 - f.szer0) * q) * zz;
        u.uFaleS[i * 4] = f.sila * zz * (1 - q) * (1 - q); u.uFaleS[i * 4 + 1] = f.blask * (1 - q); u.uFaleS[i * 4 + 2] = f.kat || 0; u.uFaleS[i * 4 + 3] = f.luk || 9;
        u.uFaleK[i * 3] = f.kolor[0]; u.uFaleK[i * 3 + 1] = f.kolor[1]; u.uFaleK[i * 3 + 2] = f.kolor[2];
      }
      let nb = 0;
      const babel = (x, y, r, sila) => { if (nb >= 6) return; const e = swiatNaEkran(x, y); u.uBable[nb * 4] = e.x; u.uBable[nb * 4 + 1] = e.y; u.uBable[nb * 4 + 2] = r * zz; u.uBable[nb * 4 + 3] = sila * zz; nb++; };
      if (lad > 0) babel(b.x, b.y - 55, 150, 5 * lad);                     // ręka unosi klątwę
      for (const p of gra.pociski || []) if (!p.noz) babel(p.x, p.y - p.z, 56, 5);   // kula wiedźmy w locie
      for (let i = nb; i < 6; i++) u.uBable[i * 4 + 3] = 0;
      u.uEkran[0] = 6 * zz * ekranFala * ekranFala; u.uEkran[1] = czas; u.uCzas = czas;
      falaAktywna = !!(ostatnie.length || nb || ekranFala > 0);
    }
    oswietlPostacie(gra, fx, fy, ogienSila, ogienSkala, czas);
    const dzienK = klimat && !gra.krypta ? ileDnia(KLIMAT, gra.mroczek || 0) : 0;   // v898 (Sal: „wchodzę do domu, to na polu jest inaczej”): wejście do chaty nie zmienia światła na dworze   // v867
    DZIEN.ile = dzienK; if (dzienWz.length && Math.abs(dzienK - dzienWzIle) > 0.008) { dzienWzIle = dzienK; for (const q of dzienWz) { const m = 1 - (1 - q.j) * dzienK; q.s.tint = (Math.round((q.b >> 16) * m) << 16) | (Math.round((q.b >> 8 & 255) * m) << 8) | Math.round((q.b & 255) * m); } } if (klimat) { winieta.alpha = winietaGalezi.alpha = 1 - 0.85 * dzienK; przodC.alpha = 1 - (ROZDZIAL.id === 'kurhan' ? 0.94 : 0.5) * dzienK; }   // v885
    const mocK = klimat ? Math.min(1, (gra.mroczek || 0) / 0.5) * (1 - (gra.slonce || 0)) * (1 - 0.6 * dzienK) : 0, kamK = klimat ? { ox, oy, zz, kx, ky, vw, vh, deszczD: stanRys.deszczD, bx: gra.bohater.x * zz + ox, by: gra.bohater.y * zz + oy } : null;   // v844: w chacie i o świcie klimat puszcza
    if (klimat) klimat.krok(dt, czas, kamK, { moc: mocK, ogien: ogienSila, deszcz: RYS.deszcz ? 1 - (gra.slonce || 0) : 0, tlum: (gra.wrogowie ? gra.wrogowie.length : 0) >= 8, deszczG: deszcz, napis: gra.mysl.czas > 0 ? gra.napisRamka : null, sucho: podDachem });
    if (cienPod && ROZDZIAL.id === 'kurhan') cienPod.alpha = 1 - 0.5 * DZIEN.ile;   // v898: w dzień pod domami miękki cień, nie czarna plama
    if (miejsca) miejsca.krok({ czas, kam: kamK, moc: mocK, dzien: DZIEN.ile });   // v848
    if (rzeka) rzeka({ dt, czas, kam: kamK, moc: mocK, deszcz: RYS.deszcz ? 1 - (gra.slonce || 0) : 0 });   // v847
    {
      const f = [];
      if (falaF && falaAktywna) f.push(falaF);
      if (obrobkaF) { const u = obrobkaF.uniforms; u.uCzas = czas; u.uNoc = Math.min(1, (gra.mroczek || 0) / 0.6); if (klimat) u.uDzien = dzienK; u.uRozdz = renderer.resolution;
        const bk = gra.bohater, lad = bk.stan === 'klatwa' && !bk.klatwaUderzyla ? 0.88 * Math.min(1, bk.t / (KLATWA.ladowanie * 0.75)) : 0, tu = stanRys.tuszEkranu || 0; u.uTusz = stanRys.tuszEkranu = lad > tu ? lad : Math.max(0, tu - dt * 1.5);   // v718
        if (klimat) klimat.swiatla(u, stanRys.zrodla ? [...stanRys.zrodla, [CHATA.okno.x, CHATA.okno.y + 20, 210, 0.7, CIEPLY], ...ognieMapy.map((q, i) => [q[0], q[1], q[2], q[3] * (q[5] ? 0.55 - 0.47 * DZIEN.ile : 1) * (0.92 + 0.08 * Math.sin(czas * 7.3 + i * 2.1)), q[4] || CIEPLY])] : [], CIEPLY, bk, kamK, mocK, gra.faza === 'walka' || (gra.wrogowie || []).some(e => e.stan !== 'martwy') ? 1 : 0.75 * Math.max(0, Math.min(1, ((gra.mroczek || 0) - 0.5) / 0.25)), dt);
        f.push(obrobkaF); }
      if (f.length) { scena.filters = f; scena.filterArea = renderer.screen; } else if (scena.filters) scena.filters = null;
    }
    if (karta) kadr.wlacz(scena, vw, vh); try { renderer.render(scena); } finally { kadr.wylacz(); }   // v862: obrazki poza kadrem nie idą na kartę
  }

  // v241: następna noc Kurhanu w tej samej grze: ognisko, krąg i drewno idą do nowego obozu, ozdoby z jego miejsca znikają
  function przestawObozy({ dx = 0, dy = 0, stos = [dx, dy] } = {}) {
    for (const s of [kamienie, ogien, ogienBlask, kragOgnia, ...poslania]) if (s) { s.x += dx; s.y += dy; }
    kamienie.zIndex = OGNISKO.y - 1; if (ogien) ogien.zIndex = OGNISKO.y; if (ogienBlask) ogienBlask.zIndex = OGNISKO.y + 0.4; plomienie.zIndex = OGNISKO.y + 0.5;
    for (const r of RZECZY) if (r.sp && r.rys === 'drewno') { const [sx, sy] = stos; r.sp.x += sx; r.sp.y += sy; r.sp.zIndex = r.y; if (r.cien) { r.cien.x += sx; r.cien.y += sy; if (r.cien.kontakt) { r.cien.kontakt.x += sx; r.cien.kontakt.y += sy; } } }
    for (const o of obozRzeczy) { const [mx, my] = o.n === 'oboz-kociolek' ? KOCIOLEK_M() : o.n === 'kowadlo' ? [RYS.oboz.kowadlo.dx, RYS.oboz.kowadlo.dy] : [RYS.oboz.pien.dx, RYS.oboz.pien.dy]; o.c.position.set(OGNISKO.x + mx, OGNISKO.y + my); o.c.zIndex = o.c.y; }   // v571: miejsca nowej nocy (obozWNocy)
    for (const [sp, o] of ozdobyS) if (o.ukryta) sp.visible = false;
    ustawPamiatki();   // v722
  }

  // v897 (film Sala z 1.01: 17–19 s czerni przy pierwszym wejściu do Kurhanu i do krypty): w Windows karta tłumaczy programy cieniowania przy pierwszym użyciu i przez ten czas stoi cała przeglądarka.
  // Tu te same programy idą do karty wcześniej, równolegle (KHR_parallel_shader_compile); gotowe zostają w pamięci przeglądarki, więc gra dostaje je od razu. Dwa przebiegi, bo Pixi łączy program dwa razy: bez numerów pól i z numerami.
  async function rozgrzej() {
    const t0 = performance.now(), gl = karta && renderer.gl, ext = gl && gl.getExtension('KHR_parallel_shader_compile'), PC = P.utils.ProgramCache; if (!ext || !PC) return 0;
    const wsz = [...new Set(Object.values(PC))].filter(p => p.vertexSrc && p.fragmentSrc), czekaj = L => new Promise(ok => { const k = () => { if (gl.isContextLost() || performance.now() - t0 > 40000 || L.every(x => gl.getProgramParameter(x.pr, ext.COMPLETION_STATUS_KHR))) ok(); else setTimeout(k, 30); }; k(); });
    try {
      const sh = (typ, src) => { const q = gl.createShader(typ); gl.shaderSource(q, src); gl.compileShader(q); return q; };
      const L = wsz.map(p => { const v = sh(gl.VERTEX_SHADER, p.vertexSrc), f = sh(gl.FRAGMENT_SHADER, p.fragmentSrc), pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); return { pr, v, f }; });
      gl.flush(); await czekaj(L);
      for (const x of L) { if (!gl.getProgramParameter(x.pr, gl.LINK_STATUS)) continue; const n = gl.getProgramParameter(x.pr, gl.ACTIVE_ATTRIBUTES), pola = []; for (let i = 0; i < n; i++) { const a = gl.getActiveAttrib(x.pr, i); if (a && !a.name.startsWith('gl_')) pola.push(a.name); } pola.sort((a, b) => a > b ? 1 : -1).forEach((a, i) => gl.bindAttribLocation(x.pr, i, a)); gl.linkProgram(x.pr); }
      gl.flush(); await czekaj(L); for (const x of L) { gl.deleteShader(x.v); gl.deleteShader(x.f); gl.deleteProgram(x.pr); }
    } catch (e) { /* bez rozgrzewki: gra tłumaczy je sama, jak dotąd */ }
    window.__cieniowanie = { ile: wsz.length, ms: Math.round(performance.now() - t0) }; return window.__cieniowanie.ms;
  }
  return {
    rozgrzej,
    rysuj, rozmiar, grzanie, wyczysc, ekranNaSwiat, swiatNaEkran, karta, przestawObozy,
    get bohater() { return trybBohatera; },
    ustawBohatera(t) { trybBohatera = t === 'gemini' && maObraz ? 'gemini' : 'rysowany'; return trybBohatera; },
    maBohateraZGemini: maObraz,
    opis: karta ? 'karta graficzna' : 'procesor (bez karty graficznej)',
    get zoom() { return zoom; },
  };
}
