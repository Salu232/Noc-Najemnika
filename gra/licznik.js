const WERSJA = 'v900';   // v878: od razu widać, czy przeglądarka wczytała nową wersję, czy pokazuje starą z pamięci
// v864 (Sal: „jak to sprawdzić”): licznik płynności pod F3. Tylko odczyt, nic nie zmienia w grze; wyłączony prawie nic nie kosztuje.
// Klatki na sekundę z ostatniej sekundy, czas pracy gry na klatkę, a pod spodem zacięcia (przerwy dłuższe niż 50 ms) z ostatnich 30 sekund.
export function zrobLicznik({ obrazki = () => null, gdzie = () => '' } = {}) {
  let el = null, ost = 0, pocz = 0, klatki = [], zaciecia = [], pisz = 0, wlaczony = false;
  // v893 (Sal: „przejdę Polanę i Bagno, będą liczby”): po każdym świcie jedna linijka do balansu. Zostaje w przeglądarce (ostatnie 12 nocy), widać ją pod F3.
  const KL = 'noc-liczby', NAZWY = { polana: 'Polana', bagno: 'Bagno', kurhan: 'Kurhan', krypta: 'Krypta', kopiec: 'Kopiec' };
  let noce = []; try { noce = JSON.parse(localStorage.getItem(KL) || '[]'); if (!Array.isArray(noce)) noce = []; } catch (e) { noce = []; }
  const linia = n => `${NAZWY[n.mapa] || n.mapa}${n.noc ? ' ' + n.noc : ''} (${n.trudnosc}): zostało monet ${n.monety}, z walki ${n.zarobione}, wypite mikstury ${n.wypite}, zostały ${n.zostalo}, upadki ${n.upadki}`;
  const piszNoce = () => { if (el) el.children[5].textContent = noce.length ? 'Liczby po świcie:\n' + noce.slice(-5).map(linia).join('\n') : ''; };
  const karta = () => { try { const gl = document.createElement('canvas').getContext('webgl'), i = gl.getExtension('WEBGL_debug_renderer_info'), n = gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER); gl.getExtension('WEBGL_lose_context')?.loseContext(); return n; } catch (e) { return ''; } };
  const nazwaKarty = () => { const n = String(karta() || ''), m = n.match(/ANGLE \([^,]+, ([^(]+?)(?= \(| Direct3D|,|\)|$)/); return /swiftshader|software|llvmpipe|basic render/i.test(n) || !n ? 'BEZ KARTY GRAFICZNEJ (włącz akcelerację w przeglądarce)' : (m ? m[1] : n).slice(0, 60); };
  const pokaz = t => {
    const k = klatki.filter(a => t - a[0] < 1000), P = k.map(a => a[1]).sort((a, b) => a - b), sr = P.length ? P[P.length >> 1] : 0, naj = zaciecia.reduce((m, z) => Math.max(m, z[1]), 0), fps = k.length, o = obrazki(), L = el.children;
    L[0].textContent = `${fps} kl./s  ${WERSJA}`; L[0].style.color = fps >= 55 ? '#9fd08a' : fps >= 40 ? '#e3c26a' : '#e07a5f';
    L[1].textContent = `praca gry: ${sr.toFixed(1).replace('.', ',')} ms na klatkę`;
    L[2].textContent = zaciecia.length ? `zacięcia z 30 s: ${zaciecia.length}, najdłuższe ${Math.round(naj)} ms` : 'zacięcia z 30 s: brak';
    L[3].textContent = `miejsce: ${gdzie()}${o ? `  obrazki: ${o.mb} MB` : ''}${window.__cieniowanie ? `  start karty: ${(window.__cieniowanie.ms / 1000).toFixed(1).replace('.', ',')} s` : ''}`;
  };
  addEventListener('keydown', e => { if (e.key !== 'F3' || e.repeat) return; e.preventDefault(); wlaczony = !wlaczony;
    if (!el) { el = document.createElement('div'); el.id = 'licznik'; el.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:99999;pointer-events:none;background:rgba(8,8,8,.78);color:#d8d2c4;font:13px/1.45 system-ui,sans-serif;padding:6px 12px;border-radius:4px;text-align:center;white-space:pre'; for (let i = 0; i < 6; i++) el.append(document.createElement('div')); el.children[0].style.cssText = 'font-size:20px;font-weight:700'; el.children[4].style.opacity = '.7'; document.body.append(el); }
    piszNoce(); el.hidden = !wlaczony; el.children[4].textContent = nazwaKarty(); klatki = []; zaciecia = []; ost = 0; });
  // karta w tle (inna zakładka) nie jest zacięciem
  document.addEventListener('visibilitychange', () => { ost = 0; });
  return {
    noc({ mapa, noc, trudnosc, monety, zarobione, wypite, zostalo, upadki }) { noce.push({ mapa, noc, trudnosc, monety, zarobione, wypite, zostalo, upadki }); noce = noce.slice(-12); try { localStorage.setItem(KL, JSON.stringify(noce)); } catch (e) { /* bez pamięci */ } console.log('Świt. ' + linia(noce[noce.length - 1])); piszNoce(); },
    poczatek() { if (!wlaczony) return; const t = performance.now(); if (ost && t - ost > 50) zaciecia.push([t, t - ost]); ost = pocz = t; },
    koniec() { if (!wlaczony || !pocz) return; const t = performance.now(); klatki.push([t, t - pocz]); while (klatki.length && t - klatki[0][0] > 1500) klatki.shift(); while (zaciecia.length && t - zaciecia[0][0] > 30000) zaciecia.shift(); if (t - pisz > 400) { pisz = t; pokaz(t); } },
  };
}
