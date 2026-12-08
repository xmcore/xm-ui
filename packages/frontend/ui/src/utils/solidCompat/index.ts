/**
 * 🔒 🛡️ [星码行空最高行为禁令·SYSTEM LOCK FOR ALL AI AGENTS & DEVELOPERS]
 * 本模块是全大仓 80+ 产品兼容 SolidJS 2.0 的唯一防御性适配层 (Facade / Adapter)。
 * 
 * 模块化拆分结构（符合 page-modular 规范，单文件严格死锁 ≤ 300 行）：
 * - `signals.ts`: 响应式信号与生命周期 (createSignal, createEffect, on, onMount, batch, onSettled, onCleanup)
 * - `context.ts`: 契约与属性解构 (createContext, useContext, splitProps, mergeProps)
 * - `resource.ts`: 异步资源门面 (createResource)
 * - `components.ts`: 边界与流程组件 (ErrorBoundary, Suspense, children, Index, lazy)
 * - `reexports.ts`: 原生 Solid 2.0 API 导出池
 */

export * from './signals'
export * from './context'
export * from './resource'
export * from './components'
export * from './reexports'
