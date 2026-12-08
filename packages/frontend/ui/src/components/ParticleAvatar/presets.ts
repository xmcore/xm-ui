import type { AvatarConfig } from './types'

export const DEFAULT_AVATAR_PRESETS: AvatarConfig[] = [
  {
    id: 'preset-koi-gold',
    name: '曜金锦鲤 · 暴富上岸',
    theme: 'koi',
    seed: 'koi-gold-fortune-01',
    particleCount: 160,
    speed: 1.1,
    primaryColor: '#f59e0b',
    secondaryColor: '#ef4444',
    glowIntensity: 10,
    interactive: true,
    isVip: false,
    description: '金红游弋，暴富招财，拒绝职场画饼，点按爆散金色光雨',
    moodQuote: '今日无忧，金玉满堂，好运连连！',
  },
  {
    id: 'preset-zen-calm',
    name: '禅意木鱼 · 虚空解压',
    theme: 'zen',
    seed: 'zen-wood-calm-02',
    particleCount: 140,
    speed: 0.8,
    primaryColor: '#10b981',
    secondaryColor: '#06b6d4',
    glowIntensity: 8,
    interactive: true,
    isVip: false,
    description: '抚平内耗，工位静心，轻触共振出水滴禅音与同心扩散波',
    moodQuote: '功德+1，烦恼皆消，心如明镜。',
  },
  {
    id: 'preset-cyber-vanguard',
    name: '极客破界 · 赛博反卷',
    theme: 'cyber',
    seed: 'cyber-vanguard-03',
    particleCount: 180,
    speed: 1.4,
    primaryColor: '#8b5cf6',
    secondaryColor: '#3b82f6',
    glowIntensity: 11,
    interactive: true,
    isVip: true,
    description: '霓虹等离子双螺旋涡流，代码零Bug，极速划过激发电弧拖尾',
    moodQuote: '不被定义的锋芒，破界而生！',
  },
  {
    id: 'preset-healing-cat',
    name: '治愈猫猫 · 恒温陪伴',
    theme: 'healing',
    seed: 'healing-cat-warm-04',
    particleCount: 150,
    speed: 0.9,
    primaryColor: '#ec4899',
    secondaryColor: '#fbbf24',
    glowIntensity: 9,
    interactive: true,
    isVip: false,
    description: '奶杏柔粉呼噜呼吸脉动，手指触碰时粒子如绒毛磁吸依附聚拢',
    moodQuote: '无论世界多冷，这里永远有37℃的温暖。',
  },
  {
    id: 'preset-cosmic-focus',
    name: '心流星海 · 专注共鸣',
    theme: 'cosmic',
    seed: 'cosmic-flow-deep-05',
    particleCount: 170,
    speed: 1.0,
    primaryColor: '#6366f1',
    secondaryColor: '#a855f7',
    glowIntensity: 10,
    interactive: true,
    isVip: false,
    description: '深度自律专注节拍，银白深蓝星海，指尖划圈卷起星轨旋涡',
    moodQuote: '沉浸于当下，宇宙与我同频共振。',
  },
  {
    id: 'preset-blackhole-reset',
    name: '情绪粉碎 · 烦恼归零',
    theme: 'blackhole',
    seed: 'blackhole-reset-06',
    particleCount: 190,
    speed: 1.3,
    primaryColor: '#a855f7',
    secondaryColor: '#14b8a6',
    glowIntensity: 12,
    interactive: true,
    isVip: true,
    description: '情绪粉碎机，长按吸收所有焦虑负能量，松手超新星灿烂爆发',
    moodQuote: '清空昨日烦恼，重启纯净灵魂。',
  },
  {
    id: 'preset-aurora-dream',
    name: '极光幻境 · 灵感漫游',
    theme: 'aurora',
    seed: 'aurora-dream-07',
    particleCount: 165,
    speed: 1.0,
    primaryColor: '#06b6d4',
    secondaryColor: '#ec4899',
    glowIntensity: 10,
    interactive: true,
    isVip: false,
    description: '北欧极光流光幔帐，色彩波纹交替幻化，点按激起极光共振',
    moodQuote: '追光而行，所行皆为旷野。',
  },
  {
    id: 'preset-quantum-core',
    name: '量子跃迁 · 破晓之眸',
    theme: 'quantum',
    seed: 'quantum-core-08',
    particleCount: 175,
    speed: 1.2,
    primaryColor: '#3b82f6',
    secondaryColor: '#10b981',
    glowIntensity: 11,
    interactive: true,
    isVip: true,
    description: '量子跃迁态光环粒子，高能纠缠共振，破晓锋芒贯穿虚空',
    moodQuote: '在不确定的世界里，成为确定的光。',
  },
]

