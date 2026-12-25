import assert from 'node:assert/strict';
import test from 'node:test';

import { FORM_TECHNIQUE_PROFILES, getTechniqueProfile, resolveTechnique, resolveUnison, UNISON_VARIANTS } from '../src/combat-rules.js';
import { DISTRICT_PROPS } from '../src/district-art.js';
import { DISTRICT_WISHES, getDistrictBalance } from '../src/district-wishes.js';
import { ACT_SECONDS, chooseIdleAct, getActPose } from '../src/partner-acts.js';
import { FORM_STAGES, evaluateEvolution } from '../src/progression-rules.js';
import { QUEST_IDS } from '../src/resident-quests.js';
import { MARCH_IDS, ScorePlayer, THEMES, makeScene, planBar } from '../src/score.js';
import { SECRET_FORMS, SECRET_FORM_IDS, findSecretForm } from '../src/secret-forms.js';
import { TECHNIQUE_IDS } from '../src/techniques.js';
import { createGameHarness } from './helpers/game-harness.mjs';

test('les douze quartiers se choisissent une seule fois, après la première promesse', async () => {
  const h = await createGameHarness(); const { game, RESIDENTS, ITEMS, MAPS } = h; const { state } = game; const { district, quests } = state.companion;
  assert.deepEqual(Object.keys(DISTRICT_WISHES), [...QUEST_IDS]);
  assert.deepEqual(new Set(Object.values(DISTRICT_WISHES).flatMap(({ refuge, essor }) => [refuge.prop, essor.prop])), new Set(DISTRICT_PROPS));
  state.recruited = h.realmClone(Object.keys(RESIDENTS)); game.serviceType = 'forge'; game.handleQuest('wish', 'brakk'); assert.equal(district.accepted.length, 0, 'première promesse requise');
  quests.done.push(...QUEST_IDS);
  for (const [index, id] of QUEST_IDS.entries()) {
    const { goal } = DISTRICT_WISHES[id]; game.serviceType = RESIDENTS[id].service; game.handleQuest('refuge', id); assert.ok(!district.choices[id]);
    game.handleQuest('wish', id); h.finishDialogues(); assert.ok(district.accepted.includes(id)); game.handleQuest('essor', id); assert.ok(!district.choices[id], `${id} exige son objectif`);
    for (const [item, count] of Object.entries(goal.items || {})) { assert.ok(ITEMS[item]); state.inventory[item] = count; }
    ({ mnemo: () => { state.patrolVictories = h.realmClone(Array.from({ length: 16 }, (_, n) => n)); }, pylon: () => { state.discoveredSectors = h.realmClone(Object.keys(MAPS).slice(0, 15)); }, skarn: () => state.companion.techniques.known.push(...TECHNIQUE_IDS.slice(0, 6)), bellgrave: () => { state.trainingLevel = 6; }, masks: () => { for (const key of ['wander_wastes_dusk', 'wander_hive_dawn', 'wander_foundry_crown']) state.wins[key] = 1; }, nacre: () => { state.partner.bond = 80; }, coiljack: () => { for (let n = 0; n < 7; n += 1) state.companion.forage.fish[`f${n}`] = 1; }, rook: () => { state.companion.rift.best = 6; }, khepri: () => { for (const key of ['wastes', 'hive', 'fog', 'foundry']) state.flags[`shard_${key}`] = true; } })[id]?.();
    const side = index % 3 ? 'refuge' : 'essor'; const { credits } = state;
    game.handleQuest(side, id); h.finishDialogues(); assert.equal(district.choices[id], side, id); assert.ok(state.credits > credits);
    const after = JSON.stringify(state.inventory); game.handleQuest(side === 'refuge' ? 'essor' : 'refuge', id); assert.equal(district.choices[id], side); assert.equal(JSON.stringify(state.inventory), after);
  }
  assert.deepEqual({ ...getDistrictBalance(state) }, { refuge: 8, essor: 4 }); assert.ok(state.achievements.includes('districts'));
  state.companion.forage.fish = h.realmClone({}); state.patrolVictories = h.realmClone([]);
  const loaded = game.migrateState(state); assert.deepEqual({ ...loaded.companion.district.choices }, { ...district.choices }); assert.ok(game.validateMigratedSave(loaded));
  loaded.companion.district.choices.brakk = 'ruine'; assert.ok(!game.validateMigratedSave(loaded));
});

