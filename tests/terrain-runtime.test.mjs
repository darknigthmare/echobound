import assert from 'node:assert/strict';
import test from 'node:test';

import { SECRET_COUNT, SECTOR_MECHANICS, SECTOR_SECRETS, VENT, getVentCycle, secretFlag } from '../src/region-mechanics.js';
import { buildScenery, findTrail } from '../src/scenery.js';
import { createGameHarness } from './helpers/game-harness.mjs';

const pad = { x: 0, y: 0, action: false, cancel: false, menu: false, navX: 0, navY: 0 };
const place = (h, map, x, y) => { h.game.state.map = map; h.game.state.player.x = x; h.game.state.player.y = y; h.game.resetMechanics(); };
const ofType = (type) => Object.entries(SECTOR_MECHANICS).find(([, mechanic]) => mechanic.type === type);

test('une corolle projette, puis attend que le joueur la quitte avant de se réarmer', async () => {
  const h = await createGameHarness(); const [map, { pads: [first] }] = ofType('pads');
  place(h, map, first.x, first.y);
  for (let step = 0; step < 90; step += 1) h.game.updateWorld(1 / 60, pad);
  const { x, y } = h.game.state.player;
  assert.ok(Math.hypot(x - first.to.x, y - first.to.y) < 1, `arrivée attendue, obtenu ${x},${y}`);
  assert.equal(h.game.launch, null);
});

test('une purge de vapeur coûte 5 % de PV une seule fois et ne met jamais K.-O.', async () => {
  const h = await createGameHarness(); const [map, { points: [vent] }] = ofType('vents');
  place(h, map, vent.x, vent.y);
  for (let clock = 0; clock < VENT.period; clock += .05) if (getVentCycle(clock, 0).phase === 'active') { h.game.terrainClock = clock; break; }
  const { partner } = h.game.state; const before = partner.hp;
  h.game.updateMechanics(.01); h.game.updateMechanics(.01);
  assert.equal(partner.hp, Math.round(before - partner.maxHp * .05));
  h.game.state.player.x = vent.x; h.game.state.player.y = vent.y; h.game.ventSafe = 0; partner.hp = 1;
  h.game.updateMechanics(.01);
  assert.equal(partner.hp, 1);
});

test('les trois veilleuses révèlent l’écho de la Cathédrale', async () => {
  const h = await createGameHarness(); const [map, { points }] = ofType('lanterns');
  place(h, map, 480, 400);
  assert.equal(h.game.isSecretVisible(map), false);
  for (const point of points) { Object.assign(h.game.state.player, { x: point.x, y: point.y }); h.game.updateMechanics(.01); }
  assert.equal(h.game.isSecretVisible(map), true);
});

test('un écho ne se recueille qu’une fois et survit à la sauvegarde', async () => {
  const h = await createGameHarness(); const [map] = ofType('vents');
  place(h, map, SECTOR_SECRETS[map].x, SECTOR_SECRETS[map].y);
  const { credits } = h.game.state;
  h.game.collectSecret(map); h.game.collectSecret(map);
  assert.equal(h.game.state.credits, credits + 20);
  assert.equal(h.game.saveGame(false), true);
  assert.equal(h.game.saveStore.load().state.flags[secretFlag(map)], true);
  assert.equal(Object.keys(SECTOR_SECRETS).length, SECRET_COUNT);
});

test('décor reproductible, hors des obstacles, et sentiers qui contournent les murs', () => {
  const map = { id: 'x', theme: 'wastes', obstacles: [{ x: 300, y: 100, w: 60, h: 300, kind: 'rubble' }] };
  const options = { obstacles: map.obstacles, clear: [{ x: 700, y: 300, range: 80 }], waterAt: () => 0 };
  const props = buildScenery(map, options);
  assert.ok(props.length > 10); assert.deepEqual(buildScenery(map, options), props);
  assert.ok(props.every(({ x, y }) => !(x > 300 && x < 360 && y > 100 && y < 400) && Math.hypot(x - 700, y - 300) > 60));
  const route = findTrail({ x: 150, y: 250 }, { x: 600, y: 250 }, map.obstacles);
  assert.ok(route.length > 5); assert.ok(route.every(({ x, y }) => !(x > 300 && x < 360 && y > 100 && y < 400)));
});

test('une patrouille à portée s’arrête, puis reprend sa ronde', async () => {
  const h = await createGameHarness(); place(h, 'wastes_gatefall', 480, 300);
  const { game } = h; const find = () => game.getInteractables().find(({ type }) => type === 'enemy');
  const tick = () => { game.elapsed += .1; game.updateWorld(.1, pad); };
  const target = find(); Object.assign(game.state.player, { x: target.x, y: target.y });
  game.nearestInteractable = target; tick();
  const held = find(); for (let step = 0; step < 20; step += 1) tick();
  assert.ok(Math.hypot(find().x - held.x, find().y - held.y) < .01);
  Object.assign(game.state.player, { x: 40, y: 500 }); game.nearestInteractable = null;
  for (let step = 0; step < 20; step += 1) tick();
  assert.ok(Math.hypot(find().x - held.x, find().y - held.y) > 1);
});
