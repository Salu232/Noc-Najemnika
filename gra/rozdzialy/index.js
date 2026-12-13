// E0.3: spis rozdziałów. Nowy rozdział = nowy plik obok i jedna linia tutaj.
// Pliki rozdziałów to same dane: nie importują nic z gry, więc można je czytać skądkolwiek (też z narzędzi).
import polana from './polana.js';
import bagno from './bagno.js';
import kurhan from './kurhan.js';
import krypta from './krypta.js';

export const ROZDZIALY = { polana, bagno, kurhan, krypta };
export const PIERWSZY = 'polana';

// Nazwa do slotów, „Kontynuuj” i mapy: „Kurhan, noc 3”, gdy rozdział ma kilka nocy, a to nie pierwsza.
export function nazwaRozdzialu(id, noc) {
  const r = ROZDZIALY[id];
  return (r ? r.nazwa : id) + (r && r.noce > 1 && noc > 1 ? `, noc ${noc}` : '');
}
