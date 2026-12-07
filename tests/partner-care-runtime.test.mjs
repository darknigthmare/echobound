import assert from 'node:assert/strict';
import test from 'node:test';
import { createGameHarness } from './helpers/game-harness.mjs';
import { normalizeCareState } from '../src/partner-care.js';
import { evaluateEvolution, getEvolutionGuide } from '../src/progression-rules.js';

const neutralPad = { x: 0, y: 0, action: false, cancel: false, menu: false, navX: 0, navY: 0 };
const plain = (value) => JSON.parse(JSON.stringify(value));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} ≈ ${expected}`);
const setNeeds = (h, { hunger = 95, fatigue = 95, hungerMinutes = 0, fatigueMinutes = 0, penalized = false } = {}) => {
  Object.assign(h.game.state.partner, { hunger, fatigue });
  h.game.state.partnerCare = h.realmClone({
    hunger: { minutes: hungerMinutes, penalized },
    fatigue: { minutes: fatigueMinutes, penalized },
  });
};

test('la marche puis le temps de jeu écoulent les vrais délais, avec une seule faute par besoin', async () => {
  const h = await createGameHarness();
  setNeeds(h);
  h.game.input.isDown = (...keys) => keys.includes('d');
  const initialTime = h.game.state.timeMinutes;
  h.game.updateWorld(1, neutralPad);
  close(h.game.state.timeMinutes - initialTime, .78);
  close(h.game.state.partnerCare.hunger.minutes, .78);
  close(h.game.state.partnerCare.fatigue.minutes, .78);
  h.game.advanceTime(88.22);
  assert.equal(h.game.state.partner.careMistakes, 0);
  h.game.advanceTime(1);
  assert.equal(h.game.state.partner.careMistakes, 2);
  h.game.advanceTime(360);
  assert.equal(h.game.state.partner.careMistakes, 2);
  assert.equal(h.game.saveGame(false), true, 'les objets renvoyés par le module passent la vraie validation de sauvegarde');
  const saved = h.game.saveStore.load().state;
  assert.equal(saved.partnerCare.hunger.penalized, true);
  assert.equal(saved.partnerCare.fatigue.penalized, true);
});

test('le HUD conserve les deux besoins et le menu propose les soins et leurs délais', async () => {
  const h = await createGameHarness();
  setNeeds(h, { hunger: 84, fatigue: 90, hungerMinutes: 20, fatigueMinutes: 30 });
  h.Game.prototype.updateHud.call(h.game);
  assert.match(h.DOM.needText.textContent, /Faim \+ Fatigue/);
  assert.equal(h.DOM.needText.dataset.severity, 'critical');
  assert.equal(h.DOM.needText.disabled, false);
  assert.match(h.DOM.needText.getAttribute('aria-label'), /Faim 84 sur 100, fatigue 90 sur 100/);
  h.game.renderPartnerMenu();
  const html = h.DOM.menuContent.innerHTML;
  assert.equal((html.match(/class="data-card need-card"/g) || []).length, 2);
  assert.match(html, /70 min de jeu avant une erreur/);
  assert.match(html, /60 min de jeu avant une erreur/);
  assert.match(html, /data-menu-action="use-item" data-item="ration"/);
  assert.match(html, /data-menu-action="care-core"/);
});

test('dialogues, menus et rechargement hors ligne conservent le temps et la grâce', async () => {
  const h = await createGameHarness();
  setNeeds(h);
  h.game.advanceTime(30);
  const before = plain({ time: h.game.state.timeMinutes, care: h.game.state.partnerCare, partner: h.game.state.partner });
  Object.assign(h.game, { autosaveTimer: 0, achievementTimer: 0, toastTimer: 0, flash: 0, fade: 0, shake: 0 });
  h.game.showDialogue('TEST', ['Le partenaire attend la fin de la conversation.']);
  h.game.update(600);
  h.finishDialogues();
  h.DOM.menu.classList.remove('hidden');
  h.game.update(600);
  h.DOM.menu.classList.add('hidden');
  h.game.update(600);
  assert.deepEqual(plain({ time: h.game.state.timeMinutes, care: h.game.state.partnerCare, partner: h.game.state.partner }), before);
  assert.equal(h.game.saveGame(false), true);
  const oldPayload = JSON.parse(h.game.exportSave('json'));
  oldPayload.savedAt = Date.now() - 365 * 24 * 60 * 60 * 1000;
  const restored = await createGameHarness();
  assert.equal(restored.game.importSave(JSON.stringify(oldPayload)), true);
  assert.deepEqual(plain({ time: restored.game.state.timeMinutes, care: restored.game.state.partnerCare, partner: restored.game.state.partner }), before);
});

test('la première ration soulage partiellement, la seconde réarme, sans effacer l’historique', async () => {
  const h = await createGameHarness();
  setNeeds(h, { hunger: 100, fatigue: 8, hungerMinutes: 90, penalized: true });
  h.game.state.partner.careMistakes = 1;
  h.game.state.inventory.ration = 2;
  assert.equal(h.game.useItem('ration'), true);
  assert.equal(h.game.state.partner.hunger, 65);
  assert.equal(h.game.state.partnerCare.hunger.penalized, true);
  assert.equal(h.game.useItem('ration'), true);
  assert.equal(h.game.state.partner.hunger, 30);
  assert.deepEqual(plain(h.game.state.partnerCare.hunger), { minutes: 0, penalized: false });
  assert.equal(h.game.state.partner.careMistakes, 1);
  assert.equal(h.game.saveStore.load().state.partner.careMistakes, 1);
});

test('les 23 heures du sommeil au Cœur ne déclenchent aucune faute et réinitialisent le repos', async () => {
  const h = await createGameHarness();
  setNeeds(h, { hungerMinutes: 89, fatigueMinutes: 89 });
  h.game.state.timeMinutes = 8 * 60;
  h.game.state.lastSleepDay = 0;
  h.game.serviceType = 'core';
  h.service('sleep');
  assert.equal(h.game.state.timeMinutes, 24 * 60 + 7 * 60);
  assert.equal(h.game.state.partner.fatigue, 4);
  assert.equal(h.game.state.partner.careMistakes, 0);
  assert.equal(h.game.state.partnerCare.hunger.minutes, 89);
  assert.deepEqual(plain(h.game.state.partnerCare.fatigue), { minutes: 0, penalized: false });
  assert.equal(h.game.state.lastSleepDay, 2);
  assert.equal(h.game.saveStore.load().state.partner.careMistakes, 0);
});

test('le sanctuaire laisse passer 35 minutes de vrai repos puis respecte son verrou de visite', async () => {
  const h = await createGameHarness();
  const [mapId, map] = Object.entries(h.MAPS).find(([, candidate]) => candidate.sanctuary);
  assert.ok(map?.sanctuary);
  h.game.state.map = mapId;
  h.game.state.sectorVisits[mapId] = 1;
  setNeeds(h, { hunger: 95, fatigue: 95, hungerMinutes: 89, fatigueMinutes: 89 });
  const time = h.game.state.timeMinutes;
  h.game.useSanctuary(map.sanctuary);
  assert.equal(h.game.state.timeMinutes, time + 35);
  assert.equal(h.game.state.partner.fatigue, 83, 'les 12 points récupérés ne sont pas reperdus pendant le repos');
  assert.equal(h.game.state.partner.careMistakes, 0);
  assert.equal(h.game.state.partnerCare.hunger.minutes, 89);
  assert.equal(h.game.state.partnerCare.fatigue.minutes, 89);
  h.game.useSanctuary(map.sanctuary);
  assert.equal(h.game.state.timeMinutes, time + 35);
  assert.equal(h.game.state.partner.fatigue, 83);
});

test('le rituel de confiance est une heure de repos partagé, sans sanction de fatigue ou de faim', async () => {
  const h = await createGameHarness();
  h.game.state.recruited.push('nacre');
  h.game.serviceType = 'care';
  h.game.state.credits = 100;
  setNeeds(h, { hungerMinutes: 89, fatigueMinutes: 89 });
  const time = h.game.state.timeMinutes;
  h.service('care-bond');
  assert.equal(h.game.state.timeMinutes, time + 60);
  assert.equal(h.game.state.credits, 55);
  assert.equal(h.game.state.partner.fatigue, 87);
  assert.equal(h.game.state.partnerCare.hunger.minutes, 89);
  assert.equal(h.game.state.partnerCare.fatigue.minutes, 89);
  assert.equal(h.game.state.partner.careMistakes, 0);
});

test('une défaite compte sa faute unique et le rappel médical ne termine aucune grâce', async () => {
  const h = await createGameHarness();
  h.game.state.flags.combatTutorialSeen = true;
  setNeeds(h, { hungerMinutes: 89, fatigueMinutes: 89 });
  h.game.startBattle(h.game.makeEnemy({ id: 'care_defeat_test', name: 'Écho d’essai', level: 2 }));
  const time = h.game.state.timeMinutes;
  h.game.resolveDefeat();
  assert.equal(h.game.state.map, 'city');
  assert.equal(h.game.state.partner.careMistakes, 1);
  assert.equal(h.game.state.timeMinutes, time + 240);
  assert.equal(h.game.state.partnerCare.hunger.minutes, 89);
  assert.equal(h.game.state.partnerCare.hunger.penalized, false);
  assert.equal(h.game.saveStore.load().state.partner.careMistakes, 1);
});

test('la renaissance volontaire réinitialise les demandes tout en gardant la ville et les formes découvertes', async () => {
  const h = await createGameHarness({ starter: 'aegis' });
  setNeeds(h, { hungerMinutes: 90, fatigueMinutes: 90, penalized: true });
  h.game.state.partner.ageDays = 10;
  h.game.state.partner.careMistakes = 3;
  h.game.state.partner.evolutions.push('ironhide');
  h.game.state.recruited.push('brakk');
  h.game.confirmRebirth();
  assert.equal(h.game.state.partner.rebirths, 1);
  assert.equal(h.game.state.partner.careMistakes, 0);
  assert.deepEqual(plain(h.game.state.partnerCare), normalizeCareState());
  assert.ok(h.game.state.partner.evolutions.includes('ironhide'));
  assert.ok(h.game.state.recruited.includes('brakk'));
  assert.deepEqual(plain(h.game.saveStore.load().state.partnerCare), normalizeCareState());
});

test('les sauvegardes anciennes sans soins migrent et les champs étrangers sont éliminés', async () => {
  const h = await createGameHarness();
  const legacy = JSON.parse(h.game.exportSave('json'));
  delete legacy.partnerCare;
  delete legacy.arenaCups;
  legacy.partner.hunger = 95;
  legacy.partner.fatigue = 95;
  assert.equal(h.game.importSave(JSON.stringify(legacy)), true);
  assert.deepEqual(plain(h.game.state.partnerCare), normalizeCareState());
  assert.equal(h.game.validateMigratedSave(h.game.state), true);
  h.game.advanceTime(1);
  assert.equal(h.game.state.partner.careMistakes, 0);
  const extended = JSON.parse(h.game.exportSave('json'));
  extended.partnerCare = { hunger: { minutes: -5, penalized: 'yes', injected: 10 }, fatigue: { minutes: 1e300, penalized: false }, unknown: true };
  assert.equal(h.game.importSave(JSON.stringify(extended)), true);
  assert.deepEqual(plain(h.game.state.partnerCare), {
    hunger: { minutes: 0, penalized: false }, fatigue: { minutes: 90, penalized: false },
  });
  assert.equal(h.game.saveGame(false), true);
});

test('le guide des quatre voies réutilise exactement les scores et la décision du moteur', async () => {
  const h = await createGameHarness();
  const initial = h.game.state.partner;
  const builds = [
    { ...initial, level: 5 },
    { ...initial, formId: 'ironhide', level: 10, guard: 70, power: 25, spirit: 20, speed: 20, discipline: 85 },
    { ...initial, power: 30, guard: 30, spirit: 30, speed: 30, bond: 95, discipline: 65, morale: 95, hunger: 0, fatigue: 0 },
  ];
  for (const candidate of builds) {
    const snapshot = JSON.stringify(candidate);
    const expected = evaluateEvolution(candidate);
    const guide = getEvolutionGuide(candidate);
    assert.equal(guide.routes.length, 4);
    assert.equal(guide.routes.filter(({ dominant }) => dominant).length, 1);
    assert.equal(guide.routes.find(({ dominant }) => dominant).id, expected.pathId);
    for (const route of guide.routes) {
      assert.equal(route.score, expected.scores[route.id]);
      assert.ok(route.advice.length > 10);
      assert.ok(route.contributions.length > 0);
    }
    assert.equal(guide.routes.find(({ id }) => id === 'concord').concord.penalty, expected.concordPenalty);
    assert.equal(JSON.stringify(candidate), snapshot);
  }
  assert.deepEqual(getEvolutionGuide({ ...initial, formId: 'dreadmaw' }).routes, []);
});

test('l’interface révèle la tendance et masque les formes alternatives encore inconnues', async () => {
  const h = await createGameHarness();
  const html = h.game.renderEvolutionGuide();
  const guide = getEvolutionGuide(h.game.state.partner);
  assert.equal((html.match(/class="data-card evolution-route/g) || []).length, 4);
  assert.equal((html.match(/Forme à découvrir/g) || []).length, 3);
  assert.match(html, /ce sont des affinités, pas des probabilités/);
  const names = {
    riftclaw: 'GRIFFE-FAILLE', ironhide: 'CUIRASSE ABYSSALE',
    veilwing: 'PHALÈNE ORACLE', nexusfox: 'RENARD DU NEXUS',
  };
  const hidden = guide.routes.find(({ dominant }) => !dominant);
  assert.ok(!html.includes(names[hidden.targetFormId]));
  h.game.state.partner.evolutions.push(hidden.targetFormId);
  const revealed = h.game.renderEvolutionGuide();
  assert.ok(revealed.includes(names[hidden.targetFormId]));
  assert.equal((revealed.match(/Forme à découvrir/g) || []).length, 2);
  h.game.state.partner.formId = 'dreadmaw';
  assert.equal(h.game.renderEvolutionGuide(), '');
});
