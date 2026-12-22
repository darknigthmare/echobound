import assert from 'node:assert/strict';
import test from 'node:test';

import { BUILDING_IDS, buildTerrainField, hasProfile, sampleWater } from '../src/terrain-field.js';
import { RESIDENT_RECORDS, getCityConversation, getGatheringSpot, getWelcome } from '../src/city-life.js';
import { PRESENTATION_KEY, cyclePresentation, readPresentation } from '../src/presentation-settings.js';
import { deriveAtmosphere, THEME_INDEX } from '../src/render-engine.js';
import { WEATHER_KINDS, getForecast, getSun, getWeather, getWeatherTechniqueMultiplier } from '../src/weather-system.js';
import { createGameHarness } from './helpers/game-harness.mjs';

const THEMES = Object.keys(THEME_INDEX);

test('la météo est déterministe, bornée et continue entre deux tranches', () => {
  for (const theme of THEMES) {
    const seen = new Set();
    for (let minutes = 0; minutes < 180 * 120; minutes += 45) {
      const weather = getWeather(theme, minutes);
      seen.add(weather.id);
      assert.deepEqual(weather, getWeather(theme, minutes));
      assert.ok(Object.values(weather.channels).every((value) => value >= 0 && value <= 1));
      if (weather.id === 'aurora' && theme !== 'void') assert.ok(minutes % 1440 < 360 || minutes % 1440 >= 1080, `${theme} ${minutes}`);
    }
    assert.ok(seen.size >= 3, `${theme} doit changer de temps`);
    for (let block = 1; block < 60; block += 1) {
      const before = getWeather(theme, block * 180 - .01).channels;
      const after = getWeather(theme, block * 180).channels;
      for (const key of Object.keys(after)) assert.ok(Math.abs(before[key] - after[key]) < .01, `${theme} ${block} ${key}`);
    }
  }
  assert.equal(getWeather('city', 480).id, 'clear');
  for (const invalid of [NaN, -5, Infinity, undefined]) assert.equal(getWeather('inconnu', invalid).id, 'clear');
});

test('les prévisions annoncent exactement le temps à venir', () => {
  for (const { startMinutes, kind } of getForecast('hive', 777, 6)) assert.equal(getWeather('hive', startMinutes).id, kind.id);
});

test('le bonus météo reste limité à la famille annoncée', () => {
  assert.equal(getWeatherTechniqueMultiplier(WEATHER_KINDS.rain, 'shell'), 1.06);
  assert.equal(getWeatherTechniqueMultiplier(WEATHER_KINDS.rain, 'feral'), 1);
  assert.equal(getWeatherTechniqueMultiplier(WEATHER_KINDS.clear, 'shell'), 1);
  assert.equal(getWeatherTechniqueMultiplier(null, 'shell'), 1);
});

test('la lumière reste finie et positive à toute heure et par tout temps', () => {
  for (const theme of THEMES) for (const kind of Object.values(WEATHER_KINDS)) for (let hour = 0; hour < 24; hour += 1) {
    const air = deriveAtmosphere(theme, getSun(hour * 60), kind, { highContrast: hour % 2 === 0 });
    for (const value of [...air.sunColor, ...air.ambient, ...air.skyTop, ...air.skyLow, ...air.fogColor, air.fogAmount, air.night]) {
      assert.ok(Number.isFinite(value) && value >= 0, `${theme} ${kind.id} ${hour}`);
    }
  }
});

test('chaque obstacle des vingt secteurs possède un relief et chaque secteur de l’eau', async () => {
  const h = await createGameHarness();
  const maps = Object.values(h.MAPS);
  assert.ok(maps.length >= 21);
  for (const map of maps) {
    if (map.region) for (const obstacle of map.obstacles || []) assert.ok(hasProfile(obstacle.kind), `${map.id} : ${obstacle.kind}`);
    const { data } = buildTerrainField(map);
    let wet = 0;
    for (let index = 0; index < data.length; index += 4) {
      assert.ok(Number.isFinite(data[index]) && data[index + 1] >= 0 && data[index + 1] <= 1);
      if (data[index + 1] > .4) wet += 1;
    }
    assert.ok(wet > 1000, `${map.id} doit contenir de l’eau`);
  }
  assert.deepEqual([...BUILDING_IDS].sort(), Object.keys(h.BUILDINGS).sort());
  assert.equal(sampleWater(null, 1, 1), 0);
  assert.equal(sampleWater(buildTerrainField(maps[0]), -10, 9999), 0);
});

test('les douze habitants ont une fiche, un accueil et une place le soir', async () => {
  const RESIDENT_IDS = Object.keys((await createGameHarness()).RESIDENTS);
  assert.equal(RESIDENT_IDS.length, 12);
  assert.deepEqual(Object.keys(RESIDENT_RECORDS).sort(), [...RESIDENT_IDS].sort());
  assert.equal(getWelcome('brakk', ['brakk']), null);
  for (const id of RESIDENT_IDS) {
    assert.ok(Object.values(RESIDENT_RECORDS[id]).every((text) => text.length > 10));
    assert.equal(getWelcome('nouveau', [id]).speakerId, id);
  }
  assert.equal(getCityConversation(['brakk']), null);
  for (let hour = 0; hour < 48; hour += 1) {
    for (const [speaker, text] of getCityConversation(RESIDENT_IDS, hour * 60, 'dust')) assert.ok(RESIDENT_RECORDS[speaker] && text);
  }
  assert.equal(getGatheringSpot(0, 12 * 60, 12), null);
  assert.ok(getGatheringSpot(0, 20 * 60, 12));
});

test('les préférences d’image et de volume refusent les valeurs inconnues', () => {
  const storage = (value) => ({ getItem: (key) => (key === PRESENTATION_KEY ? value : null) });
  const defaults = readPresentation(storage(null));
  assert.deepEqual(readPresentation(storage('{abîmé')), defaults);
  assert.deepEqual(readPresentation(storage('{"graphics":"<img>","music":900}')), defaults);
  assert.deepEqual(readPresentation({ getItem() { throw new Error('refusé'); } }), defaults);
  let settings = defaults;
  for (let step = 0; step < 5; step += 1) settings = cyclePresentation(settings, 'graphics');
  assert.deepEqual(settings, defaults);
});

test('veiller au Cœur avance trois heures sans rien ajouter à la sauvegarde', async () => {
  const h = await createGameHarness();
  const { game } = h;
  const keys = Object.keys(game.state).sort();
  const before = game.state.timeMinutes;
  h.service('wait');
  assert.equal(game.state.timeMinutes, before + 180);
  assert.deepEqual(Object.keys(game.state).sort(), keys);
});
