/**
 * 长按拖到桌面的抬起标准，与 `.vinyl-disc-wrapper.is-detach-armed` 同一比例。
 * DOM 视觉件写 `scale`，WebGL 法宝在网格上乘同一系数，避免各产品各写一个弹起幅度。
 */
export const DETACH_LIFT_SCALE = 1.06
