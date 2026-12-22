/*
 * Voix des Échos : partitions courtes calculées à partir de la famille et du nom.
 * Chaque espèce garde toujours la même voix ; aucun fichier sonore ni tirage aléatoire.
 */
const hash = (text) => { let value = 2166136261; for (const char of String(text)) value = Math.imul(value ^ char.charCodeAt(0), 16777619); return (value ^ (value >>> 15)) >>> 0; };

// base : hauteur · steps : contour en rapports · beat : durée · ratio/depth : grain FM · slide : glissé · tone : filtre.
const voice = (type, base, steps, beat, ratio, depth, slide, tone) => Object.freeze({ type, base, steps, beat, ratio, depth, slide, tone });
export const VOICES = Object.freeze({
  feral: voice('sawtooth', 190, [1, 1.35], .13, .5, .5, .72, 1500),
  dread: voice('sawtooth', 84, [1, .82, .7], .24, .51, .9, .7, 900),
  scarab: voice('square', 310, [1, 1, 1.12, 1], .05, 3.1, .8, .94, 2600),
  shell: voice('triangle', 118, [1, .86], .22, 1.5, .6, .88, 800),
  titan: voice('sawtooth', 58, [1, .9], .38, .25, 1.1, .78, 620),
  wing: voice('sine', 880, [1, 1.26, 1.5], .08, 2, .16, 1.12, 5200),
  seraph: voice('sine', 523, [1, 1.25, 1.5, 2], .19, 1, .08, 1.01, 4200),
  bat: voice('square', 1320, [1, 1.3, .9, 1.4], .045, 1.41, .5, .8, 5600),
  serpent: voice('sawtooth', 240, [1, 1.08, .94], .16, 7.3, 1.5, .82, 3200),
  fungus: voice('sine', 150, [1, 1.5, 1.2], .1, .5, .7, 1.5, 1100),
  drone: voice('square', 440, [1, 1.5, 1], .07, 2, .3, 1, 2400),
  wraith: voice('sine', 330, [1, .94], .42, 1.02, .5, .74, 1700),
  mask: voice('triangle', 392, [1, .75, 1.2], .11, 1.76, .7, 1.06, 2200),
  mystic: voice('triangle', 494, [1, 1.33, 1.78], .13, 3, .3, 1.05, 3600),
  sovereign: voice('sawtooth', 130, [1, 1.5, 2], .28, 1, .45, .97, 2000),
});

const MOODS = Object.freeze({
  call: { pitch: 1, pace: 1, volume: 1, take: 4, slide: 1 },
  joy: { pitch: 1.2, pace: .76, volume: .9, take: 4, slide: 1.12, encore: true },
  hurt: { pitch: 1.28, pace: .7, volume: .75, take: 1, slide: .62 },
  sad: { pitch: .84, pace: 1.35, volume: .7, take: 2, slide: .76 },
  fall: { pitch: .8, pace: 1.7, volume: .95, take: 3, slide: .5 },
});

/** Liste de notes { at, duration, from, to, … } en secondes et en hertz. */
export function planCry(style, name = '', { mood = 'call', stage = 1 } = {}) {
  const source = VOICES[style] || VOICES.mystic; const tone = MOODS[mood] || MOODS.call; const seed = hash(name);
  const pitch = source.base * tone.pitch * (.84 + (seed % 97) / 97 * .36) * (stage >= 3 ? .8 : stage === 2 ? .92 : 1.08);
  const beat = source.beat * tone.pace * (.86 + ((seed >>> 8) % 61) / 61 * .32); const grain = source.depth * (.7 + ((seed >>> 16) % 53) / 53 * .6);
  const steps = source.steps.slice(0, tone.take); if (tone.encore) steps.push(steps[steps.length - 1] * 1.12);
  return steps.map((step, index) => ({
    at: index * beat * .86, duration: beat * (index === steps.length - 1 ? 1.5 : 1), type: source.type,
    from: pitch * step, to: Math.max(28, pitch * step * source.slide * tone.slide),
    ratio: source.ratio, depth: grain, tone: source.tone, volume: tone.volume * (.17 - index * .012),
  }));
}
