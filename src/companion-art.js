/* Bulles d'humeur, pousses à cueillir et berges de pêche : dessins vectoriels originaux. */
import { mixColor } from './creature-art.js';

const TAU = Math.PI * 2;
const INK = '#1b2338';
const TONES = Object.freeze({ ill: '#ffb0c8', charge: '#9fdcff', hungry: '#ffd9a0', tired: '#c9d2ea', proud: '#fff0a8', guilty: '#d5dbe8', sleepy: '#c8c2ff', happy: '#c4f7c8' });

const GLYPHS = {
  hungry(ctx) { ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, Math.PI); ctx.closePath(); ctx.fill(); for (const x of [-2.6, 0, 2.6]) { ctx.beginPath(); ctx.moveTo(x, -2); ctx.quadraticCurveTo(x + 1.6, -4, x, -6); ctx.stroke(); } },
  tired(ctx) { ctx.strokeRect(-5.5, -3, 10, 6); ctx.fillRect(4.8, -1.2, 1.6, 2.4); ctx.fillRect(-4.2, -1.7, 2.2, 3.4); },
  sleepy(ctx) { ctx.beginPath(); ctx.arc(0, 0, 5.4, .5, 5.2); ctx.quadraticCurveTo(-1.5, -.5, 4.7, 2.6); ctx.fill(); },
  charge(ctx) { ctx.beginPath(); ctx.moveTo(0, -6.4); ctx.bezierCurveTo(6.6, .6, 4.4, 5.6, 0, 5.6); ctx.bezierCurveTo(-4.4, 5.6, -6.6, .6, 0, -6.4); ctx.fill(); },
  ill(ctx) { ctx.beginPath(); for (let step = 0; step <= 26; step += 1) { const a = step * .5; const r = step * .22; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke(); },
  proud(ctx) { ctx.beginPath(); for (let step = 0; step < 10; step += 1) { const a = -Math.PI / 2 + step * TAU / 10; const r = step % 2 ? 2.7 : 6.2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); },
  guilty(ctx) { for (const x of [-4, 0, 4]) { ctx.beginPath(); ctx.arc(x, 0, 1.4, 0, TAU); ctx.fill(); } },
  happy(ctx) { ctx.beginPath(); ctx.moveTo(0, 5.4); ctx.bezierCurveTo(-9, -1, -4.6, -7, 0, -2.6); ctx.bezierCurveTo(4.6, -7, 9, -1, 0, 5.4); ctx.fill(); },
};

export function drawMood(ctx, x, y, id, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 1.4);
  ctx.fillStyle = 'rgba(4,7,16,.35)'; ctx.beginPath(); ctx.ellipse(1, 1.6, 12.6, 11.4, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = TONES[id]; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 11.4, 2.55, 2.1 + TAU); ctx.lineTo(-11, 13.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(-2, -6.6, 5.4, 2.2, -.3, 0, TAU); ctx.fill();
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineCap = 'round'; GLYPHS[id](ctx);
  ctx.restore();
}

const PLANTS = Object.freeze({
  lumeroot: ['#ffd98a', '#7d9a58'], verdapple: ['#ff8fae', '#5fae62'], paleshroom: ['#e4e2ff', '#8d8fb8'],
  emberfig: ['#ff9a54', '#8a6a4c'], spore: ['#c9ff8a', '#5f9c5c'], scrap: ['#b9d4ea', '#66788c'],
});

export function drawForage(ctx, { x, y, item }, t) {
  const [fruit, leaf] = PLANTS[item]; const pulse = .5 + .5 * Math.sin(t * 2.4 + x);
  ctx.save(); ctx.translate(x, y);
  const halo = ctx.createRadialGradient(0, -4, 0, 0, -4, 24); halo.addColorStop(0, mixColor(fruit, '#ffffff', .2, .3 + pulse * .14)); halo.addColorStop(1, mixColor(fruit, '#ffffff', .2, 0));
  ctx.fillStyle = halo; ctx.fillRect(-24, -28, 48, 48);
  ctx.fillStyle = 'rgba(4,7,14,.3)'; ctx.beginPath(); ctx.ellipse(0, 5, 12, 4, 0, 0, TAU); ctx.fill();
  const ball = (cx, cy, r) => { const g = ctx.createRadialGradient(cx - r * .4, cy - r * .5, r * .1, cx, cy, r); g.addColorStop(0, mixColor(fruit, '#ffffff', .65)); g.addColorStop(.6, fruit); g.addColorStop(1, mixColor(fruit, '#1b1430', .45)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); };
  if (item === 'scrap') {
    for (const [cx, cy, r, turn] of [[-5, 1, 6, .3], [5, 2, 5, .9], [0, -5, 6, .1]]) { const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#f2fbff'); g.addColorStop(1, leaf); ctx.fillStyle = g; ctx.beginPath(); for (let step = 0; step < 6; step += 1) ctx.lineTo(cx + Math.cos(turn + step * TAU / 6) * r, cy + Math.sin(turn + step * TAU / 6) * r * .8); ctx.closePath(); ctx.fill(); }
  } else if (item === 'paleshroom' || item === 'spore') {
    for (const [cx, h, r] of [[-7, 8, 5.5], [6, 10, 6], [0, 15, 7.5]]) { ctx.fillStyle = mixColor(leaf, '#ffffff', .4); ctx.fillRect(cx - 1.6, 4 - h, 3.2, h); const g = ctx.createLinearGradient(0, -h - r, 0, 5 - h); g.addColorStop(0, mixColor(fruit, '#ffffff', .5)); g.addColorStop(1, mixColor(fruit, '#1b1430', .3)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, 4 - h, r, r * .85, 0, Math.PI, TAU); ctx.fill(); }
  } else {
    for (const [angle, size] of [[-1, 15], [-.45, 18], [.1, 19], [.6, 17], [1.1, 14]]) {
      ctx.save(); ctx.translate(0, 4); ctx.rotate(angle + Math.sin(t * 1.3 + x) * .04); const g = ctx.createLinearGradient(0, -size, 0, 0); g.addColorStop(0, mixColor(leaf, '#eaffd0', .35)); g.addColorStop(1, mixColor(leaf, '#0d1a20', .5));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-5.5, -size * .55, 0, -size); ctx.quadraticCurveTo(5.5, -size * .55, 0, 0); ctx.fill(); ctx.restore();
    }
    ball(-6, -3, 4.4); ball(5, -5, 4.8); ball(0, 1, 5);
  }
  const spark = (t * .5 + x * .01) % 1; ctx.globalAlpha = Math.sin(spark * Math.PI); ctx.fillStyle = '#ffffff';
  const sx = 8 - spark * 4; const sy = -10 - spark * 10; ctx.beginPath(); ctx.moveTo(sx, sy - 4); ctx.lineTo(sx + 1, sy - 1); ctx.lineTo(sx + 4, sy); ctx.lineTo(sx + 1, sy + 1); ctx.lineTo(sx, sy + 4); ctx.lineTo(sx - 1, sy + 1); ctx.lineTo(sx - 4, sy); ctx.lineTo(sx - 1, sy - 1); ctx.fill();
  ctx.restore();
}