test('refuge et essor agissent, une ancienne partie reste neutre', async () => {
  const { game } = await createGameHarness(); const old = JSON.parse(JSON.stringify(game.state)); delete old.companion.district;
  assert.deepEqual({ ...getDistrictBalance(game.migrateState(old)) }, { refuge: 0, essor: 0 });
  const gain = (sides) => { const { state } = game; state.companion.district.choices = Object.fromEntries(QUEST_IDS.slice(0, sides).map((id) => [id, 'essor'])); state.credits = 0; const before = state.achievements.length; state.flags.combatTutorialSeen = true; const enemy = game.makeEnemy({ id: 'essai', name: 'Essai', style: 'bat', level: 1 }); enemy.credits = 100; game.startBattle(enemy); game.battle.ended = false; game.finishBattle('victory'); game.resolveVictory(); return state.credits - 25 * (state.achievements.length - before); };
  assert.equal(gain(12) - gain(0), 12);
});

test('les quatre formes secrètes s’ajoutent aux onze et suivent la vie menée', async () => {
  assert.equal(Object.keys(FORM_STAGES).length, 11);
  const profiles = [...Object.values(FORM_TECHNIQUE_PROFILES), ...SECRET_FORM_IDS.map(getTechniqueProfile)];
  assert.equal(new Set(profiles.map(({ technique }) => technique)).size, 15); assert.equal(new Set(profiles.map(({ effect }) => effect.id)).size, 15);
  const p = { weight: 26, ageDays: 5, bond: 60 };
  assert.equal(findSecretForm(p, 15, false), null); assert.equal(findSecretForm({ ...p, bond: 90 }, 14, false), 'suncarapace');
  assert.equal(findSecretForm({ ...p, weight: 15 }, 5, false), 'tidewyrm'); assert.equal(findSecretForm({ ...p, weight: 40, ageDays: 12 }, 0, false), 'elderbloom');
  assert.equal(findSecretForm({ ...p, ageDays: 12 }, 0, true), 'nightwarden'); assert.equal(findSecretForm({ ...p, ageDays: 12 }, 0, false), null);
  for (const formId of SECRET_FORM_IDS) {
    assert.ok(UNISON_VARIANTS[SECRET_FORMS[formId].profile.unisonVariant]); assert.equal(evaluateEvolution({ formId, level: 50 }).reason, 'maximum-stage');
    const actor = { hp: 10, maxHp: 100, mp: 0, maxMp: 50, bond: 50, morale: 50, fatigue: 20 }; const target = { hp: 500, maxHp: 500, power: 20 }; const battle = { sync: 0 };
    assert.ok(resolveTechnique({ formId, actor, target, battle, damage: 40 }).damage >= 40); assert.ok(resolveUnison({ formId, actor, target, battle, damage: 40 }).damage >= 40);
  }
  const { game } = await createGameHarness(); const { partner, companion } = game.state;
  Object.assign(partner, { weight: 10, level: 5 }); companion.techniques.known.push(...TECHNIQUE_IDS.slice(0, 5));
  assert.equal(game.getSecretForm(), null, 'jamais avant le stade 2'); assert.notEqual(game.checkEvolution(false), 'tidewyrm');
  Object.assign(partner, { weight: 15 }); assert.equal(game.checkEvolution(false), null, 'le niveau reste requis'); partner.level = 10; const { speed } = partner;
  assert.equal(game.checkEvolution(false), 'tidewyrm'); assert.ok(partner.speed >= speed + 10); assert.ok(game.state.achievements.includes('secret_form'));
  assert.equal(game.checkEvolution(false), null); const loaded = game.migrateState(game.state); assert.equal(loaded.partner.formId, 'tidewyrm'); assert.ok(game.validateMigratedSave(loaded));
  for (const tab of ['partner', 'codex', 'journal']) { game.menuTab = tab; game.renderMenu(); }
});

