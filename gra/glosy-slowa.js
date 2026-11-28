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
};
