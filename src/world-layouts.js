const VIEWPORT = Object.freeze({ width: 960, height: 540 });

export const WORLD_LAYOUT_SCHEMA_VERSION = 1;
export const REGION_IDS = Object.freeze(['wastes', 'hive', 'fog', 'foundry']);

const deepFreeze = (value) => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const child of Object.values(value)) deepFreeze(child);
  return value;
};

const point = (x, y, facing = 'up') => ({ x, y, facing });
const endpoint = (sectorId, x, y, facing) => ({ sectorId, ...point(x, y, facing) });
const obstacle = (id, x, y, w, h, kind = 'terrain') => ({ id, x, y, w, h, kind });

const patrol = (id, name, level, style, color, x, y, path, loot = null) => ({
  id,
  name,
  level,
  style,
  color,
  x,
  y,
  path: path.map(([pathX, pathY]) => ({ x: pathX, y: pathY })),
  ...(loot ? { loot } : {}),
  respawn: 'next-day',
});

const resident = (residentId, x, y, facing = 'down') => ({ residentId, x, y, facing });

const sector = ({
  id,
  name,
  role,
  ambience,
  spawn,
  obstacles,
  patrols,
  residentSpawns = [],
  events = [],
  sanctuary,
  guardian,
  shard,
}) => ({
  id,
  name,
  role,
  ambience,
  bounds: { ...VIEWPORT },
  spawn,
  obstacles,
  patrols,
  residentSpawns,
  events,
  ...(sanctuary ? { sanctuary } : {}),
  ...(guardian ? { guardian } : {}),
  ...(shard ? { shard } : {}),
});

const connection = (id, from, to, options = {}) => ({
  id,
  kind: options.kind || 'route',
  bidirectional: options.bidirectional !== false,
  from,
  to,
  ...(Number.isInteger(options.requiresRegionalWins) ? { requiresRegionalWins: options.requiresRegionalWins } : {}),
  ...(options.unlock ? { unlock: options.unlock } : {}),
});

const choiceEvent = (id, title, x, y, onceFlag, lines, choices) => ({
  id,
  type: 'choice',
  trigger: { x, y, radius: 52 },
  onceFlag,
  title,
  lines,
  choices,
});

const sanctuary = (id, name, x, y) => ({
  id,
  name,
  x,
  y,
  radius: 48,
  rest: { hpRatio: 0.35, mpRatio: 0.35, fatigue: -12 },
  oncePerVisit: true,
});

const guardian = (id, name, level, style, color, x, y, defeatFlag) => ({
  id,
  name,
  level,
  style,
  color,
  x,
  y,
  defeatFlag,
  combatTag: 'region-guardian',
});

const shard = (id, name, x, y, collectFlag, requiresFlag) => ({
  id,
  name,
  x,
  y,
  collectFlag,
  requiresFlag,
});

/**
 * Cartes séparées au format 960 x 540. Chaque secteur est composé autour d'un
 * repère excentré, d'au moins deux itinéraires et d'un recoin en retrait ;
 * tests/level-design.test.mjs garantit que tout reste accessible à pied.
 */
