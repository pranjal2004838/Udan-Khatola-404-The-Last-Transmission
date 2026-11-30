import test from 'node:test';
import assert from 'node:assert/strict';
import { suggest, distance, normalize } from '../shared/matcher.js';

test('distance handles swaps', () => { assert.equal(distance('abotu', 'about'), 1); });
test('typos map to real routes', () => {
  assert.equal(suggest('/contcat').route, '/contact');
  assert.equal(suggest('/abotu').route, '/about');
  assert.equal(suggest('/projcts').route, '/projects');
  assert.equal(suggest('/serach').route, '/search');
});
test('gibberish gets no suggestion', () => {
  assert.equal(suggest('/asdfgh'), null);
  assert.equal(suggest('/zzzzzzzz'), null);
});
test('nested paths fall back to the parent route', () => {
  assert.equal(suggest('/projects/old/thing').route, '/projects');
});
test('normalize strips query, hash, case and trailing slash', () => {
  assert.equal(normalize('/About/?x=1#y'), '/about');
});
