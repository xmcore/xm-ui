/**
 * 幻境灵壁 - 20 阶特效引擎工厂 (Engine Factory)
 * 单文件 < 300 行，统一实例化 P0 / P1 / P2 全阶动态引擎
 */
import { IEffectEngine, EffectType } from './effectTypes';
import { MirageParticleEngine, ParticleConfig } from './particleShaders';
import { WebGLParticleEngine } from './webglParticleEngine';
import { WaterRippleEngine } from './waterRippleEngine';
import { VanGoghEngine } from './vanGoghEngine';
import { QuantumGlitchEngine } from './glitchEngine';
import { FluidEngine } from './fluidEngine';
import { CrystalEngine } from './crystalEngine';
import { ParallaxEngine } from './parallaxEngine';
import { MagneticEngine } from './magneticEngine';
// 12 款全新进阶引擎与花境流光
import { FloralRadianceEngine } from './floralRadianceEngine';
import { VanGoghTreeEngine } from './vanGoghTreeEngine';
import { VioletBloomEngine } from './violetBloomEngine';
import { SeasonsTreeEngine } from './seasonsTreeEngine';
import { StepSkyEngine } from './stepSkyEngine';
import { CosmicOrbitEngine } from './cosmicOrbitEngine';
import { CircularRainbowEngine } from './circularRainbowEngine';
import { BlackHoleEngine } from './blackHoleEngine';
import { CyberAuroraEngine } from './cyberAuroraEngine';
import { MatrixRainEngine } from './matrixRainEngine';
import { AudioHologramEngine } from './audioHologramEngine';
import { FractalBloomEngine } from './fractalBloomEngine';
import { AbyssJellyEngine } from './abyssJellyEngine';
import { PlasmaLightningEngine } from './plasmaLightningEngine';
import { CosmicNebulaEngine } from './cosmicNebulaEngine';
import { SandAvalancheEngine } from './sandAvalancheEngine';
import { RetroCrtEngine } from './retroCrtEngine';
import { InfraredThermalEngine } from './infraredThermalEngine';
import { OrigamiPolyEngine } from './origamiPolyEngine';
import { CosmicPlanetEngine } from './cosmicPlanet';

export function createEffectEngine(
  type: EffectType,
  canvas: HTMLCanvasElement,
  particleConfig?: ParticleConfig
): IEffectEngine {
  switch (type) {
    // ── P0 旗舰 ──
    case 'cosmic_planet':
      return new CosmicPlanetEngine(canvas)
    case 'floral_radiance':
      return new FloralRadianceEngine(canvas)
    case 'black_hole':
      return new BlackHoleEngine(canvas)
    case 'cyber_aurora':
      return new CyberAuroraEngine(canvas)
    case 'matrix_rain':
      return new MatrixRainEngine(canvas)
    case 'water_ripple':
      return new WaterRippleEngine(canvas)
    case 'van_gogh':
      return new VanGoghEngine(canvas)
    case 'van_gogh_tree':
      return new VanGoghTreeEngine(canvas)
    case 'violet_bloom':
      return new VioletBloomEngine(canvas)
    case 'seasons_tree':
      return new SeasonsTreeEngine(canvas)
    case 'step_sky':
      return new StepSkyEngine(canvas)
    case 'cosmic_orbit':
      return new CosmicOrbitEngine(canvas)
    case 'circular_rainbow':
      return new CircularRainbowEngine(canvas)
    case 'quantum_glitch':
      return new QuantumGlitchEngine(canvas)

    // ── P1 进阶 ──
    case 'audio_hologram':
      return new AudioHologramEngine(canvas)
    case 'fractal_bloom':
      return new FractalBloomEngine(canvas)
    case 'abyss_jellyfish':
      return new AbyssJellyEngine(canvas)
    case 'plasma_lightning':
      return new PlasmaLightningEngine(canvas)
    case 'fluid_ink':
      return new FluidEngine(canvas)
    case 'crystal_facets':
      return new CrystalEngine(canvas)
    case 'depth_parallax':
      return new ParallaxEngine(canvas)

    // ── P2 探索 ──
    case 'cosmic_nebula':
      return new CosmicNebulaEngine(canvas)
    case 'sand_avalanche':
      return new SandAvalancheEngine(canvas)
    case 'retro_crt':
      return new RetroCrtEngine(canvas)
    case 'infrared_thermal':
      return new InfraredThermalEngine(canvas)
    case 'origami_poly':
      return new OrigamiPolyEngine(canvas)
    case 'magnetic_flow':
      return new MagneticEngine(canvas)

    // 默认回退到光子引力场（优先 WebGL2 GPU 硬件加速）
    case 'gravity_particles':
    default: {
      if (WebGLParticleEngine.isSupported(canvas)) {
        return new WebGLParticleEngine(canvas, particleConfig)
      }
      return new MirageParticleEngine(canvas, particleConfig)
    }
  }
}
