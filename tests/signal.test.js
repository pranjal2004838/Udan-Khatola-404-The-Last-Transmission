import test from 'node:test';
import assert from 'node:assert/strict';
import { createTuner, signalFor, createAntennaPuzzle } from '../shared/signal.js';

test('signal math', () => {
  assert.equal(signalFor(37, 37), 1);
  assert.equal(signalFor(97, 37), 0);
  assert.equal(signalFor(67, 37), 0.5);
});
test('zones and hint direction', () => {
  const t = createTuner({ target: 40, start: 0, config: { lockHoldMs: 20 } });
  assert.equal(t.state.zone, 'far');
  assert.equal(t.state.hint, 'right');
  assert.equal(t.setAngle(25).zone, 'near');
  assert.equal(t.setAngle(38).zone, 'lock');
  assert.equal(t.setAngle(60).hint, 'left');
  t.destroy();
});
test('overshoot is detected when crossing the target', () => {
  const t = createTuner({ target: 40, start: 0 });
  t.setAngle(30);
  assert.equal(t.setAngle(55).overshoot, true);
  t.destroy();
});
test('staying in the lock zone locks after the hold time', async () => {
  let locked = 0;
  const t = createTuner({ target: 40, start: 0, onLock: () => locked++, config: { lockHoldMs: 30 } });
  t.setAngle(41);
  await new Promise(r => setTimeout(r, 60));
  assert.equal(locked, 1);
  assert.equal(t.state.locked, true);
});
test('leaving the zone cancels the lock', async () => {
  let locked = 0;
  const t = createTuner({ target: 40, start: 0, onLock: () => locked++, config: { lockHoldMs: 40 } });
  t.setAngle(41); t.setAngle(10);
  await new Promise(r => setTimeout(r, 80));
  assert.equal(locked, 0);
  t.destroy();
});
test('autoTune locks immediately (keyboard path, no dragging)', async () => {
  let locked = 0;
  const t = createTuner({ onLock: () => locked++ });
  const s = await t.autoTune({ instant: true });
  assert.equal(s.locked, true);
  assert.equal(locked, 1);
});
test('random start is never already near the target', () => {
  for (let i = 0; i < 200; i++) {
    const t = createTuner({});
    assert.ok(Math.abs(t.state.angle - t.state.target) > 20);
  }
});

test('2-axis antenna puzzle requires both azimuth & wing tilt + bolt clamp inside green zone', () => {
  let locked = 0, failed = 0;
  const p = createAntennaPuzzle({
    target: 45, tiltTarget: 20, start: 0, startTilt: -25,
    onLock: () => locked++, onClampFail: () => failed++,
  });
  // Aligning azimuth alone leaves signal below lock threshold while wings stay drooping!
  const mid = p.setAxes(45, -25);
  assert.ok(mid.signal < 0.72, `Azimuth alone not locked (got ${mid.signal})`);
  assert.equal(mid.readyClamp, false);
  assert.equal(p.clampBolt().ok, false);
  assert.equal(failed, 1, 'Early bolt clamp increments slip count and kicks mast');

  const ready = p.setAxes(46, 19);
  assert.equal(ready.readyClamp, true);
  assert.equal(p.clampBolt().ok, true);
  assert.equal(locked, 1);
  assert.equal(p.state.locked, true);
});
