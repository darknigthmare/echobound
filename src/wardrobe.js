/*
 * Garde-robe : robes du partenaire et tenues du Gardien. Purement visuelle, sans effet de jeu.
 * Chaque pièce s'ouvre avec un succès ou une fin déjà enregistrés ; seule la pièce portée est sauvegardée.
 */
import { drawCreature, drawEyes, mixColor } from './creature-art.js';

const TAU = Math.PI * 2;
const robe = (name, color, accent, pattern, unlock, text) => Object.freeze({ name, color, accent, pattern, unlock, text });

/** `unlock` : identifiant de succès. */
export const ROBES = Object.freeze({
  ember: robe('CŒUR DE BRAISE', '#4a2b2e', '#ff8a3c', 'cracks', 'first_blood', 'Une croûte sombre que la chaleur fend de l’intérieur.'),
  moss: robe('MANTEAU DE MOUSSE', '#5f8a4c', '#d8f08a', 'leaves', 'first_resident', 'Des feuilles vivantes, offertes par la première maison rallumée.'),
  dune: robe('SOIE DES DUNES', '#d9a865', '#fff0c4', 'stripes', 'refuge', 'Des rayures de sable que le vent redessine.'),
  tide: robe('ÉCAILLES DE MARÉE', '#2f7fa8', '#9ff4ff', 'scales', 'angler', 'Dix poissons, dix reflets.'),
  frost: robe('GIVRE CLAIR', '#a9cfe8', '#ffffff', 'shards', 'living_city', 'Le froid s’y pose sans jamais mordre.'),
  bronze: robe('BRONZE DU BASTION', '#8d6238', '#ffd98f', 'plates', 'bastion', 'Des plaques rivetées par les gardes de la cité.'),
  prism: robe('PRISME MNÉSIQUE', '#8c7bd8', '#ffd1f4', 'prism', 'all_shards', 'Les quatre Éclats y passent tour à tour.'),
  dusk: robe('VELOURS DU SOIR', '#5b3b78', '#ff9ec7', 'spots', 'stage_two', 'Des taches chaudes, comme des fenêtres vues de loin.'),
  sovereign: robe('OR SOUVERAIN', '#c99a34', '#fff3b8', 'filigree', 'stage_three', 'Un filigrane qui suit les lignes de sa force.'),
  vow: robe('PORCELAINE DU LIEN', '#e8dfd8', '#e0b04a', 'kintsugi', 'bond_ninety', 'Chaque fêlure a été réparée à l’or.'),
  hunter: robe('PEAU DE CHASSEUR', '#5a4a44', '#ff5e6c', 'stripes', 'veteran', 'Vingt-cinq combats, vingt-cinq marques.'),
  circuit: robe('CIRCUIT VEILLEUR', '#22313d', '#63ffd2', 'circuit', 'repertoire', 'Dix gestes appris, gravés en lumière.'),
  nebula: robe('NUIT DES ERRANTS', '#232150', '#b9c8ff', 'stars', 'wanderers', 'Les huit heures de la nuit y tiennent ensemble.'),
  abyss: robe('LUEUR DES ABYSSES', '#14323b', '#5effe0', 'spots', 'deep_rift', 'Ce qui vit au dixième palier éclaire soi-même son chemin.'),
  festival: robe('LANTERNES DE FÊTE', '#a83c50', '#ffd76a', 'lanterns', 'city_events', 'Un soir de fête qui ne s’éteint pas.'),
  silence: robe('MARBRE DU SILENCE', '#d3d5e6', '#a98bff', 'kintsugi', 'architect', 'La pierre de l’Architecte, enfin habitée.'),
});
const outfit = (name, coat, scarf, lantern, unlock, text) => Object.freeze({ name, coat, scarf, lantern, unlock, text });
export const OUTFITS = Object.freeze({
  warden: outfit('VEILLEUR DE NUIT', '#2f3558', '#ffd76a', '#ffe7a3', 'first_resident', 'La tenue des premières rondes.'),
  ranger: outfit('ARPENTEUR DES RUINES', '#7a6a48', '#e2703a', '#ffb25e', 'echo_archivist', 'Vingt échos retrouvés, vingt poches pleines.'),
  gardener: outfit('JARDINIER DE LA SERRE', '#557d52', '#f3e2a0', '#c8ff9a', 'promises', 'Cousue par les douze habitants.'),
  smith: outfit('TABLIER DE FORGE', '#6b4038', '#3e4452', '#ff8a4c', 'districts', 'Pour qui a bâti les douze quartiers.'),
  envoy: outfit('ÉMISSAIRE DE LA CITÉ', '#e4e0ea', '#7b5cff', '#cbb8ff', 'city_complete', 'Une ville entière derrière un seul manteau.'),
  confidant: outfit('CONFIDENT', '#8d5470', '#ffd0dc', '#ffc4e0', 'friendships', 'On te raconte tout, maintenant.'),
  eclipse: outfit('ÉCLIPSE', '#1b1a2c', '#ff4f7b', '#ff8fb0', 'secret_form', 'Portée hors des quatre voies.'),
  dawn: outfit('MANTEAU DE L’AUBE', '#f2d8b0', '#ff9a6a', '#fff0c0', 'architect', 'Le premier matin après le Silence.'),
});

