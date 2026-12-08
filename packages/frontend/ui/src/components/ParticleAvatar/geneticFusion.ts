/**
 * geneticFusion.ts — 动容视界「生命体基因融合器」(Genetic Cross-Synthesis Engine)
 * 支持双亲本基因重组、色彩环向球面插值、动力学性状交叉遗传与量子突变
 */
import type {
  AvatarConfig,
  AvatarTheme,
  ParticleShape,
  MotionPattern,
  TotemStyle,
  ShaderPreset,
} from './types';

export interface FusionOptions {
  /** 母本与父本配比权重 (0.0=纯母本A, 1.0=纯父本B, 默认0.5) */
  ratio?: number;
  /** 基因突变概率 (0.0~0.5, 默认0.1) */
  mutationRate?: number;
  /** 自定义融合代数种子 */
  customSeed?: string;
}

export interface CompatibilityResult {
  compatibility: number; // 0 ~ 100
  affinityLabel: string;
  harmonyFactor: number;
}

const SHAPES_POOL: ParticleShape[] = [
  'star', 'diamond', 'ring', 'triangle', 'bubble', 'meteor', 'pixel', 'leaf', 'circle',
];

const MOTIONS_POOL: MotionPattern[] = [
  'spiral', 'lissajous', 'wave', 'vortex', 'fountain', 'rose', 'chaos', 'orbit',
];

const TOTEMS_POOL: TotemStyle[] = [
  'gem', 'star', 'yin_yang', 'singularity', 'crosshair', 'lotus',
];

const SHADERS_POOL: ShaderPreset[] = [
  'liquid_chrome', 'gravitational_singularity', 'navier_stokes_fluid', 'holographic_dispersion',
];

const THEMES_POOL: AvatarTheme[] = [
  'cyber', 'cosmic', 'blackhole', 'aurora', 'quantum', 'prism', 'matrix', 'nebula', 'koi', 'zen',
];

// 辅助：Hex 转 HSL
function hexToHsl(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return [h, s, l];
}

// 辅助：HSL 转 Hex
function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }

  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// 色彩球向插值 (环状角度最短路径插值)
function interpolateColor(c1: string, c2: string, ratio: number, mutate = false): string {
  const [h1, s1, l1] = hexToHsl(c1);
  const [h2, s2, l2] = hexToHsl(c2);

  let dHue = h2 - h1;
  if (dHue > 180) dHue -= 360;
  if (dHue < -180) dHue += 360;

  let h = (h1 + dHue * ratio + 360) % 360;
  let s = s1 + (s2 - s1) * ratio;
  const l = l1 + (l2 - l1) * ratio;

  if (mutate) {
    h = (h + (Math.random() > 0.5 ? 45 : -45) + (Math.random() - 0.5) * 30 + 360) % 360;
    s = Math.min(1.0, Math.max(0.4, s + (Math.random() - 0.5) * 0.3));
  }

  return hslToHex(h, s, l);
}

function blendNum(a = 1.0, b = 1.0, ratio: number, jitter = 0): number {
  const val = a + (b - a) * ratio;
  return Number((val + (Math.random() - 0.5) * jitter).toFixed(2));
}

/**
 * 计算母本与父本之间的基因亲和度与相干共振指数
 */
export function calculateGeneticCompatibility(
  parentA: AvatarConfig,
  parentB: AvatarConfig
): CompatibilityResult {
  const [h1] = hexToHsl(parentA.primaryColor || '#1296DB');
  const [h2] = hexToHsl(parentB.primaryColor || '#8b5cf6');
  const dHue = Math.min(Math.abs(h1 - h2), 360 - Math.abs(h1 - h2));

  // 互补色 (180°) 或同色系 (0°~30°) 均具备高亲和共振
  const colorResonance = dHue > 150 ? 95 : dHue < 40 ? 92 : 80 - Math.abs(dHue - 90) * 0.2;
  const speedMatch = 100 - Math.abs((parentA.speed || 1.0) - (parentB.speed || 1.0)) * 20;
  const compatibility = Math.min(99.5, Math.max(68.0, Number(((colorResonance * 0.6 + speedMatch * 0.4)).toFixed(1))));

  let affinityLabel = '相干共鸣 · 稳态';
  if (compatibility >= 93) affinityLabel = '超弦交感 · 巅峰契合';
  else if (compatibility >= 85) affinityLabel = '量子纠缠 · 高阶共生';
  else if (compatibility >= 75) affinityLabel = '异质裂变 · 碰撞进化';

  return {
    compatibility,
    affinityLabel,
    harmonyFactor: compatibility / 100,
  };
}

/**
 * 执行双亲本生命体基因杂交融合，生成具有完整谱系遗传的新一代生命体
 */
