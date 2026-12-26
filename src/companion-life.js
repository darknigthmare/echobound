/*
 * Vie quotidienne du partenaire : repas préférés, trop-plein d'écho, dissonance et paroles.
 * Règles pures en minutes de jeu ; aucune horloge, aucun hasard, aucun DOM.
 */
import { normalizeTechniques } from './techniques.js';
import { normalizeForage } from './foraging.js';
import { normalizeRift } from './deep-rift.js';
import { normalizeGuide } from './first-steps.js';
import { normalizeQuests } from './resident-quests.js';
import { normalizeDistrict } from './district-wishes.js';
import { normalizeWardrobe } from './wardrobe.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const number = (value, min, max) => (Number.isFinite(value) ? clamp(value, min, max) : min);

/** Faim retirée, et familles de formes qui en raffolent. */
export const FOODS = Object.freeze({
  ration: { hunger: 35, morale: 4, styles: [] },
  lumeroot: { hunger: 22, morale: 2, styles: ['shell', 'titan'] },
  verdapple: { hunger: 22, morale: 2, styles: ['wing', 'seraph'] },
  paleshroom: { hunger: 22, morale: 2, styles: ['mystic', 'sovereign', 'wraith'] },
  glintfish: { hunger: 30, morale: 3, styles: ['feral', 'dread', 'serpent'] },
  emberfig: { hunger: 18, morale: 3, fatigue: 14, styles: ['scarab', 'fungus'] },
});
export const favouriteFood = (style) => Object.keys(FOODS).find((id) => FOODS[id].styles.includes(style)) || null;

/** Occasions de parler au partenaire : la bonne parole dépend de ce qui vient d'arriver. */
export const MOMENTS = Object.freeze({
  triumph: { answer: 'praise', text: 'Il vient de gagner et guette ta réaction.' },
  treat: { answer: 'praise', text: 'Il savoure encore son plat préféré.' },
  relief: { answer: 'praise', text: 'Il a attendu le bon endroit, comme tu le lui as appris.' },
  defiance: { answer: 'scold', text: 'Il a ignoré un ordre pendant le combat.' },
  accident: { answer: 'scold', text: 'Son trop-plein a débordé au mauvais endroit.' },
});
export const CHARGE = Object.freeze({ perMinute: .018, perMeal: 24, warning: 70 });
const TALK_COOLDOWN = 60;

/** `veteran` : partie commencée avant l'existence des premiers pas, inutile de les imposer. */
export function normalizeCompanion(raw, { veteran = false } = {}) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const life = source.life && typeof source.life === 'object' ? source.life : {};
  const quests = normalizeQuests(source.quests);
  return {
    life: {
      charge: number(life.charge, 0, 100),
      dissonant: life.dissonant === true,
      moment: typeof life.moment === 'string' && Object.hasOwn(MOMENTS, life.moment) ? life.moment : null,
      quietUntil: number(life.quietUntil, 0, 1_000_000_000),
    },
    techniques: normalizeTechniques(source.techniques),
    forage: normalizeForage(source.forage),
    rift: normalizeRift(source.rift),
    quests,
    district: normalizeDistrict(source.district, quests.done),
    wardrobe: normalizeWardrobe(source.wardrobe),
    guide: normalizeGuide(source.guide || { off: veteran }),
  };
}

const shift = (partner, changes) => {
  for (const [key, amount] of Object.entries(changes)) partner[key] = clamp(partner[key] + amount, 0, 100);
};

/** Renvoie null si le partenaire refuse, sinon { favourite }. */
export function eat(partner, life, foodId, style) {
  const food = FOODS[foodId];
  if (partner.hunger < 8) return null;
  const favourite = food.styles.includes(style);
  shift(partner, { hunger: -food.hunger, morale: food.morale + (favourite ? 8 : 0), bond: favourite ? 2 : 0, fatigue: -(food.fatigue || 0) });
  life.charge = Math.min(99, life.charge + CHARGE.perMeal);
  if (favourite) life.moment = 'treat';
  return { favourite };
}

/** Fait monter le trop-plein. Renvoie vrai si le partenaire n'a pas pu se retenir. */
export function advanceLife(partner, life, minutes, resting = false) {
  if (resting) return false;
  life.charge += minutes * CHARGE.perMinute;
  if (life.charge < 100) return false;
  life.charge = 0; life.moment = 'accident';
  shift(partner, { morale: -5 });
  return true;
}

/** `proper` : cité ou sanctuaire. Ailleurs, le geste soulage mais relâche la discipline. */
export function relieve(partner, life, proper) {
  if (life.charge < 35) return false;
  life.charge = 0;
  if (proper) { life.moment = 'relief'; shift(partner, { discipline: 1 }); } else shift(partner, { discipline: -2 });
  return true;
}

/** `tone` : praise ou scold. Une parole juste renforce ; une parole déplacée trouble. */
export function talk(partner, life, tone, minutes) {
  const moment = MOMENTS[life.moment];
  if (!moment && minutes < life.quietUntil) return { kind: 'quiet' };
  life.quietUntil = Math.min(1_000_000_000, minutes + TALK_COOLDOWN);
  const right = moment?.answer === tone;
  life.moment = null;
  if (tone === 'praise') shift(partner, right ? { bond: 3, morale: 5 } : { morale: 2, discipline: moment ? -3 : -.5 });
  else shift(partner, right ? { discipline: 5, morale: -2 } : { bond: -2, morale: -6 });
  return { kind: right ? 'right' : moment ? 'wrong' : 'idle' };
}

export const isLate = (minutes) => { const hour = (minutes / 60) % 24; return hour >= 22 || hour < 5; };

/** Pictogramme affiché au-dessus du partenaire : le besoin le plus pressant d'abord. */
export function getMood(partner, life, minutes) {
  if (life.dissonant) return { id: 'ill', text: 'Dissonance : sommeil au Cœur, clinique ou gel de réparation.' };
  if (life.charge >= CHARGE.warning) return { id: 'charge', text: 'Trop-plein d’écho : accompagne-le en cité ou près d’un sanctuaire.' };
  if (partner.hunger >= 55) return { id: 'hungry', text: 'Il a faim.' };
  if (partner.fatigue >= 58) return { id: 'tired', text: 'Il est fatigué.' };
  if (life.moment) return { id: MOMENTS[life.moment].answer === 'praise' ? 'proud' : 'guilty', text: MOMENTS[life.moment].text };
  if (isLate(minutes)) return { id: 'sleepy', text: 'Il est tard : dormir maintenant renforce sa discipline.' };
  if (partner.morale >= 82) return { id: 'happy', text: 'Il se sent bien.' };
  return null;
}

const canonical = (value) => (Array.isArray(value) ? value.map(canonical)
  : value && typeof value === 'object' ? Object.keys(value).sort().map((key) => [key, canonical(value[key])]) : value);
/** Schéma fermé : l'ordre des clés est indifférent, tout champ inconnu ou hors limites est refusé. */
export const isCompanionState = (value) => JSON.stringify(canonical(value)) === JSON.stringify(canonical(normalizeCompanion(value)));
