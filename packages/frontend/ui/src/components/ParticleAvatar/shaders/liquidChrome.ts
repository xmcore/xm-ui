/**
 * Flagship Shader 1: Liquid Chrome (液态水银 · 融球张力)
 * SDF Metaballs + Smooth Minimum (smin) + Raymarching + Chromatic Fresnel Reflections
 */
import { COMMON_GLSL_HELPERS } from './commonGlsl';

export const LIQUID_CHROME_GLSL = `
${COMMON_GLSL_HELPERS}

float map(vec3 p) {
  float t = u_time * 0.8 * u_speed;
  p.xy -= u_velocity * 0.35; // 瞬时速度张力位移
  
  float bassPulse = u_audio.x * 0.08 + u_audio.w * 0.06;
  
  // 5 个在 3D 空间按复合调和方程游弋的水银融球
  vec3 p1 = vec3(sin(t * 0.9) * 0.38, cos(t * 1.1) * 0.35, sin(t * 0.7) * 0.25);
  vec3 p2 = vec3(cos(t * 1.3) * 0.42, sin(t * 0.8) * 0.38, cos(t * 1.2) * 0.28);
  vec3 p3 = vec3(sin(t * 1.6 + 1.2) * 0.32, cos(t * 0.7 + 2.1) * 0.32, sin(t * 1.0) * 0.3);
  vec3 p4 = vec3(cos(t * 0.5 + 3.0) * 0.28, sin(t * 1.4 + 0.5) * 0.3, cos(t * 0.9) * 0.2);
  
  // 鼠标交互引力中心
  vec2 mouseNorm = (u_mouse.xy / u_resolution - 0.5) * 2.0;
  mouseNorm.y = -mouseNorm.y;
  vec3 pMouse = vec3(mouseNorm * 0.5, 0.15);
  
  float d1 = length(p - p1) - (0.28 + bassPulse);
  float d2 = length(p - p2) - (0.26 + bassPulse * 0.9);
  float d3 = length(p - p3) - (0.24 + bassPulse * 0.8);
  float d4 = length(p - p4) - 0.22;
  float dM = length(p - pMouse) - (0.2 + u_mouse.z * 0.1);
  
  // 表面张力平滑极小值融合 (smin)
  float k = 0.22 * u_distortion + u_audio.w * 0.05;
  float d = smin(d1, d2, k);
  d = smin(d, d3, k);
  d = smin(d, d4, k);
  if (u_mouse.z > 0.0) {
    d = smin(d, dM, 0.25);
  }
  return d;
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

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
  
  // 3D 空间倾角变换
  float tiltRad = radians(u_tilt);
  uv = rot2D(tiltRad) * uv;
  
  // 🎵 Phase 2: 真实手势引力波/冲击波折射
  uv = applyShockwave(uv, u_shockwave);
  
  // 限制在圆形头像视口内部
  float distFromCenter = length(uv);
  if (distFromCenter > 0.49) {
    discard;
  }
  
  vec3 ro = vec3(0.0, 0.0, 1.8);
  vec3 rd = normalize(vec3(uv, -1.0));
  
  float t = 0.0;
  float d = 0.0;
  for (int i = 0; i < 48; i++) {
    vec3 p = ro + rd * t;
    d = map(p);
    if (d < 0.001 || t > 3.0) break;
    t += d * 0.85;
  }
  
  vec3 col = vec3(0.02, 0.03, 0.05); // 深邃底色
  
  if (t <= 3.0) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 refl = reflect(rd, n);
    
    // 菲涅尔边缘辉光
    float fresnel = pow(1.0 - max(dot(-rd, n), 0.0), 3.0);
    
    // 色散反射采样 (Chromatic Dispersion)
    float diffR = dot(refl, normalize(vec3(1.0, 1.2, 0.8)));
    float diffG = dot(refl, normalize(vec3(1.02, 1.2, 0.82)));
    float diffB = dot(refl, normalize(vec3(1.04, 1.2, 0.84)));
    
    vec3 spec = vec3(
      pow(max(diffR, 0.0), 32.0),
      pow(max(diffG, 0.0), 32.0),
      pow(max(diffB, 0.0), 32.0)
    );
    
    vec3 chrome = mix(u_primaryColor * 0.4, vec3(0.9, 0.95, 1.0), spec.r);
    chrome += spec * 1.5;
    chrome += fresnel * u_secondaryColor * (1.2 * u_intensity);
    
    // 表面张力细微干涉条纹
    float irid = sin(p.x * 12.0 + p.y * 12.0 + u_time * 2.0) * 0.5 + 0.5;
    chrome += mix(u_primaryColor, u_secondaryColor, irid) * 0.15;
    
    col = chrome;
  } else {
    // 虚空背景渐变发光晕
    float bgGlow = exp(-distFromCenter * 5.0) * 0.3 * u_intensity;
    col += mix(u_primaryColor, u_secondaryColor, uv.y + 0.5) * bgGlow;
  }
  
  // 圆周抗锯齿裁切
  float alpha = smoothstep(0.49, 0.47, distFromCenter);
  gl_FragColor = vec4(col, alpha);
}
`;

