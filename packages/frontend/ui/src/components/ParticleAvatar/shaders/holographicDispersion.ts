/**
 * Flagship Shader 4: Holographic Dispersion (全息衍射 · 晶体色散)
 * Faceted Crystal Polyhedron SDF + Thin-Film Optical Interference + Spectral Iridescence
 */
import { COMMON_GLSL_HELPERS } from './commonGlsl';

export const HOLOGRAPHIC_DISPERSION_GLSL = `
${COMMON_GLSL_HELPERS}

mat3 rot3DX(float a) {
  float c = cos(a), s = sin(a);
  return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
}

mat3 rot3DY(float a) {
  float c = cos(a), s = sin(a);
  return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
}

float sdOctahedron(vec3 p, float s) {
  p = abs(p);
  return (p.x + p.y + p.z - s) * 0.57735027;
}

float map(vec3 p) {
  float t = u_time * 0.7 * u_speed;
  
  // 鼠标倾角微调
  vec2 mouseNorm = (u_mouse.xy / u_resolution - 0.5) * 2.0;
  // 鼠标倾角与速度扭矩
  vec2 mouseNorm = (u_mouse.xy / u_resolution - 0.5) * 2.0;
  vec2 torque = u_velocity * 2.5;
  p = rot3DY(t * 0.8 + mouseNorm.x * 1.2 + torque.x) * rot3DX(t * 0.6 - mouseNorm.y * 1.2 - torque.y) * p;
  
  float bassScale = 0.65 * u_distortion + u_audio.x * 0.08;
  float d1 = sdOctahedron(p, bassScale);
  float d2 = length(p) - (0.45 + u_audio.w * 0.05);
  return max(d1, d2);
}

vec3 calcNormal(vec3 p) {
  float eps = 0.002;
  vec2 h = vec2(eps, 0.0);
  return normalize(vec3(
    map(p + h.xyy) - map(p - h.xyy),
    map(p + h.yxy) - map(p - h.yxy),
    map(p + h.yyx) - map(p - h.yyx)
  ));
}

// 物理薄膜干涉光谱色彩 (Thin-Film Spectral Dispersion)
vec3 thinFilmColor(float cosTheta, float d) {
  float r = cos(6.28318 * (d * 1.0 / 0.650) * cosTheta);
  float g = cos(6.28318 * (d * 1.0 / 0.532) * cosTheta);
  float b = cos(6.28318 * (d * 1.0 / 0.450) * cosTheta);
  return vec3(r, g, b) * 0.5 + 0.5;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
  
  float tiltRad = radians(u_tilt);
  uv = rot2D(tiltRad) * uv;
  
  // 🎵 Phase 2: 真实手势冲击波折射
  uv = applyShockwave(uv, u_shockwave);
  
  float distFromCenter = length(uv);
  if (distFromCenter > 0.49) {
    discard;
  }
  
  vec3 ro = vec3(0.0, 0.0, 1.8);
  vec3 rd = normalize(vec3(uv, -1.0));
  
  float t = 0.0;
  float d = 0.0;
  for (int i = 0; i < 40; i++) {
    vec3 p = ro + rd * t;
    d = map(p);
    if (d < 0.001 || t > 3.0) break;
    t += d * 0.9;
  }
  
  vec3 col = vec3(0.015, 0.02, 0.035);
  
  if (t <= 3.0) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 refl = reflect(rd, n);
    
    float cosTheta = max(dot(-rd, n), 0.0);
    float fresnel = pow(1.0 - cosTheta, 4.0);
    
    // 全息薄膜彩虹干涉 (音频 Mid 驱动光谱移相)
    float filmThickness = 0.55 + 0.1 * sin(u_time * 2.0) + u_audio.y * 0.35;
    vec3 spectral = thinFilmColor(cosTheta, filmThickness);
    
    // 晶核刻面高光闪烁 (音频 Treble 驱动闪烁)
    float spec = pow(max(dot(refl, normalize(vec3(1.0, 1.5, 1.0))), 0.0), 48.0);
    spec *= (1.0 + u_audio.z * 1.8);
    
    vec3 crystal = mix(u_primaryColor * 0.3, spectral, 0.7);
    crystal += spec * vec3(1.2, 1.3, 1.5);
    crystal += fresnel * u_secondaryColor * (2.0 * u_intensity + u_audio.x * 1.5);
    
    // 内部微观量子晶格线
    float grid = step(0.92, fract(p.x * 16.0)) + step(0.92, fract(p.y * 16.0)) + step(0.92, fract(p.z * 16.0));
    crystal += grid * u_primaryColor * (0.35 + u_audio.w * 0.4);
    
    col = crystal;
  } else {
    // 外部彩虹辉光
    float glow = exp(-distFromCenter * 4.0) * (0.4 * u_intensity + u_audio.x * 0.3);
    col += mix(u_primaryColor, u_secondaryColor, uv.x + 0.5) * glow;
  }
  
  float alpha = smoothstep(0.49, 0.47, distFromCenter);
  gl_FragColor = vec4(col, alpha);
}
`;

