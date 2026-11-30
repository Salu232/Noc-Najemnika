// Kiedy w nagraniu zaczyna się każde słowo (sekundy), do podświetlania tekstu w rytm głosu (Patryk, 28 XI 23:52).
// Policzone rozpoznawaniem mowy (faster-whisper, model medium, znaczniki słów) z plików dzwiek/glos/*.mp3. Słowa liczone
// po spacjach tekstu; gdy liczba się nie zgadza z tekstem, gra po prostu nie podświetla.
export const SLOWA_GLOSU = {
  'prolog-1': [0.0, 0.3, 0.78, 1.56, 2.06, 2.42, 2.68, 3.04, 4.82, 5.4, 5.66, 6.14, 6.38, 7.18, 7.66, 8.02, 8.22, 8.48],
  'prolog-2': [0.0, 0.54, 0.78, 1.12, 1.32, 3.26, 3.86, 5.12, 6.8, 7.0, 7.4, 7.6],
  'prolog-3': [0.0, 0.26, 0.48, 0.74, 1.9, 2.52, 2.94, 3.12, 3.32, 3.58, 3.8, 4.22, 4.36, 5.66, 5.9, 6.36, 6.54, 7.38, 7.64],
  'prolog-4': [0.0, 0.3, 0.46, 0.7, 0.84, 2.88, 3.26, 3.86, 4.24],
  'bagno-1': [0.0, 0.92, 1.4, 1.68, 3.34, 3.46, 3.72, 4.32, 4.56, 6.44, 7.04, 7.46],
  'bagno-2': [0.0, 0.5, 1.04, 2.12, 2.14, 2.42, 4.06, 4.34, 4.82],
  'bagno-3': [0.0, 0.48, 0.78, 2.28, 2.42, 2.78, 3.28, 3.42, 5.14, 5.24, 5.5, 6.04, 6.16, 6.4],
  'bagno-4': [0.78, 1.34, 1.48, 2.46, 2.8, 3.34, 4.06, 4.42, 4.82, 4.88],
  'wiedzma-1': [0.0, 3.2, 3.98, 6.06, 6.34, 6.96, 7.26, 8.88, 9.32, 11.04, 11.12, 11.38, 11.78, 12.2],
  'wiedzma-2': [0.0, 0.58, 1.28, 1.54, 2.36, 2.74, 3.04, 3.48, 4.98, 5.06, 5.28, 5.64, 6.74, 6.94, 7.36, 7.6, 9.58, 10.1, 10.3, 10.58, 12.1, 12.84, 13.12, 13.46, 13.7, 14.66, 14.82],
  'wiedzma-3': [0.0, 1.56, 1.8, 2.26, 2.26, 3.84, 4.58, 5.18, 5.62, 5.86, 7.18, 7.6, 7.76, 8.08, 8.2, 8.44, 9.48, 9.62, 10.18, 10.96, 11.26, 11.64, 13.58, 13.88, 14.7, 14.94, 16.88, 17.02, 17.3],
  'wiedzma-4': [0.0, 0.62, 1.66, 1.82, 3.12, 3.34, 3.76, 5.42, 5.74, 5.96, 6.26, 7.8, 8.32, 8.48, 8.7, 10.0, 10.8, 10.98],
  'wiedzma-5': [0.0, 0.66, 1.48, 1.78, 2.4, 4.02, 4.52, 5.22, 5.96, 6.12, 6.42],
};

// Myśli bohatera czytane głosem (30 XI, Patryk: „dodajmy tam gdzie uważasz, że się mogą nadać”): przyjście na mapę,
// oglądanie miejsc i zapadnięcie nocy, czyli chwile ciche, kiedy gracz chodzi sam. Plik dzwiek/glos/mysl-N.mp3;
// dopóki go nie ma (nie ma go w GLOSY w dzwiek.js), myśl jest jak dotąd tylko napisem.
export const GLOSY_MYSLI = {
  'Polana. Chata, ognisko i nikogo. Rozejrzę się, zanim zajdzie słońce.': 'mysl-1',
  'Kamienie ułożone równo, jeden przy drugim. Ktoś dbał, żeby ten ogień nie zgasł.': 'mysl-2',
  'Kość i pióra na palu. Dotykam go i ręka zapłonęła. Z lasu coś odpowiada.': 'mysl-3',
  'Drewna na całą zimę. Nie planował odchodzić.': 'mysl-4',
  'Nad drzwiami pięć imion, każde wyryte inną ręką. Ostatnie jeszcze się nie zatarło.': 'mysl-5',
  'Żar jeszcze ciepły. Wyszedł najwyżej wczoraj.': 'mysl-6',
  'Na wilczej skórze odcisk ciała. Ciężkiego, jakby spał w zbroi.': 'mysl-7',
  'Słońce zaszło. Z lasu coś patrzy. Trzymaj się ognia.': 'mysl-8',
  'Bagno. Chata na palach, kocioł jeszcze ciepły. Wiedźmy nie ma. Rozejrzę się, zanim zrobi się ciemno.': 'mysl-9',
  'Ognisko na wyspie, kamienie mokre od mgły. Jedyne suche miejsce w okolicy.': 'mysl-10',
  'Kocioł nad żarem. W środku coś gęstego, jeszcze ciepłe. Pachnie ziołami i krwią.': 'mysl-11',
  'Słoje, zioła, czaszki na półkach. Na stole otwarta księga. Świeca jeszcze się pali, a wiedźmy nie ma.': 'mysl-12',
  'Suche polana złożone na wyspie. Tutaj suche jest cenniejsze od złota.': 'mysl-13',
  'Deski śliskie, jedna złamana. Coś pod nimi przepłynęło. Duże.': 'mysl-14',
  'Beczki w błocie, rozbite. Na denku wypalony herb: ten sam, co na pancerzu rycerza. Był tu przede mną.': 'mysl-15',
  'Półksiężyc i trzcina wyryte w kamieniu. Znak z amuletu. Ręka płonie, woda wokół się burzy.': 'mysl-16',
  'Ciemno. Woda się rusza, choć nie ma wiatru. Nie schodź z wysp.': 'mysl-17',
};
