/*
 * Première heure : un seul conseil affiché à la fois, validé par le geste réel du joueur.
 * L'ordre est conseillé, jamais imposé ; une étape faite en avance est simplement sautée.
 */
const step = (id, text, key = '') => Object.freeze({ id, text, key });
export const FIRST_STEPS = Object.freeze([
  step('forage', 'Cueille la pousse lumineuse qui brille dans la cité'),
  step('feed', 'Nourris ton partenaire depuis ses soins', 'C'),
  step('victory', 'Passe la porte nord et remporte un combat'),
  step('praise', 'Félicite ton partenaire après sa victoire', 'C'),
  step('recruit', 'Convaincs Brakk-9 de rentrer à Nox Arca'),
  step('promise', 'Écoute la demande de Brakk-9 dans sa forge'),
  step('instinct', 'En combat, laisse-le agir seul avec INSTINCT', 'R'),
  step('fish', 'Pêche depuis le ponton des canaux'),
  step('sleep', 'Dors au Cœur, de préférence après 22 h'),
  step('codex', 'Ouvre le Codex et écoute la voix d’un Écho'),
]);
const IDS = FIRST_STEPS.map(({ id }) => id);

export const normalizeGuide = (raw) => ({ off: raw?.off === true, done: IDS.filter((id) => Array.isArray(raw?.done) && raw.done.includes(id)) });

export function getCurrentStep(guide) {
  if (guide.off) return null;
  const index = FIRST_STEPS.findIndex(({ id }) => !guide.done.includes(id));
  return index < 0 ? null : { ...FIRST_STEPS[index], number: FIRST_STEPS.filter(({ id }) => guide.done.includes(id)).length + 1, total: FIRST_STEPS.length };
}

/** Renvoie « step », « finished » au tout dernier geste, ou null si rien ne change. */
export function recordStep(guide, id) {
  if (guide.off || !IDS.includes(id) || guide.done.includes(id)) return null;
  guide.done.push(id); guide.done.sort((a, b) => IDS.indexOf(a) - IDS.indexOf(b));
  return getCurrentStep(guide) ? 'step' : 'finished';
}
