/*
 * Cueillette quotidienne et pêche. Les emplacements viennent de la carte et du jour :
 * recharger une partie ne change jamais ce qui a poussé.
 */
const clean = (value, max) => (Number.isFinite(value) && value > 0 ? Math.min(max, Math.trunc(value)) : 0);
const hash = (text) => {
  let value = 2166136261;
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  value = Math.imul(value ^ (value >>> 15), 2246822519);
  return (value ^ (value >>> 13)) >>> 0;
};

const HARVEST = Object.freeze({
  city: ['lumeroot'], wastes: ['lumeroot', 'scrap'], hive: ['verdapple', 'spore'],
  fog: ['paleshroom', 'spore'], foundry: ['emberfig', 'scrap'],
});

const fish = (id, name, region, rarity, night, text) => Object.freeze({ id, name, region, rarity, night, text });
/** Rareté 0 à 2 : qualité de rythme nécessaire. `night` réserve l'espèce aux heures sombres. */
export const FISH = Object.freeze([
  fish('city_lampfry', 'Alevin-veilleuse', 'city', 0, false, 'Éclaire les canaux de Nox Arca quand un service rouvre.'),
  fish('city_bellcarp', 'Carpe du premier glas', 'city', 2, true, 'Remonte seulement lorsque la place se tait.'),
  fish('wastes_rustling', 'Rouillon', 'wastes', 0, false, 'Ses écailles sont de la limaille qui a oublié la machine.'),
  fish('wastes_portalray', 'Raie de seuil', 'wastes', 1, false, 'Nage à cheval sur deux rives qui ne se touchent pas.'),
  fish('hive_sapdart', 'Dard de sève', 'hive', 0, false, 'Pique les racines pour boire leur lumière.'),
  fish('hive_mothkoi', 'Koï-phalène', 'hive', 2, true, 'Ses nageoires battent comme des ailes, la nuit.'),
  fish('fog_mourner', 'Pleureuse pâle', 'fog', 1, false, 'Suit les processions noyées sans jamais les rejoindre.'),
  fish('fog_mirrorpike', 'Brochet-miroir', 'fog', 2, false, 'Montre au pêcheur le visage qu’il avait hier.'),
  fish('foundry_slagfin', 'Nageoire de scorie', 'foundry', 0, false, 'Vit dans l’eau de trempe, à la limite de l’ébullition.'),
  fish('foundry_cogeel', 'Anguille d’engrenage', 'foundry', 1, true, 'Chaque vertèbre porte un numéro de série.'),
]);
const FISH_IDS = new Set(FISH.map(({ id }) => id));

/** Rives atteignables à pied, vérifiées contre le champ d'eau par les tests. */
export const FISHING_SPOTS = Object.freeze({
  city: { x: 312, y: 378, dx: 0, dy: -34 },
  wastes_gatefall: { x: 72, y: 354, dx: 0, dy: -34 },
  hive_spore_galleries: { x: 528, y: 162, dx: -34, dy: 0 },
  fog_drowned_nave: { x: 600, y: 210, dx: 0, dy: 34 },
  foundry_watch_mills: { x: 72, y: 450, dx: 0, dy: -34 },
});

export function normalizeForage(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const taken = (Array.isArray(source.taken) ? source.taken : []).filter((id) => typeof id === 'string' && /^[a-z_]{1,48}:\d$/.test(id));
  const caught = {};
  for (const id of FISH_IDS) { const count = clean(source.fish?.[id], 1_000_000); if (count) caught[id] = count; }
  return { day: clean(source.day, 1_000_000_000), taken: [...new Set(taken)].slice(0, 128), casts: clean(source.casts, 1_000_000), fish: caught };
}

/** Cases de 24 px où un corps de rayon 13 peut se tenir en partant de l'arrivée. */
export function getOpenGround(map, obstacles) {
  const step = 24; const columns = 39; const rows = 18; const at = (index) => ({ x: 24 + (index % columns) * step, y: 90 + Math.floor(index / columns) * step });
  const free = ({ x, y }) => obstacles.every((rect) => Math.hypot(Math.max(rect.x - x, 0, x - rect.x - rect.w), Math.max(rect.y - y, 0, y - rect.y - rect.h)) > 15);
  const start = map.spawn || { x: 480, y: 360 };
  let first = -1; let best = Infinity;
  for (let index = 0; index < columns * rows; index += 1) {
    const point = at(index); const distance = Math.hypot(point.x - start.x, point.y - start.y);
    if (distance < best && free(point)) { best = distance; first = index; }
  }
  const seen = new Set([first]); const queue = [first]; const ground = [];
  while (queue.length) {
    const index = queue.shift(); const column = index % columns; ground.push(at(index));
    for (const next of [column > 0 ? index - 1 : -1, column < columns - 1 ? index + 1 : -1, index - columns, index + columns]) {
      if (next < 0 || next >= columns * rows || seen.has(next) || !free(at(next))) continue;
      seen.add(next); queue.push(next);
    }
  }
  return ground;
}

/** Deux pousses par carte et par jour, parfois une matière en plus. */
export function getForageSpots(mapId, region, day, ground, clear = []) {
  const harvest = HARVEST[region];
  if (!harvest) return [];
  const spots = [];
  const candidates = ground.filter((point) => clear.every((other) => Math.hypot(other.x - point.x, other.y - point.y) > 74)
    && point.x > 60 && point.x < 900 && point.y > 120 && point.y < 490);
  const amount = 2 + (harvest.length > 1 && hash(`${mapId}|${day}|extra`) % 3 === 0 ? 1 : 0);
  for (let index = 0; index < amount && candidates.length; index += 1) {
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const point = candidates[hash(`${mapId}|${day}|${index}|${attempt}`) % candidates.length];
      if (spots.some((spot) => Math.hypot(spot.x - point.x, spot.y - point.y) < 120)) continue;
      spots.push({ id: `${mapId}:${index}`, item: harvest[index > 1 ? 1 : 0], x: point.x, y: point.y });
      break;
    }
  }
  return spots;
}

/** `quality` 0 à 3 réussites. Aucune prise à zéro ; l'espèce la plus rare possible alterne avec les communes. */
export function catchFish(region, quality, casts, night) {
  if (quality < 1) return null;
  const pool = FISH.filter((entry) => entry.region === region && entry.rarity < quality && (!entry.night || night));
  return pool.length ? pool[(casts + (quality > 1 ? pool.length - 1 : 0)) % pool.length] : null;
}
