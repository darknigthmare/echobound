/*
 * Faille profonde : expédition facultative à paliers. Continuer augmente la mise, perdre la vide.
 * Seuls le palier et la mise sont enregistrés ; l'adversaire se déduit du palier.
 */
const LAWS = Object.freeze([
  Object.freeze({ name: 'COURANT VIF', text: 'adversaire rapide, corps léger', factors: { speed: 1.35, maxHp: .85 } }),
  Object.freeze({ name: 'ROCHE SOURDE', text: 'défense lourde, gestes lents', factors: { guard: 1.35, speed: .75 } }),
  Object.freeze({ name: 'CHANT INVERSE', text: 'techniques puissantes, peau fine', factors: { spirit: 1.3, guard: .8 } }),
  Object.freeze({ name: 'FAIM BLANCHE', text: 'frappes brutales, réserves courtes', factors: { power: 1.2, maxHp: .85 } }),
]);
const STYLES = Object.freeze(['bat', 'scarab', 'wraith', 'feral', 'titan', 'serpent', 'mask', 'drone', 'fungus', 'dread', 'wing', 'shell', 'mystic', 'serpent', 'seraph']);
const COLORS = Object.freeze(['#8de7ff', '#d2bd84', '#c5a2ff', '#ff8f7a']);
export const RIFT_LIMIT = 999;

export function normalizeRift(raw) {
  const count = (value, max) => (Number.isFinite(value) && value > 0 ? Math.min(max, Math.trunc(value)) : 0);
  const best = count(raw?.best, RIFT_LIMIT); const depth = count(raw?.active?.depth, RIFT_LIMIT);
  // La mise se recalcule : une sauvegarde modifiée ne peut pas l'inventer.
  return { best, active: depth && depth <= best + 1 ? { depth, bank: getRiftBank(depth - 1) } : null };
}

/** Mise accumulée après `cleared` paliers franchis. */
export function getRiftBank(cleared) { return cleared * 24 + cleared * (cleared + 1) * 6; }
/** Un palier sur cinq dépose un objet rare, conservé même si l'on tombe ensuite. */
export const getRiftTrophy = (depth) => (depth % 10 === 0 ? 'coreSeed' : depth % 5 === 0 ? 'incense' : null);

export function describeRift(depth, partnerLevel) {
  const law = LAWS[(depth - 1) % LAWS.length]; const boss = depth % 5 === 0;
  return {
    law, boss, level: Math.max(2, partnerLevel - 2 + Math.floor(depth / 2)),
    source: { id: `rift_${STYLES[(depth - 1) % STYLES.length]}`, name: `${boss ? 'VEILLEUR' : 'ÉCHO'} DU PALIER ${depth}`, style: STYLES[(depth - 1) % STYLES.length], color: COLORS[(depth - 1) % COLORS.length] },
  };
}
