import assert from 'node:assert/strict';
import test from 'node:test';

import { planCry, VOICES } from '../src/creature-voice.js';
import { FIRST_STEPS, getCurrentStep, normalizeGuide, recordStep } from '../src/first-steps.js';
import { getBuild, getCoat, getIdealWeight, getInheritance, getLifeAge } from '../src/partner-body.js';
import { evaluateEvolution } from '../src/progression-rules.js';
import { QUEST_IDS, RESIDENT_QUESTS, normalizeQuests } from '../src/resident-quests.js';
import { TECHNIQUE_IDS } from '../src/techniques.js';
import { createGameHarness } from './helpers/game-harness.mjs';

test('le poids suit les repas et l’effort, et pèse sur l’évolution sans la bloquer', async () => {
  const { game } = await createGameHarness(); const p = game.state.partner;
  assert.equal(p.weight, getIdealWeight(1)); p.hunger = 60; game.useItem('ration'); assert.equal(p.weight, 18);
  assert.equal(getBuild(10, 1).id, 'light'); assert.equal(getBuild(16, 1).id, 'balanced'); assert.equal(getBuild(24, 1).id, 'heavy'); assert.equal(getBuild(24, 2).id, 'balanced');
  const base = { ...p, level: 5 }; const at = (weight) => evaluateEvolution({ ...base, weight });
  assert.deepEqual(at(16).scores, evaluateEvolution({ ...base, weight: undefined }).scores, 'aucun effet au repère');
  assert.ok(at(30).scores.aegis > at(16).scores.aegis); assert.ok(at(9).scores.feral > at(16).scores.feral); assert.ok(at(90).eligible && at(6).eligible);
  p.weight = 20; game.applyEvolution('riftclaw'); assert.equal(p.weight, 30, 'le gabarit relatif est conservé');
  const old = JSON.parse(JSON.stringify(game.state)); delete old.partner.weight;
  assert.equal(game.migrateState(old).partner.weight, getIdealWeight(2));
  assert.equal(game.migrateState({ ...old, partner: { ...old.partner, weight: 1e9 } }).partner.weight, 90);
});