/** Habits de la Fête des Lanternes : un par habitant, portés seulement ce soir-là. `hat` : parure posée au-dessus du regard. */
const habit = (color, accent, pattern, hat) => Object.freeze({ name: 'HABIT DE FÊTE', color, accent, pattern, hat });
export const FESTIVE = Object.freeze({
  brakk: habit('#8f3b34', '#ffcf6e', 'lanterns', 'band'), mnemo: habit('#d9cfb8', '#b0524a', 'filigree', 'fan'),
  pylon: habit('#3568a0', '#ffe7a3', 'scales', 'bow'), mycella: habit('#c04f78', '#fff0c4', 'lanterns', 'flowers'),
  vespera: habit('#6a3f8f', '#ffb0d8', 'stars', 'flowers'), skarn: habit('#b8792e', '#fff1cf', 'plates', 'plume'),
  bellgrave: habit('#3f4f8f', '#ffd98f', 'kintsugi', 'bell'), masks: habit('#d94f6a', '#ffe7a3', 'stripes', 'plume'),
  nacre: habit('#e8a8b8', '#ffffff', 'filigree', 'flowers'), coiljack: habit('#c96a2c', '#ffe08a', 'stripes', 'paper'),
  rook: habit('#4f7fae', '#ffd76a', 'circuit', 'paper'), khepri: habit('#9a3f3a', '#ffd76a', 'filigree', 'bow'),
});

export const normalizeWardrobe = (raw) => ({
  robe: typeof raw?.robe === 'string' && Object.hasOwn(ROBES, raw.robe) ? raw.robe : null,
  outfit: typeof raw?.outfit === 'string' && Object.hasOwn(OUTFITS, raw.outfit) ? raw.outfit : null,
});
const SETS = Object.freeze({ robe: ROBES, outfit: OUTFITS });
/** Porte une pièce gagnée, ou la retire (`id` vide). Refuse le reste. */
export function wear(state, slot, id) {
  if (id && !(Object.hasOwn(SETS[slot], id) && state.achievements.includes(SETS[slot][id].unlock))) return false;
  state.companion.wardrobe[slot] = id || null;
  return true;
}
export function getWorn(state, slot) {
  const id = state.companion.wardrobe[slot]; const piece = id && SETS[slot][id];
  return piece && state.achievements.includes(piece.unlock) ? piece : null;
}

/** Suite de valeurs fixes par motif : le dessin ne scintille pas et ne touche à aucun tirage de jeu. */
const spread = (index, salt) => { const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453; return value - Math.floor(value); };