export const LIQUID_CHROME_WGSL = `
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

fn smin(a: f32, b: f32, k: f32) -> f32 {
  let h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * h * k * (1.0 / 6.0);
}

fn mapSdf(p: vec3<f32>) -> f32 {
  let t = u.time * 0.8 * u.speed;
  let bassPulse = u.audio.x * 0.08 + u.audio.w * 0.06;
  let p1 = vec3<f32>(sin(t * 0.9) * 0.38, cos(t * 1.1) * 0.35, sin(t * 0.7) * 0.25);
  let p2 = vec3<f32>(cos(t * 1.3) * 0.42, sin(t * 0.8) * 0.38, cos(t * 1.2) * 0.28);
  let p3 = vec3<f32>(sin(t * 1.6 + 1.2) * 0.32, cos(t * 0.7 + 2.1) * 0.32, sin(t * 1.0) * 0.3);
  let p4 = vec3<f32>(cos(t * 0.5 + 3.0) * 0.28, sin(t * 1.4 + 0.5) * 0.3, cos(t * 0.9) * 0.2);

  let d1 = length(p - p1) - (0.28 + bassPulse);
  let d2 = length(p - p2) - (0.26 + bassPulse * 0.9);
  let d3 = length(p - p3) - (0.24 + bassPulse * 0.8);
  let d4 = length(p - p4) - 0.22;

  let k = 0.22 * u.distortion + u.audio.w * 0.05;
  var d = smin(d1, d2, k);
  d = smin(d, d3, k);
  d = smin(d, d4, k);
  return d;
}

fn calcNormal(p: vec3<f32>) -> vec3<f32> {
  let eps = 0.002;
  let d = mapSdf(p);
  let n = vec3<f32>(
    mapSdf(p + vec3<f32>(eps, 0.0, 0.0)) - d,
    mapSdf(p + vec3<f32>(0.0, eps, 0.0)) - d,
    mapSdf(p + vec3<f32>(0.0, 0.0, eps)) - d
  );
  return normalize(n);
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

  let ro = vec3<f32>(0.0, 0.0, 1.8);
  let rd = normalize(vec3<f32>(uv, -1.0));

  var t: f32 = 0.0;
  for (var i = 0; i < 48; i++) {
    let p = ro + rd * t;
    let d = mapSdf(p);
    if (d < 0.001 || t > 3.0) { break; }
    t += d * 0.85;
  }

  var col = vec3<f32>(0.02, 0.03, 0.05);
  if (t <= 3.0) {
    let p = ro + rd * t;
    let n = calcNormal(p);
    let refl = reflect(rd, n);
    let fresnel = pow(1.0 - max(dot(-rd, n), 0.0), 3.0);
    let spec = pow(max(dot(refl, normalize(vec3<f32>(1.0, 1.2, 0.8))), 0.0), 32.0);
    
    var chrome = mix(u.primaryColor * 0.4, vec3<f32>(0.9, 0.95, 1.0), spec);
    chrome += vec3<f32>(spec * 1.5);
    chrome += fresnel * u.secondaryColor * (1.2 * u.intensity);
    col = chrome;
  } else {
    let bgGlow = exp(-distFromCenter * 5.0) * 0.3 * u.intensity;
    col += mix(u.primaryColor, u.secondaryColor, uv.y + 0.5) * bgGlow;
  }

  let alpha = smoothstep(0.49, 0.47, distFromCenter);
  return vec4<f32>(col, alpha);
}
`;
