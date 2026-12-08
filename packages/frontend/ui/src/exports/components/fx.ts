// ═══ 视觉特效、天幕沙盒与动容视界粒子引擎 ═══
export * from '../../components/ParticleAvatar'
/* export {
  ParticleAvatar,
  DEFAULT_AVATAR_PRESETS,
  renderParticleAvatarSnapshot,
  deriveAvatarConfig,
  resolveParticleConfigFromUrl,
  OrbitRing,
  ImageParticleAvatar,
  sampleImageToParticles,
  type OrbitRingProps,
  type ImageParticleAvatarProps,
  type ParticleAvatarProps,
  type AvatarConfig,
  type AvatarTheme,
} from '../../components/ParticleAvatar' */

export { MusicParticles } from '../../components/MusicParticles'
export { ParticleSettings, type ParticleSettingsProps } from '../../components/MusicParticles/ParticleSettings'
export { subscribeParticleCollision, emitParticleCollision, type ParticleCollisionEvent } from '../../components/MusicParticles/particlePhysicsBus'
export type { MusicParticlesProps, ParticleEffectType } from '../../components/MusicParticles/types'
export * from '../../components/MusicParticles/core'

export { scatterParticles, type ScatterParticlesOptions } from '../../components/ParticleEffect'
export { SilkCurtainFall, type SilkCurtainFallProps } from '../../components/fx/SilkCurtainFall'
export { BaiduSandbox } from '../../components/fx/BaiduSandbox'
export { MatrixRain, type MatrixRainProps } from '../../components/fx/MatrixRain'
export { LedMarquee, type LedMarqueeProps } from '../../components/fx/LedMarquee'
export { KernelCompiler, type KernelCompilerProps } from '../../components/fx/KernelCompiler'
export { BsodGlitch, type BsodGlitchProps } from '../../components/fx/BsodGlitch'
export { BiosPost, type BiosPostProps } from '../../components/fx/BiosPost'
export { WarpSpacefield, type WarpSpacefieldProps } from '../../components/fx/WarpSpacefield'
export { SonarRadar, type SonarRadarProps } from '../../components/fx/SonarRadar'
export { TopologyMesh, type TopologyMeshProps } from '../../components/fx/TopologyMesh'
export { FlipClock, type FlipClockProps } from '../../components/fx/FlipClock'
export { CandleQuant, type CandleQuantProps } from '../../components/fx/CandleQuant'
export {
  MirageEffectCanvas,
  type MirageEffectCanvasProps,
  type EffectType,
  type EffectTier,
  type IEffectEngine,
  EFFECT_CARDS,
  type EffectCard,
  hasEffectSettings,
  createEffectEngine,
  CosmicPlanetEngine,
  PlatformSilhouetteManager,
  MatrixRainEngine,
  DEFAULT_MATRIX_RAIN_CONFIG,
  type MatrixRainConfig,
  PLANET_LIST,
  PLANET_DEFINITIONS,
  DEFAULT_COSMIC_PLANET_CONFIG,
  type CosmicPlanetConfig,
  type CelestialBodyType,
  type GalaxyBackgroundType,
  type PlanetDef,
} from '../../components/fx/MirageEffectCanvas'

export { PatternOverlay, type PatternOverlayProps } from '../../components/PatternOverlay'
export { XMSpotlightBg } from '../../components/XMSpotlightBg'
export { XMCashcowBg } from '../../components/XMCashcowBg'
export { XMPerspectiveStack, type XMPerspectiveStackProps } from '../../components/XMPerspectiveStack'
export { SurpriseRain, type SurpriseRainProps } from '../../components/SurpriseRain'
export { DraggableTilingCanvas, type DraggableTilingCanvasProps } from '../../components/DraggableTilingCanvas'
export { Terminal, type TerminalProps, type TerminalLine } from '../../components/Terminal'
export { CodeDiff, type CodeDiffProps, type CodeDiffLine } from '../../components/CodeDiff'
export { CodeBlock, type CodeBlockProps } from '../../components/CodeBlock'
export { HonorAvatarCard, type HonorAvatarCardProps } from '../../components/HonorAvatarCard'
export { DragSortHandle, type DragSortHandleProps } from '../../components/DragSort'
export { IframeView, type IframeViewProps } from '../../components/IframeView'
export { Icon, type IconProps } from '../../components/Icon'
export { IconPicker, type IconPickerProps } from '../../components/IconPicker'
export { InstalledAppSelector, type InstalledApp, type InstalledAppSelectorProps } from '../../components/InstalledAppSelector'
export { XmArticle, type ArticleProps } from '../../components/Article'
export { SectionHeading, type SectionHeadingProps } from '../../components/SectionHeading'
// DefaultProductPortal / WeChatContactModal 依赖 @xm/shell 与 @xm/brand 完整版，
// 已移入 @xmcore/ui/ecosystem（生态内部产品专用）

