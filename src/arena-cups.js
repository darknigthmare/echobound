/**
 * Original, local arena cups for ECHObound.
 *
 * A saved active round is the NEXT opponent to fight. Save it before entering
 * combat; after a win, apply the returned state and purse in one transaction.
 * No reward, opponent statistics or completion flag is accepted from a save.
 * The player may leave the arena and care for their partner between rounds.
 */

const freeze = (value) => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.values(value).forEach(freeze);
  return Object.freeze(value);
};
const own = (value, key) => Boolean(value && Object.prototype.hasOwnProperty.call(value, key));
const record = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const integer = (value) => typeof value === 'number' && Number.isSafeInteger(value);

export const MAX_CUP_CLEARS = 1_000_000;
export const MAX_ROUND_TURNS = 100_000;

const opponent = (id, name, style, color, level, role, hint, modifiers, boss = false) => ({
  id, name, style, color, level, role, hint, boss,
  modifiers: { maxHp: 1, power: 1, guard: 1, spirit: 1, speed: 1, ...modifiers },
  // Keep the existing difficulty and New Cycle+ scaling supplied by makeEnemy.
  xpMultiplier: boss ? 0.35 : 0.65,
  creditMultiplier: boss ? 0.20 : 0.35,
});

export const ARENA_CUPS = freeze({
  echoes: {
    id: 'echoes', name: 'COUPE DES ÉCHOS', minLevel: 4, prerequisite: null,
    description: 'Lire les intentions de trois Échos : vitesse, esprit, puis puissance.',
    firstReward: { credits: 140, inventory: { medgel: 2 } },
    repeatReward: { credits: 65, inventory: {} },
    rounds: [
      opponent('cup_echoes_1', 'ÉCLAIREUR DE VERRE', 'wing', '#8de7ff', 4,
        'Vitesse', 'Une présence vive mais fragile : gardez vos soins pour la suite.',
        { maxHp: 0.85, guard: 0.85, speed: 1.25 }),
      opponent('cup_echoes_2', 'CHANTEUR CREUX', 'mystic', '#ba93ff', 5,
        'Esprit', 'Ses techniques portent plus loin que ses attaques physiques.',
        { power: 0.85, spirit: 1.25, guard: 0.9 }),
      opponent('cup_echoes_3', 'CROC DU SILENCE', 'feral', '#ff7fa8', 6,
        'Puissance', 'Le dernier duel favorise la garde et les encouragements.',
        { maxHp: 0.9, power: 1.1, spirit: 0.85 }, true),
    ],
  },
  carapaces: {
    id: 'carapaces', name: 'COUPE DES CARAPACES', minLevel: 7, prerequisite: 'echoes',
    description: 'Trouver une ouverture dans trois défenses très différentes.',
    firstReward: { credits: 230, inventory: { ether: 2, scrap: 1 } },
    repeatReward: { credits: 100, inventory: {} },
    rounds: [
      opponent('cup_carapaces_1', 'GARDE DES SCORIES', 'scarab', '#ffb75e', 7,
        'Défense', 'Sa garde est lourde ; une technique d’esprit peut ouvrir le duel.',
        { guard: 1.3, spirit: 0.85, speed: 0.85 }),
      opponent('cup_carapaces_2', 'PORTEUR DE RONCES', 'shell', '#72efb1', 8,
        'Endurance', 'Réserves profondes, coups modérés : gérez vos PE.',
        { maxHp: 1.25, power: 0.9, spirit: 0.9 }),
      opponent('cup_carapaces_3', 'BASTION ERRANT', 'titan', '#d2bd84', 9,
        'Rempart', 'Accumulez l’Unisson pour traverser sa défense.',
        { guard: 1.2, speed: 0.8, spirit: 0.9 }, true),
    ],
  },
  unison: {
    id: 'unison', name: 'COUPE DE L’UNISSON', minLevel: 10, prerequisite: 'carapaces',
    description: 'Accorder le lien face aux derniers champions de l’Arène chitineuse.',
    firstReward: { credits: 360, inventory: { coreSeed: 1 } },
    repeatReward: { credits: 150, inventory: {} },
    rounds: [
      opponent('cup_unison_1', 'FAUCHEUR DU SEUIL', 'dread', '#ff6d96', 10,
        'Assaut', 'Ses frappes sont puissantes, ses réserves plus courtes.',
        { maxHp: 0.9, power: 1.2, guard: 0.85, speed: 1.1 }),
      opponent('cup_unison_2', 'VEILLEUR DES CHŒURS', 'seraph', '#c5a2ff', 11,
        'Esprit', 'Préservez votre garde pour les techniques du Veilleur.',
        { spirit: 1.3, power: 0.85, guard: 0.9 }),
      opponent('cup_unison_3', 'ARBITRE DU NEXUS', 'sovereign', '#8de7ff', 12,
        'Équilibre', 'Une épreuve complète : soins, ordre, encouragement et Unisson.',
        { maxHp: 1.05, power: 1.05, spirit: 1.05 }, true),
    ],
  },
});