const PATTERNS = {
  cracks(c, { accent }, t) {
    c.lineWidth = 1.9; c.shadowColor = accent; c.shadowBlur = 7;
    for (let i = 0; i < 54; i += 1) {
      let x = spread(i, 1) * 130 - 65; let y = spread(i, 2) * 100 - 55; let a = spread(i, 3) * TAU;
      c.strokeStyle = mixColor(accent, '#fff2b0', .35, .65 + .35 * Math.sin(t * 2.2 + i));
      c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k += 1) { a += spread(i * 7 + k, 4) * 1.8 - .9; x += Math.cos(a) * 6; y += Math.sin(a) * 6; c.lineTo(x, y); } c.stroke();
    }
  },
  leaves(c, { color, accent }) {
    for (let i = 0; i < 90; i += 1) {
      const x = spread(i, 1) * 136 - 68; const y = spread(i, 2) * 104 - 60; const a = spread(i, 3) * 1.6 - .8;
      c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = mixColor(color, i % 3 ? '#16321c' : accent, .28 + spread(i, 5) * .35, .85);
      c.beginPath(); c.moveTo(0, -5); c.quadraticCurveTo(4, 0, 0, 5.5); c.quadraticCurveTo(-4, 0, 0, -5); c.fill();
      c.strokeStyle = mixColor(accent, '#ffffff', .2, .5); c.lineWidth = .5; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, 5); c.stroke(); c.restore();
    }
  },
  stripes(c, { color, accent }) {
    for (let i = 0; i < 17; i += 1) {
      const x = -72 + i * 9; const bend = 7 * Math.sin(i * 1.7); c.fillStyle = i % 3 === 1 ? mixColor(accent, color, .15, .8) : mixColor(color, '#120d16', .62, .75);
      c.beginPath(); c.moveTo(x, -64); c.quadraticCurveTo(x + bend + 5, -20, x - 3, 8 + spread(i, 2) * 14); c.quadraticCurveTo(x + bend, -22, x - 4.5, -64); c.fill();
    }
  },
  scales(c, { color, accent }, t) {
    for (let row = 0; row < 18; row += 1) for (let i = -11; i < 12; i += 1) {
      const x = i * 6.4 + (row % 2) * 3.2; const y = -62 + row * 5.8; const shine = .5 + .5 * Math.sin(t * 1.4 + x * .09 + y * .06);
      c.fillStyle = mixColor(color, accent, .08 + .5 * shine * shine, .72); c.beginPath(); c.arc(x, y, 3.7, 0, Math.PI); c.fill();
      c.strokeStyle = mixColor(color, '#071622', .6, .7); c.lineWidth = .7; c.beginPath(); c.arc(x, y, 3.7, 0, Math.PI); c.stroke();
    }
  },
  shards(c, { color, accent }) {
    for (let i = 0; i < 52; i += 1) {
      const x = spread(i, 1) * 134 - 67; const y = spread(i, 2) * 104 - 60; const size = 4 + spread(i, 3) * 9; const a = spread(i, 4) * TAU;
      c.fillStyle = i % 2 ? mixColor(accent, color, .1, .55) : mixColor(color, '#3d6f9c', .55, .5);
      c.beginPath(); c.moveTo(x + Math.cos(a) * size, y + Math.sin(a) * size); c.lineTo(x + Math.cos(a + 2) * size * .6, y + Math.sin(a + 2) * size * .6); c.lineTo(x + Math.cos(a + 3.9) * size * .7, y + Math.sin(a + 3.9) * size * .7); c.fill();
    }
  },
  plates(c, { color, accent }) {
    c.lineWidth = 1.1;
    for (let row = 0; row < 8; row += 1) for (let i = -5; i < 6; i += 1) {
      const x = i * 15 + (row % 2) * 7.5; const y = -62 + row * 13; const sheen = c.createLinearGradient(x, y, x + 13, y + 12);
      sheen.addColorStop(0, mixColor(accent, color, .25, .75)); sheen.addColorStop(.45, mixColor(color, '#2a170c', .2, .6)); sheen.addColorStop(1, mixColor(color, '#1d1008', .72, .8));
      c.fillStyle = sheen; c.fillRect(x, y, 14, 12); c.fillStyle = mixColor(accent, '#ffffff', .2, .9); c.beginPath(); c.arc(x + 2.4, y + 2.4, .9, 0, TAU); c.arc(x + 11.6, y + 9.6, .9, 0, TAU); c.fill();
    }
  },
  prism(c, _, t) {
    const sweep = c.createLinearGradient(-60, -50, 60, 40); const shift = t * .06;
    for (let i = 0; i <= 8; i += 1) sweep.addColorStop(i / 8, `hsla(${((i / 8 + shift) % 1) * 360},88%,68%,.72)`);
    c.fillStyle = sweep; c.fillRect(-80, -80, 160, 140);
    PATTERNS.shards(c, { color: '#b9b4ff', accent: '#ffffff' });
  },
  spots(c, { color, accent }, t) {
    for (let i = 0; i < 34; i += 1) {
      const x = spread(i, 1) * 130 - 65; const y = spread(i, 2) * 98 - 58; const size = 1.8 + spread(i, 3) * 3.6;
      c.fillStyle = mixColor(color, '#05060f', .5, .55); c.beginPath(); c.arc(x, y, size * 1.7, 0, TAU); c.fill();
      c.fillStyle = mixColor(accent, '#ffffff', .2, .6 + .4 * Math.sin(t * 1.8 + i * 1.3)); c.shadowColor = accent; c.shadowBlur = 6; c.beginPath(); c.arc(x, y, size, 0, TAU); c.fill(); c.shadowBlur = 0;
    }
  },
  filigree(c, { color, accent }) {
    c.lineWidth = 1.2;
    for (let i = 0; i < 26; i += 1) {
      const x = spread(i, 1) * 130 - 65; const y = spread(i, 2) * 98 - 58; const turn = i % 2 ? 1 : -1;
      c.strokeStyle = mixColor(accent, color, .1, .85); c.beginPath(); for (let k = 0; k < 22; k += 1) { const a = k * .42 * turn + i; const size = 1 + k * .42; c.lineTo(x + Math.cos(a) * size, y + Math.sin(a) * size); } c.stroke();
    }
  },
  kintsugi(c, { accent }) {
    c.shadowColor = accent; c.shadowBlur = 3;
    for (let i = 0; i < 15; i += 1) {
      let x = spread(i, 6) * 124 - 62; let y = -60 + spread(i, 7) * 30; c.strokeStyle = mixColor(accent, '#fff6d0', .2); c.lineWidth = .8 + spread(i, 8) * 1.2;
      c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k += 1) { x += spread(i * 9 + k, 9) * 15 - 7.5; y += 4 + spread(i * 9 + k, 2) * 9; c.lineTo(x, y); } c.stroke();
    }
  },
  circuit(c, { accent }, t) {
    c.lineWidth = 1.4; c.shadowColor = accent; c.shadowBlur = 5;
    for (let i = 0; i < 62; i += 1) {
      let x = Math.round(spread(i, 1) * 21 - 10) * 6; let y = Math.round(spread(i, 2) * 16 - 10) * 6; const live = .45 + .55 * Math.max(0, Math.sin(t * 2.6 - i * .7));
      c.strokeStyle = mixColor(accent, '#ffffff', .1, live); c.fillStyle = c.strokeStyle; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 4; k += 1) { if (spread(i * 5 + k, 3) > .5) x += spread(i + k, 4) > .5 ? 6 : -6; else y += 6; c.lineTo(x, y); } c.stroke(); c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill();
    }
  },
  stars(c, { accent }, t) {
    for (let i = 0; i < 7; i += 1) { const x = spread(i, 1) * 110 - 55; const y = spread(i, 2) * 84 - 50; const cloud = c.createRadialGradient(x, y, 0, x, y, 26); cloud.addColorStop(0, i % 2 ? 'rgba(236,96,200,.85)' : 'rgba(76,150,255,.85)'); cloud.addColorStop(1, 'rgba(40,30,90,0)'); c.fillStyle = cloud; c.fillRect(x - 26, y - 26, 52, 52); }
    for (let i = 0; i < 90; i += 1) { c.fillStyle = mixColor(accent, '#ffffff', .6, .5 + .5 * Math.sin(t * 2 + i * 2.1)); c.beginPath(); c.arc(spread(i, 4) * 134 - 67, spread(i, 5) * 104 - 60, .7 + spread(i, 6) ** 3 * 1.8, 0, TAU); c.fill(); }
  },
  lanterns(c, { accent }, t) {
    for (let row = 0; row < 5; row += 1) {
      c.strokeStyle = mixColor(accent, '#4a1420', .55, .8); c.lineWidth = .8; c.beginPath(); for (let x = -70; x <= 70; x += 5) c.lineTo(x, -50 + row * 19 + Math.sin(x * .09 + row) * 5); c.stroke();
      for (let i = -6; i <= 6; i += 1) { const x = i * 11 + (row % 2) * 5; const y = -46 + row * 19 + Math.sin(x * .09 + row) * 5; c.fillStyle = mixColor(accent, '#ffffff', .15, .7 + .3 * Math.sin(t * 2.4 + i + row)); c.shadowColor = accent; c.shadowBlur = 6; c.beginPath(); c.ellipse(x, y, 2.3, 3, 0, 0, TAU); c.fill(); c.shadowBlur = 0; }
    }
  },
};

