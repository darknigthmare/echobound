/*
 * Petit décor sans collision : végétation, vestiges et éclairage qui habillent chaque carte.
 * Le semis est déterministe (identifiant de carte) et laisse libres passages et points d'intérêt.
 */
import { mixColor } from './creature-art.js';

const TAU = Math.PI * 2;
/** [genre, poids, contre un mur seulement] */
const FLORA = Object.freeze({
  city: [['grass', 5], ['pebble', 2], ['planter', 2, true], ['streetlamp', 2, true], ['crate', 2, true]],
  wastes: [['drygrass', 8], ['pebble', 5], ['ribs', 1.4, true], ['sign', 1, true], ['scrap', 3]],
  hive: [['fern', 7], ['glowbulb', 4], ['tendril', 3, true], ['grass', 4], ['toadstool', 3]],
  fog: [['reed', 6], ['candles', 3], ['grave', 2, true], ['pebble', 3], ['paleflower', 2]],
  foundry: [['pebble', 2], ['scrap', 5], ['standpipe', 3, true], ['worklamp', 2.4, true], ['cable', 3]],
  void: [['shard', 3], ['rubble', 4], ['column', 2, true], ['lostlamp', 1.6], ['lostdoor', .9], ['mirror', 1.2]],
});
export const SCENERY_LIGHTS = Object.freeze({ streetlamp: ['#ffd9a0', 92], worklamp: ['#ffb45c', 88], candles: ['#ffcf8a', 54], glowbulb: ['#b6ff9d', 46], lostlamp: ['#ffd9a0', 84] });
const DENSITY = Object.freeze({ city: 70, wastes: 105, hive: 120, fog: 95, foundry: 80, void: 46 });

/** Vestiges uniques : jamais deux semblables côte à côte. */
const LONE = new Set(['lostlamp', 'lostdoor', 'mirror']);

const rectDistance = (x, y, rect) => Math.hypot(Math.max(rect.x - x, 0, x - rect.x - rect.w), Math.max(rect.y - y, 0, y - rect.y - rect.h));

export function buildScenery(map, { obstacles = [], clear = [], waterAt = () => 0 } = {}) {
  const table = FLORA[map.theme] || FLORA.wastes; const total = table.reduce((sum, [, weight]) => sum + weight, 0);
  let seed = 2166136261;
  for (const char of map.id) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  const random = () => { seed = Math.imul(seed ^ (seed >>> 15), 2246822519); seed = Math.imul(seed ^ (seed >>> 13), 3266489917); return ((seed ^= seed >>> 16) >>> 0) / 4294967296; };
  const props = [];
  for (let attempt = 0; attempt < 1400 && props.length < DENSITY[map.theme]; attempt += 1) {
    let pick = random() * total; const [kind, , wall] = table.find(([, weight]) => (pick -= weight) < 0) || table[0];
    // Les touffes viennent par groupes : le sol respire entre deux massifs.
    const host = !wall && props.length && random() < .62 ? props[Math.floor(random() * props.length)] : null;
    const x = host ? host.x + (random() - .5) * 60 : 14 + random() * 932; const y = host ? host.y + (random() - .5) * 38 : 72 + random() * 456;
    if (x < 8 || x > 952 || y < 66 || y > 534) continue;
    const gap = Math.min(...obstacles.map((rect) => rectDistance(x, y, rect)), 999); const edge = Math.min(x, 960 - x, 540 - y, y - 60);
    if (gap < (wall ? 9 : 5) || wall && gap > 26 && edge > 26) continue;
    if (clear.some((point) => Math.hypot(point.x - x, point.y - y) < (point.range || 34)) || waterAt(x, y) > (kind === 'reed' || kind === 'fern' ? .5 : .12)) continue;
    if (props.some((prop) => Math.hypot(prop.x - x, prop.y - y) < (wall ? 46 : 9))) continue;
    if (LONE.has(kind) && props.some((prop) => Math.hypot(prop.x - x, prop.y - y) < (prop.kind === kind ? 170 : LONE.has(prop.kind) ? 48 : 0))) continue;
    props.push({ kind, x, y, size: .75 + random() * .6, seed: random(), flip: random() < .5 ? -1 : 1 });
  }
  return props.sort((a, b) => a.y - b.y);
}

