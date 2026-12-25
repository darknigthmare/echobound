/*
 * Errants : présences rares visibles seulement à certaines heures. Ils réagissent au cycle
 * du jour, enseignent des techniques absentes des patrouilles et enrichissent la collection.
 */
const wanderer = (id, name, sectorId, style, color, level, from, to, x, y, loot, text) => Object.freeze({ id, name, sectorId, style, color, level, from, to, x, y, loot, text, wanderer: true });

export const WANDERERS = Object.freeze([
  wanderer('wander_wastes_dusk', 'Guetteur du Seuil Mort', 'wastes_antenna_boneyard', 'wing', '#ffd59a', 4, 18, 24, 648, 138, 'ether', 'Se pose sur les antennes quand la lumière baisse.'),
  wanderer('wander_wastes_deep', 'Mâcheur d’Horizon', 'wastes_caravan_scars', 'dread', '#e0705c', 6, 23, 5, 96, 354, 'stimulant', 'Suit les convois disparus au cœur de la nuit.'),
  wanderer('wander_hive_dawn', 'Couleuvre de Rosée', 'hive_spore_galleries', 'serpent', '#9ff0d0', 5, 5, 9, 96, 162, 'medgel', 'Boit la rosée des galeries à l’aube.'),
  wanderer('wander_hive_moon', 'Racine qui Marche', 'hive_vein_canopy', 'titan', '#8fcf7a', 8, 21, 4, 168, 354, 'incense', 'Change de clairière quand personne ne regarde.'),
  wanderer('wander_fog_noon', 'Dormeur Sans Cloche', 'fog_drowned_nave', 'shell', '#c9d6e8', 7, 11, 16, 120, 450, 'medgel', 'Ne sort qu’à midi, lorsque la brume s’amincit.'),
  wanderer('wander_fog_vigil', 'Choriste d’Avant', 'fog_bell_cloister', 'seraph', '#e6d8ff', 9, 22, 4, 96, 234, 'incense', 'Répète la dernière note d’un office oublié.'),
  wanderer('wander_foundry_shift', 'Contremaître Absent', 'foundry_copper_kennels', 'mask', '#ffc46b', 9, 6, 11, 768, 426, 'ether', 'Pointe encore chaque matin à la même porte.'),
  wanderer('wander_foundry_crown', 'Régent de Cuivre', 'foundry_watch_mills', 'sovereign', '#ffe1a0', 11, 20, 3, 168, 138, 'stimulant', 'Revendique les moulins dès que les fourneaux baissent.'),
]);

export function isAbout({ from, to }, minutes) {
  const hour = (Math.max(0, minutes) / 60) % 24;
  return from < to ? hour >= from && hour < to : hour >= from || hour < to;
}
export const getWanderers = (sectorId, minutes) => WANDERERS.filter((entry) => entry.sectorId === sectorId && isAbout(entry, minutes));
export const formatHours = ({ from, to }) => `${from} h – ${to % 24} h`;