export {
  StealthBlackHoleCanvas,
  StealthBlackHoleBackdrop,
  StealthQuantumBridgeCanvas,
  StealthCommandDock,
  StealthWormholeEmblemCanvas,
  StealthHistoryOrbitCanvas,
  StealthBlackHoleEngine,
  StealthQuantumBridgeEngine,
  type StealthBlackHoleCanvasProps,
  type StealthQuantumBridgeCanvasProps,
  type StealthCommandDockProps,
  type StealthWormholeEmblemCanvasProps,
  type StealthHistoryOrbitCanvasProps,
  type StealthBridgeAnchor,
} from '../../components/fx/StealthPortal'
export { CelestialCanvas, type CelestialCanvasProps } from '../../components/fx/CelestialCanvas'
export {
  RemoteGlobe,
  RemoteStarMapHud,
  RemoteStarMapHistoryRibbon,
  RemoteStarMapDemo,
  StarMapFlatFallback,
  StarMapSpaceBackdrop,
  useNerveSessionVisual,
  mapModeToInitialPhase,
  RemoteGlobeEngine,
  PresenceMarkersLayer,
  NerveArcRuntime,
  latLngToVector3,
  greatCirclePoints,
  lanOrbitPosition,
  parseBrandColor,
  qualityFromRtt,
  nerveSpeedForQuality,
  nerveParticleCount,
  nerveArcSegments,
  qualityLabel,
  NERVE_QUALITY_COLOR,
  type RemoteGlobeProps,
  type RemoteStarMapHudProps,
  type RemoteHistoryOrbitItem,
  type RemoteStarMapDemoProps,
  type StarMapFlatFallbackProps,
  type StarMapSpaceBackdropProps,
  type UseNerveSessionVisualOptions,
  type NerveSessionVisualApi,
  type StarMapPresenceNode,
  type NerveLinkSpec,
  type NervePhase,
  type NerveQuality,
  type AssistVisualMode,
  type RemoteGlobeEngineOptions,
  type GlobePowerMode,
} from '../../components/fx/RemoteStarMap'
export { FloralRadiance, type FloralRadianceProps } from '../../components/fx/FloralRadiance'
export { VanGoghTree, type VanGoghTreeProps } from '../../components/fx/VanGoghTree'
export { VioletBloom, type VioletBloomProps } from '../../components/fx/VioletBloom'
export { SeasonsTree, type SeasonsTreeProps } from '../../components/fx/SeasonsTree'
export { StepSkyCanvas, type StepSkyCanvasProps } from '../../components/fx/StepSkyCanvas'
export { FloralRadianceEngine } from '../../components/fx/engines/floralRadianceEngine'
export { VanGoghTreeEngine } from '../../components/fx/engines/vanGoghTreeEngine'
export { VioletBloomEngine } from '../../components/fx/engines/violetBloomEngine'
export { SeasonsTreeEngine } from '../../components/fx/engines/seasonsTreeEngine'
export { StepSkyEngine } from '../../components/fx/engines/stepSkyEngine'
export type { FloralTheme, FlowerInstance, FloralPalette } from '../../components/fx/engines/floralTypes'
export type { VanGoghSpiralNode, TreeBranch, VanGoghTreeConfig } from '../../components/fx/engines/vanGoghTreeTypes'
export type { SeasonKey, SeasonPanel, SeasonalParticle } from '../../components/fx/engines/seasonsTreeTypes'
export type { CobblestoneTile, SkyTheme, SkyPresetDefinition, StepSkyConfig } from '../../components/fx/engines/stepSkyTypes'
export { CosmicOrbitCanvas, type CosmicOrbitCanvasProps } from '../../components/fx/CosmicOrbitCanvas'
export { CosmicOrbitEngine } from '../../components/fx/engines/cosmicOrbitEngine'
export { CosmicOrbitRenderer } from '../../components/fx/engines/cosmicOrbitRenderer'
export { OrbitChromaFieldPart } from '../../components/fx/parts/cosmicOrbit/orbitChromaFieldPart'
export { OrbitRingPart } from '../../components/fx/parts/cosmicOrbit/orbitRingPart'
export { CelestialCorePart } from '../../components/fx/parts/cosmicOrbit/celestialCorePart'
export { PolarJetPart } from '../../components/fx/parts/cosmicOrbit/polarJetPart'
export { StarSparklePart } from '../../components/fx/parts/cosmicOrbit/starSparklePart'
export { CodeOverlayPart } from '../../components/fx/parts/cosmicOrbit/codeOverlayPart'
export {
  DEFAULT_COSMIC_ORBIT_CONFIG,
  type CosmicOrbitConfig,
  type OrbitRingConfig,
  type CelestialCoreConfig,
  type PolarJetConfig,
  type StarSparkleConfig,
  type CodeOverlayConfig,
  type OrbitChromaPalette,
  type LuminanceAnchor,
  type UpdraftParticleConfig,
} from '../../components/fx/engines/cosmicOrbitTypes'
export { CircularRainbowCanvas, type CircularRainbowCanvasProps } from '../../components/fx/CircularRainbowCanvas'
export { CircularRainbowEngine } from '../../components/fx/engines/circularRainbowEngine'
export { HaloPrismRingPart } from '../../components/fx/parts/circularRainbow/haloPrismRingPart'
export { WaterfallMistPart } from '../../components/fx/parts/circularRainbow/waterfallMistPart'
export { GrandBridgePart } from '../../components/fx/parts/circularRainbow/grandBridgePart'
export { SpectralRipplePart } from '../../components/fx/parts/circularRainbow/spectralRipplePart'
export {
  DEFAULT_CIRCULAR_RAINBOW_CONFIG,
  type CircularRainbowConfig,
  type HaloPrismRingConfig,
  type WaterfallMistConfig,
  type GrandBridgeConfig,
  type SpectralRippleConfig,
} from '../../components/fx/engines/circularRainbowTypes'

