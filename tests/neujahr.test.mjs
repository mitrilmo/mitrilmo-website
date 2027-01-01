import { test } from 'node:test';
import assert from 'node:assert/strict';
import { neujahrAktiv } from '../src/lib/neujahr.js';

test('Neujahrsgruß nur vom 1. bis 7. Januar 2027', () => {
  assert.equal(neujahrAktiv(new Date(2027, 0, 1, 0, 0)), true);
  assert.equal(neujahrAktiv(new Date(2027, 0, 7, 23, 59)), true);
  assert.equal(neujahrAktiv(new Date(2027, 0, 8, 0, 0)), false);
  assert.equal(neujahrAktiv(new Date(2026, 11, 31)), false);
  assert.equal(neujahrAktiv(new Date(2028, 0, 2)), false);
});
