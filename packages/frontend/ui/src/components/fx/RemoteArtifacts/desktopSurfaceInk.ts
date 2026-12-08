/**
 * 桌面透明叠层上的墨色。与 `OrbitRingInk` 同一套：
 * 压在不透明画面上按亮度换深墨 / 亮墨；
 * 透出壁纸时用白边加深芯，浅底和深底都看得见。
 */
export const DESKTOP_INK_DARK = 'rgba(15,23,42,0.92)'
export const DESKTOP_INK_LIGHT = 'rgba(255,255,255,0.96)'
export const DESKTOP_INK_HALO = 'rgba(255,255,255,0.96)'
export const DESKTOP_INK_CORE = 'rgba(15,23,42,0.9)'
export const DESKTOP_INK_LUM_SPLIT = 0.58

/** 像素不透明时的墨；透明（壁纸）返回 null，调用方改画双描边 */
export function inkForOpaquePixel(r: number, g: number, b: number, a: number): string | null {
  if (a < 28) return null
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return lum > DESKTOP_INK_LUM_SPLIT ? DESKTOP_INK_DARK : DESKTOP_INK_LIGHT
}

/**
 * 四向实色白边。浅底上白边消失，只剩深芯；深底上深芯消失，白边把形状留住。
 * 不用模糊投影：黑壁纸上会糊成一团。
 */
function desktopHaloFilter(px: number): string {
  const c = DESKTOP_INK_HALO
  return [
    `drop-shadow(${px}px 0 0 ${c})`,
    `drop-shadow(-${px}px 0 0 ${c})`,
    `drop-shadow(0 ${px}px 0 ${c})`,
    `drop-shadow(0 -${px}px 0 ${c})`,
  ].join(' ')
}

/**
 * 蒙版图标上这组滤镜会被 mask 裁掉，白边看不见。
 * 切歌键改走 `DesktopInkIcon`（白底字形 + 深芯）。
 */
export const DESKTOP_INK_ICON_STYLE = {
  color: DESKTOP_INK_CORE,
  filter: desktopHaloFilter(1),
}

/** 时间数字是真字形，白晕能描出来 */
export const DESKTOP_INK_TEXT_STYLE = {
  color: DESKTOP_INK_CORE,
  'text-shadow': `0 0 1px ${DESKTOP_INK_HALO}, 0 0 2px ${DESKTOP_INK_HALO}`,
}

export const DESKTOP_INK_STROKE_FILTER =
  `drop-shadow(0 0 1px ${DESKTOP_INK_HALO}) drop-shadow(0 0 1.5px ${DESKTOP_INK_HALO})`
