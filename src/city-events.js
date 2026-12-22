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
  const { from, to } = CITY_EVENTS[id]; const hour = timeMinutes / 60 % 24; const done = district.events.day === day;
  return { ...CITY_EVENTS[id], id, day, done, live: hour >= from && hour < to, open: !done && hour >= from && hour < to, over: hour >= to, essor, refuge: sides.length - essor };
}

export function finishEvent(event, { companion: { district } }) {
  district.events.day = event.day;
  if (!district.events.seen.includes(event.id)) district.events.seen.push(event.id);
}

/** Le marché suit l'essor des quartiers : de 15 à 27 % de remise. */
export const getPrice = (price, event) => (event?.id === 'marche' && event.live ? Math.round(price * (1 - (15 + event.essor) / 100)) : price);
