import assert from 'node:assert/strict';
import test from 'node:test';

import { getPairLines } from '../src/city-life.js';
import { EVENT_IDS, EVENT_SPOT, MARKET_LOT, getCityEvent, getPrice } from '../src/city-events.js';
import { MEETING_SPOTS, STROLL_SPOTS, getRoutine, isAsleep, stepWalkers } from '../src/city-routine.js';
import { drawEvolution } from '../src/evolution-scene.js';
import { QUEST_IDS } from '../src/resident-quests.js';
import { SECRET_FORM_IDS } from '../src/secret-forms.js';
import { createGameHarness } from './helpers/game-harness.mjs';

const at = (day, hour) => (day - 1) * 1440 + hour * 60;

test('chaque habitant travaille, rencontre quelqu’un, veille et dort', () => {
  const met = new Set();
  for (let day = 1; day <= 8; day += 1) for (const hour of [10.5, 13, 16.5]) {
    const routine = getRoutine(QUEST_IDS, at(day, hour));
    assert.deepEqual(Object.keys(routine), [...QUEST_IDS]);
    for (const [id, { act, partner }] of Object.entries(routine)) if (act === 'meet') { met.add(id); assert.equal(routine[partner].partner, id); assert.ok(getPairLines(id, partner)); assert.ok(!isAsleep(id, at(day, hour))); }
  }
  assert.equal(met.size, 12);
  assert.ok(QUEST_IDS.every((id) => isAsleep(id, at(1, 4.5))));
  assert.ok(Object.values(getRoutine(QUEST_IDS, at(1, 9.5))).filter(({ act }) => act === 'work').length >= 10);
  assert.equal(getRoutine(QUEST_IDS, at(1, 19)).brakk.act, 'gather'); assert.equal(getRoutine(QUEST_IDS, at(1, 19), { brakk: 'essor' }).brakk.act, 'work'); assert.equal(getRoutine(QUEST_IDS, at(1, 21), { brakk: 'essor' }).brakk.act, 'gather');
  assert.deepEqual(getRoutine([], 0), {});
});

