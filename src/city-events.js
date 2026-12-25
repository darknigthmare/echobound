/*
 * Événements de Nox Arca : tous les trois jours, une fête, un marché ou une alerte. Les quartiers
 * choisis orientent la ville. Rien n'est tiré au sort et rien n'est perdu si l'on n'y va pas.
 */
export const EVENT_SPOT = Object.freeze({ x: 480, y: 196 });
export const CITY_EVENTS = Object.freeze({
  fete: Object.freeze({ name: 'FÊTE DES LANTERNES', from: 17, to: 24, color: '#ffc27a', label: 'Rejoindre la fête', text: 'Une heure de repas et de jeux : faim, moral et lien.' }),
  marche: Object.freeze({ name: 'GRAND MARCHÉ', from: 8, to: 18, color: '#8dffd2', label: 'Visiter le marché', text: 'Prix réduits au Bazar et un lot du jour sur la place.' }),
  alerte: Object.freeze({ name: 'ALERTE AUX PORTES', from: 19, to: 24, color: '#ff7a8a', label: 'Défendre la cité', text: 'Un intrus menace le Cœur. Une défaite ne coûte rien.' }),
});
export const EVENT_IDS = Object.freeze(Object.keys(CITY_EVENTS));
export const MARKET_LOT = Object.freeze({ price: 45, items: Object.freeze({ medgel: 1, ether: 1, stimulant: 1 }) });
const EVERY = 3;
const intruder = (id, name, style, color, factors, loot, text) => Object.freeze({ id, name, style, color, factors: Object.freeze(factors), loot, text });
/** Un intrus par alerte, toujours dans le même ordre ; ses facteurs s'appliquent à un ennemi de ton niveau. */
export const INTRUDERS = Object.freeze([
  intruder('city_intruder', 'RÔDEUR DU SILENCE', 'dread', '#ff7a8a', {}, 'medgel', 'Il ne fait aucun bruit, même en courant.'),
  intruder('city_thief', 'VOLEUSE DE LANTERNES', 'bat', '#ffc46b', { speed: 1.5, maxHp: .85 }, 'ether', 'Rapide et fragile. Les rues s’éteignent derrière elle.'),
  intruder('city_colossus', 'COLOSSE SANS NOM', 'titan', '#9fb0c8', { maxHp: 1.25, guard: 1.2, speed: .7 }, 'stimulant', 'Lent et épais. Il a pris nos murs pour les siens.'),
  intruder('city_choir', 'CHŒUR FÊLÉ', 'wraith', '#c79bff', { spirit: 1.25, guard: .8 }, 'incense', 'Son chant traverse les gardes, mais son corps se brise.'),
]);
const help = (kind, text) => Object.freeze({ kind, text });
/** Renfort d'un habitant : il agit un tour sur deux. */
export const HELPERS = Object.freeze({
  brakk: help('strike', 'frappe'), skarn: help('strike', 'frappe'), rook: help('strike', 'frappe'), masks: help('strike', 'frappe'),
  khepri: help('ward', 'protège'), bellgrave: help('ward', 'protège'), pylon: help('ward', 'protège'),
  vespera: help('heal', 'soigne'), mycella: help('heal', 'soigne'), nacre: help('heal', 'soigne'),
  mnemo: help('focus', 'accorde le lien'), coiljack: help('focus', 'accorde le lien'),
});
/** Trois volontaires par alerte ; ceux qui ont un ami passent devant. */
export function getVolunteers(recruited, day, befriended) {
  const ready = recruited.filter((id) => HELPERS[id]); const shift = ready.length ? Math.floor(day / 9) % ready.length : 0;
  return [...ready.slice(shift), ...ready.slice(0, shift)].sort((a, b) => befriended(b) - befriended(a)).slice(0, 3);
}

export const normalizeEvents = (raw) => ({
  day: Number.isInteger(raw?.day) && raw.day >= 0 && raw.day <= 1_000_000 ? raw.day : 0,
  seen: EVENT_IDS.filter((id) => Array.isArray(raw?.seen) && raw.seen.includes(id)),
});

/** Événement du jour, ou null. `open` : visible à cette heure et pas encore vécu. */
export function getCityEvent({ timeMinutes, recruited, companion: { district } }) {
  const day = Math.floor(timeMinutes / 1440) + 1;
  if (recruited.length < 3 || day % EVERY) return null;
  const sides = Object.values(district.choices); const essor = sides.filter((side) => side === 'essor').length; const lean = sides.length - essor * 2;
  const turn = day / EVERY % 3;
  const id = turn === 0 ? 'alerte' : lean > 1 ? 'fete' : lean < -1 ? 'marche' : turn === 1 ? 'fete' : 'marche';
  const { from, to } = CITY_EVENTS[id]; const foe = id === 'alerte' ? INTRUDERS[(day / 9 - 1) % INTRUDERS.length] : null; const hour = timeMinutes / 60 % 24; const done = district.events.day === day;
  return { ...CITY_EVENTS[id], id, foe, day, done, live: hour >= from && hour < to, open: !done && hour >= from && hour < to, over: hour >= to, essor, refuge: sides.length - essor };
}

export function finishEvent(event, { companion: { district } }) {
  district.events.day = event.day;
  if (!district.events.seen.includes(event.id)) district.events.seen.push(event.id);
}

/** Le marché suit l'essor des quartiers : de 15 à 27 % de remise. */
export const getPrice = (price, event) => (event?.id === 'marche' && event.live ? Math.round(price * (1 - (15 + event.essor) / 100)) : price);
