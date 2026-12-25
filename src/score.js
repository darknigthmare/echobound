/*
 * Partition originale d'ECHObound : chaque lieu a son mode, son harmonie et son thème, écrits
 * à la main et joués par synthèse. La nuit retire les percussions, la cité s'orchestre avec ses
 * habitants, les combats gardent la tonalité du lieu. Aucun fichier audio, aucun hasard.
 */
// Mélodie : huit croches par mesure ; chiffre = degré du mode (7 = octave), a b c = 10 11 12, « - » tient, « . » se tait.
const theme = (data) => Object.freeze(data);
export const THEMES = Object.freeze({
  city: theme({ bpm: 84, root: 50, mode: [0, 2, 4, 5, 7, 9, 10], chords: [0, 3, 6, 4, 0, 5, 3, 4], wave: 'triangle', arp: '0247', bass: 'r--.f-r-', drums: 'k...h...s...h.h.',
    lead: ['4-7-8-6-', '5---3-4-', '6-5-4-2-', '4-----..', '4-7-9-8-', '7---5-7-', '5-4-3-1-', '2---4---'] }),
  wastes: theme({ bpm: 76, root: 52, mode: [0, 2, 3, 5, 7, 9, 10], chords: [0, 6, 3, 0, 0, 2, 6, 0], wave: 'triangle', arp: '0420', bass: 'r--r--f-', drums: 'k..h..k.s..h....',
    lead: ['7--64---', '..345-4-', '3--13---', '0-----..', '7--89-7-', '6--42---', '3-4-6-3-', '4-----..'] }),
  hive: theme({ bpm: 104, root: 45, lift: 24, mode: [0, 2, 3, 5, 7, 8, 10], chords: [0, 5, 2, 6, 0, 5, 3, 4], wave: 'sine', arp: '02472420', bass: 'r.r.f.o.', drums: 'k..hs..hk.khs.h.',
    lead: ['4.4574--', '5.5796--', '4.4245--', '6-4-1-..', '7.7897--', '9.7574--', '5-3-5-7-', '4-----..'] }),
  fog: theme({ bpm: 60, root: 48, mode: [0, 1, 3, 5, 7, 8, 10], chords: [0, 1, 0, 6, 3, 1, 5, 0], wave: 'sine', arp: '0427', bass: 'r-------', drums: '................',
    lead: ['4-------', '5---3---', '2-------', '....1-0-', '3---5---', '8---7-5-', '7-------', '4-----..'] }),
  foundry: theme({ bpm: 96, root: 50, mode: [0, 2, 3, 6, 7, 9, 10], chords: [0, 0, 3, 4, 0, 6, 3, 4], wave: 'square', arp: '0202', bass: 'rr.rrf.o', drums: 'k..mk.m.s..mk.mm',
    lead: ['7.4.7.8.', '7-4-....', '6.3.6.7.', '6-4-....', '7.9.b-9-', '8-6-....', '6.5.3.5.', '4-----..'] }),
  void: theme({ bpm: 54, root: 45, mode: [0, 1, 4, 6, 7, 8, 11], chords: [0, 1, 0, 5, 0, 1, 6, 4], wave: 'sine', arp: '0740', bass: 'r-------', drums: 'k...............',
    lead: ['7-------', '....6-5-', '4-------', '........', '8-------', '7---5---', '6-------', '4-----..'] }),
});
const MARCHES = Object.freeze({
  battle: { bpm: 138, arp: '0427', bass: 'rrorrrof', drums: 'k.hhs.hkk.hhs.hh', chords: [0, 0, 5, 6, 0, 0, 3, 4], wave: 'sawtooth',
    lead: ['7.7-8-7-', '4---....', '9.9-8-6-', '6-7-8---', 'b.b-9-7-', '8---7---', '5.7-9-7-', '8-6-4---'] },
  guardian: { bpm: 126, arp: '0207', bass: 'rrrrffoo', drums: 'k.kks.h.k.kks.kk', chords: [0, 0, 1, 1, 0, 5, 1, 4], wave: 'sawtooth',
    lead: ['7---4---', '8-7-5-4-', '8---5---', '7-5-4-1-', 'b---9-7-', '9---7-5-', '8-7-8-9-', '8-----..'] },
  finale: { bpm: 148, arp: '04742474', bass: 'rrorrorf', drums: 'k.hks.hkk.kks.kh', chords: [0, 1, 0, 6, 5, 1, 3, 4], wave: 'sawtooth',
    lead: ['b---9-b-', 'c-b-9-8-', '7-9-b---', 'a---8-6-', '9-7-5-7-', '8---c---', 'b-9-7-5-', '8---b---'] },
});
/** Airs de circonstance : ils remplacent le thème du lieu, avec leur propre mode. */
const TUNES = Object.freeze({
  fete: theme({ bpm: 132, root: 55, mode: [0, 2, 4, 5, 7, 9, 10], chords: [0, 6, 3, 0, 0, 6, 4, 0], wave: 'triangle', arp: '0424', bass: 'r.f.r.f.', drums: 'k.hhs.h.k.hks.hh',
    lead: ['7.789-7-', '6.678-6-', '5-7-9-7-', '4---7---', 'b.ba9-7-', '8.8a8-6-', '8-9-b-8-', '7-7-7-..'] }),
  marche: theme({ bpm: 108, root: 53, mode: [0, 2, 4, 6, 7, 9, 11], chords: [0, 1, 0, 4, 5, 1, 4, 0], wave: 'square', arp: '00204020', bass: 'r..fr.o.', drums: 'k..hs..hk.h.s.hh',
    lead: ['4-..7.6.', '5-..8.6.', '7.6.4.2.', '4---..4.', '9-..7.5.', '8.7.6.5.', '6.4.6.8.', '7---....'] }),
  cocon: theme({ bpm: 72, root: 50, mode: [0, 2, 4, 6, 7, 9, 11], chords: [0, 1, 0, 1, 5, 1, 3, 4], wave: 'sine', arp: '02470247', bass: 'r-------', drums: 'k.......k.......',
    lead: ['0---2---', '1---3---', '2---4---', '3---5---', '4---7---', '5---8---', '7---9---', '8-------'] }),
  eclosion: theme({ bpm: 116, root: 50, mode: [0, 2, 4, 6, 7, 9, 11], chords: [0, 4, 5, 3, 0, 4, 1, 0], wave: 'triangle', arp: '04740474', bass: 'r-r-f-o-', drums: 'k..hs.h.k.khs.hh',
    lead: ['4.47--9-', 'b---8---', '9.9b--c-', 'a---7---', 'b.bc--b-', 'd---b---', 'c-b-9-8-', 'b-----..'] }),
});
export const TUNE_IDS = Object.freeze(Object.keys(TUNES));
export const MARCH_IDS = Object.freeze(Object.keys(MARCHES));

