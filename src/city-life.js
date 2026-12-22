/*
 * Vie de Nox Arca : fiche publique des douze recrues, accueil des nouveaux venus
 * et conversations entre habitants. Contenu narratif seul, sans récompense ni état sauvegardé.
 */
const record = (condition, service, change) => Object.freeze({ condition, service, change });

export const RESIDENT_RECORDS = Object.freeze({
  brakk: record('Le vaincre en duel, sans autre prérequis.', 'Forge : puissance, défense et esprit permanents.', 'Deux cheminées crachent de nouveau des braises au nord-ouest du Cœur.'),
  mnemo: record('Rapporter l’Éclat des Friches, puis la vaincre.', 'Archives : dossiers des habitants, mémoire de la cité et analyse d’évolution.', 'Une ziggourat à trois degrés garde les fiches retrouvées.'),
  pylon: record('Atteindre 10 points de cité, puis le vaincre.', 'Transit : raccourcis entre les territoires.', 'Un anneau de voyage tourne à l’est de la place.'),
  mycella: record('Apporter trois spores luminescentes, puis la vaincre.', 'Serre : nourriture et culture de spores.', 'Deux dômes vivants éclairent la rive ouest.'),
  vespera: record('Vaincre le parasite qui la contrôle.', 'Clinique : soins quotidiens et réparation.', 'La croix lumineuse de la clinique veille au sud-est.'),
  skarn: record('Partenaire de niveau 4, puis le vaincre.', 'Arène : duels et trois coupes.', 'Un stade circulaire domine le nord-est.'),
  bellgrave: record('Le vaincre au son du glas, sans autre prérequis.', 'Dojo : entraînement ciblé du partenaire.', 'Le toit étagé du dojo borde la porte nord-ouest.'),
  masks: record('Remporter huit combats, puis les vaincre.', 'Pistes : localisation des recrues manquantes.', 'Une tour de guet surveille le sud-ouest.'),
  nacre: record('Atteindre 55 de lien, puis la vaincre.', 'Foyer : lien, repos et renaissances.', 'Un long toit abrite le foyer près des canaux.'),
  coiljack: record('Montrer 150 crédits (non dépensés), puis le vaincre.', 'Bazar : achat et revente.', 'Des auvents rayés animent le quai sud.'),
  rook: record('Vaincre trois patrouilles distinctes de la Fonderie, puis le vaincre.', 'Expéditions : ravitaillement hors carte.', 'Un hangar voûté s’ouvre vers la porte de la Fonderie.'),
  khepri: record('Atteindre 70 points de cité, puis le vaincre.', 'Bastion : protection et dernier sceau du Néant.', 'Un fort à quatre tours protège la Porte du Néant.'),
});

const WELCOMES = Object.freeze({
  brakk: 'Encore du bruit autour de mon enclume ? Parfait. Une cité qui se plaint du vacarme est une cité vivante.',
  mnemo: 'Nouvelle entrée consignée. La colonne « absents » vient de perdre une ligne ; je n’avais pas prévu que cela me plairait.',
  pylon: 'Destination confirmée une fois de plus. Les portes commencent à connaître notre nom par cœur.',
  mycella: 'Laisse tes racines trouver leur place. Ici, même la pierre apprend à boire.',
  vespera: 'Je prépare un lit. Personne n’arrive à Nox Arca sans une blessure qu’il croit cacher.',
  skarn: 'Bienvenue. Si tu doutes d’être à ta place, l’arène t’offrira trois manches pour t’en convaincre.',
  bellgrave: 'J’ai sonné une fois. Autrefois c’était pour les morts. Ce soir, c’était pour toi.',
  masks: 'Nous avions parié sur ta venue. L’un de nous a gagné, l’autre prétend le contraire.',
  nacre: 'Le feu est allumé et il reste une place. Il en restera toujours une.',
  coiljack: 'Premier achat au prix coûtant. Le deuxième… disons que nous serons déjà amis.',
  rook: 'Périmètre élargi d’une présence. Statut : allié. Je préfère cette version du rapport.',
  khepri: 'Un nom de plus sous ma garde. Le sceau s’alourdit, et c’est ainsi qu’il tient.',
});

const talk = (a, b, first, reply) => Object.freeze({ ids: Object.freeze([a, b]), lines: Object.freeze([[a, first], [b, reply]]) });

