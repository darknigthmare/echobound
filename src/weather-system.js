/*
 * Ciel et météo déterministes : tout dérive de l'horloge de partie et du territoire.
 * Rien n'est sauvegardé, rien ne dépend de l'heure de l'appareil.
 */
export const WEATHER_BLOCK_MINUTES = 180;
const BLEND_MINUTES = 40;
const DAY = 1440;

const NEUTRAL = Object.freeze({ cloud: 0.25, rain: 0, snow: 0, dust: 0, spores: 0, embers: 0, fog: 0.05, wind: 0.25, storm: 0, aurora: 0 });
const CHANNELS = Object.freeze(Object.keys(NEUTRAL));

const define = (id, name, icon, family, note, channels) => Object.freeze({
  id, name, icon, family, note, channels: Object.freeze({ ...NEUTRAL, ...channels }),
});

// `family` désigne l'orientation d'évolution favorisée en combat (null : aucune).
export const WEATHER_KINDS = Object.freeze({
  clear: define('clear', 'Ciel dégagé', '☀', null, 'Aucune influence sur le Lien.', { cloud: 0.16 }),
  clouds: define('clouds', 'Nuages d’altitude', '☁', null, 'Aucune influence sur le Lien.', { cloud: 0.62, wind: 0.4 }),
  rain: define('rain', 'Pluie d’écho', '☂', 'guard', 'La pluie durcit les carapaces : techniques du Rempart +6 %.', { cloud: 0.82, rain: 0.62, fog: 0.14, wind: 0.45 }),
  storm: define('storm', 'Orage du Nexus', '↯', 'rift', 'La foudre excite les prédateurs : techniques de la Faille +6 %.', { cloud: 0.98, rain: 1, fog: 0.18, wind: 0.95, storm: 1 }),
  aurora: define('aurora', 'Aurore mnésique', '✧', 'nexus', 'Les mémoires affleurent : techniques du Nexus +6 %.', { cloud: 0.12, aurora: 1, wind: 0.15 }),
  dust: define('dust', 'Tempête de poussière', '≋', 'rift', 'Le vent masque l’approche : techniques de la Faille +6 %.', { cloud: 0.5, dust: 0.95, fog: 0.3, wind: 1 }),
  dryStorm: define('dryStorm', 'Orage sec', '↯', 'nexus', 'L’air conduit les échos : techniques du Nexus +6 %.', { cloud: 0.9, dust: 0.35, wind: 0.8, storm: 0.9 }),
  spores: define('spores', 'Floraison de spores', '❋', 'veil', 'Les spores portent les songes : techniques du Voile +6 %.', { cloud: 0.34, spores: 1, fog: 0.16, wind: 0.2 }),
  mist: define('mist', 'Brume épaisse', '≈', 'veil', 'La brume cache les ailes : techniques du Voile +6 %.', { cloud: 0.7, fog: 0.72, wind: 0.12 }),
  snow: define('snow', 'Neige de cendre', '❄', 'guard', 'Le froid ralentit tout sauf la pierre : techniques du Rempart +6 %.', { cloud: 0.76, snow: 0.9, fog: 0.24, wind: 0.3 }),
  embers: define('embers', 'Pluie de braises', '✹', 'rift', 'La chaleur attise les griffes : techniques de la Faille +6 %.', { cloud: 0.6, embers: 1, fog: 0.14, wind: 0.5 }),
  smog: define('smog', 'Fumées de forge', '☁', 'guard', 'L’air pèse sur les cuirasses : techniques du Rempart +6 %.', { cloud: 0.88, fog: 0.42, embers: 0.2, wind: 0.2 }),
});

const TABLES = Object.freeze({
  city: ['clear', 'clouds', 'rain', 'clear', 'storm', 'clouds', 'aurora', 'mist'],
  wastes: ['clear', 'dust', 'clouds', 'clear', 'dryStorm', 'rain', 'dust', 'aurora'],
  hive: ['spores', 'rain', 'clear', 'mist', 'spores', 'storm', 'clouds', 'rain'],
  fog: ['mist', 'snow', 'mist', 'rain', 'clear', 'snow', 'aurora', 'mist'],
  foundry: ['smog', 'embers', 'clear', 'rain', 'embers', 'storm', 'smog', 'clouds'],
  void: ['aurora', 'dryStorm', 'aurora', 'mist'],
});

const STYLE_FAMILIES = Object.freeze({
  feral: 'rift', dread: 'rift', shell: 'guard', titan: 'guard',
  wing: 'veil', seraph: 'veil', mystic: 'nexus', sovereign: 'nexus',
});

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => { const t = clamp01(value); return t * t * (3 - 2 * t); };
const safeMinutes = (value) => (Number.isFinite(value) && value > 0 ? value : 0);

function hash(text) {
  let value = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    value = Math.imul(value ^ text.charCodeAt(index), 0x01000193);
  }
  value ^= value >>> 15;
  value = Math.imul(value, 0x2c1b3c6d);
  return (value ^ (value >>> 13)) >>> 0;
}

function kindAt(theme, block) {
  const key = Object.hasOwn(TABLES, theme) ? theme : 'city';
  const table = TABLES[key];
  // Première tranche d'une campagne : un ciel lisible pour découvrir la ville vide.
  if (key === 'city' && block <= 2) return WEATHER_KINDS.clear;
  const kind = WEATHER_KINDS[table[hash(`${key}:${block}`) % table.length]];
  const hour = ((block * WEATHER_BLOCK_MINUTES) % DAY) / 60;
  // Une aurore n'a de sens que de nuit ; le Néant n'a pas de jour.
  if (kind.id === 'aurora' && key !== 'void' && hour >= 6 && hour < 18) return WEATHER_KINDS.clear;
  return kind;
}

/** Temps présent, avec fondu continu vers la tranche suivante. */
export function getWeather(theme, minutes) {
  const time = safeMinutes(minutes);
  const block = Math.floor(time / WEATHER_BLOCK_MINUTES);
  const kind = kindAt(theme, block);
  const next = kindAt(theme, block + 1);
  const remaining = (block + 1) * WEATHER_BLOCK_MINUTES - time;
  const blend = smooth(1 - remaining / BLEND_MINUTES);
  const channels = {};
  for (const channel of CHANNELS) {
    channels[channel] = kind.channels[channel] + (next.channels[channel] - kind.channels[channel]) * blend;
  }
  return { ...kind, channels, next, minutesUntilChange: Math.ceil(remaining) };
}

export function getForecast(theme, minutes, count = 4) {
  const first = Math.floor(safeMinutes(minutes) / WEATHER_BLOCK_MINUTES);
  return Array.from({ length: Math.max(1, Math.min(8, Math.trunc(count) || 1)) }, (_, offset) => ({
    startMinutes: (first + offset) * WEATHER_BLOCK_MINUTES,
    kind: kindAt(theme, first + offset),
  }));
}

/** Position du soleil : elevation -1 (minuit) à 1 (midi), et direction 2D des ombres. */
export function getSun(minutes) {
  const phase = (safeMinutes(minutes) % DAY) / DAY;
  const elevation = -Math.cos(phase * Math.PI * 2);
  const daylight = smooth((elevation + 0.16) / 0.5);
  const golden = clamp01(1 - Math.abs(elevation - 0.08) / 0.42);
  const azimuth = (phase - 0.5) * Math.PI * 1.5;
  return { phase, elevation, daylight, golden, azimuth };
}

export function getWeatherTechniqueMultiplier(weather, style) {
  return weather?.family && STYLE_FAMILIES[style] === weather.family ? 1.06 : 1;
}
