// v667 (Sal, 23 XII: „gracz nie wie, że wiedźma stawia pod nim to, co żre… jakiś mały alert”, „u innych bossów też, przemyśl to”).
// Jedna zasada u wszystkich bossów: znak nad głową bohatera pokazuje się tylko wtedy, gdy blok nie pomoże i trzeba odskoczyć albo wyjść.
//   zielony: stoisz w miejscu, które za chwilę zacznie truć (albo już truje). Czerwony: cios spod gardy albo fala dookoła bossa.
// Zwykłe ciosy, które da się zablokować, znaku nie mają: tam czyta się sylwetkę i krąg na ziemi, jak dotąd.
// Druga rzecz w tym pliku: widoczna trująca maź Wiedźmy (grafika/bagno/wiedzma-maz.webp) zamiast ledwo widocznej ciemnej plamy.
// v669 (PLAN_FALE_POLANA §4): te same znaki uczą w pierwszej fali Polany (etap z `uczy`): „Blok”, gdy zamachuje się zwykły potwór, „Odskocz!”, gdy skacze Bestia. Każdy najwyżej trzy razy, z klawiszem pod spodem.
import { WROGOWIE, ETAPY, NAUKA } from './dane.js';

const PERSP_K = 0.62;   // spłaszczenie ziemi, to samo co w walka.js

export const ZNAK = { wys: 50, nad: 136, rosnie: 0.12, gasnie: 0.14, podpisow: 3 };

const wMazi = (k, b, zapas = 0) => Math.hypot(b.x - k.x, (b.y - k.y) / PERSP_K) < k.r + b.promien * 0.5 + zapas;

// Co grozi bohaterowi w tej chwili: null | 'trucizna' | 'unik'
export function grozi(gra) {
  const b = gra.bohater; if (!b || b.stan === 'upadl' || b.zycie <= 0 || b.wChacie) return null;
  for (const k of gra.kaluze || []) if (!k.wosk && k.t >= 0 && k.t < k.zap + k.trwa - 0.3 && !(b.odporny > 0) && wMazi(k, b, 4)) return 'trucizna';
  for (const e of gra.wrogowie || []) {
    if (!e.typ.boss || e.stan === 'martwy') continue;
    const d = Math.hypot(b.x - e.x, b.y - e.y);
    if (e.wybuch && Math.hypot(b.x - e.wybuch.x, (b.y - e.wybuch.y) / PERSP_K) < e.wybuch.r + b.promien) return 'unik';   // Wiedźma znika i odpycha
    if (!e.at) continue;
    if (e.stan === 'zamach' && e.at.dookola && d < e.at.strefa + b.promien + 12) return 'unik';                            // Rycerz: uderzenie w ziemię dookoła siebie
    if (e.stan === 'zamach' && e.at.nisko && e.cel && Math.hypot(b.x - e.cel.x, b.y - e.cel.y) < e.at.strefa + b.promien + 24) return 'unik';   // Rycerz: cios od biodra
    if (e.stan === 'szerm' && e.at.nisko && e.sz && !e.trafil && e.t < e.sz.zamach + e.sz.stop + 0.08 && d < WROGOWIE.wedrowiec.szermierka.zasieg + 60) return 'unik';   // Wędrowiec: cięcie z dołu
  }
  return null;
}

// Czego uczy fala w tej chwili: null | 'blok' | 'unik'
export function lekcja(gra) {
  const b = gra.bohater, F = ETAPY[gra.etap]; if (!F || !F.uczy || gra.faza !== 'walka' || !b || b.stan === 'upadl' || b.zycie <= 0 || b.wChacie || b.blok || b.nietykalny > 0) return null;
  let blok = null;
  for (const e of gra.wrogowie || []) {
    if (e.stan !== 'zamach' || e.typ.boss || e.typ.pocisk) continue;
    if (e.typ.doskok) { if (e.celSkoku && e.t > e.typ.zamach * 0.3 && Math.hypot(b.x - e.celSkoku.x, b.y - e.celSkoku.y) < 95) return 'unik'; }
    else if (e.t > e.typ.zamach * 0.2 && Math.hypot(b.x - e.x, b.y - e.y) < e.typ.zasiegAtaku + b.promien + 30) blok = 'blok';
  }
  return blok;
}

