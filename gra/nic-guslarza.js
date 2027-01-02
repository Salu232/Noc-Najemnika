// v735 (Sal 25 XII: „ten łańcuch ładniej wizualnie”): nić Guślarza jako malowany splot z korzeni, kości i jednego świecącego pasma (grafika/nic-guslarza.webp, 512×64, powtarza się w poziomie).
// Tylko obraz: kiedy nić się wiąże, kogo osłania i kiedy pęka, liczy gra/moce.js. Bez karty graficznej zostają dawne linie (rysowanie.js).
const N = 30, GRUBOSC = 22, PETLA = 15, SPADA = 0.75;
const g01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

export function zrobNici(P, { renderer, rodzic }) {
  if (!P.SimpleMesh || !renderer || renderer.type !== P.RENDERER_TYPE.WEBGL) return null;
  const tex = P.Texture.from(new URL('../grafika/nic-guslarza.webp', import.meta.url).href); tex.baseTexture.wrapMode = P.WRAP_MODES.REPEAT;
  const pula = [], zyje = new Map(), pekle = []; let uzyte = 0;
  const ind = new Uint16Array(N * 6); for (let i = 0; i < N; i++) ind.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], i * 6);
  function sznur(pkt, grubosc, z, alfa) {   // pkt: N + 1 par [x, y]; własna siatka, bo SimpleRope powtarza obraz tak, jakby był kwadratowy
    let m = pula[uzyte]; if (!m) { m = new P.SimpleMesh(tex, new Float32Array((N + 1) * 4), new Float32Array((N + 1) * 4), ind, P.DRAW_MODES.TRIANGLES); m.autoUpdate = false; rodzic.addChild(m); pula.push(m); }
    uzyte++; const bV = m.geometry.getBuffer('aVertexPosition'), bU = m.geometry.getBuffer('aTextureCoord'), V = bV.data, U = bU.data; let d = 0;
    for (let i = 0; i <= N; i++) { const a = pkt[Math.max(0, i - 1)], b = pkt[Math.min(N, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * grubosc / 2, ny = (b[0] - a[0]) / L * grubosc / 2, k = i * 4;
      if (i) d += Math.hypot(pkt[i][0] - pkt[i - 1][0], pkt[i][1] - pkt[i - 1][1]);
      V[k] = pkt[i][0] - nx; V[k + 1] = pkt[i][1] - ny; V[k + 2] = pkt[i][0] + nx; V[k + 3] = pkt[i][1] + ny; U[k] = U[k + 2] = d / (grubosc * 8); U[k + 1] = 0; U[k + 3] = 1; }
    bV.update(); bU.update(); m.zIndex = z; m.alpha = alfa; m.visible = true;
  }
  // lista: { nic, pkt: u → [x, y], q: ile już urosło, z, petla: { x, y, r, z } }
  function rysuj(lista, dt) {
    if (!tex.baseTexture.valid) return false;
    uzyte = 0;
    for (const [nic, w] of zyje) if (!lista.some(l => l.nic === nic)) { zyje.delete(nic); if (w.q > 0.2) pekle.push({ ...w, t: 0 }); }
    for (const l of lista) {
      const q = Math.max(0.03, l.q), pkt = Array.from({ length: N + 1 }, (_, i) => l.pkt(q * i / N)); sznur(pkt, GRUBOSC, l.z, 1);
      const c = g01((l.nic.t - 0.55) / 0.45);   // na końcu opasuje potwora dwa razy
      if (c > 0.05) for (const k of [-1, 1]) { const { x, y, r } = l.petla; sznur(Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * (0.02 + 0.96 * c * i / N); return [x - k * Math.cos(a) * r, y + k * r * 0.3 + Math.sin(a) * r * 0.42 - k * Math.cos(a) * r * 0.12]; }), PETLA, l.petla.z, 1); }
      zyje.set(l.nic, { pkt, q: l.q, z: l.z, y0: l.y0, y1: l.y1 });
    }
    for (let i = pekle.length - 1; i >= 0; i--) {   // pękła: dwa kawałki odskakują od siebie i spadają na ziemię
      const w = pekle[i]; w.t += dt; if (w.t >= SPADA) { pekle.splice(i, 1); continue; }
      const t = w.t, a = g01((SPADA - t) / 0.3), M = N / 2;
      for (const bok of [0, 1]) { const od = w.pkt[bok ? N : 0], pol = [];
        for (let j = 0; j <= N; j++) { const f = bok ? N - M * j / N : M * j / N, i0 = Math.min(N - 1, Math.floor(f)), r = f - i0, A = w.pkt[i0], B = w.pkt[i0 + 1], wolny = j / N, sc = 1 - 0.45 * wolny * g01(t / 0.3);
          const x = A[0] + (B[0] - A[0]) * r, y = A[1] + (B[1] - A[1]) * r, ziemia = (bok ? w.y1 : w.y0) + 3 * Math.sin(j * 1.7); pol.push([od[0] + (x - od[0]) * sc + Math.sin(j * 0.7 + t * 16) * 5 * wolny * (1 - g01(t / 0.5)), Math.min(ziemia, y + 620 * t * t * (0.35 + 0.65 * wolny))]); }
        sznur(pol, GRUBOSC, w.z, a); }
    }
    for (let i = uzyte; i < pula.length; i++) pula[i].visible = false;
    return true;
  }
  return { rysuj };
}