const THEME_PALETTES: Record<string, { primary: string; secondary: string; quote: string }> = {
  koi: { primary: '#f59e0b', secondary: '#ef4444', quote: '锦鳞游弋，暴富上岸' },
  zen: { primary: '#10b981', secondary: '#06b6d4', quote: '功德+1，工位静心' },
  cyber: { primary: '#8b5cf6', secondary: '#3b82f6', quote: '破界而生，赛博反卷' },
  healing: { primary: '#ec4899', secondary: '#fbbf24', quote: '恒温陪伴，37℃的温暖' },
  cosmic: { primary: '#6366f1', secondary: '#a855f7', quote: '星轨流转，心流专注' },
  blackhole: { primary: '#a855f7', secondary: '#14b8a6', quote: '清空内耗，能量坍缩' },
  aurora: { primary: '#06b6d4', secondary: '#ec4899', quote: '极光幻境，灵感漫游' },
  quantum: { primary: '#3b82f6', secondary: '#10b981', quote: '量子跃迁，破晓锋芒' },
}

const THEME_CYCLE = ['koi', 'zen', 'cyber', 'healing', 'cosmic', 'blackhole', 'aurora', 'quantum'] as const

/**
 * 依据种子确定性派生粒子流体生命体配置（0 假数据，100% 物理真实推导）
 */
export function deriveAvatarConfig(seed: string, seq = 1): AvatarConfig {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i)
    hash |= 0
  }
  const absHash = Math.abs(hash)
  const theme = THEME_CYCLE[absHash % THEME_CYCLE.length]
  const palette = THEME_PALETTES[theme]

  return {
    id: `procedural-${theme}-${seq}-${absHash % 1000}`,
    name: `${palette.quote.split('，')[0]} · #${seq}`,
    theme,
    seed,
    particleCount: 140 + (absHash % 50),
    speed: 0.8 + ((absHash % 6) * 0.1),
    primaryColor: palette.primary,
    secondaryColor: palette.secondary,
    glowIntensity: 8 + (absHash % 5),
    interactive: true,
    isVip: (absHash % 4) === 0,
    moodQuote: palette.quote,
    description: `由种子「${seed}」确定性生成的动容视界粒子流体生命体`,
  }
}

/**
 * 从头像 URL 或协议中智能解析出动容视界粒子生命体配置。
 * 若为生命体返回 AvatarConfig，若为用户真实照片则返回 null。
 */
export function resolveParticleConfigFromUrl(
  src?: string | null,
  fallbackSeed?: string | null,
  allowDefaultFallback = true
): AvatarConfig | null {
  const raw = (src || '').trim()

  // 1. 显式 xm-avatar:// 协议
  if (raw.startsWith('xm-avatar://')) {
    const key = raw.replace('xm-avatar://', '').split('?')[0]
    const matched = DEFAULT_AVATAR_PRESETS.find(p => p.id === key || p.theme === key || p.seed === key)
    if (matched) return matched
    try {
      const parsed = new URL(raw.replace('xm-avatar://', 'https://xm-avatar.local/'))
      const seed = parsed.searchParams.get('seed') || key
      return deriveAvatarConfig(seed)
    } catch {
      return deriveAvatarConfig(key)
    }
  }

  // 2. /api/xm-avatar/v1/render 端点
  if (raw.includes('/api/xm-avatar/v1/render') || raw.includes('/api/xm-avatar/render')) {
    try {
      const url = new URL(raw, 'https://xmcore.top')
      const seed = url.searchParams.get('seed') || fallbackSeed || 'xmcore-user'
      const matched = DEFAULT_AVATAR_PRESETS.find(p => p.seed === seed || p.id === seed)
      if (matched) return matched
      return deriveAvatarConfig(seed)
    } catch {
      return deriveAvatarConfig(fallbackSeed || 'xmcore-user')
    }
  }

  // 3. 命名预设或纯 seed（非网络协议、非 data:、非绝对路径）
  if (raw && !raw.startsWith('http://') && !raw.startsWith('https://') && !raw.startsWith('data:') && !raw.startsWith('/') && !raw.startsWith('blob:')) {
    const matched = DEFAULT_AVATAR_PRESETS.find(p => p.id === raw || p.seed === raw || p.theme === raw)
    if (matched) return matched
    return deriveAvatarConfig(raw)
  }

  // 4. 用户未上传头像时的默认自动生命体
  if (!raw && allowDefaultFallback) {
    const seed = (fallbackSeed || '').trim() || 'xmcore-user-guest'
    const matched = DEFAULT_AVATAR_PRESETS.find(p => p.seed === seed || p.id === seed)
    if (matched) return matched
    return deriveAvatarConfig(seed)
  }

  // 4.5 识别并升级自研默认 SVG DataURL（兼容处理历史缓存会话，全面升级为动容视界原生粒子生命体，杜绝简笔画）
  if (
    raw.startsWith('data:image/svg+xml') &&
    (raw.includes('csg-') ||
      raw.includes('kg1-') ||
      raw.includes('zg-') ||
      raw.includes('cyg-') ||
      raw.includes('hg-') ||
      raw.includes('bhg-') ||
      raw.includes('aug-') ||
      raw.includes('qtg-') ||
      raw.includes('xm-avatar'))
  ) {
    const seed = (fallbackSeed || '').trim() || 'xmcore-user'
    const matched = DEFAULT_AVATAR_PRESETS.find((p) => p.seed === seed || p.id === seed)
    if (matched) return matched
    return deriveAvatarConfig(seed)
  }

  // 5. 真实外部自拍图片（OSS URL / blob / data:image 等）返回 null，交由 <img> 渲染
  return null
}
