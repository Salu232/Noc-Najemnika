// Zrzuca geometrię miasta Kurhanu do JSON dla miasto.py. node narzedzia/plac/miasto-dane.mjs plik.json
import fs from 'fs';
globalThis.MAPA_NOCY = 'kurhan'; globalThis.location = { search: '?mapa=kurhan&noc=2', href: 'http://x/?mapa=kurhan&noc=2' };
const s = await import('../../gra/swiat.js');
const B = s.BRUK_MIASTA, w = s.BUDOWLE.filter(b => b.podst && s.wMiescie(b.x, b.y, 160));
fs.writeFileSync(process.argv[2], JSON.stringify({ romb: s.ROMB, bruk: B, ogien: s.OGNISKO, domy: w.filter(b => !b.mur && /^dom-|studnia/.test(b.rys)).map(b => ({ rys: b.rys, w: s.swiatPodstawy(b)[0] })), mury: w.filter(b => b.mur || /brama|naroznik/.test(b.rys)).map(b => ({ rys: b.rys, w: s.swiatPodstawy(b) })), droga: s.DROGA.filter((_, i) => i % 4 === 0).map(p => [p.x, p.y]) }));
console.log(w.length, Object.keys(s).filter(k => /LATAR|RYNEK/i.test(k)));
