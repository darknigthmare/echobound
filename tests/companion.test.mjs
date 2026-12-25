import assert from 'node:assert/strict';
import test from 'node:test';

import { eat, getMood, isCompanionState, normalizeCompanion, relieve, talk } from '../src/companion-life.js';
import { describeRift, getRiftBank } from '../src/deep-rift.js';
import { FISH, FISHING_SPOTS, catchFish, getForageSpots, getOpenGround } from '../src/foraging.js';
import { readPresentation } from '../src/presentation-settings.js';
import { TECHNIQUES, TECHNIQUE_IDS, chooseInstinct, observeTechnique, toggleTechnique } from '../src/techniques.js';
import { buildTerrainField, sampleWater } from '../src/terrain-field.js';
import { createTrial, pressTrial, updateTrial } from '../src/timing-trial.js';
import { WANDERERS, isAbout } from '../src/wanderers.js';
import { createGameHarness } from './helpers/game-harness.mjs';

const touches = (point, rect, radius) => Math.hypot(Math.max(rect.x - point.x, 0, point.x - rect.x - rect.w), Math.max(rect.y - point.y, 0, point.y - rect.y - rect.h)) < radius;

test('l’état du compagnon est fermé, migré et refuse les valeurs inventées', async () => {
  const clean = normalizeCompanion({ techniques: { known: ['feral', 'intrus'], equipped: ['intrus', 'feral', 'feral'], seen: { bat: 99, x: 2 } }, rift: { best: 2, active: { depth: 40, bank: 9999 } }, forage: { fish: { requin: 3 }, taken: ['../x', 'city:0'] }, life: { charge: 900, moment: 'constructor' } });
  assert.deepEqual(clean.techniques.known, ['feral']); assert.deepEqual(clean.techniques.equipped, ['feral']); assert.deepEqual(clean.techniques.seen, { bat: 2 });
  assert.equal(clean.rift.active, null, 'un palier jamais atteint ne peut pas être importé');
  assert.deepEqual(clean.forage.fish, {}); assert.deepEqual(clean.forage.taken, ['city:0']);
  assert.equal(clean.life.charge, 100); assert.equal(clean.life.moment, null);
  assert.equal(normalizeCompanion({ rift: { best: 3, active: { depth: 4, bank: 1e9 } } }).rift.active.bank, getRiftBank(3));
  assert.ok(isCompanionState(clean)); assert.ok(!isCompanionState({ ...clean, extra: 1 }));

  const { game, saveSystem, storage } = await createGameHarness();
  delete game.state.companion; delete game.state.inventory.bivouac;
  const migrated = game.migrateState(game.state);
  assert.ok(game.validateMigratedSave(migrated), 'une sauvegarde antérieure reste valide après migration');
  assert.equal(migrated.inventory.bivouac, 0); assert.ok(saveSystem && storage);
});

test('repas, trop-plein et paroles justes ont des effets distincts', () => {
  const partner = { hunger: 60, morale: 50, bond: 40, fatigue: 20, discipline: 50 }; const { life } = normalizeCompanion();
  assert.deepEqual(eat(partner, life, 'glintfish', 'feral'), { favourite: true });
  assert.equal(partner.hunger, 30); assert.equal(partner.bond, 42); assert.equal(life.moment, 'treat');
  assert.equal(talk(partner, life, 'praise', 100).kind, 'right'); assert.equal(partner.bond, 45);
  assert.equal(talk(partner, life, 'praise', 110).kind, 'quiet', 'féliciter en boucle ne rapporte rien'); assert.equal(partner.bond, 45);
  life.moment = 'defiance'; assert.equal(talk(partner, life, 'scold', 111).kind, 'right'); assert.equal(partner.discipline, 55);
  life.moment = 'triumph'; assert.equal(talk(partner, life, 'scold', 400).kind, 'wrong');
  life.charge = 80; assert.equal(getMood(partner, life, 600).id, 'charge'); assert.ok(relieve(partner, life, true)); assert.equal(life.charge, 0);
  assert.equal(eat({ ...partner, hunger: 2 }, life, 'ration', 'feral'), null);
});

test('chaque technique s’apprend quelque part et s’équipe sur deux emplacements', async () => {
  const { MAPS } = await createGameHarness();
  const taught = new Set([...Object.values(MAPS).flatMap((map) => [...(map.patrols || []), map.guardian, map.boss].filter(Boolean)), ...WANDERERS].map(({ style }) => style));
  assert.deepEqual(TECHNIQUE_IDS.filter((id) => !taught.has(id)), []);
  const { techniques } = normalizeCompanion();
  assert.equal(observeTechnique(techniques, 'bat'), null); assert.equal(observeTechnique(techniques, 'bat', 2), 'bat'); assert.equal(observeTechnique(techniques, 'bat', 2), null);
  observeTechnique(techniques, 'feral', 3); observeTechnique(techniques, 'titan', 3);
  assert.deepEqual(techniques.equipped, ['bat', 'feral']); toggleTechnique(techniques, 'titan'); assert.deepEqual(techniques.equipped, ['feral', 'titan']);
});

