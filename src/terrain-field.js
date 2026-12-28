/*
 * Relief procédural des cartes. Le champ est purement visuel : les collisions
 * restent celles de world-layouts. Canaux : hauteur, eau, matière, liquide ardent.
 */
export const FIELD_WIDTH = 640;
export const FIELD_HEIGHT = 360;
export const WORLD_WIDTH = 960;
export const WORLD_HEIGHT = 540;

export const MATERIAL = Object.freeze({ ground: 0, structure: 1, building: 2, ruin: 3 });

const profile = (shape, height, options = {}) => Object.freeze({ shape, height, edge: 5, wobble: 0, water: 0, lava: 0, ...options });
const DEFAULT_PROFILE = profile('box', 0.6, { wobble: 3 });

// Chaque obstacle de campagne reçoit une silhouette ; les fosses se remplissent de liquide.
const PROFILES = Object.freeze({
  'portal-rubble': profile('rubble', 0.72, { wobble: 7 }),
  crater: profile('basin', 0.34, { water: 1, wobble: 6 }),
  wreck: profile('rubble', 0.62, { wobble: 5 }),
  'scrap-pile': profile('mound', 0.6, { wobble: 8 }),
  trench: profile('basin', 0.16, { water: 0.8, wobble: 4 }),
  'crater-rim': profile('mound', 0.66, { wobble: 9 }),
  'metal-spine': profile('ribs', 0.7),
  antenna: profile('tower', 1),
  dish: profile('bowl', 0.72),
  'sealed-wall': profile('box', 0.86),
  'fossil-metal': profile('ribs', 0.58, { wobble: 4 }),
  'rail-machinery': profile('ribs', 0.56),
  'ore-wagon': profile('bowl', 0.66),
  'security-gate': profile('box', 0.94),
  'machine-kennel': profile('box', 0.7),
  cage: profile('ribs', 0.76),
  press: profile('tower', 0.96),
  'watch-gear': profile('gear', 0.62),
  conveyor: profile('ribs', 0.3),
  'pressure-pipe': profile('mound', 0.54),
  smelter: profile('smelter', 0.9, { lava: 1 }),
  'molten-channel': profile('basin', 0.22, { lava: 1 }),
  'memory-bank': profile('box', 0.84),
  'induction-coil': profile('gear', 0.86),
  root: profile('mound', 0.86, { wobble: 12 }),
  'sap-pool': profile('basin', 0.2, { water: 1, wobble: 8 }),
  bulb: profile('mound', 0.72, { wobble: 4 }),
  'fungal-column': profile('mound', 0.98, { wobble: 6 }),
  'spore-bed': profile('mound', 0.34, { wobble: 10 }),
  mycelium: profile('mound', 0.4, { wobble: 10 }),
  'suspended-vein': profile('mound', 0.6, { wobble: 8 }),
  'nerve-node': profile('gear', 0.6, { wobble: 4 }),
  'nursery-pod': profile('mound', 0.8, { wobble: 3 }),
  'soft-mycelium': profile('mound', 0.3, { wobble: 10 }),
  'living-lobe': profile('mound', 0.78, { wobble: 7 }),
  monolith: profile('tower', 1),
  'stone-pew': profile('box', 0.4),
  'dry-font': profile('bowl', 0.6),
  'bell-tower': profile('tower', 1),
  'collapsed-arcade': profile('rubble', 0.74, { wobble: 5 }),
  'mist-garden': profile('basin', 0.26, { water: 0.7, wobble: 7 }),
  'black-mirror': profile('basin', 0.12, { water: 1 }),
  altar: profile('steps', 0.72),
  'mist-screen': profile('box', 0.66),
  tomb: profile('steps', 0.56),
  'crypt-wall': profile('box', 0.84),
  'choir-arc': profile('ribs', 0.74),
});

// Silhouette propre à chacun des douze services : la reconstruction se lit de loin.
const BUILDING_SHAPES = Object.freeze({
  forge: 'chimneys', archive: 'ziggurat', transit: 'ring', greenhouse: 'domes', clinic: 'cross',
  arena: 'stadium', training: 'pagoda', scout: 'lookout', care: 'hearth', shop: 'awnings',
  expedition: 'hangar', security: 'fort',
});

