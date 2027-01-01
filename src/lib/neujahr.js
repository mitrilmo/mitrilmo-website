// Neujahrsgruß auf allen Seiten: sichtbar vom 1. bis einschließlich 7. Januar 2027, nach dem Datum des Besuchers.
// Wird als Text in die Seite eingebettet (Base.astro), deshalb ohne Importe.
export function neujahrAktiv(d) {
  return d.getFullYear() === 2027 && d.getMonth() === 0 && d.getDate() <= 7;
}
