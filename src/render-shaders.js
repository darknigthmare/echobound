/* Shaders WebGL2 originaux d'ECHObound. Repère commun : pixels du monde 960 × 540, y vers le bas. */
const HEAD = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
const vec2 W = vec2(960., 540.);
const float PI = 3.14159265;
`;

const UTIL = `
float hash1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 hash2(vec2 p){ vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
float sat(float x){ return clamp(x, 0., 1.); }
`;

export const VERTEX = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

// Texture de bruit répétable : R nuages, G cellules, B grain fin, A nuages décalés.
export const NOISE = `${HEAD}${UTIL}
out vec4 o;
float vn(vec2 p, float n){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash1(mod(i, n)), hash1(mod(i + vec2(1,0), n)), f.x), mix(hash1(mod(i + vec2(0,1), n)), hash1(mod(i + 1., n)), f.x), f.y); }
float fb(vec2 uv, float n, float s){ float a = .5, r = 0.; for (int i = 0; i < 6; i++){ r += a * vn(uv * n + s, n); n *= 2.; a *= .5; s *= 1.7; s = floor(s); } return r; }
float wo(vec2 uv, float n){ vec2 p = uv * n, i = floor(p), f = fract(p); float d = 1.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ vec2 c = vec2(x, y); d = min(d, length(c + hash2(mod(i + c, n)) - f)); } return d; }
void main(){ vec2 uv = gl_FragCoord.xy / 512.; float w = wo(uv, 8.);
  o = vec4(fb(uv, 4., 3.), w * .65 + wo(uv, 19.) * .35, fb(uv, 24., 9.), mix(fb(uv, 6., 17.), 1. - wo(uv, 11.), .35)); }`;

// Cuisson par carte : relief, matières et occlusion ne sont calculés qu'à l'arrivée dans un lieu.
export const BAKE = `${HEAD}${UTIL}
uniform sampler2D uField, uDecal, uNoise; uniform vec2 uRes; uniform float uLift; uniform int uTheme; uniform vec3 uAccent;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
vec4 F(vec2 p){ return texture(uField, p / W); }
float N1(vec2 p){ return texture(uNoise, p).r; }
vec3 vor(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 id = vec2(0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ vec2 c = vec2(x, y); vec2 r = c + hash2(i + c) - f; float d = dot(r, r); if (d < a){ b = a; a = d; id = i + c; } else if (d < b) b = d; }
  return vec3(sqrt(b) - sqrt(a), hash1(id), sqrt(a)); }