export const ARENA_CUP_IDS = freeze(Object.keys(ARENA_CUPS));
const cupFor = (id) => typeof id === 'string' && own(ARENA_CUPS, id) ? ARENA_CUPS[id] : null;

/** Closed save schema. Invalid active runs are abandoned, never completed. */
export function normalizeArenaCupState(raw = {}) {
  const source = record(raw) ? raw : {};
  const completed = {};
  const sourceCompleted = record(source.completed) ? source.completed : {};
  for (const id of ARENA_CUP_IDS) {
    if (!own(sourceCompleted, id)) continue;
    const entry = sourceCompleted[id];
    const cup = ARENA_CUPS[id];
    if (!record(entry) || !integer(entry.clears) || entry.clears < 1) continue;
    if (cup.prerequisite && !completed[cup.prerequisite]) continue;
    const bestTurns = integer(entry.bestTurns)
      && entry.bestTurns >= cup.rounds.length
      && entry.bestTurns <= cup.rounds.length * MAX_ROUND_TURNS
      ? entry.bestTurns : null;
    completed[id] = { clears: Math.min(MAX_CUP_CLEARS, entry.clears), bestTurns };
  }

  let active = null;
  const candidate = source.active;
  const cup = record(candidate) ? cupFor(candidate.cupId) : null;
  if (cup
    && (!cup.prerequisite || completed[cup.prerequisite])
    && integer(candidate.round)
    && candidate.round >= 0
    && candidate.round < cup.rounds.length
    && integer(candidate.totalTurns)
    && candidate.totalTurns >= candidate.round
    && candidate.totalTurns <= candidate.round * MAX_ROUND_TURNS) {
    active = { cupId: cup.id, round: candidate.round, totalTurns: candidate.totalTurns };
  }
  return { active, completed };
}

/** Strict validation for the already-normalized game state. */
export function isArenaCupState(value) {
  if (!record(value) || Object.keys(value).length !== 2
    || !own(value, 'active') || !own(value, 'completed') || !record(value.completed)) return false;
  const normalized = normalizeArenaCupState(value);
  const ids = Object.keys(value.completed);
  if (ids.length !== Object.keys(normalized.completed).length) return false;
  for (const id of ids) {
    const entry = value.completed[id];
    const expected = normalized.completed[id];
    if (!expected || !record(entry) || Object.keys(entry).length !== 2
      || !own(entry, 'clears') || !own(entry, 'bestTurns')
      || entry.clears !== expected.clears || entry.bestTurns !== expected.bestTurns) return false;
  }
  if (value.active === null) return true;
  return record(value.active) && normalized.active !== null
    && Object.keys(value.active).length === 3
    && ['cupId', 'round', 'totalTurns'].every((key) => own(value.active, key)
      && value.active[key] === normalized.active[key]);
}

/** Level and previous-cup gates; recruiting Skarn remains a runtime concern. */
export function getCupAvailability(cupId, partner = {}, progress = {}) {
  const cup = cupFor(cupId);
  const state = normalizeArenaCupState(progress);
  if (!cup) return { available: false, reason: 'unknown-cup', message: 'Coupe inconnue.', cup: null };
  if (state.active) {
    const sameCup = state.active.cupId === cupId;
    return {
      available: false,
      reason: sameCup ? 'already-active' : 'another-cup-active',
      message: sameCup ? 'Cette coupe est déjà engagée ; reprenez la prochaine manche.'
        : 'Terminez ou abandonnez la coupe en cours.',
      cup,
    };
  }
  const level = typeof partner?.level === 'number' && Number.isFinite(partner.level) ? partner.level : 0;
  if (level < cup.minLevel) return {
    available: false, reason: 'level-required', message: `Niveau ${cup.minLevel} requis.`, cup,
  };
  if (cup.prerequisite && !state.completed[cup.prerequisite]) return {
    available: false, reason: 'previous-cup-required',
    message: `Remportez d’abord la ${ARENA_CUPS[cup.prerequisite].name.toLocaleLowerCase('fr-FR')}.`, cup,
  };
  return { available: true, reason: 'available', message: 'Trois manches. Soins possibles entre les combats.', cup };
}

