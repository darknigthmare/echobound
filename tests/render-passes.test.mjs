import assert from 'node:assert/strict';
import test from 'node:test';
import { QUALITY_LEVELS } from '../src/render-engine.js';
import * as shaders from '../src/render-shaders.js';
import { buildTerrainField, findSprays, WORLD_HEIGHT, WORLD_WIDTH } from '../src/terrain-field.js';
import { createGameHarness } from './helpers/game-harness.mjs';

test('chaque lieu a des embruns stables, bornés et espacés', async () => {
  const { MAPS } = await createGameHarness();
  for (const map of Object.values(MAPS)) {
    const field = buildTerrainField(map);
    const sprays = findSprays(field, map.theme);
    assert.ok(sprays.length > 0 && sprays.length <= 24, `${map.id} : ${sprays.length}`);
    assert.deepEqual(sprays, findSprays(field, map.theme));
    sprays.forEach(([x, y, force, family], index) => {
      assert.ok(x > 0 && x < WORLD_WIDTH && y > 0 && y < WORLD_HEIGHT && force > 0 && [0, 1, 2].includes(family));
      for (const other of sprays.slice(index + 1)) assert.ok(Math.hypot(other[0] - x, other[1] - y) >= 34);
    });
  }
});

test('les trois qualités produisent des shaders complets', () => {
  for (const { volume, sky, rays, shade, grains } of Object.values(QUALITY_LEVELS)) {
    for (const source of [shaders.SCENE(volume), shaders.VISTA(sky), shaders.GODRAYS(rays), shaders.SHADOWS, shaders.PARTICLES, shaders.PARTICLES_VERTEX]) {
      assert.doesNotMatch(source, /undefined|NaN|\$\{/);
      assert.equal(source.split('{').length, source.split('}').length);
    }
    assert.equal(shade * 540 / 960 % 1, 0);
    assert.ok(grains > 0);
  }
});
