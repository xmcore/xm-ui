/**
 * Flagship Shader 2: Gravitational Singularity (引力奇点 · 旋转黑洞)
 * General Relativistic Gravitational Lensing + Doppler Shifted Accretion Disk + Photon Sphere
 */
import { COMMON_GLSL_HELPERS } from './commonGlsl';

export const GRAVITATIONAL_SINGULARITY_GLSL = `
${COMMON_GLSL_HELPERS}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
  
  float tiltRad = radians(u_tilt);
  uv = rot2D(tiltRad) * uv;
  
  // 🎵 Phase 2: 引力波冲击波折射
  uv = applyShockwave(uv, u_shockwave);
  
  float distFromCenter = length(uv);
  if (distFromCenter > 0.49) {
    discard;
  }
  
  // 鼠标交互与动量位移
  vec2 mouseNorm = (u_mouse.xy / u_resolution - 0.5);
  mouseNorm.y = -mouseNorm.y;
  vec2 center = mouseNorm * 0.25 + u_velocity * 0.25;
  vec2 p = uv - center;
  float r = length(p);
  
  // 史瓦西半径与光子球层 (受音频 Bass 脉冲膨胀)
  float rs = (0.11 + u_audio.x * 0.04 + u_audio.w * 0.03) * u_distortion;
  float rPhoton = rs * 1.5;
  
  vec3 col = vec3(0.01, 0.015, 0.025);
  
  if (r < rs) {
    // 纯黑事件视界 (Event Horizon)
    col = vec3(0.001, 0.002, 0.005);
  } else {
    // 爱因斯坦引力透镜偏折角 (Light Deflection)
    float deflection = rs / (r - rs * 0.7);
    vec2 bentP = p * (1.0 + deflection * 0.45);
    float bentR = length(bentP);
    
    // 吸积盘极坐标旋转角度
    float angle = atan(bentP.y, bentP.x);
    float diskSpeed = (u_time * 1.2 + u_audio.y * 1.2) * u_speed;
    float spiral = angle + 4.5 / (bentR + 0.08) - diskSpeed;
    
    // 相对论多普勒频移：迎面接近侧极亮且偏蓝/紫，背离侧红移变暗
    float doppler = 1.0 + 0.65 * sin(angle - 0.4 + u_audio.z * 0.5);
    
    // 吸积盘高能等离子湍流 FBM 噪声
    vec2 noiseCoord = vec2(bentR * 8.0, spiral * 2.0);
    float turbulence = fbm(noiseCoord);
    
    // 吸积盘几何径向衰减分布
    float diskInner = smoothstep(rs, rPhoton * 1.2, bentR);
    float diskOuter = smoothstep(0.48, rPhoton * 1.4, bentR);
    float diskIntensity = diskInner * diskOuter * turbulence * doppler;
    
    // 渐变色彩合成：主色调吸积盘 + 辅色调炽热内环
    vec3 diskCol = mix(u_primaryColor, u_secondaryColor, turbulence * 0.8 + 0.2);
    diskCol *= (diskIntensity * (3.5 * u_intensity + u_audio.x * 2.5));
    
    // 光子球层极强环形灼目辉光 (Photon Ring)
    float photonGlow = 0.003 / (abs(r - rPhoton) + 0.008);
    photonGlow *= (1.0 + u_audio.w * 1.8 + u_audio.x * 0.6);
    vec3 photonCol = mix(vec3(1.0, 0.95, 0.8), u_primaryColor, 0.4) * photonGlow * 1.8 * u_intensity;
    
    col += diskCol + photonCol;
  }
  
  // 外层空间引力晕染
  float outerGlow = exp(-r * 4.5) * (0.35 * u_intensity + u_audio.x * 0.2);
  col += mix(u_primaryColor, u_secondaryColor, 0.5) * outerGlow;
  
  float alpha = smoothstep(0.49, 0.47, distFromCenter);
  gl_FragColor = vec4(col, alpha);
}
`;

export const GRAVITATIONAL_SINGULARITY_WGSL = `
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

  let r = length(uv);
  let rs = (0.11 + u.audio.x * 0.04 + u.audio.w * 0.03) * u.distortion;
  let rPhoton = rs * 1.5;

  var col = vec3<f32>(0.01, 0.015, 0.025);

  if (r < rs) {
    col = vec3<f32>(0.001, 0.002, 0.005);
  } else {
    let deflection = rs / (r - rs * 0.7);
    let bentP = uv * (1.0 + deflection * 0.45);
    let bentR = length(bentP);
    let angle = atan2(bentP.y, bentP.x);
    let diskSpeed = (u.time * 1.2 + u.audio.y * 1.2) * u.speed;
    let spiral = angle + 4.5 / (bentR + 0.08) - diskSpeed;
    let doppler = 1.0 + 0.65 * sin(angle - 0.4 + u.audio.z * 0.5);

    let diskInner = smoothstep(rs, rPhoton * 1.2, bentR);
    let diskOuter = smoothstep(0.48, rPhoton * 1.4, bentR);
    let plasma = sin(spiral * 6.0) * 0.5 + 0.5;
    let diskIntensity = diskInner * diskOuter * plasma * doppler;

    var diskCol = mix(u.primaryColor, u.secondaryColor, plasma * 0.8 + 0.2);
    diskCol *= (diskIntensity * (3.5 * u.intensity + u.audio.x * 2.5));

    var photonGlow = 0.003 / (abs(r - rPhoton) + 0.008);
    photonGlow *= (1.0 + u.audio.w * 1.8 + u.audio.x * 0.6);
    let photonCol = mix(vec3<f32>(1.0, 0.95, 0.8), u.primaryColor, 0.4) * photonGlow * 1.8 * u.intensity;

    col += diskCol + photonCol;
  }

  let outerGlow = exp(-r * 4.5) * (0.35 * u.intensity + u.audio.x * 0.2);
  col += mix(u.primaryColor, u.secondaryColor, 0.5) * outerGlow;

  let alpha = smoothstep(0.49, 0.47, distFromCenter);
  return vec4<f32>(col, alpha);
}
`;