const stream = (points, width) => ({ points, width });
// Cours d'eau peu profonds et traversables : aucune route de campagne n'est coupée.
const STREAMS = Object.freeze({
  city: [
    stream([[-20, 356], [120, 385], [262, 352], [372, 352], [442, 378], [520, 374], [598, 340], [690, 334], [830, 366], [980, 340]], 15),
    stream([[640, -10], [668, 108], [620, 176], [566, 250], [546, 330]], 9),
  ],
  wastes_gatefall: [stream([[-20, 330], [180, 318], [330, 290], [480, 280], [640, 300], [800, 345], [980, 320]], 12)],
  wastes_caravan_scars: [stream([[560, -10], [610, 210], [560, 345], [430, 420], [400, 560]], 11)],
  wastes_antenna_boneyard: [stream([[-20, 384], [200, 384], [480, 330], [760, 380], [980, 384]], 11)],
  wastes_memory_crater: [stream([[480, 175], [505, 235], [470, 300], [490, 390], [560, 460], [980, 480]], 15)],
  hive_rootmouth: [stream([[-20, 410], [250, 380], [480, 290], [640, 370], [980, 425]], 15)],
  hive_spore_galleries: [stream([[480, -10], [440, 120], [540, 210], [340, 300], [350, 420], [480, 560]], 13)],
  hive_vein_canopy: [stream([[-20, 200], [240, 330], [480, 350], [720, 300], [980, 390]], 17)],
  hive_heart_nursery: [stream([[-20, 470], [200, 380], [480, 360], [700, 400], [980, 330]], 14)],
  hive_symbiotic_core: [stream([[120, -10], [330, 220], [480, 290], [630, 220], [840, -10]], 14), stream([[480, 290], [470, 400], [520, 560]], 17)],
  fog_drowned_nave: [stream([[-20, 250], [300, 285], [480, 250], [660, 285], [980, 250]], 34)],
  void: [stream([[-20, 318], [110, 340], [210, 402], [300, 418]], 19), stream([[980, 318], [850, 340], [750, 402], [660, 418]], 19)],
});

const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smoothstep = (a, b, value) => { const t = clamp01((value - a) / (b - a)); return t * t * (3 - 2 * t); };

function hash2(x, y) {
  let value = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
}

function noise(x, y) {
  const ix = Math.floor(x); const iy = Math.floor(y);
  const fx = x - ix; const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx); const uy = fy * fy * (3 - 2 * fy);
  const top = hash2(ix, iy) * (1 - ux) + hash2(ix + 1, iy) * ux;
  const bottom = hash2(ix, iy + 1) * (1 - ux) + hash2(ix + 1, iy + 1) * ux;
  return top * (1 - uy) + bottom * uy;
}

const boxDistance = (dx, dy, hw, hh, radius) => {
  const qx = Math.abs(dx) - hw + radius; const qy = Math.abs(dy) - hh + radius;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
};

function segmentDistance(px, py, ax, ay, bx, by) {
  const vx = bx - ax; const vy = by - ay;
  const t = clamp01(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1));
  return Math.hypot(px - ax - vx * t, py - ay - vy * t);
}

/** Lissage de Chaikin : les rivières perdent leurs angles sans calcul de spline. */
function soften(points) {
  let line = points;
  for (let pass = 0; pass < 2; pass += 1) {
    const next = [line[0]];
    for (let index = 0; index < line.length - 1; index += 1) {
      const [ax, ay] = line[index]; const [bx, by] = line[index + 1];
      next.push([ax * .75 + bx * .25, ay * .75 + by * .25], [ax * .25 + bx * .75, ay * .25 + by * .75]);
    }
    next.push(line[line.length - 1]);
    line = next;
  }
  return line;
}

function fallbackStream(map) {
  // Secteur sans cours d'eau dessiné : un filet et des flaques propres à son identifiant.
  let seed = 7;
  for (const char of map.id) seed = (seed * 31 + char.charCodeAt(0)) % 9973;
  const y = 300 + (seed % 120);
  return [stream([[-20, y], [260, y + 40 - (seed % 70)], [500, y - 24], [740, y + 30 - (seed % 50)], [980, y - 10]], 10 + (seed % 6))];
}

export function getStreams(map) {
  return STREAMS[map.id] || STREAMS[map.theme] || fallbackStream(map);
}

