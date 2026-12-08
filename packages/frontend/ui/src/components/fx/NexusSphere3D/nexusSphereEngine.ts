/**
 * Three.js 能量球体引擎（Plasma Core + 晶格外壳 + 三轴星环 + 粒子星云 + 跃迁冲击波）
 */
import * as THREE from 'three';
import { CORE_FRAG, CORE_VERT, createGlowTexture, type SpherePhase } from './nexusSphereShaders';

export type { SpherePhase };

export interface NexusSphereEngineOptions {
  brandColor: string;
  onSphereClick?: () => void;
  onHoverChange?: (hovering: boolean) => void;
}

export class NexusSphereEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private root = new THREE.Group();
  private coreMat: THREE.ShaderMaterial;
  private coreMesh: THREE.Mesh;
  private wireMesh: THREE.LineSegments;
  private rings: THREE.Group[] = [];
  private particles: THREE.Points;
  private shockwave: THREE.Mesh;
  private shockTime = -1;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2(-9, -9);
  private targetScaleVec = new THREE.Vector3(1, 1, 1);
  private hovering = false;
  private phase: SpherePhase = 'idle';
  private dragRotX = 0;
  private dragRotY = 0;
  private dragging = false;
  private lastX = 0;
  private lastY = 0;
  private movedDist = 0;
  private animId: number | null = null;
  private startTimeMs = performance.now();
  private lastFrameMs = performance.now();
  private destroyed = false;
  private options: NexusSphereEngineOptions;
  private glowTex: THREE.CanvasTexture;
  private cleanupEvents?: () => void;

  constructor(private canvas: HTMLCanvasElement, options: NexusSphereEngineOptions) {
    this.options = options;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x000000, 0);

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.camera.position.set(0, 0, 7.0);

    const brand = new THREE.Color(options.brandColor || '#10b981');
    const accent = brand.clone().offsetHSL(0.08, 0.1, 0.12);
    this.glowTex = createGlowTexture();

    // 1. 等离子内核球
    this.coreMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uEnergy: { value: 0.25 },
        uHover: { value: 0 },
        uBrand: { value: brand },
        uAccent: { value: accent },
      },
      vertexShader: CORE_VERT,
      fragmentShader: CORE_FRAG,
      transparent: true,
    });
    this.coreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 5), this.coreMat);
    this.root.add(this.coreMesh);

    // 2. 精密晶格线框壳
    const edges = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.22, 2));
    this.wireMesh = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: brand, transparent: true, opacity: 0.34 }),
    );
    this.root.add(this.wireMesh);

    // 3. 三轴陀螺仪星环 + 能量卫星节点
    const ringSpecs = [
      { r: 1.54, tiltX: 0.55, tiltZ: 0.28, opacity: 0.48 },
      { r: 1.72, tiltX: -0.68, tiltZ: 0.52, opacity: 0.32 },
      { r: 1.9, tiltX: 0.18, tiltZ: -0.82, opacity: 0.24 },
    ];
    for (const spec of ringSpecs) {
      const g = new THREE.Group();
      const ringGeo = new THREE.RingGeometry(spec.r - 0.012, spec.r + 0.012, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: brand,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: spec.opacity,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      g.add(ring);

      const sat = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: 0xffffff,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
        }),
      );
      sat.scale.set(0.24, 0.24, 1);
      sat.position.set(spec.r, 0, 0);
      g.add(sat);

      g.rotation.set(spec.tiltX, 0, spec.tiltZ);
      this.rings.push(g);
      this.root.add(g);
    }

    // 4. 220 个环绕粒子星云
    const count = 220;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const rad = 1.38 + Math.random() * 0.95;
      pos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = rad * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        map: this.glowTex,
        color: brand,
        size: 0.11,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    this.root.add(this.particles);

    // 5. 跃迁冲击波环
    this.shockwave = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 1.14, 72),
      new THREE.MeshBasicMaterial({
        color: brand,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      }),
    );
    this.root.add(this.shockwave);

    this.scene.add(this.root);
    this.bindEvents();
    this.animate();
  }

  private bindEvents() {
    const onMove = (e: PointerEvent) => {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (this.dragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        this.movedDist += Math.hypot(dx, dy);
        this.dragRotY += dx * 0.008;
        this.dragRotX = THREE.MathUtils.clamp(this.dragRotX + dy * 0.006, -0.7, 0.7);
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      }
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hit = this.raycaster.intersectObject(this.coreMesh).length > 0;
      if (hit !== this.hovering) {
        this.hovering = hit;
        this.canvas.style.cursor = hit ? 'pointer' : 'grab';
        this.options.onHoverChange?.(hit);
      }
    };
    const onDown = (e: PointerEvent) => {
      this.dragging = true;
      this.movedDist = 0;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    };
    const onUp = () => {
      const wasClick = this.dragging && this.movedDist < 6;
      this.dragging = false;
      if (wasClick) {
        this.raycaster.setFromCamera(this.pointer, this.camera);
        if (this.raycaster.intersectObject(this.coreMesh).length > 0) {
          this.triggerShockwave();
          this.options.onSphereClick?.();
        }
      }
    };
    this.canvas.addEventListener('pointermove', onMove);
    this.canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    this.cleanupEvents = () => {
      this.canvas.removeEventListener('pointermove', onMove);
      this.canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }

  setBrandColor(brandColor: string) {
    const brand = new THREE.Color(brandColor || '#10b981');
    const accent = brand.clone().offsetHSL(0.08, 0.1, 0.12);
    this.coreMat.uniforms.uBrand.value = brand;
    this.coreMat.uniforms.uAccent.value = accent;
    (this.wireMesh.material as THREE.LineBasicMaterial).color.copy(brand);
    (this.particles.material as THREE.PointsMaterial).color.copy(brand);
    (this.shockwave.material as THREE.MeshBasicMaterial).color.copy(brand);
    for (const g of this.rings) {
      const ring = g.children[0] as THREE.Mesh | undefined;
      if (ring) (ring.material as THREE.MeshBasicMaterial).color.copy(brand);
    }
  }

  triggerShockwave() {
    this.shockTime = 0;
  }

  setPhase(phase: SpherePhase) {
    this.phase = phase;
  }

  resize(width: number, height: number) {
    if (this.destroyed || width <= 0 || height <= 0) return;
    const aspect = width / height;
    this.camera.aspect = aspect;
    this.camera.position.z = aspect < 1 ? Math.min(11, 7.0 / aspect) : 7.0;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private animate = () => {
    if (this.destroyed) return;
    this.animId = requestAnimationFrame(this.animate);
    const now = performance.now();
    const dt = Math.min((now - this.lastFrameMs) / 1000, 0.05);
    this.lastFrameMs = now;
    const elapsed = (now - this.startTimeMs) / 1000;

    const targetEnergy =
      this.phase === 'launching' ? 1.0 : this.phase === 'verified' ? 0.78 : this.phase === 'ready' ? 0.55 : 0.22;
    const curEnergy = this.coreMat.uniforms.uEnergy.value as number;
    this.coreMat.uniforms.uEnergy.value = THREE.MathUtils.lerp(curEnergy, targetEnergy, 0.08);
    this.coreMat.uniforms.uHover.value = THREE.MathUtils.lerp(this.coreMat.uniforms.uHover.value as number, this.hovering ? 1 : 0, 0.12);
    this.coreMat.uniforms.uTime.value = elapsed;

    const speed = this.phase === 'launching' ? 2.4 : this.phase === 'ready' ? 0.85 : 0.42;
    this.coreMesh.rotation.y += dt * speed * 0.45;
    this.wireMesh.rotation.y -= dt * speed * 0.32;
    this.wireMesh.rotation.x += dt * speed * 0.16;
    this.particles.rotation.y += dt * speed * 0.5;
    this.particles.rotation.z += dt * speed * 0.14;

    this.rings.forEach((r, idx) => {
      r.rotation.y += dt * speed * (idx % 2 === 0 ? 0.9 : -0.75) * (1 + idx * 0.25);
    });

    const targetScale = this.hovering ? 1.06 : this.phase === 'launching' ? 1.08 : 1.0;
    this.targetScaleVec.setScalar(targetScale);
    this.root.scale.lerp(this.targetScaleVec, 0.1);
    if (!this.dragging) {
      this.dragRotX = THREE.MathUtils.lerp(this.dragRotX, 0, 0.03);
      this.dragRotY = THREE.MathUtils.lerp(this.dragRotY, 0, 0.03);
    }
    this.root.rotation.x = this.dragRotX;
    this.root.rotation.y = this.dragRotY;

    if (this.shockTime >= 0) {
      this.shockTime += dt * 1.9;
      const s = 1 + this.shockTime * 2.2;
      this.shockwave.scale.set(s, s, 1);
      (this.shockwave.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.85 * (1 - this.shockTime));
      if (this.shockTime >= 1) this.shockTime = -1;
    }

    this.renderer.render(this.scene, this.camera);
  };

  destroy() {
    this.destroyed = true;
    this.cleanupEvents?.();
    if (this.animId !== null) cancelAnimationFrame(this.animId);
    this.glowTex.dispose();
    this.renderer.dispose();
  }
}
