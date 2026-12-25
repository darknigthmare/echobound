/*
 * Corps du partenaire : poids et âges de la vie. Le poids vient des repas et de l'effort ;
 * il infléchit l'évolution sans jamais bloquer une forme. Aucun hasard, aucun DOM.
 */
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const IDEAL = Object.freeze({ 1: 16, 2: 26, 3: 40 });
export const WEIGHT_LIMITS = Object.freeze({ min: 6, max: 90 });
export const getIdealWeight = (stage) => IDEAL[stage] || IDEAL[1];
export const MEAL_WEIGHT = Object.freeze({ ration: 2, lumeroot: 2, glintfish: 1, verdapple: 1, paleshroom: 1, emberfig: 1 });
export const EFFORT = Object.freeze({ battle: -.5, training: -1.5 });

export function shiftWeight(partner, amount) {
  partner.weight = clamp(partner.weight + amount, WEIGHT_LIMITS.min, WEIGHT_LIMITS.max);
}

/** Gabarit relatif à la forme : c'est l'écart qui compte, pas la valeur brute. */
export function getBuild(weight, stage) {
  const ratio = weight / getIdealWeight(stage);
  if (ratio < .75) return { id: 'light', ratio, name: 'SVELTE', text: 'Attire les voies de la Faille et du Voile. La faim revient plus vite après un combat.' };
  if (ratio > 1.3) return { id: 'heavy', ratio, name: 'MASSIF', text: 'Attire la voie du Rempart. Les combats le fatiguent davantage.' };
  return { id: 'balanced', ratio, name: 'ÉQUILIBRÉ', text: 'Aucune voie n’est favorisée par son gabarit.' };
}

/** Influence bornée sur les quatre voies ; nulle au poids idéal. */
export function getWeightAffinity(weight, stage) {
  if (!Number.isFinite(weight)) return null;
  const gap = weight / getIdealWeight(stage) - 1;
  const light = clamp((-gap - .1) / .3, 0, 1); const heavy = clamp((gap - .1) / .5, 0, 1);
  return { feral: light * 4, oracle: light * 4, aegis: heavy * 7 };
}

const AGES = Object.freeze([
  { id: 'youth', from: 0, name: 'JEUNESSE', text: 'Il découvre le monde à travers toi.' },
  { id: 'vigour', from: 4, name: 'VIGUEUR', text: 'Son corps répond à chaque effort.' },
  { id: 'maturity', from: 10, name: 'MATURITÉ', text: 'Une renaissance transmettrait déjà une part de sa force.' },
  { id: 'dusk', from: 20, name: 'CRÉPUSCULE', text: 'Il se fatigue plus vite, mais n’a jamais eu autant à transmettre.' },
]);
export const getLifeAge = (days) => AGES.findLast(({ from }) => days >= from) || AGES[0];
/** Part des aptitudes transmise à la renaissance : 28 % à dix jours, 40 % au plus. */
export const getInheritance = (days) => clamp(.28 + (days - 10) * .01, .28, .4);

/** Robe pâlie au crépuscule. Reste en #rrggbb, seul format lu par la palette des créatures. */
export const getCoat = (color, days) => (getLifeAge(days).id !== 'dusk' ? color
  : `#${[1, 3, 5].map((at) => { const channel = parseInt(color.slice(at, at + 2), 16); return Math.round(channel + (255 - channel) * .28).toString(16).padStart(2, '0'); }).join('')}`);
