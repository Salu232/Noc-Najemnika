// v620 (pkt 39: „ostre, drobne iskierki ognisk”): cienkie, ostre iskry zamiast miękkich kulek. Lecą w górę z wirem powietrza, migoczą i gasną od żółci przez pomarańcz do czerwieni;
// co kilka jedna strzela łukiem w bok i spada. Jedna pula na wszystkie ognie na mapie. Sam obraz.
const PERSP = 0.62;
export function teksturaIskry(P) {   // 6 × 20 px: jasny rdzeń szeroki na 2 px, ostry brzeg, ogon cieńszy
  const c = document.createElement('canvas'); c.width = 6; c.height = 20; const x = c.getContext('2d');
  x.fillStyle = 'rgba(255,150,60,0.55)'; x.beginPath(); x.moveTo(3, 0); x.lineTo(5.2, 6); x.lineTo(3, 20); x.lineTo(0.8, 6); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(3, 1); x.lineTo(4.1, 6); x.lineTo(3, 13); x.lineTo(1.9, 6); x.fill(); return P.Texture.from(c);
}
const BARWY = [0xffe6a8, 0xffc060, 0xff8a34, 0xd8481c];
export function zrobIskry(P, aktorzy, tex) {
  const los = (a, b) => a + Math.random() * (b - a), pula = []; let ile = 0;
  function jedna(x, y, z, o = {}) {
    let s = pula.find(q => !q.visible); if (!s) { if (pula.length >= 90) return; s = new P.Sprite(tex); s.anchor.set(0.5, 0.3); s.blendMode = P.BLEND_MODES.ADD; aktorzy.addChild(s); pula.push(s); }
    const strzal = Math.random() < (o.strzal ?? 0.12), a = los(0, 6.283), m = o.moc ?? 1;
    s.visible = true; s.t = 0; s.f = los(0, 6.283); s.r = los(0.7, 1.25) * (o.wiel ?? 1); s.luk = strzal; s.czas = strzal ? los(0.45, 0.8) : los(0.7, 1.7) * (o.czas ?? 1);
    s.vx = strzal ? Math.cos(a) * los(50, 120) * m : los(-14, 14) * m + (o.vx || 0); s.vy = strzal ? -los(90, 170) * m : -los(48, 112) * m; s.position.set(x + los(-1, 1) * (o.rozrzut ?? 12), y + los(-6, 4)); s.zIndex = z;
  }
  return {
    sypnij(x, y, z, n = 1, o = {}) { for (let i = 0; i < n; i++) jedna(x, y, z, o); },
    krok(dt, czas) {
      ile = 0; for (const s of pula) if (s.visible) { s.t += dt; const q = s.t / s.czas; if (q >= 1) { s.visible = false; continue; } ile++;
        if (s.luk) s.vy += 300 * dt; else { s.vx += Math.sin(czas * 3.3 + s.f + s.y * 0.03) * 130 * dt; s.vx *= 1 - 0.9 * dt; s.vy *= 1 - 0.35 * dt; }
        s.x += s.vx * dt; s.y += s.vy * dt; const v = Math.hypot(s.vx, s.vy);
        s.rotation = Math.atan2(s.vy, s.vx) + Math.PI / 2; s.scale.set(0.34 * s.r * (1 - 0.4 * q), 0.2 * s.r * (0.6 + v / 130));
        s.tint = BARWY[Math.min(3, Math.floor(q * 4.2))]; s.alpha = Math.min(1, q * 12) * (q < 0.65 ? 1 : (1 - q) / 0.35) * (0.72 + 0.28 * Math.sin(czas * 31 + s.f * 5)); }
    },
    ile: () => ile,
  };
}