const fade = (ctx, y0, y1, top, bottom) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; };
function blades(ctx, count, height, spread, bend, top, bottom, seed) {
  for (let index = 0; index < count; index += 1) {
    const k = index / (count - 1) - .5; const h = height * (.65 + ((seed * 97 + index * 37) % 1) * .5); const tip = k * spread * 2.1 + bend * h * .05;
    fade(ctx, -h, 0, top, bottom); ctx.beginPath(); ctx.moveTo(k * spread - 1.1, 0); ctx.quadraticCurveTo(k * spread, -h * .6, tip, -h); ctx.quadraticCurveTo(k * spread + 1.6, -h * .5, k * spread + 1.2, 0); ctx.fill();
  }
}

/** `bend` : courbure due au vent et au passage du joueur. `night` renforce les lampes. */
export function drawProp(ctx, prop, accent, t, bend, night) {
  const { kind, seed } = prop; const flicker = .8 + .2 * Math.sin(t * 7 + seed * 40);
  const halo = (x, y, radius, color, alpha) => { const g = ctx.createRadialGradient(x, y, 0, x, y, radius); g.addColorStop(0, mixColor(color, '#ffffff', .3, alpha)); g.addColorStop(1, mixColor(color, '#ffffff', .3, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill(); };
  const box = (x, y, w, h, top, bottom) => { fade(ctx, y, y + h, top, bottom); ctx.fillRect(x, y, w, h); };
  const stone = (x, y, rx, ry, top, bottom) => { fade(ctx, y - ry, y + ry, top, bottom); ctx.beginPath(); ctx.moveTo(x - rx, y + ry * .6); ctx.lineTo(x - rx * .7, y - ry * .5); ctx.lineTo(x + rx * .1, y - ry); ctx.lineTo(x + rx * .8, y - ry * .3); ctx.lineTo(x + rx, y + ry * .7); ctx.closePath(); ctx.fill(); };
  ctx.save(); ctx.translate(prop.x, prop.y); ctx.scale(prop.size * prop.flip, prop.size); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(4,7,14,.26)'; ctx.beginPath(); ctx.ellipse(1, 0, kind === 'grass' || kind === 'drygrass' ? 5 : 8, 2.4, 0, 0, TAU); ctx.fill();
  const sway = bend * prop.flip;
  if (kind === 'grass') blades(ctx, 6, 9, 6, sway, '#8fb98f', '#2c4a45', seed);
  else if (kind === 'drygrass') blades(ctx, 7, 12, 7, sway, '#e0b06c', '#6b3f2a', seed);
  else if (kind === 'reed') { blades(ctx, 6, 19, 6, sway, '#b7c6cf', '#3e5566', seed); ctx.fillStyle = '#6d5a68'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 4 + sway * .9, -18 + k, 1.4, 3.6, sway * .05, 0, TAU); ctx.fill(); } }
  else if (kind === 'fern' || kind === 'tendril') {
    const tall = kind === 'tendril';
    for (let index = 0; index < (tall ? 3 : 6); index += 1) { const a = -2.7 + index * (tall ? .9 : .44) + sway * .03; const length = tall ? 26 : 15; const ex = Math.cos(a) * length * (tall ? .6 : 1) + sway * .6; const ey = Math.sin(a) * length * (tall ? 1.1 : .75) - 3; ctx.strokeStyle = index % 2 ? '#3f8a5c' : '#5fb673'; ctx.lineWidth = tall ? 2.6 : 2.2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(ex * .5, ey * 1.15, ex, ey + (tall ? 5 : 2)); ctx.stroke(); if (tall) { ctx.fillStyle = mixColor(accent, '#ffffff', .2); ctx.beginPath(); ctx.arc(ex, ey + 5, 2.1, 0, TAU); ctx.fill(); } else { ctx.lineWidth = 1; for (let k = 1; k < 4; k += 1) { ctx.beginPath(); ctx.moveTo(ex * k * .25, ey * k * .29); ctx.lineTo(ex * k * .25 + 2.6, ey * k * .29 - 3.4); ctx.moveTo(ex * k * .25, ey * k * .29); ctx.lineTo(ex * k * .25 - 2.6, ey * k * .29 - 2.6); ctx.stroke(); } } }
  } else if (kind === 'glowbulb') {
    halo(sway * .4, -11, 14, '#b6ff9d', .16 + .3 * night); ctx.strokeStyle = '#3f7a56'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-3, -6, sway * .4, -10); ctx.stroke();
    fade(ctx, -17, -7, '#f0ffd8', '#58b874'); ctx.beginPath(); ctx.ellipse(sway * .4, -12, 4.4, 5.4 + Math.sin(t * 2 + seed * 9) * .5, 0, 0, TAU); ctx.fill();
  } else if (kind === 'toadstool') { for (const [x, s] of [[-4, 1], [4, .7]]) { box(x - 1.2, -7 * s, 2.4, 7 * s, '#e8dcc6', '#8a7b78'); fade(ctx, -13 * s, -6 * s, '#d99bff', '#6a3f8f'); ctx.beginPath(); ctx.ellipse(x, -7 * s, 6 * s, 5.4 * s, 0, Math.PI, TAU); ctx.fill(); ctx.fillStyle = '#ffe9ff'; ctx.beginPath(); ctx.arc(x - 2 * s, -9 * s, 1 * s, 0, TAU); ctx.fill(); } }
  else if (kind === 'paleflower') { blades(ctx, 4, 8, 5, sway, '#8aa3a0', '#33474f', seed); for (let k = -1; k < 2; k += 1) { const x = k * 4 + sway * .5; const y = -9 - Math.abs(k) * -2; ctx.fillStyle = '#e8ecff'; for (let p = 0; p < 5; p += 1) { ctx.beginPath(); ctx.arc(x + Math.cos(p * TAU / 5) * 1.5, y + Math.sin(p * TAU / 5) * 1.5, 1.2, 0, TAU); ctx.fill(); } ctx.fillStyle = '#ffd98f'; ctx.beginPath(); ctx.arc(x, y, .9, 0, TAU); ctx.fill(); } }
  else if (kind === 'pebble') { stone(0, -2, 6, 3.6, '#b9b3ad', '#4a4650'); stone(6, -.6, 3, 2, '#a39d9c', '#403c48'); }
  else if (kind === 'ribs') { ctx.lineWidth = 2.6; for (let k = 0; k < 5; k += 1) { ctx.strokeStyle = k % 2 ? '#e9dcc0' : '#c9b596'; ctx.beginPath(); ctx.moveTo(-14 + k * 7, 1); ctx.quadraticCurveTo(-19 + k * 7, -19 + Math.abs(k - 2) * 3, -5 + k * 7, -22 + Math.abs(k - 2) * 4); ctx.stroke(); } ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-17, 1); ctx.lineTo(18, 0); ctx.stroke(); }
  else if (kind === 'sign') { box(-1.4, -25, 2.8, 25, '#8d7a69', '#3b2f30'); ctx.save(); ctx.rotate(-.07 + sway * .01); box(-13, -26, 26, 10, '#c98a5e', '#6e4436'); ctx.fillStyle = 'rgba(28,18,22,.7)'; ctx.fillRect(-9, -23, 13, 1.6); ctx.fillRect(-9, -20, 9, 1.6); ctx.restore(); }
  else if (kind === 'scrap') { ctx.rotate(seed - .5); box(-7, -5, 9, 5, '#a9b0bd', '#424858'); ctx.fillStyle = '#c07a55'; ctx.fillRect(-5, -7, 3, 3); ctx.strokeStyle = '#7d8596'; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.arc(5, -3, 3, 0, TAU); ctx.stroke(); }
  else if (kind === 'cable') { ctx.strokeStyle = '#20242f'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.bezierCurveTo(-6, -8, 3, 7, 14, -2); ctx.stroke(); ctx.strokeStyle = 'rgba(255,190,110,.55)'; ctx.lineWidth = .8; ctx.stroke(); }
  else if (kind === 'standpipe') { box(-3, -24, 6, 24, '#c58a58', '#4b3034'); box(-4.6, -15, 9.2, 3, '#e6b583', '#7a4f40'); ctx.strokeStyle = '#a56f4b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(0, -28, 8, -28); ctx.lineTo(12, -28); ctx.stroke(); ctx.strokeStyle = '#d65f4a'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, -8, 4, 0, TAU); ctx.stroke(); }
  else if (kind === 'streetlamp' || kind === 'worklamp') {
    const work = kind === 'worklamp'; const height = work ? 21 : 31; const color = SCENERY_LIGHTS[kind][0]; box(-1.3, -height, 2.6, height, '#8a95ad', '#252b3b'); box(-4, -2.4, 8, 2.4, '#6b7590', '#1d2231');
    halo(0, -height - 3, 19, color, .12 + .5 * night); if (work) box(-6, -height - 6, 12, 7, '#ffd493', '#e98a3a'); else { fade(ctx, -height - 9, -height, '#fff3d2', color); ctx.beginPath(); ctx.moveTo(-3, -height); ctx.lineTo(-4.4, -height - 7); ctx.lineTo(4.4, -height - 7); ctx.lineTo(3, -height); ctx.fill(); } ctx.fillStyle = '#1c2233'; ctx.beginPath(); ctx.moveTo(-6, -height - 6.5); ctx.lineTo(0, -height - 11); ctx.lineTo(6, -height - 6.5); ctx.fill();
  } else if (kind === 'planter') { box(-10, -7, 20, 7, '#9aa4ba', '#3a435a'); for (let k = -2; k < 3; k += 1) { ctx.fillStyle = k % 2 ? '#5d9c78' : '#437d68'; ctx.beginPath(); ctx.arc(k * 4 + sway * .2, -10 - (2 - Math.abs(k)) * 2, 4.6, 0, TAU); ctx.fill(); } ctx.fillStyle = accent; for (const k of [-6, 0, 6]) { ctx.beginPath(); ctx.arc(k, -13, 1.3, 0, TAU); ctx.fill(); } }
  else if (kind === 'crate') { box(-8, -13, 16, 13, '#b98d62', '#553c39'); ctx.strokeStyle = 'rgba(38,24,28,.65)'; ctx.lineWidth = 1.2; ctx.strokeRect(-7, -12, 14, 11); ctx.beginPath(); ctx.moveTo(-7, -12); ctx.lineTo(7, -1); ctx.stroke(); }
  else if (kind === 'rubble') { stone(-3, -3, 8, 4.6, '#f3efe8', '#7b7796'); stone(6, -1.4, 4.4, 2.8, '#dcd8e2', '#5f5b7c'); ctx.strokeStyle = '#d9a94f'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(-3, -5); ctx.lineTo(1, -2); ctx.stroke(); }
  else if (kind === 'column') {
    const tall = 24 + seed * 16; box(-8, -4, 16, 4, '#f3efe8', '#8d89a6'); box(-5.4, -tall, 10.8, tall - 4, '#ece8ea', '#777394'); ctx.strokeStyle = 'rgba(70,62,110,.45)'; ctx.lineWidth = 1; for (const x of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(x, -tall + 2); ctx.lineTo(x, -5); ctx.stroke(); }
    fade(ctx, -tall - 5, -tall + 3, '#ffffff', '#a5a1ba'); ctx.beginPath(); ctx.moveTo(-6, -tall + 3); ctx.lineTo(-4, -tall - 4); ctx.lineTo(0, -tall); ctx.lineTo(4, -tall - 6); ctx.lineTo(6, -tall + 3); ctx.fill(); box(-6.6, -tall * .5, 13.2, 1.8, '#f0c878', '#a8743a');
  } else if (kind === 'lostlamp') {
    // Un lampadaire de Nox Arca, arraché avec son pavé.
    const y = -7 + Math.sin(t * .9 + seed * 9) * 2.4; ctx.translate(0, y); ctx.rotate((seed - .5) * .34); stone(0, 1, 9, 4.4, '#8f9ab0', '#343a52'); box(-1.3, -27, 2.6, 27, '#8a95ad', '#252b3b'); halo(0, -30, 24, '#ffd9a0', .3 + .4 * night); fade(ctx, -36, -27, '#fff3d2', '#ffd9a0'); ctx.beginPath(); ctx.moveTo(-3, -27); ctx.lineTo(-4.4, -34); ctx.lineTo(4.4, -34); ctx.lineTo(3, -27); ctx.fill(); box(-5.4, -36, 10.8, 2.4, '#6b7590', '#2a3144');
  } else if (kind === 'lostdoor') {
    // Une porte sans maison : la lumière d'un foyer passe encore dessous.
    const y = -5 + Math.sin(t * .7 + seed * 7) * 2; ctx.translate(0, y); ctx.rotate((seed - .5) * .2); halo(0, -14, 26, '#ffc27a', .3); box(-11, -33, 22, 33, '#a9784e', '#4b3034'); box(-8, -30, 16, 30, '#4f8fa8', '#234258'); ctx.fillStyle = '#ffe2a8'; ctx.fillRect(-5, -26, 10, 8); ctx.fillRect(-8, -1.6, 16, 1.6); ctx.fillStyle = '#f0c878'; ctx.beginPath(); ctx.arc(5, -13, 1.2, 0, TAU); ctx.fill(); stone(0, 1.5, 13, 3.4, '#8f9ab0', '#343a52');
  } else if (kind === 'mirror') { halo(0, -14, 20, '#9fd8ff', .22); ctx.save(); ctx.rotate((seed - .5) * .4); fade(ctx, -30, 0, '#f4fbff', '#3a4a8a'); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-8, -20); ctx.lineTo(-1, -31); ctx.lineTo(7, -22); ctx.lineTo(5, 0); ctx.fill(); ctx.strokeStyle = '#f0c878'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(2, -24); ctx.moveTo(0, -5); ctx.lineTo(4, -16); ctx.stroke(); ctx.restore(); }
  else if (kind === 'candles') { halo(0, -9, 15, '#ffcf8a', .2 + .35 * night); for (const [x, h] of [[-4, 6], [0, 10], [4, 4]]) { box(x - 1.4, -h, 2.8, h, '#fff4dd', '#a18f8c'); ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(x, -h - 2.2, 1.1, 2.4 * flicker, 0, 0, TAU); ctx.fill(); } }
  else if (kind === 'grave') { fade(ctx, -21, 0, '#b8c0d0', '#454d62'); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-8, -13); ctx.quadraticCurveTo(0, -25, 8, -13); ctx.lineTo(8, 0); ctx.fill(); ctx.strokeStyle = 'rgba(35,40,58,.6)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, -6); ctx.moveTo(-3, -12); ctx.lineTo(3, -12); ctx.stroke(); }
  else { const y = -10 + Math.sin(t * 1.3 + seed * 9) * 3; halo(0, y, 14, accent, .3); fade(ctx, y - 9, y + 9, '#ffffff', accent); ctx.beginPath(); ctx.moveTo(0, y - 9); ctx.lineTo(4, y); ctx.lineTo(1, y + 9); ctx.lineTo(-4, y + 1); ctx.fill(); }
  ctx.restore();
}

