/**
 * 标准 Wi-Fi 二维码协议工具（wifiQr.ts）
 *
 * 生成兼容 iOS 原生相机与 Android 系统的标准 Wi-Fi QR Payload：
 * WIFI:T:<WPA|WEP|nopass>;S:<SSID>;P:<PASSWORD>;H:<true|false>;;
 */

export type WifiQrEncryption = 'WPA' | 'WEP' | 'nopass'

export interface WifiQrOptions {
  ssid: string
  password?: string
  encryption?: WifiQrEncryption
  hidden?: boolean
}

export interface WifiValidationResult {
  valid: boolean
  error?: string
}

/** 按 ZXing / iOS 标准转义 `\`, `;`, `,`, `:` */
export function escapeWifiQrField(value: string): string {
  return value.replace(/([\\;,:"])/g, (ch) => (ch === '"' ? '\\"' : `\\${ch}`))
}

/** 校验 Wi-Fi 热点参数合法性 */
export function validateWifiCredentials(options: WifiQrOptions): WifiValidationResult {
  const ssid = (options.ssid ?? '').trim()
  if (!ssid) {
    return { valid: false, error: '热点名称 (SSID) 不能为空' }
  }
  const encoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null
  const byteLen = encoder ? encoder.encode(options.ssid).length : options.ssid.length
  if (byteLen > 32) {
    return { valid: false, error: '热点名称 (SSID) 长度不能超过 32 字节' }
  }

  const encryption = options.encryption ?? 'WPA'
  const password = options.password ?? ''

  if (encryption === 'WPA') {
    if (password.length < 8 || password.length > 63) {
      return { valid: false, error: 'WPA/WPA2 密码长度需在 8 到 63 个字符之间' }
    }
  } else if (encryption === 'WEP') {
    const len = password.length
    if (len !== 5 && len !== 13 && len !== 10 && len !== 26) {
      return { valid: false, error: 'WEP 密钥需为 5/13 位 ASCII 或 10/26 位十六进制' }
    }
  }

  return { valid: true }
}

/** 生成标准 Wi-Fi 二维码 Payload */
export function buildWifiQrPayload(options: WifiQrOptions): string {
  const encryption = options.encryption ?? 'WPA'
  const ssid = escapeWifiQrField(options.ssid ?? '')
  const hidden = options.hidden ? 'true' : 'false'

  if (encryption === 'nopass') {
    return `WIFI:T:nopass;S:${ssid};P:;H:${hidden};;`
  }

  const password = escapeWifiQrField(options.password ?? '')
  return `WIFI:T:${encryption};S:${ssid};P:${password};H:${hidden};;`
}
