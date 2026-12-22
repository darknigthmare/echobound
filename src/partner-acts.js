/*
 * Gestes de vie du partenaire : manger, dormir, bouder et jouer. Purement visuels :
 * aucune règle, aucune sauvegarde, aucun tirage aléatoire.
 */
import { getMood } from './companion-life.js';
import { mixColor } from './creature-art.js';

const TAU = Math.PI * 2;
export const IDLE_DELAY = 5;
export const ACT_SECONDS = Object.freeze({ eat: 2.4, sleep: 4, sulk: 5, play: 4.5 });

/** Geste spontané quand le duo s'arrête : il montre l'état réel du partenaire. */
export function chooseIdleAct(partner, life, minutes) {
  const mood = getMood(partner, life, minutes)?.id;
  if (['tired', 'sleepy'].includes(mood)) return 'sleep';
  if (partner.morale < 40 || ['ill', 'hungry', 'charge', 'guilty'].includes(mood)) return 'sulk';
  return partner.morale >= 60 ? 'play' : null;
}

/** Pose en unités locales : déplacement, inclinaison, écrasement au sol, mâchoire et paupières. */
export function getActPose(id, t) {
  if (id === 'eat') return { dx: 2, dy: 0, turn: .1 + Math.abs(Math.sin(t * 7)) * .1, sx: 1, sy: 1, attack: Math.abs(Math.sin(t * 9)) * .3, closed: false, away: false };
  if (id === 'sleep') { const breath = Math.sin(t * 1.7) * .025; return { dx: 0, dy: 0, turn: .05, sx: 1.1 - breath, sy: .7 + breath, attack: 0, closed: true, away: false }; }
  if (id === 'sulk') return { dx: -4, dy: 0, turn: .09, sx: 1, sy: .88 + Math.sin(t * 1.2) * .012, attack: 0, closed: true, away: true };
  const hop = Math.abs(Math.sin(t * 4.4));
  return { dx: Math.sin(t * 2.2) * 7, dy: -hop * 13, turn: Math.sin(t * 4.4) * .1, sx: 1.04 - hop * .06, sy: .95 + hop * .08, attack: 0, closed: false, away: Math.cos(t * 2.2) < 0 };
}

const MEALS = Object.freeze({ ration: '#d9a066', lumeroot: '#ffd98a', verdapple: '#ff8fae', paleshroom: '#e4e2ff', emberfig: '#ff9a54', glintfish: '#a8ecff' });

/** Accessoires du geste, posés au sol devant le partenaire. */
export function drawActProps(ctx, { id, food, tent }, facing, t, front) {
  ctx.save();
  if (tent && !front) {
    ctx.fillStyle = 'rgba(4,7,14,.3)'; ctx.beginPath(); ctx.ellipse(0, 18, 46, 9, 0, 0, TAU); ctx.fill();
    for (const [left, right, tone] of [[-44, 0, '#5f8fc4'], [0, 44, '#456c9e']]) { ctx.fillStyle = tone; ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(left, 18); ctx.lineTo(right, 18); ctx.fill(); }
    ctx.fillStyle = '#18243c'; ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-22, 18); ctx.lineTo(22, 18); ctx.fill();
    ctx.strokeStyle = '#cfe9ff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-44, 18); ctx.lineTo(0, -38); ctx.lineTo(44, 18); ctx.stroke();
  } else if (front && id === 'eat') {
    const left = Math.max(0, 1 - t / 2.1); const tone = MEALS[food] || MEALS.ration; ctx.translate(facing * 24, 14);
    ctx.fillStyle = '#e8edf7'; ctx.beginPath(); ctx.ellipse(0, 3, 11, 3.8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = mixColor(tone, '#4a2a1c', .16); ctx.beginPath(); ctx.ellipse(0, 1, 7.5 * left, 6.5 * left, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = tone; for (let i = 0; i < 4 && left; i += 1) { const k = (t * 2.2 + i / 4) % 1; ctx.fillRect((i - 1.5) * 7 * k, -5 - Math.sin(k * Math.PI) * 9 + k * 8, 1.8, 1.8); }
  } else if (front && id === 'play') {
    const k = (t * 1.1) % 1; ctx.translate(facing * (25 + Math.sin(t * 1.7) * 9), 13 - Math.sin(k * Math.PI) * 24); ctx.rotate(t * 4);
    ctx.fillStyle = '#ffcf6e'; ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ff7fa8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(0, 3.4, 5, 0); ctx.stroke();
  }
  ctx.restore();
}

/** Souffle du dormeur, sur la couche nette des libellés. */
export function drawSnooze(ctx, x, y, t) {
  ctx.save(); ctx.textAlign = 'center'; ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(8,12,24,.7)';
  for (let i = 0; i < 3; i += 1) { const k = (t * .4 + i / 3) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = `800 ${8 + k * 7}px system-ui`; ctx.fillStyle = '#d5ceff'; const px = x + k * 14 + Math.sin(k * 6) * 2; ctx.strokeText('z', px, y - k * 26); ctx.fillText('z', px, y - k * 26); }
  ctx.restore();
}
