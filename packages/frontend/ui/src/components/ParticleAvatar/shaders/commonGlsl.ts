/**
 * Shader Common Mathematics and Color Utilities
 */

export function parseHexColor(hex: string): [number, number, number] {
  if (!hex || typeof hex !== 'string') return [0.5, 0.5, 0.5];
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(clean, 16);
  if (isNaN(num)) return [0.5, 0.5, 0.5];
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

export const COMMON_VERTEX_GLSL = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const COMMON_GLSL_HELPERS = `
precision highp float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_mouse;
uniform vec3 u_primaryColor;
uniform vec3 u_secondaryColor;
uniform float u_speed;
uniform float u_intensity;
uniform float u_distortion;
uniform float u_tilt;

// 🎵 Phase 2: 音画共鸣与力场 Uniforms
uniform vec4 u_audio;       // x: bass, y: mid, z: treble, w: beatPulse
uniform vec2 u_velocity;    // 指针瞬时运动速度矢量
uniform vec4 u_shockwave;   // xy: 冲击波震中, z: 扩散半径, w: 瞬态能量

#define PI 3.14159265359

vec2 applyShockwave(vec2 p, vec4 shock) {
  if (shock.w <= 0.001) return p;
  vec2 diff = p - shock.xy;
  float dist = length(diff);
  float wave = sin((dist - shock.z) * 24.0);
  float env = exp(-pow(dist - shock.z, 2.0) * 120.0) * shock.w;
  return p + normalize(diff + vec2(0.0001)) * wave * env * 0.06;
}

mat2 rot2D(float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, -s, s, c);
}

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * h * k * (1.0 / 6.0);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise2D(p);
    p = rot * p * 2.0;
    a *= 0.5;
  }
  return v;
}
`;

export const COMMON_WGSL_VERTEX = `
struct VertexOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn vs_main(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
  var pos = array<vec2<f32>, 6>(
    vec2<f32>(-1.0, -1.0),
    vec2<f32>( 1.0, -1.0),
    vec2<f32>(-1.0,  1.0),
    vec2<f32>(-1.0,  1.0),
    vec2<f32>( 1.0, -1.0),
    vec2<f32>( 1.0,  1.0)
  );
  var out: VertexOutput;
  out.position = vec4<f32>(pos[vertexIndex], 0.0, 1.0);
  out.uv = pos[vertexIndex] * 0.5 + 0.5;
  return out;
}
`;
