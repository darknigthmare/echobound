import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advancePartnerCare,
  describePartnerNeeds,
  normalizeCareState,
  reconcileCareState,
} from '../src/partner-care.js';

const partner = (values = {}) => ({
  name: 'Écho', hunger: 16, fatigue: 8, morale: 70, discipline: 50, careMistakes: 0, power: 12, ...values,
});
const close = (actual, expected, message = '') => assert.ok(Math.abs(actual - expected) < 1e-7,
  `${message}: ${actual} ≈ ${expected}`);

test('la normalisation ferme le schéma, borne les compteurs et ignore les valeurs hostiles', () => {
  const raw = JSON.parse('{"hunger":{"minutes":-17,"penalized":"true","extra":9},"fatigue":{"minutes":1e300,"penalized":false},"__proto__":{"polluted":true},"unknown":42}');
  assert.deepEqual(normalizeCareState(raw), {
    hunger: { minutes: 0, penalized: false }, fatigue: { minutes: 90, penalized: false },
  });
  assert.equal({}.polluted, undefined);
  assert.deepEqual(normalizeCareState(Object.create({ hunger: { minutes: 90, penalized: true } })), normalizeCareState());
  assert.deepEqual(normalizeCareState({ hunger: { minutes: NaN, penalized: true }, fatigue: { minutes: Infinity } }), {
    hunger: { minutes: 90, penalized: true }, fatigue: { minutes: 0, penalized: false },
  });
  for (const rawValue of [null, [], 12, 'care', true]) assert.deepEqual(normalizeCareState(rawValue), normalizeCareState());
});

test('le module conserve les taux de faim et fatigue de la marche et du repos', () => {
  const source = partner();
  const idle = advancePartnerCare(source, {}, 100);
  const walking = advancePartnerCare(source, {}, 100, { walking: true, needRateMultiplier: 1.2 });
  close(idle.partner.hunger, 17.9);
  close(idle.partner.fatigue, 9.2);
  close(walking.partner.hunger, 19.84);
  close(walking.partner.fatigue, 10.52);
  assert.equal(idle.partner.power, source.power);
  assert.deepEqual(idle.events, []);
});

test('les anciennes sauvegardes affamées reçoivent la grâce entière sans faute rétroactive', () => {
  const initial = partner({ hunger: 95 });
  const result = advancePartnerCare(initial, undefined, 1);
  assert.equal(result.careState.hunger.minutes, 1);
  assert.equal(result.partner.careMistakes, 0);
  assert.deepEqual(result.events, []);
});

test('89 minutes au seuil ne sont pas 90 : une faute apparaît à la fin de la grâce', () => {
  const first = advancePartnerCare(partner({ hunger: 80 }), {}, 89, { needRateMultiplier: 0 });
  assert.equal(first.careState.hunger.minutes, 89);
  assert.equal(first.partner.careMistakes, 0);
  const final = advancePartnerCare(first.partner, first.careState, 1, { needRateMultiplier: 0 });
  assert.equal(final.careState.hunger.penalized, true);
  assert.equal(final.partner.careMistakes, 1);
  assert.deepEqual(final.events, [{ type: 'care-mistake', id: 'hunger' }]);
});

test('un seuil atteint à la fin du pas de temps commence seulement la demande', () => {
  const crossing = advancePartnerCare(partner({ hunger: 78.1 }), {}, 100);
  close(crossing.partner.hunger, 80);
  close(crossing.careState.hunger.minutes, 0);
  assert.equal(crossing.partner.careMistakes, 0);
  const final = advancePartnerCare(crossing.partner, crossing.careState, 90);
  assert.equal(final.partner.careMistakes, 1);
});

