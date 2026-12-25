/*
 * Secondes demandes : chaque habitant propose deux avenirs pour son quartier. Le choix est
 * définitif, se voit devant son service et pèse sur toute la cité (refuge ou essor).
 */
import { normalizeEvents } from './city-events.js';
import { normalizeBonds } from './friendships.js';
import { QUEST_IDS, getGoalProgress, payGoal } from './resident-quests.js';

const option = (name, prop, thanks) => Object.freeze({ name, prop, thanks });
const wish = (title, ask, goal, refuge, essor) => Object.freeze({ title, ask, goal: Object.freeze(goal), refuge: option(...refuge), essor: option(...essor) });
const bring = (items, text) => ({ items: Object.freeze(items), text });
const reach = (target, count, text) => ({ target, count, text });

export const DISTRICT_WISHES = Object.freeze({
  brakk: wish('Ce que chauffe le feu', 'J’ai du feu pour deux ouvrages, pas du métal pour deux. Six Alliages, et tu me dis lequel.', bring({ scrap: 6 }, 'Rapporter 6 Alliages mémoriels'),
    ['Un four à pain partagé', 'brazier', 'On vient pour le pain et on reste pour le bruit.'], ['Une seconde enclume', 'crates', 'Deux enclumes. Enfin quelqu’un pour me répondre.']),
  mnemo: wish('Le toit des Archives', 'Seize visages, et mon toit restera vide jusque-là. Ensuite, il devra servir à quelqu’un.', reach((s) => s.patrolVictories.length, 16, 'Vaincre 16 patrouilles différentes'),
    ['Un banc de lecture', 'bench', 'Un enfant a lu à voix haute. J’ai archivé le silence qui a suivi.'], ['Une antenne à souvenirs', 'antenna', 'Je reçois des noms que je n’avais pas demandés. Merveilleux.']),
  pylon: wish('La place entre les portes', 'Quinze lieux reliés font une place. Une place appelle un usage.', reach((s) => s.discoveredSectors.length, 15, 'Découvrir 15 lieux, cité comprise'),
    ['Un jardin d’attente', 'garden', 'Les voyageurs ratent leur porte. Volontairement.'], ['Une allée de balises', 'lamps', 'Départs réguliers. Mes anneaux chantent juste.']),
  mycella: wish('La deuxième graine', 'Cinq Spores pour une seule fosse. Un arbre, ou de quoi en planter cent ailleurs.', bring({ spore: 5 }, 'Rapporter 5 Spores luminescentes'),
    ['Un arbre pour l’ombre', 'tree', 'Il est petit. Toi aussi, tu l’étais, le premier jour.'], ['Un étal de semences', 'stall', 'Elles partent dans des poches vers des terres que je ne verrai pas.']),
  vespera: wish('Après l’urgence', 'Deux Figues de braise calment les dernières fièvres. Ensuite, dis-moi ce qu’est une clinique sans malades.', bring({ emberfig: 2 }, 'Rapporter 2 Figues de braise (cueillette dans la Fonderie)'),
    ['Une source tiède', 'fountain', 'Ils viennent sans être blessés. C’est nouveau, et c’est bien.'], ['Une réserve d’urgence', 'crates', 'Pleine à craquer. J’espère n’y toucher jamais.']),
  skarn: wish('Autour du cercle', 'Six techniques ! On se bouscule pour te voir. Il faut de la place, ou du prestige.', reach((s) => s.companion.techniques.known.length, 6, 'Apprendre 6 techniques'),
    ['Des gradins pour tous', 'bench', 'Même les perdants restent regarder la suite.'], ['Les étendards du cercle', 'banner', 'Qu’ils claquent au vent ! On les verra depuis les Friches.']),
  bellgrave: wish('Le poids du bronze', 'Encore deux séances et ma vieille cloche sera libre. On peut la suspendre ou la fondre.', reach((s) => s.trainingLevel, 6, 'Terminer 6 séances au dojo'),
    ['La cloche du soir', 'bell', 'Elle ne sonne qu’une fois, pour dire que la journée suffit.'], ['Le lutteur de bronze', 'statue', 'Il ne rend pas les coups. C’est un bon professeur.']),
  masks: wish('Pour ceux qui passent', 'Trois Errants vus. Nous ne sommes plus d’accord : faut-il les accueillir ou les attendre ?', reach((s) => Object.keys(s.wins).filter((id) => id.startsWith('wander_') && s.wins[id] > 0).length, 3, 'Vaincre 3 Errants différents'),
    ['Des lanternes allumées', 'lamps', 'L’un d’eux s’est arrêté. Il n’a rien dit. Nous non plus.'], ['Le tableau des pistes', 'banner', 'Tout le monde veut signer. Même celui qui n’y croyait pas.']),
  nacre: wish('Une table plus longue', 'Quand ton lien atteindra quatre-vingts, tu sauras ce qui manque à ce foyer. Je te laisserai choisir.', reach((s) => Math.floor(s.partner.bond), 80, 'Atteindre 80 de lien avec ton partenaire'),
    ['Un jardin commun', 'garden', 'Personne ne sait qui l’arrose. Il est toujours arrosé.'], ['Une cuisine collective', 'brazier', 'Douze recettes, une seule marmite. On s’y fait.']),
  coiljack: wish('L’eau ou l’étal', 'Sept espèces de poissons ! Je peux ouvrir le bassin à tous. Ou vendre des billets. Les deux me tentent.', reach((s) => Object.keys(s.companion.forage.fish).length, 7, 'Pêcher 7 espèces différentes'),
    ['Un bassin public', 'fountain', 'Gratuit. Le mot me brûle la langue, mais regarde-les.'], ['Un second étal', 'stall', 'Deux étals, zéro concurrence. La perfection a une adresse.']),
  rook: wish('Le chemin du retour', 'Reviens du sixième palier. Ensuite, on marquera l’endroit où l’on revient.', reach((s) => s.companion.rift.best, 6, 'Franchir le palier 6 de la Faille profonde'),
    ['L’arbre des retours', 'tree', 'Un ruban par retour. Aucun pour les absents : on les attend.'], ['Un mât de liaison', 'antenna', 'Portée triplée. Personne ne descendra plus seul.']),
  khepri: wish('Ce que garde un gardien', 'Quatre Éclats au Cœur, et mon sceau devient inutile. Que reste-t-il à un gardien sans porte ?', reach((s) => ['wastes', 'hive', 'fog', 'foundry'].filter((id) => s.flags[`shard_${id}`]).length, 4, 'Rapporter les 4 Éclats au Cœur'),
    ['Un mémorial', 'statue', 'Leurs noms tiennent debout. Je peux enfin m’asseoir.'], ['La cloche d’alarme', 'bell', 'Je veille encore. Mais désormais, je veille avec vous.']),
});
export const DISTRICT_SIDES = Object.freeze({
  refuge: Object.freeze({ name: 'REFUGE', text: 'Chaque nuit au Cœur donne un peu plus de lien et creuse moins la faim.', reward: Object.freeze({ credits: 60, items: Object.freeze({ incense: 1 }) }) }),
  essor: Object.freeze({ name: 'ESSOR', text: 'Chaque victoire en expédition rapporte 1 % de crédits en plus.', reward: Object.freeze({ credits: 60, items: Object.freeze({ stimulant: 1 }) }) }),
});

