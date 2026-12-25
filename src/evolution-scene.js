/*
 * Cinématique d'évolution : cocon, puis révélation. Le dialogue garde la main : sa dernière page
 * révèle la forme. Purement visuel ; la nouvelle forme est déjà acquise et enregistrée.
 */
import { drawCreature, mixColor } from './creature-art.js';

const TAU = Math.PI * 2;
const W = 960; const H = 540; const CY = 205;
const clamp = (value) => Math.max(0, Math.min(1, value));
const ease = (k) => 1 - (1 - clamp(k)) ** 3;
let mask = null;

/** Silhouette pleine, sans filtre canvas (absent de Safari). */
function drawSilhouette(ctx, form, scale, alpha, t) {
  if (alpha <= 0) return;
  mask ||= Object.assign(document.createElement('canvas'), { width: 600, height: 600 });
  const brush = mask.getContext('2d');
  brush.globalCompositeOperation = 'source-over'; brush.clearRect(0, 0, 600, 600);
  brush.save(); brush.scale(2, 2); drawCreature(brush, 150, 150, 1.9, form.style, form.color, 1, form.stage, t); brush.restore();
  brush.globalCompositeOperation = 'source-in'; brush.fillStyle = '#f4fbff'; brush.fillRect(0, 0, 600, 600);
  ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(mask, -150 * scale, -150 * scale, 300 * scale, 300 * scale); ctx.restore();
}

function halo(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, mixColor(color, '#ffffff', .35, alpha)); g.addColorStop(.5, mixColor(color, '#ffffff', 0, alpha * .35)); g.addColorStop(1, mixColor(color, '#ffffff', 0, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill();
}

/** Décor propre à chaque forme secrète ; `k` va de 0 à 1 pendant la révélation. */
const STAGES = {
  suncarapace(ctx, color, t, k) {
    halo(ctx, 0, -40, 250 * k, color, .5);
    ctx.fillStyle = mixColor(color, '#fff4c4', .4, .2);
    for (let i = 0; i < 16; i += 1) { const a = i * TAU / 16 + t * .07; const r = (i % 2 ? 260 : 380) * k; ctx.beginPath(); ctx.moveTo(Math.cos(a - .06) * 70, Math.sin(a - .06) * 70); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a + .06) * 70, Math.sin(a + .06) * 70); ctx.fill(); }
  },
  tidewyrm(ctx, color, t, k) {
    for (let i = 0; i < 7; i += 1) {
      ctx.strokeStyle = mixColor(color, '#ffffff', i / 9, .5 - i * .05); ctx.lineWidth = 9 - i; ctx.beginPath();
      for (let x = -480; x <= 480; x += 16) ctx.lineTo(x, 92 - i * 27 * k + Math.sin(x * .017 + t * 1.5 + i * .8) * (9 + i * 4) * k);
      ctx.stroke();
    }
  },
  elderbloom(ctx, color, t, k) {
    for (let i = 0; i < 26; i += 1) {
      const side = i % 2 ? 1 : -1; const grow = clamp(k * 1.7 - i / 38); const x = side * (92 + (i >> 1) * 21); const y = 96 - Math.sin((i >> 1) * .5) * 34;
      ctx.strokeStyle = '#4c7a4f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 118); ctx.quadraticCurveTo(x + side * 14, y, x + Math.sin(t + i) * 4, y - 74 * grow); ctx.stroke();
      ctx.fillStyle = i % 3 ? mixColor(color, '#ffffff', .15) : '#ffd9ef';
      for (let petal = 0; petal < 5; petal += 1) { const a = petal * TAU / 5 + i; ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 4 + Math.cos(a) * 6 * grow, y - 74 * grow + Math.sin(a) * 6 * grow, 5 * grow, 0, TAU); ctx.fill(); }
    }
  },
  nightwarden(ctx, color, t, k) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 60; i += 1) { ctx.globalAlpha = k * (.35 + .3 * Math.sin(t * 1.3 + i * 2)); ctx.fillRect((i * 173) % 960 - 480, (i * 97) % 330 - 190, 2, 2); }
    ctx.globalAlpha = 1; halo(ctx, 0, -24, 220 * k, color, .6);
    ctx.fillStyle = '#e9e4ff'; ctx.beginPath(); ctx.arc(0, -24, 118 * k, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0a0a1c'; ctx.beginPath(); ctx.arc(26 * (1 - k), -24, 112 * k, 0, TAU); ctx.fill();
  },
};