function structureHeight(shape, u, v, distance, edge) {
  const wall = smoothstep(0, -edge, distance);
  const inside = Math.min(1, -distance / 26);
  if (shape === 'mound') return wall * (0.35 + 0.65 * Math.sqrt(clamp01(1 - (u * u + v * v) * 0.72)));
  if (shape === 'rubble') return wall * (0.45 + 0.55 * noise(u * 5 + 9, v * 3 + 4));
  if (shape === 'ribs') return wall * (0.62 + 0.38 * smoothstep(-.2, .5, Math.cos(u * 16)));
  if (shape === 'tower') return wall * (0.66 + 0.34 * smoothstep(1, .62, Math.max(Math.abs(u), Math.abs(v))));
  if (shape === 'bowl') return wall * (1 - 0.55 * smoothstep(.75, .1, Math.hypot(u, v)));
  if (shape === 'gear') return wall * (0.55 + 0.45 * smoothstep(-.1, .4, Math.cos(Math.hypot(u, v * .8) * 13)));
  if (shape === 'steps') return wall * (0.4 + 0.2 * Math.floor(clamp01(inside) * 3.99));
  if (shape === 'smelter') return wall * (1 - 0.5 * smoothstep(.55, .4, Math.hypot(u, v)));
  return wall * (0.9 + 0.1 * smoothstep(.84, .8, Math.max(Math.abs(u), Math.abs(v))));
}

function buildingHeight(shape, u, v) {
  const au = Math.abs(u); const av = Math.abs(v); const r = Math.hypot(u, v);
  const box = (hw, hh) => smoothstep(.05, -.05, Math.max(au - hw, av - hh));
  switch (shape) {
    case 'chimneys': return Math.max(box(.95, .9) * (.62 - au * .1), smoothstep(.2, .14, Math.hypot(au - .58, (v + .5) * .7)) * 1);
    case 'ziggurat': return .34 * box(.96, .92) + .3 * box(.68, .62) + .34 * box(.38, .32);
    case 'ring': return Math.max(box(.95, .9) * .3, smoothstep(.16, .1, Math.abs(r - .72)) * .95, smoothstep(.3, .1, r) * .6);
    case 'domes': return Math.max(box(.96, .9) * .26, Math.sqrt(clamp01(1 - (Math.hypot(au - .46, v * .72) / .5) ** 2)) * .92);
    case 'cross': return Math.max(box(.95, .9) * .5, box(.24, .8) * .86, box(.72, .3) * .86);
    case 'stadium': return smoothstep(1.02, .94, r) * (.34 + .62 * smoothstep(.45, .92, r));
    case 'pagoda': return box(.96, .92) * (.34 + .64 * (1 - Math.max(au, av)) + .08 * Math.cos(Math.max(au, av) * 18));
    case 'lookout': return Math.max(box(.94, .88) * .42, smoothstep(.36, .28, Math.hypot(u - .4, v * .8)) * 1);
    case 'hearth': return box(.95, .9) * (.36 + .5 * Math.sqrt(clamp01(1 - av * av))) + smoothstep(.2, .12, Math.hypot(u + .6, v)) * .2;
    case 'awnings': return box(.96, .9) * (.5 + .12 * Math.cos(u * 19));
    case 'hangar': return box(.96, .92) * (.3 + .62 * Math.sqrt(clamp01(1 - au * au * .92)));
    case 'fort': return Math.max(box(.86, .8) * .52, smoothstep(.27, .2, Math.hypot(au - .74, av - .66)) * 1);
    default: return box(.95, .9) * .7;
  }
}

/**
 * @param {object} map secteur ou cité
 * @param {{id:string,x:number,y:number,w:number,h:number,built:boolean}[]} buildings
 */
