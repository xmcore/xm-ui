import type { GlobePowerMode, NerveQuality } from './types'

/** RTT(ms) → 网线品质色档 */
export function qualityFromRtt(rttMs: number | null | undefined): NerveQuality {
  if (rttMs == null || !Number.isFinite(rttMs) || rttMs <= 0) return 'fair'
  if (rttMs < 80) return 'good'
  if (rttMs < 180) return 'fair'
  return 'poor'
}

/** 品质 → 电流粒子速度倍率 */
export function nerveSpeedForQuality(q: NerveQuality): number {
  if (q === 'good') return 1.45
  if (q === 'poor') return 0.42
  return 1
}

/** 功耗模式 → 粒子数量 */
export function nerveParticleCount(mode: GlobePowerMode): number {
  return mode === 'eco' ? 8 : 24
}

/** 功耗模式 → 大圆弧分段 */
export function nerveArcSegments(mode: GlobePowerMode): number {
  return mode === 'eco' ? 28 : 56
}

export function qualityLabel(q: NerveQuality): string {
  if (q === 'good') return '链路优'
  if (q === 'poor') return '链路差'
  return '链路中'
}
