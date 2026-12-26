/*
 * Créatures, habitants et Gardien : anatomies procédurales originales.
 * Repère local : la créature regarde à droite, ses appuis touchent y ≈ 34.
 * `options` : closed (paupières), walk (0..1, allure), attack (0..1), hurt (0..1), mark (lien fort / gardien), pale (Architecte).
 */
const TAU = Math.PI * 2;
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const mixCache = new Map();

const channels = (hex) => {
  // Une couleur déjà mélangée peut l'être à nouveau.
  if (String(hex).startsWith('rgb')) return hex.match(/[\d.]+/g).slice(0, 3).map(Number);
  const value = Number.parseInt(String(hex).replace('#', '').slice(0, 6), 16) || 0;
  return [value >> 16 & 255, value >> 8 & 255, value & 255];
};
/** Mélange de deux couleurs, mémorisé : appelé des centaines de fois par image. */
export function mixColor(from, to, amount, alpha = 1) {
  const key = `${from}${to}${amount}${alpha}`;
  let result = mixCache.get(key);
  if (!result) {
    const a = channels(from); const b = channels(to);
    result = `rgba(${a.map((channel, index) => Math.round(channel + (b[index] - channel) * amount)).join(',')},${alpha})`;
    if (mixCache.size > 1500) mixCache.clear();
    mixCache.set(key, result);
  }
  return result;
}

/** Palette d'une créature : pelage, ombre, profondeur, lumière et énergie. */
function palette(color, pale) {
  const base = pale ? '#c9cfe6' : color;
  return {
    key: base,
    pale,
    base: mixColor(base, '#20263a', .2),
    lit: mixColor(base, '#fff6e8', .42),
    shade: mixColor(base, '#101426', .62),
    deep: mixColor(base, '#080b16', .84),
    dark: mixColor(base, '#1c2136', .74),
    bone: mixColor(base, '#f4ead6', .78),
    glow: mixColor(color, '#ffffff', .3),
    ink: mixColor(base, '#05060f', .8, .55),
    soft: (alpha) => mixColor(color, '#ffffff', .15, alpha),
  };
}

/** Grain des corps : une tuile par matière, peinte une fois puis posée dans chaque forme en suivant son mouvement. */
const COATS = Object.freeze({ feral: 'fur', dread: 'fur', bat: 'fur', wing: 'feather', seraph: 'feather', serpent: 'scale', shell: 'hide', titan: 'stone', scarab: 'chitin', fungus: 'felt', drone: 'metal', wraith: 'cloth', mask: 'plume', cloth: 'cloth' });
const TILE = 32; const GRAIN = 4; const grains = new Map();
const pick = (index, salt) => { const value = Math.sin(index * 91.7 + salt * 47.3) * 9871.31; return value - Math.floor(value); };
const strands = (count, length, slope, width, alpha) => (c) => {
  for (let i = 0; i < count; i += 1) {
    const x = pick(i, 1) * TILE; const y = pick(i, 2) * TILE; const l = length * (.6 + pick(i, 3) * .7); const bend = (pick(i, 4) - .5) * 2;
    c.strokeStyle = i % 5 < 2 ? `rgba(255,246,228,${alpha * .8})` : `rgba(8,8,22,${alpha})`; c.lineWidth = width * (.7 + pick(i, 5) * .6);
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - l * .5 + bend, y + l * slope * .4, x - l, y + l * slope); c.stroke();
  }
};
const arcs = (step, light, dark) => (c) => {
  for (let row = 0; row < TILE / step * 2; row += 1) for (let i = 0; i <= TILE / step; i += 1) {
    const x = i * step + row % 2 * step / 2; const y = row * step / 2;
    c.fillStyle = `rgba(255,250,235,${light})`; c.beginPath(); c.arc(x, y, step * .5, .5, 2.2); c.fill();
    c.strokeStyle = `rgba(6,8,22,${dark})`; c.lineWidth = .7; c.beginPath(); c.arc(x, y, step * .56, .1, Math.PI - .1); c.stroke();
  }
};
const flecks = (count, size, alpha) => (c) => {
  for (let i = 0; i < count; i += 1) { c.fillStyle = i % 3 ? `rgba(6,8,20,${alpha})` : `rgba(255,248,232,${alpha})`; c.beginPath(); c.ellipse(pick(i, 1) * TILE, pick(i, 2) * TILE, size * (.4 + pick(i, 3)), size * (.3 + pick(i, 4) * .6), pick(i, 5) * 3, 0, TAU); c.fill(); }
};
const GRAINS = {
  fur: strands(420, 3.1, .6, .42, .22), plume: strands(120, 4, 1.6, .5, .2), felt: flecks(150, .9, .17),
  feather: arcs(6.4, .1, .34), scale: arcs(4, .16, .42),
  hide(c) { flecks(90, 1.5, .16)(c); strands(26, 6, .3, .6, .26)(c); },
  stone(c) { flecks(120, 1.5, .2)(c); for (let i = 0; i < 7; i += 1) { let x = pick(i, 7) * TILE; let y = pick(i, 8) * TILE; c.strokeStyle = 'rgba(6,8,20,.5)'; c.lineWidth = .8; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k += 1) { x += (pick(i * 5 + k, 9) - .5) * 11; y += pick(i * 5 + k, 6) * 6; c.lineTo(x, y); } c.stroke(); } },
  chitin(c) { strands(46, 9, .12, .55, .24)(c); flecks(60, .7, .3)(c); },
  marble(c) { for (let i = 0; i < 9; i += 1) { c.strokeStyle = `rgba(92,84,140,${.16 + pick(i, 3) * .2})`; c.lineWidth = .4 + pick(i, 4) * .5; const x = pick(i, 1) * TILE; const y = pick(i, 2) * TILE; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 6, y + 3, x + 2, y + 9, x + 11, y + 13); c.stroke(); } },
  metal(c) { for (let i = 0; i < 90; i += 1) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.1)' : 'rgba(5,8,18,.16)'; c.fillRect(pick(i, 1) * TILE, pick(i, 2) * TILE, 2 + pick(i, 3) * 9, .4); } },
  cloth(c) { for (let i = 0; i < TILE; i += 1.6) { c.fillStyle = 'rgba(8,8,24,.1)'; c.fillRect(i, 0, .6, TILE); c.fillStyle = 'rgba(255,246,232,.06)'; c.fillRect(0, i, TILE, .6); } },
};
function getGrain(ctx, name) {
  if (!name || typeof DOMMatrix === 'undefined') return null;
  if (grains.has(name)) return grains.get(name);
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = TILE * GRAIN; const c = canvas.getContext('2d');
  // Chaque trait est répété aux quatre coins : la tuile se raccorde sans couture.
  for (const [x, y] of [[0, 0], [TILE, 0], [0, -TILE], [TILE, -TILE]]) { c.setTransform(GRAIN, 0, 0, GRAIN, x * GRAIN, y * GRAIN); c.lineCap = 'round'; GRAINS[name](c); }
  const pattern = ctx.createPattern(canvas, 'repeat'); pattern?.setTransform(new DOMMatrix([1 / GRAIN, 0, 0, 1 / GRAIN, 0, 0])); grains.set(name, pattern);
  return pattern;
}

