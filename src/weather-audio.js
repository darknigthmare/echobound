/* Nappes de pluie, vent et eau : bruit filtré original, sans fichier audio. */
export class WeatherAudio {
  constructor(engine) {
    this.engine = engine;
    this.layers = null;
  }

  start() {
    const { ctx, master } = this.engine;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
    const layer = (type, frequency, q) => {
      const source = ctx.createBufferSource(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
      source.buffer = buffer; source.loop = true; source.playbackRate.value = .85 + Math.random() * .3;
      filter.type = type; filter.frequency.value = frequency; filter.Q.value = q; gain.gain.value = 0;
      source.connect(filter); filter.connect(gain); gain.connect(master); source.start();
      return { gain, filter };
    };
    this.buffer = buffer;
    this.layers = { rain: layer('highpass', 1700, .3), wind: layer('bandpass', 260, .9), water: layer('bandpass', 760, 1.3) };
  }

  update({ channels, water = 0, volume = 1, time = 0 }) {
    const { ctx, muted } = this.engine;
    if (!ctx || ctx.state !== 'running') return;
    if (!this.layers) this.start();
    const level = muted ? 0 : volume;
    const gust = .7 + .3 * Math.sin(time * .43) + .2 * Math.sin(time * 1.1);
    const set = (name, value) => this.layers[name].gain.gain.setTargetAtTime(Math.max(0, value) * level, ctx.currentTime, .5);
    set('rain', channels.rain * .3);
    set('wind', (channels.wind ** 1.5 * .42 + channels.dust * .3) * gust);
    set('water', water * .16);
    this.layers.wind.filter.frequency.setTargetAtTime(190 + channels.wind * 240 * gust, ctx.currentTime, .6);
  }

  burst(frequency, duration, volume, type = 'lowpass') {
    const { ctx, master, muted } = this.engine;
    if (!this.layers || muted || volume <= 0) return;
    const now = ctx.currentTime; const source = ctx.createBufferSource(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
    source.buffer = this.buffer; filter.type = type; filter.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(volume, now + .03); gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    source.connect(filter); filter.connect(gain); gain.connect(master);
    source.start(now, Math.random() * Math.max(0, 3 - duration)); source.stop(now + duration);
  }

  thunder(volume) { this.burst(150, 2.8, .95 * volume); }

  splash(volume) { this.burst(900 + Math.random() * 500, .16, .1 * volume, 'bandpass'); }
}
