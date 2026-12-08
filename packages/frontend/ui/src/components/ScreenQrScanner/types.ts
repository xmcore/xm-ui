/**
 * @xmcore/ui 桌面端透明扫码取景器类型定义
 * 严格死锁单文件 ≤ 300 行红线 (铁律 35)
 */

export interface ScreenQrScannerProps {
  /** 是否激活透明扫码模式 */
  open: boolean
  /** 关闭或取消扫码回调 */
  onClose: () => void
  /** 识别成功回调，返回二维码解码内容 (如微信登录授权 URL) */
  onSuccess: (content: string) => void
  /** 取景器宽度 (默认 280px) */
  size?: number
  /** 自定义品牌色 (默认继承 var(--brand, #07c160)) */
  brandColor?: string
  /** 扫码提示主文案 */
  hint?: string
  /** 探测轮询间隔 (毫秒，默认 200ms) */
  intervalMs?: number
}

export interface ViewfinderBounds {
  screenX: number
  screenY: number
  width: number
  height: number
}