export const WORLD_LAYOUTS = deepFreeze({
  wastes: {
    id: 'wastes',
    name: 'FRICHES DU PORTAIL',
    theme: 'wastes',
    accent: '#ff9a72',
    pacing: { targetMinutes: 26, mainEncounters: 8, optionalEncounters: 3 },
    entrySectorId: 'wastes_gatefall',
    guardianSectorId: 'wastes_silent_threshold',
    shardSectorId: 'wastes_memory_crater',
    mainPath: [
      'wastes_gatefall',
      'wastes_caravan_scars',
      'wastes_antenna_boneyard',
      'wastes_silent_threshold',
      'wastes_memory_crater',
    ],
    sectors: [
      sector({
        id: 'wastes_gatefall',
        name: 'CHUTE DU PORTAIL',
        role: 'entry',
        ambience: 'Des arches rompues vibrent encore au rythme du Cœur de Nox Arca.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('wastes_gatefall_portal_rubble_1', 300, 92, 110, 54, 'portal-rubble'),
          obstacle('wastes_gatefall_portal_rubble_2', 556, 92, 64, 110, 'portal-rubble'),
          obstacle('wastes_gatefall_crater_3', 120, 215, 220, 105, 'crater'),
          obstacle('wastes_gatefall_wreck_4', 610, 262, 180, 50, 'wreck'),
          obstacle('wastes_gatefall_wreck_5', 740, 180, 50, 82, 'wreck'),
          obstacle('wastes_gatefall_portal_rubble_6', 384, 306, 60, 44, 'portal-rubble'),
          obstacle('wastes_gatefall_wreck_7', 190, 396, 150, 46, 'wreck'),
          obstacle('wastes_gatefall_crater_8', 570, 396, 120, 60, 'crater'),
        ],
        patrols: [
          patrol('wastes_gatefall_hound', 'Molosse de Rouille', 1, 'feral', '#d77d61', 360, 170, [[360, 170], [430, 260], [560, 240]], null),
          patrol('wastes_gatefall_mite', 'Tique de Portail', 2, 'scarab', '#e5bf69', 820, 400, [[820, 400], [730, 365], [530, 365]], 'scrap'),
        ],
      }),
      sector({
        id: 'wastes_caravan_scars',
        name: 'CICATRICES DE LA CARAVANE',
        role: 'route',
        ambience: 'Une file de carcasses pointe vers une destination effacée des cartes.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('wastes_caravan_scars_wreck_1', 92, 110, 190, 58, 'wreck'),
          obstacle('wastes_caravan_scars_wreck_2', 300, 150, 64, 120, 'wreck'),
          obstacle('wastes_caravan_scars_metal_spine_3', 560, 110, 180, 46, 'metal-spine'),
          obstacle('wastes_caravan_scars_wreck_4', 560, 156, 50, 110, 'wreck'),
          obstacle('wastes_caravan_scars_metal_spine_5', 330, 330, 230, 46, 'metal-spine'),
          obstacle('wastes_caravan_scars_scrap_pile_6', 130, 330, 110, 70, 'scrap-pile'),
          obstacle('wastes_caravan_scars_scrap_pile_7', 660, 300, 90, 90, 'scrap-pile'),
          obstacle('wastes_caravan_scars_wreck_8', 640, 440, 190, 48, 'wreck'),
          obstacle('wastes_caravan_scars_scrap_pile_9', 250, 450, 90, 44, 'scrap-pile'),
        ],
        patrols: [
          patrol('wastes_caravan_drone', 'Drone Amnésique', 2, 'drone', '#76b8df', 440, 110, [[440, 110], [440, 285], [600, 296], [440, 285]], 'scrap'),
          patrol('wastes_caravan_hound', 'Molosse de Rouille', 2, 'feral', '#d77d61', 600, 410, [[600, 410], [440, 410], [280, 420]], null),
        ],
        residentSpawns: [resident('brakk', 790, 210, 'left')],
        events: [
          choiceEvent(
            'wastes_caravan_blackbox',
            'LE CONVOI SANS DESTINATION',
            480,
            192,
            'event_wastes_caravan_resolved',
            [
              'Un enregistreur répète les derniers battements d’une caravane qui refusait d’abandonner ses blessés.',
              'Le signal peut guider les égarés ou être démonté pour renforcer votre équipement.',
            ],
            [
              { id: 'restore_beacon', label: 'Rallumer la balise', result: { flags: ['wastes_beacon_restored'], bond: 3, morale: 2 } },
              { id: 'salvage_core', label: 'Récupérer le noyau', result: { flags: ['wastes_beacon_salvaged'], inventory: { scrap: 3 }, morale: -1 } },
            ],
          ),
        ],
      }),
      sector({
        id: 'wastes_antenna_boneyard',
        name: 'OSSUAIRE DES ANTENNES',
        role: 'crossroads',
        ambience: 'Les antennes mortes rediffusent des souvenirs dès que le vent tourne.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('wastes_antenna_boneyard_antenna_1', 230, 90, 60, 60, 'antenna'),
          obstacle('wastes_antenna_boneyard_antenna_2', 300, 250, 56, 56, 'antenna'),
          obstacle('wastes_antenna_boneyard_antenna_3', 700, 100, 64, 64, 'antenna'),
          obstacle('wastes_antenna_boneyard_dish_4', 410, 180, 170, 70, 'dish'),
          obstacle('wastes_antenna_boneyard_trench_5', 90, 350, 200, 44, 'trench'),
          obstacle('wastes_antenna_boneyard_trench_6', 420, 346, 250, 40, 'trench'),
          obstacle('wastes_antenna_boneyard_antenna_7', 620, 226, 56, 56, 'antenna'),
          obstacle('wastes_antenna_boneyard_dish_8', 770, 236, 116, 80, 'dish'),
          obstacle('wastes_antenna_boneyard_trench_9', 740, 400, 150, 44, 'trench'),
        ],
        patrols: [
          patrol('wastes_antenna_mite', 'Tique de Portail', 2, 'scarab', '#e5bf69', 380, 150, [[380, 150], [390, 300], [596, 312], [390, 300]], 'scrap'),
          patrol('wastes_antenna_drone', 'Relais Prédateur', 3, 'drone', '#91c9e8', 810, 482, [[810, 482], [480, 430], [180, 430]], 'scrap'),
        ],
        residentSpawns: [resident('mnemo', 132, 176, 'right')],
      }),
      sector({
        id: 'wastes_silent_threshold',
        name: 'SEUIL DU SILENCE',
        role: 'guardian-sanctuary',
        ambience: 'Le bruit du métal s’éteint autour d’un ancien autel de recalibrage.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('wastes_silent_threshold_monolith_1', 250, 110, 60, 90, 'monolith'),
          obstacle('wastes_silent_threshold_monolith_2', 330, 220, 56, 80, 'monolith'),
          obstacle('wastes_silent_threshold_monolith_3', 650, 100, 60, 100, 'monolith'),
          obstacle('wastes_silent_threshold_monolith_4', 590, 230, 56, 70, 'monolith'),
          obstacle('wastes_silent_threshold_sealed_wall_5', 70, 330, 190, 46, 'sealed-wall'),
          obstacle('wastes_silent_threshold_sealed_wall_6', 660, 330, 220, 46, 'sealed-wall'),
          obstacle('wastes_silent_threshold_monolith_7', 800, 170, 70, 70, 'monolith'),
          obstacle('wastes_silent_threshold_monolith_8', 130, 180, 70, 80, 'monolith'),
          obstacle('wastes_silent_threshold_monolith_9', 340, 380, 60, 50, 'monolith'),
        ],
        patrols: [
          patrol('wastes_threshold_hound', 'Cerbère de Limaille', 3, 'feral', '#ed8b69', 440, 350, [[440, 350], [500, 280], [630, 372]], 'scrap'),
        ],
        residentSpawns: [resident('pylon', 818, 420, 'left')],
        sanctuary: sanctuary('wastes_recalibration_altar', 'Autel de Recalibrage', 135, 432),
        guardian: guardian('wastes_gate_colossus', 'Colosse du Seuil', 3, 'shell', '#ef9b6d', 480, 155, 'guardian_wastes_defeated'),
      }),
      sector({
        id: 'wastes_memory_crater',
        name: 'CRATÈRE DE MÉMOIRE',
        role: 'shard-sanctum',
        ambience: 'La poussière remonte au lieu de tomber, attirée par une mémoire compacte.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('wastes_memory_crater_crater_rim_1', 120, 130, 210, 58, 'crater-rim'),
          obstacle('wastes_memory_crater_crater_rim_2', 120, 188, 60, 150, 'crater-rim'),
          obstacle('wastes_memory_crater_crater_rim_3', 640, 200, 60, 170, 'crater-rim'),
          obstacle('wastes_memory_crater_crater_rim_4', 700, 130, 150, 58, 'crater-rim'),
          obstacle('wastes_memory_crater_fossil_metal_5', 270, 270, 130, 44, 'fossil-metal'),
          obstacle('wastes_memory_crater_fossil_metal_6', 230, 420, 120, 44, 'fossil-metal'),
          obstacle('wastes_memory_crater_fossil_metal_7', 540, 330, 100, 40, 'fossil-metal'),
          obstacle('wastes_memory_crater_fossil_metal_8', 770, 400, 120, 44, 'fossil-metal'),
        ],
        patrols: [
          patrol('wastes_crater_echo', 'Écho de Fer', 3, 'mystic', '#f2ad86', 420, 350, [[420, 350], [480, 250], [590, 290]], 'scrap'),
        ],
        shard: shard('shard_wastes', 'Éclat des Friches', 480, 112, 'shard_wastes', 'guardian_wastes_defeated'),
      }),
    ],
    connections: [
      connection('wastes_gatefall_to_caravan', endpoint('wastes_gatefall', 480, 32, 'up'), endpoint('wastes_caravan_scars', 480, 508, 'up'), { requiresRegionalWins: 2 }),
      connection('wastes_caravan_to_antenna', endpoint('wastes_caravan_scars', 900, 270, 'right'), endpoint('wastes_antenna_boneyard', 60, 270, 'right')),
      connection('wastes_antenna_to_threshold', endpoint('wastes_antenna_boneyard', 480, 32, 'up'), endpoint('wastes_silent_threshold', 480, 508, 'up'), { requiresRegionalWins: 5 }),
      connection(
        'wastes_threshold_to_crater',
        endpoint('wastes_silent_threshold', 480, 32, 'up'),
        endpoint('wastes_memory_crater', 480, 508, 'up'),
        { unlock: { type: 'flag', flag: 'guardian_wastes_defeated', reason: 'Le Colosse du Seuil maintient la chambre close.' } },
      ),
      connection(
        'wastes_threshold_lift',
        endpoint('wastes_silent_threshold', 70, 432, 'left'),
        endpoint('wastes_gatefall', 890, 430, 'left'),
        {
          kind: 'shortcut',
          unlock: {
            type: 'flag',
            flag: 'shortcut_wastes_lift',
            reason: 'Le treuil doit être déployé depuis le Seuil du Silence.',
            activation: { sectorId: 'wastes_silent_threshold', x: 84, y: 430, label: 'Déployer le treuil de retour' },
          },
        },
      ),
    ],
  },

  hive: {
    id: 'hive',
    name: 'BIO-RUCHE DE VERDANCE',
    theme: 'hive',
    accent: '#bcff8d',
    pacing: { targetMinutes: 30, mainEncounters: 9, optionalEncounters: 3 },
    entrySectorId: 'hive_rootmouth',
    guardianSectorId: 'hive_heart_nursery',
    shardSectorId: 'hive_symbiotic_core',
    mainPath: [
      'hive_rootmouth',
      'hive_spore_galleries',
      'hive_vein_canopy',
      'hive_heart_nursery',
      'hive_symbiotic_core',
    ],
    sectors: [
      sector({
        id: 'hive_rootmouth',
        name: 'GUEULE-RACINE',
        role: 'entry',
        ambience: 'La porte organique respire lentement et referme derrière vous ses fibres de lumière.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('hive_rootmouth_root_1', 22, 205, 220, 44, 'root'),
          obstacle('hive_rootmouth_root_2', 205, 60, 46, 150, 'root'),
          obstacle('hive_rootmouth_sap_pool_3', 560, 300, 190, 74, 'sap-pool'),
          obstacle('hive_rootmouth_bulb_4', 380, 150, 90, 60, 'bulb'),
          obstacle('hive_rootmouth_root_5', 700, 90, 56, 150, 'root'),
          obstacle('hive_rootmouth_root_6', 756, 190, 90, 50, 'root'),
          obstacle('hive_rootmouth_bulb_7', 230, 420, 90, 50, 'bulb'),
          obstacle('hive_rootmouth_bulb_8', 620, 440, 100, 46, 'bulb'),
        ],
        patrols: [
          patrol('hive_rootmouth_chitin', 'Chitineux Affamé', 3, 'scarab', '#96cd63', 340, 270, [[340, 270], [480, 290], [590, 240]], 'spore'),
          patrol('hive_rootmouth_spitter', 'Crache-Sève', 3, 'fungus', '#acd979', 650, 130, [[650, 130], [520, 110], [400, 110]], 'spore'),
        ],
      }),
      sector({
        id: 'hive_spore_galleries',
        name: 'GALERIES À SPORES',
        role: 'route',
        ambience: 'Chaque pas soulève des spores qui imitent brièvement la forme de votre partenaire.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('hive_spore_galleries_fungal_column_1', 230, 90, 70, 110, 'fungal-column'),
          obstacle('hive_spore_galleries_fungal_column_2', 360, 210, 64, 84, 'fungal-column'),
          obstacle('hive_spore_galleries_fungal_column_3', 620, 80, 80, 120, 'fungal-column'),
          obstacle('hive_spore_galleries_spore_bed_4', 75, 330, 190, 50, 'spore-bed'),
          obstacle('hive_spore_galleries_spore_bed_5', 560, 290, 150, 56, 'spore-bed'),
          obstacle('hive_spore_galleries_mycelium_6', 330, 390, 110, 44, 'mycelium'),
          obstacle('hive_spore_galleries_mycelium_7', 740, 370, 198, 40, 'mycelium'),
          obstacle('hive_spore_galleries_spore_bed_8', 740, 400, 44, 120, 'spore-bed'),
        ],
        patrols: [
          patrol('hive_spores_maw', 'Gueule à Spores', 3, 'fungus', '#b7ed71', 330, 150, [[330, 150], [325, 340], [475, 340], [325, 340]], 'spore'),
          patrol('hive_spores_mite', 'Larve Lumineuse', 4, 'scarab', '#c6f28c', 545, 400, [[545, 400], [680, 450], [560, 490]], 'spore'),
        ],
        residentSpawns: [resident('mycella', 145, 430, 'right')],
      }),
      sector({
        id: 'hive_vein_canopy',
        name: 'CANOPÉE VEINEUSE',
        role: 'crossroads',
        ambience: 'Des veines suspendues transportent une sève chargée de voix contradictoires.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('hive_vein_canopy_suspended_vein_1', 250, 130, 180, 40, 'suspended-vein'),
          obstacle('hive_vein_canopy_suspended_vein_2', 560, 120, 130, 40, 'suspended-vein'),
          obstacle('hive_vein_canopy_root_3', 90, 130, 90, 200, 'root'),
          obstacle('hive_vein_canopy_nerve_node_4', 560, 280, 110, 70, 'nerve-node'),
          obstacle('hive_vein_canopy_root_5', 270, 260, 110, 60, 'root'),
          obstacle('hive_vein_canopy_suspended_vein_6', 780, 220, 158, 40, 'suspended-vein'),
          obstacle('hive_vein_canopy_root_7', 780, 250, 50, 270, 'root'),
          obstacle('hive_vein_canopy_root_8', 330, 410, 90, 46, 'root'),
        ],
        patrols: [
          patrol('hive_canopy_serpent', 'Serpent Veineux', 4, 'serpent', '#ca6b87', 230, 215, [[230, 215], [400, 205], [540, 205]], 'spore'),
          patrol('hive_canopy_wasp', 'Aile de Pollen', 4, 'bat', '#d3e982', 650, 450, [[650, 450], [480, 370], [320, 366]], 'spore'),
        ],
        residentSpawns: [resident('vespera', 790, 150, 'left')],
        events: [
          choiceEvent(
            'hive_canopy_memory_bloom',
            'LA FLEUR QUI SE SOUVIENT',
            480,
            238,
            'event_hive_bloom_resolved',
            [
              'Une fleur nerveuse rejoue la peur du premier Écho absorbé par la Ruche.',
              'Votre partenaire hésite : partager la mémoire l’apaisera, la tailler protégera la Ruche de sa douleur.',
            ],
            [
              { id: 'share_memory', label: 'Partager la mémoire', result: { flags: ['hive_bloom_shared'], bond: 4, fatigue: 3 } },
              { id: 'prune_memory', label: 'Tailler la fleur', result: { flags: ['hive_bloom_pruned'], inventory: { spore: 3 }, morale: 2 } },
            ],
          ),
        ],
      }),
      sector({
        id: 'hive_heart_nursery',
        name: 'NURSERIE DU CŒUR',
        role: 'guardian-sanctuary',
        ambience: 'La Ruche protège ici ses formes inachevées et refuse toute présence prédatrice.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('hive_heart_nursery_nursery_pod_1', 180, 110, 90, 100, 'nursery-pod'),
          obstacle('hive_heart_nursery_nursery_pod_2', 320, 200, 76, 84, 'nursery-pod'),
          obstacle('hive_heart_nursery_nursery_pod_3', 620, 110, 84, 100, 'nursery-pod'),
          obstacle('hive_heart_nursery_soft_mycelium_4', 60, 334, 200, 44, 'soft-mycelium'),
          obstacle('hive_heart_nursery_soft_mycelium_5', 330, 370, 90, 40, 'soft-mycelium'),
          obstacle('hive_heart_nursery_nursery_pod_6', 580, 250, 80, 84, 'nursery-pod'),
          obstacle('hive_heart_nursery_soft_mycelium_7', 690, 340, 190, 44, 'soft-mycelium'),
          obstacle('hive_heart_nursery_soft_mycelium_8', 760, 210, 178, 40, 'soft-mycelium'),
          obstacle('hive_heart_nursery_nursery_pod_9', 750, 60, 46, 190, 'nursery-pod'),
        ],
        patrols: [
          patrol('hive_nursery_guard', 'Nourrice Chitineuse', 5, 'scarab', '#9fdb70', 440, 345, [[440, 345], [480, 280], [540, 360]], 'spore'),
        ],
        residentSpawns: [resident('skarn', 810, 420, 'left')],
        sanctuary: sanctuary('hive_calm_basin', 'Bassin de Sève Calme', 145, 430),
        guardian: guardian('hive_blind_motherroot', 'Mère-Racine Aveugle', 5, 'fungus', '#c8f092', 480, 150, 'guardian_hive_defeated'),
      }),
      sector({
        id: 'hive_symbiotic_core',
        name: 'CŒUR SYMBIOTIQUE',
        role: 'shard-sanctum',
        ambience: 'Le réseau vivant cesse de se défendre et accorde son rythme au vôtre.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('hive_symbiotic_core_living_lobe_1', 130, 120, 170, 80, 'living-lobe'),
          obstacle('hive_symbiotic_core_living_lobe_2', 340, 220, 80, 70, 'living-lobe'),
          obstacle('hive_symbiotic_core_living_lobe_3', 620, 140, 110, 80, 'living-lobe'),
          obstacle('hive_symbiotic_core_root_4', 200, 290, 60, 170, 'root'),
          obstacle('hive_symbiotic_core_root_5', 570, 300, 150, 44, 'root'),
          obstacle('hive_symbiotic_core_living_lobe_6', 22, 330, 130, 40, 'living-lobe'),
          obstacle('hive_symbiotic_core_root_7', 130, 330, 40, 190, 'root'),
          obstacle('hive_symbiotic_core_root_8', 790, 250, 60, 140, 'root'),
          obstacle('hive_symbiotic_core_living_lobe_9', 640, 430, 110, 50, 'living-lobe'),
        ],
        patrols: [
          patrol('hive_core_echo', 'Symbiote Mnémique', 5, 'mystic', '#c7ffa0', 330, 330, [[330, 330], [480, 305], [540, 240], [480, 305]], 'spore'),
        ],
        shard: shard('shard_hive', 'Éclat Symbiotique', 480, 110, 'shard_hive', 'guardian_hive_defeated'),
      }),
    ],
    connections: [
      connection('hive_rootmouth_to_spores', endpoint('hive_rootmouth', 480, 32, 'up'), endpoint('hive_spore_galleries', 480, 508, 'up'), { requiresRegionalWins: 2 }),
      connection('hive_spores_to_canopy', endpoint('hive_spore_galleries', 900, 270, 'right'), endpoint('hive_vein_canopy', 60, 450, 'right')),
      connection('hive_canopy_to_nursery', endpoint('hive_vein_canopy', 480, 32, 'up'), endpoint('hive_heart_nursery', 480, 508, 'up'), { requiresRegionalWins: 5 }),
      connection(
        'hive_nursery_to_core',
        endpoint('hive_heart_nursery', 480, 32, 'up'),
        endpoint('hive_symbiotic_core', 480, 508, 'up'),
        { unlock: { type: 'flag', flag: 'guardian_hive_defeated', reason: 'La Mère-Racine maintient le Cœur hors d’atteinte.' } },
      ),
      connection(
        'hive_nursery_rootslide',
        endpoint('hive_heart_nursery', 70, 430, 'left'),
        endpoint('hive_rootmouth', 890, 430, 'left'),
        {
          kind: 'shortcut',
          unlock: {
            type: 'flag',
            flag: 'shortcut_hive_rootslide',
            reason: 'Le passage doit être ouvert depuis la Nurserie du Cœur.',
            activation: { sectorId: 'hive_heart_nursery', x: 84, y: 430, label: 'Délier la racine de retour' },
          },
        },
      ),
    ],
  },

  fog: {
    id: 'fog',
    name: 'CATHÉDRALE DE BRUME',
    theme: 'fog',
    accent: '#d8e2ff',
    pacing: { targetMinutes: 33, mainEncounters: 9, optionalEncounters: 4 },
    entrySectorId: 'fog_drowned_nave',
    guardianSectorId: 'fog_vigil_crypt',
    shardSectorId: 'fog_veil_apse',
    mainPath: [
      'fog_drowned_nave',
      'fog_bell_cloister',
      'fog_mirror_transept',
      'fog_vigil_crypt',
      'fog_veil_apse',
    ],
    sectors: [
      sector({
        id: 'fog_drowned_nave',
        name: 'NEF NOYÉE',
        role: 'entry',
        ambience: 'La brume couvre le sol comme une eau sans surface et étouffe les pas.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('fog_drowned_nave_stone_pew_1', 150, 150, 200, 38, 'stone-pew'),
          obstacle('fog_drowned_nave_stone_pew_2', 610, 150, 150, 38, 'stone-pew'),
          obstacle('fog_drowned_nave_stone_pew_3', 130, 250, 130, 38, 'stone-pew'),
          obstacle('fog_drowned_nave_stone_pew_4', 330, 250, 80, 38, 'stone-pew'),
          obstacle('fog_drowned_nave_stone_pew_5', 580, 250, 220, 38, 'stone-pew'),
          obstacle('fog_drowned_nave_dry_font_6', 430, 180, 100, 60, 'dry-font'),
          obstacle('fog_drowned_nave_stone_pew_7', 200, 350, 180, 38, 'stone-pew'),
          obstacle('fog_drowned_nave_stone_pew_8', 640, 360, 120, 38, 'stone-pew'),
          obstacle('fog_drowned_nave_stone_pew_9', 250, 440, 90, 36, 'stone-pew'),
        ],
        patrols: [
          patrol('fog_nave_mourner', 'Pleurant Sans-Visage', 5, 'wraith', '#b9c3db', 280, 219, [[280, 219], [390, 219], [390, 125], [390, 219]], null),
          patrol('fog_nave_mask', 'Masque Errant', 5, 'mask', '#e7a8c7', 810, 425, [[810, 425], [620, 425], [560, 480]], null),
        ],
      }),
      sector({
        id: 'fog_bell_cloister',
        name: 'CLOÎTRE DES CLOCHES',
        role: 'route',
        ambience: 'Des cloches sans battant sonnent lorsque quelqu’un ment à son partenaire.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('fog_bell_cloister_bell_tower_1', 130, 110, 90, 110, 'bell-tower'),
          obstacle('fog_bell_cloister_collapsed_arcade_2', 290, 150, 140, 44, 'collapsed-arcade'),
          obstacle('fog_bell_cloister_collapsed_arcade_3', 540, 150, 184, 44, 'collapsed-arcade'),
          obstacle('fog_bell_cloister_mist_garden_4', 400, 240, 180, 90, 'mist-garden'),
          obstacle('fog_bell_cloister_collapsed_arcade_5', 290, 194, 44, 130, 'collapsed-arcade'),
          obstacle('fog_bell_cloister_collapsed_arcade_6', 680, 260, 44, 130, 'collapsed-arcade'),
          obstacle('fog_bell_cloister_bell_tower_7', 780, 100, 90, 110, 'bell-tower'),
          obstacle('fog_bell_cloister_collapsed_arcade_8', 75, 330, 150, 44, 'collapsed-arcade'),
          obstacle('fog_bell_cloister_collapsed_arcade_9', 360, 392, 70, 46, 'collapsed-arcade'),
        ],
        patrols: [
          patrol('fog_cloister_bellshade', 'Spectre du Glas', 6, 'bat', '#a9b3db', 480, 110, [[480, 110], [480, 217], [625, 217], [630, 350], [625, 217], [480, 217]], null),
          patrol('fog_cloister_mourner', 'Pèlerin de Cendre', 6, 'wraith', '#c5cbdf', 270, 370, [[270, 370], [330, 465], [640, 420], [330, 465]], null),
        ],
        residentSpawns: [resident('bellgrave', 150, 430, 'right')],
      }),
      sector({
        id: 'fog_mirror_transept',
        name: 'TRANSEPT DES MIROIRS',
        role: 'crossroads',
        ambience: 'Chaque miroir renvoie une évolution que votre partenaire aurait pu devenir.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('fog_mirror_transept_black_mirror_1', 230, 80, 50, 150, 'black-mirror'),
          obstacle('fog_mirror_transept_black_mirror_2', 230, 300, 50, 130, 'black-mirror'),
          obstacle('fog_mirror_transept_altar_3', 400, 200, 150, 50, 'altar'),
          obstacle('fog_mirror_transept_black_mirror_4', 640, 220, 50, 180, 'black-mirror'),
          obstacle('fog_mirror_transept_mist_screen_5', 330, 330, 170, 40, 'mist-screen'),
          obstacle('fog_mirror_transept_mist_screen_6', 690, 220, 130, 40, 'mist-screen'),
          obstacle('fog_mirror_transept_black_mirror_7', 790, 330, 100, 44, 'black-mirror'),
          obstacle('fog_mirror_transept_mist_screen_8', 90, 380, 90, 40, 'mist-screen'),
        ],
        patrols: [
          patrol('fog_mirror_mask', 'Masque de Regret', 6, 'mask', '#e7a8c7', 335, 150, [[335, 150], [335, 290], [600, 290], [335, 290]], null),
          patrol('fog_mirror_echo', 'Reflet Inachevé', 7, 'mystic', '#c5d2ef', 560, 385, [[560, 385], [590, 480], [730, 440]], null),
        ],
        residentSpawns: [resident('masks', 790, 160, 'left')],
        events: [
          choiceEvent(
            'fog_mirror_lost_name',
            'LE NOM DERRIÈRE LE VERRE',
            480,
            145,
            'event_fog_name_resolved',
            [
              'Un nom effacé frappe depuis l’autre côté du miroir et demande à être porté jusqu’à Nox Arca.',
              'Le retenir alourdira votre mémoire ; le rendre à la brume libérera ce qui reste de lui.',
            ],
            [
              { id: 'carry_name', label: 'Porter le nom', result: { flags: ['fog_name_carried'], bond: 3, morale: -2 } },
              { id: 'release_name', label: 'Rendre le nom', result: { flags: ['fog_name_released'], morale: 4, fatigue: -4 } },
            ],
          ),
        ],
      }),
      sector({
        id: 'fog_vigil_crypt',
        name: 'CRYPTE DE LA VIGILE',
        role: 'guardian-sanctuary',
        ambience: 'Une flamme froide veille sur ceux dont la ville a oublié le retour.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('fog_vigil_crypt_tomb_1', 160, 120, 130, 70, 'tomb'),
          obstacle('fog_vigil_crypt_tomb_2', 340, 210, 70, 90, 'tomb'),
          obstacle('fog_vigil_crypt_tomb_3', 640, 120, 150, 60, 'tomb'),
          obstacle('fog_vigil_crypt_crypt_wall_4', 60, 330, 210, 44, 'crypt-wall'),
          obstacle('fog_vigil_crypt_crypt_wall_5', 560, 250, 44, 130, 'crypt-wall'),
          obstacle('fog_vigil_crypt_crypt_wall_6', 604, 330, 110, 44, 'crypt-wall'),
          obstacle('fog_vigil_crypt_crypt_wall_7', 780, 330, 110, 44, 'crypt-wall'),
          obstacle('fog_vigil_crypt_tomb_8', 330, 390, 80, 50, 'tomb'),
          obstacle('fog_vigil_crypt_tomb_9', 780, 220, 80, 50, 'tomb'),
        ],
        patrols: [
          patrol('fog_crypt_cantor', 'Choriste Sans Souffle', 7, 'wraith', '#ccd5eb', 440, 345, [[440, 345], [480, 240], [528, 370]], null),
        ],
        residentSpawns: [resident('nacre', 805, 425, 'left')],
        sanctuary: sanctuary('fog_vigil_flame', 'Flamme de la Vigile', 145, 430),
        guardian: guardian('fog_veil_cantor', 'Chantre du Voile', 7, 'seraph', '#e0e5fa', 480, 145, 'guardian_fog_defeated'),
      }),
      sector({
        id: 'fog_veil_apse',
        name: 'ABSIDE DU VOILE',
        role: 'shard-sanctum',
        ambience: 'La brume s’ouvre en couches concentriques autour d’un souvenir intact.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('fog_veil_apse_choir_arc_1', 170, 130, 180, 46, 'choir-arc'),
          obstacle('fog_veil_apse_choir_arc_2', 170, 176, 46, 120, 'choir-arc'),
          obstacle('fog_veil_apse_choir_arc_3', 610, 130, 180, 46, 'choir-arc'),
          obstacle('fog_veil_apse_choir_arc_4', 744, 176, 46, 150, 'choir-arc'),
          obstacle('fog_veil_apse_mist_screen_5', 290, 250, 110, 42, 'mist-screen'),
          obstacle('fog_veil_apse_mist_screen_6', 560, 250, 100, 42, 'mist-screen'),
          obstacle('fog_veil_apse_mist_screen_7', 200, 380, 160, 42, 'mist-screen'),
          obstacle('fog_veil_apse_choir_arc_8', 590, 380, 180, 42, 'choir-arc'),
        ],
        patrols: [
          patrol('fog_apse_memory', 'Mémoire Voilée', 7, 'mystic', '#d8e2ff', 440, 330, [[440, 330], [480, 240], [530, 330]], null),
        ],
        shard: shard('shard_fog', 'Éclat du Voile', 480, 108, 'shard_fog', 'guardian_fog_defeated'),
      }),
    ],
    connections: [
      connection('fog_nave_to_cloister', endpoint('fog_drowned_nave', 480, 32, 'up'), endpoint('fog_bell_cloister', 480, 508, 'up'), { requiresRegionalWins: 2 }),
      connection('fog_cloister_to_mirrors', endpoint('fog_bell_cloister', 900, 270, 'right'), endpoint('fog_mirror_transept', 60, 270, 'right')),
      connection('fog_mirrors_to_crypt', endpoint('fog_mirror_transept', 480, 32, 'up'), endpoint('fog_vigil_crypt', 480, 508, 'up'), { requiresRegionalWins: 5 }),
      connection(
        'fog_crypt_to_apse',
        endpoint('fog_vigil_crypt', 480, 32, 'up'),
        endpoint('fog_veil_apse', 480, 508, 'up'),
        { unlock: { type: 'flag', flag: 'guardian_fog_defeated', reason: 'Le Chantre du Voile retient le passage vers l’Abside.' } },
      ),
      connection(
        'fog_crypt_processional',
        endpoint('fog_vigil_crypt', 70, 430, 'left'),
        endpoint('fog_drowned_nave', 890, 430, 'left'),
        {
          kind: 'shortcut',
          unlock: {
            type: 'flag',
            flag: 'shortcut_fog_processional',
            reason: 'La porte processionnelle s’ouvre depuis la Crypte de la Vigile.',
            activation: { sectorId: 'fog_vigil_crypt', x: 84, y: 430, label: 'Lever le verrou processionnel' },
          },
        },
      ),
    ],
  },

  foundry: {
    id: 'foundry',
    name: 'FONDERIE DES VEILLEURS',
    theme: 'foundry',
    accent: '#ffd36b',
    pacing: { targetMinutes: 36, mainEncounters: 10, optionalEncounters: 4 },
    entrySectorId: 'foundry_intake_rail',
    guardianSectorId: 'foundry_judgement_crucible',
    shardSectorId: 'foundry_overseer_vault',
    mainPath: [
      'foundry_intake_rail',
      'foundry_copper_kennels',
      'foundry_watch_mills',
      'foundry_judgement_crucible',
      'foundry_overseer_vault',
    ],
    sectors: [
      sector({
        id: 'foundry_intake_rail',
        name: 'RAIL D’ADMISSION',
        role: 'entry',
        ambience: 'Des wagons vides circulent encore selon un horaire que personne ne consulte.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('foundry_intake_rail_rail_machinery_1', 120, 100, 60, 190, 'rail-machinery'),
          obstacle('foundry_intake_rail_rail_machinery_2', 180, 100, 150, 50, 'rail-machinery'),
          obstacle('foundry_intake_rail_ore_wagon_3', 250, 220, 120, 60, 'ore-wagon'),
          obstacle('foundry_intake_rail_security_gate_4', 560, 110, 50, 150, 'security-gate'),
          obstacle('foundry_intake_rail_security_gate_5', 610, 210, 170, 46, 'security-gate'),
          obstacle('foundry_intake_rail_rail_machinery_6', 800, 120, 80, 60, 'rail-machinery'),
          obstacle('foundry_intake_rail_ore_wagon_7', 620, 330, 110, 64, 'ore-wagon'),
          obstacle('foundry_intake_rail_rail_machinery_8', 130, 370, 180, 50, 'rail-machinery'),
          obstacle('foundry_intake_rail_ore_wagon_9', 330, 446, 90, 48, 'ore-wagon'),
        ],
        patrols: [
          patrol('foundry_rail_sentry', 'Sentinelle Câblée', 7, 'drone', '#f2b95f', 400, 150, [[400, 150], [430, 290], [560, 288]], 'scrap'),
          patrol('foundry_rail_hound', 'Limier de Cuivre', 7, 'feral', '#d99757', 720, 440, [[720, 440], [500, 435], [440, 475]], 'scrap'),
        ],
      }),
      sector({
        id: 'foundry_copper_kennels',
        name: 'CHENILS DE CUIVRE',
        role: 'route',
        ambience: 'Des formes de chasse attendent un ordre qui ne viendra plus.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('foundry_copper_kennels_machine_kennel_1', 100, 100, 170, 70, 'machine-kennel'),
          obstacle('foundry_copper_kennels_machine_kennel_2', 100, 170, 60, 120, 'machine-kennel'),
          obstacle('foundry_copper_kennels_cage_3', 330, 110, 90, 90, 'cage'),
          obstacle('foundry_copper_kennels_press_4', 430, 240, 130, 70, 'press'),
          obstacle('foundry_copper_kennels_machine_kennel_5', 600, 100, 220, 64, 'machine-kennel'),
          obstacle('foundry_copper_kennels_cage_6', 640, 220, 70, 90, 'cage'),
          obstacle('foundry_copper_kennels_cage_7', 290, 280, 80, 84, 'cage'),
          obstacle('foundry_copper_kennels_cage_8', 590, 380, 150, 50, 'cage'),
          obstacle('foundry_copper_kennels_machine_kennel_9', 790, 340, 100, 110, 'machine-kennel'),
          obstacle('foundry_copper_kennels_cage_10', 80, 334, 120, 40, 'cage'),
        ],
        patrols: [
          patrol('foundry_kennel_hound', 'Limier de Cuivre', 7, 'feral', '#d99757', 460, 205, [[460, 205], [590, 195], [590, 340], [590, 195]], 'scrap'),
          patrol('foundry_kennel_handler', 'Dresseur Automate', 8, 'drone', '#ebc478', 240, 440, [[240, 440], [450, 400], [540, 350]], 'scrap'),
        ],
        residentSpawns: [resident('coiljack', 145, 425, 'right')],
      }),
      sector({
        id: 'foundry_watch_mills',
        name: 'MOULINS DE VEILLE',
        role: 'crossroads',
        ambience: 'Chaque roue dentée tourne comme un œil et compare votre passage aux anciens protocoles.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('foundry_watch_mills_watch_gear_1', 190, 90, 110, 110, 'watch-gear'),
          obstacle('foundry_watch_mills_watch_gear_2', 320, 260, 84, 84, 'watch-gear'),
          obstacle('foundry_watch_mills_watch_gear_3', 620, 100, 130, 130, 'watch-gear'),
          obstacle('foundry_watch_mills_conveyor_4', 420, 320, 210, 48, 'conveyor'),
          obstacle('foundry_watch_mills_pressure_pipe_5', 80, 380, 180, 44, 'pressure-pipe'),
          obstacle('foundry_watch_mills_pressure_pipe_6', 656, 330, 44, 110, 'pressure-pipe'),
          obstacle('foundry_watch_mills_pressure_pipe_7', 700, 330, 190, 44, 'pressure-pipe'),
          obstacle('foundry_watch_mills_pressure_pipe_8', 330, 440, 90, 40, 'pressure-pipe'),
        ],
        patrols: [
          patrol('foundry_mills_scarab', 'Scarabée de Fusion', 8, 'scarab', '#ff884f', 440, 130, [[440, 130], [500, 150], [580, 270]], 'scrap'),
          patrol('foundry_mills_sentry', 'Œil de Contrôle', 8, 'drone', '#f2b95f', 290, 410, [[290, 410], [480, 412], [600, 440]], 'scrap'),
        ],
        residentSpawns: [resident('rook', 800, 180, 'left')],
        events: [
          choiceEvent(
            'foundry_mills_worker_protocol',
            'LE POSTE RESTÉ OUVERT',
            480,
            240,
            'event_foundry_protocol_resolved',
            [
              'Un terminal exige qu’un ouvrier disparu termine son quart avant d’autoriser l’arrêt des machines.',
              'Vous pouvez honorer son dernier protocole ou détourner sa signature pour accélérer la traversée.',
            ],
            [
              { id: 'finish_shift', label: 'Achever le protocole', result: { flags: ['foundry_shift_honored'], morale: 4, fatigue: 5, inventory: { scrap: 2 } } },
              { id: 'forge_signature', label: 'Détourner la signature', result: { flags: ['foundry_shift_forged'], fatigue: -3, inventory: { scrap: 4 } } },
            ],
          ),
        ],
      }),
      sector({
        id: 'foundry_judgement_crucible',
        name: 'CREUSET DU JUGEMENT',
        role: 'guardian-sanctuary',
        ambience: 'Le métal liquide trace au sol un verdict différent pour chaque visiteur.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('foundry_judgement_crucible_smelter_1', 170, 110, 110, 120, 'smelter'),
          obstacle('foundry_judgement_crucible_smelter_2', 650, 110, 140, 90, 'smelter'),
          obstacle('foundry_judgement_crucible_molten_channel_3', 60, 330, 190, 44, 'molten-channel'),
          obstacle('foundry_judgement_crucible_molten_channel_4', 330, 250, 60, 130, 'molten-channel'),
          obstacle('foundry_judgement_crucible_molten_channel_5', 570, 250, 50, 130, 'molten-channel'),
          obstacle('foundry_judgement_crucible_molten_channel_6', 620, 334, 250, 44, 'molten-channel'),
          obstacle('foundry_judgement_crucible_smelter_7', 810, 200, 80, 80, 'smelter'),
          obstacle('foundry_judgement_crucible_smelter_8', 300, 430, 80, 60, 'smelter'),
        ],
        patrols: [
          patrol('foundry_crucible_bailiff', 'Huissier de Fusion', 9, 'shell', '#f4ad58', 440, 340, [[440, 340], [480, 260], [540, 350]], 'scrap'),
        ],
        residentSpawns: [resident('khepri', 810, 425, 'left')],
        sanctuary: sanctuary('foundry_cooling_dais', 'Dais de Refroidissement', 145, 430),
        guardian: guardian('foundry_overseer_praetor', 'Prévôt des Veilleurs', 9, 'sovereign', '#ffc96a', 480, 145, 'guardian_foundry_defeated'),
      }),
      sector({
        id: 'foundry_overseer_vault',
        name: 'CHAMBRE DU VEILLEUR',
        role: 'shard-sanctum',
        ambience: 'Pour la première fois, les machines suspendent leur jugement et vous observent choisir.',
        spawn: point(480, 482, 'up'),
        obstacles: [
          obstacle('foundry_overseer_vault_memory_bank_1', 100, 130, 60, 200, 'memory-bank'),
          obstacle('foundry_overseer_vault_memory_bank_2', 220, 130, 60, 150, 'memory-bank'),
          obstacle('foundry_overseer_vault_memory_bank_3', 340, 130, 60, 90, 'memory-bank'),
          obstacle('foundry_overseer_vault_memory_bank_4', 620, 130, 180, 56, 'memory-bank'),
          obstacle('foundry_overseer_vault_memory_bank_5', 744, 186, 56, 120, 'memory-bank'),
          obstacle('foundry_overseer_vault_induction_coil_6', 240, 350, 80, 80, 'induction-coil'),
          obstacle('foundry_overseer_vault_induction_coil_7', 580, 270, 90, 80, 'induction-coil'),
          obstacle('foundry_overseer_vault_induction_coil_8', 690, 410, 120, 50, 'induction-coil'),
        ],
        patrols: [
          patrol('foundry_vault_echo', 'Archive Incandescente', 9, 'mystic', '#ffd983', 440, 320, [[440, 320], [480, 240], [540, 340]], 'scrap'),
        ],
        shard: shard('shard_foundry', 'Éclat du Veilleur', 480, 106, 'shard_foundry', 'guardian_foundry_defeated'),
      }),
    ],
    connections: [
      connection('foundry_rail_to_kennels', endpoint('foundry_intake_rail', 480, 32, 'up'), endpoint('foundry_copper_kennels', 480, 508, 'up'), { requiresRegionalWins: 2 }),
      connection('foundry_kennels_to_mills', endpoint('foundry_copper_kennels', 900, 270, 'right'), endpoint('foundry_watch_mills', 60, 270, 'right')),
      connection('foundry_mills_to_crucible', endpoint('foundry_watch_mills', 480, 32, 'up'), endpoint('foundry_judgement_crucible', 480, 508, 'up'), { requiresRegionalWins: 5 }),
      connection(
        'foundry_crucible_to_vault',
        endpoint('foundry_judgement_crucible', 480, 32, 'up'),
        endpoint('foundry_overseer_vault', 480, 508, 'up'),
        { unlock: { type: 'flag', flag: 'guardian_foundry_defeated', reason: 'Le Prévôt des Veilleurs refuse l’accès à la Chambre.' } },
      ),
      connection(
        'foundry_crucible_freightlift',
        endpoint('foundry_judgement_crucible', 70, 430, 'left'),
        endpoint('foundry_intake_rail', 890, 430, 'left'),
        {
          kind: 'shortcut',
          unlock: {
            type: 'flag',
            flag: 'shortcut_foundry_freightlift',
            reason: 'Le monte-charge doit être réactivé depuis le Creuset.',
            activation: { sectorId: 'foundry_judgement_crucible', x: 84, y: 430, label: 'Réactiver le monte-charge' },
          },
        },
      ),
    ],
  },
});

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const isFiniteNumber = (value) => typeof value === 'number' && Number.isFinite(value);

