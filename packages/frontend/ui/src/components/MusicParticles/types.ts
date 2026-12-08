export type ParticleEffectType =
  | 'none'             // 0. 关闭粒子特效 (经典普通黑胶模式)
  | 'orbit'            // 1. 黑胶星环 (向心轨道流光)
  | 'fountain'         // 2. 音律喷泉 (高耸对称喷涌)
  | 'aurora'           // 3. 极光流光 (平滑正弦波浪幕帘)
  | 'explode'          // 4. 超新星爆破 (向外强力发散冲击)
  | 'meteor'           // 5. 飞梭流星雨 (对角线高速长尾流星)
  | 'wave'             // 6. 声呐涟漪 (同心多层正弦扩张光环)
  | 'fireflies'        // 7. 夜光萤火虫 (柔和多点漂浮呼吸)
  | 'vortex'           // 8. 星云黑洞 (多臂螺旋引力吞噬)
  | 'snow'             // 9. 音符冬雪 (随风自旋飘落雪花)
  | 'spark'            // 10. 电石火花 (弹射摩擦物理重力火花)
  | 'plasma_halo'      // 11. 量子电浆光环 (多重能量环动态脉冲)
  | 'hologram_matrix'  // 12. 赛博全息网阵 (高能全息雷达网格与激光互联矩阵)
  | 'superstring_vibe' // 13. 超弦琴弦共振 (受波幅扰动的多维共振超弦)
  | 'solar_flare'      // 14. 日冕耀斑爆发 (强烈等离子耀斑外溢喷射)
  | 'quantum_tunnel'   // 15. 时空曲率跃迁 (高能量时空虫洞穿梭光线)
  | 'crystal_shatter'  // 16. 璀璨晶钻迸射 (高透几何水晶晶格炸裂碎屑)
  | 'nebula_ribbon'    // 17. 星河流光丝带 (多股交织螺旋流光丝绸)
  | 'cosmic_dust'      // 18. 暗物质引力透镜 (高维微引力透镜偏折星尘)
  | 'pulse_sonar'      // 19. 超重低音冲击波 (极具力量感的低频冲击波环)
  | 'prism_rainbow'    // 20. 棱镜霓虹光谱 (多色散棱镜彩虹光带)
  | 'hyper_warp'       // 21. 超时空曲速跃迁 (科幻曲速引擎拉伸流光射线)
  | 'deepsea_jellyfish'// 22. 深海幻光水母 (生物荧光水母伴随正弦呼吸群聚游弋)
  | 'golden_autumn'    // 23. 黄金枫叶落羽 (金黄与枫红双色叶片翻滚飘落)
  | 'cherry_blossom'   // 24. 落樱绯雨 (唯美粉白双色渐变樱花花瓣盘旋)
  | 'quantum_fusion'   // 25. 量子核聚变裂变 (双轨道高速碰撞等离子电弧爆发)
  | 'crystal_butterfly'// 26. 琉璃幻蝶羽翼 (晶莹琉璃多翼蝴蝶、钻石星尘拖尾与3D翻飞)
  | 'supernova_shock'  // 27. 超新星恒星坍缩 (黑胶向心聚能后爆发环形高能冲击波)
  | 'magic_astrolabe'  // 28. 符文魔法星芒阵 (旋转六芒星法阵与神圣升腾微粒)
  | 'lightning_storm'  // 29. 雷暴闪电网阵 (唱片边缘高能量分形电弧与爆裂电火花)
  | 'phoenix_flame'    // 30. 涅槃凤羽火羽 (双翼喷涌升腾金红火羽与热浪)
  | 'love_heartbeat'   // 31. 怦然心动爱心 (笛卡尔心形线律动脉搏与粉晶微粒)
  | 'dreamy_bubbles'      // 32. 梦幻琉璃泡泡 (彩虹薄膜干涉折射、摇曳升腾与破裂星屑)
  | 'hexa_orbit_gravity'  // 33. 六芒星轨引力诗篇 (上下六重歌词轨道交错自旋与环形星尘)
  | 'lyric_singularity'   // 34. 歌词引力爆燃 (实时) (三行纯微晶粒子点阵与多向自旋)
  | 'random'              // 35. 智能随机切动 (跟随音频鼓点高潮无缝切动)

export interface BaseParticle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
  life: number
  decay: number
  phase?: number
  rotation?: number
  vRot?: number
  isChild?: boolean
  originX?: number
  originY?: number
  history: Array<{ x: number; y: number }>
}

export interface WaveParticle {
  radius: number
  maxRadius: number
  alpha: number
  lineWidth: number
  color?: string
  seed?: number
}

export interface MouseState {
  x: number
  y: number
  isHover: boolean
  isDown: boolean
  lastX: number
  lastY: number
}

export interface EngineContext {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  cx: number
  cy: number
  discRadius: number
  themeColor: string
  colors: string[]
  beatIntensity: number
  particles: BaseParticle[]
  waves: WaveParticle[]
  customFrameCount: number
  hexToRgb: (c: string) => string
  getMultiColor: (index?: number) => string
  updateAndDrawParticles: (customUpdater?: (p: BaseParticle) => void) => void
  windSpeed?: number
  weatherType?: 'clear' | 'rain' | 'snow'
  mouse?: MouseState
  currentLyricText?: string
}

export interface MusicParticlesProps {
  isPlaying: boolean
  type?: ParticleEffectType
  color?: string
  colors?: string[]
  beatIntensity?: number
  size?: number
  sizeOffset?: number
  windSpeed?: number
  weatherType?: 'clear' | 'rain' | 'snow'
  currentLyricText?: string
  onActiveTypeChange?: (activeType: ParticleEffectType) => void
  enableMouseInteraction?: boolean
  active?: boolean | (() => boolean)
  class?: string
  style?: any
}
