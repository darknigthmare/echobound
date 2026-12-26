import assert from 'node:assert/strict';
import test from 'node:test';
import { isCompanionState, normalizeCompanion } from '../src/companion-life.js';
import { OUTFITS, ROBES, getWorn, normalizeWardrobe, wear } from '../src/wardrobe.js';
import { createGameHarness } from './helpers/game-harness.mjs';

test('chaque apparence s’ouvre avec un succès qui existe', async () => {
  const { game } = await createGameHarness();
  assert.equal(Object.keys(ROBES).length, 16); assert.equal(Object.keys(OUTFITS).length, 8);
  const { state } = game; state.achievements.length = 0;
  for (const [slot, set] of [['robe', ROBES], ['outfit', OUTFITS]]) for (const [id, piece] of Object.entries(set)) {
    assert.match(piece.color || piece.coat, /^#[0-9a-f]{6}$/);
    assert.equal(wear(state, slot, id), false, id);
    state.achievements.push(piece.unlock); assert.equal(wear(state, slot, id), true); assert.equal(getWorn(state, slot).name, piece.name);
    state.achievements.length = 0; assert.equal(getWorn(state, slot), null);
  }
  assert.equal(wear(state, 'robe', 'constructor'), false); assert.equal(wear(state, 'robe', ''), true); assert.equal(state.companion.wardrobe.robe, null);
});

test('la garde-robe est sauvegardée, vide pour une ancienne partie, et ne change aucune aptitude', async () => {
  const { game, DOM } = await createGameHarness(); const { state } = game;
  assert.deepEqual({ ...normalizeCompanion({}).wardrobe }, { robe: null, outfit: null });
  assert.deepEqual(normalizeWardrobe({ robe: 'inconnue', outfit: '__proto__' }), { robe: null, outfit: null });
  const before = JSON.stringify(state.partner);
  state.achievements.push('wanderers'); wear(state, 'robe', 'nebula');
  assert.equal(JSON.stringify(state.partner), before); assert.ok(isCompanionState(state.companion));
  const html = game.renderWardrobe(); assert.match(html, /data-menu-action="wear:robe:nebula" aria-pressed="true"/); assert.equal((html.match(/disabled/g) || []).length > 10, true);
});
