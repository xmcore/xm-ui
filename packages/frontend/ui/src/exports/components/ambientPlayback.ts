// ═══ 沉浸播控氛围色（封面 / 视频帧 / 品牌兜底） ═══
export {
  resolveCoverUrl,
  getAestheticFallbackBackground,
  resolveAmbientPaletteFromCover,
  brandFallbackPalette,
  extractDominantColor,
  type AmbientPalette,
  type AmbientPaletteSource,
} from '../../components/NowPlaying/vinylDiscHelpers';
export {
  extractPaletteFromVideoFrame,
  derivePaletteFromHex,
  readBrandPrimary,
} from '../../components/NowPlaying/ambientPalette';
export { useVideoAmbientPalette, type UseVideoAmbientPaletteOptions } from '../../hooks/useVideoAmbientPalette';
