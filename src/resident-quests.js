/*
 * Demandes des habitants : une promesse par recrue, qui fait jouer la cueillette, la pêche,
 * les Errants, le répertoire ou la Faille. Seules les demandes acceptées et tenues sont enregistrées.
 */
import { WANDERERS } from './wanderers.js';

const quest = (id, title, ask, goal, thanks, credits, items) => Object.freeze({ id, title, ask, goal: Object.freeze(goal), thanks, reward: Object.freeze({ credits, items: Object.freeze(items) }) });
const bring = (items, text) => ({ items: Object.freeze(items), text });
const reach = (target, count, text) => ({ target, count, text });

export const RESIDENT_QUESTS = Object.freeze({
  brakk: quest('brakk', 'La soupe du forgeron', 'Ma forge est chaude et mon ventre est vide. Trois Racines-lueur, terre comprise. Je cuisine comme je frappe : longtemps.', bring({ lumeroot: 3 }, 'Rapporter 3 Racines-lueur (cueillette en cité et dans les Friches)'), 'Hm. Elle est ratée. Assieds-toi, on va la finir à deux.', 60, { scrap: 3 }),
  mnemo: quest('mnemo', 'Des visages à nommer', 'Mes registres contiennent des noms sans visage. Affronte huit patrouilles différentes et raconte-moi comment elles se tiennent.', reach((s) => s.patrolVictories.length, 8, 'Vaincre 8 patrouilles différentes'), 'Huit entrées complètes. J’ai laissé une ligne blanche à la fin, pour toi.', 80, { ether: 2 }),
  pylon: quest('pylon', 'La carte qui respire', 'Mes anneaux tournent, mais ils visent des lieux dont je doute. Marche jusqu’à neuf lieux connus et je recalerai le réseau.', reach((s) => s.discoveredSectors.length, 9, 'Découvrir 9 lieux, cité comprise'), 'Correspondances rétablies. Je sens de nouveau le vent entre deux portes.', 70, { stimulant: 2 }),
  mycella: quest('mycella', 'Semer sans promettre', 'La Ruche porte encore des fruits. Trois Baies de Verdance, pas davantage : on ne vide jamais une branche.', bring({ verdapple: 3 }, 'Rapporter 3 Baies de Verdance (cueillette dans la Bio-Ruche)'), 'Elles germent déjà. Dans un cycle, quelqu’un mangera à ton ombre.', 60, { spore: 4 }),
  vespera: quest('vespera', 'Le bouillon des veilleurs', 'Mes patients dorment mal. Deux Poissons-verre et je leur fais un bouillon qui éclaire de l’intérieur.', bring({ glintfish: 2 }, 'Rapporter 2 Poissons-verre (pêche)'), 'Ils ont dormi. J’avais oublié le bruit de douze respirations calmes.', 60, { medgel: 3 }),
  skarn: quest('skarn', 'Apprends-moi trois gestes', 'Ton partenaire copie ses adversaires, on me l’a dit. Qu’il maîtrise trois techniques, et je l’appellerai combattant.', reach((s) => s.companion.techniques.known.length, 3, 'Apprendre 3 techniques auprès des Échos'), 'Trois gestes, trois ennemis respectés. Voilà un vrai palmarès.', 90, { coreSeed: 1 }),
  bellgrave: quest('bellgrave', 'Quatre fois la cloche', 'Un coup juste s’entend. Quatre séances au dojo, et tu entendras aussi le silence qui le précède.', reach((s) => s.trainingLevel, 4, 'Terminer 4 séances au dojo'), 'Tu n’écoutes plus la cloche. Tu l’attends. C’est ce que je voulais.', 60, { stimulant: 3 }),
  masks: quest('masks', 'Ceux qui n’ont pas d’heure', 'Des Errants passent quand personne ne regarde. Nous en voulons deux au tableau. L’un de nous n’y croit pas.', reach((s) => WANDERERS.filter(({ id }) => s.wins[id] > 0).length, 2, 'Vaincre 2 Errants différents (heures dans le Codex)'), 'Tu les as vus. Nous avons donc tort et raison, comme d’habitude.', 90, { incense: 2 }),
  nacre: quest('nacre', 'La table des quatre routes', 'Je voudrais un repas où chaque région ait sa place. Une Racine-lueur, une Baie de Verdance, une Morille pâle. Le reste, c’est nous.', bring({ lumeroot: 1, verdapple: 1, paleshroom: 1 }, 'Rapporter une Racine-lueur, une Baie de Verdance et une Morille pâle'), 'Regarde-les manger. Personne ne demande d’où vient l’autre.', 80, { bivouac: 1 }),
  coiljack: quest('coiljack', 'Marchandise vivante', 'Un aquarium, au milieu du bazar ! Il me faut quatre espèces différentes. Je paie en crédits et en gratitude, surtout en crédits.', reach((s) => Object.keys(s.companion.forage.fish).length, 4, 'Pêcher 4 espèces différentes'), 'Les clients entrent pour les poissons et repartent avec des caisses. Je t’adore.', 200, {}),
  rook: quest('rook', 'Trois paliers plus bas', 'La Faille profonde n’a pas de carte. Descends au troisième palier et reviens me dire ce que tu as entendu.', reach((s) => s.companion.rift.best, 3, 'Franchir le palier 3 de la Faille profonde'), 'Tu es revenu. C’est la seule donnée qui m’importait.', 90, { bivouac: 2 }),
  khepri: quest('khepri', 'Le roi sans royaume', 'Un Régent de Cuivre revendique les moulins à la nuit tombée. Je ne peux quitter le sceau. Va lui dire que la ville a déjà un cœur.', reach((s) => (s.wins.wander_foundry_crown > 0 ? 1 : 0), 1, 'Vaincre le Régent de Cuivre aux moulins, entre 20 h et 3 h'), 'Il s’est incliné ? Alors une couronne de moins pèse sur cette ville.', 150, { coreSeed: 1 }),
});
export const QUEST_IDS = Object.freeze(Object.keys(RESIDENT_QUESTS));

