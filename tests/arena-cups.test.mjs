import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ARENA_CUPS,
  ARENA_CUP_IDS,
  MAX_CUP_CLEARS,
  MAX_ROUND_TURNS,
  abandonArenaCup,
  applyArenaCupOpponent,
  getArenaCupOpponent,
  getCupAvailability,
  isArenaCupState,
  normalizeArenaCupState,
  recordArenaCupWin,
  startArenaCup,
} from '../src/arena-cups.js';

const partner = Object.freeze({ level: 20 });

function finishCup(cupId, progress = {}, turns = [8, 7, 11]) {
  let plan = startArenaCup(cupId, partner, progress);
  assert.equal(plan.ok, true);
  for (let round = 0; round < 3; round += 1) {
    const enemy = getArenaCupOpponent(plan.state);
    plan = recordArenaCupWin(plan.state, { cupId, round, enemyId: enemy.id, turns: turns[round] });
    assert.equal(plan.ok, true);
    if (round < 2) assert.equal(plan.reward, null, 'la dotation exige les trois victoires');
  }
  return plan;
}

test('trois coupes originales proposent neuf adversaires et une finale chacune', () => {
  assert.equal(ARENA_CUP_IDS.length, 3);
  const ids = new Set();
  let previousLevel = 0;
  for (const cup of Object.values(ARENA_CUPS)) {
    assert.ok(Object.isFrozen(cup.rounds));
    assert.equal(cup.rounds.length, 3);
    assert.deepEqual(cup.rounds.map(({ boss }) => boss), [false, false, true]);
    assert.ok(cup.minLevel > previousLevel);
    previousLevel = cup.minLevel;
    for (const enemy of cup.rounds) {
      ids.add(enemy.id);
      assert.ok(enemy.hint && enemy.role);
      assert.ok(Object.isFrozen(enemy.modifiers));
      assert.ok(enemy.level >= cup.minLevel);
      assert.ok(enemy.xpMultiplier > 0 && enemy.xpMultiplier < 1);
      assert.ok(enemy.creditMultiplier > 0 && enemy.creditMultiplier < 1);
    }
  }
  assert.equal(ids.size, 9);
});

test('le niveau et la coupe précédente sont vérifiés avant tout lancement', () => {
  assert.equal(getCupAvailability('echoes', { level: 3 }).reason, 'level-required');
  assert.equal(getCupAvailability('echoes', { level: 4 }).available, true);
  assert.equal(getCupAvailability('carapaces', partner).reason, 'previous-cup-required');
  assert.equal(getCupAvailability('unison', partner).reason, 'previous-cup-required');
  assert.equal(startArenaCup('unison', partner).ok, false);
  const first = finishCup('echoes');
  assert.equal(getCupAvailability('carapaces', { level: 6 }, first.state).reason, 'level-required');
  assert.equal(getCupAvailability('carapaces', { level: 7 }, first.state).available, true);
  assert.equal(getCupAvailability('echoes', { level: NaN }).available, false);
});

test('une coupe engagée se reprend au même adversaire après transfert', () => {
  const started = startArenaCup('echoes', partner);
  assert.deepEqual(started.state.active, { cupId: 'echoes', round: 0, totalTurns: 0 });
  const imported = normalizeArenaCupState(JSON.parse(JSON.stringify(started.state)));
  assert.deepEqual(getArenaCupOpponent(imported), started.enemy);
  assert.equal(getCupAvailability('echoes', partner, imported).reason, 'already-active');
  assert.equal(startArenaCup('carapaces', partner, imported).reason, 'another-cup-active');
  assert.deepEqual(startArenaCup('echoes', partner, imported).state, imported);
});

test('les victoires doivent correspondre à la manche et à son adversaire, une fois seulement', () => {
  const started = startArenaCup('echoes', partner);
  const receipt = { cupId: 'echoes', round: 0, enemyId: started.enemy.id, turns: 4 };
  for (const wrong of [
    { ...receipt, cupId: 'carapaces' },
    { ...receipt, round: 1 },
    { ...receipt, round: '0' },
    { ...receipt, enemyId: 'cup_echoes_3' },
    null,
  ]) assert.equal(recordArenaCupWin(started.state, wrong).ok, false);
  const win = recordArenaCupWin(started.state, receipt);
  assert.equal(win.ok, true);
  assert.equal(win.completed, false);
  assert.equal(win.reward, null);
  assert.deepEqual(win.state.active, { cupId: 'echoes', round: 1, totalTurns: 4 });
  assert.equal(recordArenaCupWin(win.state, receipt).ok, false);
});