/** Ponton court, canne plantée et cercles à la surface, tournés vers l'eau. */
export function drawShore(ctx, { x, y, dx, dy }, t) {
  ctx.save();
  const wx = x + dx * 1.5; const wy = y + dy * 1.5;
  ctx.strokeStyle = '#d9f4ff'; ctx.lineWidth = 1.2;
  for (let ring = 0; ring < 3; ring += 1) { const k = (t * .35 + ring / 3) % 1; ctx.globalAlpha = (1 - k) * .55; ctx.beginPath(); ctx.ellipse(wx, wy, 4 + k * 17, 2 + k * 8, 0, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.translate(x + dx * .62, y + dy * .62 + 4); const across = Math.abs(dx) > 0;
  for (let plank = -2; plank <= 2; plank += 1) { const g = ctx.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, plank % 2 ? '#a98a66' : '#95795a'); g.addColorStop(1, '#4b3a30'); ctx.fillStyle = g; if (across) ctx.fillRect(-15, plank * 5 - 2, 30, 4.2); else ctx.fillRect(plank * 6 - 2.6, -13, 5.2, 26); }
  ctx.strokeStyle = '#e8c48a'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(10, 6); ctx.quadraticCurveTo(12, -18, 2, -34); ctx.stroke();
  ctx.strokeStyle = 'rgba(235,248,255,.65)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(2, -34); ctx.quadraticCurveTo(-3, -18, dx * .85, dy * .85 - 4); ctx.stroke();
  const bob = Math.sin(t * 2.1) * 1.4; ctx.fillStyle = '#ff6f6f'; ctx.beginPath(); ctx.arc(dx * .85, dy * .85 - 3 + bob, 2.6, 0, TAU); ctx.fill();
  ctx.restore();
}

/** Lanterne posée devant le service d'un habitant dont la demande est tenue. */
export function drawPromiseLantern(ctx, x, y, t) {
  const glow = .8 + .2 * Math.sin(t * 2.2 + x);
  ctx.save(); ctx.translate(x, y);
  const halo = ctx.createRadialGradient(0, -12, 1, 0, -12, 30); halo.addColorStop(0, `rgba(255,206,120,${.5 * glow})`); halo.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = halo; ctx.fillRect(-30, -42, 60, 60);
  ctx.fillStyle = 'rgba(4,7,14,.35)'; ctx.beginPath(); ctx.ellipse(0, 1, 8, 3, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3b3048'; ctx.fillRect(-5.5, -3, 11, 4); ctx.beginPath(); ctx.moveTo(-7, -18); ctx.lineTo(0, -25); ctx.lineTo(7, -18); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, -18, 0, -3); g.addColorStop(0, '#fff6cf'); g.addColorStop(1, '#ffab4e'); ctx.fillStyle = g; ctx.fillRect(-4.6, -18, 9.2, 15);
  ctx.strokeStyle = '#3b3048'; ctx.lineWidth = 1.2; ctx.strokeRect(-4.6, -18, 9.2, 15); ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -3); ctx.stroke();
  ctx.restore();
}

/** Bulle au-dessus d'un service : « ! » pour une demande, coche quand elle peut être rendue. */
export function drawRequest(ctx, x, y, ready, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + x) * 2);
  ctx.fillStyle = ready ? '#c4f7c8' : '#ffe08a'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 10, 1.95, 1.2 + TAU); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2.6; ctx.beginPath();
  if (ready) { ctx.moveTo(-4.4, .2); ctx.lineTo(-1, 3.6); ctx.lineTo(4.8, -3.6); } else { ctx.moveTo(0, -5); ctx.lineTo(0, 1); ctx.moveTo(0, 4.6); ctx.lineTo(0, 4.7); }
  ctx.stroke(); ctx.restore();
}
