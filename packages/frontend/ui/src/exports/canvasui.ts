/**
 * @file canvasui.ts
 * @description 全量导出 Canvas UI 高维视觉着色器动效组件 (SolidJS 2.0 原生构建)
 * 遵循单文件 ≤ 300 行死锁红线与无假数据铁律。
 */

export { FlameWrap, type FlameWrapProps } from '../components/fx/canvasui/FlameWrap/FlameWrap.solid';
export { Laser, type LaserProps } from '../components/fx/canvasui/Laser/Laser.solid';
export { Peel, type PeelProps } from '../components/fx/canvasui/Peel/Peel.solid';
export { Shatter, type ShatterProps } from '../components/fx/canvasui/Shatter/Shatter.solid';
export { Liquid, type LiquidProps } from '../components/fx/canvasui/Liquid/Liquid.solid';
export { HexFloat, type HexFloatProps } from '../components/fx/canvasui/HexFloat/HexFloat.solid';
export { Cloth, type ClothProps } from '../components/fx/canvasui/Cloth/Cloth.solid';
export { Bend, type BendProps } from '../components/fx/canvasui/Bend/Bend.solid';
export { Bubble, type BubbleProps } from '../components/fx/canvasui/Bubble/Bubble.solid';
export { Frost, type FrostProps } from '../components/fx/canvasui/Frost/Frost.solid';
export { Droplets, type DropletsProps } from '../components/fx/canvasui/Droplets/Droplets.solid';
export { Glitch, type GlitchProps } from '../components/fx/canvasui/Glitch/Glitch.solid';
export { ParticleReveal, type ParticleRevealProps } from '../components/fx/canvasui/ParticleReveal/ParticleReveal.solid';
export { ParticleScroll, type ParticleScrollProps } from '../components/fx/canvasui/ParticleScroll/ParticleScroll.solid';
export { DecryptReveal, type DecryptRevealProps } from '../components/fx/canvasui/DecryptReveal/DecryptReveal.solid';
export { RetroDither, type RetroDitherProps } from '../components/fx/canvasui/RetroDither/RetroDither.solid';
export { Ripple, type RippleProps } from '../components/fx/canvasui/Ripple/Ripple.solid';
export { ForceField, type ForceFieldProps } from '../components/fx/canvasui/ForceField/ForceField.solid';
export { Clouds, type CloudsProps } from '../components/fx/canvasui/Clouds/Clouds.solid';
export { Displacement, type DisplacementProps } from '../components/fx/canvasui/Displacement/Displacement.solid';
export { Glass, type GlassProps } from '../components/fx/canvasui/Glass/Glass.solid';
export { GlyphRain, type GlyphRainProps } from '../components/fx/canvasui/GlyphRain/GlyphRain.solid';
export { Grid, type GridProps } from '../components/fx/canvasui/Grid/Grid.solid';
export { Magnify, type MagnifyProps } from '../components/fx/canvasui/Magnify/Magnify.solid';
export { VHS, type VHSProps } from '../components/fx/canvasui/VHS/VHS.solid';
export { Asciify, type AsciifyProps } from '../components/fx/canvasui/Asciify/Asciify.solid';
export { AsciiSweep, type AsciiSweepProps } from '../components/fx/canvasui/AsciiSweep/AsciiSweep.solid';
export { Blaze, type BlazeProps } from '../components/fx/canvasui/Blaze/Blaze.solid';
export { Canvas, type CanvasProps } from '../components/fx/canvasui/Canvas/Canvas.solid';
export {
  ShaderStageBadge,
  LazyShaderStage,
  type ShaderStageBadgeProps,
  type LazyShaderStageProps,
} from '../components/fx/canvasui/ShaderStagePlaceholder';

// 3D 几何与材质 Object 组件
// 【注意】下列 6 个 *Object 组件依赖 three.js（可选 peer），
// 已移入独立子路径入口 '@xmcore/ui/fx'，避免把 three 静态导入带进主入口
// @xmcore/ui（否则未安装 three 的用户连 Button 都无法构建）。
//   AsciiObject / DitheredObject / GlassObject / InkObject / LiquidObject / ParticleObject

// 量子引力粒子场与 3D 环形光轨轮盘 (流光转码与高能视觉工坊)
export {
  QuantumStreamStage,
  type QuantumStreamStageProps,
  ParticleOrbitWheel,
  type ParticleOrbitWheelProps,
  type OrbitFormatItem,
  type QuantumStreamMode,
  type QuantumStreamOptions,
} from '../components/fx/canvasui/QuantumStream';

// 奇点引力与维度折叠压缩舞台 (智能无损压缩与微缩视觉工坊)
export {
  DimensionFoldStage,
  type DimensionFoldStageProps,
  DimensionFoldEngine,
  type DimensionFoldMode,
  type DimensionFoldOptions,
  type CompressOptionMode,
} from '../components/fx/canvasui/DimensionFold';

// 时空星盘无损秒剪舞台 (双刃磁吸起止点与 60FPS 极坐标粒子流光)
export {
  ChronoDialStage,
  type ChronoDialStageProps,
  ChronoFilmstripRing,
  type ChronoFilmstripRingProps,
  type RingFilmstripFrame,
  ChronoDialEngine,
  type ChronoDialMode,
  type ChronoDialOptions,
} from '../components/fx/canvasui/ChronoDial';

// 星舰全息驾驶舱视界与专业四角 HUD 仪器矩阵 (六边形晶格/引力透镜弯曲/变形光束)
export {
  QuantumCockpitBackdrop,
  type QuantumCockpitBackdropProps,
  HoloTelemetryHUD,
  type HoloTelemetryHUDProps,
  QuantumCockpitEngine,
  type CockpitTheme,
  type CockpitVariant,
  type QuantumCockpitOptions,
} from '../components/fx/canvasui/QuantumCockpit';

// 柔性发光水冷光纤与透明水晶微拟物下载矩阵 (全息光流/橡胶导管/水晶玻璃珠)
export {
  FluidFiberDownload,
  type FluidFiberDownloadProps,
  type DownloadTaskItem,
  DEMO_DOWNLOAD_TASKS,
  detectTaskFileType,
  renderTaskThumbnailPreview,
} from '../components/FluidFiberDownload';
