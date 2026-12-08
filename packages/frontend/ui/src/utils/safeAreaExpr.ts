/**
 * 统一底部安全区 CSS 表达式：
 * 1. 取原生 env(safe-area-inset-bottom, 0px) 与 Android 沉浸式兜底 --xm-safe-bottom-fallback 的最大值；
 * 2. 叠加可选的浮层额外底部避让变量 --xm-overlay-safe-bottom（默认 0px）。
 */
export const SAFE_AREA_BOTTOM_EXPR =
  'calc(max(env(safe-area-inset-bottom, 0px), var(--xm-safe-bottom-fallback, 0px)) + var(--xm-overlay-safe-bottom, 0px))';

/** 将基础内边距与底部安全区合并为标准 CSS calc 表达式 */
export function withBottomSafeArea(basePadding = '0.75rem'): string {
  return `calc(${basePadding} + ${SAFE_AREA_BOTTOM_EXPR})`;
}
