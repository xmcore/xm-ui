/** RubikMediaCubeEngine — 魔方 + 粒子核 + 歌词环 WebGL 总装（≤300 行） */
import * as THREE from 'three';
import { buildRubikCubies, createFallbackCoverTexture, type BuildRubikCubiesResult } from './rubikCubieGeometry';
import { createRubikParticleCore, type RubikParticleCoreSystem } from './rubikParticleCore';
import { RubikLayerController } from './rubikLayerTurn';
import { bindRubikPointerInteraction } from './rubikPointerInteraction';
import { createRubikLyricOrbit, type RubikLyricOrbitSystem } from './rubikLyricOrbit';
import { createRubikGlassEnvironment, type RubikGlassEnvironment } from './rubikGlassEnvironment';
import { parseCssColorForThree } from './rubikCssColor';
import { captureRendererPoster, loadCoverImage } from './rubikCoverLoader';

export interface RubikEngineOptions {
  container: HTMLElement;
  accentColor?: string;
  onScrambleStateChange?: (scrambled: boolean) => void;
  sampleAudio?: () => { bass: number; treble: number };
  initialRotation?: { rotX: number; rotY: number };
}

const CAMERA_Z = 6.9;

export class RubikMediaCubeEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private rootGroup: THREE.Group;
  private cubiesBundle: BuildRubikCubiesResult;
  private particleCore: RubikParticleCoreSystem;
  private lyricOrbit: RubikLyricOrbitSystem;
  private glassEnv: RubikGlassEnvironment;
  private layerCtrl: RubikLayerController;
  private fallbackTex: THREE.CanvasTexture;
  private currentCoverTex: THREE.Texture | null = null;
  private currentCoverUrl = '';
  private coverPending = false;
  private firstFrameCb: (() => void) | null = null;

  private cubieSize = 0.74;
  private stepPitch = 0.765;

  private isPlaying = false;
  private isActive = true;
  private rhythmEnergy = 0;
  private sampleAudio?: () => { bass: number; treble: number };

  private rotX = -0.3;
  private rotY = 0.62;
  private isHovered = false;
  private isDragging = false;

  private rafId: number | null = null;
  private lastNow = 0;
  private elapsed = 0;
  private resizeObserver: ResizeObserver | null = null;
  private unbindPointer: (() => void) | null = null;
  private disposed = false;
  private accentCss?: string;

  constructor(opts: RubikEngineOptions) {
    this.container = opts.container;
    this.sampleAudio = opts.sampleAudio;
    this.accentCss = opts.accentColor;
    const accent = parseCssColorForThree(opts.accentColor);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(37, 1, 0.1, 60);
    this.camera.position.set(0, 0.08, CAMERA_Z);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    const dom = this.renderer.domElement;
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.display = 'block';
    dom.style.touchAction = 'none';
    dom.style.cursor = 'grab';
    this.container.appendChild(dom);

    this.glassEnv = createRubikGlassEnvironment(this.renderer, this.scene, accent);

    if (opts.initialRotation) ({ rotX: this.rotX, rotY: this.rotY } = opts.initialRotation);
    this.rootGroup = new THREE.Group();
    this.rootGroup.rotation.set(this.rotX, this.rotY, 0);
    this.scene.add(this.rootGroup);

    this.fallbackTex = createFallbackCoverTexture('#e11d48');
    this.cubiesBundle = buildRubikCubies(this.rootGroup, this.cubieSize, accent, this.fallbackTex);
    this.particleCore = createRubikParticleCore(this.stepPitch * 1.48, accent);
    this.rootGroup.add(this.particleCore.group);
    // 光带半径须大于魔方体对角投影（≈1.62~1.9），否则棱角会穿环
    this.lyricOrbit = createRubikLyricOrbit(this.scene, this.stepPitch * 2.78, accent);

    this.layerCtrl = new RubikLayerController(
      this.cubiesBundle.cubies,
      opts.onScrambleStateChange,
    );

    this.unbindPointer = bindRubikPointerInteraction({
      dom,
      camera: this.camera,
      rootGroup: this.rootGroup,
      cubies: this.cubiesBundle.cubies,
      layerCtrl: this.layerCtrl,
      getRotation: () => ({ rotX: this.rotX, rotY: this.rotY }),
      setRotation: (rx, ry) => {
        this.rotX = rx;
        this.rotY = ry;
      },
      onHoverChange: (h) => { this.isHovered = h; },
      onDraggingChange: (d) => {
        this.isDragging = d;
        dom.style.cursor = d ? 'grabbing' : 'grab';
      },
    });

    this.syncSize();
    this.resizeObserver = new ResizeObserver(() => this.syncSize());
    this.resizeObserver.observe(this.container);
    this.startLoop();
  }

  private syncSize() {
    if (this.disposed) return;
    const w = Math.max(180, this.container.clientWidth || 320);
    const h = Math.max(180, this.container.clientHeight || 320);
    this.camera.aspect = w / h;
    // 窄容器时相机后退，保证环绕歌词光带左右不出画
    this.camera.position.z = CAMERA_Z * Math.max(1, 1.12 / (w / h));
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  public setCoverUrl(url: string, triggerTransition = true) {
    const clean = (url || '').trim();
    if (clean === this.currentCoverUrl) return;
    const hadPrev = this.currentCoverUrl !== '';
    this.currentCoverUrl = clean;

    this.coverPending = clean !== '';
    if (!clean) {
      this.applyTexture(this.fallbackTex);
      return;
    }

    const loadTex = (imgEl: HTMLImageElement, canSamplePixels: boolean) => {
      if (this.disposed || clean !== this.currentCoverUrl) return;
      const tex = new THREE.Texture(imgEl);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;

      const prevTex = this.currentCoverTex;
      this.currentCoverTex = tex;
      this.coverPending = false;
      this.applyTexture(tex);
      prevTex?.dispose();

      if (canSamplePixels) {
        this.particleCore.applyPaletteFromImage(imgEl, parseCssColorForThree(this.accentCss));
      }
      if (hadPrev && triggerTransition) {
        this.particleCore.triggerBurst(1.35);
        this.lyricOrbit.triggerPulse(1.05);
        this.layerCtrl.triggerMagneticSolve(1.15);
      }
    };

    loadCoverImage(clean, loadTex, () => { if (clean === this.currentCoverUrl) this.coverPending = false; });
  }

  /** 首个「封面已贴好」的画面上屏后回调一次（封面 1.5 秒仍未到就不再等） */
  public whenFirstFrame(cb: () => void) { this.firstFrameCb = cb; }

  /** 当前画面快照（data URL，带透明通道），跨窗口接力用 */
  public capturePoster() { return this.disposed ? null : captureRendererPoster(this.renderer, this.scene, this.camera); }

  private applyTexture(tex: THREE.Texture) {
    this.cubiesBundle.setCoverTexture(tex);
  }

  public setPlaybackState(playing: boolean, rhythmEnergy = 0) {
    this.isPlaying = playing;
    this.rhythmEnergy = rhythmEnergy;
  }

  public setLyricLine(
    text: string,
    fallbackTitle?: string,
    meta?: { nextLine?: string; artist?: string; hasTimedLyrics?: boolean; lineDuration?: number },
  ) {
    this.lyricOrbit.setLyricState({ currentLine: text, title: fallbackTitle, ...meta });
  }

  public setActive(active: boolean) {
    if (this.isActive === active) return;
    this.isActive = active;
    if (active) this.startLoop();
    else this.stopLoop();
  }

  public getRotation() {
    return { rotX: this.rotX, rotY: this.rotY };
  }

  public scramble() {
    this.particleCore.triggerBurst(0.75);
    this.lyricOrbit.triggerPulse(0.95);
    this.layerCtrl.triggerPlayfulScramble(3);
  }

  public solve() {
    this.particleCore.triggerBurst(1.1);
    this.lyricOrbit.triggerPulse(0.85);
    this.layerCtrl.triggerMagneticSolve(0.75);
  }

  private startLoop() {
    if (this.rafId !== null || this.disposed) return;
    this.lastNow = performance.now();
    const tick = (now: number) => {
      if (this.disposed || !this.isActive) {
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(tick);
      if (typeof document !== 'undefined' && document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
      this.lastNow = now;
      this.elapsed += dt;

      const sampled = this.sampleAudio ? this.sampleAudio() : null;
      const bass = sampled ? sampled.bass : this.isPlaying ? this.rhythmEnergy * 0.85 : 0;
      const treble = sampled ? sampled.treble : this.isPlaying ? this.rhythmEnergy * 0.55 : 0;

      const breathingGap = this.isPlaying
        ? 0.02 + Math.pow(bass, 1.15) * 0.15
        : 0.012 + Math.sin(this.elapsed * 1.8) * 0.006;
      this.layerCtrl.update(dt, this.elapsed, this.stepPitch, breathingGap, this.isPlaying, bass);
      this.particleCore.update(dt, this.elapsed, bass, treble, this.isPlaying);
      this.lyricOrbit.update(dt, this.elapsed, bass, treble, this.isPlaying, {
        breathingGap, stepPitch: this.stepPitch,
        motionBlend: this.layerCtrl.getLyricMotionBlend(breathingGap, this.stepPitch),
      });
      this.cubiesBundle.setEnergy(this.isPlaying ? bass : 0);
      this.glassEnv.update(this.elapsed, bass, this.isPlaying);

      if (!this.isDragging && !this.isHovered) {
        const autoVel = this.isPlaying ? 0.38 + bass * 0.35 : 0.13;
        this.rotY += autoVel * dt;
        const targetX = -0.3 + Math.sin(this.elapsed * 0.85) * (this.isPlaying ? 0.11 : 0.05);
        this.rotX += (targetX - this.rotX) * Math.min(1, dt * 2.5);
      }
      this.rootGroup.rotation.set(this.rotX, this.rotY, Math.sin(this.elapsed * 0.6) * 0.035);
      this.rootGroup.scale.setScalar(this.isPlaying ? 1 + bass * 0.055 : 1);

      this.renderer.render(this.scene, this.camera);
      if (this.firstFrameCb && (!this.coverPending || this.elapsed > 1.5)) {
        const cb = this.firstFrameCb;
        this.firstFrameCb = null;
        cb();
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop() {
    if (this.rafId === null) return;
    cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  public dispose() {
    this.disposed = true;
    this.stopLoop();
    this.unbindPointer?.();
    this.resizeObserver?.disconnect();
    this.cubiesBundle.dispose();
    this.particleCore.dispose();
    this.lyricOrbit.dispose();
    this.glassEnv.dispose();
    this.fallbackTex.dispose();
    this.currentCoverTex?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