/** Trusted descriptor, rebuilt from the next saved round rather than the save. */
export function getArenaCupOpponent(progress = {}) {
  const { active } = normalizeArenaCupState(progress);
  if (!active) return null;
  const cup = ARENA_CUPS[active.cupId];
  const spec = cup.rounds[active.round];
  return {
    ...spec,
    modifiers: { ...spec.modifiers },
    cupId: cup.id,
    round: active.round,
    roundCount: cup.rounds.length,
  };
}

/** Apply an opponent's identity to a difficulty/cycle-scaled makeEnemy result. */
export function applyArenaCupOpponent(baseEnemy, progress = {}) {
  const spec = getArenaCupOpponent(progress);
  if (!spec || !record(baseEnemy) || baseEnemy.id !== spec.id) return null;
  const enemy = { ...baseEnemy };
  for (const stat of ['maxHp', 'power', 'guard', 'spirit', 'speed']) {
    if (!Number.isFinite(enemy[stat]) || enemy[stat] < 0) return null;
    enemy[stat] = Math.max(1, Math.round(enemy[stat] * spec.modifiers[stat]));
  }
  enemy.hp = enemy.maxHp;
  enemy.xp = Number.isFinite(baseEnemy.xp) ? Math.max(0, Math.round(baseEnemy.xp * spec.xpMultiplier)) : 0;
  enemy.credits = Number.isFinite(baseEnemy.credits) ? Math.max(0, Math.round(baseEnemy.credits * spec.creditMultiplier)) : 0;
  enemy.arena = true;
  enemy.arenaCupId = spec.cupId;
  enemy.arenaCupRound = spec.round;
  enemy.boss = spec.boss;
  enemy.loot = null;
  enemy.patrolId = null;
  enemy.recruitId = null;
  enemy.final = false;
  return enemy;
}

export function startArenaCup(cupId, partner = {}, progress = {}) {
  const state = normalizeArenaCupState(progress);
  const availability = getCupAvailability(cupId, partner, state);
  if (!availability.available) return { ok: false, ...availability, state, enemy: null, round: null };
  state.active = { cupId, round: 0, totalTurns: 0 };
  return {
    ok: true, reason: 'started', state, cup: availability.cup,
    enemy: getArenaCupOpponent(state), round: 0,
  };
}

/**
 * A receipt must identify the exact scheduled opponent and round. Replaying a
 * receipt against the returned state fails. The caller grants the purse only
 * when completed is true, in the same save transaction as applying state.
 */
export function recordArenaCupWin(progress = {}, receipt = {}) {
  const state = normalizeArenaCupState(progress);
  const expected = getArenaCupOpponent(state);
  const rejected = (reason) => ({
    ok: false, reason, state, completed: false, firstClear: false, reward: null, enemy: expected,
  });
  if (!expected) return rejected('no-active-cup');
  if (!record(receipt)
    || receipt.cupId !== expected.cupId
    || receipt.round !== expected.round
    || receipt.enemyId !== expected.id) return rejected('wrong-opponent');
  if (!integer(receipt.turns) || receipt.turns < 1 || receipt.turns > MAX_ROUND_TURNS) return rejected('invalid-turns');

  const cup = ARENA_CUPS[expected.cupId];
  const totalTurns = state.active.totalTurns + receipt.turns;
  if (expected.round + 1 < cup.rounds.length) {
    state.active = { cupId: cup.id, round: expected.round + 1, totalTurns };
    return {
      ok: true, reason: 'round-won', state, completed: false, firstClear: false,
      reward: null, enemy: getArenaCupOpponent(state), cup, totalTurns,
    };
  }

  const previous = state.completed[cup.id];
  const firstClear = !previous;
  const bestTurns = previous?.bestTurns == null ? totalTurns : Math.min(previous.bestTurns, totalTurns);
  const newRecord = previous?.bestTurns == null || totalTurns < previous.bestTurns;
  state.completed[cup.id] = { clears: Math.min(MAX_CUP_CLEARS, (previous?.clears || 0) + 1), bestTurns };
  state.active = null;
  const reward = firstClear ? cup.firstReward : cup.repeatReward;
  return {
    ok: true, reason: 'cup-won', state, completed: true, firstClear,
    reward: { credits: reward.credits, inventory: { ...reward.inventory } },
    enemy: null, cup, totalTurns, bestTurns, newRecord,
  };
}

/** Defeat, voluntary withdrawal or New Cycle+ only cancels the active run. */
export function abandonArenaCup(progress = {}) {
  const state = normalizeArenaCupState(progress);
  state.active = null;
  return state;
}