test('les deux besoins sont indépendants et ne comptent chacun qu’une faute par épisode', () => {
  const neglected = advancePartnerCare(partner({ hunger: 83, fatigue: 90 }), {}, 90);
  assert.equal(neglected.partner.careMistakes, 2);
  assert.deepEqual(neglected.events.map(({ id }) => id), ['hunger', 'fatigue']);
  const later = advancePartnerCare(neglected.partner, neglected.careState, 1_000_000_000);
  assert.equal(later.partner.careMistakes, 2);
  assert.deepEqual(later.events, []);
  assert.equal(later.partner.hunger, 100);
  assert.equal(later.partner.fatigue, 100);
  assert.equal(later.partner.morale, 0);
  assert.equal(later.partner.discipline, 0);
  assert.deepEqual(later.careState, neglected.careState);
});

test('les seuils de réarmement sont stricts et distincts des seuils de demande', () => {
  const done = { hunger: { minutes: 90, penalized: true }, fatigue: { minutes: 90, penalized: true } };
  assert.deepEqual(reconcileCareState(partner({ hunger: 55, fatigue: 58 }), done), done);
  assert.deepEqual(reconcileCareState(partner({ hunger: 54.999, fatigue: 57.999 }), done), normalizeCareState());
  const again = advancePartnerCare(partner({ hunger: 80, careMistakes: 2 }),
    reconcileCareState(partner({ hunger: 20, fatigue: 8 }), done), 90);
  assert.equal(again.partner.careMistakes, 3);
});

test('un soulagement partiel suspend le délai sans réarmer la demande', () => {
  const state = { hunger: { minutes: 60, penalized: false } };
  const result = advancePartnerCare(partner({ hunger: 60 }), state, 10);
  assert.equal(result.careState.hunger.minutes, 60);
  assert.equal(result.partner.careMistakes, 0);
  const resumed = advancePartnerCare({ ...result.partner, hunger: 80 }, result.careState, 30);
  assert.equal(resumed.partner.careMistakes, 1);
});

test('moral et discipline ne baissent que pendant la durée réellement au-dessus de leurs seuils', () => {
  const result = advancePartnerCare(partner({ hunger: 81.81, fatigue: 87.88 }), {}, 20);
  close(result.partner.morale, 69.8);
  close(result.partner.discipline, 49.93);
  const atThreshold = advancePartnerCare(partner({ hunger: 82, fatigue: 88 }), {}, 20, { needRateMultiplier: 0 });
  assert.equal(atThreshold.partner.morale, 70);
  assert.equal(atThreshold.partner.discipline, 50);
});

test('la subdivision des minutes préserve besoins, sanctions et temps de grâce', () => {
  for (const options of [{}, { walking: true }, { walking: true, needRateMultiplier: 1.35 }]) {
    const initial = partner({ hunger: 79.8, fatigue: 81.9 });
    const whole = advancePartnerCare(initial, {}, 300, options);
    let split = { partner: initial, careState: {} };
    const events = [];
    for (let index = 0; index < 1200; index += 1) {
      split = advancePartnerCare(split.partner, split.careState, .25, options);
      events.push(...split.events);
    }
    for (const key of ['hunger', 'fatigue', 'morale', 'discipline', 'careMistakes']) close(split.partner[key], whole.partner[key], key);
    assert.deepEqual(split.careState, whole.careState);
    assert.deepEqual(events, whole.events);
  }
});

test('les pas fractionnaires atteignent la grâce sans erreur de virgule flottante', () => {
  let state = { partner: partner({ hunger: 80 }), careState: {} };
  const events = [];
  for (let index = 0; index < 900; index += 1) {
    state = advancePartnerCare(state.partner, state.careState, .1, { needRateMultiplier: 0 });
    events.push(...state.events);
  }
  assert.equal(state.partner.careMistakes, 1);
  assert.equal(state.careState.hunger.minutes, 90);
  assert.equal(events.length, 1);
});

