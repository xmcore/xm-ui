/**
 * @file paperDeformEngine.ts
 * @description 3D 纸张揉皱与撕裂物理仿真引擎 (Three.js WebGL + 纯 Web Audio 声学合成)
 * 严格执行 docs/standards/ 规范，单文件 ≤ 300 行
 */
import * as THREE from 'three';
import { NOISE_GLSL } from './paperDeformShader';

const vertexShader = `
uniform float uTime;
uniform float uSqueeze;
uniform vec2 uHandCenter;
uniform float uWrinkleIntensity;
uniform float uTearProgress;
varying vec2 vUv;
varying float vDepth;
varying vec3 vNormalVec;
varying float vSeamDist;

${NOISE_GLSL}

void main() {
  vUv = uv;
  vec3 pos = position;
  vec2 delta = pos.xy - uHandCenter;
  float dist = length(delta);
  float pull = smoothstep(1.8, 0.0, dist) * uSqueeze;
  pos.xy = mix(pos.xy, uHandCenter, pull * 0.65);

  float n1 = snoise(vec3(pos.xy * 3.5, uTime * 0.05));
  float n2 = snoise(vec3(pos.xy * 8.0, 12.3)) * 0.5;
  float wrinkles = (n1 + n2) * uWrinkleIntensity * uSqueeze;
  pos.z += wrinkles * 0.45;
  float curl = sin(pos.x * 2.5) * cos(pos.y * 2.5) * uSqueeze * 0.2;
  pos.z += curl;

  float seamX = snoise(vec3(pos.y * 5.0, 0.0, 0.0)) * 0.12;
  vSeamDist = pos.x - seamX;

  if (uTearProgress > 0.001) {
    if (pos.x < seamX) {
      pos.x -= uTearProgress * 1.5;
      pos.y -= uTearProgress * 0.5;
      pos.z += uTearProgress * 0.8;
      pos.xy = rotate2D(pos.xy, -uTearProgress * 0.35);
    } else {
      pos.x += uTearProgress * 1.5;
      pos.y -= uTearProgress * 0.65;
      pos.z += uTearProgress * 0.9;
      pos.xy = rotate2D(pos.xy, uTearProgress * 0.4);
    }
  }

  vDepth = pos.z;
  vNormalVec = normalize(vec3(-wrinkles * 1.5, -curl * 1.2, 1.0));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;

const fragmentShader = `
uniform sampler2D uTexture;
uniform float uSqueeze;
uniform float uTearProgress;
varying vec2 vUv;
varying float vDepth;
varying vec3 vNormalVec;
varying float vSeamDist;

${NOISE_GLSL}

