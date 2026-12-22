import assert from 'node:assert/strict';
import test from 'node:test';

import { getPairLines, getPairs } from '../src/city-life.js';
import { HELPERS, INTRUDERS, getCityEvent, getVolunteers } from '../src/city-events.js';
import { DISTRICT_PROPS } from '../src/district-art.js';
import { EPILOGUES, drawEpilogue, getCityPath } from '../src/epilogues.js';
import { FRIENDSHIPS, FRIENDSHIP_IDS, getFriendshipId, getFriendships, hasFriend, hearMeeting } from '../src/friendships.js';
import { QUEST_IDS } from '../src/resident-quests.js';
import { ScorePlayer, TUNE_IDS, makeScene, planBar } from '../src/score.js';
import { createGameHarness } from './helpers/game-harness.mjs';

const at = (day, hour) => (day - 1) * 1440 + hour * 60;

test('quatorze amitiés se découvrent, un épisode par jour et par couple', async () => {
  const { game, realmClone } = await createGameHarness(); const { state } = game; state.recruited = realmClone([...QUEST_IDS]);
  assert.equal(FRIENDSHIP_IDS.length, 14);
  for (const id of FRIENDSHIP_IDS) { const [a, b] = id.split('_'); assert.equal(getPairLines(a, b)[0][0], a); assert.equal(getPairLines(a, b)[1][0], b); assert.equal(getFriendshipId(b, a), id); }
  for (const pairs of Array.from({ length: 14 }, (_, turn) => getPairs(QUEST_IDS, turn))) for (const [a, b] of pairs) assert.ok(getFriendshipId(a, b));
  assert.equal(new Set(Array.from({ length: 14 }, (_, turn) => getPairs(QUEST_IDS, turn)[0].join('_'))).size, 14, 'chaque couple finit par se croiser');
  game.checkAchievements(); const credits = () => state.credits; const start = credits();
  assert.deepEqual([1, 1, 2, 2].map((day) => hearMeeting('mnemo', 'brakk', state, day).episode), [1, 1, 2, 2]); assert.equal(getFriendships(state).length, 0);
  state.timeMinutes = at(3, 13); game.hearResidents('brakk', 'mnemo'); assert.equal(credits(), start + 40); assert.ok(hasFriend('brakk', state) && hasFriend('mnemo', state) && !hasFriend('rook', state));
  game.hearResidents('brakk', 'mnemo'); state.timeMinutes = at(4, 13); game.hearResidents('brakk', 'mnemo'); assert.equal(credits(), start + 40, 'une seule récompense');
  assert.equal(hearMeeting('brakk', 'khepri', state, 1), null);
  const loaded = game.migrateState(state); assert.deepEqual([...loaded.companion.district.bonds.brakk_mnemo], [3, 3]); assert.ok(game.validateMigratedSave(loaded));
  const old = JSON.parse(JSON.stringify(state)); delete old.companion.district.bonds; assert.deepEqual({ ...game.migrateState(old).companion.district.bonds }, {});
  loaded.companion.district.bonds.brakk_mnemo[0] = 9; assert.ok(!game.validateMigratedSave(loaded));
  for (const id of FRIENDSHIP_IDS.slice(1, 6)) state.companion.district.bonds[id] = realmClone([3, 1]); game.checkAchievements(); assert.ok(state.achievements.includes('friendships'));
});

test('quatre intrus se relaient et l’habitant choisi agit un tour sur deux', async () => {
  const h = await createGameHarness(); const { game, realmClone, ITEMS } = h; const { state } = game; state.recruited = realmClone([...QUEST_IDS]); state.flags.combatTutorialSeen = true;
  assert.deepEqual(Object.keys(HELPERS).sort(), [...QUEST_IDS].sort());
  assert.deepEqual([9, 18, 27, 36, 45].map((day) => getCityEvent({ ...state, timeMinutes: at(day, 20) }).foe.id), [...INTRUDERS, INTRUDERS[0]].map(({ id }) => id));
  for (const { loot } of INTRUDERS) assert.ok(ITEMS[loot]);
  assert.deepEqual(getVolunteers([], 9, () => 0), []); assert.equal(getVolunteers(QUEST_IDS, 9, (id) => Number(id === 'khepri'))[0], 'khepri');
  const fight = (helper) => {
    state.companion.district.events.day = 0; state.timeMinutes = at(9, 20); game.dialogueOptions = {}; game.openCityEvent(); game.dialogueOptions.onChoice({ id: helper });
    const b = game.battle; b.log = 'Ordre.'; return b;
  };
  assert.equal(fight('go').enemy.helper, null); game.resolveDefeat();
  const shown = () => { state.companion.district.events.day = 0; state.timeMinutes = at(9, 20); game.openCityEvent(); return game.dialogueOptions.choices.map(({ id }) => id); };
  const options = shown(); assert.equal(options.length, 5); assert.equal(fight('intrus').enemy.helper, null, 'choix inconnu ignoré'); game.resolveDefeat();
  const b = fight(options[0]); assert.equal(b.enemy.helper, options[0]);
  const { partner } = state; b.enemy.maxHp = b.enemy.hp = 9999;
  for (const [id, check] of [['brakk', () => b.enemy.hp < 9999], ['khepri', () => b.allyGuard], ['nacre', () => partner.hp > 10], ['mnemo', () => b.sync > 0]]) {
    b.enemy.helper = id; partner.hp = 10; b.allyGuard = false; b.sync = 0; b.turn = 1; assert.equal(game.helperTurn(), false); assert.ok(!check(), `${id} attend`);
    b.turn = 2; assert.equal(game.helperTurn(), false); assert.ok(check(), id);
  }
  b.enemy.helper = 'brakk'; b.enemy.hp = 1; b.turn = 2; game.afterPlayerAction(); assert.equal(b.result, 'victory');
  assert.equal(Object.keys(game.makeEnemy({ id: 'x', level: 1 })).includes('helper'), false);
});

