/**
 * 由 eyeVisualSpec 生成 1024 品牌 Logo SVG（侧栏 / ShellBar / tauri icon 源图）。
 * 与首页 EyePart 正视构图一致；**像素级**请用 captureEyeLogoPng 同引擎烘焙。
 */
import { EYE_VISUAL_SPEC, hexToCss } from './eyeVisualSpec'

export function buildEyeLogoSvg(brandHex = EYE_VISUAL_SPEC.brandDefault): string {
  const L = EYE_VISUAL_SPEC.logo
  const globe = hexToCss(EYE_VISUAL_SPEC.globe.color)

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.size} ${L.size}" fill="none" width="100%" height="100%">
  <defs>
    <radialGradient id="eyeGlobe" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#35354a"/>
      <stop offset="42%" stop-color="#18182a"/>
      <stop offset="100%" stop-color="${globe}"/>
    </radialGradient>
    <radialGradient id="eyeGlobeShine" cx="62%" cy="38%" r="22%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="eyeIris" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${brandHex}" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="${brandHex}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#1a0a28" stop-opacity="0.9"/>
    </radialGradient>
    <radialGradient id="eyeBrandGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${brandHex}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${brandHex}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="eyePupil" cx="55%" cy="42%" r="55%">
      <stop offset="0%" stop-color="#020208"/>
      <stop offset="72%" stop-color="#06040c"/>
      <stop offset="100%" stop-color="#141018"/>
    </radialGradient>
    <radialGradient id="eyeIrisCatch" cx="58%" cy="40%" r="28%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="eyeSoft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <circle cx="512" cy="512" r="${L.globeR + 48}" fill="url(#eyeBrandGlow)"/>
  <circle cx="512" cy="512" r="${L.globeR}" fill="url(#eyeGlobe)"/>
  <circle cx="512" cy="512" r="${L.globeR}" fill="url(#eyeGlobeShine)"/>
  <circle cx="512" cy="512" r="${L.irisR}" fill="url(#eyeIris)" filter="url(#eyeSoft)"/>
  <circle cx="512" cy="512" r="${L.irisR}" fill="url(#eyeIrisCatch)"/>
  <circle cx="512" cy="512" r="${L.pupilR}" fill="url(#eyePupil)"/>
</svg>`
}