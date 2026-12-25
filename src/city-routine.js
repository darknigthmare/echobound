/*
 * Journée des habitants : service, rencontres, veillée, sommeil. L'emploi du temps ne dépend que
 * de l'heure et des quartiers choisis ; la marche à l'écran est visuelle et n'est pas sauvegardée.
 */
import { getGatheringSpot, getPairs } from './city-life.js';
import { findTrail } from './scenery.js';

/** Heures de lever et de coucher ; au-delà de 24, le coucher tombe après minuit. */
const HOURS = Object.freeze({
  brakk: [6, 23], mnemo: [8, 25], pylon: [5, 23], mycella: [5, 23], vespera: [7, 24], skarn: [8, 24],
  bellgrave: [6, 23], masks: [11, 28], nacre: [7, 23], coiljack: [9, 25], rook: [5, 23], khepri: [9, 26],
});
const BREAKS = Object.freeze([[10, 11], [12, 14], [16, 17]]);
export const MEETING_SPOTS = Object.freeze([{ x: 284, y: 290 }, { x: 654, y: 304 }, { x: 284, y: 440 }]);
export const STROLL_SPOTS = Object.freeze([{ x: 685, y: 220 }, { x: 682, y: 480 }, { x: 82, y: 350 }, { x: 880, y: 372 }]);
const WALK_SPEED = 46;

const hourOf = (minutes) => (Math.max(0, minutes) / 60) % 24;
export function isAsleep(id, minutes) {
  const [wake, bed] = HOURS[id]; const hour = hourOf(minutes);
  return bed > 24 ? hour >= bed - 24 && hour < wake : hour < wake || hour >= bed;
}

/** Place de chacun : { [id]: { act, spot, partner } }. `spot` nul = devant son service. */
export function getRoutine(recruited, minutes, sides = {}) {
  const hour = hourOf(minutes); const slot = BREAKS.findIndex(([from, to]) => hour >= from && hour < to);
  const awake = recruited.filter((id) => HOURS[id] && !isAsleep(id, minutes));
  const routine = {};
  for (const id of recruited) if (HOURS[id]) routine[id] = { act: awake.includes(id) ? 'work' : 'sleep', spot: null, partner: null };
  if (slot >= 0) {
    const pairs = getPairs(awake, Math.floor(minutes / 1440) * BREAKS.length + slot).slice(0, MEETING_SPOTS.length);
    pairs.forEach(([a, b], index) => {
      const { x, y } = MEETING_SPOTS[index];
      routine[a] = { act: 'meet', spot: { x: x - 14, y }, partner: b }; routine[b] = { act: 'meet', spot: { x: x + 14, y }, partner: a };
    });
    if (slot === 1) awake.filter((id) => !routine[id].spot).slice(0, STROLL_SPOTS.length).forEach((id, index) => { routine[id] = { act: 'stroll', spot: STROLL_SPOTS[index], partner: null }; });
  }
  // Un quartier tourné vers l'essor travaille plus tard ; les autres rejoignent la place dès 18 h.
  recruited.forEach((id, index) => {
    if (routine[id]?.act !== 'work' || (sides[id] === 'essor' && hour < 20)) return;
    const spot = getGatheringSpot(index, minutes, recruited.length);
    if (spot) routine[id] = { act: 'gather', spot, partner: null };
  });
  return routine;
}

/** Fait avancer les silhouettes. Un seul trajet est calculé par image pour ne jamais figer la marche. */
export function stepWalkers(walkers, goals, obstacles, dt, still) {
  let planned = false;
  for (const [id, goal] of Object.entries(goals)) {
    const walker = walkers[id];
    if (!walker || still) { walkers[id] = { x: goal.x, y: goal.y, goal, route: [], walk: 0, facing: goal.x > 480 ? -1 : 1 }; continue; }
    if (walker.goal.x !== goal.x || walker.goal.y !== goal.y) {
      if (planned) continue;
      planned = true; walker.goal = goal;
      walker.route = findTrail(walker, goal, obstacles).slice(1);
      if (!walker.route.length) Object.assign(walker, { x: goal.x, y: goal.y });
    }
    let left = WALK_SPEED * dt; walker.walk = walker.route.length ? .7 : 0;
    while (left > 0 && walker.route.length) {
      const [next] = walker.route; const dx = next.x - walker.x; const dy = next.y - walker.y; const distance = Math.hypot(dx, dy);
      if (Math.abs(dx) > 2) walker.facing = Math.sign(dx);
      if (distance <= left) { walker.x = next.x; walker.y = next.y; walker.route.shift(); left -= distance; } else { walker.x += dx / distance * left; walker.y += dy / distance * left; left = 0; }
    }
  }
}
