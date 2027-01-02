// v893 (Sal: „przy walce trochę spadają klatki”): drobne rzeczy, które rysują się od nowa (cienie od ognia, bąble kotła, płomyki świec, odbicia na wodzie),
// na szybkim ekranie (powyżej 90 kl./s) liczą się co drugą klatkę, połowa w parzyste, połowa w nieparzyste. Przy 60 kl./s wszystko jak dawniej, co klatkę.
export const POL = { nr: 0, szybko: false, sr: 1 / 60, dt2: 1 / 60, ost: 1 / 60 };
export function klatkaPol(dt) { POL.nr++; if (dt > 0) POL.sr += (Math.min(dt, 0.05) - POL.sr) * 0.05; POL.szybko = POL.sr < (POL.szybko ? 1 / 82 : 1 / 92); POL.dt2 = POL.szybko ? dt + POL.ost : dt; POL.ost = dt; }
export const pomin = f => POL.szybko && (POL.nr & 1) !== f;
// Ustawienie tego samego koloru co klatkę kosztowało tyle co prawdziwa zmiana (Pixi za każdym razem przelicza barwę): taki sam kolor nic nie robi.
export function taniKolor(P) { const S = P.Sprite.prototype, d = Object.getOwnPropertyDescriptor(S, 'tint'); if (!d || !d.set || S._taniKolor) return; S._taniKolor = true;
  Object.defineProperty(S, 'tint', { configurable: true, get: d.get, set(v) { if (v === this._tK && typeof v === 'number') return; this._tK = v; d.set.call(this, v); } }); }
