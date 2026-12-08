/**
 * Flagship Shader 3: Navier-Stokes Quantum Fluid (量子涡流 · 湍流扩散)
 * Multiscale Curl Noise + Vorticity Advection + Interactive Pointer Dye Injection
 */
import { COMMON_GLSL_HELPERS } from './commonGlsl';

export const NAVIER_STOKES_FLUID_GLSL = `
${COMMON_GLSL_HELPERS}

vec2 getCurl(vec2 p, float t) {
  float eps = 0.01;
  float n1 = fbm(p + vec2(0.0, eps) + vec2(t * 0.2));
  float n2 = fbm(p - vec2(0.0, eps) + vec2(t * 0.2));
  float n3 = fbm(p + vec2(eps, 0.0) + vec2(t * 0.2));
  float n4 = fbm(p - vec2(eps, 0.0) + vec2(t * 0.2));
  
  float dy = (n1 - n2) / (2.0 * eps);
  float dx = (n3 - n4) / (2.0 * eps);
  return vec2(dy, -dx);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
  
  float tiltRad = radians(u_tilt);
  uv = rot2D(tiltRad) * uv;
  
  // 🎵 Phase 2: 真实物理手势冲击波
  uv = applyShockwave(uv, u_shockwave);
  
  float distFromCenter = length(uv);
  if (distFromCenter > 0.49) {
    discard;
  }
  
  float t = (u_time * 0.6 + u_audio.w * 0.4) * u_speed;
  vec2 p = uv * (2.4 * u_distortion + u_audio.y * 0.5);
  
  // 鼠标交互流体推动力 + 真实瞬时速度动量注入
  vec2 mouseNorm = (u_mouse.xy / u_resolution - 0.5) * 2.0;
  mouseNorm.y = -mouseNorm.y;
  float dMouse = length(uv - mouseNorm * 0.5);
  vec2 mouseForce = (uv - mouseNorm * 0.5) * exp(-dMouse * 8.0) * (0.8 + u_mouse.z * 1.5);
  vec2 velocityInjection = u_velocity * 1.8;
  
  // 多尺度量子涡流平流传输 (Vorticity Advection)
  vec2 v1 = getCurl(p, t);
  vec2 pWarp1 = p + v1 * 0.35 + mouseForce + velocityInjection;
  
  vec2 v2 = getCurl(pWarp1 * 1.6, t * 1.3);
  vec2 pWarp2 = pWarp1 + v2 * 0.25;
  
  vec2 v3 = getCurl(pWarp2 * 2.2, t * 1.7);
  vec2 finalP = pWarp2 + v3 * 0.15;
  
  // 核心量子色阶条纹 (受高频 Treble 调节锐利度)
  float pattern = fbm(finalP * 2.0);
  float rings = sin(pattern * 14.0 + t * 2.0) * 0.5 + 0.5;
  float filaments = pow(rings, max(1.5, 3.5 - u_audio.z * 1.2));
  
  // 动态色度分离渲染
  vec3 c1 = u_primaryColor;
  vec3 c2 = u_secondaryColor;
  vec3 c3 = mix(c1, c2, 0.5);
  
  vec3 fluidCol = mix(c1, c2, pattern);
  fluidCol += c3 * filaments * (2.2 * u_intensity + u_audio.x * 2.5);
  
  // 鼠标交互流体染料注入高光
  if (dMouse < 0.3) {
    float injection = exp(-dMouse * 10.0) * (1.0 + u_mouse.z * 2.0);
    fluidCol += mix(vec3(1.0), u_primaryColor, 0.3) * injection * 1.2;
  }
  
  // 中心向外周衰减晕染
  float radialFalloff = smoothstep(0.48, 0.15, distFromCenter);
  fluidCol *= (0.6 + 0.6 * radialFalloff);
  
  float alpha = smoothstep(0.49, 0.47, distFromCenter);
  gl_FragColor = vec4(fluidCol, alpha);
}
`;

export const NAVIER_STOKES_FLUID_WGSL = `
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

  let t = (u.time * 0.6 + u.audio.w * 0.4) * u.speed;
  let p = uv * (2.4 * u.distortion + u.audio.y * 0.5) + u.velocity * 1.2;

  let wave1 = sin(p.x * 4.0 + t) * cos(p.y * 4.0 - t);
  let wave2 = sin(p.y * 6.0 - t * 1.2) * cos(p.x * 6.0 + t * 0.8);
  let pattern = (wave1 + wave2) * 0.5 + 0.5;
  let filaments = pow(sin(pattern * 12.0) * 0.5 + 0.5, 3.0);

  var fluidCol = mix(u.primaryColor, u.secondaryColor, pattern);
  fluidCol += mix(u.primaryColor, vec3<f32>(1.0), 0.5) * filaments * (2.0 * u.intensity + u.audio.x * 2.2);

  let alpha = smoothstep(0.49, 0.47, distFromCenter);
  return vec4<f32>(fluidCol, alpha);
}
`;
