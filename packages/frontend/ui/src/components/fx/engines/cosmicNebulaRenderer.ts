/**
 * 幻境灵壁 / 全局公共视效 - 星云深空总装渲染器 (CosmicNebulaRenderer)
 * 调度底图纹理色谱场、等离子星云气团、3D 空间星体系统、黑洞引力透镜与色谱彗星等原子零件
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import {
  CosmicNebulaConfig,
  NebulaChromaPalette,
} from './cosmicNebulaTypes'
import { TextureChromaFieldPart } from '../parts/cosmicNebula/textureChromaFieldPart'
import { VolumetricNebulaGasPart } from '../parts/cosmicNebula/volumetricNebulaGasPart'
import { SpatialConstellationPart } from '../parts/cosmicNebula/spatialConstellationPart'
import { GravitationalLensPart } from '../parts/cosmicNebula/gravitationalLensPart'
import { CosmicCometPart } from '../parts/cosmicNebula/cosmicCometPart'

export class CosmicNebulaRenderer {
  // 原子零件
  public readonly chromaField: TextureChromaFieldPart
  public readonly nebulaGas: VolumetricNebulaGasPart
  public readonly constellation: SpatialConstellationPart
  public readonly gravitationalLens: GravitationalLensPart
  public readonly comet: CosmicCometPart

  // 3D 摄像机欧拉角姿态与视差倾角
  private yaw = 0
  private pitch = 0
  private targetYaw = 0
  private targetPitch = 0

  // 渲染时钟
  private time = 0

  constructor(private config: CosmicNebulaConfig) {
    this.chromaField = new TextureChromaFieldPart(config)
    this.nebulaGas = new VolumetricNebulaGasPart(config)
    this.constellation = new SpatialConstellationPart(config)
    this.gravitationalLens = new GravitationalLensPart()
    this.comet = new CosmicCometPart(config)
  }

  public updateConfig(cfg: Partial<CosmicNebulaConfig>) {
    this.config = { ...this.config, ...cfg }
    this.chromaField.setConfig(this.config)
    this.nebulaGas.setConfig(this.config)
    this.constellation.setConfig(this.config)
    this.comet.setConfig(this.config)
  }

  public resize(w: number, h: number) {
    this.constellation.initStars(w, h)
    const pal = this.chromaField.getPalette()
    const spots = this.chromaField.getHotspots()
    this.nebulaGas.rebuildGasNodes(pal, spots, w, h)
  }

  public onImageAnalyzed(
    imgCanvas: HTMLCanvasElement,
    imgCtx: CanvasRenderingContext2D,
    w: number,
    h: number
  ) {
    this.chromaField.analyzeAndApplyImage(imgCanvas, imgCtx, w, h)
    const pal = this.chromaField.getPalette()
    const spots = this.chromaField.getHotspots()
    this.nebulaGas.rebuildGasNodes(pal, spots, w, h)
  }

  public setPointerPosition(relX: number, relY: number, isHover: boolean, w: number, h: number) {
    const sens = this.config.mouseSensitivity
    this.targetYaw = (relX - 0.5) * 0.45 * sens
    this.targetPitch = (relY - 0.5) * 0.35 * sens
    this.gravitationalLens.setPointer(relX * w, relY * h, isHover)
  }

  public render(
    ctx: CanvasRenderingContext2D,
    imgCanvas: HTMLCanvasElement | null,
    w: number,
    h: number,
    dt: number
  ) {
    if (w <= 0 || h <= 0) return
    this.time += dt

    // 1. 3D 相机惯性倾角 Lerp 插值平滑过渡
    this.yaw += (this.targetYaw - this.yaw) * Math.min(1.0, dt * 4.2)
    this.pitch += (this.targetPitch - this.pitch) * Math.min(1.0, dt * 4.2)

    // 2. 恒定极慢深空星空轴旋转
    this.yaw += dt * 0.025

    // 3. 应用黑洞引力摄动对星辰的牵引
    const pointer = this.gravitationalLens.getPointer()
    if (pointer.isHover) {
      this.constellation.applyGravitationalPull(pointer.x, pointer.y, w, h, 1.2)
    }

    // 4. 清理主画布并分层渲染流水线
    ctx.clearRect(0, 0, w, h)

    // 管线第 1 阶：底图全景高清呈现与自适应深空暗场融合
    this.chromaField.renderBackground(ctx, imgCanvas, w, h)

    // 管线第 2 阶：底图主色派生的动态体积星云等离子雾
    this.nebulaGas.render(ctx, w, h, this.time, this.yaw, this.pitch)

    // 管线第 3 阶：依附于底图纹理高光的微光星尘流 (Texture Micro-Stardust)
    this.chromaField.updateAndRenderDust(ctx, w, h, this.time, this.yaw, this.pitch)

    // 管线第 4 阶：3D 空间星体系统 (底图色蕴注入 + 十字衍射星芒)
    this.constellation.updateAndRender(ctx, w, h, this.time, this.yaw, this.pitch, this.chromaField)

    // 管线第 5 阶：黑洞引力透镜时空弯曲光环与能量涟漪
    const pal = this.chromaField.getPalette()
    this.gravitationalLens.updateAndRender(ctx, dt, this.time, pal)

    // 管线第 6 阶：划空色谱流星雨 (Cosmic Comets)
    this.comet.updateAndRender(ctx, w, h, pal)
  }
}