test('la dotation unique ne revient pas en revanche, et les records gardent le meilleur total', () => {
  const first = finishCup('echoes');
  assert.equal(first.completed, true);
  assert.equal(first.firstClear, true);
  assert.deepEqual(first.reward, ARENA_CUPS.echoes.firstReward);
  assert.deepEqual(first.state.completed.echoes, { clears: 1, bestTurns: 26 });
  assert.equal(first.state.active, null);
  assert.equal(recordArenaCupWin(first.state, { cupId: 'echoes', round: 2, enemyId: 'cup_echoes_3', turns: 1 }).ok, false);

  const slower = finishCup('echoes', first.state, [10, 10, 10]);
  assert.equal(slower.firstClear, false);
  assert.deepEqual(slower.reward, { credits: 65, inventory: {} });
  assert.equal(slower.newRecord, false);
  assert.deepEqual(slower.state.completed.echoes, { clears: 2, bestTurns: 26 });
  const faster = finishCup('echoes', slower.state, [5, 6, 8]);
  assert.equal(faster.newRecord, true);
  assert.deepEqual(faster.state.completed.echoes, { clears: 3, bestTurns: 19 });
});

test('les trois coupes se débloquent dans l’ordre et la graine finale reste unique', () => {
  let plan;
  for (const id of ARENA_CUP_IDS) plan = finishCup(id, plan?.state);
  assert.equal(Object.keys(plan.state.completed).length, 3);
  assert.deepEqual(plan.reward.inventory, { coreSeed: 1 });
  const replay = finishCup('unison', plan.state);
  assert.equal(replay.firstClear, false);
  assert.deepEqual(replay.reward.inventory, {});
  assert.equal(replay.state.completed.unison.clears, 2);
});

test('défaite, abandon et changement de cycle annulent seulement la série active', () => {
  const cleared = finishCup('echoes');
  const started = startArenaCup('carapaces', partner, cleared.state);
  const wonRound = recordArenaCupWin(started.state, {
    cupId: 'carapaces', round: 0, enemyId: started.enemy.id, turns: 12,
  });
  const cancelled = abandonArenaCup(wonRound.state);
  assert.equal(cancelled.active, null);
  assert.deepEqual(cancelled.completed, cleared.state.completed);
  assert.equal(recordArenaCupWin(cancelled, { cupId: 'carapaces', round: 1, enemyId: 'cup_carapaces_2', turns: 2 }).ok, false);
  assert.equal(startArenaCup('carapaces', partner, cancelled).state.active.round, 0);
});

test('le schéma ferme les clés importées, les prototypes et les récompenses falsifiées', () => {
  const raw = JSON.parse('{"active":{"cupId":"echoes","round":1,"totalTurns":12,"reward":{"credits":999999},"enemy":{"hp":1}},"completed":{"echoes":{"clears":1,"bestTurns":21,"reward":999},"__proto__":{"polluted":true},"unknown":{"clears":900,"bestTurns":1}},"credits":999999}');
  const normalized = normalizeArenaCupState(raw);
  assert.deepEqual(normalized, {
    active: { cupId: 'echoes', round: 1, totalTurns: 12 },
    completed: { echoes: { clears: 1, bestTurns: 21 } },
  });
  assert.equal({}.polluted, undefined);
  const inherited = Object.create({ echoes: { clears: 5, bestTurns: 3 } });
  assert.deepEqual(normalizeArenaCupState({ completed: inherited }).completed, {});
  assert.equal(getArenaCupOpponent(normalized).id, 'cup_echoes_2');
  assert.equal(getArenaCupOpponent(normalized).hp, undefined);
  for (const rawValue of [null, [], 5, 'save', undefined]) {
    assert.deepEqual(normalizeArenaCupState(rawValue), { active: null, completed: {} });
  }
});

test('les séries et records incohérents sont rejetés, les compteurs restent bornés', () => {
  const completed = { echoes: { clears: Number.MAX_SAFE_INTEGER, bestTurns: 2 }, carapaces: { clears: 4, bestTurns: Infinity } };
  const normalized = normalizeArenaCupState({ completed });
  assert.deepEqual(normalized.completed, {
    echoes: { clears: MAX_CUP_CLEARS, bestTurns: null },
    carapaces: { clears: 4, bestTurns: null },
  });
  assert.deepEqual(normalizeArenaCupState({ completed: { unison: { clears: 1, bestTurns: 9 } } }).completed, {});
  for (const active of [
    { cupId: 'echoes', round: 3, totalTurns: 10 },
    { cupId: 'echoes', round: -1, totalTurns: 0 },
    { cupId: 'echoes', round: 1.5, totalTurns: 10 },
    { cupId: 'echoes', round: 0, totalTurns: 1 },
    { cupId: 'echoes', round: 2, totalTurns: 1 },
    { cupId: 'echoes', round: 1, totalTurns: MAX_ROUND_TURNS + 1 },
    { cupId: 'echoes', round: 1, totalTurns: NaN },
    { cupId: 'unison', round: 0, totalTurns: 0 },
    { cupId: '__proto__', round: 0, totalTurns: 0 },
  ]) assert.equal(normalizeArenaCupState({ active }).active, null);
  const capped = finishCup('echoes', normalized);
  assert.equal(capped.state.completed.echoes.clears, MAX_CUP_CLEARS);
  assert.equal(capped.state.completed.echoes.bestTurns, 26);
  assert.equal(capped.firstClear, false);
});