function makeBrush(ctx, colors, closed = false, seen = null, coat = null) {
  const art = { grain: getGrain(ctx, coat) };
  const paint = (top, bottom, upper = colors.lit, lower = colors.shade, middle = colors.base) => {
    const gradient = ctx.createLinearGradient(-4, top, 5, bottom);
    gradient.addColorStop(0, upper); gradient.addColorStop(.42, middle); gradient.addColorStop(1, lower);
    ctx.fillStyle = gradient; ctx.fill();
    if (art.grain) { ctx.fillStyle = art.grain; ctx.fill(); }
  };
  /** Forme peinte, cernée d'un trait fin qui sépare les plans. */
  const shape = (top, bottom, trace, upper, lower, middle) => { ctx.beginPath(); trace(ctx); ctx.closePath(); paint(top, bottom, upper, lower, middle); ctx.lineWidth = .8; ctx.strokeStyle = colors.ink; ctx.stroke(); };
  const ball = (x, y, rx, ry = rx, upper, lower, middle, angle = 0) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, angle, 0, TAU); paint(y - ry, y + ry, upper, lower, middle);
  };
  /** Membre effilé : enveloppe de deux cercles. */
  const limb = (x1, y1, r1, x2, y2, r2, upper, lower, middle) => {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath(); ctx.arc(x1, y1, r1, angle + Math.PI / 2, angle - Math.PI / 2); ctx.arc(x2, y2, r2, angle - Math.PI / 2, angle + Math.PI / 2); ctx.closePath();
    paint(Math.min(y1 - r1, y2 - r2), Math.max(y1 + r1, y2 + r2), upper, lower, middle);
  };
  const far = [colors.shade, colors.deep, colors.dark];
  /** Patte à deux segments : l'articulation est déduite des longueurs. */
  const leg = (hipX, hipY, footX, footY, bend, thick, thin, tones = []) => {
    const dx = footX - hipX; const dy = footY - hipY;
    const span = Math.hypot(dx, dy) || 1;
    const length = Math.max(span * .53, Math.abs(bend));
    const offset = Math.sqrt(Math.max(0, length * length - span * span / 4)) * Math.sign(bend);
    const kneeX = hipX + dx / 2 + dy / span * offset; const kneeY = hipY + dy / 2 - dx / span * offset;
    limb(hipX, hipY, thick, kneeX, kneeY, (thick + thin) / 2, ...tones);
    limb(kneeX, kneeY, (thick + thin) / 2, footX, footY - thin, thin, ...tones);
    ctx.beginPath(); ctx.ellipse(footX + thin * .7, footY - thin * .55, thin * 1.75, thin * .95, 0, 0, TAU); paint(footY - thin * 2, footY, ...tones);
  };
  const glow = (x, y, radius, alpha = 1) => {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 3);
    halo.addColorStop(0, colors.soft(.55 * alpha)); halo.addColorStop(1, colors.soft(0));
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, radius * 3, 0, TAU); ctx.fill();
  };
  const eye = (x, y, radius, tilt = 0) => {
    seen?.push([ctx.getTransform(), x, y, radius, tilt]);
    if (closed) { ctx.lineWidth = 1.7; ctx.strokeStyle = '#0a0d18'; ctx.beginPath(); ctx.arc(x, y - radius * .5, radius * 1.4, .35, 2.8); ctx.stroke(); return; }
    glow(x, y, radius, .7);
    ctx.fillStyle = '#080a14'; ctx.beginPath(); ctx.ellipse(x, y, radius * 1.42, radius * 1.18, tilt, 0, TAU); ctx.fill();
    const iris = ctx.createRadialGradient(x, y + radius * .4, radius * .1, x, y, radius * 1.15); iris.addColorStop(0, '#fffbe8'); iris.addColorStop(.45, colors.glow); iris.addColorStop(1, colors.shade);
    ctx.fillStyle = iris; ctx.beginPath(); ctx.ellipse(x + radius * .1, y, radius * 1.12, radius, tilt, 0, TAU); ctx.fill();
    ctx.fillStyle = '#06070f'; ctx.beginPath(); ctx.ellipse(x + radius * .22, y, radius * .3, radius * .78, tilt * .5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + radius * .5, y - radius * .4, radius * .32, 0, TAU); ctx.arc(x - radius * .4, y + radius * .4, radius * .15, 0, TAU); ctx.fill();
    // Paupière : elle donne l'expression.
    ctx.strokeStyle = colors.deep; ctx.lineWidth = radius * .5; ctx.beginPath(); ctx.ellipse(x, y, radius * 1.35, radius * 1.2, tilt, Math.PI * 1.06, Math.PI * 1.88); ctx.stroke();
  };
  const bare = (draw) => { const kept = art.grain; art.grain = null; draw(); art.grain = kept; };
  /** Mèches effilées : [x, y, angle, longueur, largeur]. */
  const tufts = (list, ...tones) => { for (const [x, y, a, length, width] of list) { const nx = -Math.sin(a) * width; const ny = Math.cos(a) * width; const tx = x + Math.cos(a) * length; const ty = y + Math.sin(a) * length; ctx.beginPath(); ctx.moveTo(x - nx, y - ny); ctx.quadraticCurveTo(x + Math.cos(a) * length * .55 - nx * .9, y + Math.sin(a) * length * .55 - ny * .9, tx, ty); ctx.quadraticCurveTo(x + Math.cos(a) * length * .4 + nx, y + Math.sin(a) * length * .4 + ny, x + nx, y + ny); paint(Math.min(y, ty) - width, Math.max(y, ty) + width, ...tones); } };
  /** Griffes posées au bout d'une patte. */
  const claws = (x, y, size) => { ctx.fillStyle = colors.bone; for (let k = 0; k < 3; k += 1) { const cx = x + (k - .2) * size * 1.1; ctx.beginPath(); ctx.moveTo(cx - size * .4, y - size * 1.2); ctx.quadraticCurveTo(cx + size * .9, y - size * 1.1, cx + size * .9, y + size * .15); ctx.quadraticCurveTo(cx + size * .2, y - size * .3, cx - size * .4, y - size * .4); ctx.fill(); } };
  const line = (width, stroke, trace) => { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.beginPath(); trace(ctx); ctx.stroke(); };
  const crystal = (x, y, height, width, lean = 0) => {
    ctx.beginPath(); ctx.moveTo(x - width, y); ctx.lineTo(x + lean - width * .3, y - height); ctx.lineTo(x + lean + width * .35, y - height * .84); ctx.lineTo(x + width, y); ctx.closePath();
    bare(() => paint(y - height, y, '#ffffff', colors.dark, colors.glow));
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(x - width * .5, y); ctx.lineTo(x + lean - width * .3, y - height); ctx.lineTo(x + lean, y - height * .8); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  };
  return Object.assign(art, { shape, ball, limb, leg, eye, glow, line, crystal, far, tufts, claws, bare });
}

