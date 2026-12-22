// Polana: fale rosną równo, Rycerz jest najtrudniejszy; WAR=4|5
const Z = { 4: [[1.06, .95, 1.0, 1.1], [1.2, .72, 1.2, 1.25], [1.28, .58, 1.4, 1.42], [1.35, .45, 2.9, 1.75]], 5: [[1.06, .95, 1.0, 1.1], [1.2, .72, 1.2, 1.25], [1.28, .58, 1.4, 1.42], [1.38, .4, 3.4, 1.9]] };
export default (D, { mapa }) => { if (mapa !== 'polana') return; const v = +process.env.WAR || 4; Z[v].forEach(([s, o, z, ob], i) => { D.ETAPY[i] = { ...D.ETAPY[i], zlosc: { szybkosc: s, odpoczynek: o, zycie: z, obrazenia: ob } }; });
  const R = D.WROGOWIE.rycerz; R.garda.coIle = 5; R.furiaProg = 0.6; R.przemiana.prog = 0.6; R.przemiana.odpoczynek = 0.58; D.BOHATER.blok.ogluszParowBoss = 0.85; };