test('un score ne peut pas employer des tours nuls, négatifs, fractionnaires ou illimités', () => {
  const started = startArenaCup('echoes', partner);
  for (const turns of [0, -1, 0.5, Infinity, NaN, '3', MAX_ROUND_TURNS + 1]) {
    const result = recordArenaCupWin(started.state, { cupId: 'echoes', round: 0, enemyId: started.enemy.id, turns });
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'invalid-turns');
    assert.deepEqual(result.state, started.state);
  }
  const best = finishCup('echoes', {}, [1, 1, 1]);
  assert.equal(best.bestTurns, 3);
});

test('les identifiants inconnus ne lancent ni coupe ni adversaire', () => {
  for (const id of ['absent', '__proto__', 'constructor', '<img>', null, {}]) {
    assert.equal(getCupAvailability(id, partner).reason, 'unknown-cup');
    assert.equal(startArenaCup(id, partner).ok, false);
    assert.equal(getArenaCupOpponent({ active: { cupId: id, round: 0, totalTurns: 0 } }), null);
  }
});

test('les fonctions ne mutent ni les sauvegardes ni les données de coupe', () => {
  const first = finishCup('echoes');
  const snapshot = JSON.stringify(first.state);
  Object.freeze(first.state.completed.echoes);
  Object.freeze(first.state.completed);
  Object.freeze(first.state);
  const started = startArenaCup('carapaces', partner, first.state);
  const opponentCopy = getArenaCupOpponent(started.state);
  opponentCopy.modifiers.guard = 999;
  assert.notEqual(ARENA_CUPS.carapaces.rounds[0].modifiers.guard, 999);
  abandonArenaCup(first.state);
  normalizeArenaCupState(first.state);
  getCupAvailability('unison', partner, first.state);
  assert.equal(JSON.stringify(first.state), snapshot);
  first.reward.inventory.medgel = 999;
  assert.equal(ARENA_CUPS.echoes.firstReward.inventory.medgel, 2);
});

test('l’adversaire conserve l’échelle de difficulté, acquiert son rôle et ne produit aucun butin de patrouille', () => {
  const started = startArenaCup('echoes', partner);
  const source = Object.freeze({
    id: started.enemy.id, name: started.enemy.name, style: started.enemy.style,
    maxHp: 200, hp: 140, power: 40, guard: 40, spirit: 30, speed: 20,
    xp: 100, credits: 100, maxMp: 60, mp: 60, loot: 'coreSeed', patrolId: 'forged',
    recruitId: 'skarn', final: true, boss: true,
  });
  const adjusted = applyArenaCupOpponent(source, started.state);
  assert.equal(adjusted.maxHp, 170);
  assert.equal(adjusted.hp, 170);
  assert.equal(adjusted.guard, 34);
  assert.equal(adjusted.speed, 25);
  assert.equal(adjusted.xp, 65);
  assert.equal(adjusted.credits, 35);
  assert.equal(adjusted.arenaCupId, 'echoes');
  assert.equal(adjusted.arenaCupRound, 0);
  assert.equal(adjusted.arena, true);
  assert.equal(adjusted.boss, false);
  for (const field of ['loot', 'patrolId', 'recruitId']) assert.equal(adjusted[field], null);
  assert.equal(adjusted.final, false);
  assert.equal(source.hp, 140);
  assert.equal(applyArenaCupOpponent({ ...source, id: 'other' }, started.state), null);
  assert.equal(applyArenaCupOpponent({ ...source, power: NaN }, started.state), null);
});

test('la validation stricte accepte les états normalisés et refuse les données supplémentaires', () => {
  const valid = finishCup('echoes').state;
  assert.equal(isArenaCupState(valid), true);
  assert.equal(isArenaCupState(startArenaCup('carapaces', partner, valid).state), true);
  assert.equal(isArenaCupState(normalizeArenaCupState({ completed: { echoes: { clears: 2 } } })), true);
  for (const invalid of [
    null, {}, [], { ...valid, bonus: 999 },
    { ...valid, completed: { ...valid.completed, unknown: { clears: 1, bestTurns: 10 } } },
    { ...valid, completed: { echoes: { clears: 1, bestTurns: 12, reward: {} } } },
    { ...valid, active: { cupId: 'echoes', round: 0, totalTurns: 0, reward: {} } },
    { ...valid, active: { cupId: 'echoes', round: 2, totalTurns: 0 } },
  ]) assert.equal(isArenaCupState(invalid), false);
});
