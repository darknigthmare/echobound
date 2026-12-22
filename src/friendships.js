/*
 * Amitiés de Nox Arca : quatorze histoires en trois épisodes. Le premier est la conversation
 * connue de la place ; les suivants se découvrent en écoutant les mêmes voisins un autre jour.
 */
import { getPairLines } from './city-life.js';

const story = (title, second, third, memory) => Object.freeze({ title, second, third, memory });
/** Répliques dans l'ordre de la clé : premier nom, puis second. */
export const FRIENDSHIPS = Object.freeze({
  brakk_mnemo: story('La fiche qui sent la suie', ['Tu as écrit « bruyant » sur ma fiche. Trois fois.', 'Une fois par enclume. J’ai laissé de la place pour une quatrième.'], ['Je t’ai forgé un sceau. Pour fermer les dossiers finis.', 'Je le garde pour le tien. Il ne servira donc jamais.'], 'Mnémo-0 garde sur son bureau un sceau de Brakk-9 dont personne ne se sert.'),
  brakk_vespera: story('Le compte des coups', ['Hier, aucun coup après minuit. Tes patients ont dormi ?', 'Tous sauf un. Il s’inquiétait de ne plus t’entendre.'], ['Alors je frapperai une fois, à minuit. Doucement.', 'Une fois. Je dirai que c’est le cœur de la ville.'], 'Un seul coup d’enclume sonne à minuit, et la clinique s’endort.'),
  pylon_mnemo: story('Quarante-trois', ['Quarante-deux villes. J’ai retrouvé le nom de la première.', 'Dis-le-moi lentement. Les noms anciens cassent quand on les presse.'], ['Grave aussi Nox Arca. Quarante-troisième desserte.', 'C’est fait. J’ai laissé la date d’arrêt en blanc.'], 'Quarante-trois villes sont gravées aux Archives ; la dernière n’a pas de date de fin.'),
  mycella_nacre: story('La porte entrouverte', ['Une de mes mousses a poussé sous ta porte.', 'Je l’ai contournée toute la semaine. Elle a l’air de tenir au seuil.'], ['Elle fleurit. Elle ne fleurit que là où l’on revient.', 'Alors nous n’aurons plus besoin de fermer.'], 'Une mousse en fleur empêche la porte du Foyer de se fermer.'),
  mycella_brakk: story('Cendres et racines', ['Ta cendre de mardi avait un goût de cuivre. Mes fougères en raffolent.', 'De cuivre ? C’était ma meilleure casserole.'], ['Je t’ai fait pousser un manche. Bois vivant, il se répare seul.', 'Un marteau qui cicatrise. Je ne vais plus oser le poser.'], 'Le marteau de Brakk-9 fait des feuilles au printemps.'),
  vespera_skarn: story('Trois entorses', ['Zéro entorse cette semaine. Tu es malade ?', 'J’ai fait balayer le sable. Ne le répète pas.'], ['Je serai au premier rang de ta finale. Sans ma trousse.', 'Garde la trousse. Mais assieds-toi quand même.'], 'Vespéra a sa place au premier rang de l’Arène, trousse sous le siège.'),
  skarn_bellgrave: story('Annoncer les débuts', ['Une finale sans gong, c’est une porte sans charnière.', 'Et si je sonnais au début ? Je n’ai jamais annoncé un début.'], ['Le public s’est levé avant même le premier coup.', 'J’ai sonné trop fort. Mes mains ne savaient pas la joie.'], 'Le gong de Bellgrave ouvre désormais les combats au lieu de les clore.'),
  masks_coiljack: story('Rumeur sur rumeur', ['Notre rumeur nous est revenue. Plus belle, et plus chère.', 'J’y ai ajouté un dragon. Les gens aiment les dragons.'], ['Le dragon est venu acheter une lanterne.', 'Je lui ai fait un prix. On ne contrarie pas une bonne histoire.'], 'Le Bazar vend une lanterne « comme celle du dragon », et personne ne demande lequel.'),
  nacre_bellgrave: story('L’heure du repas', ['J’ai sursauté encore. Moins longtemps.', 'Je sonnerai deux coups brefs. Les alertes n’en ont qu’un.'], ['Ce soir, je me suis levée avant le second.', 'J’ai mis ton bol à côté du mien. Il refroidit.'], 'Deux coups brefs, le soir, et tout le Foyer se met à table.'),
  rook_khepri: story('Troisième vérification', ['J’ai vérifié une troisième fois. Rien. J’ai compté les étoiles.', 'Combien ?'], ['Assez pour ne pas finir. J’ai apporté deux chaises.', 'Deux. Alors ce n’était pas un rapport.'], 'Deux chaises regardent le ciel depuis le toit du Bastion.'),
  rook_pylon: story('Six heures', ['J’ai regardé les nuages. Six heures. Conclusion : ils bougent.', 'Excellent début. As-tu noté où ils vont ?'], ['Ils vont chez toi. Tous. Tes anneaux les attirent.', 'Je ne l’avais dit à personne. Tu es bon éclaireur.'], 'Rook-Ø remet chaque semaine à Pylône-K un rapport sur les nuages.'),
  khepri_nacre: story('Tant de lumières', ['Une fenêtre s’est éteinte cette nuit. J’ai couru.', 'Quelqu’un dormait, Khepri. C’est la seule raison, ici.'], ['Cette nuit, j’ai regardé les fenêtres s’éteindre. Une par une.', 'Et tu n’as pas couru.'], 'Khepri-7 sait maintenant qu’une fenêtre éteinte est quelqu’un qui dort.'),
  coiljack_brakk: story('L’associé', ['J’ai porté mes caisses tout seul. Regarde mes bras.', 'Je regarde. J’ai vu des clous plus épais.'], ['Moitié-moitié. J’ai même écrit « Brakk » en premier.', 'Tu as écrit « Brak ». Je signe quand même.'], 'L’enseigne « Brak et Coiljack » n’a jamais été corrigée.'),
  mnemo_masks: story('Deux signatures', ['J’ai ouvert une seconde fiche. Une pour chacun de vous.', 'Nous les avons lues. Nous préférons la fiche de l’autre.'], ['J’ai cousu les deux ensemble. Le règlement l’interdit.', 'Alors signez aussi. Cela fera trois coupables.'], 'La seule fiche cousue des Archives porte trois signatures.'),
});
export const FRIENDSHIP_IDS = Object.freeze(Object.keys(FRIENDSHIPS));
export const FRIENDSHIP_REWARD = 40;
const STEPS = 3;