/** Fauve : échine basse, crinière et queue en panache. */
function drawFeral(ctx, art, colors, pose, stage, dread) {
  const { swing, lift, t, attack } = pose;
  const crouch = attack * 4;
  const foot = (phase, x) => [x + Math.sin(swing + phase) * 8 * pose.walk, 34 - Math.max(0, Math.cos(swing + phase)) * 6 * pose.walk];
  const tail = Math.sin(t * 2.4) * 5 + Math.sin(swing) * 3 * pose.walk;
  // Queue en panache : une seule masse, hérissée de mèches.
  const spine = (k) => [-27 - k * 27, -1 - k * 16 - Math.sin(k * 2.6) * 6 + tail * k];
  const thick = (k) => 4.4 + Math.sin(Math.min(1, k * 1.15) * Math.PI) * 6.4;
  const locks = [];
  for (let index = 1; index < 13; index += 1) { const k = index / 13; const [x, y] = spine(k); locks.push([x + 3, y + thick(k) * .35, 2.35 + k * .55, 9 + thick(k) * .5, 3.2], [x + 2, y - thick(k) * .4, 3.55 + k * .4, 8 + thick(k) * .4, 2.8]); }
  art.tufts(locks, colors.base, colors.deep, colors.shade);
  art.shape(-32 + tail, 6, (c) => { for (let index = 0; index <= 10; index += 1) { const [x, y] = spine(index / 10); c.lineTo(x, y - thick(index / 10) * .8); } for (let index = 10; index >= 0; index -= 1) { const [x, y] = spine(index / 10); c.lineTo(x, y + thick(index / 10) * .7); } });
  { const [x, y] = spine(1); art.tufts([[x + 5, y + 3, 3.1, 14, 3.4], [x + 5, y, 3.55, 17, 4], [x + 6, y - 3, 3.95, 14, 3.4]], colors.glow, colors.base, colors.lit); }
  const [fx1, fy1] = foot(Math.PI, -13); const [fx2, fy2] = foot(0, 21);
  art.leg(-15, 6, fx1, fy1, 14, 7, 3, art.far); art.leg(17, 5, fx2, fy2, -12, 5.6, 2.9, art.far);
  // Torse puissant, taille creusée.
  art.shape(-20 + crouch, 24, (c) => { c.moveTo(-32, 2 + crouch); c.bezierCurveTo(-30, -16, -10, -13 + crouch, 4, -15 + crouch); c.bezierCurveTo(20, -21 + crouch, 31, -10, 29, 5); c.bezierCurveTo(27, 21, 11, 22, 1, 13); c.bezierCurveTo(-10, 10, -18, 22, -27, 17); c.bezierCurveTo(-33, 13, -33, 7, -32, 2); });
  // Poitrail et ventre plus clairs, mèches de flanc.
  art.tufts([[21, 6, 1.9, 13, 4], [25, 1, 1.6, 14, 4], [28, -5, 1.4, 13, 3.6]], colors.bone, colors.base, colors.lit);
  art.tufts([[-6, 9, 2.5, 9, 3], [1, 12, 2.4, 8, 3], [8, 15, 2.3, 8, 3], [-28, 10, 2.5, 8, 3]], colors.base, colors.deep, colors.shade);
  const [nx1, ny1] = foot(0, -22); const [nx2, ny2] = foot(Math.PI, 15);
  art.leg(-22, 5, nx1, ny1, 14.5, 9, 3.4); art.leg(14, 5, nx2, ny2, -12, 7, 3.2);
  art.claws(nx1 + 6, ny1, 1.9); art.claws(nx2 + 6, ny2, 1.8);
  art.tufts([[-24, 8, 2.2, 10, 3.4], [-19, 12, 1.9, 9, 3], [11, 9, 2.1, 9, 2.8]], colors.lit, colors.shade, colors.base);
  ctx.save(); ctx.translate(23 + attack * 4, -12 + lift + crouch); ctx.rotate(Math.sin(t * 1.3) * .05 + attack * .16);
  // Crinière en mèches superposées.
  for (let index = 0; index < 7; index += 1) {
    const a = 2.25 + index * .42; const length = 17 + stage * 3 + Math.sin(t * 3 + index) * 1.5;
    art.shape(-20, 22, (c) => { c.moveTo(Math.cos(a - .34) * 8, 2 + Math.sin(a - .34) * 9); c.quadraticCurveTo(Math.cos(a - .1) * length * .8, 2 + Math.sin(a - .1) * length * .7, Math.cos(a) * length, 3 + Math.sin(a) * length); c.quadraticCurveTo(Math.cos(a + .2) * 11, 2 + Math.sin(a + .2) * 11, Math.cos(a + .34) * 8, 2 + Math.sin(a + .34) * 9); }, index % 2 ? colors.base : colors.lit, colors.deep, index % 2 ? colors.dark : colors.base);
  }
  const ear = (x, tones) => art.shape(-29, -6, (c) => { c.moveTo(x - 5, -7); c.quadraticCurveTo(x - 6, -20 - stage, x - 1, -26 - stage * 2); c.quadraticCurveTo(x + 6, -17, x + 5, -7); }, ...tones);
  ear(5, art.far); ear(-3, [colors.lit, colors.shade, colors.base]);
  ctx.fillStyle = colors.soft(.5); ctx.beginPath(); ctx.moveTo(-5, -9); ctx.lineTo(-3.5, -20 - stage); ctx.lineTo(-.5, -9); ctx.fill();
  art.ball(1, -1, 12.5, 11);
  art.tufts([[-4, 4, 2.5, 11, 3], [-1, 7, 2.1, 10, 3], [4, 8, 1.8, 8, 2.6]], colors.bone, colors.base, colors.lit);
  const jaw = 2 + attack * 7;
  art.shape(2, 14, (c) => { c.moveTo(5, 4); c.lineTo(22, 5 + jaw); c.quadraticCurveTo(14, 12 + jaw, 3, 9); }, colors.shade, colors.deep, colors.dark);
  art.shape(-6, 9, (c) => { c.moveTo(5, -6); c.quadraticCurveTo(19, -5, 25, 1); c.quadraticCurveTo(25, 6, 19, 6.5); c.quadraticCurveTo(11, 8, 4, 6); }, colors.lit, colors.shade, colors.base);
  art.bare(() => art.shape(1, 8, (c) => { c.moveTo(9, 3); c.quadraticCurveTo(18, 3.5, 24, 3); c.quadraticCurveTo(23, 7, 17, 6.8); c.quadraticCurveTo(12, 7.4, 9, 6); }, colors.bone, colors.base, colors.lit));
  ctx.fillStyle = '#0b0e19'; ctx.beginPath(); ctx.ellipse(24, 0, 3, 2.3, .2, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(24.4, -1, 1.1, .5, .2, 0, TAU); ctx.fill();
  art.line(.5, 'rgba(255,248,232,.65)', (c) => { for (let k = 0; k < 3; k += 1) { c.moveTo(18, 3 + k); c.quadraticCurveTo(13, 5 + k * 2.4, 6, 4 + k * 4.4); } });
  ctx.fillStyle = '#f7f3e8'; for (const x of [12, 17, 21]) { ctx.beginPath(); ctx.moveTo(x - 1.2, 6); ctx.lineTo(x, 9 + (dread ? 3 : 0)); ctx.lineTo(x + 1.3, 6); ctx.fill(); }
  art.eye(8, -3.5, 2.6, .25);
  if (stage >= 2 || dread) art.crystal(1, -10, 12 + stage * 3, 2.8, -5);
  if (dread) for (const side of [0, 7]) art.line(3.4 - side * .15, side ? colors.dark : colors.bone, (c) => { c.moveTo(-1 + side, -9); c.bezierCurveTo(-14 + side, -20, -24 + side, -30, -12 + side, -42); });
  ctx.restore();
  // Dos : épines cristallines et veines d'énergie.
  for (let index = 0; index < 2 + stage * (dread ? 2 : 1); index += 1) art.crystal(9 - index * 7, -13 + index * .6 + crouch, 7 + stage * 2.6 - Math.abs(index - 2), 2.7, -5);
  art.line(1.5, colors.soft(.8), (c) => { c.moveTo(-26, 4); c.quadraticCurveTo(-14, -4, -5, 3); c.lineTo(6, -3); c.moveTo(-5, 3); c.lineTo(-1, 9); });
}

/** Rempart : tortue de basalte dont la carapace est plaquée d'hexagones. */
function drawShell(ctx, art, colors, pose, stage) {
  const { swing, lift, t, attack } = pose;
  const foot = (phase, x) => [x + Math.sin(swing + phase) * 5 * pose.walk, 34 - Math.max(0, Math.cos(swing + phase)) * 4 * pose.walk];
  for (const [x, phase] of [[-13, Math.PI], [17, 0]]) { const [fx, fy] = foot(phase, x); art.leg(x, 14, fx, fy, 6, 7, 5, art.far); }
  ctx.save(); ctx.translate(31 + attack * 8, 5 + lift);
  art.limb(-14, 4, 8, 0, 0, 7); art.ball(4, -2, 10.5, 9);
  art.shape(-14, 0, (c) => { c.moveTo(-6, -5); c.quadraticCurveTo(4, -17, 15, -4); c.quadraticCurveTo(6, -7, -6, -5); }, colors.bone, colors.dark, colors.shade);
  art.shape(-3, 8, (c) => { c.moveTo(9, -4); c.quadraticCurveTo(20, 0, 15, 7); c.quadraticCurveTo(9, 6, 7, 3); }, colors.bone, colors.shade, colors.bone);
  art.eye(6.5, -2.5, 2.4); ctx.restore();
  art.shape(4, 24, (c) => { c.moveTo(-34, 12); c.quadraticCurveTo(0, 28, 33, 12); c.lineTo(28, 6); c.lineTo(-30, 6); }, colors.bone, colors.dark, colors.shade);
  const dome = (c) => { c.moveTo(-36, 13); c.bezierCurveTo(-37, -26, -14, -31, 0, -31); c.bezierCurveTo(18, -31, 35, -20, 34, 13); c.quadraticCurveTo(0, 21, -36, 13); };
  art.shape(-32, 18, dome);
  ctx.save(); ctx.beginPath(); dome(ctx); ctx.clip();
  for (let row = 0; row < 4; row += 1) for (let column = -3; column <= 3; column += 1) {
    const x = column * 17 + (row % 2) * 8.5; const y = -25 + row * 13; const size = 8.6 - Math.abs(x) * .06;
    ctx.beginPath(); for (let k = 0; k < 6; k += 1) { const a = k * TAU / 6 + Math.PI / 6; ctx.lineTo(x + Math.cos(a) * size, y + Math.sin(a) * size * .82); } ctx.closePath();
    const gradient = ctx.createLinearGradient(x, y - 8, x, y + 8); gradient.addColorStop(0, row < 2 ? colors.lit : colors.base); gradient.addColorStop(1, colors.shade); ctx.fillStyle = gradient; ctx.fill();
    if ((row + column + 9) % 3 === 0) { ctx.fillStyle = colors.soft(.35 + .2 * Math.sin(t * 2 + row + column)); ctx.fill(); }
  }
  ctx.restore();
  for (let index = 0; index < 1 + stage; index += 1) art.crystal(-13 + index * 11, -27 + Math.abs(index - 1) * 3, 11 + stage * 4 - Math.abs(index - 1) * 4, 4.4, -2);
  for (const [x, phase] of [[-22, 0], [12, Math.PI]]) { const [fx, fy] = foot(phase, x); art.leg(x, 14, fx, fy, 6, 8.5, 6); }
}

/** Colosse : golem aux épaules-montagnes et cœur incandescent. */
function drawTitan(ctx, art, colors, pose) {
  const { swing, lift, t, attack } = pose; const stride = Math.sin(swing) * 6 * pose.walk;
  art.leg(-11, 12, -13 - stride, 36, 8, 8, 6, art.far); art.leg(11, 12, 13 + stride, 36, -8, 9, 7);
  const arm = (side, tones) => { const reach = side > 0 ? attack * 22 : 0; art.limb(side * 26, -16 + lift, 9, side * 35 + reach * .5, 3, 7, ...tones); art.limb(side * 35 + reach * .5, 3, 8, side * 33 + reach, 20 - reach * .7 + stride * side * .5, 10, ...tones); for (let k = -1; k < 2; k += 1) art.ball(side * 33 + reach + k * 6, 27 - reach * .7 + stride * side * .5, 3.8, 4.4, ...tones); };
  arm(-1, art.far);
  for (let index = 0; index < 5; index += 1) art.crystal(-22 + index * 11, -27 + lift, 22 + (index % 2) * 11, 5, (index - 2) * 4);
  art.shape(-34, 24, (c) => { c.moveTo(-29, -23 + lift); c.lineTo(-12, -33 + lift); c.lineTo(14, -33 + lift); c.lineTo(31, -22 + lift); c.lineTo(20, 9); c.lineTo(12, 21); c.lineTo(-13, 21); c.lineTo(-21, 8); });
  art.shape(-20, 12, (c) => { c.moveTo(-16, -17 + lift); c.lineTo(0, -10 + lift); c.lineTo(17, -17 + lift); c.lineTo(11, 6); c.lineTo(0, 13); c.lineTo(-11, 6); }, colors.shade, colors.deep, colors.dark);
  const beat = .75 + .25 * Math.sin(t * 3); art.glow(1, -1 + lift, 8 * beat); ctx.fillStyle = colors.glow; ctx.beginPath(); ctx.moveTo(1, -10 + lift); ctx.lineTo(8, -1 + lift); ctx.lineTo(1, 8 + lift); ctx.lineTo(-6, -1 + lift); ctx.fill();
  art.line(1.6, colors.soft(.75), (c) => { c.moveTo(-6, -1 + lift); c.lineTo(-17, -8 + lift); c.lineTo(-24, -18 + lift); c.moveTo(8, -1 + lift); c.lineTo(18, -7 + lift); c.lineTo(25, -17 + lift); c.moveTo(1, 8 + lift); c.lineTo(-2, 19); });
  art.shape(-46, -24, (c) => { c.moveTo(-8, -28 + lift); c.lineTo(-9, -41 + lift); c.lineTo(2, -46 + lift); c.lineTo(13, -40 + lift); c.lineTo(12, -27 + lift); }, colors.bone, colors.dark, colors.base);
  art.eye(7, -35 + lift, 2.6);
  arm(1, []);
  const pads = () => { for (const side of [-1, 1]) { art.tufts([0, 1, 2, 3].map((k) => [side * (24 + k * 4), -35 + Math.abs(k - 1) * 3 + lift, 1.57 + side * .2, 6 + k % 2 * 4, 2.6]), '#a9cf7c', '#2c4a34', '#5f8f52'); art.line(1.2, colors.soft(.8), (c) => { c.moveTo(side * 26, -21 + lift); c.lineTo(side * 31, -27 + lift); c.lineTo(side * 35, -20 + lift); c.lineTo(side * 31, -14 + lift); c.closePath(); }); } };
  for (const side of [-1, 1]) art.shape(-34, -8, (c) => { c.moveTo(side * 15, -24 + lift); c.lineTo(side * 24, -38 + lift); c.lineTo(side * 40, -25 + lift); c.lineTo(side * 38, -9 + lift); c.lineTo(side * 21, -9 + lift); });
  pads();
}

/** Scarabée : élytres articulés, cornes et six pattes. */
function drawScarab(ctx, art, colors, pose, stage) {
  const { swing, lift, t, attack } = pose;
  const legs = (tones, offset) => [-17, 0, 16].forEach((x, index) => { const phase = swing + index * 2.1 + offset; art.leg(x, 10, x + (x < 0 ? -9 : 8) + Math.sin(phase) * 6 * pose.walk, 34 - offset - Math.max(0, Math.cos(phase)) * 5 * pose.walk, x < 0 ? 13 : -13, 3.6, 1.9, tones); });
  legs(art.far, 3);
  const flutter = attack * .35 + Math.max(0, Math.sin(t * 1.1) - .92) * 2;
  if (flutter > .02) { ctx.fillStyle = colors.soft(.35); ctx.beginPath(); ctx.ellipse(-24, -21, 27, 9, .5 + Math.sin(t * 60) * .12, 0, TAU); ctx.fill(); }
  art.shape(-24, 20, (c) => { c.moveTo(-32, 6); c.bezierCurveTo(-30, -22, 6, -26, 17, -10); c.lineTo(17, 13); c.quadraticCurveTo(-12, 24, -32, 6); }, colors.shade, colors.deep, colors.dark);
  ctx.save(); ctx.translate(14, -10); ctx.rotate(flutter); ctx.translate(-14, 10);
  art.shape(-28 + lift, 14, (c) => { c.moveTo(-34, 8); c.bezierCurveTo(-34, -25, 3, -32, 16, -13); c.bezierCurveTo(18, -3, 14, 5, 9, 9); c.quadraticCurveTo(-14, 17, -34, 8); });
  art.line(1.4, colors.deep, (c) => { c.moveTo(15, -12); c.quadraticCurveTo(-10, -9, -33, 6); });
  for (let index = 0; index < 4; index += 1) { ctx.fillStyle = colors.soft(.75); ctx.beginPath(); ctx.ellipse(6 - index * 9, -15 + index * 3.6, 2.7, 1.6, -.4, 0, TAU); ctx.fill(); }
  art.line(.7, colors.deep, (c) => { for (let k = 1; k < 5; k += 1) { c.moveTo(13 - k, -14 + k * 5); c.quadraticCurveTo(-10, -17 + k * 6.4, -33, 1 + k * 1.6); } });
  const sheen = ctx.createLinearGradient(-28, -20, 10, -10); sheen.addColorStop(0, 'rgba(120,255,214,0)'); sheen.addColorStop(.45, 'rgba(150,255,226,.5)'); sheen.addColorStop(.7, 'rgba(255,190,250,.42)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.beginPath(); ctx.ellipse(-9, -17, 19, 4.6, -.2, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.translate(20 + attack * 5, -1 + lift);
  art.ball(0, 1, 11, 12); art.ball(9, 5, 7.5, 7, colors.base, colors.deep, colors.shade);
  art.line(4 + stage * .6, colors.bone, (c) => { c.moveTo(4, -6); c.bezierCurveTo(12, -20, 20, -24 - stage * 2, 29, -17 - stage * 3); });
  art.line(3, colors.dark, (c) => { c.moveTo(13, 9); c.quadraticCurveTo(23, 10, 23, 3 - attack * 3); c.moveTo(12, 11); c.quadraticCurveTo(20, 17, 25, 11 + attack * 3); });
  art.eye(9, 1.5, 2.5); ctx.restore();
  legs([], 0);
}

/** Ailes emplumées : trois rangs de rémiges qui battent autour de l'épaule. */
function wing(ctx, art, colors, x, y, side, flap, span, tones) {
  ctx.save(); ctx.translate(x, y); ctx.scale(side, 1); ctx.rotate(flap);
  for (let index = 8; index >= 0; index -= 1) {
    const k = index / 8; const a = -.95 + k * 1.55; const length = span * (1 - k * .5);
    art.shape(-span * .7, span * .5, (c) => { c.moveTo(2, 0); c.quadraticCurveTo(Math.cos(a - .16) * length * .7, Math.sin(a - .16) * length * .7, Math.cos(a) * length, Math.sin(a) * length); c.quadraticCurveTo(Math.cos(a + .2) * length * .72, Math.sin(a + .2) * length * .72, 3, 5); }, index % 2 ? tones[2] : tones[0], tones[1], tones[2]);
    art.line(.8, colors.soft(.5), (c) => { c.moveTo(4, 1); c.quadraticCurveTo(Math.cos(a) * length * .6, Math.sin(a) * length * .6, Math.cos(a) * length * .95, Math.sin(a) * length * .95); });
  }
  for (let row = 0; row < 2; row += 1) for (let index = 6; index >= 0; index -= 1) { const k = index / 6; art.tufts([[span * .4 * (1 - k), -span * .38 * (1 - k), -.75 + k * 1.2, span * (.42 - row * .14), 3.6]], row ? tones[0] : tones[2], tones[1], row ? tones[0] : tones[2]); }
  art.limb(0, 0, 5, span * .42, -span * .4, 2.4, tones[0], tones[1], tones[2]);
  ctx.restore();
}
function drawWing(ctx, art, colors, pose, stage, seraph) {
  const { t, lift, attack } = pose; const flap = Math.sin(t * 5.2) * .32 - .06 - attack * .5; const hover = -5 + lift * 2;
  const near = [colors.lit, colors.shade, colors.base];
  ctx.translate(0, hover);
  if (seraph) {
    art.line(2.2, colors.soft(.85), (c) => c.ellipse(4, -39, 15, 4.6, -.08, 0, TAU));
    for (let index = 0; index < 7; index += 1) { const a = index * TAU / 7 + t * .5; art.crystal(4 + Math.cos(a) * 17, -36 + Math.sin(a) * 5, 7, 1.5); }
    wing(ctx, art, colors, -3, 2, -1, -flap * .8 + .75, 39, art.far); wing(ctx, art, colors, 3, 2, 1, -flap * .8 + .75, 36, art.far);
  }
  wing(ctx, art, colors, 3, -8, 1, flap, 44 + stage * 4, art.far);
  for (let index = 0; index < 3; index += 1) art.shape(8, 40, (c) => { const x = -5 - index * 4; c.moveTo(-3, 12); c.quadraticCurveTo(x - 9, 25, x - 7 + Math.sin(t * 3 + index) * 3, 37 - index * 3); c.quadraticCurveTo(x + 4, 27, 4, 13); }, index % 2 ? colors.glow : colors.base, colors.deep, colors.shade);
  art.shape(-19, 20, (c) => { c.moveTo(-9, -13); c.bezierCurveTo(5, -21, 16, -9, 12, 4); c.quadraticCurveTo(8, 19, -2, 20); c.bezierCurveTo(-13, 12, -13, -3, -9, -13); });
  for (let row = 0; row < 4; row += 1) art.tufts([0, 1, 2].map((k) => [1 + k * 4 - row, -7 + row * 5.4, 1.5 - k * .1, 7, 2.6]), colors.bone, colors.base, colors.lit);
  art.limb(1, 17, 2.4, 4, 25, 1.7, ...art.far); art.limb(-3, 17, 2.4, -2, 26, 1.7); art.line(1.7, colors.bone, (c) => { for (const x of [4, -2]) { c.moveTo(x, 25); c.lineTo(x + 5, 28); c.moveTo(x, 25); c.lineTo(x + 1, 30); } });
  wing(ctx, art, colors, -4, -8, -1, flap, 47 + stage * 4, near);
  ctx.save(); ctx.translate(7 + attack * 5, -20); ctx.rotate(attack * .2);
  for (let index = 0; index < 3; index += 1) art.shape(-19, -2, (c) => { c.moveTo(-1, -6); c.quadraticCurveTo(-10 - index * 3, -16 + index * 4, -18 - stage * 2, -17 + index * 7); c.quadraticCurveTo(-8, -6 + index * 3, -4, 0); }, colors.glow, colors.shade, colors.base);
  art.tufts([[-3, 5, 2.2, 10, 3.2], [1, 7, 1.9, 10, 3], [5, 6, 1.6, 8, 2.6]], colors.bone, colors.base, colors.lit);
  art.ball(0, 0, 9.5, 8.5);
  art.shape(-3, 7, (c) => { c.moveTo(6, -4); c.quadraticCurveTo(17, -2, 19, 5); c.quadraticCurveTo(11, 4, 6, 5); }, colors.bone, colors.dark, colors.bone);
  art.eye(3.5, -1.5, 2.5, .15); ctx.restore();
}
function drawBat(ctx, art, colors, pose, stage) {
  const { t, lift, attack } = pose; const flap = Math.sin(t * 7) * .4 - attack * .4; ctx.translate(0, -5 + lift * 2);
  const membrane = (side, tones) => {
    ctx.save(); ctx.translate(side * 6, -5); ctx.scale(side, 1); ctx.rotate(flap); const span = 43 + stage * 4;
    art.shape(-26, 24, (c) => { c.moveTo(0, -3); c.lineTo(span * .42, -25); c.quadraticCurveTo(span * .8, -21, span, 5); c.quadraticCurveTo(span * .78, 2, span * .7, 17); c.quadraticCurveTo(span * .5, 6, span * .4, 21); c.quadraticCurveTo(span * .22, 9, 2, 15); }, ...tones);
    art.line(2.2, colors.dark, (c) => { c.moveTo(0, 0); c.lineTo(span * .42, -25); c.lineTo(span, 5); c.moveTo(span * .42, -25); c.lineTo(span * .7, 17); c.moveTo(span * .42, -25); c.lineTo(span * .4, 21); });
    art.line(.7, colors.soft(.45), (c) => { for (const [x, y] of [[.8, 0], [.58, 6], [.52, 13], [.28, 6], [.2, 12]]) { c.moveTo(span * .42, -23); c.quadraticCurveTo(span * (x + .05), -9, span * x, y); } });
    art.crystal(span * .42, -23, 7, 1.7, 2); ctx.restore();
  };
  membrane(1, art.far); membrane(-1, [colors.lit, colors.deep, colors.shade]);
  art.shape(-14, 23, (c) => { c.moveTo(-11, -8); c.quadraticCurveTo(1, -17, 13, -7); c.bezierCurveTo(15, 9, 6, 20, 0, 23); c.bezierCurveTo(-8, 18, -14, 8, -11, -8); });
  for (let index = 0; index < 4; index += 1) art.line(1.4, colors.soft(.4), (c) => { c.moveTo(-6 + index, -1 + index * 5); c.quadraticCurveTo(1, 3 + index * 5, 8 - index, -1 + index * 5); });
  art.tufts([[-9, -6, 1.9, 12, 3.4], [-4, -4, 1.7, 13, 3.6], [2, -3, 1.57, 14, 3.8], [8, -5, 1.35, 12, 3.4], [12, -7, 1.1, 9, 2.8]], colors.bone, colors.base, colors.lit);
  for (const side of [1, -1]) { art.shape(-42, -12, (c) => { c.moveTo(side * 2, -17); c.quadraticCurveTo(side * 5, -36, side * 15, -41 - stage); c.quadraticCurveTo(side * 17, -24, side * 10, -14); }, ...(side > 0 ? art.far : [])); ctx.fillStyle = colors.soft(.35); ctx.beginPath(); ctx.moveTo(side * 5, -19); ctx.lineTo(side * 13, -36); ctx.lineTo(side * 9, -18); ctx.fill(); }
  art.ball(1, -13, 11, 9.5); art.ball(6, -9, 6, 4.5, colors.bone, colors.shade, colors.base); art.eye(5, -15, 2.3); art.eye(-3, -15, 2.1);
  ctx.fillStyle = '#fff'; for (const x of [4, 8]) { ctx.beginPath(); ctx.moveTo(x - 1.2, -6); ctx.lineTo(x, -1 + attack * 2); ctx.lineTo(x + 1.2, -6); ctx.fill(); }
}

/** Mystique : esprit drapé, voiles flottants et mains de lumière. */
function drawMystic(ctx, art, colors, pose, stage, sovereign) {
  const { t, lift, attack } = pose; ctx.translate(0, -5 + lift * 2.4);
  if (sovereign) {
    for (let index = 0; index < 11; index += 1) { const a = Math.PI + (index + .5) * Math.PI / 11; const length = 40 + (index % 2) * 9 + Math.sin(t * 1.6 + index) * 2; ctx.save(); ctx.translate(Math.cos(a) * length * .72, -20 + Math.sin(a) * length * .72); ctx.rotate(a + Math.PI / 2); art.crystal(0, 6, 18, 2.8); ctx.restore(); }
    art.line(1.6, colors.soft(.65), (c) => c.arc(0, -20, 27, Math.PI * .98, TAU * 1.01));
  }
  const ribbons = sovereign ? 7 : 5;
  for (let index = 0; index < ribbons; index += 1) {
    const x = -20 + index * 40 / (ribbons - 1); const wave = Math.sin(t * 2.2 + index * 1.3) * 5;
    art.shape(4, 42, (c) => { c.moveTo(x * .55 - 5, 4); c.bezierCurveTo(x - 7, 17, x + wave - 8, 27, x * 1.12 + wave, 38 + (index % 2) * 3); c.bezierCurveTo(x + wave + 4, 26, x + 6, 16, x * .55 + 6, 4); }, index % 2 ? colors.base : colors.shade, index % 2 ? colors.soft(.35) : colors.deep, index % 2 ? colors.shade : colors.dark);
  }
  const hand = (side, tones) => { const x = side * (24 + (side > 0 ? attack * 14 : 0)); const y = 2 + Math.sin(t * 2 + side) * 3 - attack * 9; art.limb(side * 11, -10, 6, x * .82, y - 1, 4.4, ...tones); art.shape(y - 6, y + 13, (c) => { c.moveTo(x * .7, y - 7); c.lineTo(x + side * 4, y - 2); c.quadraticCurveTo(x, y + 15, x * .6, y + 13); }, ...tones); art.glow(x + side * 3, y, 3.4); ctx.fillStyle = colors.glow; ctx.beginPath(); ctx.arc(x + side * 3, y, 3.2 + attack * 2, 0, TAU); ctx.fill(); };
  hand(1, art.far);
  art.shape(-21, 24, (c) => { c.moveTo(-13, -16); c.quadraticCurveTo(0, -22, 13, -16); c.bezierCurveTo(16, 2, 24, 14, 22, 21); c.quadraticCurveTo(10, 14, 1, 24); c.quadraticCurveTo(-10, 14, -22, 21); c.bezierCurveTo(-23, 10, -15, 0, -13, -16); });
  art.shape(-14, 22, (c) => { c.moveTo(-3, -15); c.lineTo(7, -15); c.quadraticCurveTo(10, 4, 4, 21); c.quadraticCurveTo(-3, 4, -3, -15); }, colors.shade, colors.deep, colors.dark);
  for (let index = 0; index < 3; index += 1) art.bare(() => art.crystal(3, -2 + index * 8, 6.4 - index, 1.9));
  art.line(1.1, colors.bone, (c) => { c.moveTo(-21, 17); c.quadraticCurveTo(-10, 11, 0, 20); c.quadraticCurveTo(10, 11, 21, 17); });
  art.line(.7, colors.soft(.75), (c) => { for (let k = -4; k <= 4; k += 1) { const x = k * 4.4; const y = 12 + Math.abs(k) * .5; c.moveTo(x - 1.6, y); c.lineTo(x, y - 2.4); c.lineTo(x + 1.6, y); c.lineTo(x, y + 2.4); c.closePath(); } for (const side of [-1, 1]) for (let k = 0; k < 3; k += 1) { c.moveTo(side * (8 + k * 2.6), -6); c.quadraticCurveTo(side * (11 + k * 2.6), 4, side * (13 + k * 3), 13); } });
  hand(-1, []);
  art.shape(-19, -3, (c) => { c.moveTo(-15, -15); c.quadraticCurveTo(0, -22, 15, -15); c.lineTo(20, -5); c.quadraticCurveTo(12, -8, 8, -2); c.quadraticCurveTo(0, -9, -7, -2); c.quadraticCurveTo(-12, -8, -20, -5); }, colors.lit, colors.shade, colors.base);
  art.line(1, colors.bone, (c) => { c.moveTo(-19, -6); c.quadraticCurveTo(-12, -9, -7, -3); c.quadraticCurveTo(0, -10, 8, -3); c.quadraticCurveTo(12, -9, 19, -6); });
  art.shape(-45, -13, (c) => { c.moveTo(-14, -14); c.bezierCurveTo(-19, -34, -8, -43, -3 - stage, -46 - stage * 2); c.bezierCurveTo(9, -41, 17, -30, 14, -15); c.quadraticCurveTo(0, -9, -14, -14); });
  ctx.fillStyle = colors.bone; ctx.beginPath(); ctx.ellipse(4, -24, 10, 11, .08, 0, TAU); ctx.fill(); ctx.fillStyle = '#080a14'; ctx.beginPath(); ctx.ellipse(4, -24, 8.6, 9.6, .08, 0, TAU); ctx.fill();
  art.eye(1, -24, 2.1); art.eye(8, -24, 2.1);
  if (sovereign) { for (const x of [-9, -2, 5, 12]) art.crystal(x, -33 - (x === -2 || x === 5 ? 6 : 0), x === -2 || x === 5 ? 19 : 13, 2.4, (x - 1) * .3); } else if (!colors.pale) for (const side of [-1, 1]) art.line(3, colors.bone, (c) => { c.moveTo(2 + side * 9, -34); c.quadraticCurveTo(2 + side * 21, -38, 2 + side * 17, -49 - stage * 2); });
}

function drawSerpent(ctx, art, colors, pose, stage) {
  const { t, attack } = pose; const count = 22; const point = (k) => [-42 + k * 62, 24 - Math.sin(k * 5.4 + .5 + Math.sin(t * 2.2) * .22) * 9 - Math.max(0, k - .62) * 82 + Math.sin(t * 3 - k * 7) * 2];
  for (let index = 0; index <= count; index += 1) {
    const k = index / count; const [x, y] = point(k); const r = 3 + Math.sin(Math.min(1, k * 1.35) * Math.PI * .56) * 7.6;
    if (index % 3 === 0 && k < .95) art.crystal(x - 1, y - r + 2, 5 + stage * 1.6, 2, -3);
    art.ball(x, y, r, r, index % 2 ? colors.lit : colors.base, colors.deep, index % 2 ? colors.base : colors.dark);
    ctx.fillStyle = mixColor(colors.key, '#f4ead6', .6, .6); ctx.beginPath(); ctx.ellipse(x + 1, y + r * .55, r * .62, r * .26, 0, 0, TAU); ctx.fill();
  }
  const [hx, hy] = point(1); ctx.save(); ctx.translate(hx + 4 + attack * 13, hy - 4 + attack * 6); ctx.rotate(attack * .3);
  art.shape(-20, 17, (c) => { c.moveTo(-5, -17 - stage); c.quadraticCurveTo(-23, -9, -17, 6); c.quadraticCurveTo(-13, 16, -1, 15); c.lineTo(5, -4); }, colors.lit, colors.deep, colors.shade);
  for (let index = 0; index < 3; index += 1) art.line(1.4, colors.soft(.7), (c) => { c.moveTo(-1, 0); c.lineTo(-13 + index * 2, -10 + index * 9); });
  art.shape(0, 12 + attack * 6, (c) => { c.moveTo(-3, 3); c.lineTo(20, 5 + attack * 9); c.quadraticCurveTo(9, 12 + attack * 6, -4, 9); }, colors.shade, colors.deep, colors.dark);
  art.shape(-11, 6, (c) => { c.moveTo(-6, 2); c.bezierCurveTo(-4, -13, 12, -12, 24, -1); c.quadraticCurveTo(23, 5, 8, 6); });
  ctx.fillStyle = '#fff'; for (const x of [15, 20]) { ctx.beginPath(); ctx.moveTo(x - 1.3, 4); ctx.lineTo(x - .5, 9 + attack * 2); ctx.lineTo(x + 1.2, 3); ctx.fill(); }
  if (attack < .2 && Math.sin(t * 2.7) > .75) art.line(1.2, colors.glow, (c) => { c.moveTo(21, 6); c.lineTo(31, 8); c.lineTo(35, 5); c.moveTo(31, 8); c.lineTo(35, 11); });
  art.eye(8, -3.5, 2.6, .2); ctx.restore();
}

function drawFungus(ctx, art, colors, pose, stage) {
  const { swing, lift, t, attack } = pose; const stride = Math.sin(swing) * 5 * pose.walk;
  art.leg(7, 20, 9 - stride, 35, -4, 5, 4, art.far); art.leg(-7, 20, -8 + stride, 35, 4, 5.4, 4.4, [colors.bone, colors.shade, colors.base]);
  art.limb(11, 3, 4.5, 25 + attack * 11, 9 - attack * 11, 3.6, ...art.far);
  art.shape(-14, 27, (c) => { c.moveTo(-11, -12); c.lineTo(11, -12); c.bezierCurveTo(12, 4, 20, 14, 14, 23); c.quadraticCurveTo(0, 30, -14, 23); c.bezierCurveTo(-20, 12, -12, 4, -11, -12); }, colors.bone, colors.shade, mixColor(colors.key, '#efe0c4', .5));
  art.limb(-12, 4, 4.8, -23 - attack * 3, 13, 3.8, colors.bone, colors.shade, colors.base);
  art.eye(2, 5, 2.7); art.eye(11, 5, 2.4); art.line(1.7, colors.deep, (c) => { c.moveTo(4, 12); c.quadraticCurveTo(8, 15 + attack * 5, 11, 12); });
  const tilt = Math.sin(t * 1.7) * .04; ctx.save(); ctx.translate(0, -10 + lift); ctx.rotate(tilt - attack * .15); const wide = 37 + stage * 3;
  art.shape(-3, 9, (c) => { c.moveTo(-wide + 2, 1); c.quadraticCurveTo(0, 16, wide - 2, 1); c.quadraticCurveTo(0, -4, -wide + 2, 1); }, colors.dark, colors.shade, colors.dark);
  for (let index = -6; index <= 6; index += 1) art.line(1.1, colors.soft(.5), (c) => { c.moveTo(index * 1.8, 0); c.lineTo(index * 4.7, 7 - Math.abs(index) * .75); });
  art.shape(-31, 5, (c) => { c.moveTo(-wide, 2); c.bezierCurveTo(-wide, -23, -15, -31, 1, -31); c.bezierCurveTo(20, -31, wide, -20, wide, 2); c.quadraticCurveTo(0, -6, -wide, 2); });
  [[-23, -10, 5], [-7, -21, 6.6], [12, -15, 5.2], [25, -8, 3.8], [2, -8, 3.1]].forEach(([x, y, r], index) => { art.glow(x, y, r * .7, .5 + .3 * Math.sin(t * 2 + index)); ctx.fillStyle = colors.glow; ctx.beginPath(); ctx.ellipse(x, y, r, r * .72, x * .012, 0, TAU); ctx.fill(); });
  ctx.restore();
  if (stage > 1) { for (const [x, size] of [[-22, .3], [23, .24]]) { art.limb(x, 26, 2.2, x, 34, 2.8, colors.bone, colors.shade, colors.base); art.shape(18, 29, (c) => { c.moveTo(x - 30 * size, 28); c.quadraticCurveTo(x, 6, x + 30 * size, 28); }); } }
}

function drawDrone(ctx, art, colors, pose, stage) {
  const { t, lift, attack } = pose; ctx.translate(0, -6 + lift * 2.6);
  const steel = '#8793aa'; const metal = [mixColor(steel, '#ffffff', .4), '#20273a', mixColor(steel, colors.key, .18)]; const under = ['#4a556d', '#0f1424', '#2a3349'];
  for (const x of [-13, 12]) { const flame = ctx.createLinearGradient(0, 17, 0, 39); flame.addColorStop(0, colors.soft(.85)); flame.addColorStop(1, colors.soft(0)); ctx.fillStyle = flame; ctx.beginPath(); ctx.moveTo(x - 5, 16); ctx.lineTo(x + 5, 16); ctx.lineTo(x, 34 + Math.sin(t * 27 + x) * 4); ctx.fill(); }
  const pod = (x, tones) => { art.limb(x * .55, 2, 3.4, x, -2, 3, ...under); art.shape(-14, 13, (c) => { c.moveTo(x - 7, -12); c.lineTo(x + 6, -14); c.lineTo(x + 9, 5); c.lineTo(x + 2, 13); c.lineTo(x - 8, 8); }, ...tones); ctx.fillStyle = colors.glow; ctx.fillRect(x - 3, -6, 6, 2); };
  pod(29, under);
  art.shape(-26, 20, (c) => { c.moveTo(-22, -13); c.lineTo(-6, -25); c.lineTo(15, -22); c.lineTo(26, -6); c.lineTo(22, 10); c.lineTo(7, 20); c.lineTo(-15, 17); c.lineTo(-26, 3); }, ...metal);
  art.shape(-24, -4, (c) => { c.moveTo(-20, -13); c.lineTo(-6, -24); c.lineTo(13, -21); c.lineTo(8, -10); }, colors.lit, colors.shade, colors.base);
  art.line(1.1, 'rgba(8,11,20,.65)', (c) => { c.moveTo(-25, 3); c.lineTo(0, 5); c.lineTo(7, 19); c.moveTo(-14, 16); c.lineTo(-9, 5); });
  art.ball(11, -3, 11, 11, ...under); art.glow(12, -3, 6); ctx.fillStyle = colors.base; ctx.beginPath(); ctx.arc(12, -3, 7.4, 0, TAU); ctx.fill(); ctx.fillStyle = colors.glow; ctx.beginPath(); ctx.arc(13 + Math.sin(t) * 1.4, -3, 4.2 + attack * 2, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(14, -5, 1.5, 0, TAU); ctx.fill();
  pod(-29, metal);
  art.line(1.5, steel, (c) => { c.moveTo(-7, -23); c.lineTo(-12, -40); if (stage > 1) { c.moveTo(1, -23); c.lineTo(-1, -35); } }); ctx.fillStyle = Math.sin(t * 5) > 0 ? colors.glow : colors.shade; ctx.beginPath(); ctx.arc(-12, -41, 2.4, 0, TAU); ctx.fill();
  art.limb(8, 14, 2.8, 17 + attack * 10, 24 - attack * 8, 2, ...metal); art.line(2, metal[0], (c) => { const x = 17 + attack * 10; const y = 24 - attack * 8; c.moveTo(x, y); c.lineTo(x + 7, y + 1); c.moveTo(x, y); c.lineTo(x + 4, y + 6); });
}

function drawWraith(ctx, art, colors, pose, stage) {
  const { t, lift, attack } = pose; ctx.translate(0, -5 + lift * 2.4); art.glow(0, 0, 14, .5);
  const hem = (scale, tones, alpha) => { ctx.globalAlpha = alpha; art.shape(-36, 40, (c) => { c.moveTo(-15 * scale, -20); c.bezierCurveTo(-23 * scale, 0, -30 * scale, 16, -27 * scale, 27); for (let index = 0; index < 6; index += 1) { const x = (-27 + index * 10) * scale; const wave = Math.sin(t * 2.6 + index * 1.4) * 3; c.quadraticCurveTo(x + 2, 33 + wave, x + 5 * scale + wave * .5, 40 + (index % 2) * 4 + wave); c.quadraticCurveTo(x + 6, 30, x + 10 * scale, 24 + wave); } c.bezierCurveTo(27 * scale, 8, 20 * scale, -8, 15 * scale, -20); }, ...tones); ctx.globalAlpha = 1; };
  hem(1.1, art.far, .55); hem(.92, [colors.base, colors.soft(.12), colors.shade], .95);
  const claw = (side, tones) => { const x = side * 21 + (side > 0 ? attack * 17 : 0); const y = 3 + Math.sin(t * 2 + side) * 2 - attack * 6; art.limb(side * 11, -11, 6, x, y, 3.2, ...tones); art.line(1.9, colors.bone, (c) => { for (let k = -1; k < 3; k += 1) { c.moveTo(x, y); c.quadraticCurveTo(x + side * 3 + k * 2.5, y + 5, x + 5 + k * 3.6, y + 11); } }); };
  claw(1, art.far); claw(-1, []);
  art.shape(-43, -8, (c) => { c.moveTo(-15, -12); c.bezierCurveTo(-23, -32, -10, -43, 4, -42 - stage); c.bezierCurveTo(19, -39, 21, -22, 15, -10); c.quadraticCurveTo(2, -4, -15, -12); });
  ctx.fillStyle = '#05070f'; ctx.beginPath(); ctx.ellipse(5, -23, 10, 12, .1, 0, TAU); ctx.fill();
  art.shape(-33, -12, (c) => { c.moveTo(-2, -28); c.quadraticCurveTo(6, -36, 13, -27); c.lineTo(12, -18); c.lineTo(7, -12); c.lineTo(1, -17); }, colors.bone, colors.shade, colors.bone); art.eye(2, -24, 2.2); art.eye(10, -24, 2.2);
  if (stage > 1) for (const side of [-1, 1]) art.line(2.6, colors.bone, (c) => { c.moveTo(4 + side * 9, -38); c.quadraticCurveTo(4 + side * 17, -44, 4 + side * 12, -53); });
}

function drawMask(ctx, art, colors, pose, stage) {
  const { t, lift, attack } = pose; ctx.translate(0, -5 + lift * 2.4);
  for (let index = 0; index < 9; index += 1) { const a = -2.75 + index * .3; const length = 35 + stage * 4 + Math.sin(t * 2 + index) * 2 - Math.abs(index - 4) * 1.5; const x = Math.cos(a); const y = Math.sin(a); art.shape(-48, 0, (c) => { c.moveTo(x * 12 - y * 4, -5 + y * 14 + x * 4); c.quadraticCurveTo(x * length * .8 - y * 6, -5 + y * length * .8 + x * 6, x * length, -5 + y * length); c.quadraticCurveTo(x * length * .7 + y * 5, -5 + y * length * .7 - x * 5, x * 12 + y * 4, -5 + y * 14 - x * 4); }, index % 2 ? colors.glow : colors.lit, colors.deep, index % 2 ? colors.base : colors.shade); }
  for (let index = 0; index < 5; index += 1) { const x = -16 + index * 8; const wave = Math.sin(t * 2.4 + index) * 4; art.shape(12, 42, (c) => { c.moveTo(x - 4, 12); c.quadraticCurveTo(x - 5 + wave, 26, x + wave, 38 + (index % 2) * 4); c.quadraticCurveTo(x + 5, 26, x + 4, 12); }, colors.shade, colors.deep, colors.dark); }
  const hand = (side, tones) => { const x = side * 30 + (side > 0 ? attack * 12 : 0); const y = 12 + Math.sin(t * 2 + side * 1.2) * 4 - attack * 11; art.ball(x, y, 5.4, 6.4, ...tones); for (let k = 0; k < 4; k += 1) art.limb(x - 4 + k * 2.7, y - 3, 1.6, x - 6 + k * 4, y - 12, 1.1, ...tones); };
  hand(1, art.far); hand(-1, [colors.bone, colors.shade, colors.base]);
  const face = (c) => { c.moveTo(-19, -21); c.quadraticCurveTo(1, -34, 21, -21); c.bezierCurveTo(24, 2, 14, 18, 2, 27); c.bezierCurveTo(-12, 18, -22, 2, -19, -21); };
  art.bare(() => art.shape(-32, 28, face, '#ffffff', mixColor(colors.key, '#3a3550', .55), '#e6dfd2'));
  ctx.save(); ctx.beginPath(); face(ctx); ctx.clip(); ctx.fillStyle = mixColor(colors.key, '#101426', .3, .85); ctx.beginPath(); ctx.moveTo(-22, -34); ctx.lineTo(2, -34); ctx.lineTo(2, -14); ctx.lineTo(-4, 4); ctx.lineTo(-22, -2); ctx.fill();
  // Peinture rituelle et craquelures de laque.
  art.line(1.6, colors.soft(.85), (c) => { for (let k = 0; k < 3; k += 1) { c.moveTo(8, 3 + k * 3.4); c.lineTo(17 - k * 2, 1 + k * 3.8); } c.moveTo(11, -26); c.lineTo(11, -14); });
  art.line(1.4, 'rgba(255,248,232,.7)', (c) => { c.moveTo(-15, -2); c.quadraticCurveTo(-11, 3, -5, 2); c.moveTo(-12, -21); c.lineTo(-7, -13); });
  art.line(.5, 'rgba(40,30,50,.55)', (c) => { c.moveTo(16, -22); c.lineTo(13, -17); c.lineTo(17, -12); c.moveTo(-2, 22); c.lineTo(1, 17); c.lineTo(-1, 13); c.moveTo(-17, 4); c.lineTo(-12, 7); }); ctx.restore();
  for (const x of [-7, 11]) { ctx.fillStyle = '#080a14'; ctx.beginPath(); ctx.ellipse(x, -7, 6, 3.7, x < 0 ? .22 : -.22, 0, TAU); ctx.fill(); art.glow(x, -7, 2.3); ctx.fillStyle = colors.glow; ctx.beginPath(); ctx.arc(x + 1, -7, 2.1, 0, TAU); ctx.fill(); }
  art.line(1.8, '#29243a', (c) => { c.moveTo(-5, 11); c.quadraticCurveTo(3, 16 + attack * 6, 11, 11); c.moveTo(2, -4); c.lineTo(4, 4); c.lineTo(1, 5); }); art.crystal(2, -21, 13 + stage * 2, 3.2);
}

/** L'Architecte Pâle : silhouette unique, manteau de marbre et anneau brisé. */
function drawArchitect(ctx, art, colors, pose, phaseTwo) {
  const { t, lift, attack } = pose; const violet = phaseTwo ? '#ff6f9e' : '#b9a4ff';
  ctx.save(); ctx.translate(0, -26 + lift); ctx.rotate(t * .12);
  for (let index = 0; index < 9; index += 1) { ctx.save(); ctx.rotate(index * TAU / 9); ctx.translate(0, -43 - (phaseTwo ? 5 + Math.sin(t * 3 + index) * 4 : 0)); art.shape(-7, 7, (c) => { c.moveTo(-11, 3); c.lineTo(-9, -5); c.lineTo(9, -6); c.lineTo(11, 2); c.lineTo(0, 6); }, '#f7f4ff', '#565a7a', '#b9bdd6'); ctx.restore(); } ctx.restore();
  ctx.save(); ctx.scale(1.12, 1.16); drawMystic(ctx, art, colors, pose, 3, false); ctx.restore();
  ctx.save(); ctx.translate(5, -30 + lift * 2.4);
  art.shape(-14, 14, (c) => { c.moveTo(-9, -11); c.quadraticCurveTo(1, -18, 11, -11); c.lineTo(9, 5); c.lineTo(1, 14); c.lineTo(-7, 5); }, '#ffffff', '#777b9c', '#e4e4f2');
  art.line(1.5, violet, (c) => { c.moveTo(1, -15); c.lineTo(-1, -5); c.lineTo(3, 2); c.lineTo(0, 12); }); ctx.fillStyle = violet; for (const x of [-4, 6]) { ctx.beginPath(); ctx.ellipse(x, -3, 2.8, 1.3, 0, 0, TAU); ctx.fill(); } ctx.restore();
  for (const side of [-1, 1]) for (let index = 0; index < 2; index += 1) { const x = side * (36 + index * 13 + attack * 7); const y = -14 + index * 24 + Math.sin(t * 1.4 + side + index) * 4; art.ball(x, y, 6, 7, '#ffffff', '#6d7192', '#d5d7ea'); for (let k = 0; k < 4; k += 1) art.limb(x + side * 2, y - 4 + k * 3, 1.8, x + side * 13, y - 9 + k * 5, 1, '#ffffff', '#6d7192', '#d5d7ea'); }
}

export function drawCreature(ctx, x, y, scale, style, color, facing = 1, stage = 1, t = 0, options = {}) {
  const colors = palette(color, options.pale); const art = makeBrush(ctx, colors, options.closed, options.seen, options.pale ? 'marble' : COATS[style] || 'cloth');
  const walk = clamp01(options.walk || 0); const phase = x * .013 + y * .007; const time = t + phase;
  const pose = { t: time, walk, swing: t * 10 + phase, lift: Math.sin(time * 2.4) * 1.1 - Math.abs(Math.sin(t * 10)) * 1.4 * walk, attack: clamp01(options.attack || 0) };
  const hurt = clamp01(options.hurt || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale((facing >= 0 ? 1 : -1) * scale * (1 + hurt * .06), scale * (1 - hurt * .08)); ctx.rotate(-hurt * .16); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (options.mark) for (let index = 0; index < 6; index += 1) { const a = t * .7 + index * TAU / 6; art.glow(Math.cos(a) * 45, 6 + Math.sin(a) * 15, 1.8); ctx.fillStyle = colors.glow; ctx.beginPath(); ctx.arc(Math.cos(a) * 45, 6 + Math.sin(a) * 15, 1.5, 0, TAU); ctx.fill(); }
  if (options.pale) drawArchitect(ctx, art, colors, pose, options.phaseTwo);
  else if (style === 'feral' || style === 'dread') drawFeral(ctx, art, colors, pose, stage, style === 'dread');
  else if (style === 'shell') drawShell(ctx, art, colors, pose, stage);
  else if (style === 'titan') drawTitan(ctx, art, colors, pose);
  else if (style === 'scarab') drawScarab(ctx, art, colors, pose, stage);
  else if (style === 'wing' || style === 'seraph') drawWing(ctx, art, colors, pose, stage, style === 'seraph');
  else if (style === 'bat') drawBat(ctx, art, colors, pose, stage);
  else if (style === 'serpent') drawSerpent(ctx, art, colors, pose, stage);
  else if (style === 'fungus') drawFungus(ctx, art, colors, pose, stage);
  else if (style === 'drone') drawDrone(ctx, art, colors, pose, stage);
  else if (style === 'wraith') drawWraith(ctx, art, colors, pose, stage);
  else if (style === 'mask') drawMask(ctx, art, colors, pose, stage);
  else drawMystic(ctx, art, colors, pose, stage, style === 'sovereign');
  ctx.restore();
}

/** Repose les regards notés dans `options.seen`, par-dessus un motif. */
export function drawEyes(ctx, seen, color, closed) {
  const art = makeBrush(ctx, palette(color), closed);
  for (const [matrix, ...eye] of seen) { ctx.setTransform(matrix); art.eye(...eye); }
}

/** Le Gardien : manteau long, écharpe d'écho et lanterne, dans quatre directions. */
export function drawGuardian(ctx, x, y, facing, t, walk = 0, { coat = '#5f86b8', scarf: wool = '#ff7fa8', lantern = '#8de7ff' } = {}) {
  const colors = palette(coat); const art = makeBrush(ctx, colors, false, null, 'cloth'); const glow = makeBrush(ctx, palette(lantern)); const scarf = palette(wool);
  const side = facing === 'left' ? -1 : 1; const profile = facing === 'left' || facing === 'right'; const back = facing === 'up';
  const swing = Math.sin(t * 10) * walk; const bob = -Math.abs(Math.cos(t * 10)) * 1.5 * walk + Math.sin(t * 2.2) * .35;
  const skin = ['#f3cfb2', '#8d5d4c', '#d6a284']; const leather = ['#6b5b52', '#1c1720', '#40353a'];
  ctx.save(); ctx.translate(x, y); ctx.scale(side * .94, .94); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const step = profile ? 5.5 : 1.2; const rise = profile ? 2 : 3;
  art.leg(-2.6, 7, -3 - swing * step, 19 - Math.max(0, -swing) * rise, 2, 3, 2.3, leather); art.leg(2.8, 7, 3 + swing * step, 19 - Math.max(0, swing) * rise, -2, 3, 2.3, leather);
  ctx.translate(0, bob);
  const tail = Math.sin(t * 3.2) * 3 + walk * 5; const ribbon = () => art.shape(-12, 8, (c) => { c.moveTo(-2, -13); c.quadraticCurveTo(-10 - walk * 4, -10, -13 - walk * 6, -2 + tail * .4); c.lineTo(-9 - walk * 6, 2 + tail * .4); c.quadraticCurveTo(-6, -6, 1, -9); }, scarf.lit, scarf.shade, scarf.base);
  if (!back) ribbon();
  if (!back) art.shape(-13, 6, (c) => { c.moveTo(-9, -12); c.lineTo(-4, -13); c.lineTo(-4, 3); c.lineTo(-10, 2); }, ...leather);
  art.limb(-6, -9, 2.8, -8 - swing * 3, 1, 2.2, ...art.far);
  art.shape(-14, 14, (c) => { c.moveTo(-6, -13); c.quadraticCurveTo(0, -16, 6, -13); c.quadraticCurveTo(8, -3, 10 + walk, 11); c.quadraticCurveTo(5, 14, 1, 11); c.quadraticCurveTo(-5, 14, -10 - walk * 2, 11); c.quadraticCurveTo(-8, -3, -6, -13); });
  if (!back) { art.line(1.1, colors.deep, (c) => { c.moveTo(profile ? 4 : 0, -11); c.lineTo(profile ? 5 : 0, 11); }); art.line(1.2, lantern, (c) => { c.moveTo(-9, 9); c.quadraticCurveTo(0, 12, 9, 9); }); } else { art.shape(-12, 5, (c) => { c.moveTo(-6, -11); c.lineTo(6, -11); c.lineTo(7, 3); c.lineTo(-7, 3); }, ...leather); art.line(1.2, '#c79a5b', (c) => { c.moveTo(-6, -5); c.lineTo(6, -5); }); }
  art.line(1.6, leather[1], (c) => { c.moveTo(-7.4, 0); c.quadraticCurveTo(0, 2, 7.4, 0); });
  const handX = 9 + swing * 3; art.limb(6, -9, 2.8, handX, 0, 2.2); art.ball(handX, 1.4, 1.9, 1.9, ...skin);
  glow.glow(handX + 1, 7, 4, .9); art.line(.9, '#d9b676', (c) => { c.moveTo(handX, 2); c.lineTo(handX + 1, 4); }); ctx.fillStyle = '#d9b676'; ctx.fillRect(handX - 1.6, 3.6, 5.2, 1.2); ctx.fillStyle = mixColor(lantern, '#ffffff', .45); ctx.fillRect(handX - 1.2, 4.8, 4.4, 5);
  art.shape(-16, -9, (c) => { c.moveTo(-6, -14); c.quadraticCurveTo(0, -17, 6, -14); c.quadraticCurveTo(5, -9, 0, -9); c.quadraticCurveTo(-5, -9, -6, -14); }, scarf.lit, scarf.shade, scarf.base); if (back) ribbon();
  art.ball(0, -20, 6.4, 6.8, ...skin);
  art.shape(-30, -14, (c) => { if (back) { c.moveTo(-7.5, -20); c.bezierCurveTo(-8, -31, 8, -31, 7.5, -20); c.quadraticCurveTo(6, -13, 0, -12.5); c.quadraticCurveTo(-6, -13, -7.5, -20); } else { c.moveTo(-7.8, -17); c.bezierCurveTo(-10, -31, 6, -32, 8, -22.5); c.quadraticCurveTo(3, -25, profile ? 0 : -3, -22); c.quadraticCurveTo(-4, -18, -4.5, -14.5); } }, '#7486a8', '#111728', '#35415f');
  if (!back) { ctx.fillStyle = '#10131f'; for (const eye of profile ? [4.2] : [-1.4, 3.4]) { ctx.beginPath(); ctx.ellipse(eye, -19.4, .9, 1.4, 0, 0, TAU); ctx.fill(); } }
  ctx.restore();
}