const known = (ids) => QUEST_IDS.filter((id) => Array.isArray(ids) && ids.includes(id));
export function normalizeQuests(raw) {
  const done = known(raw?.done);
  return { accepted: known(raw?.accepted).filter((id) => !done.includes(id)), done };
}

/** Avancement d'un objectif : objets possédés, ou compteur lu dans la partie. */
export function getGoalProgress(goal, state) {
  const parts = goal.items
    ? Object.entries(goal.items).map(([item, count]) => [Math.min(count, state.inventory[item] || 0), count])
    : [[Math.min(goal.count, goal.target(state)), goal.count]];
  return { have: parts.reduce((sum, [value]) => sum + value, 0), total: parts.reduce((sum, [, value]) => sum + value, 0) };
}

/** Retire les objets demandés et verse la récompense. */
export function payGoal(goal, reward, state, limit) {
  for (const [item, count] of Object.entries(goal.items || {})) state.inventory[item] -= count;
  state.credits = Math.min(limit, state.credits + reward.credits);
  for (const [item, count] of Object.entries(reward.items)) state.inventory[item] = Math.min(limit, (state.inventory[item] || 0) + count);
}

/** status : absent, available, active, ready ou done. */
export function getQuestStatus(id, state) {
  const { accepted, done } = state.companion.quests; const { have, total } = getGoalProgress(RESIDENT_QUESTS[id].goal, state);
  const status = done.includes(id) ? 'done' : !state.recruited.includes(id) ? 'absent' : !accepted.includes(id) ? 'available' : have >= total ? 'ready' : 'active';
  return { status, have, total };
}

export function acceptQuest(id, state) {
  if (getQuestStatus(id, state).status !== 'available') return false;
  state.companion.quests.accepted.push(id);
  return true;
}

/** Clôt la demande une seule fois, ou ne change rien. */
export function completeQuest(id, state, limit) {
  if (getQuestStatus(id, state).status !== 'ready') return false;
  const { goal, reward } = RESIDENT_QUESTS[id]; const { quests } = state.companion;
  payGoal(goal, reward, state, limit);
  quests.accepted.splice(quests.accepted.indexOf(id), 1); quests.done.push(id);
  quests.done.sort((a, b) => QUEST_IDS.indexOf(a) - QUEST_IDS.indexOf(b));
  return true;
}
