/*
 * Répertoire de techniques : un Écho observé assez souvent transmet son geste au partenaire.
 * Mêmes champs que les techniques de forme (combat-rules.js), coefficients volontairement plus bas.
 * Aucun tirage aléatoire ici : l'apprentissage et l'instinct sont entièrement prévisibles.
 */
const technique = (name, scaling, cost, damageMultiplier, syncGain, effect, text, extra = {}) => Object.freeze({
  technique: name, scaling, cost, damageMultiplier, syncGain, text,
  guardPierce: 0, criticalBonus: 0, ...extra, effect: Object.freeze(effect),
});

/** Une technique par famille d'Échos : la clé est le style de l'adversaire. */
export const TECHNIQUES = Object.freeze({
  feral: technique('Crocs Jumeaux', 'power', 12, 1.36, 15, { id: 'twin_fangs' }, 'Deux morsures vives, souvent critiques.', { criticalBonus: .14 }),
  scarab: technique('Carapace Miroir', 'guard', 13, 1.08, 14, { id: 'mirror_shell', grantsGuard: true }, 'Frappe puis referme la garde.'),
  drone: technique('Impulsion Câblée', 'hybrid', 14, 1.28, 14, { id: 'wired_pulse', breaksEnemyGuard: true }, 'Brise la garde adverse.', { guardPierce: .3 }),
  mystic: technique('Lueur Fêlée', 'spirit', 13, 1.3, 18, { id: 'cracked_glow', bonusSync: 8 }, 'Accélère la synchronisation.'),
  fungus: technique('Spores Lentes', 'spirit', 15, 1.12, 13, { id: 'slow_spores', enemyPowerMultiplier: .9 }, 'Affaiblit la puissance adverse, une fois.'),
  serpent: technique('Étreinte Veineuse', 'power', 16, 1.22, 14, { id: 'vein_embrace', lifeSteal: .28 }, 'Rend une part des dégâts en PV.'),
  bat: technique('Rafale de Pollen', 'hybrid', 10, 1.14, 17, { id: 'pollen_gust' }, 'Peu coûteuse, très synchronisante.', { criticalBonus: .06 }),
  wraith: technique('Souffle du Glas', 'spirit', 16, 1.42, 14, { id: 'knell_breath', threshold: .4, damageMultiplier: 1.3 }, 'Redoutable sur un adversaire affaibli.'),
  mask: technique('Masque Rendu', 'spirit', 9, .92, 13, { id: 'returned_mask', mpRestore: 12, moraleGain: 2 }, 'Récupère plus de PE qu’elle n’en coûte.'),
  shell: technique('Ronce Vivante', 'guard', 18, .96, 12, { id: 'living_bramble', healMaxHpRatio: .16 }, 'Soigne le partenaire en frappant.'),
  titan: technique('Chute du Monolithe', 'power', 24, 1.86, 17, { id: 'monolith_fall', breaksEnemyGuard: true }, 'Lente et coûteuse, brise tout.', { guardPierce: .2 }),
  dread: technique('Faim du Seuil', 'power', 21, 1.66, 17, { id: 'threshold_hunger', lifeSteal: .16 }, 'Dévore l’élan de l’adversaire.', { criticalBonus: .06 }),
  seraph: technique('Chœur Bas', 'spirit', 21, 1.5, 18, { id: 'low_choir', healMaxHpRatio: .08, fatigueRecovery: 3 }, 'Frappe, soigne et repose.'),
  sovereign: technique('Décret d’Écho', 'hybrid', 22, 1.62, 22, { id: 'echo_decree', bonusSync: 10, moraleGain: 2 }, 'Ordonne au silence de se taire.'),
  wing: technique('Éclat Ascendant', 'spirit', 15, 1.4, 16, { id: 'rising_shard' }, 'Un trait clair, précis et rapide.', { criticalBonus: .1 }),
});
export const TECHNIQUE_IDS = Object.freeze(Object.keys(TECHNIQUES));
export const OBSERVATIONS_TO_LEARN = 3;
export const EQUIPPED_SLOTS = 2;

