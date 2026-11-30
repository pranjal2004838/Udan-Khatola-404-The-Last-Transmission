import test from 'node:test';
import assert from 'node:assert/strict';
// Minimal localStorage shim for Node.
const store = new Map();
globalThis.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)) };
const v = await import('../shared/visits.js');

test('channel cycle: 404,405,406,404...', () => {
  const seq = [1, 2, 3, 4, 5, 6].map(() => v.recordVisit().defaultChannel);
  assert.deepEqual(seq, [404, 405, 406, 404, 405, 406]);
  assert.equal(v.getState().cycle, 1);
});
test('certificate unlocks at visit 6 or all channels seen', () => {
  v.reset();
  assert.equal(v.certificateUnlocked(), false);
  [404, 405, 406].forEach(c => v.markSeen(c));
  assert.equal(v.certificateUnlocked(), true);
});
