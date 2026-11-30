import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Matter from 'matter-js';
import { THEME } from '../shared/theme.js';
import { DICT, LANGS, setLang, t } from '../shared/i18n.js';
import { createPhysicsWorld } from '../shared/physics-world.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('THEME provides required hooks', () => {
  for (const k of ['name', 'missingThing', 'twistTagline']) {
    assert.equal(typeof THEME[k], 'string');
  }
});

test('i18n resolves every key cleanly across en, hing, hi', () => {
  const vars = { url: '/contcat', suggestion: '/contact', visits: 2, pct: 75, nth: '4th' };
  for (const lang of LANGS) {
    setLang(lang);
    for (const key of Object.keys(DICT.en)) {
      const val = t(key, vars);
      if (Array.isArray(val)) {
        assert.ok(val.length >= 3, `${lang}.${key} idle array has at least 3 entries`);
        for (const item of val) assert.equal(typeof item, 'string', `${lang}.${key} element should be string`);
      } else {
        assert.equal(typeof val, 'string');
        assert.notEqual(val, key, `${lang}.${key} should not fall back to raw key`);
        assert.equal(/\{\w+\}/.test(val), false, `${lang}.${key} still contains unresolved token: ${val}`);
      }
    }
  }
  setLang('hing');
});

test('Matter.js hides PK before UFO arrives, ejects him onto tiles, stands him up, then beams him back up', () => {
  let crashes = 0;
  const world = createPhysicsWorld({ Matter, onCrashImpact: () => { crashes++; } });
  for (let i = 0; i < 30; i++) world.step(16.67);
  assert.equal(world.getState().pkPresent, false, 'PK must NOT appear on terrace before UFO arrives');

  world.trigger('pk', 'skyCrash');
  assert.ok(world.pk.pelvis.position.y < 200, 'PK spawns inside sky UFO');

  for (let i = 0; i < 55; i++) world.step(16.67); // ~0.92s (< 1.15s UFO_T): still inside UFO
  assert.equal(world.getState().pkInsideUfo, true, 'PK rides inside UFO before ejection');
  assert.equal(world.getState().pkPresent, false, 'Full PK stays hidden inside UFO before ejection');
  assert.equal(crashes, 0);

  for (let i = 0; i < 120; i++) world.step(16.67); // thrown out + free fall
  assert.equal(world.getState().pkPresent, true, 'PK becomes visible upon ejection');
  assert.equal(crashes, 1, 'PK triggers crash collision once');
  assert.equal(world.getState().pkCrashed, true);

  for (let i = 0; i < 200; i++) world.step(16.67); // dazed -> knee -> stand
  assert.equal(world.getState().pkUp, true, 'PK finishes get-up sequence');
  const yStanding = world.pk.pelvis.position.y;
  assert.ok(yStanding > 490 && yStanding < 580, `PK stands cleanly on tiles (y=${yStanding})`);
  assert.ok(Math.abs(world.pk.torso.angle) < 0.5, 'PK torso upright after standing');

  world.trigger('pk', 'beamUp');
  for (let i = 0; i < 240; i++) world.step(16.67); // tractor beam lift
  assert.ok(world.pk.pelvis.position.y < 260, 'Tractor beam elevates PK smoothly into UFO');
  assert.equal(world.getState().pkBeamedInside, true);
  world.destroy();
});

test('Matter.js keeps Papa seated with TIMES NOW and drops paper on crash startle', () => {
  const world = createPhysicsWorld({ Matter });
  for (let i = 0; i < 40; i++) world.step(16.67);
  assert.equal(world.getState().paperOpen, true);
  assert.ok(world.papa.thighR.position.x > world.papa.pelvis.position.x + 15);

  const glBefore = world.papa.glasses.position.y;
  world.setState({ papaMood: 'scared' });
  world.trigger('papa', 'startle');
  for (let i = 0; i < 12; i++) world.step(16.67);
  assert.equal(world.getState().paperOpen, false, 'Newspaper folds/drops on startle');
  assert.notEqual(world.papa.glasses.position.y, glBefore, 'Glasses bounce on startle');

  for (let i = 0; i < 90; i++) world.step(16.67);
  assert.ok(Math.abs(world.papa.pelvis.position.y - 508) < 25, 'Papa stays seated in cane chair');
  world.destroy();
});

test('Matter.js transitions Beta from study stool up ladder onto upper roof antenna', () => {
  const world = createPhysicsWorld({ Matter });
  for (let i = 0; i < 30; i++) world.step(16.67);
  assert.equal(world.getState().betaStage, 'study');
  assert.ok(world.beta.pelvis.position.y > 460, 'Beta sits at study stool initially');

  world.trigger('beta', 'climbRoof');
  let midClimb = false;
  for (let i = 0; i < 300; i++) {
    world.step(16.67);
    const y = world.beta.pelvis.position.y;
    if (world.getState().betaStage === 'climb' && y < 450 && y > 300) midClimb = true;
  }
  assert.ok(midClimb, 'Beta passes through mid-ladder heights while climbing');
  assert.equal(world.getState().betaStage, 'roof', 'Beta climbs up onto roof deck');
  assert.ok(world.beta.pelvis.position.y < 260, 'Beta stands atop upper terrace roof');

  world.setState({ antennaDeg: 65, wingTiltDeg: 35 });
  for (let i = 0; i < 60; i++) world.step(16.67);
  assert.ok(world.beta.antWings.angle > 0.25, 'Roof antenna wings respond physically');
  world.destroy();
});
