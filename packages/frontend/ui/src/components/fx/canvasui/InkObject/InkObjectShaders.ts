import * as THREE from "three";

export const POST_VERT = `
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

export const POST_FRAG = `
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D tDiffuse;
uniform sampler2D tDepth;
uniform vec2 uResolution;
uniform vec2 uDir;
uniform float uPixelRatio;
uniform float uCamNear;
uniform float uCamFar;
uniform float uHeightCenter;
uniform float uHeightSpan;
uniform float uRelief;
uniform float uSpacing;
uniform float uWeight;
uniform float uDash;
uniform float uVariation;
uniform float uBleed;
uniform float uGrain;
uniform float uWobble;
uniform float uContrast;
uniform float uThreshold;
uniform float uSoftness;
uniform float uInvert;
uniform float uInk;
uniform float uPaperAlpha;
uniform vec3 uInkColor;
uniform vec3 uPaperColor;

export const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  return vnoise(p) * 0.65 + vnoise(p * 2.07 + 7.3) * 0.35;
}

float fbm3(vec2 p) {
  return vnoise(p) * 0.55 + vnoise(p * 2.11 + 3.1) * 0.3 + vnoise(p * 4.13 + 11.7) * 0.15;
}

/** Rotates screen pixels into stroke space, where x runs along a stroke. */
vec2 toStroke(vec2 p) {
  return vec2(p.x * uDir.x + p.y * uDir.y, p.y * uDir.x - p.x * uDir.y);
}

/** Rotates stroke space back to screen pixels. */
vec2 toScreen(vec2 p) {
  return vec2(p.x * uDir.x - p.y * uDir.y, p.x * uDir.y + p.y * uDir.x);
}

/** Returns the inked tone weighted by coverage in x, and the coverage in y. */
vec2 sampleTone(vec2 pixel) {
  vec2 uv = pixel / uResolution;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec2(0.0);
  vec4 tex = texture(tDiffuse, uv);
  float alpha = clamp(tex.a, 0.0, 1.0);
  if (alpha <= 0.0) return vec2(0.0);
  float luma = dot(toSrgb(tex.rgb / alpha), LUMA);
  float tone = uInvert > 0.5 ? luma : 1.0 - luma;
  return vec2(tone * alpha, alpha);
}

/**
 * Surface height in 0..1 from the scene depth buffer, normalised around the
 * model so the usable range covers the object rather than the whole frustum.
 * Bare background resolves to the neutral 0.5 so relief fades out at the edges.
 */
float sampleHeight(vec2 pixel) {
  vec2 uv = pixel / uResolution;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.5;
  float alpha = clamp(texture(tDiffuse, uv).a, 0.0, 1.0);
  float depth = texture(tDepth, uv).x;
  float viewZ = (uCamNear * uCamFar) / ((uCamFar - uCamNear) * depth - uCamFar);
  float height = clamp(0.5 + (uHeightCenter + viewZ) / (2.0 * uHeightSpan), 0.0, 1.0);
  return mix(0.5, height, smoothstep(0.0, 0.6, alpha));
}