export { CosmicNebulaCanvas, type CosmicNebulaCanvasProps } from '../../components/fx/CosmicNebulaCanvas'
export { CosmicNebulaEngine } from '../../components/fx/engines/cosmicNebulaEngine'
export { CosmicNebulaRenderer } from '../../components/fx/engines/cosmicNebulaRenderer'
export { TextureChromaFieldPart } from '../../components/fx/parts/cosmicNebula/textureChromaFieldPart'
export { VolumetricNebulaGasPart } from '../../components/fx/parts/cosmicNebula/volumetricNebulaGasPart'
export { SpatialConstellationPart } from '../../components/fx/parts/cosmicNebula/spatialConstellationPart'
export { GravitationalLensPart } from '../../components/fx/parts/cosmicNebula/gravitationalLensPart'
export { CosmicCometPart } from '../../components/fx/parts/cosmicNebula/cosmicCometPart'
export {
  DEFAULT_COSMIC_NEBULA_CONFIG,
  type CosmicNebulaConfig,
  type NebulaChromaPalette,
  type LuminanceHotspot,
  type TextureDustParticle,
  type VolumetricGasNode,
  type SpatialStar,
  type CosmicComet,
} from '../../components/fx/engines/cosmicNebulaTypes'

export {
  InteractiveMeshCanvas,
  type InteractiveMeshCanvasProps,
} from '../../components/InteractiveMeshCanvas'

export {
  RemoteArtifactStage,
  RemoteArtifactBar,
  RemoteArtifactOrbit,
  buildEyeLogoSvg,
  captureEyeLogoPng,
  downloadEyeLogoPng,
  dispatchArtifactLaser,
  ARTIFACT_LASER_EVENT,
  fireScreenBeam,
  playDesktopZap,
  readLaserMuzzle,
  redrawStageCanvas,
  EYE_VISUAL_SPEC,
  RemoteArtifactStageEngine,
  ARTIFACT_LABELS,
  QUALITY_ORDER,
  type RemoteArtifactStageProps,
  type RemoteArtifactBarProps,
  type RemoteArtifactOrbitProps,
  type RemoteArtifactKey,
  type RemoteArtifactStageState,
  type RemoteArtifactStageCallbacks,
  type RemoteArtifactAnchor,
  type RemoteArtifactQualityLevel,
} from '../../components/fx/RemoteArtifacts'
export {
  HoldOrbitDial,
  mountHoldOrbitDial,
  type HoldOrbitAction,
  type HoldOrbitHandle,
} from '../../components/RadialOrbit/HoldOrbitDial'
export { layoutHoldOrbit, type OrbitSector, type OrbitSlot } from '../../components/RadialOrbit/geometry'
export { RadialArcNode, RadialOrbitGlass } from '../../components/RadialOrbit/RadialOrbitGlass'
export {
  NexusSphere3D,
  NexusSphereEngine,
  type NexusSphere3DProps,
  type NexusSphereEngineOptions,
  type SpherePhase,
} from '../../components/fx/NexusSphere3D'
