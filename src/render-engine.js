import {
  BAKE, BLOOM, BRIGHT, GODRAYS, NOISE, PARTICLES, PARTICLES_VERTEX, POST, RIPPLES, SCENE, SHADOWS, VERTEX, VISTA,
} from './render-shaders.js';

/*
 * Chaîne de rendu WebGL2 : cuisson du relief, ondes, éclairage, eau, ciel, halo, étalonnage.
 * createRenderEngine renvoie null si le navigateur ne convient pas ; le jeu garde alors son rendu 2D.
 */
export const QUALITY_LEVELS = Object.freeze({
  eco: Object.freeze({ label: 'ÉCO', pixels: 960 * 540, volume: false, sky: 7, rays: 14, shade: 640, grains: 500, bake: 1440 }),
  high: Object.freeze({ label: 'HAUTE', pixels: 1600 * 900, volume: true, sky: 14, rays: 30, shade: 960, grains: 1500, bake: 2400 }),
  ultra: Object.freeze({ label: 'ULTRA', pixels: 2560 * 1440, volume: true, sky: 24, rays: 48, shade: 1440, grains: 3200, bake: 3200 }),
});
export const THEME_INDEX = Object.freeze({ city: 0, wastes: 1, hive: 2, fog: 3, foundry: 4, void: 5 });
const MAX_LIGHTS = 24;
const MAX_DROPS = 24;
const MAX_SPRAYS = 32;
const MAX_SPARKS = 512;
const WEATHER_KINDS = Object.freeze({ rain: 2, snow: 3, dust: 4, spores: 5, embers: 6 });
const LIFT = 30;

const LOOKS = Object.freeze({
  city: { water: [.03, .15, .21], absorb: [2.6, 1.1, .8], glow: .1, sun: [1, 1, 1], air: [.62, .78, 1], grade: [.98, 1, 1.05], fog: [.4, .5, .66] },
  wastes: { water: [.12, .085, .04], absorb: [1.1, 1.7, 2.6], glow: .03, sun: [1.1, .94, .78], air: [1.05, .76, .62], grade: [1.06, .99, .93], fog: [.66, .45, .34] },
  hive: { water: [.05, .26, .1], absorb: [2.5, .7, 1.9], glow: .34, sun: [.92, 1.06, .78], air: [.6, 1, .76], grade: [.96, 1.04, .97], fog: [.35, .54, .38] },
  fog: { water: [.045, .07, .11], absorb: [1.9, 1.5, 1.1], glow: .03, sun: [.8, .88, 1], air: [.74, .82, 1.02], grade: [.97, 1, 1.06], fog: [.56, .62, .76] },
  foundry: { water: [.03, .12, .11], absorb: [2.4, 1.2, 1.2], glow: .06, sun: [1.05, .88, .7], air: [.9, .78, .7], grade: [1.05, .99, .93], fog: [.44, .35, .29] },
  void: { water: [.05, .14, .3], absorb: [1.5, .9, .6], glow: .35, sun: [1.15, .92, .95], air: [.72, .68, .95], grade: [1.03, 1, 1], fog: [.2, .15, .34] },
});

const lerp = (a, b, t) => a + (b - a) * t;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mul3 = (a, b, scale = 1) => [a[0] * b[0] * scale, a[1] * b[1] * scale, a[2] * b[2] * scale];

export function hexToLinear(hex) {
  const value = Number.parseInt(String(hex).replace('#', ''), 16) || 0;
  return [value >> 16 & 255, value >> 8 & 255, value & 255].map((channel) => (channel / 255) ** 2.2);
}

/** Traduit soleil, météo et région en grandeurs lumineuses ; pur, donc testable sans GPU. */
export function deriveAtmosphere(theme, sun, weather, { highContrast = false } = {}) {
  const look = LOOKS[theme] || LOOKS.city;
  const { channels } = weather;
  const isVoid = theme === 'void';
  const day = isVoid ? .12 : sun.daylight;
  const golden = isVoid ? 0 : sun.golden * (1 - channels.cloud * .6);
  const overcast = 1 - channels.cloud * .48;
  const warm = mix3([1, .95, .86], [1.25, .56, .24], golden);
  const moon = [.24, .34, .62];
  const sunColor = mul3(mix3(moon, warm.map((value) => value * 1.45), day), look.sun, overcast);
  const ambient = mul3(mix3([.105, .135, .25], mix3([.25, .29, .37], [.27, .22, .27], golden), day), look.air, highContrast ? 1.35 : 1);
  const skyTop = mul3(mix3([.012, .018, .055], mix3([.07, .18, .46], [.09, .12, .32], golden), day), look.air);
  const skyLow = mul3(mix3([.045, .065, .14], mix3([.33, .47, .66], [.92, .4, .2], golden), day), look.air);
  const grey = mix3([.03, .036, .055], [.24, .265, .31], day);
  const veil = channels.cloud * channels.cloud * .72;
  const angle = isVoid ? .6 : sun.azimuth;
  const height = Math.max(.24, Math.abs(sun.elevation));
  return {
    sun: [Math.sin(angle) * .85, -.62, .3 + height * .95],
    sunColor,
    ambient,
    skyTop: mix3(skyTop, mul3(grey, look.air, .7), veil),
    skyLow: mix3(skyLow, mul3(grey, look.air), veil),
    fogColor: mul3(look.fog, mix3([.11, .14, .22], [.6, .6, .6], day)),
    night: 1 - day,
    wet: Math.min(1, channels.rain * 1.35),
    look,
    ...channels,
    fogAmount: channels.fog * (highContrast ? .45 : 1),
  };
}

