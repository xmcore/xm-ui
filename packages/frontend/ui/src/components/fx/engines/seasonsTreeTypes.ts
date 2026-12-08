/**
 * 幻境灵壁 - 四季之树 (Four Seasons Tree) 类型与常数定义
 * 视觉对齐：一年四季 🍃🌸🍂❄️ 四联画树冠穿行艺术
 * 遵循规范：零 Emoji、单文件 < 300 行死锁红线
 */

export type SeasonKey = 'summer' | 'spring' | 'autumn' | 'winter'

export interface SeasonPanel {
  key: SeasonKey
  label: string
  yRatio: number
  heightRatio: number
  skyGradient: [string, string, string]
  leafPalette: { base: string; tip: string; highlight: string }
  ambientColor: string
}

export interface SeasonalParticle {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  rotSpeed: number
  scale: number
  opacity: number
  season: SeasonKey
}

export interface TrunkSplinePoint {
  x: number
  y: number
  thickness: number
}

export const SEASONS_CONFIG: SeasonPanel[] = [
  {
    key: 'summer',
    label: '翠夏',
    yRatio: 0.0,
    heightRatio: 0.25,
    skyGradient: ['#38bdf8', '#7dd3fc', '#bae6fd'], // 蔚蓝盛夏
    leafPalette: { base: '#15803d', tip: '#22c55e', highlight: '#86efac' },
    ambientColor: 'rgba(34, 197, 94, 0.15)',
  },
  {
    key: 'spring',
    label: '粉樱',
    yRatio: 0.25,
    heightRatio: 0.25,
    skyGradient: ['#60a5fa', '#93c5fd', '#dbeafe'], // 晴空樱花
    leafPalette: { base: '#db2777', tip: '#f472b6', highlight: '#fbcfe8' },
    ambientColor: 'rgba(244, 114, 182, 0.15)',
  },
  {
    key: 'autumn',
    label: '金秋',
    yRatio: 0.50,
    heightRatio: 0.25,
    skyGradient: ['#0284c7', '#38bdf8', '#fed7aa'], // 暖阳银杏
    leafPalette: { base: '#ca8a04', tip: '#eab308', highlight: '#fef08a' },
    ambientColor: 'rgba(234, 179, 8, 0.15)',
  },
  {
    key: 'winter',
    label: '凛冬',
    yRatio: 0.75,
    heightRatio: 0.25,
    skyGradient: ['#1e293b', '#334155', '#94a3b8'], // 傲雪寒冬
    leafPalette: { base: '#cbd5e1', tip: '#f8fafc', highlight: '#ffffff' },
    ambientColor: 'rgba(248, 250, 252, 0.15)',
  },
]