float tile(vec2 p, vec2 s, float shift, out float id){ p /= s; p.x += shift * mod(floor(p.y), 2.); vec2 i = floor(p), f = fract(p); id = hash1(i); vec2 e = min(f, 1. - f) * s; return smoothstep(.4, 2.2, min(e.x, e.y)); }
struct M { vec3 c; float r; float h; float e; };
M ground(vec2 p){
  M m; float id; float n = N1(p / 420.), f = texture(uNoise, p / 130.).b, g = texture(uNoise, p / 61.).r;
  if (uTheme == 0){
    float r = length((p - vec2(480., 276.)) / vec2(1., .64)); float plaza = smoothstep(212., 206., r);
    float a = atan((p.y - 276.) / .64, p.x - 480.); float rid;
    float t = tile(p, vec2(46., 30.), .5, id); float ring = tile(vec2(a * 76.4, r), vec2(20., 22.), .5, rid);
    t = mix(t, ring, plaza); id = mix(id, rid, plaza);
    m.c = mix(vec3(.085, .105, .15), vec3(.19, .215, .27), id * .7 + n * .5) * (.62 + .38 * t) * (.8 + .4 * f);
    float worn = smoothstep(.42, .75, g * .55 + f * .5); m.c *= .72 + .38 * worn; m.c = mix(m.c, m.c * vec3(1.22, 1.02, .78), step(.7, hash1(vec2(id, 3.))) * .5); m.c = mix(m.c, vec3(.05, .095, .055) * (.7 + f), max(smoothstep(.5, .68, n) * .62, (1. - t) * smoothstep(.38, .56, n) * .85) * (1. - plaza * .7));
    m.r = .55 - id * .22; m.h = t * .8 + f * .3;
    float line = min(abs(r - 206.), min(abs(p.y - 276. + (n - .5) * 3.) + step(abs(p.x - 480.), 200.) * 99., abs(p.x - 480.) + step(abs(p.y - 276.), 132.) * 99.));
    m.e = smoothstep(1.6, .2, line) * .55;
  } else if (uTheme == 1){
    vec3 v = vor(p / 44. + n * .8); vec3 v2 = vor(p / 15.);
    float crack = smoothstep(.0, .09, v.x) * mix(1., smoothstep(0., .12, v2.x), .35);
    float dune = sin(p.y * .33 + n * 26. + p.x * .05) * .5 + .5; float sand = smoothstep(.44, .62, n);
    m.c = mix(vec3(.25, .125, .075), vec3(.5, .285, .16), n * .75 + v.y * .3); m.c *= mix(.42 + .58 * crack, .82 + .22 * dune, sand);
    m.c = mix(m.c, vec3(.16, .1, .1), smoothstep(.6, .75, g) * .45); m.r = .92; m.h = mix(crack, dune * .7, sand) + f * .6; m.e = 0.;
  } else if (uTheme == 2){
    vec3 v = vor(p / 30. + g * .5); float cell = smoothstep(.02, .3, v.x);
    float turf = smoothstep(.4, .56, n + (f - .5) * .35 + g * .08); float blade = texture(uNoise, vec2(p.x / 15., p.y / 46. + n)).b; m.c = mix(vec3(.05, .062, .04), vec3(.115, .15, .07), n * .7 + f * .45); vec3 lawn = mix(vec3(.018, .062, .028), vec3(.075, .2, .055), blade * 1.1 + g * .25 - .2); m.c = mix(m.c, vec3(.19, .13, .16), smoothstep(.55, .72, texture(uNoise, p / 260. + .37).a) * .6);
    m.c *= .55 + .45 * cell; m.c = mix(m.c, lawn, turf * .9); m.r = mix(.62, .86, turf); m.h = mix(cell * .9 + f * .9, .9 + blade * 1.5, turf); m.e = smoothstep(.09, .02, v.z) * step(.62, v.y) * .9 + smoothstep(.035, .0, v.x) * .1 * (1. - turf);
  } else if (uTheme == 3){
    float t = tile(p + n * 3., vec2(58., 38.), .5, id); float moss = smoothstep(.5, .68, n + (1. - t) * .1);
    m.c = mix(vec3(.15, .17, .215), vec3(.31, .33, .385), id * .6 + f * .55) * (.5 + .5 * t); m.c = mix(m.c, vec3(.075, .115, .1), moss * .75);
    m.r = .5 + moss * .3 - id * .15; m.h = t + f * .5 + moss * .3; m.e = 0.;
  } else if (uTheme == 4){
    float t = tile(p, vec2(64., 44.), .0, id); vec2 q = abs(fract(p / vec2(64., 44.)) - .5) * vec2(64., 44.); float rivet = smoothstep(2.4, 1.4, length(q - vec2(27., 17.)));
    float grate = step(.76, id) * smoothstep(.2, .5, abs(fract(p.x / 6.) - .5)); float rust = smoothstep(.46, .66, n + f * .16);
    m.c = mix(vec3(.085, .088, .1), vec3(.17, .165, .165), id * .6 + f * .3); m.c = mix(m.c, vec3(.17, .082, .045), rust * .5); m.c *= (.45 + .55 * t) * (1. - grate * .55); m.c += rivet * .05;
    m.r = mix(.34, .85, rust); m.h = t + rivet - grate * .7 + f * .25; m.e = grate * step(.93, id) * .35;
  } else {
    // Néant : dalles de marbre brisées sur un verre noir ; dessous, l'abîme (voir SCENE).
    vec2 q = (p - vec2(480., 0.)) / vec2(1., .64); float seal = length(q - vec2(0., 208.)), hub = length(q - vec2(0., 640.)), wl = length(vec2(abs(q.x) - 182., q.y - 392.));
    float d = min(min(seal - 168., hub - 126.), min(wl - 88., max(abs(q.x) - 44., abs(q.y - 420.) - 340.))); d = min(d, abs(length(q - vec2(0., 392.)) - 268.) - 25.);
    vec3 v = vor(p / vec2(38., 27.)); float slab = smoothstep(3., -3., d + (v.y - .35) * 46. + (n - .5) * 30.); float joint = smoothstep(.02, .1, v.x);
    float vein = smoothstep(.035, .0, abs(texture(uNoise, p / 210. + f * .05).r - .5)) + .6 * smoothstep(.03, .0, abs(texture(uNoise, p / 120. + .3).a - .47));
    float gold = min(min(abs(seal - 150.), abs(seal - 96.)), min(min(abs(hub - 108.), abs(wl - 72.)), abs(abs(q.x) - 34.) + step(seal, 150.) * 99. + step(hub, 108.) * 99.)); float star = abs(fract(atan(q.y - 208., q.x) * 8. / 6.28318) - .5) * seal * .4; gold = min(gold, max(star, abs(seal - 123.) - 24.));
    float inlay = smoothstep(2.2, .8, gold) * slab * joint;
    vec3 marble = mix(vec3(.5, .47, .5), vec3(.92, .87, .84), v.y * .5 + f * .5) * (.35 + .65 * joint); marble = mix(marble, vec3(.3, .22, .46), sat(vein) * .6); marble = mix(marble, vec3(.75, .47, .16), inlay);
    vec3 glass = mix(vec3(.004, .006, .018), vec3(.012, .012, .04), n); m.c = mix(glass, marble, slab); m.r = mix(.04, mix(.3, .5, f), slab); m.h = slab * (1.6 + v.y * .9 + joint * .8) + f * .2 * slab; m.e = inlay * .5;
  }
  return m;
}
M rock(vec2 p){
  M m; float n = N1(p / 190.), f = texture(uNoise, p / 74.).b; vec3 v = vor(p / 19. + n);
  float strata = sin(p.y * .7 + n * 22.) * .5 + .5; m.e = 0.;
  if (uTheme == 1){ m.c = mix(vec3(.19, .13, .125), vec3(.44, .24, .15), strata * .5 + n * .5); m.r = .85; }
  else if (uTheme == 2){ m.c = mix(vec3(.07, .12, .06), vec3(.2, .27, .11), n + strata * .2); m.c = mix(m.c, vec3(.3, .17, .21), smoothstep(.55, .75, f)); m.r = .55; m.e = smoothstep(.62, .7, f) * .12; }
  else if (uTheme == 3){ m.c = mix(vec3(.19, .205, .26), vec3(.42, .44, .51), n * .7 + f * .4); m.r = .7; }
  else if (uTheme == 4){ m.c = mix(vec3(.13, .125, .12), vec3(.32, .27, .21), n * .7 + v.y * .3); m.c = mix(m.c, vec3(.3, .125, .05), smoothstep(.5, .7, f + n * .2)); m.r = .42; }
  else if (uTheme == 5){ m.c = mix(vec3(.46, .43, .47), vec3(.88, .83, .81), n * .6 + v.y * .4); m.c = mix(m.c, vec3(.7, .43, .15), smoothstep(.05, .0, v.x) * .8); m.r = .36; m.e = smoothstep(.04, 0., v.x) * .3; }
  else { m.c = mix(vec3(.15, .17, .22), vec3(.32, .34, .4), n + v.y * .2); m.r = .6; }
  m.c *= .55 + .45 * smoothstep(0., .14, v.x); m.h = smoothstep(0., .2, v.x) + f; return m;
}
float HH(vec2 p){ return F(p).r; }
float grit(vec2 p){ return texture(uNoise, p / 47.).b + .6 * texture(uNoise, p / 19. + .31).b; }
void main(){
  vec2 p = gl_FragCoord.xy / uRes * W; float t = 0.;
  for (int i = 0; i <= 40; i++){ float s = uLift * (1. - float(i) / 40.); if (HH(p + vec2(0., s)) * uLift >= s){ t = s; break; } }
  vec2 g = p + vec2(0., t); vec4 f = F(g); float over = f.r * uLift - t;
  // Une paroi est franchie lorsque le relief dépasse nettement le rayon de vue.
  float face = smoothstep(1.2, 3.2, over) * step(.16, f.r); float mat = f.b;
  float solid = smoothstep(.35, .65, mat); M gm = ground(g); M m = gm;
  vec2 rp = mix(g, vec2(g.x + 31., t * 1.7 + g.y * .13), face);
  if (solid > 0.){ M r = rock(rp); m.c = mix(m.c, r.c, solid); m.r = mix(m.r, r.r, solid); m.h = mix(m.h, r.h, solid); m.e = mix(m.e, r.e, solid); }
  vec4 d = texture(uDecal, g / W); d.rgb *= d.rgb; float dl = max(d.r, max(d.g, d.b));
  if (mat > 1.5 && mat < 2.5){
    vec3 tint = d.a > .02 ? d.rgb / max(d.a, .02) : uAccent;
    if (face > .4){
      vec2 q = vec2(g.x, t) / vec2(9., 9.5); vec2 c = abs(fract(q) - .5); float win = smoothstep(.34, .26, c.x) * smoothstep(.36, .28, c.y); float lit = step(.34, hash1(floor(q)));
      m.c = mix(mix(vec3(.13, .14, .18), tint, .2), vec3(.02, .03, .05), win); m.e = win * lit * .95; m.r = .5;
    } else { m.c = mix(vec3(.17, .18, .22), tint, .42) * (.72 + .4 * texture(uNoise, g / 70.).b) * (.72 + .28 * smoothstep(.0, .22, abs(fract(g.y / 6.) - .5)) * (.8 + .2 * step(.08, fract(g.x / 11. + floor(g.y / 6.) * .5)))); m.e = 0.; m.r = .45; m.h = texture(uNoise, g / 30.).b; }
  } else { m.c += d.rgb * (.34 + .3 * solid) * (1. - face); m.e = max(m.e, smoothstep(.3, .8, dl) * .2 * (1. - face)); }
  float lava = f.a; float water = f.g * (1. - face);
  if (water > .02){ float bed = texture(uNoise, g / 34.).g; m.c = mix(m.c, m.c * .55 + vec3(.06, .058, .05) * bed, sat(water * 2.)); m.h = mix(m.h, bed, sat(water * 2.)); m.e *= 1. - water; }
  float e = 1.5; vec2 gr = vec2(HH(g + vec2(e, 0.)) - HH(g - vec2(e, 0.)), HH(g + vec2(0., e)) - HH(g - vec2(0., e))) / (2. * e) * uLift;
  float k = 1.; vec2 dm; { float hx = 0., hy = 0.; if (solid < .5){ hx = ground(g + vec2(k, 0.)).h - gm.h; hy = ground(g + vec2(0., k)).h - gm.h; } else { hx = rock(rp + vec2(k, 0.)).h - rock(rp).h; hy = rock(rp + vec2(0., k)).h - rock(rp).h; } dm = vec2(hx, hy) * (1. - smoothstep(1.4, 1.6, mat) * step(mat, 2.5)); }
  vec2 mic = vec2(grit(rp + vec2(.6, 0.)) - grit(rp - vec2(.6, 0.)), grit(rp + vec2(0., .6)) - grit(rp - vec2(0., .6))) * (1. - sat(water * 3.)); dm = dm * 1.1 + mic * mix(.22, .6, m.r) * (.5 + texture(uNoise, rp / 230.).a);
  vec3 n = normalize(vec3(-clamp(gr, -2.5, 2.5) - dm * .75, 1.)); n = normalize(mix(n, vec3(-gr.x * .4 - dm.x * .5, 1., .32), face));
  float ao = 0.; for (int i = 0; i < 16; i++){ float a = float(i) * 2.4; float r = 3. + float(i) * 1.7; vec2 q = g + vec2(cos(a), sin(a)) * r; ao += sat((HH(q) - f.r) * 2.2) * (1. - float(i) / 20.); }
  ao = 1. - sat(ao / 7.) * .78; if (face > .4) ao *= .55 + .45 * sat(t / uLift * 1.6);
  ao *= mix(.62, 1., smoothstep(-.1, .55, m.h)); // cavités des joints et fissures
  o0 = vec4(m.c * ao, m.r); o1 = vec4(n.xy, face > .4 ? t / uLift : f.r, t / uLift); o2 = vec4(water, lava, m.e, mat);
}`;

// Équation d'onde : pas, créatures et gouttes déplacent réellement la surface.
export const RIPPLES = `${HEAD}
uniform sampler2D uPrev, uField; uniform vec2 uRes; uniform vec3 uDrops[24]; uniform int uDropCount; out vec4 o;
void main(){ vec2 uv = gl_FragCoord.xy / uRes, e = 1. / uRes; vec2 s = texture(uPrev, uv).rg; vec2 p = uv * W;
  float l = texture(uPrev, uv + vec2(e.x, 0.)).r + texture(uPrev, uv - vec2(e.x, 0.)).r + texture(uPrev, uv + vec2(0., e.y)).r + texture(uPrev, uv - vec2(0., e.y)).r;
  float h = (l * .5 - s.g) * .982; for (int i = 0; i < uDropCount; i++){ vec2 d = (p - uDrops[i].xy) * vec2(1., 1.5); h += uDrops[i].z * exp(-dot(d, d) / 22.); }
  h *= smoothstep(.0, .06, texture(uField, uv).g + .02); o = vec4(clamp(h, -2., 2.), s.r, 0., 1.); }`;

const SKY_UNIFORMS = `
uniform sampler2D uNoise; uniform float uTime; uniform vec3 uSun; uniform vec3 uSunColor; uniform vec3 uAmbient; uniform vec3 uSkyTop; uniform vec3 uSkyLow; uniform vec3 uFogColor;
uniform float uCloud, uRain, uSnow, uDust, uSpores, uEmbers, uFog, uStorm, uAurora, uWet, uFlash, uNight; uniform vec2 uWind; uniform vec3 uAccent; uniform int uTheme;
float cloudMap(vec2 p){ vec2 q = p / 1500. + uWind * .016; float n = texture(uNoise, q).r * .62 + texture(uNoise, q * 2.7 - uWind * .011).a * .38; return smoothstep(.72 - uCloud * .4, .92 - uCloud * .32, n); }
vec3 aurora(vec2 p){ float n = texture(uNoise, vec2(p.x * .7 + uTime * .004, .3 + uTime * .002)).r; float b = exp(-abs(p.y - n * .8) * 7.) + .6 * exp(-abs(p.y - .25 - n * .6) * 11.); float r = texture(uNoise, vec2(p.x * 3.1 + uTime * .01, .7)).b; return mix(vec3(.12, .95, .6), vec3(.55, .3, 1.), sat(p.y + .2)) * b * (.35 + r) * uAurora; }
`;

// Volume des créatures : silhouette floutée, relief lu dans la peinture, diffusion sous la peau et liseré de Fresnel.
const SPRITE = `
float lum(vec2 u){ return dot(textureLod(uSprite, u, 1.).rgb, vec3(.3, .55, .15)); }
vec2 relief(vec2 u, float px){ vec2 e = vec2(px) / W; return vec2(lum(u + vec2(e.x, 0.)) - lum(u - vec2(e.x, 0.)), lum(u + vec2(0., e.y)) - lum(u - vec2(0., e.y))); }
vec3 skin(vec3 c, vec3 n, vec3 L, vec3 V, float thin, float sh){
  float d = dot(n, L); float wrap = sat((d + .55) / 1.55) - sat(d); vec3 blood = c * mix(vec3(1.), vec3(1.5, .62, .5), .75) + vec3(.05, .012, .008);
  vec3 deep = uSunColor * blood * (wrap * .55 + thin * (.3 + .5 * sat(-d + .35))) * mix(.4, 1., sh);
  float f = pow(1. - sat(dot(n, V)), 3.2); return deep + (uSkyTop * 1.1 + uSkyLow * .45 + uSunColor * (.22 + .5 * sat(d + .3)) * sh) * f * (.3 + .7 * c);
}
`;

export const SCENE = (volume) => `${HEAD}${UTIL}
uniform sampler2D uB0, uB1, uB2, uField, uShade, uRipple, uSprite, uMirror; uniform vec2 uRes; uniform float uLift; uniform vec2 uShake; uniform vec3 uCam;
uniform vec4 uLights[24]; uniform vec3 uLightColor[24]; uniform int uLightCount; uniform vec3 uWaterColor, uWaterAbsorb; uniform float uWaterGlow, uClarity;
${SKY_UNIFORMS}${SPRITE}
out vec4 o;
// Les couches de créatures sont dessinées dans le repère de la caméra (uCam : coin et taille visible).
vec2 cam(vec2 w){ return (w - uCam.xy) / (W * uCam.z); }
float grain(vec2 c){ return fract(52.9829189 * fract(dot(c, vec2(.06711056, .00583715)))); }
// uShade : R hauteur sous laquelle un point est à l'ombre, G distance de l'obstacle, qui adoucit le bord.
float sunShadow(vec2 g, float h, float jit){ float far = texture(uShade, g / W).g; float a = jit * 6.2832, sh = 0.; vec2 r = vec2(cos(a), sin(a)) * (.7 + far * .03);
  for (int i = 0; i < 4; i++){ sh += sat((texture(uShade, (g + r) / W).r - h - .03) * 8. / (1. + far * .1)); r = vec2(-r.y, r.x); } return 1. - sh * .25; }