export function fuseAvatarGenes(
  parentA: AvatarConfig,
  parentB: AvatarConfig,
  options: FusionOptions = {}
): AvatarConfig {
  const ratio = Math.max(0, Math.min(1, options.ratio ?? 0.5));
  const mutationRate = Math.max(0, Math.min(0.5, options.mutationRate ?? 0.12));
  const isMutated = Math.random() < mutationRate;

  // 1. 诞生谱系特征码与 Seed
  const seedPrefix = options.customSeed || `fusion_${Date.now().toString(36)}`;
  const aSeed = String(parentA.seed || parentA.id || 'sdA');
  const bSeed = String(parentB.seed || parentB.id || 'sdB');
  const seed = `${seedPrefix}_${aSeed.slice(0, 4)}x${bSeed.slice(0, 4)}`;

  // 2. 双亲色彩球面环形交融
  const primaryColor = interpolateColor(
    parentA.primaryColor || '#1296DB',
    parentB.primaryColor || '#8b5cf6',
    ratio,
    isMutated
  );
  const secondaryColor = interpolateColor(
    parentA.secondaryColor || '#38bdf8',
    parentB.secondaryColor || '#ec4899',
    ratio,
    isMutated
  );

  // 3. 动力学与物理数值融合
  const particleSize = Math.max(1.0, blendNum(parentA.particleSize ?? 2.5, parentB.particleSize ?? 2.5, ratio, isMutated ? 0.6 : 0));
  const tiltAngle = Math.round(blendNum(parentA.tiltAngle ?? 0, parentB.tiltAngle ?? 0, ratio, isMutated ? 15 : 0));
  const speed = Math.max(0.4, blendNum(parentA.speed ?? 1.0, parentB.speed ?? 1.0, ratio, isMutated ? 0.3 : 0));
  const particleCount = Math.round(blendNum(parentA.particleCount ?? 140, parentB.particleCount ?? 140, ratio, isMutated ? 25 : 0));
  const glowIntensity = Math.round(blendNum(parentA.glowIntensity ?? 10, parentB.glowIntensity ?? 10, ratio, isMutated ? 3 : 0));
  const shaderIntensity = Math.max(0.5, blendNum(parentA.shaderIntensity ?? 1.0, parentB.shaderIntensity ?? 1.0, ratio, isMutated ? 0.4 : 0));
  const shaderDistortion = Math.max(0.5, blendNum(parentA.shaderDistortion ?? 1.0, parentB.shaderDistortion ?? 1.0, ratio, isMutated ? 0.3 : 0));
  const beatSensitivity = Math.max(0.5, blendNum(parentA.beatSensitivity ?? 1.0, parentB.beatSensitivity ?? 1.0, ratio, 0));

  // 4. 性状离散特征遗传 (Shader / Shape / Motion / Totem)
  const pickTrait = <T>(traitA: T | undefined, traitB: T | undefined, pool: T[]): T => {
    if (isMutated && Math.random() < 0.45) {
      return pool[Math.floor(Math.random() * pool.length)];
    }
    const chosen = Math.random() < ratio ? traitB : traitA;
    return chosen ?? pool[0];
  };

  const shaderPreset = pickTrait(parentA.shaderPreset, parentB.shaderPreset, SHADERS_POOL);
  const particleShape = pickTrait(parentA.particleShape, parentB.particleShape, SHAPES_POOL);
  const motionPattern = pickTrait(parentA.motionPattern, parentB.motionPattern, MOTIONS_POOL);
  const totemStyle = pickTrait(parentA.totemStyle, parentB.totemStyle, TOTEMS_POOL);
  const theme = pickTrait(parentA.theme, parentB.theme, THEMES_POOL);

  // 5. 3D 行星星环遗传
  const showOrbit = isMutated ? true : (Math.random() < ratio ? parentB.showOrbit : parentA.showOrbit) ?? false;
  const nameA = (parentA.name || '母本').replace(/ · .*/, '');
  const nameB = (parentB.name || '父本').replace(/ · .*/, '');
  const hybridName = `${nameA}${nameB} · 基因共生体`;
  const orbitText = `✦ 谱系共生 · ${nameA} × ${nameB} ✦`;

  const curGen = Math.max(parentA.generation || 1, parentB.generation || 1) + 1;

  return {
    id: `avatar-fused-${Date.now().toString(36)}`,
    name: hybridName,
    theme,
    seed,
    particleCount,
    speed,
    primaryColor,
    secondaryColor,
    glowIntensity,
    interactive: true,
    isVip: true,
    description: `由 [${parentA.name}] 与 [${parentB.name}] 经过量子退火基因杂交孵化，呈现高阶相干能量场。`,
    moodQuote: isMutated ? '【量子突变触发】破界跃迁，双亲基因发生超弦重组！' : '双生共振，生命体基因谱系持续进化。',
    particleShape,
    motionPattern,
    particleSize,
    tiltAngle,
    totemStyle,
    showOrbit,
    orbitText,
    shaderPreset,
    shaderEngine: 'auto',
    shaderIntensity,
    shaderDistortion,
    audioReactive: parentA.audioReactive !== false || parentB.audioReactive !== false,
    beatSensitivity,
    generation: curGen,
    parents: [parentA.id || parentA.name, parentB.id || parentB.name],
    mutationFactor: isMutated ? 0.35 : 0.05,
  };
}

/**
 * 对现有生命体施加单体量子放射线突变 (Instant Radical Mutate)
 */
export function mutateAvatar(base: AvatarConfig, mutationStrength = 0.35): AvatarConfig {
  const dummyParent: AvatarConfig = {
    ...base,
    seed: `mut_${Date.now().toString(36)}`,
    primaryColor: hslToHex(Math.random() * 360, 0.85, 0.55),
    secondaryColor: hslToHex(Math.random() * 360, 0.9, 0.6),
    shaderPreset: SHADERS_POOL[Math.floor(Math.random() * SHADERS_POOL.length)],
    particleShape: SHAPES_POOL[Math.floor(Math.random() * SHAPES_POOL.length)],
    motionPattern: MOTIONS_POOL[Math.floor(Math.random() * MOTIONS_POOL.length)],
  };
  return fuseAvatarGenes(base, dummyParent, {
    ratio: mutationStrength,
    mutationRate: 0.5,
  });
}
