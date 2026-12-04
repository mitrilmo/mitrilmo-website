// Adventskalender: welche Türchen nach dem Datum des Besuchers offen sind (Browserzeit, kein Neubau nötig).
// 1. bis 24. Dezember: Türchen vor heute stehen offen, das heutige wartet auf einen Klick, die übrigen sind zu.
// 25. Dezember bis 6. Januar: alle offen. Sonst ist der Kalender ausgeblendet.
// Geprüft in tests/advent.test.mjs.

// Reihenfolge der Türchen im Raster, durcheinander wie bei einem echten Kalender
export const REIHENFOLGE = [7, 15, 1, 22, 11, 18, 3, 24, 9, 13, 5, 20, 16, 2, 19, 8, 12, 23, 6, 14, 21, 4, 17, 10];

export function adventStand(date) {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  if (m === 12 && d <= 24) return { sichtbar: true, heute: d, offenBis: d - 1 };
  if ((m === 12 && d > 24) || (m === 1 && d <= 6)) return { sichtbar: true, heute: null, offenBis: 24 };
  return { sichtbar: false, heute: null, offenBis: 0 };
}

// Testdatum aus der Adresse: ?advent=12-04 (Monat-Tag). Jahr egal, nur gültige Tage.
export function testDatum(param, jahr = 2026) {
  const t = /^(\d{2})-(\d{2})$/.exec(param || '');
  if (!t) return null;
  const date = new Date(jahr, Number(t[1]) - 1, Number(t[2]), 12);
  return date.getMonth() + 1 === Number(t[1]) && date.getDate() === Number(t[2]) ? date : null;
}