test('les gestes montrent l’état du partenaire et cèdent au premier pas', async () => {
  const { game } = await createGameHarness(); const { partner, companion } = game.state; const noon = 720;
  const idle = (changes, minutes = noon) => chooseIdleAct({ ...partner, morale: 80, hunger: 5, fatigue: 5, ...changes }, { ...companion.life, moment: null }, minutes);
  assert.equal(idle({}), 'play'); assert.equal(idle({ morale: 50 }), null); assert.equal(idle({ morale: 20 }), 'sulk'); assert.equal(idle({ hunger: 80 }), 'sulk'); assert.equal(idle({ fatigue: 80 }), 'sleep'); assert.equal(idle({}, 23 * 60), 'sleep');
  for (const id of Object.keys(ACT_SECONDS)) for (let t = 0; t < 6; t += .1) assert.ok(Object.values(getActPose(id, t)).every((value) => typeof value === 'boolean' || (Number.isFinite(value) && Math.abs(value) < 20)));
  partner.hunger = 50; const before = JSON.stringify(game.state.partner); game.updateAct(6, false); assert.equal(JSON.stringify(game.state.partner), before);
  game.useItem('ration'); assert.equal(game.act.id, 'eat'); game.updateAct(1, false); assert.equal(game.act.id, 'eat'); game.updateAct(2, false); assert.equal(game.act, null);
  game.speakToPartner('scold'); assert.equal(game.act.id, 'sulk'); game.updateAct(.1, true); assert.equal(game.act, null);
});

test('la musique est stable, distincte par lieu et bornée', () => {
  const bars = (scene) => Array.from({ length: 8 }, (_, bar) => planBar(scene, bar)); const seen = new Set();
  const scenes = Object.keys(THEMES).flatMap((place) => [makeScene({ place }), makeScene({ place, night: true }), ...MARCH_IDS.map((march) => makeScene({ place, march }))]);
  for (const scene of scenes) {
    const plan = bars(scene); assert.deepEqual(plan, bars(scene)); seen.add(JSON.stringify(plan));
    for (const { seconds, notes } of plan) { assert.ok(seconds > 1 && seconds < 6 && notes.length < 60); for (const note of notes) assert.ok(note.at >= 0 && note.at < seconds && note.duration > 0 && note.frequency > 25 && note.frequency < 3000 && note.volume > 0 && note.volume <= .15, `${scene.key} ${JSON.stringify(note)}`); }
  }
  assert.equal(seen.size, scenes.length); const layers = (scene) => new Set(bars(scene).flatMap(({ notes }) => notes.map(({ layer }) => layer)));
  assert.deepEqual([0, 1, 2, 3].map((stage) => layers(makeScene({ stage })).size), [2, 3, 7, 8]);
  assert.ok(!layers(makeScene({ night: true })).has('kick')); assert.equal(makeScene({ place: '__proto__', march: 'toString' }).key, 'calm:city:day:3');
  for (const { lead, bass, drums, chords } of [...Object.values(THEMES)]) { assert.ok(lead.length === 8 && chords.length === 8 && lead.every((line) => line.length === 8) && bass.length === 8 && drums.length === 16); }
});

test('le lecteur change de scène, reprend sa place et se tait', () => {
  const param = () => ({ value: 0, setTargetAtTime() {}, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }); let started = 0; const timers = globalThis.setTimeout; globalThis.setTimeout = (run) => run();
  const node = () => ({ gain: param(), frequency: param(), Q: param(), delayTime: param(), connect() {}, disconnect() {}, start() { started += 1; }, stop() {} });
  const ctx = { currentTime: 0, sampleRate: 100, createGain: node, createBiquadFilter: node, createDelay: node, createOscillator: node, createBufferSource: node, createBuffer: (_, length) => ({ getChannelData: () => new Float32Array(length) }) };
  try {
    const player = new ScorePlayer(); const calm = makeScene({ place: 'hive' }); const fight = makeScene({ place: 'hive', march: 'battle' });
    player.update(ctx, {}, calm, 1); assert.ok(started > 10); const once = started; player.update(ctx, {}, calm, 1); assert.equal(started, once, 'une mesure à la fois');
    player.update(ctx, {}, fight, 1); assert.equal(player.key, fight.key); player.update(ctx, {}, calm, 1); assert.equal(player.bars.get(calm.key), 2);
    player.update(ctx, {}, calm, 0); assert.equal(player.bus, null); const silent = started; player.update(ctx, {}, null, 1); assert.equal(started, silent);
  } finally { globalThis.setTimeout = timers; }
});
