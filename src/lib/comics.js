// Comics erscheinen nach dem Datum des Besuchers (kein Neubau nötig). Geprüft in tests/comics.test.mjs.
// „JJJJ-MM-TT“-Vergleich als Text, damit keine Zeitzone den Tag verschiebt.
// comicStand wird als Quelltext in die Seite eingebettet, deshalb ES5 und ohne Importe.

export function comicStand(tage, heute) {
  var frei = tage.filter(function (t) { return t <= heute; }).sort();
  return { frei: frei, aktuell: frei.length ? frei[frei.length - 1] : null };
}
