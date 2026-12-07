import assert from 'node:assert/strict';
import test from 'node:test';
import { ARENA_CUPS, ARENA_CUP_IDS } from '../src/arena-cups.js';
import { getTechniqueProfile } from '../src/combat-rules.js';
import { createGameHarness } from './helpers/game-harness.mjs';

const plain = (value) => JSON.parse(JSON.stringify(value));

async function arenaFixture(options = {}) {
  const h = await createGameHarness({ starter: 'aegis', seed: 7, ...options });
  const g = h.game;
  // Transaction fixtures explicitly supply the unlocked service and level.
  // These are not a claim that the recruitment campaign was played here.
  g.state.flags.combatTutorialSeen = true;
  g.state.recruited.push('skarn');
  g.state.partner.level = 20;
  g.openService('arena', 'SKARN');
  return h;
}

function saved(h) {
  const raw = h.storage.getItem(h.saveSystem.SAVE_KEY);
  assert.ok(raw, 'the real save store must contain a checkpoint');
  return JSON.parse(raw);
}

function winRound(h, turns = 5, { finishDialogues = true } = {}) {
  assert.equal(h.game.mode, 'battle');
  h.game.battle.turn = turns;
  h.game.resolveVictory();
  if (finishDialogues) h.finishDialogues();
}

function winCup(h, cupId, turns = [5, 6, 7], { finishFinalDialogue = true } = {}) {
  h.game.openService('arena', 'SKARN');
  h.service(`cup:start:${cupId}`);
  for (let round = 0; round < 3; round += 1) {
    assert.equal(h.game.battle.enemy.id, ARENA_CUPS[cupId].rounds[round].id);
    assert.equal(h.game.battle.enemy.arenaCupId, cupId);
    assert.equal(h.game.battle.enemy.arenaCupRound, round);
    assert.equal(h.game.battle.enemy.boss, round === 2);
    winRound(h, turns[round], { finishDialogues: round < 2 || finishFinalDialogue });
    if (round < 2) h.service('cup:resume');
  }
}

test('les coupes revalident Skarn, cité, service, mode, niveau et coupe précédente', async () => {
  const h = await arenaFixture();
  const g = h.game;
  const empty = plain(g.state.arenaCups);
  const cases = [
    () => { g.state.recruited = []; },
    () => { g.state.map = 'wastes_gatefall'; },
    () => { g.serviceType = 'core'; },
    () => { g.mode = 'battle'; },
    () => { g.state.partner.level = 3; },
  ];
  for (const change of cases) {
    g.state.recruited = ['skarn']; g.state.map = 'city'; g.serviceType = 'arena';
    g.mode = 'world'; g.state.partner.level = 20;
    change();
    assert.equal(g.enterArenaCup('echoes'), false);
    assert.deepEqual(plain(g.state.arenaCups), empty);
  }
  g.state.recruited = ['skarn']; g.state.map = 'city'; g.serviceType = 'arena';
  g.mode = 'world'; g.state.partner.level = 20;
  for (const id of ['carapaces', 'unison', 'unknown', '__proto__']) {
    assert.equal(g.enterArenaCup(id), false);
    assert.deepEqual(plain(g.state.arenaCups), empty);
  }
  assert.equal(g.enterArenaCup('echoes'), true);
  assert.equal(g.mode, 'battle');
});

test('le checkpoint de manche précède les dégâts et se reprend après import sans récompense', async () => {
  const h = await arenaFixture();
  h.service('cup:start:echoes');
  const checkpoint = saved(h);
  assert.deepEqual(checkpoint.arenaCups.active, { cupId: 'echoes', round: 0, totalTurns: 0 });
  const hp = checkpoint.partner.hp;
  const gels = checkpoint.inventory.medgel;
  h.game.state.partner.hp = 1;
  h.game.state.inventory.medgel = 0;
  assert.equal(h.game.saveGame(false), false, 'a battle must not overwrite its entry checkpoint');
  assert.equal(saved(h).partner.hp, hp);
  assert.equal(saved(h).inventory.medgel, gels);

  const restored = await arenaFixture();
  assert.equal(restored.game.importSave(JSON.stringify(checkpoint)), true);
  assert.equal(restored.game.mode, 'world');
  assert.equal(restored.game.state.partner.hp, hp);
  assert.equal(restored.game.state.inventory.medgel, gels);
  restored.game.openService('arena', 'SKARN');
  restored.service('cup:resume');
  assert.equal(restored.game.mode, 'battle');
  assert.equal(restored.game.battle.enemy.id, 'cup_echoes_1');
  assert.equal(restored.game.state.credits, checkpoint.credits);
});