/** Parures : dessinées autour de (0, 0), sommet de la tête. */
const HATS = {
  flowers(a, t, accent) { for (let i = 0; i < 6; i += 1) { const x = -10 + i * 4; const y = 1.5 - Math.sin(i / 5 * Math.PI) * 4; a.fillStyle = '#5da066'; a.beginPath(); a.ellipse(x + 2, y + 1.6, 3, 1.5, .5, 0, TAU); a.fill(); a.fillStyle = i % 2 ? accent : '#ff93c5'; for (let k = 0; k < 5; k += 1) { a.beginPath(); a.arc(x + Math.cos(k * 1.257) * 2, y + Math.sin(k * 1.257) * 2, 1.6, 0, TAU); a.fill(); } a.fillStyle = '#ffd36b'; a.beginPath(); a.arc(x, y, 1.2, 0, TAU); a.fill(); } },
  band(a, t, accent) { a.fillStyle = '#fff4e0'; a.fillRect(-11, -1, 22, 4.4); a.fillStyle = accent; a.beginPath(); a.arc(3, 1.2, 1.8, 0, TAU); a.fill(); a.strokeStyle = '#fff4e0'; a.lineWidth = 2.6; a.beginPath(); a.moveTo(-10, 1); a.quadraticCurveTo(-16, 2 + Math.sin(t * 3) * 2, -20, 7 + Math.sin(t * 3) * 3); a.moveTo(-10, 1); a.quadraticCurveTo(-15, -2, -19, 1 + Math.sin(t * 3 + 1) * 3); a.stroke(); },
  paper(a, t, accent) { a.fillStyle = '#d9503f'; a.beginPath(); a.moveTo(-8, 3); a.lineTo(0, -17); a.lineTo(8, 3); a.fill(); a.strokeStyle = accent; a.lineWidth = 1.6; for (const y of [-1, -6, -11]) { const half = (y + 17) * .4; a.beginPath(); a.moveTo(-half, y); a.lineTo(half, y - 2); a.stroke(); } a.fillStyle = '#fff4e0'; a.beginPath(); a.arc(0, -18, 3, 0, TAU); a.fill(); },
  bow(a, t, accent) { a.fillStyle = accent; for (const side of [-1, 1]) { a.beginPath(); a.moveTo(0, 0); a.quadraticCurveTo(side * 7, -10, side * 13, -5); a.quadraticCurveTo(side * 11, 2, side * 13, 5); a.quadraticCurveTo(side * 6, 5, 0, 0); a.fill(); } a.fillStyle = '#d9503f'; a.beginPath(); a.arc(0, 0, 3, 0, TAU); a.fill(); },
  plume(a, t, accent) { for (const [k, tone] of [[-.5, accent], [0, '#ff93c5'], [.5, '#8de7ff']]) { a.save(); a.rotate(k + Math.sin(t * 2 + k) * .05); a.fillStyle = tone; a.beginPath(); a.moveTo(-1, 3); a.quadraticCurveTo(-6, -12, 2, -21); a.quadraticCurveTo(6, -10, 1, 3); a.fill(); a.restore(); } a.fillStyle = '#d9a94f'; a.beginPath(); a.arc(0, 2, 3.2, 0, TAU); a.fill(); },
  bell(a, t, accent) { a.save(); a.rotate(Math.sin(t * 2.4) * .16); a.fillStyle = accent; a.beginPath(); a.moveTo(-2.5, -13); a.quadraticCurveTo(-5, -4, -9, 1); a.lineTo(9, 1); a.quadraticCurveTo(5, -4, 2.5, -13); a.fill(); a.fillStyle = '#d9503f'; a.fillRect(-6, -4.4, 12, 2.2); a.fillStyle = '#4a5268'; a.beginPath(); a.arc(0, 2.4, 2, 0, TAU); a.fill(); a.restore(); },
  fan(a, t, accent) { for (let i = -3; i <= 3; i += 1) { a.save(); a.rotate(i * .27); a.fillStyle = i % 2 ? accent : '#fff4e0'; a.beginPath(); a.moveTo(0, 3); a.lineTo(-3.4, -15); a.lineTo(3.4, -15); a.fill(); a.restore(); } },
};
/** Sommet du crâne quand le corps n'a pas de regard repérable ; sinon il se déduit des yeux. */
const CROWNS = { drone: [2, -32], mask: [2, -36] };
const RISE = { feral: 11, bat: 12, shell: 11, serpent: 10, fungus: 37, wraith: 19, mystic: 21, scarab: 13 };

