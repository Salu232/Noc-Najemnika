// v789 (Sal, 27 XII 17:58): rzeczy na pasek u starca, wspólne dla rozdziałów. Dotąd tylko w kurhan.js.
// Noże są od Polany, bomba i trucizna od Bagna, napar tylko na Kurhanie. Co jest w sklepie, mówi handel.rzuty w pliku rozdziału.
export const RZUTY = {
  bomba: { nazwa: 'Bomba z prochem', klawisz: '4', cena: 15, paczka: 1, max: 2, opis: 'Rzucasz ją łukiem pod nogi najbliższego wroga. Po chwili wybucha: rani wszystko wokół i ogłusza.', zasieg: 260, lot: 0.55, lont: 0.35, promien: 140, obrazenia: 9, odrzut: 460, ogluszenie: 1.8 },
  noze: { nazwa: 'Noże do rzucania', klawisz: '5', cena: 12, paczka: 3, max: 6, opis: 'Pęk trzech. Każdy leci prosto i wbija się w pierwszego, którego spotka.', zasieg: 560, szybkosc: 1150, obrazenia: 4, odrzut: 160 },
  napar: { nazwa: 'Gorzki napar', cena: 12, paczka: 1, max: 2, opis: 'Pijesz jednym haustem w walce: żar klątwy spada o połowę.' },
  // v791 (ekonomia, krok 3, Sal 27 XII): pochodnia i krąg soli
  pochodnia: { nazwa: 'Smolna pochodnia', cena: 8, paczka: 1, max: 2, opis: 'Świeci do końca fali, a słabsze potwory zwalniają w jej blasku. Wbijasz ją w ziemię tam, gdzie stoisz.', zasieg: 200, wolniej: 0.3 },
  sol: { nazwa: 'Krąg soli', cena: 18, paczka: 1, max: 2, opis: 'Przez 6 sekund zwykłe potwory nie wejdą do środka. Sypiesz go wokół siebie. Pęka, gdy zaatakujesz albo z niego wyjdziesz. Bossa nie zatrzyma.', trwa: 6, promien: 105 },
  trucizna: { nazwa: 'Trucizna na ostrze', klawisz: '6', cena: 14, paczka: 1, max: 2, naOstrze: true, opis: 'Smarujesz miecz na pół minuty. Każde cięcie zatruwa: rana co sekundę przez 3 s. Kamień jej nie czuje.', czas: 30, obrazenia: 1.5, co: 1, trwa: 3 },
};

export const wybierzRzuty = (...id) => Object.fromEntries(id.map(k => [k, RZUTY[k]]));