/** scene : { from, to, time, reveal } ; `reveal` reste nul tant que le cocon tient. */
export function drawEvolution(ctx, { from, to, time, reveal }, centre, still) {
  const shown = reveal !== null; const k = !shown ? 0 : still ? 1 : ease(reveal / 1.1); const t = still ? 0 : time;
  const enter = still ? 1 : clamp(time / .7); const { color } = to;
  ctx.save();
  ctx.fillStyle = `rgba(4,5,15,${.93 * enter})`; ctx.fillRect(0, 0, W, H);
  ctx.translate(centre, CY); ctx.lineCap = 'round';
  if (!shown) {
    const charge = still ? 1 : clamp((time - .5) / 2.4); const pulse = still ? .5 : .5 + .5 * Math.sin(time * (2 + charge * 4));
    halo(ctx, 0, 0, 110 + charge * 90 + pulse * 14, color, .25 + charge * .3);
    for (let i = 0; i < 44; i += 1) {
      const p = (t * (.22 + charge * .25) + i / 44) % 1; const a = i * 2.4 + p * 5; const r = 250 * (1 - p) + 26;
      ctx.fillStyle = mixColor(color, '#ffffff', p * .7, p); ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r * .62, 1.2 + p * 2.4, 0, TAU); ctx.fill();
    }
    for (let i = 0; i < 3; i += 1) { ctx.strokeStyle = mixColor(color, '#ffffff', .4, charge * .55); ctx.lineWidth = 2.4 - i * .5; ctx.beginPath(); ctx.ellipse(0, 0, 118 + i * 14, 36 + i * 9, t * (.5 + i * .3) + i * 1.05, t + i * 2, t + i * 2 + 4.4); ctx.stroke(); }
    if (charge < 1) { ctx.globalAlpha = 1 - charge; drawCreature(ctx, 0, 0, 1.9, from.style, from.color, 1, from.stage, t); ctx.globalAlpha = 1; }
    drawSilhouette(ctx, from, 1, charge * (1 - pulse * charge), t); drawSilhouette(ctx, to, .92 + pulse * .08, charge * pulse, t);
  } else {
    if (STAGES[to.id]) STAGES[to.id](ctx, color, t, k);
    else {
      halo(ctx, 0, 0, 230 * k, color, .5);
      for (let i = 0; i < 18; i += 1) { const a = i * TAU / 18 + t * .12; ctx.strokeStyle = mixColor(color, '#ffffff', .5, .28); ctx.lineWidth = i % 3 ? 1.5 : 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 118, Math.sin(a) * 100); ctx.lineTo(Math.cos(a) * (130 + 190 * k), Math.sin(a) * (110 + 130 * k)); ctx.stroke(); }
    }
    if (!still) for (let i = 0; i < 3; i += 1) { const ring = clamp((reveal - i * .16) / 1.2); if (ring > 0 && ring < 1) { ctx.strokeStyle = mixColor(color, '#ffffff', .6, 1 - ring); ctx.lineWidth = 7 * (1 - ring) + 1; ctx.beginPath(); ctx.ellipse(0, 0, 430 * ease(ring), 260 * ease(ring), 0, 0, TAU); ctx.stroke(); } }
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 68, 66, 11, 0, 0, TAU); ctx.fill();
    drawCreature(ctx, 0, 0, 1.7 + .3 * k, to.style, color, 1, to.stage, t, { mark: true });
    drawSilhouette(ctx, to, 1.05, still ? 0 : 1 - clamp(reveal / .7), t);
    ctx.globalAlpha = still ? 1 : clamp((reveal - .35) / .5); ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(4,5,15,.85)'; ctx.lineWidth = 6;
    ctx.font = '700 11px system-ui'; ctx.fillStyle = mixColor(color, '#ffffff', .5); const kicker = STAGES[to.id] ? 'FORME SECRÈTE' : `STADE ${to.stage}`; ctx.strokeText(kicker, 0, -158); ctx.fillText(kicker, 0, -158);
    ctx.font = '900 27px system-ui'; ctx.fillStyle = '#ffffff'; ctx.strokeText(to.name, 0, -128, 330); ctx.fillText(to.name, 0, -128, 330);
  }
  ctx.restore();
}
