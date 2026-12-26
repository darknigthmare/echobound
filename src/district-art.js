/* Aménagements de quartier : douze objets et deux parures de façade, dessinés au pied des services. */
import { mixColor } from './creature-art.js';

const TAU = Math.PI * 2; const WOOD = '#8a6446'; const STONE = '#8f9ab0'; const IRON = '#4a5268';

const PROPS = {
  tree(a) {
    a.box(-3, -22, 6, 23, WOOD); a.sway(() => { for (const [x, y, r] of [[-9, -26, 10], [9, -27, 10], [0, -36, 12], [0, -25, 9]]) a.ball(x, y, r, '#69b26a'); for (const [x, y] of [[-8, -30], [7, -34], [2, -23]]) a.ball(x, y, 2.4, a.color); });
  },
  garden(a) {
    a.box(-20, -7, 40, 8, WOOD); a.ball(0, -7, 17, '#4d7f4c', 4);
    a.sway(() => { for (let i = 0; i < 6; i += 1) { const x = -15 + i * 6; const h = 10 + (i % 3) * 4; a.line('#6fb56b', 1.8, [[x, -7], [x, -7 - h]]); a.ball(x, -8 - h, 3.6, i % 2 ? a.color : '#fff0c2'); } });
  },
  fountain(a) {
    a.ball(0, -4, 21, STONE, 8); a.ball(0, -7, 17, '#4fb8dc', 5.4); a.box(-3, -21, 6, 15, STONE); a.ball(0, -21, 9, STONE, 3.4); a.ball(0, -22.4, 7, '#8fe6ff', 2.2);
    for (let i = 0; i < 6; i += 1) { const k = (a.t * .7 + i / 6) % 1; const side = i % 2 ? 1 : -1; a.ball(side * k * 11, -26 - Math.sin(k * Math.PI) * 8 + k * 17, 1.5, '#e2fbff'); }
  },
  bench(a) { for (const x of [-16, 12]) a.box(x, -8, 4, 9, IRON); a.box(-20, -11, 40, 4, WOOD); a.box(-20, -19, 40, 5, WOOD); for (const x of [-15, 11]) a.box(x, -19, 3, 10, IRON); a.box(3, -14, 8, 3, a.color); },
  brazier(a) {
    a.halo(0, -20, 34, '#ffb25c'); a.box(-11, -5, 22, 6, STONE); a.box(-8, -13, 16, 9, IRON);
    for (const [x, h, tone] of [[-4, 13, '#ff8a3c'], [4, 12, '#ff8a3c'], [0, 18, '#ffc95e'], [0, 10, '#fff2b8']]) a.flame(x, -13, h, tone);
  },
  crates(a) { a.crate(-19, -15, 17); a.crate(0, -14, 16); a.crate(-9, -28, 14); a.box(-9, -23, 14, 3, a.color); },
  antenna(a) {
    a.line(IRON, 3, [[-9, 1], [0, -40], [9, 1]]); a.line(IRON, 1.8, [[-6, -12], [6, -12], [-3.6, -24], [3.6, -24]]); a.ball(0, -41, 3.4, a.color);
    for (let i = 0; i < 3; i += 1) { const k = (a.t * .5 + i / 3) % 1; a.ring(0, -41, 5 + k * 17, a.color, 1 - k); }
  },
  lamps(a) { for (const [x, h] of [[-17, 25], [0, 31], [17, 25]]) { a.halo(x, -h, 20, a.color); a.line(IRON, 2.6, [[x, 1], [x, -h]]); a.ball(x, -h - 2, 4.4, mixColor(a.color, '#ffffff', .55)); } },
  statue(a) {
    a.box(-13, -7, 26, 8, STONE); a.box(-10, -13, 20, 7, mixColor(STONE, '#ffffff', .2)); const bronze = mixColor(a.color, '#8a7a5c', .55);
    a.box(-5, -29, 10, 17, bronze); a.ball(0, -33, 5.4, bronze); a.line(bronze, 4, [[-4, -26], [-12, -34]]); a.line(bronze, 4, [[4, -26], [11, -21]]);
  },
  bell(a) {
    a.line(WOOD, 4, [[-15, 1], [-12, -34], [12, -34], [15, 1]]); a.ctx.save(); a.ctx.translate(0, -33); a.ctx.rotate(Math.sin(a.t * 1.7) * .16);
    a.shape([[-3, 0], [3, 0], [6, 12], [10, 18], [-10, 18], [-6, 12]], '#d9a94f'); a.ball(0, 19, 2.6, IRON); a.ctx.restore();
  },
  banner(a) {
    for (const x of [-13, 11]) { a.line(WOOD, 2.8, [[x, 1], [x, -40]]); const w = Math.sin(a.t * 2.6 + x) * 2.4; a.shape([[x + 1, -39], [x + 15 + w, -37], [x + 11 + w, -28], [x + 15 + w, -20], [x + 1, -21]], a.color); a.ball(x, -41, 2.2, '#ffe7a8'); }
  },
  stall(a) {
    for (const x of [-18, 16]) a.box(x, -29, 2.6, 30, WOOD); a.box(-20, -12, 40, 11, WOOD); for (let i = 0; i < 5; i += 1) a.ball(-14 + i * 7, -14, 3.2, ['#ff9a72', '#c9ff8a', '#ffd36b', '#d797ff', '#8de7ff'][i]);
    for (let i = 0; i < 6; i += 1) a.shape([[-22 + i * 7.4, -35], [-14.6 + i * 7.4, -35], [-14.6 + i * 7.4, -25], [-18.3 + i * 7.4, -22], [-22 + i * 7.4, -25]], i % 2 ? '#fff4dc' : a.color);
  },
};
export const DISTRICT_PROPS = Object.freeze(Object.keys(PROPS));