export function buildTerrainField(map, buildings = []) {
  const width = FIELD_WIDTH; const height = FIELD_HEIGHT;
  const data = new Float32Array(width * height * 4);
  const scale = WORLD_WIDTH / width;
  const streams = getStreams(map).map(({ points, width: radius }) => ({ line: soften(points), radius }));

  // Sol et rivières varient lentement : calculés à demi-résolution puis interpolés.
  const cols = width / 2 + 2; const rows = height / 2 + 2;
  const base = new Float32Array(cols * rows * 2);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = (col * 2 - .5) * scale; const y = (row * 2 - .5) * scale;
      let distance = 1e9;
      for (const { line, radius } of streams) {
        for (let index = 0; index < line.length - 1; index += 1) {
          const d = segmentDistance(x, y, line[index][0], line[index][1], line[index + 1][0], line[index + 1][1]) - radius;
          if (d < distance) distance = d;
        }
      }
      if (distance < 40) distance += (noise(x * .03, y * .03) - .5) * 16;
      const water = smoothstep(4, -9, distance) * .82;
      const offset = (row * cols + col) * 2;
      base[offset] = .05 + noise(x * .011 + 3, y * .014 + 7) * .07 - smoothstep(18, -8, distance) * .05;
      // Creux humides : flaques permanentes que la pluie élargit dans le shader.
      base[offset + 1] = map.theme === 'void' ? water : Math.max(water, smoothstep(.79, .9, noise(x * .019 + 40, y * .026 + 11)) * .42);
    }
  }
  for (let py = 0; py < height; py += 1) {
    const gy = (py + 1) / 2; const row = Math.floor(gy); const fy = gy - row;
    for (let px = 0; px < width; px += 1) {
      const gx = (px + 1) / 2; const col = Math.floor(gx); const fx = gx - col;
      const at = (row * cols + col) * 2; const below = at + cols * 2; const offset = (py * width + px) * 4;
      for (let channel = 0; channel < 2; channel += 1) {
        const top = base[at + channel] * (1 - fx) + base[at + 2 + channel] * fx;
        const bottom = base[below + channel] * (1 - fx) + base[below + 2 + channel] * fx;
        data[offset + channel] = top * (1 - fy) + bottom * fy;
      }
    }
  }

  if (map.theme === 'city') {
    // Douve circulaire du Cœur, alimentée par les canaux.
    paint(data, { x: 340, y: 178, w: 280, h: 190 }, (x, y, offset) => {
      const r = Math.hypot((x - 480) / 104, (y - 276) / 66);
      const ring = smoothstep(.17, .07, Math.abs(r - 1));
      data[offset + 1] = Math.max(data[offset + 1], ring * .95);
      data[offset] = Math.max(data[offset], smoothstep(.12, .05, Math.abs(r - 1.24)) * .15);
    });
  }

  for (const obstacle of map.obstacles || []) {
    const kind = PROFILES[obstacle.kind] || DEFAULT_PROFILE;
    const cx = obstacle.x + obstacle.w / 2; const cy = obstacle.y + obstacle.h / 2;
    paint(data, obstacle, (x, y, offset) => {
      const wobble = kind.wobble ? (noise(x * .07 + cx, y * .07) - .5) * kind.wobble * 1.6 : 0;
      const distance = boxDistance(x - cx, y - cy, obstacle.w / 2, obstacle.h / 2, kind.wobble ? 22 : 7) + wobble;
      const u = (x - cx) / (obstacle.w / 2); const v = (y - cy) / (obstacle.h / 2);
      if (kind.shape === 'basin') {
        const rim = smoothstep(9, 0, Math.abs(distance + 2)) * kind.height;
        const pool = smoothstep(-3, -13, distance);
        data[offset] = Math.max(data[offset] * (1 - pool), rim);
        data[offset + 1] = Math.max(kind.lava ? 0 : data[offset + 1], pool * kind.water);
        data[offset + 3] = Math.max(data[offset + 3], pool * kind.lava);
        data[offset + 2] = Math.max(data[offset + 2], rim > .04 ? MATERIAL.structure * smoothstep(0, .1, rim) : 0);
        return;
      }
      const shape = structureHeight(kind.shape, u, v, distance, kind.edge);
      if (shape <= 0) return;
      data[offset] = Math.max(data[offset], shape * kind.height);
      data[offset + 1] *= 1 - smoothstep(2, -4, distance);
      data[offset + 2] = Math.max(data[offset + 2], smoothstep(2, -2, distance));
      if (kind.lava) data[offset + 3] = Math.max(data[offset + 3], smoothstep(.46, .36, Math.hypot(u, v)));
    }, 10);
  }

  // Falaises de lisière : la carte devient un lieu fermé, percé seulement par ses vrais passages.
  if (map.openings) {
    for (let py = 0; py < height; py += 1) for (let px = 0; px < width; px += 1) {
      const x = (px + .5) * scale; const y = (py + .5) * scale;
      const edge = Math.min(x - 3, WORLD_WIDTH - 3 - x, y - 46, WORLD_HEIGHT - 2 - y);
      if (edge > 24) continue;
      const jag = (noise(x * .045 + 61, y * .045 + 17) - .5) * 24;
      let ridge = smoothstep(9, -8, edge + jag);
      for (const opening of map.openings) ridge *= smoothstep(30, 52, Math.hypot(opening.x - x, (opening.y - y) * .9));
      if (ridge <= .02) continue;
      const offset = (py * width + px) * 4;
      data[offset] = Math.max(data[offset], ridge * (.5 + noise(x * .05, y * .05) * .5));
      data[offset + 1] *= 1 - ridge;
      data[offset + 2] = Math.max(data[offset + 2], ridge > .12 ? MATERIAL.structure : 0);
    }
  }

  for (const building of buildings) {
    const cx = building.x + building.w / 2; const cy = building.y + building.h / 2;
    paint(data, building, (x, y, offset) => {
      const u = (x - cx) / (building.w / 2); const v = (y - cy) / (building.h / 2);
      const footprint = smoothstep(1.02, .96, Math.max(Math.abs(u), Math.abs(v)));
      if (footprint <= 0) return;
      if (building.built) {
        const shape = buildingHeight(BUILDING_SHAPES[building.id], u, v);
        data[offset] = Math.max(data[offset], shape * 1.05);
        data[offset + 2] = Math.max(data[offset + 2], shape > .08 ? MATERIAL.building : 0);
      } else {
        // Fondations effondrées : l'emplacement attend son habitant et reste traversable.
        const wall = smoothstep(.16, .06, Math.abs(Math.max(Math.abs(u), Math.abs(v)) - .86));
        const rubble = wall * smoothstep(.36, .62, noise(x * .09, y * .09)) * .26;
        data[offset] = Math.max(data[offset], rubble);
        data[offset + 2] = Math.max(data[offset + 2], rubble > .05 ? MATERIAL.ruin : 0);
      }
      data[offset + 1] *= 1 - footprint;
    });
  }
  return { width, height, data };
}

