/**
 * 桌面安装包瘦包策略（P0）：发版构建默认不把大体积 UI 媒资打进 dist。
 * 运行时从 CDN / xm-oss manifest 拉取；本地 eager 仅当 VITE_BUNDLE_RUNTIME_MEDIA=true（离线开发）。
 */

const CDN_ROOT =
  (typeof import.meta !== 'undefined' &&
    (import.meta as ImportMeta & { env?: Record<string, string> }).env?.VITE_RUNTIME_MEDIA_CDN) ||
  'https://xmcore.top/static/runtime-assets/v1'

export function bundleRuntimeMedia(): boolean {
  const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env
  return env?.VITE_BUNDLE_RUNTIME_MEDIA === 'true'
}

/** 云端静态路径，如 `canvas-ui/ripple.webm`、`textures/planets/earth/earth_atmos_2048.jpg` */
export function runtimeMediaPublicUrl(relativePath: string): string {
  const root = CDN_ROOT.replace(/\/$/, '')
  const path = relativePath.replace(/^\/+/, '')
  return `${root}/${path}`
}