test('les habitants marchent sans traverser les bâtiments et chaque service reste joignable', async () => {
  const { game, RESIDENTS, realmClone } = await createGameHarness(); game.state.recruited = realmClone([...QUEST_IDS]);
  const obstacles = game.getObstacles(); const inside = ({ x, y }) => obstacles.some((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h);
  for (const spot of [...MEETING_SPOTS, ...STROLL_SPOTS, EVENT_SPOT]) assert.ok(!inside(spot));
  const walkers = {}; const door = { x: 357, y: 278 };
  stepWalkers(walkers, { brakk: door }, obstacles, .1, false); assert.equal(walkers.brakk.x, 357);
  for (const goal of [...MEETING_SPOTS, ...STROLL_SPOTS, door]) {
    let steps = 0; do { stepWalkers(walkers, { brakk: goal }, obstacles, .1, false); assert.ok(!inside(walkers.brakk)); steps += 1; } while (walkers.brakk.route.length && steps < 400);
    assert.deepEqual([walkers.brakk.x, walkers.brakk.y], [goal.x, goal.y]);
  }
  game.state.timeMinutes = at(6, 13);
  const list = game.getInteractables(); const nearest = (x, y) => list.map((entry) => ({ entry, d: Math.hypot(entry.x - x, entry.y - y) })).filter(({ entry, d }) => d < entry.range).sort((a, b) => a.d - b.d)[0]?.entry;
  for (const id of QUEST_IDS) { const own = list.find((entry) => entry.type === 'building' && entry.id === id); assert.equal(nearest(own.x, own.y)?.id, id, RESIDENTS[id].name); }
  const meetings = list.filter(({ type }) => type === 'meeting'); assert.equal(meetings.length, 3);
  for (const meeting of meetings) assert.equal(nearest(meeting.x, meeting.y).id, meeting.id);
  const event = list.find(({ type }) => type === 'city-event'); assert.equal(nearest(event.x, event.y), event);
});

test('l’équilibre des quartiers choisit l’événement, une seule fois par jour', async () => {
  const h = await createGameHarness(); const { game, ITEMS, realmClone } = h; const { state } = game; const { district } = state.companion;
  const pick = (id) => { game.dialogueOptions.onChoice({ id }); };
  state.timeMinutes = at(3, 18); state.recruited = realmClone(['brakk', 'mnemo']); assert.equal(getCityEvent(state), null, 'trois habitants requis');
  state.recruited = realmClone([...QUEST_IDS]); assert.equal(getCityEvent(state).id, 'fete');
  state.timeMinutes = at(4, 18); assert.equal(getCityEvent(state), null); state.timeMinutes = at(6, 9); assert.equal(getCityEvent(state).id, 'marche'); state.timeMinutes = at(9, 20); assert.equal(getCityEvent(state).id, 'alerte');
  const all = (side) => { district.choices = realmClone(Object.fromEntries(QUEST_IDS.map((id) => [id, side]))); };
  state.companion.quests.done.push(...QUEST_IDS); all('refuge'); state.timeMinutes = at(6, 18); assert.equal(getCityEvent(state).id, 'fete');
  state.partner.hunger = 60; const { bond } = state.partner; game.openCityEvent(); game.dialogueOptions.onChoice({ id: 'later' }); assert.equal(district.events.day, 0);
  pick('go'); assert.ok(state.partner.hunger < 35); assert.ok(state.partner.bond > bond); assert.equal(getCityEvent(state).open, false);
  const fed = state.partner.bond; game.dialogueOptions = {}; game.openCityEvent(); assert.equal(state.partner.bond, fed); assert.deepEqual({ ...game.dialogueOptions }, {});
  all('essor'); state.timeMinutes = at(12, 9); const event = getCityEvent(state); assert.equal(event.id, 'marche'); assert.equal(getPrice(100, event), 73); assert.equal(getPrice(100, null), 100);
  state.credits = 10; game.openCityEvent(); pick('go'); assert.equal(state.credits, 10); assert.equal(getCityEvent(state).open, true, 'sans crédits, le lot reste');
  state.credits = 500; const before = state.inventory.medgel || 0; pick('go'); assert.ok(state.credits <= 500 - MARKET_LOT.price + 50); assert.equal(state.inventory.medgel, before + 1);
  const { credits } = state; game.handleServiceClick({ target: { closest: () => ({ dataset: { serviceAction: 'buy:ration' } }) } }); assert.equal(state.credits, credits - getPrice(ITEMS.ration.price, event), 'remise maintenue après le lot');
  state.timeMinutes = at(18, 23.9); state.flags.combatTutorialSeen = true; assert.equal(getCityEvent(state).id, 'alerte'); game.dialogueOptions = {}; game.openCityEvent(); pick('go'); assert.equal(game.mode, 'battle');
  const purse = state.credits; const cost = () => [state.partner.bond, state.partner.careMistakes, state.partner.morale, state.timeMinutes]; const held = cost(); game.resolveDefeat(); assert.deepEqual(cost(), held, 'une défaite ne coûte rien'); assert.ok(state.credits >= purse); assert.equal(getCityEvent(state).open, false); assert.equal(game.mode, 'world');
});

test('une alerte gagnée après minuit compte, et le calendrier survit à la sauvegarde', async () => {
  const h = await createGameHarness(); const { game, realmClone } = h; const { state } = game; state.recruited = realmClone(['brakk', 'mnemo', 'nacre']); state.flags.combatTutorialSeen = true;
  state.companion.district.events.seen.push('fete', 'marche'); state.timeMinutes = at(9, 23.8); game.openCityEvent(); game.dialogueOptions.onChoice({ id: 'go' }); game.resolveVictory();
  assert.equal(state.companion.district.events.day, 9); assert.equal(state.companion.district.events.seen.length, EVENT_IDS.length); assert.ok(state.achievements.includes('city_events'));
  const loaded = game.migrateState(state); assert.equal(loaded.companion.district.events.day, 9); assert.ok(game.validateMigratedSave(loaded));
  const old = JSON.parse(JSON.stringify(state)); delete old.companion.district.events; assert.equal(game.migrateState(old).companion.district.events.day, 0);
  loaded.companion.district.events.seen.push('fin'); assert.ok(!game.validateMigratedSave(loaded));
});

test('la cinématique suit les pages du dialogue et se dessine à chaque instant', async () => {
  const { game } = await createGameHarness(); const { partner } = game.state; partner.level = 5; const from = partner.formId;
  const to = game.checkEvolution(true); assert.equal(game.evolution.from.id, from); assert.equal(game.evolution.to.id, to); assert.equal(game.evolution.reveal, null);
  game.advanceDialogue(); assert.equal(game.evolution.reveal, 0); game.advanceDialogue(); assert.equal(game.evolution, null);
  const gradient = { addColorStop() {} }; const numbers = [];
  const ctx = new Proxy({}, { get: (target, key) => (key in target ? target[key] : /Gradient$/.test(String(key)) ? () => gradient : (...args) => { numbers.push(...args.filter((value) => typeof value === 'number')); }), set: (target, key, value) => { target[key] = value; return true; } });
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  try {
    const actor = (id) => { game.evolvedFrom = id; return game.getEvolutionScene(id).to; };
    for (const id of ['riftclaw', ...SECRET_FORM_IDS]) for (const [time, reveal] of [[0, null], [2, null], [30, null], [3, 0], [4, .6], [9, 6]]) for (const still of [false, true]) drawEvolution(ctx, { from: actor('mote_feral'), to: actor(id), time, reveal }, 480, still);
  } finally { delete globalThis.document; }
  assert.ok(numbers.length > 500); assert.ok(numbers.every(Number.isFinite));
});
