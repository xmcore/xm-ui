/**
 * 全局通用 UI 零件聚合出口 (遵照 page-modular.md 同名收束规范)
 * 由 forms, maps, data, feedback, media, fx 六大子域模块汇聚总装
 */

export * from './forms'
export * from './maps'
export * from './data'
export * from './feedback'
export * from './media'
export * from './siteHosting'
export * from './socialPrank'
export * from '../clusterAudioGuardianPub'
export * from './playerControl'
export * from './ambientPlayback'
export * from './forge'
export * from './commerce'
// 【发布边界】./fx 汇聚全部 three.js 3D 视效组件（Canvas 特效 / 远程星图 /
// 3D 法宝舞台 / 黑洞门 / 魔方等）。three 是**可选** peer 依赖：
// 一旦从公开主入口静态导出，Vite 会在 dist/index.js 顶部生成
// `import * as THREE from "three"` 等 11 条顶层静态导入，
// 导致"只想用 Button 的用户"也必须安装 three 才能构建。
// 因此 fx 已拆到独立子路径入口 '@xmcore/ui/fx'，主入口保持轻量。

export * from '../../components/Whiteboard'
export * from '../../components/Poker'
export * from '../../components/Envelope'
export * from '../../components/Translate'
export {
  CulturalLogoCanvas,
  type CulturalLogoCanvasProps,
  type CulturalLogoPolarMode,
} from '../../components/CulturalLogoCanvas'
export {
  BrandMockupPreview,
  type BrandMockupPreviewProps,
  type MockupSceneType,
} from '../../components/BrandMockupPreview'
export {
  MobileSectionGroup,
  MobileSettingRow,
  type MobileSectionGroupProps,
  type MobileSettingRowProps,
} from '../../layout/MobileSectionGroup'

// 明确 Switch 命名导出以消除与 solidCompat 原生 Switch 的通配符命名空间歧义
export { Switch, Toggle, FormSwitch, type SwitchProps } from './forms'

/**
 * @deprecated [SolidJS 2.0 规范化治理-过渡期兼容]
 * 官方响应式原语请严格遵照 AGENTS.md 准则 21 从 'solid-js' 或 'solid-js/web' 官方包导入；
 * 兼容层子路径可通过 '@xmcore/ui/compat' 显式引入。本顶级通配符重导出将在产品全量迁移后彻底切断。
 */
export * from '../../utils/solidCompat'
