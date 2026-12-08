/**
 * utils.d.ts —— @xmcore/ui 工具函数、商业授权与返佣推广声明（由 index.d.ts 拆分而来）
 */

import type { JSX } from 'solid-js'

export declare const toast: {
  success(message: string, description?: string): void
  error(message: string, description?: string): void
  warning(message: string, description?: string): void
  info(message: string, description?: string): void
  loading(message: string): () => void
}

export declare function copyToClipboard(text: string): Promise<boolean>
export declare function setThemeColor(color: string): void
export declare function openExternalUrl(url: string): void
export declare function useSafeNavigate(): (path: string) => void
export declare function useMobile(defaultWidth?: number): () => boolean

/** 商业授权 */
export interface XmUiLicenseOptions {
  apiKey: string
  productKey?: string
}
export declare function initLicense(options: XmUiLicenseOptions): Promise<any>
export declare function refreshLicense(): Promise<any>
export declare function resetLicense(): void
export declare const hasProAccess: () => boolean
export declare const ProGate: (props: {
  productKey: string
  feature?: string
  onUpgrade?: () => void | Promise<void>
  fallback?: JSX.Element
  children: JSX.Element
  [key: string]: any
}) => JSX.Element

/** 返佣推广 */
export declare function capturePromoCode(): string | null
export declare function loadPromoCode(): string | null
export declare function clearPromoCode(): void
export declare function withPromoCode(url: string): string
