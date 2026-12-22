/* Préférences d'appareil (image et volumes) : séparées des sauvegardes de campagne. */
export const PRESENTATION_KEY = 'echobound_presentation_v1';
const VOLUMES = Object.freeze([100, 75, 50, 25, 0]);
const OPTIONS = Object.freeze({
  graphics: Object.freeze(['auto', 'ultra', 'high', 'eco', 'classic']),
  music: VOLUMES,
  effects: VOLUMES,
  weather: VOLUMES,
});
const DEFAULTS = Object.freeze({ graphics: 'auto', music: 100, effects: 100, weather: 75 });
const LABELS = Object.freeze({
  graphics: 'IMAGE', music: 'MUSIQUE', effects: 'EFFETS', weather: 'MÉTÉO ET EAU',
});
const GRAPHICS_LABELS = Object.freeze({
  auto: 'AUTOMATIQUE', ultra: 'ULTRA', high: 'HAUTE', eco: 'ÉCO', classic: 'CLASSIQUE 2D',
});

export function readPresentation(storage) {
  let stored = null;
  try { stored = JSON.parse(storage.getItem(PRESENTATION_KEY) || 'null'); } catch { /* préférence illisible : valeurs par défaut */ }
  return Object.fromEntries(Object.entries(OPTIONS).map(([key, values]) => [
    key, values.includes(stored?.[key]) ? stored[key] : DEFAULTS[key],
  ]));
}

export function cyclePresentation(settings, key) {
  if (!Object.hasOwn(OPTIONS, key)) return settings;
  const values = OPTIONS[key];
  return { ...settings, [key]: values[(values.indexOf(settings[key]) + 1) % values.length] };
}

export function describePresentation(settings, key) {
  return `${LABELS[key]} · ${key === 'graphics' ? GRAPHICS_LABELS[settings[key]] : `${settings[key]} %`}`;
}

export const PRESENTATION_OPTIONS = Object.freeze(Object.keys(OPTIONS));
