/**
 * 幻境灵壁 - 特效引擎公共接口与类型定义
 * 统一 4 字命名规范，剔除低创意特效，保留高品质粒子/物理引擎
 */

export type EffectType =
  // 核心旗舰 (4字纯粒子/物理流体/3D)
  | 'cosmic_planet'     // 星际漫游
  | 'floral_radiance'   // 花境流光
  | 'gravity_particles' // 光子引力
  | 'matrix_rain'       // 代码重铸
  | 'water_ripple'      // 活水涟漪
  | 'van_gogh'          // 梵高流动
  | 'van_gogh_tree'     // 梵高之树
  | 'violet_bloom'      // 幽夜繁花
  | 'seasons_tree'      // 四季之树
  | 'step_sky'          // 步履星穹
  | 'fluid_ink'         // 液态光流
  | 'crystal_facets'    // 棱镜晶格
  | 'magnetic_flow'     // 磁场向量
  | 'sand_avalanche'    // 重力流沙
  | 'abyss_jellyfish'   // 深海荧光
  | 'cosmic_nebula'     // 星云深空
  | 'cosmic_orbit'      // 星际轨道
  | 'circular_rainbow'  // 天堑飞霓

export type EffectTier = 'pro' | 'flagship' | 'free'

export interface IEffectEngine {
  loadImage(url: string): Promise<void>
  start(): void
  stop(): void
  resize(w: number, h: number): void
  destroy(): void
  updateConfig?(config: any): void
}

export interface EffectCard {
  type: EffectType
  tier: EffectTier
  tierLabel: string
  name: string
  description: string
  icon: string
  accent: string
}

/** 智能判断当前特效是否支持专属参数调控 */
export function hasEffectSettings(type: EffectType): boolean {
  return ['gravity_particles', 'cosmic_planet', 'matrix_rain', 'step_sky', 'cosmic_orbit', 'circular_rainbow'].includes(type)
}

export const EFFECT_CARDS: EffectCard[] = [
  {
    type: 'circular_rainbow',
    tier: 'flagship',
    tierLabel: '旗舰',
    name: '天堑飞霓',
    description: '贵州花江大桥同款神迹，双重3D圆形彩虹、峡谷升腾水汽与阳光漫反射',
    icon: 'i-carbon-sunrise',
    accent: '#f59e0b',
  },
  {
    type: 'cosmic_orbit',
    tier: 'flagship',
    tierLabel: '旗舰',
    name: '星际轨道',
    description: '全息开普勒星环系统与公转行星群，3D 陀螺仪引力倾角与全息天球',
    icon: 'i-carbon-circle-dash',
    accent: '#38bdf8',
  },
  {
    type: 'cosmic_planet',
    tier: 'flagship',
    tierLabel: '旗舰',
    name: '星际漫游',
    description: '3D 宇宙星球交互、真实地貌与大气、全景平台与镜面倒影',
    icon: 'i-carbon-earth-americas',
    accent: '#38bdf8',
  },
  {
    type: 'floral_radiance',
    tier: 'flagship',
    tierLabel: '旗舰',
    name: '花境流光',
    description: '暗夜繁花漫游流光，景深微颤与荧光粒子触控交互',
    icon: 'i-carbon-sprout',
    accent: '#f43f5e',
  },
  {
    type: 'gravity_particles',
    tier: 'flagship',
    tierLabel: '旗舰',
    name: '光子引力',
    description: 'GPU 加速三万颗高能粒子物理漩涡，鼠标引力斥力回弹',
    icon: 'i-carbon-chemistry',
    accent: '#6366f1',
  },
  {
    type: 'matrix_rain',
    tier: 'pro',
    tierLabel: '专业',
    name: '代码重铸',
    description: '黑客帝国粒子文字流，解构底图并支持自定义流动代码字符',
    icon: 'i-carbon-code',
    accent: '#10b981',
  },
  {
    type: 'water_ripple',
    tier: 'pro',
    tierLabel: '专业',
    name: '活水涟漪',
    description: '壁纸化作水面，鼠标激起真实波动与折射光影雨滴',
    icon: 'i-carbon-rain-drop',
    accent: '#0ea5e9',
  },
  {
    type: 'van_gogh',
    tier: 'flagship',
    tierLabel: '旗舰',
    name: '梵高流动',
    description: '星月夜级动态笔触，沿流体噪声矢量旋动画卷色彩',
    icon: 'i-carbon-paint-brush',
    accent: '#f59e0b',
  },
  {
    type: 'van_gogh_tree',
    tier: 'flagship',
    tierLabel: '旗舰',
    name: '梵高之树',
    description: '仰望苍穹生命之树，繁茂枝冠化作旋转漩涡与梵高星月流光，鼠标引力风暴交互',
    icon: 'i-carbon-tree',
    accent: '#22c55e',
  },
  {
    type: 'violet_bloom',
    tier: 'flagship',
    tierLabel: '旗舰',
    name: '幽夜繁花',
    description: '暗夜紫霞花海与诗词排版，知风知雨见离别，指尖微光漫游避让',
    icon: 'i-carbon-sprout',
    accent: '#c084fc',
  },
  {
    type: 'step_sky',
    tier: 'flagship',
    tierLabel: '旗舰',
    name: '步履星穹',
    description: '漫步浩瀚深空星海，步履激荡星环涟漪与迸发星尘，动态星座织网与划空流星',
    icon: 'i-carbon-pedestrian',
    accent: '#38bdf8',
  },
  {
    type: 'fluid_ink',
    tier: 'pro',
    tierLabel: '专业',
    name: '液态光流',
    description: '高黏性彩色流体粒子，鼠标滑动产生墨滴扩散与漩涡',
    icon: 'i-carbon-drop-photo',
    accent: '#10b981',
  },
  {
    type: 'crystal_facets',
    tier: 'pro',
    tierLabel: '专业',
    name: '棱镜晶格',
    description: 'Voronoi 晶体切面折射，玻璃霓虹色彩微光动态浮动',
    icon: 'i-carbon-gem',
    accent: '#ec4899',
  },
  {
    type: 'magnetic_flow',
    tier: 'pro',
    tierLabel: '专业',
    name: '磁场向量',
    description: 'Sobel 图像边缘梯度场，磁力线疾驰发光粒子穿梭流光',
    icon: 'i-carbon-radio',
    accent: '#06b6d4',
  },
  {
    type: 'sand_avalanche',
    tier: 'pro',
    tierLabel: '专业',
    name: '重力流沙',
    description: '五万刚体颗粒物理仿真，鼠标切入引发流沙坍塌雪崩',
    icon: 'i-carbon-hourglass',
    accent: '#eab308',
  },
  {
    type: 'cosmic_nebula',
    tier: 'pro',
    tierLabel: '专业',
    name: '星云深空',
    description: '体积星云烟雾与恒星旋臂粒子，鼠标拖曳银河漩涡',
    icon: 'i-carbon-star',
    accent: '#6366f1',
  },
]