export function normalizeDistrict(raw, questsDone) {
  const choices = {};
  for (const id of QUEST_IDS) if (questsDone.includes(id) && typeof raw?.choices?.[id] === 'string' && Object.hasOwn(DISTRICT_SIDES, raw.choices[id])) choices[id] = raw.choices[id];
  return { accepted: QUEST_IDS.filter((id) => questsDone.includes(id) && !choices[id] && Array.isArray(raw?.accepted) && raw.accepted.includes(id)), choices, events: normalizeEvents(raw?.events), bonds: normalizeBonds(raw?.bonds) };
}

/** status : absent tant que la première promesse n'est pas tenue, puis available, active, ready, done. */
export function getWishStatus(id, state) {
  const { quests, district } = state.companion; const { have, total } = getGoalProgress(DISTRICT_WISHES[id].goal, state);
  const status = district.choices[id] ? 'done' : !quests.done.includes(id) || !state.recruited.includes(id) ? 'absent' : !district.accepted.includes(id) ? 'available' : have >= total ? 'ready' : 'active';
  return { status, have, total, side: district.choices[id] || null };
}

export function acceptWish(id, state) {
  if (getWishStatus(id, state).status !== 'available') return false;
  state.companion.district.accepted.push(id);
  return true;
}

export function chooseDistrict(id, side, state, limit) {
  if (!Object.hasOwn(DISTRICT_SIDES, side) || getWishStatus(id, state).status !== 'ready') return false;
  const { district } = state.companion;
  payGoal(DISTRICT_WISHES[id].goal, DISTRICT_SIDES[side].reward, state, limit);
  district.accepted.splice(district.accepted.indexOf(id), 1); district.choices[id] = side;
  return true;
}

export function getDistrictBalance({ companion }) {
  const sides = Object.values(companion.district.choices); const refuge = sides.filter((side) => side === 'refuge').length;
  return { refuge, essor: sides.length - refuge };
}
