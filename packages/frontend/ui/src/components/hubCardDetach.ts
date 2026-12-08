/**
 * 枢纽卡片拖到桌面的驱动注册表。实现在 `@xm/pet-drag`，未安装时卡片只保留窗口内拖到左栏。
 */
import type { XmHubItem, XmHubVipTier } from './xmHubTypes'

export const HUB_CARD_DETACH_KIND = 'xm-hub-card'

/** 可过 IPC 的卡片外观。桌面悬浮件用它还原同一张 `XmHubCard`。 */
export interface HubCardDetachPayload {
  id: string
  title: string
  subtitle?: string
  icon?: string
  path?: string
  category?: string
  vipTier?: XmHubVipTier
  tag?: string
  status?: string
  accentGradient?: string
  iconColor?: string
}

export function detachPayloadFromHubItem(item: XmHubItem): HubCardDetachPayload {
  return {
    id: item.id,
    title: item.name,
    subtitle: item.desc,
    icon: item.icon,
    path: item.path,
    category: item.category,
    vipTier: item.vipTier,
    tag: item.tag,
    status: item.status,
    accentGradient: item.accentGradient,
    iconColor: item.iconColor,
  }
}

export function hubItemFromDetachPayload(card: HubCardDetachPayload): XmHubItem {
  return {
    id: card.id,
    name: card.title,
    path: card.path || '',
    icon: card.icon || 'i-carbon-application',
    desc: card.subtitle || '',
    category: card.category || '',
    vipTier: card.vipTier,
    tag: card.tag,
    status: card.status,
    accentGradient: card.accentGradient,
    iconColor: card.iconColor,
  }
}

export type HubCardDetachState = 'docked' | 'pending' | 'detached' | 'returning'

export interface HubCardDetachBinding {
  getElement: () => HTMLElement | undefined
  getPayload: () => HubCardDetachPayload
  onClick: () => void
  /** 与唱片同一状态机：detached / returning 时原位留占位 */
  onState?: (state: HubCardDetachState) => void
}

export interface HubCardDetachHandle {
  onPointerDown: (e: PointerEvent) => void
  recall: () => void
  dispose: () => void
}

export type HubCardDetachDriver = (binding: HubCardDetachBinding) => HubCardDetachHandle

let driver: HubCardDetachDriver | null = null

export function registerHubCardDetachDriver(next: HubCardDetachDriver | null): () => void {
  driver = next
  return () => {
    if (driver === next) driver = null
  }
}

export function hubCardDetachDriver(): HubCardDetachDriver | null {
  return driver
}
