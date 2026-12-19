/**
 * Partner needs use game minutes only. No clock, storage, DOM or random source.
 * Requests have a 90-minute grace period and count at most one care mistake per
 * need until it has fallen below its recovery threshold. Partial relief pauses
 * a request while retaining its elapsed time; real sleep pauses both requests.
 */

export const PARTNER_CARE_RULES = Object.freeze({
  hunger: Object.freeze({ threshold: 80, recovery: 55, graceMinutes: 90, idleRate: .019, walkingRate: .032 }),
  fatigue: Object.freeze({ threshold: 82, recovery: 58, graceMinutes: 90, idleRate: .012, walkingRate: .021 }),
});

const NEED_IDS = Object.freeze(['hunger', 'fatigue']);
const COUNTER_LIMIT = 1_000_000;
const MINUTES_LIMIT = 1_000_000_000;
// Numerical tolerance at a boundary, far smaller than a game frame. It avoids
// treating 90 game minutes as 89.999999999999 after fractional movement ticks.
const TIME_EPSILON = 1e-8;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const record = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const own = (value, key) => Object.getOwnPropertyDescriptor(record(value), key)?.value;
const bounded = (value, fallback = 0, min = 0, max = 100) => {
  const numeric = typeof value === 'number'
    ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN;
  return clamp(Number.isFinite(numeric) ? numeric : fallback, min, max);
};

/** Closed, detached save shape. Unknown keys and inherited values are ignored. */
export function normalizeCareState(raw = {}) {
  return Object.fromEntries(NEED_IDS.map((id) => {
    const source = own(raw, id);
    const penalized = own(source, 'penalized') === true;
    return [id, {
      minutes: penalized ? PARTNER_CARE_RULES[id].graceMinutes
        : bounded(own(source, 'minutes'), 0, 0, PARTNER_CARE_RULES[id].graceMinutes),
      penalized,
    }];
  }));
}

/** Relief re-arms a request only below its lower, hysteresis threshold. */
export function reconcileCareState(partner = {}, careState = {}) {
  const next = normalizeCareState(careState);
  for (const id of NEED_IDS) {
    if (bounded(own(partner, id)) < PARTNER_CARE_RULES[id].recovery) {
      next[id] = { minutes: 0, penalized: false };
    }
  }
  return next;
}

/** Exact duration above a threshold during a linear, monotonically rising need. */
const exposedMinutes = (initial, rate, threshold, minutes, strict = false) => {
  if (rate === 0) return (strict ? initial > threshold : initial >= threshold) ? minutes : 0;
  if (initial >= threshold) return minutes;
  return Math.max(0, minutes - (threshold - initial) / rate);
};

/**
 * Returns { partner, careState, events } without mutating either input.
 * `events` contains { type: 'care-mistake', id: 'hunger' | 'fatigue' } once
 * per newly neglected request. Legacy saves start with a full grace period.
 *
 * `resting: true` means genuine sleep/medical recovery: hunger still rises at
 * the idle rate; fatigue and fatigue-related discipline loss do not rise; both
 * grace timers and mistakes are suspended. Hunger can still affect morale.
 * The caller applies the actual rest recovery and reconciles afterwards.
 * Zero/invalid elapsed time reconciles existing relief but creates no events.
 */
