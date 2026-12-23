import json,sys
S=sys.argv[1]; W=json.load(open(S+'/w633/wy.json')); j=lambda o: json.dumps(o,separators=(',',':'))
def flat(x): return [k for y in x for k in (flat(y) if isinstance(y,list) else [y])]
o="""// v633: bohater z filmów Google Flow (Sal, 22 i 23 XII): bieg, przewrót, cięcia, mocny cios, szarża i odbicie w trzech kierunkach (lewo to lustro prawej strony).
// Klatki robi narzedzia/flow-na-arkusz.py. Tu są tylko ich miejsca w arkuszach: [x, y, szer, wys, ax, ay], gdzie ax, ay to stopy. Czasy, zasięgi i obrażenia liczy walka.js.
// Gdy arkusza brak, rysowanie.js bierze stare arkusze Sala.
const ARK = {
  ruch: { plik: 'bohater-flow-ruch.webp', k: @1 },
  miecz: { plik: 'bohater-flow-miecz.webp', k: @2 },
};
// cięcia: [zamach, cięcie, zatrzymanie po ciosie, powrót do postawy]; lad*: [przejście z zamachu, trzymanie]
const RUCH = {
@3
};
const SKALA = 1 / 2.27;   // świat na piksel arkusza: ta sama wysokość bohatera co w dotychczasowych arkuszach (88)
const q01 = (t, c) => Math.max(0, Math.min(0.9999, t / Math.max(0.03, c || 0.1)));
const z = (l, q) => l[Math.min(l.length - 1, Math.floor(q * l.length))];
export function dolaczBohFlow(P) {
  const T = {}, F = { jest: { ruch: false, miecz: false } };
  for (const [n, A] of Object.entries(ARK)) { const im = new Image();
    im.onload = () => { const bt = P.BaseTexture.from(im); bt.mipmap = P.MIPMAP_MODES.ON;
      for (const [k, [x, y, w, h, ax, ay]] of Object.entries(A.k)) T[k] = { t: new P.Texture(bt, new P.Rectangle(x, y, w, h)), ax, ay, s: SKALA };
      F.jest[n] = true; };
    im.onerror = () => console.warn('[v633] brak grafika/' + A.plik); im.src = new URL('../grafika/' + A.plik, import.meta.url).href; }
  const str = (gora, dol) => gora ? 'Gora' : dol ? 'Dol' : 'Bok';
  // faza: 0..8 na dwa kroki, stopa spada przy 1 i 5, jak w cialo.js
  F.bieg = (gora, dol, faza) => { if (!F.jest.ruch) return null; const l = RUCH['bieg' + str(gora, dol)], n = l.length; return T[l[((Math.floor((faza - 1) * n / 8) % n) + n) % n]]; };
  F.przewrot = (gora, dol, p) => F.jest.ruch ? T[z(RUCH['przewrot' + str(gora, dol)], p)] : null;
  F.szarza = (p) => F.jest.miecz ? T[z(RUCH.szarza, p)] : null;
  F.odbicie = (p) => F.jest.miecz ? T[z(RUCH.odbicie, p)] : null;
  F.laduje = (gora, dol, c, czas) => { if (!F.jest.miecz) return null; const [w, d] = RUCH['lad' + str(gora, dol)], t = c.t || 0, n = d.length, o = 2 * n - 2;
    if (t < 0.09) return T[RUCH[(gora ? 'gora' : dol ? 'dol' : 'bok') + Math.min(3, c.etap || 1)][0].at(-1)];   // krótkie kliknięcie też na mgnienie wchodzi w ładowanie: zostaje w zamachu
    if (t < 0.17) return T[w[0]]; const i = Math.floor((t - 0.17) * 9) % o; return T[d[i < n ? i : o - i]]; };
  F.cios = (gora, dol, c) => { if (!F.jest.miecz) return null; const e = c.etap || 1, m = c.mocny || c.wyskok || c.rozplata || e > 3;
    const [zam, cie, stop, pow] = RUCH[(gora ? 'gora' : dol ? 'dol' : 'bok') + (m ? 'M' : e)];
    if (c.faza === 'zamach') return T[z(zam, q01(c.t, c.czasZamachu))];
    if (c.faza === 'ciecie') return T[z(cie, q01(c.t, c.czasCiecia))];
    const p = q01(c.lancuchOd != null ? c.lancuchOd : c.t, c.czasPowrotu);   // gdy idzie następny cios, zostaje w wychyleniu i rusza prosto z niego
    return T[p < 0.62 ? z(stop, p / 0.62) : z(pow, (p - 0.62) / 0.38)]; };
  return F;
}
"""
for m,v in zip(("@1","@2","@3"),(j({k:v for k,v in W['ruch'].items() if k in set(sum([flat(v) for v in W['anim'].values()],[]))}),j(W['miecz']),'\n'.join(f'  {a}: {j(v)},' for a,v in W['anim'].items()))): o=o.replace(m,v,1)
open('/home/user/noc/gra/boh-flow.js','w').write(o)