test('le sommeil suspend les deux demandes sans créer de négligence pendant une longue nuit', () => {
  const source = partner({ hunger: 95, fatigue: 99 });
  const care = { hunger: { minutes: 89, penalized: false }, fatigue: { minutes: 89, penalized: false } };
  const slept = advancePartnerCare(source, care, 23 * 60, { resting: true });
  assert.equal(slept.partner.hunger, 100);
  assert.equal(slept.partner.fatigue, 99);
  assert.equal(slept.partner.discipline, source.discipline);
  assert.equal(slept.partner.careMistakes, 0);
  assert.deepEqual(slept.careState, care);
  assert.deepEqual(slept.events, []);
  const resumed = advancePartnerCare(slept.partner, slept.careState, 1);
  assert.equal(resumed.partner.careMistakes, 2, 'les demandes reprennent avec leur temps déjà écoulé');
});

test('le vrai repos prime sur une option de marche et se réconcilie après récupération', () => {
  const result = advancePartnerCare(partner({ fatigue: 95 }), { fatigue: { minutes: 80 } }, 100, { resting: true, walking: true });
  close(result.partner.hunger, 17.9);
  assert.equal(result.partner.fatigue, 95);
  const recovered = { ...result.partner, fatigue: 4 };
  assert.deepEqual(reconcileCareState(recovered, result.careState), normalizeCareState());
});

test('zéro minute ou une durée invalide réconcilie les soins sans faute ni vieillissement', () => {
  for (const minutes of [0, -5, NaN, Infinity, null, {}, 'invalid']) {
    const source = partner();
    const result = advancePartnerCare(source, { hunger: { minutes: 90, penalized: true } }, minutes);
    assert.deepEqual(result.partner, source);
    assert.deepEqual(result.careState, normalizeCareState());
    assert.deepEqual(result.events, []);
  }
});

test('les compteurs bornés ne débordent pas même avec un historique importé extrême', () => {
  const result = advancePartnerCare(partner({ hunger: 100, fatigue: 100, careMistakes: 1e99 }), {}, 1e99);
  assert.equal(result.partner.careMistakes, 1_000_000);
  assert.equal(result.careState.hunger.minutes, 90);
  assert.equal(result.careState.fatigue.minutes, 90);
  assert.equal(result.events.length, 2);
});

test('les descriptions affichent les deux besoins et donnent priorité au plus urgent', () => {
  const needs = describePartnerNeeds(partner({ hunger: 56, fatigue: 90 }), { fatigue: { minutes: 40 } });
  assert.deepEqual(needs.map(({ id }) => id), ['fatigue', 'hunger']);
  assert.equal(needs[0].severity, 'critical');
  assert.equal(needs[0].label, 'Épuisé');
  assert.equal(needs[0].graceRemainingMinutes, 50);
  assert.match(needs[0].actionHint, /repos|Reposez/);
  assert.equal(needs[1].severity, 'warning');
  assert.equal(needs[1].graceRemainingMinutes, null);
  const neglected = describePartnerNeeds(partner({ hunger: 60, fatigue: 90 }), { hunger: { penalized: true } });
  assert.equal(neglected[0].id, 'hunger');
  assert.equal(neglected[0].severity, 'neglected');
  assert.equal(neglected[0].graceRemainingMinutes, 0);
  assert.deepEqual(describePartnerNeeds(partner()).map(({ id }) => id), ['hunger', 'fatigue']);
});

test('les calculs et descriptions ne modifient jamais le partenaire ou la mémoire des soins', () => {
  const source = Object.freeze(partner({ hunger: 80, fatigue: 84 }));
  const care = Object.freeze({
    hunger: Object.freeze({ minutes: 80, penalized: false }),
    fatigue: Object.freeze({ minutes: 5, penalized: false }),
  });
  const snapshot = JSON.stringify({ source, care });
  const result = advancePartnerCare(source, care, 60);
  describePartnerNeeds(source, care);
  reconcileCareState(source, care);
  assert.equal(JSON.stringify({ source, care }), snapshot);
  assert.notEqual(result.partner, source);
  assert.notEqual(result.careState, care);
  assert.notEqual(result.careState.hunger, care.hunger);
});