/** Scène musicale : `march` pour un combat, `stage` 0–3 pour l'orchestration de la cité. */
export function makeScene({ place = 'city', march = null, tune = null, night = false, stage = 3 }) {
  const region = Object.hasOwn(THEMES, place) ? place : 'city'; const fight = Object.hasOwn(MARCHES, march ?? '') ? march : null;
  const scene = { place: region, march: fight, night: !fight && night, stage: region === 'city' && !fight ? Math.max(0, Math.min(3, stage)) : 3 };
  if (!fight && Object.hasOwn(TUNES, tune ?? '')) return { place: region, march: null, tune, night: false, stage: 3, key: `tune:${tune}` };
  return { ...scene, key: `${scene.march || 'calm'}:${region}:${scene.night ? 'night' : 'day'}:${scene.stage}` };
}

const pitch = (piece, degree, shift = 0) => {
  const size = piece.mode.length; const octave = Math.floor(degree / size);
  return 440 * 2 ** ((piece.root + shift + piece.mode[degree - octave * size] + octave * 12 - 69) / 12);
};

/** Une mesure complète : { seconds, notes } ; `at` et `duration` en secondes depuis le début. */
export function planBar(scene, bar) {
  const piece = scene.march ? { ...THEMES[scene.place], lift: 12, ...MARCHES[scene.march] } : scene.tune ? TUNES[scene.tune] : THEMES[scene.place];
  const beat = 60 / (piece.bpm * (scene.night ? .86 : 1)); const half = beat / 2; const seconds = beat * 4;
  const index = bar % 8; const chord = piece.chords[index]; const notes = [];
  const add = (layer, at, duration, frequency, wave, volume) => notes.push({ layer, at, duration, frequency, wave, volume });
  for (const [voice, degree] of [0, 2, 4].entries()) add('pad', voice * .03, seconds * 1.08, pitch(piece, chord + degree), 'triangle', scene.march ? .026 : .034);
  // La cité muette ne garde qu'une phrase sur deux ; chaque groupe d'habitants ajoute un pupitre.
  const line = piece.lead[index];
  if (scene.stage > 0 || index % 4 < 2) for (let slot = 0; slot < 8; slot += 1) {
    const degree = Number.parseInt(line[slot], 16); if (Number.isNaN(degree)) continue;
    let held = 1; while (line[slot + held] === '-') held += 1;
    const wave = scene.night ? 'sine' : piece.wave; const volume = { sine: .075, triangle: .068, square: .024, sawtooth: .03 }[wave];
    add('lead', slot * half, held * half * .96, pitch(piece, degree, piece.lift || 12), wave, volume);
    if (scene.stage === 3 && scene.place === 'city' && !scene.night && held > 1) add('echo', slot * half, held * half * .9, pitch(piece, degree - 2, 12), 'sine', .03);
  }
  if (scene.stage >= 1) for (let slot = 0; slot < 8; slot += 1) {
    const mark = piece.bass[slot]; if (!'rfo'.includes(mark)) continue;
    let held = 1; while (piece.bass[slot + held] === '-') held += 1;
    add('bass', slot * half, held * half * .92, pitch(piece, chord + (mark === 'f' ? 4 : mark === 'o' ? 7 : 0), -12), 'triangle', .1);
  }
  if (scene.stage >= 2 && !scene.night) {
    for (let slot = 0; slot < 8; slot += 1) add('arp', slot * half, half * .8, pitch(piece, chord + Number(piece.arp[slot % piece.arp.length]), 12), 'sine', scene.march ? .02 : .026);
    const kit = { k: ['kick', .15], s: ['snare', .05], h: ['hat', .022], m: ['metal', .026] }; const gain = scene.march ? 1 : .55;
    for (let slot = 0; slot < 16; slot += 1) { const hit = kit[piece.drums[slot]]; if (hit) add(hit[0], slot * half / 2, hit[0] === 'kick' ? .16 : .09, hit[0] === 'metal' ? 1870 : 120, 'noise', hit[1] * gain); }
  }
  return { seconds, notes };
}

