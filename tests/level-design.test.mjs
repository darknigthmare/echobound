import assert from 'node:assert/strict';
import test from 'node:test';

import { REGIONAL_CHRONICLES } from '../src/regional-chronicles.js';
import {
  GUST, SECRET_COUNT, SECTOR_MECHANICS, SECTOR_SECRETS, VENT, countSecrets, getCycle, isSheltered, secretFlag,
} from '../src/region-mechanics.js';
import { WORLD_LAYOUTS } from '../src/world-layouts.js';

const RADIUS = 13; const STEP = 6;
const hits = (x, y, rect, radius = RADIUS) => Math.hypot(x - Math.max(rect.x, Math.min(rect.x + rect.w, x)), y - Math.max(rect.y, Math.min(rect.y + rect.h, y))) < radius;
const free = (sector, x, y) => x >= 22 && x <= 938 && y >= 78 && y <= 518 && !sector.obstacles.some((rect) => hits(x, y, rect));
const nudge = ({ x, y }) => ({ x: x <= 90 ? x + 52 : x >= 870 ? x - 52 : x, y: y <= 90 ? y + 62 : y >= 480 ? y - 42 : y });

/** Parcours en largeur à pas de 6 px, avec la taille réelle du joueur. */
function flood(sector, start) {
  const seen = new Set(); const queue = [[Math.round(start.x / STEP), Math.round(start.y / STEP)]];
  while (queue.length) {
    const [i, j] = queue.pop(); const key = `${i}:${j}`;
    if (seen.has(key) || !free(sector, i * STEP, j * STEP)) continue;
    seen.add(key); queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  return (target, range) => [...seen].some((key) => { const [i, j] = key.split(':'); return Math.hypot(i * STEP - target.x, j * STEP - target.y) <= range; });
}
const sectors = Object.values(WORLD_LAYOUTS).flatMap((region) => region.sectors.map((sector) => ({ region, sector })));

test('chaque point d’intérêt est accessible à pied depuis chaque arrivée', () => {
  for (const { region, sector } of sectors) {
    const ends = region.connections.flatMap(({ from, to }) => [from, to]).filter(({ sectorId }) => sectorId === sector.id);
    const targets = [
      ...ends.map((end) => [`passage ${end.x},${end.y}`, end, 50]),
      ...sector.residentSpawns.map((entry) => [entry.residentId, entry, 45]),
      ...sector.events.map((event) => [event.id, event.trigger, 40]),
      ...sector.patrols.flatMap((patrol) => patrol.path.map((point) => [patrol.id, point, 12])),
      ...[sector.sanctuary, sector.guardian, sector.shard].filter(Boolean).map((entry) => [entry.id, entry, 40]),
      ...Object.values(REGIONAL_CHRONICLES).flatMap(({ nodes }) => nodes).filter(({ sectorId }) => sectorId === sector.id).map((node) => [node.id, node, 30]),
    ];
    for (const arrival of [sector.spawn, ...ends.map(nudge)]) {
      assert.ok(free(sector, arrival.x, arrival.y), `${sector.id} : arrivée obstruée ${arrival.x},${arrival.y}`);
      const reaches = flood(sector, arrival);
      for (const [label, target, range] of targets) assert.ok(reaches(target, range), `${sector.id} : ${label} inaccessible`);
    }
  }
});

test('les patrouilles ne traversent aucune structure et aucun secteur n’est une arène symétrique', () => {
  for (const { sector } of sectors) {
    assert.ok(sector.obstacles.length >= 8, `${sector.id} : composition trop vide`);
    for (const patrol of sector.patrols) patrol.path.forEach((from, index) => {
      const to = patrol.path[(index + 1) % patrol.path.length];
      for (let k = 0; k <= 40; k += 1) { const x = from.x + (to.x - from.x) * k / 40; const y = from.y + (to.y - from.y) * k / 40; const wall = sector.obstacles.find((rect) => hits(x, y, rect, 6)); assert.ok(!wall, `${patrol.id} traverse ${wall?.id}`); }
    });
    const mirrored = sector.obstacles.filter((a) => sector.obstacles.some((b) => a !== b && a.y === b.y && a.w === b.w && Math.abs(a.x + a.w + b.x - 960) < 4));
    assert.ok(mirrored.length * 2 <= sector.obstacles.length, `${sector.id} : encore symétrique`);
  }
});

test('chaque secteur possède sa mécanique et un écho enfoui atteignable', () => {
  assert.equal(SECRET_COUNT, 20);
  for (const { region, sector } of sectors) {
    const mechanic = SECTOR_MECHANICS[sector.id]; const secret = SECTOR_SECRETS[sector.id];
    assert.equal(mechanic.type, { wastes: 'gust', hive: 'pads', fog: 'lanterns', foundry: 'vents' }[region.id]);
    assert.ok(free(sector, secret.x, secret.y), `${sector.id} : écho dans un mur`);
    const onFoot = flood(sector, sector.spawn);
    for (const point of mechanic.points || mechanic.pads || []) assert.ok(free(sector, point.x, point.y), `${sector.id} : ${mechanic.type} dans un mur ${point.x},${point.y}`);
    for (const point of mechanic.points || []) assert.ok(onFoot(point, 14), `${sector.id} : ${mechanic.type} inaccessible`);
    if (mechanic.type === 'pads') {
      const [entry, landing] = mechanic.pads;
      assert.ok(onFoot(entry, 10), `${sector.id} : corolle inaccessible`);
      assert.ok(!onFoot(secret, 20), `${sector.id} : la corolle ne sert à rien`);
      assert.ok(flood(sector, landing)(secret, 14), `${sector.id} : écho isolé après le saut`);
    } else assert.ok(onFoot(secret, 14), `${sector.id} : écho inaccessible`);
  }
});

test('les cycles préviennent avant d’agir et les structures abritent du vent', () => {
  assert.equal(getCycle(0, VENT).phase, 'warning');
  assert.equal(getCycle(VENT.warning + VENT.duration / 2, VENT).phase, 'active');
  assert.equal(getCycle(VENT.period - .1, VENT).phase, 'rest');
  assert.equal(getCycle(-.1, GUST).phase, 'rest');
  const wall = [{ x: 100, y: 100, w: 50, h: 50, kind: 'wreck' }];
  assert.ok(isSheltered(180, 125, 1, wall)); assert.ok(!isSheltered(80, 125, 1, wall)); assert.ok(isSheltered(80, 125, -1, wall));
  assert.ok(!isSheltered(180, 125, 1, wall, () => false)); assert.ok(!isSheltered(400, 125, 1, wall));
  assert.equal(countSecrets({ [secretFlag('hive_rootmouth')]: true, [secretFlag('fog_veil_apse')]: true }, 'hive'), 1);
});
