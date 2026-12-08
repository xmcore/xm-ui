/**
 * 千里眼视觉规格 — 首页 3D、品牌 Logo SVG、烘焙截图 **同一套参数**。
 * 改这里后请执行：`pnpm --filter xm-remote-frontend logo:sync`（及可选 WebGL 烘焙）。
 */
export const EYE_VISUAL_SPEC = {
  brandDefault: '#9333EA',
  globe: {
    color: 0x0c0c18,
    metalness: 0.18,
    roughness: 0.42,
    radius: 1.25,
    envMapIntensity: 0.85,
    clearcoat: 0.82,
    clearcoatRoughness: 0.14,
  },
  cornea: { scale: 1.014, transmission: 0.94, thickness: 0.18, ior: 1.336 },
  gold: { color: 0xd9a441, metalness: 1, roughness: 0.25, emissiveIntensity: 0.25 },
  iris: { radius: 0.92, pupilRadius: 0.4, sharpDefault: 0.4 },
  ringRadii: [1.5, 1.72, 1.95] as const,
  ringTube: [0.028, 0.032, 0.036] as const,
  glow: { scale: 2.6, opacity: 0.32 },
  /** 正视图标画布（与 shell 满幅闸门外接矩形 ≥75% 对齐） */
  logo: {
    size: 1024,
    globeR: 392,
    irisR: 288,
    pupilR: 126,
    rings: [
      { rx: 468, ry: 158, rot: -24, w: 15, opacity: 0.92 },
      { rx: 498, ry: 132, rot: 16, w: 13, opacity: 0.88 },
      { rx: 528, ry: 108, rot: -6, w: 11, opacity: 0.84 },
    ],
  },
} as const

export function hexToCss(hex: number): string {
  return `#${hex.toString(16).padStart(6, '0')}`
}