const RIGID = new Set(['pebble', 'ribs', 'sign', 'scrap', 'cable', 'standpipe', 'streetlamp', 'worklamp', 'crate', 'planter', 'grave', 'rubble', 'column', 'mirror']);
const FLAMES = new Set(['candles', 'lostlamp', 'lostdoor']);
const SPRITE = { unit: 80, ground: 58, density: 3 };
const sprites = new Map();

/** Même dessin, tracé une fois par variante puis incliné par le vent : quelques dizaines d'images au lieu de milliers de tracés. */
export function paintProp(ctx, prop, accent, t, bend, night) {
  if (FLAMES.has(prop.kind)) { drawProp(ctx, prop, accent, t, bend, night); return; }
  const variant = Math.floor(prop.seed * 4) / 4; const dusk = Math.round(night * 4) / 4;
  const key = `${prop.kind}|${variant}|${accent}|${dusk}`; const { unit, ground, density } = SPRITE;
  let sprite = sprites.get(key);
  if (!sprite) {
    if (sprites.size > 160) sprites.clear();
    sprite = document.createElement('canvas'); sprite.width = unit * density; sprite.height = unit * density;
    const brush = sprite.getContext('2d'); brush.scale(density, density); brush.translate(unit / 2, ground);
    drawProp(brush, { ...prop, x: 0, y: 0, size: 1, flip: 1, seed: variant }, accent, 0, 0, dusk);
    sprites.set(key, sprite);
  }
  ctx.save(); ctx.translate(prop.x, prop.y); ctx.transform(prop.size * prop.flip, 0, RIGID.has(prop.kind) ? 0 : -bend / 16, prop.size, 0, 0);
  ctx.drawImage(sprite, -unit / 2, -ground, unit, unit); ctx.restore();
}

