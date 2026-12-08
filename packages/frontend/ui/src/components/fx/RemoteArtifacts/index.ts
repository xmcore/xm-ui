/**
 * 远控三法宝主舞台（@xmcore/ui · fx/RemoteArtifacts）
 * 千里眼 / 顺风耳 / 照妖镜，单 WebGL 上下文，绑定远控真实画面 · 声音 · 隐身。
 */
export { RemoteArtifactStage, type RemoteArtifactStageProps } from './RemoteArtifactStage'
export { RemoteArtifactBar, type RemoteArtifactBarProps } from './RemoteArtifactBar'
export { RemoteArtifactOrbit, type RemoteArtifactOrbitProps } from './RemoteArtifactOrbit'
export { RemoteArtifactStageEngine } from './remoteArtifactStageEngine'
export { EYE_VISUAL_SPEC } from './eyeVisualSpec'
export { buildEyeLogoSvg } from './buildEyeLogoSvg'
export { captureEyeLogoPng, downloadEyeLogoPng, type EyeLogoBakeOptions } from './captureEyeLogo'
export { dispatchArtifactLaser, ARTIFACT_LASER_EVENT } from './parts/eyeLaserFx'
export { fireScreenBeam, playDesktopZap } from './parts/screenBeam'
export { readLaserMuzzle } from './parts/laserMuzzle'
export { redrawStageCanvas } from './parts/postFx'
export {
  ARTIFACT_LABELS,
  QUALITY_ORDER,
  type RemoteArtifactKey,
  type RemoteArtifactStageState,
  type RemoteArtifactStageCallbacks,
  type RemoteArtifactAnchor,
  type RemoteQualityLevel as RemoteArtifactQualityLevel,
} from './types'