test('l’instinct suit la consigne et ne choisit jamais une technique hors de prix', () => {
  const base = { partner: { hp: 100, maxHp: 100, mp: 60, maxMp: 60 }, inventory: { medgel: 1 }, equipped: ['bat'], signature: { cost: 16, damageMultiplier: 1.6 } };
  const battle = (extra) => ({ sync: 0, turn: 1, enemy: { hp: 80, maxHp: 80, mp: 30 }, ...extra });
  assert.equal(chooseInstinct({ ...base, stance: 'assault', battle: battle({ sync: 100 }) }), 'sync');
  assert.equal(chooseInstinct({ ...base, stance: 'assault', battle: battle() }), 'skill');
  assert.equal(chooseInstinct({ ...base, stance: 'caution', battle: battle({ turn: 3 }) }), 'guard');
  assert.equal(chooseInstinct({ ...base, stance: 'balance', battle: battle(), partner: { hp: 30, maxHp: 100, mp: 0, maxMp: 60 } }), 'item');
  assert.equal(chooseInstinct({ ...base, stance: 'balance', battle: battle(), partner: { hp: 90, maxHp: 100, mp: 5, maxMp: 60 } }), 'encourage');
});

test('pousses, berges et Errants sont atteignables et dégagés', async () => {
  const { game, MAPS, BUILDINGS } = await createGameHarness();
  for (const [mapId, shore] of Object.entries(FISHING_SPOTS)) {
    const map = MAPS[mapId]; const obstacles = [...(map.obstacles || []), ...(mapId === 'city' ? Object.values(BUILDINGS) : [])];
    assert.ok(getOpenGround(map, obstacles).some((point) => Math.hypot(point.x - shore.x, point.y - shore.y) < 18), `${mapId} : berge atteignable`);
    assert.ok(sampleWater(buildTerrainField(map, []), shore.x + shore.dx, shore.y + shore.dy) > .5, `${mapId} : eau devant la berge`);
    assert.ok(FISH.some(({ region }) => region === (map.region || 'city')));
  }
  for (const entry of WANDERERS) {
    const map = MAPS[entry.sectorId];
    assert.ok(getOpenGround(map, map.obstacles).some((point) => Math.hypot(point.x - entry.x, point.y - entry.y) < 18), `${entry.id} atteignable`);
    assert.ok(isAbout(entry, entry.from * 60 + 30)); assert.ok(!isAbout(entry, ((entry.to % 24) * 60) + 30));
  }
  for (const map of Object.values(MAPS)) {
    if (map.id === 'void') continue;
    game.state.map = map.id;
    const others = [...(map.patrols || []).flatMap((patrol) => patrol.path || [patrol]), ...WANDERERS.filter(({ sectorId }) => sectorId === map.id)];
    for (let day = 0; day < 12; day += 1) {
      game.state.timeMinutes = 480 + 1440 * day;
      const spots = game.getForage(); assert.ok(spots.length >= 2, `${map.id} : deux pousses`);
      for (const spot of spots) {
        assert.ok(!(map.obstacles || []).some((rect) => touches(spot, rect, 14)), `${spot.id} hors obstacle`);
        assert.ok(others.every((other) => Math.hypot(other.x - spot.x, other.y - spot.y) > 60), `${spot.id} à l’écart des rondes et des Errants`);
      }
    }
  }
  assert.deepEqual(getForageSpots('city', 'city', 4, [{ x: 200, y: 200 }]), getForageSpots('city', 'city', 4, [{ x: 200, y: 200 }]));
});

test('une cueillette ne se répète pas le même jour, même après rechargement', async () => {
  const h = await createGameHarness(); const { game } = h;
  const [spot] = game.getForage(); const count = game.getForage().length;
  game.collectForage(spot); game.collectForage(spot);
  assert.equal(game.state.inventory[spot.item], 1); assert.equal(game.getForage().length, count - 1);
  game.state = game.migrateState(JSON.parse(JSON.stringify(game.state))); game.forageKey = null;
  assert.equal(game.getForage().length, count - 1);
  game.advanceTime(1440); assert.ok(game.getForage().length >= 2);
});

