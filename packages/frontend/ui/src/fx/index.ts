/**
 * src/fx/index.ts —— 3D / WebGL 视效子路径入口（'@xmcore/ui/fx'）
 *
 * 【为什么需要这个文件】
 * 产品构建期 `@xmcore/ui` 被统一 alias 到 `packages/frontend/ui/src`，
 * 因此 `import { X } from '@xmcore/ui/fx'` 会解析为 `ui/src/fx`。
 * 这里提供 index.ts，使该子路径能自然解析（无需再维护额外 alias 规则，
 * 避免与通用 `@xmcore/ui` → `ui/src` 前缀别名产生顺序冲突）。
 *
 * 【为什么单独拆出一个入口】
 * 本入口汇聚全部依赖 three.js 的重型视效组件（Canvas 特效、远控星图、
 * 3D 法宝舞台、黑洞门、魔方媒体等）。three 在 package.json 中是
 * **可选 peer 依赖**：若这些组件挂在主入口 '@xmcore/ui' 上，Vite 会在
 * dist/index.js 顶部生成 `import * as THREE from "three"` 等静态导入，
 * 于是"只想用 Button / Input 的用户"也必须装 three 才能构建。
 *
 *   主入口 @xmcore/ui      → 纯 UI 原子件，零 three 依赖，开箱即用
 *   子路径 @xmcore/ui/fx   → 3D 视效，需自行安装 three
 *
 * 用法：import { RemoteGlobe } from '@xmcore/ui/fx'
 */
export * from '../exports/components/fx'

// ── CanvasUI：three.js 3D 几何/材质 Object 组件 ──
// 这些组件依赖 three.js（可选 peer），已从 canvasui barrel 中迁出，
// 避免把 three 静态导入带进主入口。
export { AsciiObject } from '../components/fx/canvasui/AsciiObject/AsciiObject.solid'
export { DitheredObject } from '../components/fx/canvasui/DitheredObject/DitheredObject.solid'
export { GlassObject } from '../components/fx/canvasui/GlassObject/GlassObject.solid'
export { InkObject } from '../components/fx/canvasui/InkObject/InkObject.solid'
export { LiquidObject } from '../components/fx/canvasui/LiquidObject/LiquidObject.solid'
export { ParticleObject } from '../components/fx/canvasui/ParticleObject/ParticleObject.solid'

// ── 从各子域 barrel 中迁出的 three.js 依赖组件 ──
// （它们原先分别挂在 forms / media / media-bundles 下，会把 three 静态
//   导入带进主入口，故在此统一收敛到 3D 子路径）

// Canvas 特效贴图（Button / Card 的 cyber 特效会用到）
export { CanvasEffect, type CanvasEffectProps } from '../components/CanvasEffect'

// 3D 立体魔方媒体
export {
  MediaCube3D,
  MediaCubeFace,
  RubikMediaCube,
  MediaCubeStage,
  resolveCubeFaceCovers,
  CUBE_FACE_IDS,
  type MediaCube3DProps,
  type MediaCubeFaceConfig,
  type MediaCubeFaceId,
  type RubikMediaCubeProps,
  type RubikMediaCubeHandle,
  type MediaCubeStageProps,
  type MediaCubeStageItem,
} from '../components/MediaCube3D'

// 空间影院球体
export {
  SpatialCineSphere,
  type SpatialCineSphereProps,
  type CineSphereItem,
  type SpatialHitBoxPayload,
  computeFibonacciSphereNodes,
  extractHitBoxesFromDoms,
  syncSpatialHitBoxesToRust,
  setSpatialInteractive,
  toggleDesktopSpatialOverlay,
} from '../components/SpatialCineSphere'

// 3D 媒体 bundle 聚合
export * from '../exports/components/media-bundles'

// 3D 媒体与画像组件
export {
  PersonaGalaxy3D,
  type PersonaGalaxy3DProps,
  type PersonaGalaxyData,
  type GalaxyDimensionItem,
  type GalaxyAdvice,
} from '../components/PersonaGalaxy3D'