export function createRenderEngine(canvas, { quality = 'high', width: worldWidth = 960, height: worldHeight = 540 } = {}) {
  let gl = null;
  try {
    gl = canvas.getContext?.('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  } catch { return null; }
  if (!gl?.createShader || !gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;

  const compile = (fragment, vertex = VERTEX) => {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    return { program, locations: new Map(), checked: false };
  };
  const use = (entry) => {
    if (!entry.checked) {
      if (!gl.getProgramParameter(entry.program, gl.LINK_STATUS)) {
        const logs = gl.getAttachedShaders(entry.program).map((shader) => gl.getShaderInfoLog(shader)).join('\n');
        throw new Error(`Shader ECHObound : ${gl.getProgramInfoLog(entry.program)}\n${logs}`);
      }
      entry.checked = true;
    }
    gl.useProgram(entry.program);
    let unit = 0;
    const location = (name) => {
      if (!entry.locations.has(name)) entry.locations.set(name, gl.getUniformLocation(entry.program, name));
      return entry.locations.get(name);
    };
    return {
      f: (name, ...values) => gl[`uniform${values.length}f`](location(name), ...values),
      i: (name, value) => gl.uniform1i(location(name), value),
      v3: (name, values) => gl.uniform3fv(location(name), values),
      v4: (name, values) => gl.uniform4fv(location(name), values),
      tex(name, texture) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(location(name), unit);
        unit += 1;
      },
    };
  };
  const texture = (width, height, { internal = gl.RGBA16F, format = gl.RGBA, type = gl.HALF_FLOAT, data = null, repeat = false, mip = false } = {}) => {
    const handle = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, handle);
    if (width) gl.texImage2D(gl.TEXTURE_2D, 0, internal, width, height, 0, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return handle;
  };
  const target = (width, height, count = 1, options = {}) => {
    const textures = Array.from({ length: count }, () => texture(width, height, options));
    const buffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    textures.forEach((handle, index) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + index, gl.TEXTURE_2D, handle, 0));
    gl.drawBuffers(textures.map((_, index) => gl.COLOR_ATTACHMENT0 + index));
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Cible de rendu flottante indisponible.');
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { width, height, textures, buffer };
  };
  const release = (item) => {
    if (!item) return;
    item.textures.forEach((handle) => gl.deleteTexture(handle));
    gl.deleteFramebuffer(item.buffer);
  };
  const draw = (destination, width, height) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, destination);
    gl.viewport(0, 0, width, height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const upload = (handle, source, mip = false) => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, handle);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  };
  const surface = () => {
    const element = document.createElement('canvas');
    return { canvas: element, ctx: element.getContext('2d') };
  };

  let level = QUALITY_LEVELS[quality] ? quality : 'high';
  let programs; let noise; let spriteTexture; let mirrorTexture; let decalTexture; let fieldTexture;
  let baked; let scene; let bright; let bloom; let rays; let shade; let shadeSun = null; let plain; let instanced; let sparkBuffer; let waves; let waveIndex = 0; let waveClock = 0;
  let map = null; let lost = false; let density = 1; let resolutionScale = 1;
  const sprites = surface();
  const mirror = surface();
  const lightData = new Float32Array(MAX_LIGHTS * 4);
  const lightColors = new Float32Array(MAX_LIGHTS * 3);
  const dropData = new Float32Array(MAX_DROPS * 3);
  const sprayData = new Float32Array(MAX_SPRAYS * 4);
  const sparkData = new Float32Array(MAX_SPARKS * 7);
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); lost = true; });

  const buildPrograms = () => {
    Object.values(programs || {}).forEach(({ program }) => gl.deleteProgram(program));
    const { volume, sky, rays: rayTaps } = QUALITY_LEVELS[level];
    programs = { noise: compile(NOISE), bake: compile(BAKE), ripples: compile(RIPPLES), scene: compile(SCENE(volume)), shadows: compile(SHADOWS), rays: compile(GODRAYS(rayTaps)), particles: compile(PARTICLES, PARTICLES_VERTEX), vista: compile(VISTA(sky)), bright: compile(BRIGHT), bloom: compile(BLOOM), post: compile(POST) };
  };
  const bakeMap = () => {
    if (!map || !scene) return;
    const u = use(programs.bake);
    u.tex('uField', fieldTexture); u.tex('uDecal', decalTexture); u.tex('uNoise', noise.textures[0]);
    u.f('uRes', baked.width, baked.height); u.f('uLift', LIFT); u.i('uTheme', THEME_INDEX[map.theme] ?? 0); u.v3('uAccent', hexToLinear(map.accent));
    draw(baked.buffer, baked.width, baked.height);
  };
  const allocate = (width, height) => {
    [baked, scene, bright, bloom, rays, shade].forEach(release);
    // Le décor est gravé à la densité vue par la caméra rapprochée.
    const bakeWidth = Math.max(width, Math.min(QUALITY_LEVELS[level].bake, Math.round(width * 1.5)));
    baked = target(bakeWidth, Math.round(bakeWidth * worldHeight / worldWidth), 3);
    scene = target(width, height);
    bright = target(Math.max(8, width >> 1), Math.max(8, height >> 1), 1, { mip: true });
    bloom = target(Math.max(8, width >> 2), Math.max(8, height >> 2));
    rays = target(bloom.width, bloom.height);
    const { shade: shadeWidth } = QUALITY_LEVELS[level]; shade = target(shadeWidth, shadeWidth * worldHeight / worldWidth); shadeSun = null;
    canvas.width = width; canvas.height = height;
    const spriteScale = Math.min(2, Math.max(1, width / worldWidth));
    sprites.canvas.width = Math.round(worldWidth * spriteScale); sprites.canvas.height = Math.round(worldHeight * spriteScale);
    mirror.canvas.width = Math.round(worldWidth / 2); mirror.canvas.height = Math.round(worldHeight / 2);
    bakeMap();
  };
  const applySky = (u, frame) => {
    const { atmosphere: air } = frame;
    u.tex('uNoise', noise.textures[0]);
    u.f('uTime', frame.time); u.v3('uSun', air.sun); u.v3('uSunColor', air.sunColor); u.v3('uAmbient', air.ambient);
    u.v3('uSkyTop', air.skyTop); u.v3('uSkyLow', air.skyLow); u.v3('uFogColor', air.fogColor);
    u.f('uCloud', air.cloud); u.f('uRain', air.rain); u.f('uSnow', air.snow); u.f('uDust', air.dust); u.f('uSpores', air.spores); u.f('uEmbers', air.embers);
    u.f('uFog', air.fogAmount); u.f('uStorm', air.storm); u.f('uAurora', air.aurora * air.night); u.f('uWet', air.wet); u.f('uFlash', frame.lightning || 0); u.f('uNight', air.night);
    // Le déplacement est intégré côté jeu : changer de vent ne fait jamais sauter les nuages.
    u.f('uWind', frame.wind, frame.wind * .23); u.v3('uAccent', hexToLinear(frame.accent)); u.i('uTheme', THEME_INDEX[frame.theme] ?? 0);
    u.v3('uWaterColor', air.look.water); u.f('uWaterGlow', air.look.glow);
  };
  const castShadows = (sun) => {
    if (shadeSun && Math.hypot(...sun.map((value, axis) => value - shadeSun[axis])) < .004) return;
    shadeSun = [...sun];
    const u = use(programs.shadows);
    u.tex('uField', fieldTexture); u.f('uRes', shade.width, shade.height); u.v3('uSun', sun); u.f('uLift', LIFT);
    draw(shade.buffer, shade.width, shade.height);
  };
  /** Toutes les particules : un appel de dessin par famille, quel que soit leur nombre. */
  const drawParticles = (frame) => {
    const { grains } = QUALITY_LEVELS[level]; const air = frame.atmosphere;
    const u = use(programs.particles); applySky(u, frame);
    u.f('uCam', ...(frame.camera ? [frame.camera.x, frame.camera.y, 1 / frame.camera.zoom] : [0, 0, 1])); u.f('uShake', ...frame.shake);
    gl.bindVertexArray(instanced); gl.bindFramebuffer(gl.FRAMEBUFFER, scene.buffer); gl.viewport(0, 0, scene.width, scene.height);
    // L'alpha de la scène garde le masque du ciel pour les rayons.
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    const batch = (kind, count) => { if (count < 1) return; u.i('uKind', kind); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round(count)); };
    const sprays = Math.min(MAX_SPRAYS, frame.sprays.length);
    for (let index = 0; index < sprays; index += 1) sprayData.set(frame.sprays[index], index * 4);
    if (sprays) { u.v4('uSprays', sprayData); u.i('uSprayCount', sprays); batch(1, sprays * Math.min(24, grains / 60)); }
    for (const [name, kind] of Object.entries(WEATHER_KINDS)) if (air[name] > .02) batch(kind, grains * Math.min(1, air[name]));
    const sparks = Math.min(MAX_SPARKS, frame.particles.length);
    for (let index = 0; index < sparks; index += 1) { const { x, y, size, alpha, color } = frame.particles[index]; sparkData.set([x, y, size, alpha, ...hexToLinear(color)], index * 7); }
    if (sparks) { gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparkData, 0, sparks * 7); batch(0, sparks); }
    gl.disable(gl.BLEND); gl.bindVertexArray(plain);
  };
  const stepWaves = (frame) => {
    waveClock = Math.min(.05, waveClock + frame.dt);
    let first = true;
    while (waveClock >= 1 / 60) {
      waveClock -= 1 / 60;
      const source = waves[waveIndex]; const destination = waves[1 - waveIndex];
      const drops = first ? Math.min(MAX_DROPS, frame.drops.length) : 0;
      for (let index = 0; index < drops; index += 1) dropData.set(frame.drops[index], index * 3);
      const u = use(programs.ripples);
      u.tex('uPrev', source.textures[0]); u.tex('uField', fieldTexture);
      u.f('uRes', source.width, source.height); u.i('uDropCount', drops); u.v3('uDrops', dropData);
      draw(destination.buffer, destination.width, destination.height);
      waveIndex = 1 - waveIndex; first = false;
    }
  };

  try {
    plain = gl.createVertexArray(); instanced = gl.createVertexArray(); sparkBuffer = gl.createBuffer();
    gl.bindVertexArray(instanced); gl.bindBuffer(gl.ARRAY_BUFFER, sparkBuffer); gl.bufferData(gl.ARRAY_BUFFER, sparkData.byteLength, gl.DYNAMIC_DRAW);
    for (const [slot, size, offset] of [[0, 4, 0], [1, 3, 16]]) { gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 28, offset); gl.vertexAttribDivisor(slot, 1); }
    gl.bindVertexArray(plain);
    buildPrograms();
    noise = target(512, 512, 1, { internal: gl.RGBA8, type: gl.UNSIGNED_BYTE, repeat: true, mip: true });
    use(programs.noise); draw(noise.buffer, 512, 512);
    gl.bindTexture(gl.TEXTURE_2D, noise.textures[0]); gl.generateMipmap(gl.TEXTURE_2D);
    spriteTexture = texture(0, 0, { mip: true }); mirrorTexture = texture(0, 0); decalTexture = texture(0, 0); fieldTexture = texture(0, 0);
    waves = [target(480, 270), target(480, 270)];
  } catch (error) {
    console.warn('Rendu avancé indisponible, retour au rendu 2D.', error);
    return null;
  }

  return {
    sprites, mirror,
    get lost() { return lost || gl.isContextLost(); },
    get quality() { return level; },
    get resolution() { return scene ? `${scene.width}×${scene.height}` : ''; },
    setQuality(next) {
      if (!QUALITY_LEVELS[next] || next === level) return;
      level = next; resolutionScale = 1;
      buildPrograms();
      if (scene) { const [w, h] = [canvas.clientWidth, canvas.clientHeight]; release(scene); scene = null; this.resize(w, h, density); }
    },
    /** Réduction progressive demandée par le régulateur d'images par seconde. */
    setResolutionScale(next) { resolutionScale = Math.max(.5, Math.min(1, next)); },
    get resolutionScale() { return resolutionScale; },
    resize(cssWidth, cssHeight, pixelRatio = 1) {
      density = pixelRatio;
      const wanted = Math.max(320, cssWidth || worldWidth) * Math.max(1, pixelRatio);
      const ratio = worldHeight / worldWidth;
      const limit = Math.sqrt(QUALITY_LEVELS[level].pixels / ratio);
      const width = Math.round(Math.min(wanted, limit) * resolutionScale / 16) * 16;
      const height = Math.round(width * ratio);
      if (scene?.width === width && scene?.height === height) return;
      allocate(width, height);
    },
    setMap(next, field, decal) {
      map = next; shadeSun = null;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, field.width, field.height, 0, gl.RGBA, gl.FLOAT, field.data);
      upload(decalTexture, decal);
      for (const wave of waves) { gl.bindFramebuffer(gl.FRAMEBUFFER, wave.buffer); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      bakeMap();
    },
    render(frame) {
      if (this.lost || !scene) return;
      upload(spriteTexture, sprites.canvas, true);
      upload(mirrorTexture, mirror.canvas);
      if (frame.view === 'world') {
        if (frame.dt > 0) stepWaves(frame);
        const count = Math.min(MAX_LIGHTS, frame.lights.length);
        frame.lights.slice(0, count).forEach((light, index) => {
          lightData.set([light.x, light.y, light.z ?? 24, light.radius], index * 4);
          const color = hexToLinear(light.color); const power = light.power ?? 1;
          lightColors.set([color[0] * power, color[1] * power, color[2] * power], index * 3);
        });
        castShadows(frame.atmosphere.sun);
        const u = use(programs.scene);
        baked.textures.forEach((handle, index) => u.tex(`uB${index}`, handle));
        u.tex('uField', fieldTexture); u.tex('uShade', shade.textures[0]); u.tex('uRipple', waves[waveIndex].textures[0]); u.tex('uSprite', spriteTexture); u.tex('uMirror', mirrorTexture);
        applySky(u, frame);
        u.f('uRes', scene.width, scene.height); u.f('uLift', LIFT); u.f('uShake', ...frame.shake); u.f('uCam', frame.camera.x, frame.camera.y, 1 / frame.camera.zoom); u.i('uLightCount', count);
        if (count) { u.v4('uLights', lightData); u.v3('uLightColor', lightColors); }
        u.v3('uWaterAbsorb', frame.atmosphere.look.absorb); u.f('uClarity', 1.05);
      } else {
        const u = use(programs.vista);
        u.tex('uSprite', spriteTexture); u.tex('uMirror', mirrorTexture); applySky(u, frame); u.v3('uAir', frame.atmosphere.look.air);
        u.f('uRes', scene.width, scene.height); u.f('uShake', ...frame.shake); u.f('uStage', ...frame.stage);
        u.f('uBurst', ...(frame.burst || [0, 0, 0])); u.v3('uBurstColor', hexToLinear(frame.burstColor || '#ffffff'));
      }
      draw(scene.buffer, scene.width, scene.height);
      drawParticles(frame);
      const { sun, sunColor, fogAmount, dust } = frame.atmosphere; // Soleil haut : l'air traversé est court, les rayons s'effacent.
      const beams = frame.view === 'world' ? 0 : (.55 + fogAmount * .3 + dust * .2) * Math.max(.3, 1.45 - sun[2]);
      let u;
      if (beams) {
        // Même projection que le disque solaire de VISTA.
        u = use(programs.rays); u.tex('uTex', scene.textures[0]); u.f('uRes', rays.width, rays.height); u.v3('uRayColor', sunColor.map((value) => value * value / Math.max(...sunColor)));
        u.f('uSunAt', 480 + sun[0] / 1.1 * 540, 218 - Math.max(sun[2] * .55 - .05, .07) / 1.1 * 540); draw(rays.buffer, rays.width, rays.height);
      }
      u = use(programs.bright); u.tex('uTex', scene.textures[0]); u.f('uRes', bright.width, bright.height); draw(bright.buffer, bright.width, bright.height);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bright.textures[0]); gl.generateMipmap(gl.TEXTURE_2D);
      u = use(programs.bloom); u.tex('uTex', bright.textures[0]); u.f('uRes', bloom.width, bloom.height); draw(bloom.buffer, bloom.width, bloom.height);
      u = use(programs.post); u.tex('uTex', scene.textures[0]); u.tex('uBloom', bloom.textures[0]); u.tex('uRays', rays.textures[0]); u.f('uRayAmount', beams);
      u.f('uRes', canvas.width, canvas.height); u.f('uTime', frame.time); u.f('uNight', frame.atmosphere.night); u.f('uContrast', frame.highContrast ? 1 : 0);
      u.f('uHeat', frame.atmosphere.embers + (frame.theme === 'foundry' ? .5 : 0)); u.f('uExposure', (frame.view === 'world' ? .92 : 1.12) + frame.atmosphere.night * .5); u.v3('uGrade', frame.atmosphere.look.grade);
      draw(null, canvas.width, canvas.height);
    },
  };
}
