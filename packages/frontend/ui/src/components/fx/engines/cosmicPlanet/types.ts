/**
 * 流光画卷 - 3D 宇宙星球与观星阳台引擎类型定义
 * 支持 40+ 款宇宙天体、真实物理光照与太空站观景台
 */

export type CelestialBodyType =
  // 太阳系天体
  | 'earth'                // 蔚蓝地球
  | 'mars'                 // 红色火星
  | 'moon'                 // 冷寂月球
  | 'saturn'               // 光环土星
  | 'jupiter'              // 风暴木星
  | 'venus'                // 灼热金星
  | 'neptune'              // 幽蓝海王星
  | 'uranus'               // 倒挂天王星
  | 'mercury'              // 环形山水星
  | 'pluto'                // 冥王星
  | 'europa'               // 木卫二欧罗巴
  | 'titan'                // 土卫六泰坦
  | 'io'                   // 木卫一硫磺火山
  // 史诗深空奇观
  | 'gargantua'            // 卡冈图雅黑洞
  | 'pulsar'               // 脉冲中子星
  | 'supernova'            // 超新星遗迹
  | 'sun'                  // 烈焰恒星
  | 'red_giant'            // 膨胀红巨星
  | 'blue_straggler'       // 极光蓝恒星
  | 'white_dwarf'          // 炽白矮星
  | 'nebula_core'          // 核心星云
  // 原创空灵幻境天体
  | 'cryo_aurora'          // 极夜冰歌
  | 'abyssal_oceanis'     // 苍蓝深渊
  | 'bloom_genesis'        // 星穹花境·创生之蕊
  | 'chrono_rift'          // 时空裂隙·奇点碎核
  | 'voxel_collapse'       // 维度解构·矩阵坍缩
  | 'roche_disruption'     // 洛希极限·潮汐撕裂
  | 'cyber_titan'          // 戴森神格·机械泰坦
  | 'impact_cataclysm'     // 灭世冲撞·天体浩劫
  | 'wandering_thruster'   // 流浪逃逸·行星巨擎
  | 'moonfall_cataclysm';  // 月落焚天·洛希火雨

export interface PlanetDef {
  key: CelestialBodyType;
  name: string;
  subTitle: string;
  category: 'solar' | 'deep_space' | 'fantasy';
  textureType: 'earth' | 'gas_giant' | 'terrestrial' | 'ice' | 'black_hole' | 'star';
  baseColor: string;
  emissiveColor?: string;
  atmosphereColor: string;
  hasAtmosphere: boolean;
  hasClouds: boolean;
  cloudColor?: string;
  cloudOpacity?: number;
  hasRings: boolean;
  ringInner?: number;
  ringOuter?: number;
  ringColor?: string;
  nightLights: boolean;
  roughness: number;
  metalness: number;
  tilt: number; // 轴倾角
}

export type GalaxyBackgroundType = 'deep_galaxy' | 'aurora_nebula' | 'cyber_abyss' | 'starry_void';

export interface CosmicPlanetConfig {
  planetType: CelestialBodyType;
  backgroundType: GalaxyBackgroundType;
  rotationSpeed: number;    // 自转速率 0 ~ 3.0，默认 0.8
  planetScale: number;      // 星球宏伟尺寸 0.6 ~ 2.0，默认 1.35
  offsetXRatio: number;     // 视觉重心偏移量（0 居中）
  offsetYRatio: number;     // 垂直偏移量（默认 0.05 俯瞰视角）
  showPlatform: boolean;    // 是否显示观景台与人物剪影
  showAtmosphere: boolean;  // 是否开启菲涅尔大气层辉光
  starDensity: number;      // 背景深空繁星密度 300 ~ 1200
  sunIntensity: number;     // 太阳直射光强 0.5 ~ 3.0
  windSpeed: number;        // 大气气旋流动风速 0 ~ 3.0，默认 1.0
}

export const DEFAULT_COSMIC_PLANET_CONFIG: CosmicPlanetConfig = {
  planetType: 'earth',
  backgroundType: 'deep_galaxy',
  rotationSpeed: 0.8,
  planetScale: 1.0,         // 默认 1.0 比例完整高悬在深空苍穹中央
  offsetXRatio: 0.0,
  offsetYRatio: 0.0,        // 居中自然仰视高度，与下方观景平台形成史诗纵深
  showPlatform: true,       // 开启观景台与站立平台
  showAtmosphere: true,
  starDensity: 600,
  sunIntensity: 1.6,
  windSpeed: 1.0,
};

export interface PlatformAnchor {
  x: number;
  y: number;
  width: number;
  height: number;
  surfaceY: number;
  normX: number;
  normSurfaceY: number;
  dpr: number;
  ready: boolean;
}