export const STANCES = Object.freeze({
  balance: Object.freeze({ name: 'ÉQUILIBRE', text: 'Alterne techniques, frappes et prudence.' }),
  assault: Object.freeze({ name: 'ASSAUT', text: 'Dépense tout pour finir vite.' }),
  caution: Object.freeze({ name: 'PRUDENCE', text: 'Se protège dès que l’adversaire se concentre.' }),
});
const STANCE_IDS = Object.keys(STANCES);
export const nextStance = (id) => STANCE_IDS[(STANCE_IDS.indexOf(id) + 1) % STANCE_IDS.length];

export function normalizeTechniques(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const list = (value) => (Array.isArray(value) ? value : []);
  const known = TECHNIQUE_IDS.filter((id) => list(source.known).includes(id));
  const seen = {};
  for (const id of TECHNIQUE_IDS) {
    const count = Math.trunc(Number(source.seen?.[id]));
    if (!known.includes(id) && count > 0) seen[id] = Math.min(OBSERVATIONS_TO_LEARN - 1, count);
  }
  return {
    known, seen,
    equipped: [...new Set(list(source.equipped))].filter((id) => known.includes(id)).slice(0, EQUIPPED_SLOTS),
    stance: Object.hasOwn(STANCES, source.stance) ? source.stance : 'balance',
    instinct: source.instinct === true,
  };
}

/** Note `points` observations d'une famille. Renvoie l'identifiant appris, sinon null. */
export function observeTechnique(state, style, points = 1) {
  if (!Object.hasOwn(TECHNIQUES, style) || state.known.includes(style)) return null;
  const count = (state.seen[style] || 0) + points;
  if (count < OBSERVATIONS_TO_LEARN) { state.seen[style] = count; return null; }
  delete state.seen[style];
  state.known.push(style);
  state.known.sort((a, b) => TECHNIQUE_IDS.indexOf(a) - TECHNIQUE_IDS.indexOf(b));
  if (state.equipped.length < EQUIPPED_SLOTS) state.equipped.push(style);
  return style;
}

/** Équipe ou retire ; une technique équipée en trop remplace la plus ancienne. */
export function toggleTechnique(state, id) {
  if (!state.known.includes(id)) return false;
  const index = state.equipped.indexOf(id);
  if (index >= 0) state.equipped.splice(index, 1);
  else { if (state.equipped.length >= EQUIPPED_SLOTS) state.equipped.shift(); state.equipped.push(id); }
  return true;
}

/** L'adversaire libère toujours une technique un tour sur trois s'il en a l'énergie. */
export const isEnemyFocusing = (battle) => battle.turn % 3 === 0 && battle.enemy.mp >= 11;

/** Choix du partenaire livré à lui-même, selon la consigne donnée. */
export function chooseInstinct({ stance, partner, battle, inventory, equipped, signature }) {
  const hp = partner.hp / partner.maxHp; const foe = battle.enemy.hp / battle.enemy.maxHp;
  if (battle.sync >= 100) return 'sync';
  if (hp < (stance === 'assault' ? .36 : .45) && inventory.medgel > 0) return 'item';
  if (stance !== 'assault' && isEnemyFocusing(battle) && (stance === 'caution' || hp < .6)) return 'guard';
  const heal = equipped.find((id) => TECHNIQUES[id].effect.healMaxHpRatio && partner.mp >= TECHNIQUES[id].cost);
  if (hp < .55 && heal) return `tech:${heal}`;
  const affordable = [['skill', signature], ...equipped.map((id) => [`tech:${id}`, TECHNIQUES[id]])]
    .filter(([, profile]) => partner.mp >= profile.cost);
  if (!affordable.length) return stance === 'assault' || foe < .25 ? 'attack' : 'encourage';
  if (stance === 'caution' && partner.mp < partner.maxMp * .4 && battle.turn % 2) return 'attack';
  const value = ([, profile]) => profile.damageMultiplier / (stance === 'assault' ? 1 : profile.cost ** .5);
  return affordable.sort((a, b) => value(b) - value(a))[0][0];
}
