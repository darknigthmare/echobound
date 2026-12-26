import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { ROOM_IDS, drawFrontage, drawInterior } from '../src/building-art.js';
import { mixColor } from '../src/creature-art.js';
import { BUILDING_IDS } from '../src/terrain-field.js';
import { FESTIVE } from '../src/wardrobe.js';
import { createGameHarness } from './helpers/game-harness.mjs';

/** Contexte 2D factice : compte les tracés et refuse toute coordonnée non finie. */
function makeContext() {
  const calls = { count: 0 }; const gradient = { addColorStop(_, color) { assert.doesNotMatch(color, /NaN|undefined/); } };
  return new Proxy(calls, {
    get(target, key) {
      if (key === 'count') return target.count;
      if (/^create.*Gradient$/.test(key)) return () => gradient;
      return target[key] ?? ((...args) => { target.count += 1; for (const arg of args) if (typeof arg === 'number') assert.ok(Number.isFinite(arg), String(key)); });
    },
    set(target, key, value) { target[key] = value; return true; },
  });
}

test('chaque service a une entrée et un intérieur, de jour comme de nuit', () => {
  assert.deepEqual([...ROOM_IDS].sort(), ['core', ...BUILDING_IDS].sort());
  for (const id of ROOM_IDS) for (const sky of [0, 1]) {
    const ctx = makeContext(); let cast = 0; drawInterior(ctx, id, '#8de7ff', 3.2, sky, sky === 0, () => { cast += 1; });
    assert.equal(cast, 1); assert.ok(ctx.count > 150, `${id} ${ctx.count}`);
    if (id !== 'core') { const street = makeContext(); drawFrontage(street, { id, x: 100, y: 100, w: 110, h: 70, color: '#8de7ff', icon: '⚒' }, 3.2, 1 - sky); assert.ok(street.count > 40, id); }
  }
});

test('une couleur déjà mélangée se remélange sans virer au noir', () => {
  assert.equal(mixColor(mixColor('#ffffff', '#ffffff', .5), '#ffffff', .5), 'rgba(255,255,255,1)');
});

test('les douze habitants ont un habit, sorti seulement à la Fête des Lanternes', async () => {
  const { game } = await createGameHarness(); const { state } = game;
  const source = await readFile(new URL('../src/game.js', import.meta.url), 'utf8');
  for (const id of Object.keys(FESTIVE)) assert.match(source, new RegExp(`\\n    ${id}: \\{\\n      id: '${id}'`));
  assert.equal(Object.keys(FESTIVE).length, 12);
  state.recruited.splice(0, state.recruited.length, 'brakk', 'mnemo', 'pylon');
  state.timeMinutes = 2 * 1440 + 18 * 60; assert.equal(game.isFestive(), true);
  state.timeMinutes = 2 * 1440 + 12 * 60; assert.equal(game.isFestive(), false);
  state.timeMinutes = 1440 + 18 * 60; assert.equal(game.isFestive(), false);
});