const addError = (errors, path, message) => errors.push(`${path}: ${message}`);

const validatePoint = (errors, path, value, bounds, radius = 0) => {
  if (!isObject(value)) {
    addError(errors, path, 'point manquant ou invalide');
    return;
  }
  if (!isFiniteNumber(value.x) || value.x < radius || value.x > bounds.width - radius) {
    addError(errors, `${path}.x`, 'coordonnée hors limites');
  }
  if (!isFiniteNumber(value.y) || value.y < radius || value.y > bounds.height - radius) {
    addError(errors, `${path}.y`, 'coordonnée hors limites');
  }
};

const hasProgressFlag = (progress, flag) => {
  if (!flag) return false;
  if (progress instanceof Set) return progress.has(flag);
  const flags = progress?.flags ?? progress;
  if (flags instanceof Set) return flags.has(flag);
  return Boolean(flags && typeof flags === 'object' && flags[flag]);
};

export function isConnectionUnlocked(connectionData, progress = {}) {
  return !connectionData?.unlock || hasProgressFlag(progress, connectionData.unlock.flag);
}

export function getWorldLayout(regionId) {
  const layout = WORLD_LAYOUTS[regionId];
  if (!layout) throw new RangeError(`Région inconnue : ${String(regionId)}`);
  return layout;
}

