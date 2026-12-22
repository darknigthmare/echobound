/*
 * Mécaniques de terrain : une règle lisible par région, jamais bloquante sur la route principale.
 * Friches — rafales dont les structures protègent. Bio-Ruche — corolles de lancement.
 * Cathédrale — veilleuses à rallumer. Fonderie — purges de vapeur à contretemps.
 * Chaque secteur cache aussi un écho enfoui, en retrait du chemin principal.
 */
import { WORLD_LAYOUTS } from './world-layouts.js';

export const GUST = Object.freeze({ period: 10, warning: 1.4, duration: 3.2, force: 58, shelter: 96 });
export const VENT = Object.freeze({ period: 4.4, warning: 1.3, duration: 1, radius: 27 });
export const PAD_RADIUS = 20;
export const LANTERN_RADIUS = 36;
export const SECRET_RADIUS = 32;

const pads = (ax, ay, bx, by) => ({ type: 'pads', pads: [{ x: ax, y: ay, to: { x: bx, y: by } }, { x: bx, y: by, to: { x: ax, y: ay } }] });
const gust = (direction) => ({ type: 'gust', direction });
const points = (type, list) => ({ type, points: list.map(([x, y]) => ({ x, y })) });
const lanterns = (...list) => points('lanterns', list);
const vents = (...list) => points('vents', list);

const deepFreeze = (value) => { Object.values(value).forEach((child) => child && typeof child === 'object' && deepFreeze(child)); return Object.freeze(value); };

export const SECTOR_MECHANICS = deepFreeze({
  wastes_gatefall: gust(1), wastes_caravan_scars: gust(-1), wastes_antenna_boneyard: gust(1), wastes_silent_threshold: gust(-1), wastes_memory_crater: gust(1),
  hive_rootmouth: pads(300, 330, 150, 150), hive_spore_galleries: pads(620, 420, 850, 462), hive_vein_canopy: pads(690, 430, 885, 330),
  hive_heart_nursery: pads(710, 296, 846, 150), hive_symbiotic_core: pads(310, 392, 80, 420),
  fog_drowned_nave: lanterns([90, 120], [840, 220], [590, 455]), fog_bell_cloister: lanterns([255, 105], [750, 235], [620, 450]),
  fog_mirror_transept: lanterns([165, 115], [350, 450], [900, 450]), fog_vigil_crypt: lanterns([110, 255], [690, 285], [890, 115]), fog_veil_apse: lanterns([275, 215], [690, 215], [860, 470]),
  foundry_intake_rail: vents([215, 255], [690, 293], [420, 250]), foundry_copper_kennels: vents([230, 250], [620, 345], [392, 240]),
  foundry_watch_mills: vents([720, 480], [268, 262], [560, 282]), foundry_judgement_crucible: vents([662, 240], [450, 350], [536, 215]), foundry_overseer_vault: vents([190, 250], [310, 235], [548, 190]),
});