export function zrobOstrzezenia(P, ziemiaNad, nad, podNapisami, klawisz = () => '') {
  const tex = n => P.Texture.from(new URL(`../grafika/${n}.webp`, import.meta.url).href);
  const TM = tex('bagno/wiedzma-maz'), TZ = { unik: tex('ui/znak-unik'), trucizna: tex('ui/znak-trucizna'), blok: tex('ui/znak-blok') };
  const mazie = [];
  const wezMaz = i => { if (!mazie[i]) { const c = new P.Container(), pod = new P.Sprite(TM), sp = new P.Sprite(TM); pod.anchor.set(0.5); sp.anchor.set(0.5); c.addChild(pod, sp); ziemiaNad.parent.addChildAt(c, ziemiaNad.parent.getChildIndex(ziemiaNad)); mazie[i] = { c, pod, sp }; } return mazie[i]; };
  const znak = new P.Container(), ikona = new P.Sprite(TZ.unik), podpis = new P.Text('Odskocz!', { fontFamily: 'Alegreya SC, Georgia, serif', fontSize: 20, fontWeight: '700', fill: 0xf4e2c0, stroke: 0x000000, strokeThickness: 5 });
  const podKl = new P.Text('', { fontFamily: 'Alegreya, Georgia, serif', fontSize: 15, fontWeight: '600', fill: 0xd8c39a, stroke: 0x000000, strokeThickness: 4 });
  ikona.anchor.set(0.5); podpis.anchor.set(0, 0.5); podpis.position.set(24, -2); podKl.anchor.set(0, 0.5); podKl.position.set(25, 17); znak.addChild(ikona, podpis, podKl); znak.visible = false; nad.addChildAt(znak, nad.getChildIndex(podNapisami));
  let co = null, q = 0, od = 0; const ile = { unik: 0, trucizna: 0 }, nauczone = { unik: 0, blok: 0 }; let ucz = false, uczOd = -9;
  return {
    znak, mazie,
    klatka(gra, czas, dt) {
      const l = gra.kaluze || []; let n = 0;
      for (const k of l) {
        if (k.wosk || k.t < 0) continue;
        const m = wezMaz(n++), kier = Math.sin(k.x * 7.1) > 0 ? 1 : -1, szer = k.r * 2 / 0.84, s = szer / (TM.width > 1 ? TM.width : 384), sy = s * PERSP_K / (248 / 384);
        m.c.visible = true; m.c.position.set(k.x, k.y);
        if (!k.zyje) {   // zapowiedź: od razu cały zasięg jako blada plama, w środku maź podchodzi do brzegu i drży coraz szybciej
          const z = Math.min(1, k.t / k.zap), puls = 0.5 + 0.5 * Math.sin(k.t * (9 + 16 * z)), r = 0.25 + 0.75 * z * z;
          m.pod.scale.set(s * kier, sy); m.pod.alpha = 0.34 + 0.26 * puls; m.pod.tint = 0xe6ff9a; m.sp.scale.set(s * kier * r, sy * r); m.sp.alpha = 0.55 + 0.4 * z; m.sp.tint = 0xffffff;
        } else {
          const z = k.t - k.zap, a = Math.min(1, (k.trwa - z) / 0.6), od2 = 1 + 0.018 * Math.sin(czas * 3.3 + k.x);
          m.pod.scale.set(s * kier * 1.06, sy * 1.06); m.pod.alpha = 0.5 * a; m.pod.tint = 0x101608; m.sp.scale.set(s * kier * od2, sy * (2 - od2)); m.sp.alpha = 0.94 * a; m.sp.tint = 0xffffff;
        }
      }
      for (let i = n; i < mazie.length; i++) mazie[i].c.visible = false;
      const b = gra.bohater; let g = grozi(gra); const L = g ? null : lekcja(gra);
      if (L && (nauczone[L] < NAUKA.ile || (ucz && co === L && czas - uczOd < 1.2))) { if (!ucz || co !== L || czas - uczOd > 1.2) { nauczone[L]++; co = null; } g = L; ucz = true; uczOd = czas; } else if (g) ucz = false;
      if (g && g !== co) { if (!co || q < 0.2) { co = g; q = Math.min(q, 0.05); } else co = g; if (!ucz && czas - od > 1.2) ile[g]++; od = czas; ikona.texture = TZ[g]; podpis.visible = ucz || ile[g] <= ZNAK.podpisow; podpis.text = g === 'trucizna' ? 'Wyjdź z tego!' : g === 'blok' ? 'Blok' : 'Odskocz!'; podKl.text = ucz && !gra.dotyk ? klawisz(g) : ''; }
      q = g ? Math.min(1, q + dt / ZNAK.rosnie) : Math.max(0, q - dt / ZNAK.gasnie); if (!g && q <= 0) co = null;
      znak.visible = q > 0.01; if (!znak.visible) return;
      const wsk = ZNAK.wys / 128 * (1 + 0.45 * (1 - q)) * (1 + 0.07 * Math.sin(czas * 17)); ikona.scale.set(wsk); znak.alpha = q; podpis.alpha = 0.95;
      znak.position.set(b.x, b.y - ZNAK.nad);
    },
  };
}