void main() {
  vec4 raw = texture(tDiffuse, vUv);
  if (uInk < 0.5) {
    outColor = vec4(toSrgb(raw.rgb) * raw.a, raw.a);
    return;
  }

  vec2 frag = vUv * uResolution;
  vec2 q = toStroke(frag);
  vec2 n = q / uSpacing;

  // Rows are pushed around by the surface height, so a stroke crossing a raised
  // form bends with it and the line pattern reads as volume, not as a flat fill.
  float relief = (sampleHeight(frag) - 0.5) * uRelief * uSpacing * 2.0;
  float wobble = (fbm2(n * vec2(0.06, 0.11)) - 0.5) * uWobble * uSpacing;
  float shift = wobble + relief;
  float lineY = q.y + shift;
  float row = floor(lineY / uSpacing);
  float center = (row + 0.5) * uSpacing;
  float within = lineY - center;

  // Tone is read on the stroke centreline, so a stroke's weight tracks the tone
  // it actually covers and stays stable instead of shimmering per pixel.
  vec2 band = vec2(q.x, center - shift);
  vec2 bandStep = toScreen(vec2(0.0, uSpacing * 0.22));
  vec2 tone =
    sampleTone(toScreen(band)) * 3.0 +
    sampleTone(toScreen(band) - bandStep) +
    sampleTone(toScreen(band) + bandStep);
  float presence = smoothstep(0.03, 0.45, clamp(tone.y * 0.2, 0.0, 1.0));
  float level = tone.x / max(tone.y, 1e-4);

  // Highlights are allowed to fall all the way to bare paper. Clamping them to
  // a floor instead paints a faint bead over every lit pixel, which reads as a
  // mechanical screen rather than a drawing.
  float amount = clamp(0.5 + (level - uThreshold) * uContrast, 0.0, 1.0) * presence;
  float mark = smoothstep(0.0, 0.02, amount);

  // The stroke is laid down as a chain of ink beads. Dark tone stretches them
  // until they fuse into a solid bar; light tone shrinks them back into
  // separate dots, which is what gives the print its speckled highlights.
  float pitch = max(uDash, 2.0);
  // Every row starts its bead chain at its own offset, otherwise the beads line
  // up into visible columns and the hatching reads as a printed dot screen.
  float rowPhase = hash21(vec2(row * 0.73 + 5.1, 8.2)) * pitch;
  float qx = q.x + rowPhase;
  float cell = floor(qx / pitch);
  float rowJitter = 0.88 + 0.24 * hash21(vec2(row, 3.3));
  // Strokes hold a hairline of paper between them until the tone is nearly
  // black, then swell past their neighbours and flood into a solid mass.
  float fill = mix(0.18, 0.80, amount) + 0.34 * smoothstep(0.90, 1.0, amount);
  float maxHalf = 0.5 * uSpacing * uWeight * rowJitter * fill;
  // Beads stretch with tone: short and isolated in the light, long enough to
  // overlap their neighbours and read as one solid stroke in the shadows.
  float lenScale = mix(mix(2.6, 0.3, clamp(uVariation, 0.0, 1.0)), 2.6, amount);

  float d = -uSpacing * 4.0;
  for (int i = -2; i <= 2; i++) {
    float ci = cell + float(i);
    float r1 = hash21(vec2(ci, row * 1.7 + 0.5));
    float r2 = hash21(vec2(ci + 31.4, row * 2.3 + 0.5));
    float r3 = hash21(vec2(ci + 77.7, row * 3.9 + 0.5));
    // Faint tone drops beads at random instead of shrinking them uniformly, so
    // highlights thin out into irregular speckle and then into clean paper. The
    // dropout is scaled by variation so that at 0 the strokes stay unbroken and
    // only their weight carries the tone, the way an engraving reads.
    float keep = mix(1.0, clamp(amount * 3.6 + 0.1, 0.0, 1.0), clamp(uVariation, 0.0, 1.0));
    if (hash21(vec2(ci + 13.7, row * 5.1 + 2.0)) > keep) continue;
    float beadX = (ci + 0.5 + (r1 - 0.5) * 0.5) * pitch;
    float beadY = (r3 - 0.5) * 0.22 * uSpacing;
    float beadHalf = pitch * 0.5 * max(lenScale, 0.04) * (0.75 + 0.5 * r2);
    float u = (qx - beadX) / beadHalf;
    float k = 1.0 - u * u;
    if (k > 0.0) {
      d = max(d, maxHalf * (0.82 + 0.36 * r2) * sqrt(k) - abs(within - beadY));
    }
  }

  d += (fbm2(n * vec2(1.5, 3.1) + 19.0) - 0.5) * uBleed * uSpacing * 0.3 * mark;
  d -= max(vnoise(n * vec2(5.3, 9.7) + 61.0) - 0.5, 0.0) * uGrain * uSpacing * 0.5 * mark;
  d -= (1.0 - mark) * uSpacing * 4.0;

  float aa = mix(0.2, 1.6, clamp(uSoftness, 0.0, 1.0)) * uPixelRatio;
  float ink = smoothstep(-aa, aa, d);

  vec3 inkColor = toSrgb(uInkColor);
  vec3 paperColor = toSrgb(uPaperColor);
  float paper = uPaperAlpha * (1.0 - ink);
  outColor = vec4(inkColor * ink + paperColor * paper, ink + paper);
}`;


export const CAMERA_DIR = new THREE.Vector3(0, -1, 4).normalize();
export const MODEL_LIFT = 0.3;
