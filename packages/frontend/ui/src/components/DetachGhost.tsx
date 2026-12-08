/** 拖到桌面后留在原位的占位。图标与虚线框按场景开关，圆与矩形共用这一份。 */
import type { JSX } from '../utils/solidCompat'

export interface DetachGhostProps {
  /** 默认 `i-carbon-launch` */
  icon?: string
  /** 默认虚线框；照片等只要图标时关 */
  dashed?: boolean
  shape?: 'rect' | 'circle'
  /** 矩形圆角，默认 2xl；视频卡用 xl */
  radius?: 'xl' | '2xl'
  class?: string
  title?: string
  onRecall: () => void
  children?: JSX.Element
}

export function DetachGhost(props: DetachGhostProps) {
  const dashed = () => props.dashed !== false
  const circle = () => props.shape === 'circle'
  const radius = () => (circle() ? 'rounded-full' : props.radius === 'xl' ? 'rounded-xl' : 'rounded-2xl')
  return (
    <div
      class={[
        'absolute inset-0 z-20 flex items-center justify-center cursor-pointer text-[var(--brand)] transition-colors',
        radius(),
        dashed()
          ? 'border border-dashed border-[rgba(var(--brand-rgb),0.45)] bg-[rgba(var(--brand-rgb),0.06)] hover:bg-[rgba(var(--brand-rgb),0.12)] hover:border-[rgba(var(--brand-rgb),0.7)]'
          : '',
        props.class,
      ]}
      style={circle() ? { 'container-type': 'size' } : undefined}
      role="button"
      title={props.title || '已在桌面，点击收回'}
      aria-label="收回到窗口"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        props.onRecall()
      }}
      onDblClick={(e) => e.stopPropagation()}
    >
      {props.children ?? <span class={`${props.icon || 'i-carbon-launch'} ${circle() ? 'text-[max(12px,18cqi)]' : 'text-base'}`} />}
    </div>
  )
}