const CONVERSATIONS = Object.freeze([
  talk('brakk', 'mnemo', 'Tu ranges des noms toute la journée. Le mien rouille déjà ?', 'Ton dossier est le seul qui sente la suie. Je le retrouve sans lumière.'),
  talk('brakk', 'vespera', 'Je répare les plaques, tu répares ce qu’il y a dessous.', 'Alors frappe moins fort près de ma clinique. Certains patients comptent tes coups.'),
  talk('pylon', 'mnemo', 'Combien de villes ai-je desservies avant le Silence ?', 'Quarante-deux. Une seule a rallumé ses canaux.'),
  talk('mycella', 'nacre', 'Mes dômes gardent la chaleur du foyer. Tu fais exprès ?', 'Je laisse la porte entrouverte. Tes plantes dorment mieux ainsi.'),
  talk('mycella', 'brakk', 'Tes cendres nourrissent mes mousses. Continue.', 'Personne ne m’avait encore remercié pour mes déchets.'),
  talk('vespera', 'skarn', 'Trois entorses depuis ta dernière coupe.', 'Trois combattants qui reviendront. Tu devrais y voir un compliment.'),
  talk('skarn', 'bellgrave', 'Ton gong ouvrirait bien mes finales.', 'Il annonce des fins. Choisis avec soin ce que tu veux terminer.'),
  talk('masks', 'coiljack', 'Nous avons une rumeur à vendre.', 'Et moi une rumeur sur votre rumeur. À moitié prix.'),
  talk('nacre', 'bellgrave', 'La cloche m’a réveillée. J’ai cru à une alerte.', 'C’était l’heure du repas. Il faut réapprendre à ne plus avoir peur.'),
  talk('rook', 'khepri', 'Aucune menace au-delà des portes. J’ai vérifié deux fois.', 'Vérifie une troisième. Puis viens t’asseoir, éclaireur.'),
  talk('rook', 'pylon', 'Ton raccourci m’a économisé six heures de marche.', 'Tu aurais dû les passer à regarder les nuages.'),
  talk('khepri', 'nacre', 'Tant de lumières aux fenêtres. Tant de choses à perdre.', 'C’est exactement pour cela que nous les allumons.'),
  talk('coiljack', 'brakk', 'Je cherche un associé pour les alliages.', 'Tu cherches quelqu’un à qui faire porter les caisses.'),
  talk('mnemo', 'masks', 'Votre fiche contient deux signatures contradictoires.', 'Gardez les deux. Nous ne sommes jamais d’accord sur laquelle est vraie.'),
]);

const WEATHER_LINES = Object.freeze({
  clear: 'On voit le fond des canaux. Je ne pensais pas revoir cela un jour.',
  clouds: 'Regarde les nuages dans l’eau : on dirait que la ville avance.',
  rain: 'Écoute les toits. Une ville vide ne fait pas ce bruit-là sous la pluie.',
  storm: 'L’orage tape fort. Au moins, cette fois, il y a quelqu’un pour fermer les volets.',
  aurora: 'L’aurore se souvient de nous. C’est ainsi qu’elle choisit où tomber.',
  mist: 'La brume est remontée des portes. Restons près du Cœur.',
});

/** Réaction d'un habitant déjà installé à l'arrivée d'un nouveau. */
export function getWelcome(newcomerId, recruited = []) {
  const present = recruited.filter((id) => id !== newcomerId && Object.hasOwn(WELCOMES, id));
  if (!present.length) return null;
  const speakerId = present[present.length - 1];
  return { speakerId, text: WELCOMES[speakerId] };
}

/** Couples qui ont quelque chose à se dire, sans jamais convoquer deux fois la même personne. */
export function getPairs(present, turn) {
  const free = new Set(present); const pairs = [];
  CONVERSATIONS.forEach((_, index) => {
    const { ids } = CONVERSATIONS[(index + turn) % CONVERSATIONS.length];
    if (ids.every((id) => free.has(id))) { ids.forEach((id) => free.delete(id)); pairs.push(ids); }
  });
  return pairs;
}
export const getPairLines = (a, b) => CONVERSATIONS.find(({ ids }) => ids.includes(a) && ids.includes(b))?.lines || null;

/** Conversation audible sur la place ; elle change avec les heures, les présents et le ciel. */
export function getCityConversation(recruited = [], minutes = 0, weatherId = 'clear') {
  const present = new Set(recruited);
  const available = CONVERSATIONS.filter(({ ids }) => ids.every((id) => present.has(id)));
  const residents = recruited.filter((id) => Object.hasOwn(WELCOMES, id));
  if (residents.length < 2) return null;
  const slot = Math.floor(Math.max(0, Number(minutes) || 0) / 60);
  const lines = available.length
    ? available[slot % available.length].lines
    : [[residents[slot % residents.length], 'Il manque encore des voix à cette place. Mais je n’entends plus le Silence.']];
  const witness = residents[(slot + 1) % residents.length];
  return [...lines, [witness, WEATHER_LINES[weatherId] || WEATHER_LINES.clear]];
}

/** Les soirées rapprochent les habitants du Cœur ; le reste du temps, chacun tient son service. */
export function getGatheringSpot(index, minutes, count) {
  const hour = (Math.max(0, minutes) / 60) % 24;
  if (hour < 18 || hour >= 23) return null;
  const angle = Math.PI * (0.08 + 0.84 * (count > 1 ? index / (count - 1) : 0.5));
  return { x: 480 + Math.cos(angle) * 168, y: 292 + Math.sin(angle) * 88 };
}
