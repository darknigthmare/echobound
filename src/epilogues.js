/* Épilogues : la fin suit les quartiers choisis et les amitiés écoutées. Rien ici ne modifie la partie. */
import { drawCreature, mixColor } from './creature-art.js';
import { drawDressed } from './wardrobe.js';
import { drawProp } from './district-art.js';

export const EPILOGUES = Object.freeze({
  refuge: Object.freeze({ title: 'LA CITÉ QUI VEILLE', color: '#8fe0a0', props: ['tree', 'bench', 'fountain', 'garden'],
    text: 'Nox Arca a grandi en silence, comme un jardin. Les voyageurs disent qu’on y arrive pour une nuit et qu’on y oublie de compter. Le Cœur bat lentement : il n’a plus personne à appeler, tout le monde est rentré.' }),
  essor: Object.freeze({ title: 'LA CITÉ QUI APPELLE', color: '#ffc27a', props: ['stall', 'banner', 'antenna', 'crates'],
    text: 'Les anneaux ne s’arrêtent plus. De Nox Arca partent des semences, des outils et des chansons, et d’autres villes muettes se rallument une à une. Le Cœur bat vite : quelque part, quelqu’un vient de répondre.' }),
  balance: Object.freeze({ title: 'LA CITÉ AUX DEUX PORTES', color: '#b9b2ff', props: ['tree', 'stall', 'bell', 'lamps'],
    text: 'Une porte pour partir, une autre pour rentrer, et personne ne se souvient laquelle est laquelle. Nox Arca n’a pas tranché entre le repos et l’élan. Le Cœur a appris les deux rythmes, et passe de l’un à l’autre comme on respire.' }),
  open: Object.freeze({ title: 'LA CITÉ RESPIRE DE NOUVEAU', color: '#8de7ff', props: ['lamps', 'crates', 'bench', 'lamps'],
    text: 'Les rues attendent encore qu’on décide de leur usage. Rien ne presse : une ville vivante a le droit de ne pas savoir ce qu’elle deviendra.' }),
});

export function getCityPath({ refuge, essor }) {
  if (refuge + essor < 3) return 'open';
  return refuge - essor > 1 ? 'refuge' : essor - refuge > 1 ? 'essor' : 'balance';
}

/** Vignette 1200 × 300 : la rue choisie, le Cœur, le partenaire et les habitants. */
export function drawEpilogue(ctx, path, partner, residents, t, worn = null) {
  const { color, props } = EPILOGUES[path];
  const sky = ctx.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, '#0b1024'); sky.addColorStop(.72, mixColor('#1c2547', color, .38)); sky.addColorStop(1, '#0a0d1a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1200, 300);
  for (let i = 0; i < 46; i += 1) { ctx.fillStyle = `rgba(255,255,255,${.2 + .25 * Math.sin(t * 1.1 + i * 2) ** 2})`; ctx.fillRect((i * 263) % 1200, (i * 71) % 130, 2.4, 2.4); }
  for (let i = 0; i < 15; i += 1) {
    const x = i * 82 - 10; const h = 58 + (i * 37) % 66; ctx.fillStyle = '#131a33'; ctx.fillRect(x, 226 - h, 74, h);
    for (let j = 0; j < 6; j += 1) { ctx.fillStyle = (i + j) % 3 || path === 'essor' ? mixColor(color, '#fff1cf', .5, .75) : 'rgba(0,0,0,.3)'; ctx.fillRect(x + 11 + (j % 3) * 20, 236 - h + (j > 2 ? 24 : 0), 10, 13); }
  }
  const glow = ctx.createRadialGradient(600, 150, 4, 600, 150, 210); glow.addColorStop(0, mixColor(color, '#ffffff', .4, .7)); glow.addColorStop(1, mixColor(color, '#ffffff', 0, 0)); ctx.fillStyle = glow; ctx.fillRect(380, 0, 440, 300);
  ctx.fillStyle = '#0a1326'; ctx.beginPath(); ctx.moveTo(562, 232); ctx.lineTo(578, 92); ctx.lineTo(600, 62); ctx.lineTo(622, 92); ctx.lineTo(638, 232); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(600, 128, 10 + Math.sin(t * (path === 'essor' ? 4 : 1.6)) * 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10172c'; ctx.fillRect(0, 226, 1200, 74);
  props.forEach((prop, index) => { ctx.save(); ctx.translate([92, 330, 850, 1100][index], 250); ctx.scale(1.9, 1.9); drawProp(ctx, prop, 0, 0, color, t); ctx.restore(); });
  residents.forEach(({ style, color: tone }, index) => { const x = 60 + index * (1080 / Math.max(1, residents.length - 1)); if (Math.abs(x - 600) > 70) drawCreature(ctx, x, 262 + (index % 2) * 7, .62, style, tone, x < 600 ? 1 : -1, 1, t); });
  drawDressed(ctx, 600, 232, 1.15, partner.style, partner.color, 1, partner.stage, t, { mark: true }, worn);
}
