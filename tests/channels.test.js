import test from 'node:test';
import assert from 'node:assert/strict';
import { createChannelManager } from '../shared/channels.js';

const wait = ms => new Promise(r => setTimeout(r, ms));

test('CH+/CH- wrap around 404-405-406', () => {
  const c = createChannelManager({ initial: 404 });
  c.next(); assert.equal(c.state.channel, 405);
  c.next(); c.next(); assert.equal(c.state.channel, 404);
  c.prev(); assert.equal(c.state.channel, 406);
});
test('a slap glitches to another channel then snaps back', async () => {
  const events = [];
  const c = createChannelManager({ glitchMs: 20, onChange: e => events.push(e.type + ':' + e.channel) });
  c.slap();
  assert.equal(c.state.glitching, true);
  assert.notEqual(c.state.channel, 404);
  await wait(50);
  assert.equal(c.state.channel, 404);
  assert.deepEqual(events.map(e => e.split(':')[0]), ['slap', 'settle']);
});
test('every 3rd slap stays on the glitch channel', async () => {
  const c = createChannelManager({ glitchMs: 5 });
  c.slap(); await wait(20);
  c.slap(); await wait(20);
  c.slap(); await wait(20);
  assert.notEqual(c.state.base, 404);
});
test('five fast slaps flag mashing once', () => {
  const flags = [];
  const c = createChannelManager({ glitchMs: 0, onChange: e => { if (e.type === 'slap') flags.push(e.mashed); } });
  for (let i = 0; i < 5; i++) c.slap();
  assert.deepEqual(flags, [false, false, false, false, true]);
});
test('instant mode (reduced motion) settles synchronously', () => {
  const c = createChannelManager({ glitchMs: 1500 });
  c.slap({ instant: true });
  assert.equal(c.state.glitching, false);
});