/** Plus court chemin sur une grille de 15 px, attiré par l'espace libre ; sert au tracé des sentiers. */
export function findTrail(from, to, obstacles) {
  const step = 15; const columns = 64; const cell = ({ x, y }) => Math.round(x / step) + Math.round(y / step) * columns;
  const spot = (id) => ({ x: (id % columns) * step, y: Math.floor(id / columns) * step });
  const cost = (id) => { const { x, y } = spot(id); if (x < 22 || x > 938 || y < 78 || y > 518) return Infinity; const gap = Math.min(...obstacles.map((rect) => rectDistance(x, y, rect)), 60); return gap < 14 ? Infinity : 1 + Math.max(0, 34 - gap) * .06; };
  const start = cell(from); const goal = cell(to); const best = new Map([[start, 0]]); const previous = new Map(); const queue = [[0, start]];
  while (queue.length) {
    queue.sort((a, b) => b[0] - a[0]); const [distance, id] = queue.pop();
    if (id === goal) { const route = [to]; for (let at = previous.get(id); at !== undefined; at = previous.get(at)) route.unshift(spot(at)); return route; }
    if (distance > best.get(id)) continue;
    for (const [move, length] of [[1, 1], [-1, 1], [columns, 1], [-columns, 1], [columns + 1, 1.42], [columns - 1, 1.42], [-columns + 1, 1.42], [-columns - 1, 1.42]]) {
      const next = id + move; const total = distance + cost(next) * length;
      if (total < (best.get(next) ?? Infinity)) { best.set(next, total); previous.set(next, id); queue.push([total, next]); }
    }
  }
  return [];
}