vec3 lights(vec2 g, float h, vec3 n, float wrap){ vec3 c = vec3(0.); for (int i = 0; i < uLightCount; i++){ vec4 L = uLights[i]; vec3 d = vec3(L.xy - g, L.z - h * uLift); d.y *= 1.25; float r = dot(d, d); if (r > L.w * L.w) continue; r = sqrt(r); float a = sat(1. - r / L.w); a *= a; c += uLightColor[i] * a * sat((dot(n, d / max(r, 1.)) + wrap) / (1. + wrap)); } return c; }
vec3 skyAt(vec2 p, vec2 n){ vec2 q = p * .8 + n * 210.; float c = cloudMap(q * 1.25 + vec2(0., 400.)); vec3 sky = mix(uSkyLow, uSkyTop, sat(.62 + n.y * 2.2)); float star = step(.9965, hash1(floor(q * .55))) * uNight * (1. - c); sky += aurora(q / W * vec2(1., 1.) - vec2(0., .2)) * .9; return mix(sky + star * .9, uFogColor * 1.1 + uSunColor * .2, c * .8); }
void main(){
  vec2 p = uCam.xy + gl_FragCoord.xy / uRes * W * uCam.z - uShake; vec2 uv = p / W; float jit = grain(gl_FragCoord.xy + mod(uTime * 60., 64.) * 1.7);
  vec4 b0 = texture(uB0, uv), b1 = texture(uB1, uv), b2 = texture(uB2, uv); vec3 n = vec3(b1.xy, sqrt(max(.0, 1. - dot(b1.xy, b1.xy)))); vec2 g = p + vec2(0., b1.w * uLift); float h = b1.z; float face = step(.8, n.y) * step(n.z, .5);
  float cl = cloudMap(g + uSun.xy * 90.); float cs = 1. - cl * (.42 + .3 * uCloud); float sun = sunShadow(g, h, jit) * cs;
  vec2 sd2 = normalize(uSun.xy + 1e-4); float spS = 0.; for (int i = 1; i <= 3; i++){ float k = float(i); spS = max(spS, textureLod(uSprite, cam(g + sd2 * vec2(6., 5.) * k + vec2(0., -2.)), 1.4 + k * .8).a * (1.05 - k * .2)); } sun *= 1. - spS * .62 * (1. - face);
  float touch = textureLod(uSprite, cam(g + vec2(0., -4.)), 3.6).a * (1. - face);
  // Matière mouillée : plus sombre, plus lisse.
  float open = 1. - face; float flat_ = smoothstep(.75, .97, n.z); float wet = uWet * (.55 + .45 * flat_); vec3 alb = b0.rgb * mix(1., .56, wet); float rough = mix(b0.a, .16, wet * .8);
  alb = mix(alb, vec3(.62, .66, .74), smoothstep(.52, .8, texture(uNoise, g / 300.).r + uSnow * .34 + n.z * .1 - .1) * sat(uSnow * 1.4) * flat_ * (1. - sat(b2.r * 4.)) * .85);
  vec3 V = normalize(vec3(0., .55, 1.)), Hs = normalize(uSun + V); float nl = sat(dot(n, uSun));
  vec3 lit = uAmbient * (.72 + .28 * n.z) + uSunColor * nl * sun + lights(g, h, n, .25); lit *= 1. - touch * .3; vec3 col = alb * lit; col += alb * uSunColor * vec3(.35, .75, .2) * (uTheme == 2 ? .22 : 0.) * sat(1. - n.z + .25) * sun;
  float sp = pow(sat(dot(n, Hs)), mix(120., 8., rough)) * (1. - rough) * 1.4; col += uSunColor * sp * sun; col += skyAt(g, n.xy * .5) * wet * flat_ * .12 * (1. - rough);
  float gloss = sat((.34 - rough) * 4.) * flat_ * open; if (gloss > .01){ vec4 mr = texture(uMirror, cam(p + n.xy * 14.)); col = mix(col, mr.rgb * mr.rgb * (uAmbient * 1.4 + uSunColor * .6 + .12), mr.a * gloss * .42); col += skyAt(g, n.xy * .7) * gloss * .1; }
  vec3 warm = uTheme == 0 ? mix(uAccent, vec3(1., .69, .34), step(1.5, b2.a)) : uTheme == 5 ? vec3(1., .66, .26) : uAccent; col += warm * b2.b * (step(1.5, b2.a) > .5 ? .12 + 1.5 * uNight : .22 + .75 * uNight) * (.86 + .14 * sin(uTime * 1.6 + g.x * .05));

  // Néant : sous le verre, un abîme à trois profondeurs qui glisse avec la caméra.
  if (uTheme == 5){ float glass = smoothstep(.12, .06, b0.a) * open * step(b2.a, .4); if (glass > .01){
    vec2 c0 = uCam.xy + W * uCam.z * .5; vec2 a = g - c0 * .55 + uTime * vec2(.9, .3); vec3 deep = vec3(.004, .006, .02);
    float n1 = texture(uNoise, a / 760.).r, n2 = texture(uNoise, a / 430. + n1 * .22).a, n3 = texture(uNoise, a / 1250. + .4).r;
    deep += vec3(.34, .05, .3) * smoothstep(.45, .8, n1) * n2 + vec3(.02, .2, .32) * smoothstep(.42, .78, n3) * (.4 + n2) + vec3(.55, .25, .07) * pow(sat(n1 * n3 * 2.1 - .34), 2.) * 2.2;
    for (int k = 0; k < 3; k++){ float z = 13. + float(k) * 9.; vec2 q = (g - c0 * (.62 - float(k) * .18)) / z; vec2 i = floor(q); vec2 r = hash2(i + float(k) * 7.); float on = step(.72, hash1(i + 3.1 * float(k))); float tw = .55 + .45 * sin(uTime * (1. + r.x * 2.) + r.y * 40.); deep += mix(vec3(.7, .8, 1.4), vec3(1.5, 1., .7), r.x) * on * tw * smoothstep(.09, .0, length(fract(q) - .2 - r * .6)) * (.7 + float(k) * .5); }
    vec2 o = (g - c0 * .4 - vec2(270., 150.)) / vec2(1., .5); float hr = length(o); float ha = atan(o.y, o.x) + uTime * .02; float gaps = smoothstep(.1, .24, abs(fract(ha * 1.432) - .5)); deep += vec3(1.1, .85, .6) * smoothstep(9., 2., abs(hr - 230.)) * gaps * .35 + vec3(.5, .4, .9) * smoothstep(5., .5, abs(hr - 268.)) * .22;
    col = col * .5 + deep * glass + skyAt(g, n.xy) * .03; } }
  // Eau : réfraction, absorption, caustiques, reflets réels, écume et ondes simulées.
  float puddle = smoothstep(.67 - uWet * .04, .73, texture(uNoise, g / 370. + .21).r) * smoothstep(.35, .9, uWet) * .3 * flat_ * step(b2.a, .3) * open; float w = max(b2.r, puddle);
  if (w > .015 && b2.g < .05){
    vec2 e = vec2(2.) / W; float r0 = texture(uRipple, g / W).r; vec2 rg = vec2(texture(uRipple, g / W + vec2(e.x, 0.)).r - r0, texture(uRipple, g / W + vec2(0., e.y)).r - r0);
    vec2 fl = vec2(uTime * 9., uTime * 2.4); vec2 a = texture(uNoise, (g + fl) / 118.).rb - vec2(.48), b = texture(uNoise, (g * vec2(1., 1.5) - fl.yx * 1.6 + 60.) / 71.).br - vec2(.48), c = texture(uNoise, (g + fl * 1.9) / 33.).rg - vec2(.48, .5);
    float chop = (.4 + .5 * uRain + .35 * sat(w)) ; vec2 wn = (a * .5 + b * .42 + c * .2) * chop * .62 - rg * 1.9; vec3 N = normalize(vec3(wn, 1.));
    float dep = smoothstep(0., .9, w); vec2 ruv = (p + wn * (5. + 24. * dep)) / W; vec4 rb = texture(uB2, ruv); vec3 bed = rb.r > .01 || puddle > .02 ? texture(uB0, ruv).rgb : b0.rgb;
    float cu = texture(uNoise, (g + wn * 22. + fl * .6) / 92.).g, cv = texture(uNoise, (g * 1.13 - wn * 18. - fl * .5) / 77.).g; float ca = pow(sat(min(cu, cv) * 1.75), 4.) * 3.4 * (1. - dep * .5);
    vec3 trans = exp(-uWaterAbsorb * dep * uClarity); vec3 li = uAmbient + uSunColor * sun * .85 + lights(g, 0., N, .5);
    vec3 under = bed * li * trans * (1. + ca * sun * uSunColor * vec3(.9, 1.05, 1.) * step(.02, b2.r)) + uWaterColor * (li * .62 + uWaterGlow * (1. + .5 * a.x)) * (1. - trans);
    vec3 refl = skyAt(g, wn * 1.3); for (int i = 1; i <= 9; i++){ float s = float(i) * 5.; vec2 q = g - vec2(wn.x * -14., s) ; vec4 fq = texture(uField, q / W); if (fq.r * uLift * 1.35 > s && fq.b > .4){ refl = texture(uB0, (q - vec2(0., fq.r * uLift * .55)) / W).rgb * (uAmbient * 1.3 + uSunColor * .4) + warm * texture(uB2, (q - vec2(0., fq.r * uLift * .55)) / W).b * uNight; break; } }
    vec4 mi = texture(uMirror, cam(p + wn * 15.)); refl = refl * (1. - mi.a * .85) + mi.rgb * mi.rgb * (uAmbient * 1.3 + uSunColor * .7 + .25) * mi.a;
    float fr = .1 + .74 * pow(1. - sat(dot(N, V)), 3.) + dep * .24 + mi.a * .3; fr *= smoothstep(.015, .12, w); vec3 wc = mix(under, refl, sat(fr));
    wc += uSunColor * pow(sat(dot(N, normalize(vec3(uSun.x * .22 + .06, -.27, 1.)))), 900.) * 3. * sun; float swell = texture(uNoise, g / vec2(210., 84.) + vec2(uTime * .011, uTime * .006) + wn * .25).r - texture(uNoise, g / vec2(150., 66.) - vec2(uTime * .009, -uTime * .005)).a; float crestL = pow(sat(1. - abs(swell) * 5.), 9.) * smoothstep(.3, .8, w) * smoothstep(.45, .62, texture(uNoise, g / 96. + fl / 160.).b) * .55; wc += (uSkyLow * .32 + uSunColor * .22 * sun) * crestL * (.45 + .55 * dep); for (int i = 0; i < uLightCount; i++){ vec3 d = vec3(uLights[i].xy - g, 46.); float at = sat(1. - length(d.xy) / (uLights[i].w * 1.25)); vec3 hv = normalize(normalize(d) + V); wc += uLightColor[i] * pow(sat(dot(N, hv)), 90.) * at * 1.5; }
    if (uTheme == 5) wc = wc * .5 + mix(vec3(.05, .3, .5), vec3(.55, .95, 1.15), sat(ca * .55 + crestL + a.x + .12)) * (.45 + .5 * dep); // coulée de lumière
    float edge = smoothstep(.02, .06, b2.r) * smoothstep(.2, .07, b2.r); float fo = texture(uNoise, (g + fl * .7 + wn * 20.) / 46.).g; float foam = edge * smoothstep(.4, .2, fo + .1 * sin(uTime * 1.4 + g.x * .06)) + smoothstep(.35, 1.1, abs(r0)) * .5;
    wc = mix(wc, (uAmbient * 1.35 + uSunColor * sun * .9 + lights(g, 0., N, .8)) * vec3(.82, .92, .95), sat(foam) * .5 * (uTheme == 5 ? .3 : 1.)); col = mix(col, wc, smoothstep(.015, .07, w));
  }
  if (b2.g > .02){ vec2 fl = vec2(uTime * 5., uTime * 1.4); float q = texture(uNoise, (g + fl) / 88. + texture(uNoise, (g - fl) / 140.).r * .22).r; float crust = smoothstep(.42, .6, q); vec3 hot = mix(vec3(3.6, 1.25, .2), vec3(.7, .07, .015), smoothstep(.3, .55, q)); col = mix(col, mix(hot, vec3(.055, .03, .028) * (uAmbient + .4), crust * .82), smoothstep(.02, .25, b2.g)); }

  // Créatures et effets : volume reconstruit depuis leur silhouette.
  vec2 suv = cam(p); vec4 s = texture(uSprite, suv); if (s.a > .004){ vec2 q = vec2(5.) / W; float ax = textureLod(uSprite, suv + vec2(q.x, 0.), 2.5).a - textureLod(uSprite, suv - vec2(q.x, 0.), 2.5).a, ay = textureLod(uSprite, suv + vec2(0., q.y), 2.5).a - textureLod(uSprite, suv - vec2(0., q.y), 2.5).a;
    vec2 q2 = vec2(11., 13.) / W; float bx = textureLod(uSprite, suv + vec2(q2.x, 0.), 4.).a - textureLod(uSprite, suv - vec2(q2.x, 0.), 4.).a, by = textureLod(uSprite, suv + vec2(0., q2.y), 4.).a - textureLod(uSprite, suv - vec2(0., q2.y), 4.).a; vec2 rl = relief(suv, 1.3); vec3 sn = normalize(vec3(-ax - bx * .8 - rl.x * 1.1, -ay - by * .8 - rl.y * 1.1, .62)); float thin = 1. - textureLod(uSprite, suv, 4.4).a; vec3 c = s.rgb / max(s.a, .004); float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); c = pow(c, vec3(2.2)); float em = smoothstep(.78, 1., mx) * smoothstep(.12, .6, mx - mn * .6);
    c = max(mix(vec3(dot(c, vec3(.3, .55, .15))), c, 1.18), 0.); vec3 sl = uAmbient * 1.02 + .03 + uSunColor * (sat(dot(sn, uSun)) * .82 + .06) * mix(.35, 1., sun) + lights(p, .3, sn, .45); vec3 sc = c * sl * (1. - .32 * sat(sn.y) * (1. - thin)) + c * em * (.3 + 1.1 * uNight) + skin(c, sn, normalize(uSun), V, thin, sun) * step(.12, mx); sc += uSunColor * pow(sat(dot(sn, Hs)), 26.) * .28 * sun; col = col * (1. - s.a) + sc * s.a; }

  vec3 glowL = lights(g, .3, vec3(0., 0., 1.), 1.);
  // Air en volume : tranches de densité, ombrées par le relief et éclairées par les lampes.
  ${volume ? `float hz = sat(uFog * .8 + uDust * .28 + uSpores * .22 + uWet * .12 + .07 + .07 * uNight); vec3 air = vec3(0.); float tau = 0.; vec2 toS = uSun.xy / max(length(uSun.xy), .001);
  float shaft = smoothstep(.38, .72, texture(uNoise, vec2(dot(g, vec2(-toS.y, toS.x)) / 330. + .1, dot(g, toS) / 3400. + uTime * .0016)).r); for (int i = 0; i < 3; i++){ float z = (float(i) + jit) * 10.; vec2 q = g - vec2(0., z * .5); vec4 nz = texture(uNoise, q / 390. + uWind * .021 + z * .013); float dn = smoothstep(.36, .74, nz.r * .7 + nz.a * .3) * exp(-z * .035); float block = smoothstep(.0, .35, texture(uShade, q / W).r - z / uLift); air += dn * exp(-tau) * (uFogColor * .5 + uSunColor * (1. - block * .8) * (.12 + .75 * shaft) * (1. - cl * .6)); tau += dn * .66; }
  col = mix(col, air * .34 + glowL * .5, hz * sat(tau) * .55 * (1. - .55 * s.a)); col += glowL * hz * .16;` : ''}
  // Voiles bas, nappes et précipitations.
  float f1 = texture(uNoise, g / 620. + uWind * .02).r, f2 = texture(uNoise, g / 340. - uWind * .013 + .4).a; float fog = sat(uFog * (.25 + 1.5 * smoothstep(.3, .75, f1 * .6 + f2 * .5)) * (1. - h * .45)); vec3 fc = uFogColor * (1. + uFlash) + glowL * .22; fog *= 1. - .6 * texture(uSprite, cam(p)).a; col = mix(col, fc, fog * .58);
  float wisps = smoothstep(.55, .85, texture(uNoise, p / 900. + uWind * .034 + .13).r + uCloud * .16) * uCloud * .13; col = mix(col, uFogColor * 1.25 + uSunColor * .15, wisps);
  if (uDust > .01){ float d = texture(uNoise, vec2(p.x - uWind.x * 55., p.y * 2.6 + sin(p.x * .01) * 24.) / 520.).r; col = mix(col, vec3(.62, .36, .21) * (uAmbient * 1.5 + uSunColor * .7), uDust * smoothstep(.34, .8, d) * .46 * (1. - .6 * texture(uSprite, cam(p)).a)); }
  if (uRain > .01){ vec3 k = (uAmbient * 1.6 + uSunColor * .3 + uFlash * .7) * .34; vec2 q = g / vec2(17., 12.); vec2 i = floor(q); float ph = fract(uTime * 1.9 + hash1(i) * 7.); vec2 d = (fract(q) - .3 - hash2(i + floor(uTime * 1.9 + hash1(i) * 7.)) * .4) * vec2(17., 12.); float r = length(d * vec2(1., 1.6)); col += k * uRain * open * (1. - ph) * smoothstep(1., .0, abs(r - ph * 5.)) * .9; }
  col *= 1. + uFlash * 1.1; o = vec4(max(col, 0.), 1.);
}`;

// Panorama de combat et de titre : ciel volumétrique, horizon propre à la région et mer réfléchissante.
export const VISTA = (steps) => `${HEAD}${UTIL}
uniform sampler2D uSprite, uMirror; uniform vec2 uRes; uniform vec2 uShake; uniform vec4 uStage; uniform vec3 uWaterColor; uniform float uWaterGlow; uniform vec3 uBurst; uniform vec3 uBurstColor; uniform vec3 uAir;
${SKY_UNIFORMS}${SPRITE}
out vec4 o; const float HZ = 218.;
float den(vec3 q){ vec2 u = q.xz * .085 + uWind * .02; float base = texture(uNoise, u * .42).r; float det = texture(uNoise, u * 1.7 + q.y * .21).a; float sh = smoothstep(0., .22, q.y) * smoothstep(1., .45, q.y); return sat((base + (det - .5) * .34 - (.66 - uCloud * .32)) * 3.6) * sh; }
vec3 stars(vec2 a){ vec2 q = a * vec2(190., 120.); vec2 i = floor(q); float h = hash1(i); float d = length(fract(q) - .5); return vec3(.8, .9, 1.) * step(.986, h) * smoothstep(.2, .0, d) * (.6 + .4 * sin(uTime * 2. + h * 90.)) * uNight * 1.6; }
// Diffusion simple : Rayleigh bleuit le zénith et rougit l'horizon bas, Mie blanchit autour du soleil et avec la brume.
vec3 scatter(vec3 rd, vec3 sd){ float el = clamp((uSun.z - .53) / .72, 0., 1.); float view = 1. / (max(rd.y, 0.) + .07), path = 1. / (el * .9 + .085); vec3 bR = vec3(.046, .108, .265); float bM = .022 * (1. + uFog * 2. + uDust * 3. + uWet); vec3 b = bR + bM;
  float low = 1. - el, mu = dot(rd, sd); float pM = .42 / pow(1.58 - 1.52 * mu, 1.5); return vec3(1.05, 1., .96) * mix(1., 4.6, low * low) * exp(-(b + vec3(0., .06, 0.)) * path * mix(.42, 1.2, low * low) * mix(1., .3, sat(rd.y * 1.7))) * (bR * .75 * (1. + mu * mu) + bM * pM) / b * (1. - exp(-b * view * .42)) * uAir * (1. - uNight); }
