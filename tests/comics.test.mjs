import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { comicStand } from '../src/lib/comics.js';

const tage = ['2027-01-08', '2026-12-25', '2027-01-22'];

test('vor der ersten Folge ist nichts frei', () => {
  assert.deepEqual(comicStand(tage, '2026-12-24'), { frei: [], aktuell: null });
});

test('am Erscheinungstag ist die Folge frei, die neueste ist aktuell', () => {
  assert.equal(comicStand(tage, '2026-12-25').aktuell, '2026-12-25');
  assert.equal(comicStand(tage, '2027-01-08').aktuell, '2027-01-08');
  assert.deepEqual(comicStand(tage, '2027-01-21').frei, ['2026-12-25', '2027-01-08']);
});

test('jeder Comic hat Titel, eigenes Datum, Bild und Text zu vier Bildern', () => {
  const dir = new URL('../src/content/comics/', import.meta.url);
  const dateien = readdirSync(dir);
  const daten = dateien.map((f) => {
    const t = readFileSync(new URL(f, dir), 'utf8').replace(/\r/g, '');
    assert.match(t, /^title: ".{3,}"$/m, f);
    assert.ok(existsSync(new URL(t.match(/^image: (.+)$/m)[1], dir)), f);
    assert.equal(t.split('---\n')[2].match(/^\d\. /gm).length, 4, f);
    return t.match(/^date: (\d{4}-\d{2}-\d{2})$/m)[1];
  });
  assert.equal(new Set(daten).size, daten.length);
});