const SPAN = 180; const layers = new Map(); const motifs = new Map();
/** Sous-couches réutilisées : la créature d'abord, puis le motif limité à sa silhouette. */
const sheet = (density) => { const canvas = document.createElement('canvas'); canvas.width = canvas.height = SPAN * density; return { canvas, brush: canvas.getContext('2d') }; };

/** Même signature que drawCreature, avec la robe portée (ou null). */
export function drawDressed(ctx, x, y, scale, style, color, facing, stage, t, options = {}, worn = null) {
  if (!worn) { drawCreature(ctx, x, y, scale, style, color, facing, stage, t, options); return; }
  // En ville les silhouettes sont petites : neuf fois moins de points à remplir.
  const density = scale < .6 ? 1 : 3; const cut = `${worn.pattern}${worn.color}${density}`; const own = worn.hat ? cut : density;
  if (!layers.has(own)) layers.set(own, sheet(density));
  const layer = layers.get(own);
  const { mark, ...rest } = options; const { brush } = layer; const half = SPAN / 2;
  const reset = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, SPAN * density, SPAN * density); c.setTransform(density, 0, 0, density, half * density, (half + 14) * density); };
  // Les motifs scintillent douze fois par seconde : inutile de les redessiner à chaque image.
  // Un habit de fête garde son motif : douze habitants peuvent le porter à la fois.
  const beat = worn.hat ? 0 : Math.floor(t * 12);
  if (!motifs.has(cut)) { if (motifs.size > 28) motifs.clear(); motifs.set(cut, sheet(density)); }
  const motif = motifs.get(cut);
  if (motif.beat !== beat) { reset(motif.brush); motif.brush.save(); PATTERNS[worn.pattern](motif.brush, worn, t); motif.brush.restore(); motif.beat = beat; }
  // Chaque habit de fête garde son image pendant un douzième de seconde : reflets et ombres la réutilisent.
  const shot = worn.hat ? `${style}${stage}${Math.floor(t * 12)}${Math.round((rest.walk || 0) * 4)}` : null;
  if (!shot || layer.shot !== shot) {
    layer.shot = shot;
    const seen = []; reset(brush); drawCreature(brush, 0, 0, 1, style, worn.color, 1, stage, t, { ...rest, seen });
    // Le motif se fond dans la silhouette sans effacer l'ombrage peint ; le regard repasse au-dessus.
    brush.setTransform(1, 0, 0, 1, 0, 0);
    brush.globalCompositeOperation = 'source-atop'; brush.globalAlpha = .62; brush.drawImage(motif.canvas, 0, 0);
    brush.globalAlpha = 1; brush.globalCompositeOperation = 'source-over'; drawEyes(brush, seen, worn.accent, rest.closed);
    if (worn.hat) {
      const [matrix, ex, ey] = seen[0] || []; const base = [density, 0, 0, density, half * density, (half + 14) * density];
      if (matrix) { brush.setTransform(matrix); brush.translate(ex - 4, ey - (RISE[style] || 12)); } else { brush.setTransform(...base); brush.translate(...(CROWNS[style] || [0, -34])); }
      brush.lineCap = 'round'; HATS[worn.hat](brush, t, worn.accent);
    }
  }
  ctx.save(); ctx.translate(x, y); ctx.scale((facing >= 0 ? 1 : -1) * scale, scale);
  if (mark) for (let i = 0; i < 6; i += 1) { const a = t * .7 + i * TAU / 6; ctx.fillStyle = mixColor(worn.accent, '#ffffff', .2, .8); ctx.beginPath(); ctx.arc(Math.cos(a) * 45, 6 + Math.sin(a) * 15, 1.6, 0, TAU); ctx.fill(); }
  ctx.drawImage(layer.canvas, -half, -half - 14, SPAN, SPAN);
  // Poussière de la robe : quelques éclats qui montent.
  if (!worn.hat) for (let i = 0; i < 7; i += 1) { const life = (t * .32 + spread(i, 11)) % 1; ctx.fillStyle = mixColor(worn.accent, '#ffffff', .25, Math.sin(life * Math.PI) * .85); ctx.beginPath(); ctx.arc(spread(i, 12) * 84 - 42 + Math.sin(t + i) * 4, 26 - life * 66, 1.1 + spread(i, 13), 0, TAU); ctx.fill(); }
  ctx.restore();
}