/** Joue les mesures une à une dans un bus fondu ; reprend chaque lieu là où il s'était arrêté. */
export class ScorePlayer {
  constructor() { this.key = null; this.bus = null; this.bars = new Map(); this.next = 0; }

  stop(ctx) {
    if (!this.bus) return;
    const { gain } = this.bus; gain.gain.setTargetAtTime(0, ctx.currentTime, .35);
    setTimeout(() => gain.disconnect(), 6000);
    this.bus = null; this.key = null;
  }

  start(ctx, output, scene) {
    this.stop(ctx);
    const gain = ctx.createGain(); const tone = ctx.createBiquadFilter(); const delay = ctx.createDelay(1); const feedback = ctx.createGain(); const wet = ctx.createGain();
    gain.gain.value = 0; tone.type = 'lowpass'; tone.frequency.value = scene.night ? 1900 : scene.march ? 3600 : 2900;
    delay.delayTime.value = .34; feedback.gain.value = .34; wet.gain.value = scene.march ? .12 : .3;
    tone.connect(gain); tone.connect(delay); delay.connect(feedback); feedback.connect(delay); delay.connect(wet); wet.connect(gain); gain.connect(output);
    if (scene.tune) this.bars.delete(scene.key); // un air de circonstance reprend toujours au début
    this.bus = { gain, tone }; this.key = scene.key; this.next = ctx.currentTime + .12;
  }

  update(ctx, output, scene, level) {
    if (!scene || level <= 0) { this.stop(ctx); return; }
    if (this.key !== scene.key) this.start(ctx, output, scene);
    this.bus.gain.gain.setTargetAtTime(level, ctx.currentTime, .5);
    if (this.next < ctx.currentTime) this.next = ctx.currentTime + .05;
    if (this.next > ctx.currentTime + .6) return;
    const bar = this.bars.get(scene.key) || 0; const { seconds, notes } = planBar(scene, bar);
    for (const note of notes) this.sound(ctx, note, this.next + note.at);
    this.bars.set(scene.key, (bar + 1) % 8); this.next += seconds;
  }

  sound(ctx, { layer, duration, frequency, wave, volume }, at) {
    const envelope = ctx.createGain(); envelope.connect(this.bus.tone);
    const soft = layer === 'pad'; const attack = soft ? duration * .3 : .012; const end = at + duration;
    envelope.gain.setValueAtTime(.0001, at); envelope.gain.linearRampToValueAtTime(volume, at + attack);
    if (soft) envelope.gain.setValueAtTime(volume, at + duration * .7); else if (layer === 'lead' || layer === 'echo') envelope.gain.setTargetAtTime(volume * .55, at + attack, .18);
    envelope.gain.exponentialRampToValueAtTime(.0001, end);
    let source;
    if (wave === 'noise' && layer !== 'kick') {
      if (!this.noise) { this.noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .2), ctx.sampleRate); const data = this.noise.getChannelData(0); let seed = 7; for (let i = 0; i < data.length; i += 1) { seed = Math.imul(seed, 48271) >>> 0; data[i] = seed / 2147483648 - 1; } }
      source = ctx.createBufferSource(); source.buffer = this.noise;
      const filter = ctx.createBiquadFilter(); filter.type = layer === 'metal' ? 'bandpass' : 'highpass'; filter.Q.value = layer === 'metal' ? 14 : .7; filter.frequency.value = layer === 'snare' ? 1100 : layer === 'metal' ? frequency : 6000;
      source.connect(filter); filter.connect(envelope);
    } else {
      source = ctx.createOscillator(); source.type = wave === 'noise' ? 'sine' : wave; source.frequency.setValueAtTime(frequency, at);
      if (layer === 'kick') source.frequency.exponentialRampToValueAtTime(42, end);
      source.connect(envelope);
    }
    source.start(at); source.stop(end + .02);
  }
}