export function makePropBrush(ctx, color, t) {
  const fill = (tone, top, bottom) => { const g = ctx.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, mixColor(tone, '#ffffff', .34)); g.addColorStop(1, mixColor(tone, '#141a2c', .42)); ctx.fillStyle = g; ctx.fill(); };
  const shape = (points, tone) => { ctx.beginPath(); points.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); const ys = points.map(([, y]) => y); fill(tone, Math.min(...ys), Math.max(...ys)); };
  const box = (x, y, w, h, tone) => shape([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], tone);
  return {
    ctx, color, t, shape, box,
    ball(x, y, rx, tone, ry = rx) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); fill(tone, y - ry, y + ry); },
    line(tone, width, points) { ctx.strokeStyle = tone; ctx.lineWidth = width; ctx.beginPath(); points.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.stroke(); },
    ring(x, y, r, tone, alpha) { ctx.strokeStyle = mixColor(tone, '#ffffff', .2, Math.round(alpha * 10) / 14); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); },
    halo(x, y, r, tone) { const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, mixColor(tone, '#ffffff', .1, .42)); g.addColorStop(1, mixColor(tone, '#ffffff', .1, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); },
    flame(x, y, h, tone) { const tip = Math.sin(t * 9 + x * 2) * 2.4; ctx.fillStyle = tone; ctx.beginPath(); ctx.moveTo(x - h * .3, y); ctx.quadraticCurveTo(x - h * .36, y - h * .5, x + tip, y - h); ctx.quadraticCurveTo(x + h * .4, y - h * .45, x + h * .3, y); ctx.fill(); },
    sway(draw) { ctx.save(); ctx.transform(1, 0, Math.sin(t * 1.2) * .04, 1, 0, 0); draw(); ctx.restore(); },
    crate(x, y, size) { box(x, y, size, size, WOOD); this.line('#5e432f', 1.6, [[x + 1, y + 1], [x + size - 1, y + size - 1]]); ctx.strokeRect(x + 1, y + 1, size - 2, size - 2); },
  };
}

/** Pose un objet seul, pour les événements de la cité. */
export function drawProp(ctx, prop, x, y, color, t) {
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(4,7,14,.34)'; ctx.beginPath(); ctx.ellipse(0, 1, 23, 6, 0, 0, TAU); ctx.fill();
  PROPS[prop](makePropBrush(ctx, color, t)); ctx.restore();
}

/** `side` habille la façade : lierre fleuri pour un refuge, fanions pour l'essor. */
export function drawDistrict(ctx, { x, y, w, h, color, decor = { x: x + w + 6, y: y + h + 13 } }, side, prop, t) {
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const steps = Math.floor(w / 12);
  for (let i = 0; i <= steps; i += 1) {
    const px = x + 4 + i * (w - 8) / steps; const sag = y + 13 + Math.sin(i / steps * Math.PI * 3) ** 2 * 5; const move = Math.sin(t * 1.8 + i) * 1.2;
    if (side === 'refuge') {
      ctx.fillStyle = i % 2 ? '#5da066' : '#7cc07a'; ctx.beginPath(); ctx.ellipse(px + move * .4, sag, 6.4, 4.6, i, 0, TAU); ctx.fill();
      if (i % 3 === 1) { ctx.fillStyle = mixColor(color, '#ffffff', .5); ctx.beginPath(); ctx.arc(px + move * .4, sag + 1, 2.6, 0, TAU); ctx.fill(); }
    } else {
      ctx.fillStyle = i % 2 ? '#fff1cf' : color; ctx.beginPath(); ctx.moveTo(px - 5, sag - 3); ctx.lineTo(px + 5, sag - 3); ctx.lineTo(px + move, sag + 8); ctx.fill();
    }
  }
  ctx.translate(decor.x, decor.y);
  ctx.fillStyle = 'rgba(4,7,14,.34)'; ctx.beginPath(); ctx.ellipse(0, 1, 23, 6, 0, 0, TAU); ctx.fill();
  PROPS[prop](makePropBrush(ctx, color, t));
  ctx.restore();
}