void main() {
  vec4 texColor = texture2D(uTexture, vUv);
  vec3 lightDir = normalize(vec3(0.3, 0.6, 0.8));
  float diff = max(dot(vNormalVec, lightDir), 0.0);
  float shadow = mix(1.0, 0.65 + diff * 0.35, clamp(uSqueeze * 1.2, 0.0, 1.0));
  float creaseEdge = abs(vDepth) * 3.0 * uSqueeze;
  vec3 highlight = vec3(0.9, 0.95, 1.0) * clamp(creaseEdge * 0.3, 0.0, 0.4);

  if (uTearProgress > 0.01) {
    float fiber = snoise(vec3(vUv * 50.0, 1.0)) * 0.04;
    float tearVoid = uTearProgress * 0.16 + fiber;
    if (abs(vSeamDist) < tearVoid) {
      discard;
    }
  }
  gl_FragColor = vec4(texColor.rgb * shadow + highlight, texColor.a);
}
`;

export class PaperDeformEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.OrthographicCamera | null = null;
  private mesh: THREE.Mesh | null = null;
  private material: THREE.ShaderMaterial | null = null;
  private texture: THREE.CanvasTexture | null = null;
  private currentSqueeze = 0;
  private targetSqueeze = 0;
  private currentTear = 0;
  private targetTear = 0;
  private animId = 0;
  private isRunning = false;
  private resetTimer: any = null;
  private onRestCallback: (() => void) | null = null;

  constructor(container: HTMLElement) {
    this.container = container;
    this.init();
  }

  private init() {
    const w = this.container.clientWidth || 300;
    const h = this.container.clientHeight || 300;
    const aspect = w / h;
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-aspect, aspect, 1, -1, 0.1, 10);
    this.camera.position.z = 2;

    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
    this.container.appendChild(this.renderer.domElement);

    const canvas = document.createElement('canvas');
    canvas.width = 16; canvas.height = 16;
    this.texture = new THREE.CanvasTexture(canvas);

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uTexture: { value: this.texture },
        uSqueeze: { value: 0 },
        uHandCenter: { value: [0, 0] },
        uWrinkleIntensity: { value: 1.5 },
        uTearProgress: { value: 0 },
      },
      transparent: true,
      side: THREE.DoubleSide,
    });

    const geo = new THREE.PlaneGeometry(aspect * 2, 2, 48, 48);
    this.mesh = new THREE.Mesh(geo, this.material);
    this.scene.add(this.mesh);
  }

  public updateTexture(sourceCanvas: HTMLCanvasElement) {
    if (!this.material) return;
    this.texture?.dispose();
    this.texture = new THREE.CanvasTexture(sourceCanvas);
    this.texture.minFilter = THREE.LinearFilter;
    this.texture.needsUpdate = true;
    this.material.uniforms.uTexture.value = this.texture;
    this.material.uniformsNeedUpdate = true;
    this.renderOnce();
  }

  public setOnRest(cb: (() => void) | null) {
    this.onRestCallback = cb;
  }

  public triggerCrumple(intensity = 0.95, durationMs = 750) {
    this.targetSqueeze = intensity;
    this.targetTear = 0;
    this.playAudio('crumple');
    if (!this.isRunning) this.startLoop();
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => {
      this.targetSqueeze = 0;
      if (!this.isRunning) this.startLoop();
    }, durationMs);
  }

  public triggerTear(progress = 1.0, durationMs = 750) {
    this.targetTear = progress;
    this.targetSqueeze = 0;
    this.playAudio('tear');
    if (!this.isRunning) this.startLoop();
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => {
      this.targetTear = 0;
      if (!this.isRunning) this.startLoop();
    }, durationMs);
  }

  private startLoop() {
    if (this.isRunning) return;
    this.isRunning = true;
    const loop = (t: number) => {
      if (!this.isRunning) return;
      this.currentSqueeze += (this.targetSqueeze - this.currentSqueeze) * 0.12;
      this.currentTear += (this.targetTear - this.currentTear) * 0.14;
      if (this.material) {
        this.material.uniforms.uTime.value = t * 0.001;
        this.material.uniforms.uSqueeze.value = this.currentSqueeze;
        this.material.uniforms.uTearProgress.value = this.currentTear;
      }
      this.renderOnce();
      if (this.currentSqueeze < 0.002 && this.targetSqueeze < 0.002 && this.currentTear < 0.002 && this.targetTear < 0.002) {
        this.currentSqueeze = 0;
        this.currentTear = 0;
        this.isRunning = false;
        if (this.onRestCallback) {
          const cb = this.onRestCallback;
          this.onRestCallback = null;
          cb();
        }
        return;
      }
      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  private renderOnce() {
    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private playAudio(type: 'crumple' | 'tear') {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const dur = 0.4;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        const crackle = Math.random() > 0.93 ? (Math.random() * 2 - 1) * 1.5 : 0;
        data[i] = (white * 0.5 + crackle) * Math.exp((-i / data.length) * 2.0);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(type === 'tear' ? 2400 : 1200, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(type === 'tear' ? 600 : 400, ctx.currentTime + dur);
      filter.Q.setValueAtTime(3.0, ctx.currentTime);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start(); src.stop(ctx.currentTime + dur);
    } catch (_) {}
  }

  public destroy() {
    this.isRunning = false;
    cancelAnimationFrame(this.animId);
    clearTimeout(this.resetTimer);
    this.onRestCallback = null;
    this.renderer?.dispose();
    this.renderer?.domElement.remove();
    this.mesh?.geometry.dispose();
    this.material?.dispose();
    this.texture?.dispose();
  }
}