test('la victoire enregistre chaque manche, puis la dotation et le record avant le dialogue', async () => {
  const h = await arenaFixture();
  h.service('cup:start:echoes');
  const gels = h.game.state.inventory.medgel;
  const creditsBeforeFirst = h.game.state.credits;
  const achievementsBeforeFirst = h.game.state.achievements.length;
  const firstCredits = h.game.battle.enemy.credits;
  winRound(h, 4, { finishDialogues: false });
  assert.deepEqual(saved(h).arenaCups.active, { cupId: 'echoes', round: 1, totalTurns: 4 });
  const firstAchievementCredits = (h.game.state.achievements.length - achievementsBeforeFirst) * 25;
  assert.equal(saved(h).credits, creditsBeforeFirst + firstCredits + firstAchievementCredits);
  assert.equal(saved(h).inventory.medgel, gels, 'no final purse after the first duel');
  assert.equal(saved(h).patrolVictories.length, 0);
  h.finishDialogues();
  h.service('cup:resume');
  assert.equal(h.game.battle.enemy.id, 'cup_echoes_2');
  winRound(h, 6);
  assert.deepEqual(saved(h).arenaCups.active, { cupId: 'echoes', round: 2, totalTurns: 10 });
  h.service('cup:resume');
  const creditsBeforeFinal = h.game.state.credits;
  const achievementsBeforeFinal = h.game.state.achievements.length;
  const finalCredits = h.game.battle.enemy.credits;
  winRound(h, 8, { finishDialogues: false });
  const finalSave = saved(h);
  assert.equal(finalSave.arenaCups.active, null);
  assert.deepEqual(finalSave.arenaCups.completed.echoes, { clears: 1, bestTurns: 18 });
  assert.equal(finalSave.inventory.medgel, gels + 2);
  const finalAchievementCredits = (h.game.state.achievements.length - achievementsBeforeFinal) * 25;
  assert.equal(finalSave.credits, creditsBeforeFinal + finalCredits + finalAchievementCredits + 140);
  assert.equal(h.DOM.dialogue.classList.contains('hidden'), false);
  assert.equal(finalSave.arenaWins, 3);

  const restored = await arenaFixture();
  assert.equal(restored.game.importSave(JSON.stringify(finalSave)), true);
  restored.game.openService('arena', 'SKARN');
  assert.equal(restored.game.enterArenaCup(), false);
  assert.deepEqual(plain(restored.game.state.inventory), finalSave.inventory);
  assert.deepEqual(plain(restored.game.state.arenaCups.completed), finalSave.arenaCups.completed);
});

test('une réception de victoire périmée ne verse ni XP, ni crédits, ni dotation', async () => {
  const h = await arenaFixture();
  h.service('cup:start:echoes');
  const staleEnemy = plain(h.game.battle.enemy);
  winRound(h, 4);
  const before = plain(h.game.state);
  // Simulate delivery of the previous fight's result after its round is saved.
  h.game.startBattle(staleEnemy);
  h.game.battle.turn = 4;
  h.game.resolveVictory();
  assert.equal(h.game.mode, 'world');
  assert.equal(h.game.battle, null);
  assert.deepEqual(plain(h.game.state.arenaCups), before.arenaCups);
  assert.equal(h.game.state.credits, before.credits);
  assert.equal(h.game.state.partner.xp, before.partner.xp);
  assert.deepEqual(plain(h.game.state.inventory), before.inventory);
});

test('la graine finale ne se duplique pas en revanche et le meilleur record persiste', async () => {
  const h = await arenaFixture();
  const initialSeeds = h.game.state.inventory.coreSeed;
  for (const id of ARENA_CUP_IDS) winCup(h, id);
  assert.equal(h.game.state.inventory.coreSeed, initialSeeds + 1);
  assert.deepEqual(plain(h.game.state.arenaCups.completed.unison), { clears: 1, bestTurns: 18 });
  winCup(h, 'unison', [8, 8, 8]);
  assert.equal(h.game.state.inventory.coreSeed, initialSeeds + 1);
  assert.deepEqual(saved(h).arenaCups.completed.unison, { clears: 2, bestTurns: 18 });
  winCup(h, 'unison', [3, 4, 5]);
  assert.equal(h.game.state.inventory.coreSeed, initialSeeds + 1);
  assert.deepEqual(saved(h).arenaCups.completed.unison, { clears: 3, bestTurns: 12 });
});

test('les soins et les voyages sont possibles entre manches, les défis isolés attendent', async () => {
  const h = await arenaFixture();
  h.service('cup:start:echoes');
  winRound(h, 4);
  h.game.state.partner.hunger = 85;
  h.game.openService('core', 'LE CŒUR');
  h.service('feed');
  assert.equal(h.game.state.partner.hunger, 50);
  assert.deepEqual(saved(h).arenaCups.active, { cupId: 'echoes', round: 1, totalTurns: 4 });
  h.game.changeMap('wastes');
  h.finishDialogues();
  assert.equal(h.game.state.arenaCups.active.round, 1);
  h.game.changeMap('city');
  h.game.openService('arena', 'SKARN');
  for (const action of ['arena-challenge', 'arena-elite']) {
    h.service(action);
    assert.equal(h.game.mode, 'world');
    assert.equal(h.game.state.arenaCups.active.round, 1);
  }
  h.service('cup:resume');
  assert.equal(h.game.battle.enemy.id, 'cup_echoes_2');
});