export const HOLOGRAPHIC_DISPERSION_WGSL = `
struct Uniforms {
  resolution: vec2<f32>,
  time: f32,
  speed: f32,
  mouse: vec3<f32>,
  intensity: f32,
  distortion: f32,
  tilt: f32,
  pad0: vec2<f32>,
  primaryColor: vec3<f32>,
  pad1: f32,
  secondaryColor: vec3<f32>,
  pad2: f32,
  audio: vec4<f32>,
  velocity: vec2<f32>,
  shockProgress: f32,
  shockIntensity: f32,
  shockCenter: vec2<f32>,
  pad3: vec2<f32>,
};

@group(0) @binding(0) var<uniform> u: Uniforms;

fn rot2D(p: vec2<f32>, angle: f32) -> vec2<f32> {
  let s = sin(angle);
  let c = cos(angle);
  return vec2<f32>(c * p.x - s * p.y, s * p.x + c * p.y);
}

fn applyShockwave(p: vec2<f32>, center: vec2<f32>, radius: f32, intensity: f32) -> vec2<f32> {
  if (intensity <= 0.001) { return p; }
  let diff = p - center;
  let dist = length(diff);
  let wave = sin((dist - radius) * 24.0);
  let env = exp(-pow(dist - radius, 2.0) * 120.0) * intensity;
  return p + normalize(diff + vec2<f32>(0.0001, 0.0001)) * wave * env * 0.06;
}

@fragment
fn fs_main(@location(0) uv_in: vec2<f32>) -> @location(0) vec4<f32> {
  var uv = uv_in - 0.5;
  let tiltRad = u.tilt * 0.01745329;
  uv = rot2D(uv, tiltRad);
  uv = applyShockwave(uv, u.shockCenter, u.shockProgress * 1.4, u.shockIntensity);

  let distFromCenter = length(uv);
  if (distFromCenter > 0.49) {
    discard;
  }

  let t = u.time * 0.7 * u.speed;
  let angle = atan2(uv.y, uv.x);
  let rainbow = vec3<f32>(
    sin(angle * 3.0 + t + u.audio.y * 2.0) * 0.5 + 0.5,
    sin(angle * 3.0 + t + 2.094 + u.audio.y * 2.0) * 0.5 + 0.5,
    sin(angle * 3.0 + t + 4.188 + u.audio.y * 2.0) * 0.5 + 0.5
  );

  let facet = abs(sin(uv.x * 12.0) * cos(uv.y * 12.0));
  var col = mix(u.primaryColor, rainbow, 0.6) + vec3<f32>(facet * (0.25 + u.audio.z * 0.3));
  col += u.secondaryColor * exp(-distFromCenter * 5.0) * (u.intensity + u.audio.x * 0.5);

  let alpha = smoothstep(0.49, 0.47, distFromCenter);
  return vec4<f32>(col, alpha);
}
`;
