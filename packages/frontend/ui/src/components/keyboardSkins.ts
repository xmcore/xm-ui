export interface KeyboardSkinStyle {
  bg: string
  border: string
  keyBg: string
  keyActiveBg: string
  keyText: string
  primary: string
  glow: string
  fontFamily?: string
  keyShadow?: string
  keyRadius?: string
  keyBorder?: string
}

export interface KeyboardSkin {
  id: string
  name: string
  tagline: string
  badge: string
  style: KeyboardSkinStyle
}

export const KEYBOARD_SKINS: KeyboardSkin[] = [
  {
    id: 'default',
    name: '星码纯净·默认浅灰',
    tagline: '遵循全生态纯白浅色基调，极简立体按键手感',
    badge: '默认皮肤',
    style: {
      bg: '#ffffff',
      border: '#e5e7eb',
      keyBg: '#ffffff',
      keyActiveBg: '#f3f4f6',
      keyText: '#111827',
      primary: 'var(--brand, #304ECE)',
      glow: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
      keyRadius: '12px',
      keyBorder: '1px solid #e5e7eb',
    },
  },
  {
    id: 'aurora_nebula',
    name: '星码旗舰·星轨蓝调',
    tagline: 'Logo 主题蓝调高阶质感，深邃极光与立体按键',
    badge: '品牌首选',
    style: {
      bg: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
      border: '#304ECE',
      keyBg: 'linear-gradient(180deg, #3B82F6 0%, #304ECE 100%)',
      keyActiveBg: '#1F3699',
      keyText: '#FFFFFF',
      primary: '#304ECE',
      glow: '0 0 16px rgba(48, 78, 206, 0.45)',
      keyShadow: '0 3px 0 #1F3699',
      keyRadius: '12px',
      keyBorder: '1px solid rgba(255, 255, 255, 0.2)',
    },
  },
  {
    id: 'cyber_neon',
    name: '赛博脉冲·霓虹光轨',
    tagline: '深色极光蓝霓虹导管，冷冽科技感敲击反馈',
    badge: '赛博科技',
    style: {
      bg: 'linear-gradient(135deg, #0d1117 0%, #161b22 100%)',
      border: '#58a6ff',
      keyBg: '#21262d',
      keyActiveBg: '#388bfd',
      keyText: '#f0f6fc',
      primary: '#58a6ff',
      glow: '0 0 14px rgba(88, 166, 255, 0.45)',
      keyShadow: '0 3px 0 #0d1117',
      keyRadius: '10px',
      keyBorder: '1px solid rgba(88, 166, 255, 0.25)',
    },
  },
  {
    id: 'vintage_typewriter',
    name: '复古打字机·胡桃木轴',
    tagline: '70年代经典圆键帽与铜环包边，温润复古质感',
    badge: '文艺复古',
    style: {
      bg: 'linear-gradient(135deg, #FDFBF7 0%, #F4EDE4 100%)',
      border: '#D7C4B7',
      keyBg: 'linear-gradient(180deg, #FFFFFF 0%, #F5EBE1 100%)',
      keyActiveBg: '#D7C4B7',
      keyText: '#44403C',
      primary: '#78350F',
      glow: '0 4px 10px rgba(120, 53, 15, 0.15)',
      fontFamily: 'Georgia, serif',
      keyShadow: '0 3px 0 #B8A393',
      keyRadius: '9999px',
      keyBorder: '2px solid #D7C4B7',
    },
  },
  {
    id: 'crystal_ice',
    name: '冰晶透光·全息涟漪',
    tagline: '晴空冰晶浅色折射，清澈通透的微漾按键',
    badge: '极致纯净',
    style: {
      bg: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)',
      border: '#38BDF8',
      keyBg: 'rgba(255, 255, 255, 0.88)',
      keyActiveBg: '#BAE6FD',
      keyText: '#0369A1',
      primary: '#0284C7',
      glow: '0 0 16px rgba(56, 189, 248, 0.35)',
      keyShadow: '0 3px 0 #7DD3FC',
      keyRadius: '14px',
      keyBorder: '1px solid rgba(56, 189, 248, 0.4)',
    },
  },
  {
    id: 'mecha_tactical',
    name: '重装机甲·暗区战术',
    tagline: '磨砂钛合金装甲与琥珀战术高亮边界',
    badge: '硬核机甲',
    style: {
      bg: 'linear-gradient(135deg, #27272A 0%, #18181B 100%)',
      border: '#EAB308',
      keyBg: 'linear-gradient(180deg, #3F3F46 0%, #27272A 100%)',
      keyActiveBg: '#EAB308',
      keyText: '#FAFAFA',
      primary: '#EAB308',
      glow: '0 0 12px rgba(234, 179, 8, 0.35)',
      keyShadow: '0 3px 0 #18181B',
      keyRadius: '6px',
      keyBorder: '1px solid #52525B',
    },
  },
  {
    id: 'hacker_matrix',
    name: '黑客矩阵·终端绿晶',
    tagline: '极客终端荧光绿字符与棱角键帽矩阵',
    badge: '极客终端',
    style: {
      bg: '#05130B',
      border: '#22C55E',
      keyBg: '#092415',
      keyActiveBg: '#15803D',
      keyText: '#4ADE80',
      primary: '#22C55E',
      glow: '0 0 15px rgba(34, 197, 94, 0.45)',
      fontFamily: 'Consolas, monospace',
      keyShadow: '0 3px 0 #030C07',
      keyRadius: '4px',
      keyBorder: '1px solid #15803D',
    },
  },
  {
    id: 'sunset_clouds',
    name: '日落飞行·暖金云端',
    tagline: '落日暖橙柔和渐变，轻盈治愈的暖云键盘',
    badge: '治愈晚霞',
    style: {
      bg: 'linear-gradient(135deg, #FFF7ED 0%, #FFEDD5 100%)',
      border: '#FB923C',
      keyBg: '#FFFFFF',
      keyActiveBg: '#FED7AA',
      keyText: '#9A3412',
      primary: '#EA580C',
      glow: '0 4px 10px rgba(251, 146, 60, 0.25)',
      keyShadow: '0 3px 0 #FDBA74',
      keyRadius: '12px',
      keyBorder: '1px solid #FED7AA',
    },
  },
  {
    id: 'retro_pixel',
    name: '次元电玩·8-Bit复古',
    tagline: '红白机像素卡带风格，硬核直角弹跳键帽',
    badge: '怀旧电玩',
    style: {
      bg: '#F8FAFC',
      border: '#EF4444',
      keyBg: '#FEE2E2',
      keyActiveBg: '#FCA5A5',
      keyText: '#991B1B',
      primary: '#DC2626',
      glow: '0 4px 0 #991B1B',
      fontFamily: '"Courier New", monospace',
      keyShadow: '0 3px 0 #B91C1C',
      keyRadius: '2px',
      keyBorder: '2px solid #991B1B',
    },
  },
  {
    id: 'black_gold_vip',
    name: '黑金奢雅·曜石流金',
    tagline: '哑光黑曜石底质嵌入曜金高光键帽边框',
    badge: '奢雅黑金',
    style: {
      bg: 'linear-gradient(145deg, #111111 0%, #1C1917 100%)',
      border: '#D4AF37',
      keyBg: 'linear-gradient(180deg, #262626 0%, #171717 100%)',
      keyActiveBg: '#D4AF37',
      keyText: '#FEF08A',
      primary: '#D4AF37',
      glow: '0 0 16px rgba(212, 175, 55, 0.4)',
      keyShadow: '0 3px 0 #0A0A0A',
      keyRadius: '10px',
      keyBorder: '1px solid rgba(212, 175, 55, 0.35)',
    },
  },
]

export function getKeyboardSkin(skinId?: string): KeyboardSkin {
  if (!skinId || skinId === 'default') return KEYBOARD_SKINS[0]
  return KEYBOARD_SKINS.find((s) => s.id === skinId) || KEYBOARD_SKINS[0]
}