test('défaite et abandon enregistrent l’annulation sans effacer les coupes précédentes', async () => {
  const h = await arenaFixture();
  winCup(h, 'echoes');
  const records = plain(h.game.state.arenaCups.completed);
  h.service('cup:start:carapaces');
  winRound(h, 4);
  h.service('cup:resume');
  const credits = h.game.state.credits;
  h.game.resolveDefeat();
  assert.equal(h.game.state.credits, credits, 'arena defeat must not lose credits');
  assert.equal(saved(h).arenaCups.active, null);
  assert.deepEqual(saved(h).arenaCups.completed, records);
  h.finishDialogues();
  h.game.openService('arena', 'SKARN');
  h.service('cup:start:carapaces');
  winRound(h, 5);
  assert.equal(h.game.withdrawArenaCup(), true);
  assert.equal(saved(h).arenaCups.active, null);
  assert.deepEqual(saved(h).arenaCups.completed, records);
  assert.equal(h.game.withdrawArenaCup(), false);
});

test('Nouveau Cycle+ et renaissance annulent la série, jamais les trophées de première victoire', async () => {
  const h = await arenaFixture();
  for (const id of ARENA_CUP_IDS) winCup(h, id);
  const records = plain(h.game.state.arenaCups.completed);
  h.service('cup:start:unison');
  winRound(h, 5);
  h.game.state.finalBossDefeated = true;
  h.game.beginNewCycle('echo_storm');
  h.finishDialogues();
  assert.equal(saved(h).arenaCups.active, null);
  assert.deepEqual(saved(h).arenaCups.completed, records);
  const seedsAfterCycleGift = h.game.state.inventory.coreSeed;
  winCup(h, 'unison');
  assert.equal(h.game.state.inventory.coreSeed, seedsAfterCycleGift);
  const afterReplay = plain(h.game.state.arenaCups.completed);
  h.service('cup:start:echoes');
  winRound(h, 6);
  h.game.state.partner.ageDays = 10;
  h.game.openService('core', 'LE CŒUR');
  h.service('rebirth');
  assert.equal(h.game.state.partner.level, 1);
  assert.equal(saved(h).arenaCups.active, null);
  assert.deepEqual(saved(h).arenaCups.completed, afterReplay);
});

test('les sauvegardes historiques migrent sans coupe et les imports actifs exigent Skarn', async () => {
  const h = await arenaFixture();
  const legacy = plain(h.game.state);
  delete legacy.arenaCups;
  delete legacy.partnerCare;
  assert.equal(h.game.importSave(JSON.stringify(legacy)), true);
  assert.deepEqual(plain(h.game.state.arenaCups), { active: null, completed: {} });
  const forged = plain(h.game.state);
  forged.recruited = [];
  forged.arenaCups = {
    active: { cupId: 'echoes', round: 1, totalTurns: 7, reward: { coreSeed: 99 } },
    completed: {}, enemy: { hp: 1 },
  };
  const seeds = forged.inventory.coreSeed;
  assert.equal(h.game.importSave(JSON.stringify(forged)), true);
  assert.equal(h.game.state.arenaCups.active, null);
  assert.equal(h.game.state.inventory.coreSeed, seeds);
});

test('la coupe des Échos se joue par les commandes réelles avec une fixture de niveau six et provisions explicites', async () => {
  const h = await createGameHarness({ starter: 'aegis', seed: 7 });
  const g = h.game;
  // Scenario fixture: Skarn recruited, ordinary level-up rules to level six,
  // 12 repair gels and 6 ether. No enemy HP or damage result is forced.
  g.state.recruited.push('skarn');
  g.state.flags.combatTutorialSeen = true;
  while (g.state.partner.level < 6) g.gainXp(g.xpToNext(g.state.partner.level) - g.state.partner.xp);
  g.state.inventory.medgel = 12;
  g.state.inventory.ether = 6;
  g.openService('arena', 'SKARN');
  h.service('cup:start:echoes');
  let totalTurns = 0;
  for (let round = 0; round < 3; round += 1) {
    let ticks = 0;
    let result = null;
    let lastTurn = 0;
    while (g.battle && ticks++ < 500) {
      lastTurn = g.battle.turn;
      if (g.battle.phase === 'player') {
        const p = g.state.partner;
        const command = g.battle.sync >= 100 ? 'sync'
          : p.hp < p.maxHp * 0.6 && g.state.inventory.medgel > 0 ? 'item'
            : p.mp >= getTechniqueProfile(p.formId).cost ? 'skill' : 'encourage';
        g.battleCommand(command);
      }
      if (g.battle?.ended) result = g.battle.result;
      g.updateBattle(2, {});
      h.finishDialogues();
    }
    assert.ok(ticks < 500, 'the fight must finish through actual battle commands');
    assert.equal(result, 'victory', `round ${round + 1}`);
    totalTurns += lastTurn;
    if (round < 2) h.service('cup:resume');
  }
  assert.equal(g.state.arenaCups.active, null);
  assert.deepEqual(plain(g.state.arenaCups.completed.echoes), { clears: 1, bestTurns: totalTurns });
  assert.ok(g.state.partner.hp > 0);
  assert.ok(g.state.inventory.medgel >= 0 && g.state.inventory.ether >= 0);
  assert.equal(saved(h).arenaCups.completed.echoes.bestTurns, totalTurns);
});