test('la pêche récompense le rythme et réserve certaines espèces à la nuit', () => {
  assert.equal(catchFish('fog', 0, 0, true), null);
  assert.equal(catchFish('hive', 1, 5, true).id, 'hive_sapdart');
  assert.ok(![0, 1, 2, 3].some((casts) => catchFish('hive', 3, casts, false).night));
  for (const entry of FISH) assert.ok([0, 1, 2].some((casts) => catchFish(entry.region, 3, casts, true).id === entry.id), entry.id);
  const trial = createTrial(); assert.equal(pressTrial(trial), null, 'l’intervalle ignore les appuis');
  while (!trial.done) { updateTrial(trial, .016); if (trial.pause <= 0 && Math.abs(trial.cursor - trial.zone) < .02) pressTrial(trial); }
  assert.equal(trial.hits, 3);
});

test('technique apprise, instinct et soutien fonctionnent dans un vrai combat', async () => {
  const { game, finishDialogues } = await createGameHarness({ seed: 3 });
  game.state.flags.combatTutorialSeen = true; game.renderTactics = () => {};
  Object.assign(game.state.companion.techniques, { instinct: true });
  game.state.companion.techniques.known.push('shell'); game.state.companion.techniques.equipped.push('shell');
  game.startBattle(game.makeEnemy({ id: 'essai', name: 'Essai', style: 'bat', level: 1 }));
  game.state.partner.hp = 40;
  game.battleCommand('tech:shell', true);
  assert.ok(game.state.partner.hp > 40, 'Ronce Vivante soigne'); assert.equal(game.battle.cheered, false);
  const sync = game.battle.sync; game.cheer(); assert.ok(game.battle.sync > sync); const once = game.battle.sync; game.cheer(); assert.equal(game.battle.sync, once, 'un seul soutien par coup');
  for (let step = 0; step < 4000 && game.battle; step += 1) game.updateBattle(.05, {});
  finishDialogues();
  assert.equal(game.mode, 'world', 'le partenaire a terminé le combat sans ordre');
  assert.equal(TECHNIQUES.bat.scaling, 'hybrid');
});

test('la Faille met la mise en jeu sans toucher aux crédits du joueur', async () => {
  const { game, finishDialogues, service } = await createGameHarness();
  game.state.flags.combatTutorialSeen = true; game.state.credits = 500;
  game.openService = () => {}; service('rift:start');
  assert.equal(game.battle.enemy.rift, 1); game.battle.enemy.hp = 0; game.finishBattle('victory'); game.resolveVictory();
  assert.equal(game.state.companion.rift.best, 1); assert.equal(game.state.companion.rift.active.bank, getRiftBank(1)); assert.equal(game.state.credits - 500 - 25 * game.state.achievements.length, 0);
  assert.ok(game.validateMigratedSave(game.migrateState(game.state)));
  game.enterRift(); assert.equal(game.battle.enemy.rift, 2); const { credits } = game.state; game.finishBattle('defeat'); game.resolveDefeat(); finishDialogues();
  assert.equal(game.state.companion.rift.active, null); assert.equal(game.state.credits, credits);
  assert.ok(describeRift(5, 8).boss && describeRift(12, 8).level > describeRift(2, 8).level);
});

test('interrompre un recrutement ou un combat rend exactement l’état d’entrée', async () => {
  const { game, RESIDENTS } = await createGameHarness();
  game.state.flags.combatTutorialSeen = true; game.state.map = 'wastes_caravan_scars';
  game.startBattle(game.makeResidentEnemy(RESIDENTS.brakk));
  const before = game.saveStore.load().state ?? game.saveStore.load();
  game.state.partner.hp = 1; game.state.inventory.medgel = 0;
  const after = game.saveStore.load().state ?? game.saveStore.load();
  assert.deepEqual(after.partner, before.partner); assert.deepEqual(after.inventory, before.inventory); assert.equal(after.recruited.length, 0);
});

test('chaque onglet et chaque service se dessinent, et la complétion part de zéro à cent', async () => {
  const { game, RESIDENTS, DOM } = await createGameHarness();
  game.state.recruited = Object.keys(RESIDENTS); game.audio.presentation = readPresentation({ getItem: () => null });
  for (const tab of ['partner', 'inventory', 'city', 'journal', 'codex', 'system']) { game.menuTab = tab; game.renderMenu(); assert.ok(DOM.menuContent.innerHTML.length > 100, tab); }
  for (const { service } of Object.values(RESIDENTS)) { game.serviceType = service; game.renderService(); assert.ok(DOM.serviceContent.innerHTML.length > 60, service); }
  const { rows, percent } = game.getCompletion();
  assert.ok(percent >= 0 && percent < 100); for (const [label, have, total] of rows) assert.ok(have >= 0 && have <= total && total > 0, label);
});