float gap = 1.; // part du soleil que les nuages laissent passer
vec3 sky(vec3 rd, float jit, bool full){
  float y = max(rd.y, 0.); vec3 c = mix(uSkyLow, uSkyTop, pow(sat(y * 1.9), .55)); vec3 sd = normalize(vec3(uSun.x, max(uSun.z * .55 - .05, .07), 1.1)); float s = sat(dot(rd, sd)); if (uTheme != 5) c = mix(c * uNight + scatter(rd, sd), c, uCloud * uCloud * .72);
  vec3 warm = uSunColor * uSunColor / max(uSunColor.r, uSunColor.b); c += warm * (pow(s, 900.) * 9. + pow(s, 26.) * .32 + pow(s, 5.) * .13) * (1. - uCloud * .55); c += stars(rd.xy / (1. + rd.z)) + aurora(vec2(rd.x * .8, 1. - y * 2.6)) * smoothstep(.02, .2, y);
  if (full && rd.y > .015){ float tr = 1.; vec3 acc = vec3(0.); float t0 = 1.6 / rd.y, dt = 1.5 / rd.y / float(${steps}); float fade = exp(-t0 * .022);
    for (int i = 0; i < ${steps}; i++){ float k = (float(i) + jit) / float(${steps}); vec3 q = vec3(rd.xz * (t0 + dt * (float(i) + jit)), k).xzy; float d = den(q); if (d > .01){ float l = den(q + vec3(sd.x * .9, .22, sd.z * .6)); vec3 li = uSunColor * exp(-l * 2.3) * (.72 + 1.3 * pow(s, 6.)) + uAmbient * (.7 + .8 * k) + uFlash * vec3(.6, .7, 1.) * .8; float a = 1. - exp(-d * 1.35); acc += tr * a * li; tr *= 1. - a; if (tr < .03) break; } }
    c = mix(c, c * tr + acc, fade); gap = mix(1., tr, fade); }
  return c;
}
float skyline(float x, float l){ float n = texture(uNoise, vec2(x * .11 + l * .37, l * .19 + .05)).r; float q = x * (5. + l * 3.) + l * 7.; float i = floor(q), f = fract(q); float h = hash1(vec2(i, l + 3.));
  if (uTheme == 0) return h * h * .16 * step(.12, f) * step(f, .88) + .012 + step(.8, h) * .05 * smoothstep(.12, .0, abs(f - .5));
  if (uTheme == 1){ float arch = smoothstep(.03, .0, abs(length(vec2((f - .5) * .19, 0.)) - .05)) * .1 * step(.6, h); return max(smoothstep(.4, .56, n) * .085, arch) + .01; }
  if (uTheme == 2) return sqrt(max(0., 1. - pow((f - .5) * 2., 2.))) * h * .15 + n * .04;
  if (uTheme == 3) return max(0., (.5 - abs(f - .5)) * 2.) * h * .1 + smoothstep(.1, 0., abs(f - .5)) * h * .16 + .012;
  if (uTheme == 4) return h * .07 + step(.72, h) * step(abs(f - .5), .12) * .13 + .02;
  return pow(max(0., 1. - abs(f - .5) * 2.), 3.) * h * .26 + n * .02; }