export function advancePartnerCare(partner = {}, careState = {}, minutes = 0, options = {}) {
  const source = record(partner);
  const nextPartner = {
    ...source,
    hunger: bounded(own(source, 'hunger')),
    fatigue: bounded(own(source, 'fatigue')),
    morale: bounded(own(source, 'morale'), 70),
    discipline: bounded(own(source, 'discipline'), 50),
    careMistakes: Math.floor(bounded(own(source, 'careMistakes'), 0, 0, COUNTER_LIMIT)),
  };
  const nextCare = reconcileCareState(nextPartner, careState);
  const elapsed = bounded(minutes, 0, 0, MINUTES_LIMIT);
  const events = [];
  if (elapsed === 0) return { partner: nextPartner, careState: nextCare, events };

  const resting = own(options, 'resting') === true;
  const walking = !resting && own(options, 'walking') === true;
  const factor = bounded(own(options, 'needRateMultiplier'), 1, 0, 100);
  const hungerRate = (walking ? PARTNER_CARE_RULES.hunger.walkingRate : PARTNER_CARE_RULES.hunger.idleRate) * factor;
  const fatigueRate = resting ? 0
    : (walking ? PARTNER_CARE_RULES.fatigue.walkingRate : PARTNER_CARE_RULES.fatigue.idleRate) * factor;
  const initialHunger = nextPartner.hunger;
  const initialFatigue = nextPartner.fatigue;
  nextPartner.hunger = clamp(initialHunger + elapsed * hungerRate, 0, 100);
  nextPartner.fatigue = clamp(initialFatigue + elapsed * fatigueRate, 0, 100);
  nextPartner.morale = clamp(nextPartner.morale
    - exposedMinutes(initialHunger, hungerRate, 82, elapsed, true) * .02, 0, 100);
  if (!resting) nextPartner.discipline = clamp(nextPartner.discipline
    - exposedMinutes(initialFatigue, fatigueRate, 88, elapsed, true) * .007, 0, 100);

  if (!resting) {
    const initial = { hunger: initialHunger, fatigue: initialFatigue };
    const rates = { hunger: hungerRate, fatigue: fatigueRate };
    const failures = [];
    for (const id of NEED_IDS) {
      const request = nextCare[id];
      if (request.penalized) continue;
      const rules = PARTNER_CARE_RULES[id];
      const exposed = exposedMinutes(initial[id], rates[id], rules.threshold, elapsed);
      if (exposed <= 0) continue;
      const previousMinutes = request.minutes;
      request.minutes = Math.min(rules.graceMinutes, request.minutes + exposed);
      if (request.minutes + TIME_EPSILON >= rules.graceMinutes) {
        request.minutes = rules.graceMinutes;
        request.penalized = true;
        nextPartner.careMistakes = Math.min(COUNTER_LIMIT, nextPartner.careMistakes + 1);
        failures.push({ id, afterMinutes: elapsed - exposed + rules.graceMinutes - previousMinutes });
      }
    }
    // A long step reports the same chronological order as many short steps.
    failures.sort((a, b) => a.afterMinutes - b.afterMinutes);
    for (const { id } of failures) events.push({ type: 'care-mistake', id });
  }
  return { partner: nextPartner, careState: nextCare, events };
}

/**
 * Always returns both needs, most urgent first (stable ties: hunger, fatigue).
 * severity = neglected | critical | warning | stable. graceRemainingMinutes is
 * null before a request, otherwise 0..90; it remains paused under its trigger.
 * Labels and action hints are presentation-ready French, not HTML.
 */
export function describePartnerNeeds(partner = {}, careState = {}) {
  const state = reconcileCareState(partner, careState);
  const priorities = { neglected: 0, critical: 1, warning: 2, stable: 3 };
  return NEED_IDS.map((id, order) => {
    const value = bounded(own(partner, id));
    const request = state[id];
    const rules = PARTNER_CARE_RULES[id];
    const severity = request.penalized ? 'neglected'
      : value >= rules.threshold ? 'critical' : value >= rules.recovery ? 'warning' : 'stable';
    const labels = id === 'hunger'
      ? { neglected: 'Faim négligée', critical: 'Très affamé', warning: 'Affamé', stable: 'Rassasié' }
      : { neglected: 'Repos négligé', critical: 'Épuisé', warning: 'Fatigué', stable: 'Reposé' };
    const active = request.penalized || request.minutes > 0 || value >= rules.threshold;
    return {
      id,
      label: labels[severity],
      value,
      severity,
      graceRemainingMinutes: active ? Math.max(0, rules.graceMinutes - request.minutes) : null,
      actionHint: id === 'hunger'
        ? 'Donnez une ration. Sous 55 de faim, la demande de nourriture est apaisée.'
        : 'Reposez-vous au Cœur ou dans un sanctuaire. Sous 58 de fatigue, la demande de repos est apaisée.',
      order,
    };
  }).sort((a, b) => priorities[a.severity] - priorities[b.severity] || a.order - b.order)
    .map(({ order, ...need }) => need);
}
