// v862 (Sal: „nie mam płynności i lekko przycina”): na Kurhanie scena ma ok. 12 tysięcy obrazków, a w kadrze mieści się kilkaset.
// Pixi przelicza i wysyła na kartę wszystkie, także te kilka ekranów dalej. Ten plik w dużych warstwach pomija obrazki poza kadrem.
// Obraz się nie zmienia: pomijane jest tylko to, czego i tak nie widać. Działa wyłącznie przy rysowaniu całej sceny (wlacz/wylacz),
// bo te same warstwy bywają rysowane osobno na pomocnicze płótna z inną kamerą.
export const KADR = { zapas: 120, odIlu: 120, co: 90 };   // zapas w pikselach ekranu (fale i falujące powietrze sięgają trochę za brzeg); od ilu dzieci warstwa ma sens; co ile klatek szukać nowych dużych warstw
export function zrobKadr(P) {
  const C = P.Container.prototype, przelicz = C.updateTransform, rysuj = C.render, sortuj = C.sortChildren; let on = false, licz = 0, W = 0, H = 0;
  // Granice obrazka w liczbach całkowitych wprost na nim (_kx0…_ky1), bo sięganie do sześciu obiektów na każdy z 12 tysięcy obrazków co klatkę
  // samo kosztowało 3 ms. Ruch, skala i zaczepienie kasują zapis od razu (zmiana), a co 64. obrazek i tak liczy się w każdej klatce od nowa.
  let licznik = 0; const zmiana = t => { const f = t.onChange, s = t._kSprite; return function () { s._kOk = false; f.call(t); }; };
  const zmierz = s => {   // tylko zwykły obrazek bez dzieci, filtrów i masek; promień z zapasem na obrót i dowolny punkt zaczepienia
    s._kOk = false; if (s.constructor !== P.Sprite || s.children.length || s.filters || s._mask || s.isMask || !s._texture || !s._texture.valid) return false;
    const t = s.transform, k = t.scale, p = t.position, v = t.pivot, o = s._texture.orig, a = s._anchor;
    if (!t._kSprite) { t._kSprite = s; const f = zmiana(t); p.cb = k.cb = v.cb = f; const g = a.cb; a.cb = function () { s._kOk = false; g.call(a.scope); }; }
    let r = Math.abs(k._x) * o.width + Math.abs(k._y) * o.height; const ax = Math.abs(a._x - 0.5), ay = Math.abs(a._y - 0.5), d = ax > ay ? ax : ay; if (d > 0.5) r *= 0.5 + d;
    if (v._x || v._y) r += Math.abs(v._x * k._x) + Math.abs(v._y * k._y);
    if (!(Math.abs(p._x) + Math.abs(p._y) + r < 1e8)) return false;
    s._kx0 = Math.floor(p._x - r); s._kx1 = Math.ceil(p._x + r); s._ky0 = Math.floor(p._y - r); s._ky1 = Math.ceil(p._y + r); s._kt = s._texture; return s._kOk = true;
  };
  // Prawie posortowana lista (ruszyło się kilka postaci): przesunięcie tych kilku zamiast sortowania całości; wynik ten sam co w Pixi (równe zostają w kolejności)
  const uloz = D => { let ruchy = 0; for (let i = 1; i < D.length; i++) { const s = D[i], z = s._zIndex; let j = i - 1; if (!(D[j]._zIndex > z)) continue; while (j >= 0 && D[j]._zIndex > z) { D[j + 1] = D[j]; j--; } D[j + 1] = s; if ((ruchy += i - j) > 150000) return false; } return true; };
  function przeliczKadr() {
    if (!on) return przelicz.call(this);
    const D = this.children, n = D.length;
    if (this.sortableChildren && this.sortDirty) { if (uloz(D)) this.sortDirty = false; else sortuj.call(this); }
    this._boundsID++; this.transform.updateTransform(this.parent.transform); this.worldAlpha = this.alpha * this.parent.worldAlpha;
    const m = this.worldTransform, w = m.a * m.d - m.b * m.c, L = this._wKadrze; L.length = 0; let x0 = -1e9, y0 = -1e9, x1 = 1e9, y1 = 1e9;
    if (w) { x0 = y0 = 1e9; x1 = y1 = -1e9; const Z = KADR.zapas; for (const X of [-Z, W + Z]) for (const Y of [-Z, H + Z]) { const dx = X - m.tx, dy = Y - m.ty, x = (m.d * dx - m.c * dy) / w, y = (m.a * dy - m.b * dx) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1); const f = licznik++ & 63;
    for (let i = 0; i < n; i++) { const s = D[i]; if (!s.visible) continue;
      if ((s._kOk === true && s._kt === s._texture && (i & 63) !== f || zmierz(s)) && (s._kx1 < x0 || s._kx0 > x1 || s._ky1 < y0 || s._ky0 > y1)) continue; s.updateTransform(); L.push(s); }
  }
  function rysujKadr(r) { if (!on) return rysuj.call(this, r); const D = this.children; this.children = this._wKadrze; try { rysuj.call(this, r); } finally { this.children = D; } }
  const obejmij = o => { if (!o._wKadrze && o.constructor === P.Container && o.children.length >= KADR.odIlu) { o._wKadrze = []; o.updateTransform = przeliczKadr; o.render = rysujKadr; } for (const c of o.children) if (c.children && c.children.length) obejmij(c); };
  // Arkusze z dużych warstw, od najbliższych bohaterowi. Dawniej wszystkie szły na kartę w pierwszej klatce (bo wszystko się rysowało);
  // teraz rysowanie.js wgrywa je po kolei w tle, żeby wejście w nowe miejsce mapy nie przycinało na wgrywaniu.
  const arkusze = (scena, x, y) => { const m = new Map(), idz = o => { for (const s of o.children) { if (!s.visible) continue; if (s.children.length) idz(s); const b = s.constructor === P.Sprite && s._texture && s._texture.baseTexture; if (!b || !b.valid) continue; const q = s.transform.position, d = Math.abs(q._x - x) + Math.abs(q._y - y), e = m.get(b); if (e === undefined || d < e) m.set(b, d); } }; idz(scena); return [...m].sort((a, b) => a[1] - b[1]).map(e => e[0]); };
  return { arkusze, wlacz(scena, w, h) { W = w; H = h; if (licz-- <= 0) { licz = KADR.co; obejmij(scena); } on = true; }, wylacz() { on = false; } };
}
export const wzory = [];   // v863: programy karty, których nie ma w scenie od początku (woda przy nogach); rysowanie.js kompiluje je na ekranie wczytywania
