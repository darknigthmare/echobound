/*
 * Formes secrètes : quatre fins de croissance hors des quatre voies, choisies par la vie menée
 * (gabarit, âge, répertoire, heure). Elles s'ajoutent aux onze formes sans en retirer aucune.
 */
import { getBuild } from './partner-body.js';

const form = (data) => Object.freeze({ ...data, stage: 3, gift: Object.freeze(data.gift), profile: Object.freeze({ formName: data.name, technique: data.technique, stage: 3, cost: 24, guardPierce: .2, criticalBonus: .06, syncGain: 26, ...data.profile, effect: Object.freeze(data.profile.effect) }) });

/** Ordre de priorité : de la vie la plus exigeante à la plus simple. */
export const SECRET_FORMS = Object.freeze({
  suncarapace: form({
    name: 'SCARABÉE DU ZÉNITH', style: 'scarab', color: '#ffc65c', technique: 'Midi Perpétuel',
    hint: 'Un corps équilibré, un lien d’au moins 85 et quatorze techniques apprises.',
    gift: { power: 4, guard: 4, spirit: 4, speed: 4 },
    profile: { scaling: 'hybrid', damageMultiplier: 2.04, unisonVariant: 'nexus', effect: { id: 'endless_noon', breaksEnemyGuard: true, grantsGuard: true } },
    test: ({ build, bond, techniques }) => build === 'balanced' && bond >= 85 && techniques >= 14,
  }),
  tidewyrm: form({
    name: 'VOUIVRE DES SEUILS', style: 'serpent', color: '#6fd8cc', technique: 'Mue des Deux Rives',
    hint: 'Un corps svelte qui a déjà copié cinq techniques.',
    gift: { power: 6, speed: 10 },
    profile: { scaling: 'power', damageMultiplier: 2.02, criticalBonus: .12, unisonVariant: 'assault', effect: { id: 'twin_shore_moult', lifeSteal: .12, bonusSync: 6 } },
    test: ({ build, techniques }) => build === 'light' && techniques >= 5,
  }),
  elderbloom: form({
    name: 'DOYEN DES MOUSSES', style: 'fungus', color: '#c9e08a', technique: 'Automne Sans Fin',
    hint: 'Un corps massif, nourri sans hâte pendant douze jours au moins.',
    gift: { guard: 10, maxHp: 36 },
    profile: { scaling: 'guard', damageMultiplier: 1.88, unisonVariant: 'bastion', effect: { id: 'endless_autumn', healMaxHpRatio: .08, enemyPowerMultiplier: .92 } },
    test: ({ build, age }) => build === 'heavy' && age >= 12,
  }),
  nightwarden: form({
    name: 'VEILLEUR SANS AUBE', style: 'wraith', color: '#a9b4ff', technique: 'Dernière Veille',
    hint: 'Douze jours de vie, puis une victoire remportée en pleine nuit.',
    gift: { spirit: 10, maxMp: 28 },
    profile: { scaling: 'spirit', damageMultiplier: 1.98, unisonVariant: 'oracle', effect: { id: 'last_watch', threshold: .4, damageMultiplier: 1.18, mpRestore: 8 } },
    test: ({ age, night }) => night && age >= 12,
  }),
});
export const SECRET_FORM_IDS = Object.freeze(Object.keys(SECRET_FORMS));

/** Forme secrète qui attend un partenaire de stade 2, sinon null. Ne regarde pas le niveau. */
export function findSecretForm(partner, techniques, night) {
  const life = { build: getBuild(partner.weight, 2).id, age: partner.ageDays, bond: partner.bond, techniques, night };
  return SECRET_FORM_IDS.find((id) => SECRET_FORMS[id].test(life)) || null;
}
