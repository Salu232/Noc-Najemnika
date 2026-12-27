// v789 (Sal, 27 XII 17:58): rzeczy na pasek u starca, wspólne dla rozdziałów. Dotąd tylko w kurhan.js.
// Noże są od Polany, bomba i trucizna od Bagna, napar tylko na Kurhanie. Co jest w sklepie, mówi handel.rzuty w pliku rozdziału.
export const RZUTY = {
  bomba: { nazwa: 'Bomba z prochem', klawisz: '4', cena: 15, paczka: 1, max: 2, opis: 'Rzucasz ją łukiem pod nogi najbliższego wroga. Po chwili wybucha: rani wszystko wokół i ogłusza.', zasieg: 260, lot: 0.55, lont: 0.35, promien: 140, obrazenia: 6, odrzut: 460, ogluszenie: 1.8 },
  noze: { nazwa: 'Noże do rzucania', klawisz: '5', cena: 12, paczka: 3, max: 6, opis: 'Pęk trzech. Każdy leci prosto i wbija się w pierwszego, którego spotka.', zasieg: 560, szybkosc: 1150, obrazenia: 3, odrzut: 160 },
  napar: { nazwa: 'Gorzki napar', cena: 12, paczka: 1, max: 2, opis: 'Pijesz jednym haustem w walce: żar klątwy spada o połowę.' },
  trucizna: { nazwa: 'Trucizna na ostrze', klawisz: '6', cena: 14, paczka: 1, max: 2, naOstrze: true, opis: 'Smarujesz miecz na pół minuty. Każde cięcie zatruwa: rana co sekundę przez 3 s. Kamień jej nie czuje.', czas: 30, obrazenia: 1, co: 1, trwa: 3 },
};

export const wybierzRzuty = (...id) => Object.fromEntries(id.map(k => [k, RZUTY[k]]));
