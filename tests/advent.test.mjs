import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GRUESSE, HERKUNFT } from '../src/data/advent.js';
import { REIHENFOLGE, adventStand, testDatum } from '../src/lib/advent.js';

const tag = (m, d) => new Date(2026, m - 1, d, 12);

test('Advent: 24 Grüße, Tage lückenlos, jeder mit Du- und Ihr-Fassung', () => {
  assert.equal(GRUESSE.length, 24);
  assert.deepEqual(GRUESSE.map((g) => g.tag), Array.from({ length: 24 }, (_, i) => i + 1));
  for (const g of GRUESSE) {
    for (const form of ['du', 'ihr']) {
      assert.equal(typeof g[form], 'string', `Tag ${g.tag}: ${form} fehlt`);
      assert.ok(g[form].length >= 30 && g[form].length <= 200, `Tag ${g.tag} (${form}): Länge ${g[form].length}`);
    }
  }
  assert.equal(new Set(GRUESSE.map((g) => g.du)).size, 24, 'Du-Fassungen eindeutig');
});

test('Advent: Ihr-Fassung ohne Du-Anrede, Du-Fassung ohne Ihr-Anrede', () => {
  const du = /\b(du|dir|dich|dein|deine|deinen|deinem|deiner)\b/i;
  const ihr = /\b(ihr|euch|euer|eure|euren|eurem|eurer)\b/i;
  for (const g of GRUESSE) {
    assert.ok(!du.test(g.ihr), `Tag ${g.tag}: Du-Anrede in der Ihr-Fassung: ${g.ihr}`);
    assert.ok(!ihr.test(g.du), `Tag ${g.tag}: Ihr-Anrede in der Du-Fassung: ${g.du}`);
  }
});

test('Advent: Schreibweise (typografischer Apostroph, kein Gedankenstrich, höchstens ein Emoji am Ende)', () => {
  for (const g of GRUESSE) {
    for (const t of [g.du, g.ihr]) {
      assert.ok(!/['`*_\\<>"]/.test(t), `Zeichen in Tag ${g.tag}: ${t}`);
      assert.ok(!/[–—]/.test(t), `Gedankenstrich in Tag ${g.tag}`);
      assert.ok(!/\s{2}|\s$|^\s/.test(t), `Leerraum in Tag ${g.tag}`);
      const emojis = t.match(/\p{Extended_Pictographic}/gu) || [];
      assert.ok(emojis.length <= 1, `Tag ${g.tag}: mehr als ein Emoji`);
      if (emojis.length) assert.ok(/\p{Extended_Pictographic}️?$/u.test(t), `Tag ${g.tag}: Emoji nur am Ende`);
    }
  }
});

test('Advent: Grüße mit festem Tag sind markiert (Hinweis an anderen Tagen)', () => {
  const markiert = GRUESSE.filter((g) => g.datum).map((g) => g.tag);
  assert.deepEqual(markiert, [5, 6, 12, 20, 21, 23, 24]);
  assert.ok(GRUESSE[11].du.startsWith('Halbzeit'), 'Halbzeit ist bei 24 Türchen am 12.');
  assert.ok(GRUESSE.every((g) => g.datum === undefined || g.datum === true));
});

test('Advent: Herkunftszeile nennt mitrilmo, aber ohne Adresse (keine Link-Vorschau im Messenger)', () => {
  assert.ok(HERKUNFT.includes('mitrilmo'));
  assert.ok(!/\.com|www|https?:|\//i.test(HERKUNFT), `Adresse in der Herkunftszeile: ${HERKUNFT}`);
  assert.ok(!/\p{Extended_Pictographic}/u.test(HERKUNFT), 'kein Emoji in der Herkunftszeile');
  const komponente = readFileSync(new URL('../src/components/Adventskalender.astro', import.meta.url), 'utf8');
  assert.match(komponente, /data-herkunft-an checked/, 'Häkchen ist vorausgewählt');
});

test('Advent: Raster enthält jedes Türchen genau einmal', () => {
  assert.equal(REIHENFOLGE.length, 24);
  assert.deepEqual([...REIHENFOLGE].sort((a, b) => a - b), Array.from({ length: 24 }, (_, i) => i + 1));
});

test('Advent: welche Türchen offen sind, hängt vom Datum ab', () => {
  assert.deepEqual(adventStand(tag(12, 1)), { sichtbar: true, heute: 1, offenBis: 0 });
  assert.deepEqual(adventStand(tag(12, 4)), { sichtbar: true, heute: 4, offenBis: 3 });
  assert.deepEqual(adventStand(tag(12, 24)), { sichtbar: true, heute: 24, offenBis: 23 });
  assert.deepEqual(adventStand(tag(12, 25)), { sichtbar: true, heute: null, offenBis: 24 });
  assert.deepEqual(adventStand(new Date(2027, 0, 6, 12)), { sichtbar: true, heute: null, offenBis: 24 });
  assert.equal(adventStand(new Date(2027, 0, 7, 12)).sichtbar, false);
  assert.equal(adventStand(tag(11, 30)).sichtbar, false);
  assert.equal(adventStand(tag(7, 15)).sichtbar, false);
});

test('Advent: Testdatum aus der Adresse nur mit gültigem Tag', () => {
  assert.equal(testDatum('12-04').getDate(), 4);
  assert.equal(testDatum('01-06').getMonth(), 0);
  assert.equal(testDatum('02-30'), null);
  assert.equal(testDatum('12-4'), null);
  assert.equal(testDatum(null), null);
});

test('Advent: Skript speichert nichts und fragt nichts von außen an', () => {
  const quelle = ['../src/scripts/advent.js', '../src/lib/advent.js', '../src/components/Adventskalender.astro']
    .map((p) => readFileSync(new URL(p, import.meta.url), 'utf8')).join('\n')
    .replace(/^\s*\/\/.*$/gm, '');
  for (const verboten of ['localStorage', 'sessionStorage', 'indexedDB', 'document.cookie', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'http://', 'https://', 'umami']) {
    assert.ok(!quelle.includes(verboten), `verboten: ${verboten}`);
  }
});