export function getWorldSector(regionId, sectorId) {
  const layout = getWorldLayout(regionId);
  const found = layout.sectors.find(({ id }) => id === sectorId);
  if (!found) throw new RangeError(`Secteur inconnu dans ${regionId} : ${String(sectorId)}`);
  return found;
}

/**
 * Retourne des transitions déjà orientées depuis le secteur courant. Le jeu
 * peut afficher les sorties verrouillées sans dupliquer la logique des flags.
 */
export function getSectorTransitions(regionId, sectorId, progress = {}) {
  getWorldSector(regionId, sectorId);
  const layout = getWorldLayout(regionId);
  return Object.freeze(layout.connections.flatMap((link) => {
    let from;
    let to;
    let forward;

    if (link.from.sectorId === sectorId) {
      from = link.from;
      to = link.to;
      forward = true;
    } else if (link.bidirectional && link.to.sectorId === sectorId) {
      from = link.to;
      to = link.from;
      forward = false;
    } else {
      return [];
    }

    return [Object.freeze({
      connectionId: link.id,
      kind: link.kind,
      from,
      to,
      available: isConnectionUnlocked(link, progress),
      lockedReason: link.unlock?.reason || null,
      unlockFlag: link.unlock?.flag || null,
      requiresRegionalWins: forward ? (link.requiresRegionalWins || 0) : 0,
    })];
  }));
}