const secret = (x, y, title, text) => ({ x, y, title, text });
export const SECTOR_SECRETS = deepFreeze({
  wastes_gatefall: secret(678, 226, 'Dernier départ', 'Une voix d’enfant compte les voyageurs. Elle s’arrête à onze, puis recommence.'),
  wastes_caravan_scars: secret(270, 246, 'Carnet de bord', '« Jour 40. Les bêtes refusent d’avancer. Elles regardent toutes vers la même ville. »'),
  wastes_antenna_boneyard: secret(820, 206, 'Fréquence nulle', 'Sous la friture, quelqu’un épelle patiemment le nom de chaque antenne tombée.'),
  wastes_silent_threshold: secret(92, 292, 'Ordre du Colosse', 'Le gardien n’a jamais reçu l’ordre d’attaquer. Seulement celui de ne pas être seul.'),
  wastes_memory_crater: secret(222, 226, 'Point d’impact', 'Le cratère précède la chute. Le sol s’est creusé pour amortir le portail.'),
  hive_rootmouth: secret(82, 118, 'Première racine', 'La Ruche a poussé autour d’un berceau. Elle ne l’a jamais percé.'),
  hive_spore_galleries: secret(900, 482, 'Spore dormante', 'Mycella chantait faux. Les galeries ont gardé la fausse note, et l’ont fait fleurir.'),
  hive_vein_canopy: secret(890, 470, 'Sève ancienne', 'La canopée bat à deux temps : le sien, et celui du Cœur de Nox Arca.'),
  hive_heart_nursery: secret(904, 112, 'Coquille vide', 'La Mère-Racine a préparé une place de trop. Elle attend encore.'),
  hive_symbiotic_core: secret(62, 482, 'Pacte symbiotique', '« Nous prenons votre silence. Nous rendrons un souffle. » Le pacte tient toujours.'),
  fog_drowned_nave: secret(862, 118, 'Banc du fond', 'Une place est restée sèche depuis le déluge. Personne n’ose demander pour qui.'),
  fog_bell_cloister: secret(367, 288, 'Cloche fêlée', 'Bellgrave frappait un coup de moins chaque soir, pour que la nuit dure moins longtemps.'),
  fog_mirror_transept: secret(742, 300, 'Reflet en retard', 'Le miroir montre la salle telle qu’elle était : pleine, bruyante, heureuse.'),
  fog_vigil_crypt: secret(232, 252, 'Épitaphe effacée', 'Le nom a été gommé avec soin. Dessous, on lit encore : « revenu ».'),
  fog_veil_apse: secret(92, 112, 'Voix du chœur', 'Quatre voix chantent. La cinquième respire et attend qu’on la rejoigne.'),
  foundry_intake_rail: secret(214, 190, 'Bordereau 0', 'Premier chargement de la Fonderie : douze lits, douze lampes, une cloche.'),
  foundry_copper_kennels: secret(196, 194, 'Plaque de niche', 'Le nom de l’unité est rayé. Quelqu’un a gravé « Bon chien » à la place.'),
  foundry_watch_mills: secret(784, 432, 'Rouage muet', 'Un rouage tourne à l’envers. Il défait, chaque heure, une minute de surveillance.'),
  foundry_judgement_crucible: secret(706, 282, 'Verdict suspendu', 'Le Prévôt a rendu un seul acquittement. Il en garde la copie dans son poing.'),
  foundry_overseer_vault: secret(190, 120, 'Mémoire tampon', '« Si la ville se rallume, cesser toute garde. Ouvrir les portes. Rentrer. »'),
});

export const SECRET_COUNT = Object.keys(SECTOR_SECRETS).length;
export const secretFlag = (sectorId) => `echo_${sectorId}`;
export const SECRET_FLAGS = Object.freeze(Object.keys(SECTOR_SECRETS).map(secretFlag));
export const countSecrets = (flags, regionId = null) => Object.keys(SECTOR_SECRETS)
  .filter((id) => (!regionId || WORLD_LAYOUTS[regionId].sectors.some((sector) => sector.id === id)) && flags[secretFlag(id)] === true).length;

/** Phase d'un cycle avertissement → action → repos. `power` va de 0 à 1 pendant l'action. */
export function getCycle(clock, { period, warning, duration }, offset = 0) {
  const time = (((clock + offset) % period) + period) % period;
  if (time < warning) return { phase: 'warning', amount: time / warning, power: 0 };
  if (time < warning + duration) { const amount = (time - warning) / duration; return { phase: 'active', amount, power: Math.sin(Math.PI * amount) ** .6 }; }
  return { phase: 'rest', amount: 0, power: 0 };
}
export const getVentCycle = (clock, index) => getCycle(clock, VENT, index * VENT.period / 3);

/** Une structure pleine située juste au vent arrête la rafale. */
export function isSheltered(x, y, direction, obstacles, isSolid = () => true) {
  return obstacles.some((rect) => {
    if (!isSolid(rect.kind) || y < rect.y - 8 || y > rect.y + rect.h + 22) return false;
    const gap = direction > 0 ? x - (rect.x + rect.w) : rect.x - x;
    return gap >= -4 && gap <= GUST.shelter;
  });
}