test('la fin suit les quartiers et rappelle les amitiés', async () => {
  assert.deepEqual([[0, 0], [2, 0], [5, 1], [1, 5], [6, 6], [2, 1]].map(([refuge, essor]) => getCityPath({ refuge, essor })), ['open', 'open', 'refuge', 'essor', 'balance', 'balance']);
  const { game, DOM, realmClone } = await createGameHarness(); const { state } = game; const { district } = state.companion; const copies = new Set();
  for (const [path, side] of [['open', null], ['refuge', 'refuge'], ['essor', 'essor']]) {
    district.choices = realmClone(side ? Object.fromEntries(QUEST_IDS.map((id) => [id, side])) : {}); game.showEnding();
    assert.equal(DOM.endingTitle.textContent, EPILOGUES[path].title); assert.ok(DOM.endingCopy.textContent.includes(EPILOGUES[path].text)); copies.add(DOM.endingCopy.textContent);
  }
  assert.equal(copies.size, 3); district.bonds.rook_khepri = realmClone([3, 2]); game.showEnding(); assert.ok(DOM.endingCopy.textContent.includes(FRIENDSHIPS.rook_khepri.memory));
  const gradient = { addColorStop() {} }; const numbers = [];
  const ctx = new Proxy({}, { get: (target, key) => (key in target ? target[key] : /Gradient$/.test(String(key)) ? () => gradient : (...args) => { numbers.push(...args.filter((value) => typeof value === 'number')); }), set: (target, key, value) => { target[key] = value; return true; } });
  for (const [path, { props }] of Object.entries(EPILOGUES)) { assert.ok(props.every((prop) => DISTRICT_PROPS.includes(prop))); for (const count of [0, 1, 12]) drawEpilogue(ctx, path, { style: 'feral', color: '#ff7fa8', stage: 3 }, Array.from({ length: count }, () => ({ style: 'shell', color: '#8de7ff' })), 1); }
  assert.ok(numbers.every(Number.isFinite));
});

test('les airs de fête, de marché et d’évolution sont distincts et repartent du début', async () => {
  assert.deepEqual([...TUNE_IDS], ['fete', 'marche', 'cocon', 'eclosion']);
  const plans = TUNE_IDS.map((tune) => Array.from({ length: 8 }, (_, bar) => planBar(makeScene({ tune }), bar)));
  assert.equal(new Set(plans.map((plan) => JSON.stringify(plan))).size, 4);
  for (const { seconds, notes } of plans.flat()) { assert.ok(seconds > 1 && notes.length < 60); for (const note of notes) assert.ok(note.at >= 0 && note.at < seconds && note.duration > 0 && note.frequency > 25 && note.frequency < 3000 && note.volume <= .15); }
  assert.equal(makeScene({ tune: 'toString' }).key, 'calm:city:day:3'); assert.equal(makeScene({ tune: 'fete', march: 'battle' }).march, 'battle');
  const player = new ScorePlayer(); player.bars.set('tune:cocon', 5); const node = () => ({ gain: { value: 0 }, frequency: { value: 0 }, delayTime: { value: 0 }, connect() {} });
  player.start({ currentTime: 0, createGain: node, createBiquadFilter: node, createDelay: node }, {}, makeScene({ tune: 'cocon' })); assert.equal(player.bars.has('tune:cocon'), false);
  const { game, realmClone } = await createGameHarness(); const { state } = game; state.recruited = realmClone([...QUEST_IDS]); const tune = () => game.getMusicScene('city').tune;
  state.timeMinutes = at(3, 18); assert.equal(tune(), 'fete'); state.timeMinutes = at(6, 9); assert.equal(tune(), 'marche'); state.timeMinutes = at(9, 20); assert.equal(tune(), undefined); state.timeMinutes = at(4, 9); assert.equal(tune(), undefined);
  state.partner.level = 5; game.checkEvolution(true); assert.equal(tune(), 'cocon'); game.advanceDialogue(); assert.equal(tune(), 'eclosion'); game.advanceDialogue(); assert.equal(tune(), undefined);
});
