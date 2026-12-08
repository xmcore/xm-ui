import { DESKTOP_INK_CORE, DESKTOP_INK_HALO } from './desktopSurfaceInk'

/**
 * 桌面壁纸上的切歌图标。
 * 蒙版图标的 drop-shadow 会先被 mask 裁掉，白边出不来，深底上就只剩一块黑。
 * 放大一圈白字形垫在深芯下面，浅壁纸看见深芯，深壁纸看见白边，和进度条同一套。
 */
export function DesktopInkIcon(props: { iconClass: string }) {
  const glyph = () => props.iconClass
  return (
    <span class="relative inline-flex items-center justify-center">
      <span
        class={['absolute left-1/2 top-1/2', glyph()]}
        style={{ color: DESKTOP_INK_HALO, transform: 'translate(-50%, -50%) scale(1.45)' }}
      />
      <span class={['relative', glyph()]} style={{ color: DESKTOP_INK_CORE }} />
    </span>
  )
}