void main(){
  vec2 p = gl_FragCoord.xy / uRes * W - uShake; float jit = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))) + uTime * 7.); vec3 rd = normalize(vec3((p.x - 480.) / 540., (HZ - p.y) / 540., 1.)); vec3 col; float a = (p.x - 480.) / 540.; float open_ = 0.; // ciel dégagé, lu par GODRAYS
  if (p.y < HZ){ col = sky(rd, jit, true); open_ = gap; float y = (HZ - p.y) / 540.; vec3 far = uTheme == 5 ? uSkyLow : mix(uSkyLow * uNight + scatter(vec3(rd.x, .03, rd.z), normalize(vec3(uSun.x, .12, 1.1))), uSkyLow, uCloud * uCloud * .72); for (int l = 2; l >= 0; l--){ float fl = float(l); float hh = skyline(a, fl) * (1. - fl * .16) + fl * .012; float m = smoothstep(.0018, -.0018, y - hh); vec3 b = mix(uSkyLow * .16 + vec3(.004, .006, .012), far, .1 + fl * .2 + uFog * .25); open_ *= 1. - m; if (uTheme == 0 || uTheme == 4){ vec2 q = vec2(a * 112., y * 132.); float win = step(.72, hash1(floor(q) + fl * 9.)) * step(.25, fract(q.x)) * step(.3, fract(q.y)); b += (uTheme == 0 ? vec3(1., .72, .4) : vec3(1.5, .5, .12)) * win * .55 * (.15 + uNight) * step(y, hh - .008); } col = mix(col, b, m); } }
  else { float z = 60. / (p.y - HZ + 1.5); vec2 q = vec2(a * z * 2.2, z * 2.2 + 4.); float am = sat(1.4 - z * .03); vec2 fl = vec2(uTime * .035, uTime * .05); vec2 n = (texture(uNoise, q * .11 + fl).rb - .48) * .55 + (texture(uNoise, q * .31 - fl * 1.6).br - .48) * .42 + (texture(uNoise, q * .9 + fl * 2.2).rg - .5) * .16; n *= (.55 + uStorm * .7 + uRain * .25) * am;
    vec3 r = normalize(vec3(rd.x + n.x * .32, -rd.y + abs(n.y) * .3 + .012, rd.z)); vec3 rf = sky(r, jit, true); float hh = 0.; float sky_ = r.y / r.z; float sl = skyline(r.x / r.z, 0.); rf = mix(rf, uSkyLow * .2, smoothstep(.004, -.004, sky_ - sl));
    float fr = .1 + .82 * pow(1. - sat(-rd.y * 1.7 + n.y * .3), 4.); vec3 deep = uWaterColor * (uAmbient * .8 + uSunColor * .28 + uWaterGlow * .8); col = mix(deep, rf, sat(fr));
    vec3 sd = normalize(vec3(uSun.x, max(uSun.z * .55 - .05, .07), 1.1)); col += uSunColor * pow(sat(dot(r, sd)), 190.) * 3.2 * (1. - uCloud * .6); float crest = smoothstep(.23, .36, n.x + n.y + uStorm * .06); col += (uAmbient + uSunColor * .4) * crest * .22 * am; col += uSunColor * vec3(.1, .42, .34) * crest * pow(sat(dot(rd, sd)), 3.) * .5 * am; // lumière à travers la crête
    col = mix(col, uFogColor, sat(exp(-(p.y - HZ) * .055)) * (.22 + uFog * .6)); vec4 mi = texture(uMirror, (p + n * 26.) / W); col = mix(col, mi.rgb * mi.rgb * (uAmbient + uSunColor * .5 + .2), mi.a * .55); }
  // Îlot de pierre où les deux échos se font face.
  vec2 e = (p - uStage.xy) / uStage.zw; float wob = (texture(uNoise, vec2(atan(e.y, e.x) * .16 + .5, .23)).r - .5) * .1; float r = length(e) + wob; float drop = 20.; float under = length((p - vec2(0., drop) - uStage.xy) / uStage.zw) + wob;
  if (uStage.z > 0. && (r < 1. || (under < 1. && p.y > uStage.y))){ vec2 q = e * vec2(6., 5.); float pz = 1. / (1.25 - e.y * .3); vec2 t = vec2(e.x * pz, pz * 3.) * 3.4; float n = texture(uNoise, t * .16).r, f = texture(uNoise, t * .7).b, cell = texture(uNoise, t * .3).g; vec3 base = uTheme == 1 ? vec3(.36, .2, .12) : uTheme == 2 ? vec3(.1, .19, .08) : uTheme == 3 ? vec3(.26, .28, .34) : uTheme == 4 ? vec3(.21, .18, .15) : uTheme == 5 ? vec3(.09, .07, .17) : vec3(.16, .19, .25);
    base *= (.55 + n * .7) * (.7 + f * .5) * smoothstep(.02, .22, cell + .06); vec3 li = uAmbient + uSunColor * sat(uSun.z + .2) * .8 + uBurstColor * uBurst.z * .5; open_ = 0.; if (r >= 1.){ float k = sat((p.y - uStage.y) / uStage.w); base *= .34 * (.5 + .7 * f); li *= .8; }
    vec2 ng = vec2(texture(uNoise, t * .7 + vec2(.012, 0.)).b - f, texture(uNoise, t * .7 + vec2(0., .012)).b - f) * 2.6 + vec2(texture(uNoise, t * .3 + vec2(.01, 0.)).g - cell, texture(uNoise, t * .3 + vec2(0., .01)).g - cell) * 2.2; vec3 gn = normalize(vec3(-ng, 1.)); li *= .55 + .62 * sat(dot(gn, normalize(uSun)) * 1.1); li += uSunColor * pow(sat(dot(gn, normalize(uSun + vec3(0., .55, 1.)))), 24.) * .22; float wet = uWet * smoothstep(.45, .6, n); vec3 sc = base * li * mix(1., .55, uWet); sc += sky(normalize(vec3(rd.x, -rd.y + .05, rd.z)), jit, false) * wet * .3; float ring = smoothstep(.016, .004, abs(r - .8)) + smoothstep(.012, .003, abs(r - .74)) * .6 + smoothstep(.014, .004, abs(r - .3)) * .7; float gl = step(.5, fract(atan(e.y, e.x) / PI * 14.)); if (r < 1.) sc += uAccent * ring * (.35 + .25 * sin(uTime * 1.3) * .5 + uNight * .5) * mix(1., gl, step(.77, r)); sc *= 1. - smoothstep(.94, 1., r) * .3 * step(r, 1.);
    float sh = textureLod(uSprite, (p + vec2(-uSun.x * 16., -26.)) / W, 4.).a; sc *= 1. - sh * .4; col = mix(sc, uFogColor, uFog * .22); }
  else if (uStage.z > 0. && under < 1.1 && p.y > uStage.y){ float fo = texture(uNoise, vec2(p.x / 60. + uTime * .05, uTime * .04)).g; col += (uAmbient + uSunColor * .4) * smoothstep(1.1, 1., under + fo * .06) * .6 * smoothstep(0., 34., p.y - uStage.y); }
  col += uBurstColor * uBurst.z * exp(-length((p - uBurst.xy) * vec2(1., 1.3)) / 110.) * 1.3;
  vec4 s = texture(uSprite, p / W); if (s.a > .004){ vec2 q = vec2(7.) / W, u = p / W; float ax = textureLod(uSprite, u + vec2(q.x, 0.), 3.5).a - textureLod(uSprite, u - vec2(q.x, 0.), 3.5).a, ay = textureLod(uSprite, u + vec2(0., q.y), 3.5).a - textureLod(uSprite, u - vec2(0., q.y), 3.5).a; vec2 q2 = vec2(30., 34.) / W; float bx = textureLod(uSprite, u + vec2(q2.x, 0.), 5.2).a - textureLod(uSprite, u - vec2(q2.x, 0.), 5.2).a, by = textureLod(uSprite, u + vec2(0., q2.y), 5.2).a - textureLod(uSprite, u - vec2(0., q2.y), 5.2).a; vec2 rl = relief(u, 1.8); vec3 sn = normalize(vec3(-ax * .7 - bx * 1.1 - rl.x * 1.2, -ay * .7 - by * 1.1 - rl.y * 1.2, .6)); float thin = 1. - textureLod(uSprite, u, 5.4).a; vec3 c = s.rgb / max(s.a, .004); float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)); c = pow(c, vec3(2.2)); float em = smoothstep(.8, 1., mx) * smoothstep(.12, .6, mx - mn * .6); vec3 L = normalize(vec3(uSun.x, -.55, .75)); float hide = texture(uNoise, u * vec2(5., 2.9)).b;
    c = max(mix(vec3(dot(c, vec3(.3, .55, .15))), c, 1.25), 0.); vec3 sc = c * (uAmbient * .95 + .05 + uSunColor * (sat(dot(sn, L)) * .72 + .04) + uBurstColor * uBurst.z * .5) * (.78 + .42 * hide) * (1. - .36 * sat(sn.y) * (1. - thin)) + c * em * (.18 + .6 * uNight); sc += skin(c, sn, L, vec3(0., 0., 1.), thin, 1.) * step(.1, mx); sc += uSunColor * pow(sat(dot(sn, normalize(L + vec3(0., 0., 1.)))), 30.) * .3; col = col * (1. - s.a) + sc * s.a; open_ *= 1. - s.a; }
  if (uFog > .02){ float f = texture(uNoise, vec2(p.x / 700., p.y / 260.) + uWind * .02).r; col = mix(col, uFogColor, sat(uFog * smoothstep(.35, .75, f) * .55)); }
  if (uDust > .01){ float d = texture(uNoise, vec2(p.x - uWind.x * 70., p.y * 3.) / 520.).r; col = mix(col, vec3(.62, .36, .21) * (uAmbient * 1.4 + uSunColor * .7), uDust * smoothstep(.34, .8, d) * .5 * (1. - .6 * s.a)); }
  col *= 1. + uFlash * .9; o = vec4(max(col, 0.), open_);
}`;

// Carte d'ombres : une hauteur d'ombre par point du sol, recalculée seulement quand le soleil bouge.
export const SHADOWS = `${HEAD} uniform sampler2D uField; uniform vec2 uRes; uniform vec3 uSun; uniform float uLift; out vec4 o;
void main(){ vec2 g = gl_FragCoord.xy / uRes * W; float len = length(uSun.xy); vec2 d = uSun.xy / max(len, .001); float slope = max(uSun.z, .18) * .58 / max(len, .2) / uLift; float best = -1., far = 0.;
  for (int i = 0; i < 48; i++){ float s = 2. + float(i) * 2.3; float q = texture(uField, (g + d * s) / W).r; q = q < .02 ? -1. : q - s * slope; if (q > best){ best = q; far = s; } } o = vec4(best, far, 0., 1.); }`;

// Rayons : chaque point remonte vers le soleil et compte le ciel que l'horizon, l'îlot et les créatures laissent passer.
export const GODRAYS = (steps) => `${HEAD} uniform sampler2D uTex; uniform vec2 uRes, uSunAt; uniform vec3 uRayColor; out vec4 o;
void main(){ vec2 p = gl_FragCoord.xy / uRes * W; vec2 d = (uSunAt - p) / float(${steps}); float jit = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); float sum = 0., w = 1., all = 0.;
  for (int i = 0; i < ${steps}; i++){ vec2 q = p + d * (float(i) + jit); vec4 t = textureLod(uTex, clamp(q, vec2(1.), W - 1.) / W, 0.); sum += t.a * w; all += w; w *= .97; }
  float near = exp(-max(length(uSunAt - p) - 120., 0.) / 380.); o = vec4(uRayColor * pow(smoothstep(.02, .7, sum / all), 1.5) * near * (1. - .72 * textureLod(uTex, p / W, 0.).a), 1.); }`;

/*
 * Particules instanciées : un seul rectangle, des milliers de copies placées par la carte graphique.
 * uKind 0 éclats du jeu, 1 embruns, 2 pluie, 3 neige, 4 poussière, 5 spores, 6 braises.
 */
export const PARTICLES_VERTEX = `${HEAD}${UTIL}
layout(location=0) in vec4 aPlace; layout(location=1) in vec3 aColor;
uniform int uKind; uniform vec4 uSprays[32]; uniform int uSprayCount; uniform vec3 uCam; uniform vec2 uShake;
${SKY_UNIFORMS}
out vec2 vUv; out vec4 vCol; flat out float vStreak;
void main(){
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vUv = c; vStreak = 0.; float id = float(gl_InstanceID); vec2 r = hash2(vec2(id, 7.3)), r2 = hash2(vec2(id, 41.7)); vec3 day = uAmbient * 1.5 + uSunColor * .7; vec2 at, size;
  if (uKind == 0){ at = aPlace.xy; size = vec2(aPlace.z * 1.5); vCol = vec4(aColor * aPlace.w * 1.5, aPlace.w * .35); }
  else if (uKind == 1){
    vec4 e = uSprays[gl_InstanceID % uSprayCount]; float T = .8 + r.x * .7; float k = uTime / T + r.y; float ph = fract(k); vec2 b = hash2(vec2(id, floor(k))); float t = ph * T; bool mist = r2.x > .8; float swell = .55 + .45 * sin(uTime * 1.7 + e.x * .05);
    if (mist){ at = e.xy + vec2((b.x - .5) * 22. + t * 9., -4. - t * 13. * e.z); size = vec2(6. + ph * 13.) * e.z; } else { at = e.xy + vec2((b.x - .5) * 12. + (b.x - .5) * 46. * t, -(26. + b.y * 44.) * e.z * swell * t + 48. * t * t); size = vec2(1. + b.y * 1.5) * (.6 + .4 * e.z); }
    float a = smoothstep(0., .1, ph) * (1. - ph) * (mist ? .2 * swell : .95); vCol = e.w > 1.5 ? vec4(vec3(.7, 1.1, 1.4) * a, 0.) : e.w > .5 ? vec4(mix(vec3(3.4, 1.1, .16), vec3(1.2, .16, .03), ph) * a * (mist ? .5 : 1.), 0.) : vec4((uAmbient * 1.3 + uSunColor * .9) * vec3(.86, .95, 1.) * a, a); }
  else {
    // Chaque grain reste ancré au monde et revient de l'autre côté du cadre.
    float z = .55 + r2.x * .75; vec2 v = vec2(0.); size = vec2(1.); float tw = .6 + .4 * sin(uTime * 2.4 + r2.y * 40.); float sway = sin(uTime * .8 + r2.y * 30.) * 9.;
    if (uKind == 2){ float lean = .1 + .16 * uStorm; v = vec2(-lean, 1.) * 760. * z * uTime; size = vec2(.55, 20.) * z; vStreak = 1.; vCol = vec4((uAmbient * 1.6 + uSunColor * .3 + uFlash * .7) * .3 * z, 0.); }
    else if (uKind == 3){ v = vec2(uWind.x * 6. * z + sway, uTime * 32. * z); size = vec2(2.) * z * z; vCol = vec4(day * .6, .42); }
    else if (uKind == 4){ v = vec2(uWind.x * 70. * z, sway - uTime * 3.); size = vec2(2.4, 1.) * z; vCol = vec4(vec3(.6, .4, .26) * day * .5, .3) * tw; }
    else if (uKind == 5){ v = vec2(uWind.x * 5. + sway, -uTime * 7. * z); size = vec2(2.1) * z; vCol = vec4((r2.y > .7 ? vec3(1.2, .7, 1.5) : vec3(.72, 1.4, .5)) * tw * .9, 0.); }
    else { v = vec2(uWind.x * 9. + sway, -uTime * 38. * z); size = vec2(1.6) * z; vCol = r2.y > .8 ? vec4(day * .12, .4) : vec4(vec3(3., .95, .17) * tw, 0.); }
    vec2 view = W * uCam.z + 60.; at = mod(r * view + v - uCam.xy, view) + uCam.xy - 30.; if (uKind == 2) at.x += -c.y * size.y * (.1 + .16 * uStorm); }
  vec2 s = (at + c * size + uShake - uCam.xy) / (W * uCam.z); gl_Position = vec4(s * 2. - 1., 0., 1.); }`;
export const PARTICLES = `${HEAD}
in vec2 vUv; in vec4 vCol; flat in float vStreak; out vec4 o;
void main(){ float a = vStreak > .5 ? (1. - abs(vUv.x)) * smoothstep(-1., .7, vUv.y) * smoothstep(1., .8, vUv.y) : smoothstep(1., .1, length(vUv)); o = vCol * a; }`;

export const BRIGHT = `${HEAD} uniform sampler2D uTex; uniform vec2 uRes; out vec4 o; void main(){ vec3 c = min(texture(uTex, gl_FragCoord.xy / uRes).rgb, 12.); float l = max(c.r, max(c.g, c.b)); o = vec4(c * smoothstep(.75, 1.6, l), 1.); }`;
export const BLOOM = `${HEAD} uniform sampler2D uTex; uniform vec2 uRes; out vec4 o;
vec3 tap(vec2 uv, float l){ vec2 e = exp2(l) / vec2(textureSize(uTex, 0)) * .75; vec3 c = textureLod(uTex, uv, l).rgb * 2.; c += textureLod(uTex, uv + e, l).rgb + textureLod(uTex, uv - e, l).rgb + textureLod(uTex, uv + vec2(e.x, -e.y), l).rgb + textureLod(uTex, uv + vec2(-e.x, e.y), l).rgb; return c / 6.; }
void main(){ vec2 uv = gl_FragCoord.xy / uRes; o = vec4(tap(uv, 1.) * .42 + tap(uv, 2.) * .34 + tap(uv, 3.) * .26 + tap(uv, 4.) * .2 + tap(uv, 5.) * .16, 1.); }`;
export const POST = `${HEAD}${UTIL} uniform sampler2D uTex, uBloom, uRays; uniform vec2 uRes; uniform float uRayAmount, uTime, uNight, uContrast, uHeat, uExposure; uniform vec3 uGrade; out vec4 o;
const mat3 IN = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777); const mat3 OUT = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602);
vec3 aces(vec3 x){ x = IN * x; x = (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .432951) + .238081); return clamp(OUT * x, 0., 1.); }
void main(){ vec2 uv = gl_FragCoord.xy / uRes; uv.y = 1. - uv.y; vec2 q = uv + vec2(sin(uv.y * 90. + uTime * 3.), 0.) * .0006 * uHeat; vec2 d = uv - .5; float ca = dot(d, d) * .0028; vec3 c = vec3(texture(uTex, q + d * ca).r, texture(uTex, q).g, texture(uTex, q - d * ca).b);
  vec2 e = 1.1 / vec2(textureSize(uTex, 0)); vec3 near = (texture(uTex, q + vec2(e.x, 0.)).rgb + texture(uTex, q - vec2(e.x, 0.)).rgb + texture(uTex, q + vec2(0., e.y)).rgb + texture(uTex, q - vec2(0., e.y)).rgb) * .25; c = max(c + clamp(c - near, -.12, .12) * .45, 0.);
  c += texture(uBloom, uv).rgb * .5 + texture(uRays, uv).rgb * uRayAmount; c *= uExposure; c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.08) * uGrade; c = aces(c); c = pow(c, vec3(1. / 2.2)); c = mix(c, smoothstep(0., 1., c), .22 + uContrast * .4); c *= 1. - dot(d, d) * .5; c += (hash1(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * .012; o = vec4(c, 1.); }`;
