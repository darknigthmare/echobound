/*
 * Épreuve de rythme commune à la pêche et à l'entraînement : trois passages d'un curseur.
 * Elle n'est jamais obligatoire ; « sans rythme » donne le résultat de base.
 */
const ZONES = [.62, .38, .72, .3, .55];

export function createTrial({ rounds = 3, seed = 0, speed = .85 } = {}) {
  return { rounds, seed, speed, round: 0, cursor: 0, direction: 1, hits: 0, last: null, pause: .45, done: false, zone: ZONES[seed % ZONES.length], width: .17 };
}

export function updateTrial(trial, dt) {
  if (trial.done) return;
  if (trial.pause > 0) { trial.pause -= dt; return; }
  trial.cursor += dt * trial.speed * trial.direction;
  if (trial.cursor >= 1) { trial.cursor = 1; trial.direction = -1; } else if (trial.cursor <= 0) { trial.cursor = 0; trial.direction = 1; }
}

/** Renvoie hit, miss, ou null si l'appui arrive pendant l'intervalle. */
export function pressTrial(trial) {
  if (trial.done || trial.pause > 0) return null;
  trial.last = Math.abs(trial.cursor - trial.zone) <= trial.width / 2 + .012 ? 'hit' : 'miss';
  if (trial.last === 'hit') trial.hits += 1;
  trial.round += 1; trial.pause = .5;
  if (trial.round >= trial.rounds) trial.done = true;
  else {
    trial.zone = ZONES[(trial.seed + trial.round) % ZONES.length]; trial.speed *= 1.14; trial.width *= .92;
    trial.cursor = 0; trial.direction = 1;
  }
  return trial.last;
}
