/**
 * MicroPageRenderer/types.ts — 轻量移动端微页面渲染器类型定义
 */
export type MicroContentType =
  | 'url_redirect'
  | 'article'
  | 'gallery'
  | 'file'
  | 'netdisk'
  | 'vcard'
  | 'wifi'

export interface MicroPagePayload {
  type: MicroContentType
  url?: string
  content?: string
  images?: string[]
  fileName?: string
  fileSize?: string
  panUrl?: string
  panCode?: string
  name?: string
  phone?: string
  email?: string
  company?: string
  title?: string
  ssid?: string
  password?: string
}

export interface MicroPageRendererProps {
  title: string
  description?: string
  payload: MicroPagePayload
  authorName?: string
  createdAt?: string | number
  onActionClick?: (action: string) => void
  class?: string
}