function paint(data, rect, callback, margin = 14) {
  const scale = WORLD_WIDTH / FIELD_WIDTH;
  const x0 = Math.max(0, Math.floor((rect.x - margin) / scale));
  const x1 = Math.min(FIELD_WIDTH - 1, Math.ceil((rect.x + rect.w + margin) / scale));
  const y0 = Math.max(0, Math.floor((rect.y - margin) / scale));
  const y1 = Math.min(FIELD_HEIGHT - 1, Math.ceil((rect.y + rect.h + margin) / scale));
  for (let py = y0; py <= y1; py += 1) {
    for (let px = x0; px <= x1; px += 1) callback((px + .5) * scale, (py + .5) * scale, (py * FIELD_WIDTH + px) * 4);
  }
}

/** Vrai pour un volume plein ; les bassins ne coupent ni le vent ni la vue. */
export const isSolid = (kind) => structureLift(kind) > 0;

/** Profondeur d'eau au point du monde donné, pour les remous et les sons de pas. */
export function sampleWater(field, x, y) {
  if (!field) return 0;
  const px = Math.floor(x * FIELD_WIDTH / WORLD_WIDTH); const py = Math.floor(y * FIELD_HEIGHT / WORLD_HEIGHT);
  if (px < 0 || py < 0 || px >= FIELD_WIDTH || py >= FIELD_HEIGHT) return 0;
  return field.data[(py * FIELD_WIDTH + px) * 4 + 1];
}

/** Points d'embruns [x, y, force, famille] : eau contre la pierre (0), lave (1), lumière du Néant (2). */
export function findSprays(field, theme, limit = 24) {
  const read = (x, y, channel) => field.data[(clampIndex(y / WORLD_HEIGHT * FIELD_HEIGHT, FIELD_HEIGHT) * FIELD_WIDTH + clampIndex(x / WORLD_WIDTH * FIELD_WIDTH, FIELD_WIDTH)) * 4 + channel];
  const found = [];
  for (let step = 0; step < 6000 && found.length < limit; step += 1) {
    // Suite à faible discrépance : mêmes points à chaque visite, bien répartis.
    const x = 8 + (step * .754877666 % 1) * (WORLD_WIDTH - 16); const y = 84 + (step * .569840291 % 1) * (WORLD_HEIGHT - 96);
    const lava = read(x, y, 3) > .5; const water = read(x, y, 1);
    if (!lava && water < .2 || found.some((other) => Math.hypot(other[0] - x, other[1] - y) < 34)) continue;
    const rock = [[9, 0], [-9, 0], [0, -9], [0, 9]].some(([dx, dy]) => read(x + dx, y + dy, 0) > .16);
    const shore = [[7, 0], [-7, 0], [0, -7], [0, 7]].some(([dx, dy]) => read(x + dx, y + dy, 1) < .05);
    if (lava || rock || shore) found.push([x, y, lava ? .8 : rock ? 1 : .45, lava ? 1 : theme === 'void' ? 2 : 0]);
  }
  return found;
}
const clampIndex = (value, size) => Math.max(0, Math.min(size - 1, Math.round(value)));

export const hasProfile = (kind) => Object.hasOwn(PROFILES, kind);
export const structureLift = (kind) => (PROFILES[kind] || DEFAULT_PROFILE).height * ((PROFILES[kind] || DEFAULT_PROFILE).shape === 'basin' ? 0 : 1);
export const BUILDING_IDS = Object.freeze(Object.keys(BUILDING_SHAPES));