export const getFriendshipId = (a, b) => [`${a}_${b}`, `${b}_${a}`].find((id) => Object.hasOwn(FRIENDSHIPS, id)) || null;
export const isFriendship = (id, { companion }) => companion.district.bonds[id]?.[0] === STEPS;
export const getFriendships = (state) => FRIENDSHIP_IDS.filter((id) => isFriendship(id, state));
export const hasFriend = (resident, state) => getFriendships(state).some((id) => id.split('_').includes(resident));

/** { [amitié]: [épisodes entendus, dernier jour] } */
export function normalizeBonds(raw) {
  const bonds = {};
  for (const id of FRIENDSHIP_IDS) {
    const entry = raw && typeof raw === 'object' && Object.hasOwn(raw, id) ? raw[id] : null;
    if (!Array.isArray(entry)) continue;
    const [step, day] = entry;
    if (Number.isInteger(step) && step >= 1 && step <= STEPS && Number.isInteger(day) && day >= 0 && day <= 1_000_000) bonds[id] = [step, day];
  }
  return bonds;
}

/** Écoute deux voisins : un épisode nouveau par jour, puis des redites. */
export function hearMeeting(a, b, state, day) {
  const id = getFriendshipId(a, b); if (!id) return null;
  const { bonds } = state.companion.district; const [step, last] = bonds[id] || [0, -1];
  const fresh = step < STEPS && last !== day;
  if (fresh) bonds[id] = [step + 1, day];
  const episode = fresh ? step + 1 : last === day ? step : day % STEPS + 1;
  const [first, second] = id.split('_'); const { title, second: next, third } = FRIENDSHIPS[id];
  const lines = episode === 1 ? getPairLines(first, second) : [[first, (episode === 2 ? next : third)[0]], [second, (episode === 2 ? next : third)[1]]];
  return { id, title, episode, lines, completed: fresh && step + 1 === STEPS };
}