const reachableSectors = (region, flags) => {
  const visited = new Set([region.entrySectorId]);
  let changed = true;

  while (changed) {
    changed = false;
    for (const link of region.connections) {
      if (!isConnectionUnlocked(link, flags)) continue;
      if (visited.has(link.from.sectorId) && !visited.has(link.to.sectorId)) {
        visited.add(link.to.sectorId);
        changed = true;
      }
      if (link.bidirectional && visited.has(link.to.sectorId) && !visited.has(link.from.sectorId)) {
        visited.add(link.from.sectorId);
        changed = true;
      }
    }
  }

  return visited;
};

export function validateWorldLayouts(layouts = WORLD_LAYOUTS) {
  const errors = [];
  const totals = { regions: 0, sectors: 0, patrols: 0, events: 0, shortcuts: 0, residents: 0 };

  if (!isObject(layouts)) {
    return deepFreeze({ valid: false, errors: ['layouts: dictionnaire invalide'], totals });
  }

  const layoutIds = Object.keys(layouts);
  for (const requiredId of REGION_IDS) {
    if (!Object.hasOwn(layouts, requiredId)) addError(errors, 'layouts', `région obligatoire absente : ${requiredId}`);
  }
  for (const extraId of layoutIds.filter((id) => !REGION_IDS.includes(id))) {
    addError(errors, 'layouts', `région inattendue : ${extraId}`);
  }

  const globalIds = new Map();
  const globalFlags = new Map();
  const registerUnique = (registry, value, path, label) => {
    if (!isNonEmptyString(value)) {
      addError(errors, path, `${label} vide`);
      return;
    }
    if (registry.has(value)) addError(errors, path, `${label} dupliqué avec ${registry.get(value)} : ${value}`);
    else registry.set(value, path);
  };

  for (const [regionKey, region] of Object.entries(layouts)) {
    totals.regions += 1;
    const regionPath = `layouts.${regionKey}`;
    if (!isObject(region)) {
      addError(errors, regionPath, 'région invalide');
      continue;
    }
    if (region.id !== regionKey) addError(errors, `${regionPath}.id`, 'doit correspondre à la clé de région');
    if (!isNonEmptyString(region.name)) addError(errors, `${regionPath}.name`, 'nom manquant');
    if (!isObject(region.pacing) || !isFiniteNumber(region.pacing.targetMinutes) || region.pacing.targetMinutes < 20) {
      addError(errors, `${regionPath}.pacing.targetMinutes`, 'une expédition longue doit viser au moins 20 minutes');
    }

    if (!Array.isArray(region.sectors) || region.sectors.length < 3 || region.sectors.length > 5) {
      addError(errors, `${regionPath}.sectors`, 'doit contenir entre 3 et 5 secteurs');
      continue;
    }
    totals.sectors += region.sectors.length;

    const sectorById = new Map();
    for (const [sectorIndex, currentSector] of region.sectors.entries()) {
      const sectorPath = `${regionPath}.sectors[${sectorIndex}]`;
      if (!isObject(currentSector)) {
        addError(errors, sectorPath, 'secteur invalide');
        continue;
      }
      registerUnique(globalIds, currentSector.id, `${sectorPath}.id`, 'identifiant');
      if (sectorById.has(currentSector.id)) addError(errors, `${sectorPath}.id`, `secteur dupliqué : ${currentSector.id}`);
      else sectorById.set(currentSector.id, currentSector);

      if (!isNonEmptyString(currentSector.name)) addError(errors, `${sectorPath}.name`, 'nom manquant');
      if (!isNonEmptyString(currentSector.role)) addError(errors, `${sectorPath}.role`, 'rôle manquant');
      if (!isObject(currentSector.bounds)
        || currentSector.bounds.width !== VIEWPORT.width
        || currentSector.bounds.height !== VIEWPORT.height) {
        addError(errors, `${sectorPath}.bounds`, 'chaque secteur doit rester une carte 960 x 540 distincte');
      }
      const bounds = isObject(currentSector.bounds) ? currentSector.bounds : VIEWPORT;
      validatePoint(errors, `${sectorPath}.spawn`, currentSector.spawn, bounds);

      if (!Array.isArray(currentSector.obstacles) || currentSector.obstacles.length < 3) {
        addError(errors, `${sectorPath}.obstacles`, 'au moins trois obstacles sont requis');
      } else {
        for (const [obstacleIndex, currentObstacle] of currentSector.obstacles.entries()) {
          const obstaclePath = `${sectorPath}.obstacles[${obstacleIndex}]`;
          registerUnique(globalIds, currentObstacle?.id, `${obstaclePath}.id`, 'identifiant');
          if (!isFiniteNumber(currentObstacle?.x) || !isFiniteNumber(currentObstacle?.y)
            || !isFiniteNumber(currentObstacle?.w) || !isFiniteNumber(currentObstacle?.h)
            || currentObstacle.w <= 0 || currentObstacle.h <= 0
            || currentObstacle.x < 0 || currentObstacle.y < 0
            || currentObstacle.x + currentObstacle.w > bounds.width
            || currentObstacle.y + currentObstacle.h > bounds.height) {
            addError(errors, obstaclePath, 'rectangle hors limites ou invalide');
          }
        }
      }

      if (!Array.isArray(currentSector.patrols) || currentSector.patrols.length < 1) {
        addError(errors, `${sectorPath}.patrols`, 'au moins une patrouille est requise');
      } else {
        totals.patrols += currentSector.patrols.length;
        for (const [patrolIndex, currentPatrol] of currentSector.patrols.entries()) {
          const patrolPath = `${sectorPath}.patrols[${patrolIndex}]`;
          registerUnique(globalIds, currentPatrol?.id, `${patrolPath}.id`, 'identifiant');
          validatePoint(errors, patrolPath, currentPatrol, bounds);
          if (!isFiniteNumber(currentPatrol?.level) || currentPatrol.level < 1) addError(errors, `${patrolPath}.level`, 'niveau invalide');
          if (!Array.isArray(currentPatrol?.path) || currentPatrol.path.length < 2) {
            addError(errors, `${patrolPath}.path`, 'une patrouille doit avoir au moins deux points');
          } else {
            currentPatrol.path.forEach((pathPoint, pathIndex) => validatePoint(errors, `${patrolPath}.path[${pathIndex}]`, pathPoint, bounds));
          }
        }
      }

      if (!Array.isArray(currentSector.events)) {
        addError(errors, `${sectorPath}.events`, 'liste d’événements manquante');
      } else {
        totals.events += currentSector.events.length;
        for (const [eventIndex, currentEvent] of currentSector.events.entries()) {
          const eventPath = `${sectorPath}.events[${eventIndex}]`;
          registerUnique(globalIds, currentEvent?.id, `${eventPath}.id`, 'identifiant');
          registerUnique(globalFlags, currentEvent?.onceFlag, `${eventPath}.onceFlag`, 'flag');
          validatePoint(errors, `${eventPath}.trigger`, currentEvent?.trigger, bounds, currentEvent?.trigger?.radius || 0);
          if (!Array.isArray(currentEvent?.choices) || currentEvent.choices.length < 2) addError(errors, `${eventPath}.choices`, 'au moins deux choix sont requis');
        }
      }

      if (!Array.isArray(currentSector.residentSpawns)) {
        addError(errors, `${sectorPath}.residentSpawns`, 'liste de résidents manquante');
      } else {
        totals.residents += currentSector.residentSpawns.length;
        currentSector.residentSpawns.forEach((spawnData, spawnIndex) => {
          registerUnique(globalIds, `resident:${spawnData?.residentId}`, `${sectorPath}.residentSpawns[${spawnIndex}].residentId`, 'résident');
          validatePoint(errors, `${sectorPath}.residentSpawns[${spawnIndex}]`, spawnData, bounds);
        });
      }
    }

    const entry = sectorById.get(region.entrySectorId);
    const guardianSector = sectorById.get(region.guardianSectorId);
    const shardSector = sectorById.get(region.shardSectorId);
    if (!entry) addError(errors, `${regionPath}.entrySectorId`, 'secteur d’entrée introuvable');
    if (entry && entry.role !== 'entry') addError(errors, `${regionPath}.entrySectorId`, 'le secteur référencé doit avoir le rôle entry');
    if (!guardianSector) addError(errors, `${regionPath}.guardianSectorId`, 'sanctuaire du gardien introuvable');
    if (!shardSector) addError(errors, `${regionPath}.shardSectorId`, 'sanctuaire de l’Éclat introuvable');

    if (!Array.isArray(region.mainPath)
      || region.mainPath.length !== region.sectors.length
      || new Set(region.mainPath).size !== region.sectors.length
      || region.mainPath.some((sectorId) => !sectorById.has(sectorId))) {
      addError(errors, `${regionPath}.mainPath`, 'doit parcourir une fois chacun des secteurs');
    } else {
      if (region.mainPath[0] !== region.entrySectorId) addError(errors, `${regionPath}.mainPath`, 'doit commencer par le secteur d’entrée');
      const guardianIndex = region.mainPath.indexOf(region.guardianSectorId);
      const shardIndex = region.mainPath.indexOf(region.shardSectorId);
      if (guardianIndex < 0 || shardIndex !== guardianIndex + 1 || shardIndex !== region.mainPath.length - 1) {
        addError(errors, `${regionPath}.mainPath`, 'le gardien doit précéder immédiatement l’Éclat en fin de parcours');
      }
    }

    const guardianData = guardianSector?.guardian;
    if (guardianSector?.role !== 'guardian-sanctuary' || !isObject(guardianSector?.sanctuary) || !isObject(guardianData)) {
      addError(errors, `${regionPath}.guardianSectorId`, 'doit référencer un sanctuaire contenant un gardien');
    } else {
      registerUnique(globalIds, guardianData.id, `${regionPath}.guardian.id`, 'identifiant');
      registerUnique(globalFlags, guardianData.defeatFlag, `${regionPath}.guardian.defeatFlag`, 'flag');
      validatePoint(errors, `${regionPath}.guardian`, guardianData, guardianSector.bounds);
      registerUnique(globalIds, guardianSector.sanctuary.id, `${regionPath}.sanctuary.id`, 'identifiant');
      validatePoint(errors, `${regionPath}.sanctuary`, guardianSector.sanctuary, guardianSector.bounds, guardianSector.sanctuary.radius || 0);
    }

    const shardData = shardSector?.shard;
    if (shardSector?.role !== 'shard-sanctum' || !isObject(shardData)) {
      addError(errors, `${regionPath}.shardSectorId`, 'doit référencer un sanctuaire contenant un Éclat');
    } else {
      registerUnique(globalIds, shardData.id, `${regionPath}.shard.id`, 'identifiant');
      registerUnique(globalFlags, shardData.collectFlag, `${regionPath}.shard.collectFlag`, 'flag');
      validatePoint(errors, `${regionPath}.shard`, shardData, shardSector.bounds);
      if (guardianData && shardData.requiresFlag !== guardianData.defeatFlag) {
        addError(errors, `${regionPath}.shard.requiresFlag`, 'doit exiger la victoire contre le gardien');
      }
    }

    if (!Array.isArray(region.connections)) {
      addError(errors, `${regionPath}.connections`, 'liste de connexions manquante');
      continue;
    }

    const routePairs = new Set();
    for (const [connectionIndex, currentConnection] of region.connections.entries()) {
      const connectionPath = `${regionPath}.connections[${connectionIndex}]`;
      registerUnique(globalIds, currentConnection?.id, `${connectionPath}.id`, 'identifiant');
      if (!['route', 'shortcut'].includes(currentConnection?.kind)) addError(errors, `${connectionPath}.kind`, 'type de connexion invalide');
      if (currentConnection?.bidirectional !== true) addError(errors, `${connectionPath}.bidirectional`, 'les expéditions doivent permettre le retour');
      if (currentConnection?.requiresRegionalWins !== undefined
        && (!Number.isInteger(currentConnection.requiresRegionalWins) || currentConnection.requiresRegionalWins < 1)) {
        addError(errors, `${connectionPath}.requiresRegionalWins`, 'doit être un entier positif');
      }
      if (currentConnection?.kind === 'shortcut' && currentConnection?.requiresRegionalWins !== undefined) {
        addError(errors, `${connectionPath}.requiresRegionalWins`, 'un raccourci ne doit pas ajouter un verrou de victoires');
      }
      for (const endpointName of ['from', 'to']) {
        const endpointData = currentConnection?.[endpointName];
        const endpointSector = sectorById.get(endpointData?.sectorId);
        if (!endpointSector) addError(errors, `${connectionPath}.${endpointName}.sectorId`, 'secteur introuvable');
        else validatePoint(errors, `${connectionPath}.${endpointName}`, endpointData, endpointSector.bounds);
      }
      if (currentConnection?.from?.sectorId === currentConnection?.to?.sectorId) addError(errors, connectionPath, 'une connexion doit relier deux secteurs différents');

      if (currentConnection?.kind === 'route') {
        routePairs.add(`${currentConnection.from?.sectorId}->${currentConnection.to?.sectorId}`);
        routePairs.add(`${currentConnection.to?.sectorId}->${currentConnection.from?.sectorId}`);
      } else if (currentConnection?.kind === 'shortcut') {
        totals.shortcuts += 1;
        const activation = currentConnection?.unlock?.activation;
        if (!isNonEmptyString(currentConnection?.unlock?.flag) || !isObject(activation)) {
          addError(errors, `${connectionPath}.unlock`, 'un raccourci doit avoir un flag et une activation');
        } else {
          registerUnique(globalFlags, currentConnection.unlock.flag, `${connectionPath}.unlock.flag`, 'flag');
          const activationSector = sectorById.get(activation.sectorId);
          if (!activationSector) addError(errors, `${connectionPath}.unlock.activation.sectorId`, 'secteur introuvable');
          else validatePoint(errors, `${connectionPath}.unlock.activation`, activation, activationSector.bounds);
          if (![currentConnection.from.sectorId, currentConnection.to.sectorId].includes(activation.sectorId)) {
            addError(errors, `${connectionPath}.unlock.activation`, 'doit se trouver à une extrémité du raccourci');
          }
        }
      }
    }

    if (region.mainPath?.every((sectorId) => sectorById.has(sectorId))) {
      for (let index = 0; index < region.mainPath.length - 1; index += 1) {
        const fromId = region.mainPath[index];
        const toId = region.mainPath[index + 1];
        if (!routePairs.has(`${fromId}->${toId}`)) addError(errors, `${regionPath}.mainPath`, `route principale absente entre ${fromId} et ${toId}`);
      }

      const guardianIndex = region.mainPath.indexOf(region.guardianSectorId);
      const expectedProgressionGates = [
        { fromIndex: 0, toIndex: 1, wins: 2 },
        { fromIndex: guardianIndex - 1, toIndex: guardianIndex, wins: 5 },
      ];
      const regionalGates = region.connections.filter(({ requiresRegionalWins }) => requiresRegionalWins !== undefined);
      if (regionalGates.length !== expectedProgressionGates.length) {
        addError(errors, `${regionPath}.connections`, 'deux paliers de victoires régionales sont requis');
      }
      for (const gate of expectedProgressionGates) {
        const fromId = region.mainPath[gate.fromIndex];
        const toId = region.mainPath[gate.toIndex];
        const connectionData = region.connections.find((link) => (
          link.kind === 'route'
          && [link.from.sectorId, link.to.sectorId].includes(fromId)
          && [link.from.sectorId, link.to.sectorId].includes(toId)
        ));
        if (connectionData?.requiresRegionalWins !== gate.wins) {
          addError(errors, `${regionPath}.connections`, `la route ${fromId} → ${toId} doit exiger ${gate.wins} victoires régionales`);
          continue;
        }
        const availablePatrols = region.mainPath
          .slice(0, gate.fromIndex + 1)
          .reduce((count, sectorId) => count + (sectorById.get(sectorId)?.patrols?.length || 0), 0);
        if (availablePatrols < gate.wins) {
          addError(errors, `${regionPath}.connections`, `palier impossible avant ${toId} : ${availablePatrols} patrouilles pour ${gate.wins} victoires`);
        }
      }
    }

    const guardianGate = region.connections.find((link) => (
      link.kind === 'route'
      && [link.from.sectorId, link.to.sectorId].includes(region.guardianSectorId)
      && [link.from.sectorId, link.to.sectorId].includes(region.shardSectorId)
    ));
    if (!guardianGate || guardianGate.unlock?.flag !== guardianData?.defeatFlag) {
      addError(errors, `${regionPath}.connections`, 'la route vers l’Éclat doit être verrouillée par le gardien');
    }

    const beforeGuardian = reachableSectors(region, {});
    if (!beforeGuardian.has(region.guardianSectorId)) addError(errors, regionPath, 'le gardien doit être accessible depuis l’entrée');
    if (beforeGuardian.has(region.shardSectorId)) addError(errors, regionPath, 'l’Éclat est accessible avant la victoire contre le gardien');
    if (guardianData) {
      const afterGuardian = reachableSectors(region, { [guardianData.defeatFlag]: true });
      if (afterGuardian.size !== sectorById.size) addError(errors, regionPath, 'tous les secteurs doivent être accessibles après le gardien');
    }

    const regionEventCount = region.sectors.reduce((count, item) => count + (item.events?.length || 0), 0);
    const regionShortcutCount = region.connections.filter(({ kind }) => kind === 'shortcut').length;
    if (regionEventCount < 1) addError(errors, regionPath, 'au moins un événement de région est requis');
    if (regionShortcutCount < 1) addError(errors, regionPath, 'au moins un raccourci est requis');
  }

  if (totals.residents !== 12) addError(errors, 'layouts', `les douze habitants doivent être distribués dans le monde (reçu : ${totals.residents})`);

  return deepFreeze({ valid: errors.length === 0, errors, totals });
}