test('les âges de la vie augmentent la part transmise, jamais une fin imposée', async () => {
  assert.deepEqual([1, 4, 10, 20, 500].map((days) => getLifeAge(days).id), ['youth', 'vigour', 'maturity', 'dusk', 'dusk']);
  assert.equal(getCoat('#ff7fa8', 5), '#ff7fa8'); assert.match(getCoat('#0000a8', 25), /^#[0-9a-f]{6}$/);
  assert.equal(getInheritance(10), .28); assert.equal(getInheritance(400), .4);
  const { game } = await createGameHarness(); const p = game.state.partner; const start = p.power;
  Object.assign(p, { ageDays: 30, power: start + 100, weight: 60 }); game.partnerCry = () => {}; game.confirmRebirth();
  assert.equal(game.state.partner.power, start + 40); assert.equal(game.state.partner.weight, getIdealWeight(1)); assert.equal(game.state.partner.ageDays, 1);
});

test('chaque famille a une voix, chaque nom un timbre stable et borné', () => {
  assert.deepEqual(Object.keys(VOICES).sort(), [...TECHNIQUE_IDS].sort());
  for (const style of TECHNIQUE_IDS) for (const mood of ['call', 'joy', 'hurt', 'sad', 'fall']) for (const stage of [1, 2, 3]) {
    const plan = planCry(style, 'Témoin', { mood, stage }); const last = plan.at(-1);
    assert.ok(plan.length && last.at + last.duration < 3.2, `${style} ${mood}`);
    for (const note of plan) assert.ok([note.at, note.duration, note.from, note.to, note.depth, note.volume].every((value) => Number.isFinite(value) && value >= 0) && note.to >= 28 && note.from < 9000 && note.volume < .2);
  }
  assert.deepEqual(planCry('bat', 'A'), planCry('bat', 'A')); assert.notDeepEqual(planCry('bat', 'Nocturne'), planCry('bat', 'Vigile'));
});

test('les douze demandes s’écoutent, se tiennent une seule fois et survivent à la sauvegarde', async () => {
  const h = await createGameHarness(); const { game, RESIDENTS, ITEMS } = h; const { state } = game;
  assert.deepEqual([...QUEST_IDS].sort(), Object.keys(RESIDENTS).sort());
  game.serviceType = 'forge'; game.handleQuest('accept', 'brakk'); assert.equal(state.companion.quests.accepted.length, 0, 'habitant absent');
  state.recruited = h.realmClone(Object.keys(RESIDENTS));
  for (const id of QUEST_IDS) {
    const { service } = RESIDENTS[id]; const { goal, reward } = RESIDENT_QUESTS[id];
    for (const item of [...Object.keys(goal.items || {}), ...Object.keys(reward.items)]) assert.ok(ITEMS[item], item);
    game.serviceType = service; game.handleQuest('complete', id); assert.ok(!state.companion.quests.done.includes(id));
    game.handleQuest('accept', id); h.finishDialogues(); assert.ok(state.companion.quests.accepted.includes(id));
    if (goal.items) { game.handleQuest('complete', id); assert.ok(!state.companion.quests.done.includes(id), 'rien sans les objets'); for (const [item, count] of Object.entries(goal.items)) state.inventory[item] = count; }
    else {
      const targets = { mnemo: () => { state.patrolVictories = h.realmClone([1, 2, 3, 4, 5, 6, 7, 8]); }, pylon: () => { state.discoveredSectors = h.realmClone(Object.keys(h.MAPS).slice(0, 9)); }, skarn: () => state.companion.techniques.known.push('feral', 'bat', 'shell'), bellgrave: () => { state.trainingLevel = 4; }, masks: () => { state.wins.wander_wastes_dusk = 1; state.wins.wander_hive_dawn = 1; }, coiljack: () => Object.assign(state.companion.forage.fish, { city_lampfry: 1, wastes_rustling: 1, hive_sapdart: 1, foundry_slagfin: 1 }), rook: () => { state.companion.rift.best = 3; }, khepri: () => { state.wins.wander_foundry_crown = 1; } };
      targets[id]();
    }
    const { credits } = state; const achieved = state.achievements.length;
    game.handleQuest('complete', id); h.finishDialogues(); assert.ok(state.companion.quests.done.includes(id), id);
    assert.equal(state.credits - credits - 25 * (state.achievements.length - achieved), reward.credits); const after = state.credits; game.handleQuest('complete', id); assert.equal(state.credits, after);
    for (const item of Object.keys(goal.items || {})) assert.equal(state.inventory[item], reward.items[item] || 0);
  }
  assert.ok(state.achievements.includes('promises'));
  state.patrolVictories = h.realmClone([]); assert.ok(game.validateMigratedSave(game.migrateState(state)));
  assert.deepEqual(normalizeQuests({ accepted: ['brakk', 'x', 'nacre'], done: ['brakk', '__proto__'] }), { accepted: ['nacre'], done: ['brakk'] });
});

test('le guide n’affiche qu’un conseil, saute les gestes déjà faits et se tait pour les anciens', async () => {
  const guide = normalizeGuide(); assert.equal(getCurrentStep(guide).id, 'forage');
  recordStep(guide, 'feed'); recordStep(guide, 'forage'); assert.equal(getCurrentStep(guide).id, 'victory'); assert.equal(recordStep(guide, 'feed'), null);
  for (const { id } of FIRST_STEPS.slice(0, -1)) recordStep(guide, id);
  assert.equal(recordStep(guide, 'codex'), 'finished'); assert.equal(getCurrentStep(guide), null);

  const { game } = await createGameHarness(); const fresh = JSON.parse(JSON.stringify(game.state)); delete fresh.companion.guide;
  assert.equal(game.migrateState(fresh).companion.guide.off, false); fresh.recruited = ['brakk']; assert.equal(game.migrateState(fresh).companion.guide.off, true);
  game.state.inventory.bivouac = 0; const saves = []; game.saveGame = () => saves.push(1);
  for (const { id } of FIRST_STEPS) { game.noteStep(id); game.noteStep(id); }
  assert.equal(game.state.inventory.bivouac, 1); assert.equal(saves.length, 0, 'une étape ne sauvegarde jamais au milieu d’une action');
});

test('les gestes réels valident les premiers pas sans enregistrer pendant un combat', async () => {
  const h = await createGameHarness(); const { game } = h; const { guide } = game.state.companion;
  game.collectForage(game.getForage()[0]); game.state.partner.hunger = 50; game.useItem('ration'); game.speakToPartner('praise');
  game.state.flags.combatTutorialSeen = true; game.startBattle(game.makeEnemy({ id: 'essai', name: 'Essai', style: 'bat', level: 1 }));
  assert.ok(h.DOM.battleTactics.classList.contains('hidden'));
  const stored = h.storage.getItem('echobound_save_v2') ?? null; game.setTactic('instinct'); assert.equal(h.storage.getItem('echobound_save_v2') ?? null, stored);
  game.finishBattle('victory'); game.resolveVictory(); h.finishDialogues();
  assert.deepEqual([...guide.done].sort(), ['feed', 'forage', 'instinct', 'praise', 'victory']);
  assert.equal(getCurrentStep(guide).id, 'recruit');
});
