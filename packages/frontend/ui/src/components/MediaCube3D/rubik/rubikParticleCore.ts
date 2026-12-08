/**
 * rubikParticleCore.ts — 魔方内部粒子能量星核 + 环绕封面原色星尘旋流场
 * 1. 内核粒子团：藏在 3×3×3 魔方中心，随重低音从磁悬浮缝隙向外迸发光芒
 * 2. 外围星轨流：环绕魔方缓慢公转，颜色实时采样自当前专辑封面像素，切歌时触发粒子涡流爆发
 * 单文件严格 ≤ 300 行
 */
import * as THREE from 'three';

const CORE_COUNT = 260;
const HALO_COUNT = 520;

function createSoftGlowSprite(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.28, 'rgba(255, 255, 255, 0.85)');
    g.addColorStop(0.65, 'rgba(255, 255, 255, 0.22)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export interface RubikParticleCoreSystem {
  group: THREE.Group;
  /** 从封面图片采样真实色彩注入粒子星云 */
  applyPaletteFromImage: (img: HTMLImageElement, fallbackAccent: THREE.Color) => void;
  /** 触发切歌/复原时的粒子脉冲爆发 */
  triggerBurst: (intensity?: number) => void;
  /** 每帧更新粒子运动与能量发光 */
  update: (dt: number, elapsed: number, bass: number, treble: number, isPlaying: boolean) => void;
  dispose: () => void;
}

export function createRubikParticleCore(
  cubeHalfExtent: number,
  initialAccent: THREE.Color,
): RubikParticleCoreSystem {
  const group = new THREE.Group();
  const sprite = createSoftGlowSprite();

  // ── 1. 中心发光能量球体 + 内核粒子流 ──
  const coreOrbGeo = new THREE.SphereGeometry(cubeHalfExtent * 0.34, 24, 24);
  const coreOrbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#eef6ff'),
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const coreOrb = new THREE.Mesh(coreOrbGeo, coreOrbMat);
  group.add(coreOrb);

  const corePos = new Float32Array(CORE_COUNT * 3);
  const coreDirs = new Float32Array(CORE_COUNT * 3);
  const coreColors = new Float32Array(CORE_COUNT * 3);
  const coreSeeds = new Float32Array(CORE_COUNT);

  for (let i = 0; i < CORE_COUNT; i++) {
    // 沿 6 条主缝隙平面与球面混合分布，使缝隙张开时粒子像能量束射出
    const u = Math.random() * 2 - 1;
    const theta = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const dx = s * Math.cos(theta);
    const dy = s * Math.sin(theta);
    const dz = u;
    coreDirs[i * 3] = dx;
    coreDirs[i * 3 + 1] = dy;
    coreDirs[i * 3 + 2] = dz;
    coreSeeds[i] = Math.random();

    const r = cubeHalfExtent * (0.2 + 0.65 * coreSeeds[i]);
    corePos[i * 3] = dx * r;
    corePos[i * 3 + 1] = dy * r;
    corePos[i * 3 + 2] = dz * r;

    coreColors[i * 3] = initialAccent.r;
    coreColors[i * 3 + 1] = initialAccent.g;
    coreColors[i * 3 + 2] = initialAccent.b;
  }

  const coreGeo = new THREE.BufferGeometry();
  coreGeo.setAttribute('position', new THREE.BufferAttribute(corePos, 3));
  coreGeo.setAttribute('color', new THREE.BufferAttribute(coreColors, 3));
  const coreMat = new THREE.PointsMaterial({
    size: cubeHalfExtent * 0.14,
    map: sprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const corePoints = new THREE.Points(coreGeo, coreMat);
  group.add(corePoints);

  // ── 2. 外围全息星环粒子场（采样专辑封面原色） ──
  const haloPos = new Float32Array(HALO_COUNT * 3);
  const haloBase = new Float32Array(HALO_COUNT * 3); // [radius, angle, tilt]
  const haloColors = new Float32Array(HALO_COUNT * 3);

  for (let i = 0; i < HALO_COUNT; i++) {
    const radius = cubeHalfExtent * (1.42 + Math.pow(Math.random(), 0.75) * 0.95);
    const angle = (i / HALO_COUNT) * Math.PI * 2 + Math.random() * 0.4;
    // 双倾角交叉星环 + 悬浮微尘
    const band = i % 3;
    const tilt =
      band === 0
        ? (Math.random() - 0.5) * 0.28
        : band === 1
          ? 0.52 + (Math.random() - 0.5) * 0.22
          : (Math.random() - 0.5) * 1.65;

    haloBase[i * 3] = radius;
    haloBase[i * 3 + 1] = angle;
    haloBase[i * 3 + 2] = tilt;

    haloColors[i * 3] = Math.min(1, initialAccent.r + 0.25);
    haloColors[i * 3 + 1] = Math.min(1, initialAccent.g + 0.25);
    haloColors[i * 3 + 2] = Math.min(1, initialAccent.b + 0.35);
  }

  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPos, 3));
  haloGeo.setAttribute('color', new THREE.BufferAttribute(haloColors, 3));
  const haloMat = new THREE.PointsMaterial({
    size: cubeHalfExtent * 0.085,
    map: sprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const haloPoints = new THREE.Points(haloGeo, haloMat);
  group.add(haloPoints);

  let burstEnergy = 0;

  const applyPaletteFromImage = (img: HTMLImageElement, fallbackAccent: THREE.Color) => {
    try {
      const sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = 32;
      sampleCanvas.height = 32;
      const sctx = sampleCanvas.getContext('2d');
      if (!sctx) return;
      sctx.drawImage(img, 0, 0, 32, 32);
      const data = sctx.getImageData(0, 0, 32, 32).data;

      // 提取高饱和亮色样本池
      const palette: Array<[number, number, number]> = [];
      for (let p = 0; p < data.length; p += 16) {
        let r = data[p] / 255;
        let g = data[p + 1] / 255;
        let b = data[p + 2] / 255;
        const lum = r * 0.299 + g * 0.587 + b * 0.114;
        if (lum > 0.12 && lum < 0.94) {
          // 适度提亮保证暗夜舞台通透发光
          const boost = lum < 0.38 ? 1.45 : 1.15;
          r = Math.min(1, r * boost + 0.06);
          g = Math.min(1, g * boost + 0.06);
          b = Math.min(1, b * boost + 0.06);
          palette.push([r, g, b]);
        }
      }

      if (palette.length < 4) {
        palette.push([fallbackAccent.r, fallbackAccent.g, fallbackAccent.b]);
        palette.push([1, 0.75, 0.88]);
      }

      const hAttr = haloGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < HALO_COUNT; i++) {
        const [r, g, b] = palette[i % palette.length];
        hAttr.setXYZ(i, r, g, b);
      }
      hAttr.needsUpdate = true;

      const cAttr = coreGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < CORE_COUNT; i++) {
        const [r, g, b] = palette[(i * 3) % palette.length];
        cAttr.setXYZ(i, Math.min(1, r * 0.7 + 0.3), Math.min(1, g * 0.7 + 0.3), Math.min(1, b * 0.7 + 0.3));
      }
      cAttr.needsUpdate = true;

      const [cr, cg, cb] = palette[0];
      coreOrbMat.color.setRGB(
        Math.min(1, cr * 0.35 + 0.65),
        Math.min(1, cg * 0.35 + 0.68),
        Math.min(1, cb * 0.35 + 0.72),
      );
    } catch {
      // 跨域图片无法 getImageData 时保持主题发光色，绝不报错
      coreOrbMat.color.copy(fallbackAccent);
    }
  };

  const triggerBurst = (intensity = 1) => {
    burstEnergy = Math.min(1.6, Math.max(burstEnergy, intensity));
  };

  const update = (dt: number, elapsed: number, bass: number, treble: number, isPlaying: boolean) => {
    burstEnergy = Math.max(0, burstEnergy - dt * 1.65);
    const pulse = (isPlaying ? bass * 0.95 + treble * 0.35 : 0.08) + burstEnergy * 0.85;

    // 内核光球随重低音呼吸
    const orbScale = 0.85 + pulse * 0.65 + Math.sin(elapsed * 3.4) * 0.06;
    coreOrb.scale.setScalar(orbScale);
    coreOrbMat.opacity = Math.min(0.42, 0.16 + pulse * 0.28);

    // 缝隙能量粒子向外喷涌再磁吸回流
    const cPos = coreGeo.attributes.position as THREE.BufferAttribute;
    const reach = cubeHalfExtent * (0.72 + pulse * 0.78);
    for (let i = 0; i < CORE_COUNT; i++) {
      const seed = coreSeeds[i];
      const wave = ((seed + elapsed * (isPlaying ? 0.55 + bass * 0.8 : 0.14)) % 1);
      const r = cubeHalfExtent * 0.18 + wave * reach;
      cPos.setXYZ(
        i,
        coreDirs[i * 3] * r,
        coreDirs[i * 3 + 1] * r,
        coreDirs[i * 3 + 2] * r,
      );
    }
    cPos.needsUpdate = true;
    corePoints.rotation.y = elapsed * (isPlaying ? 0.6 : 0.18);
    corePoints.rotation.x = Math.sin(elapsed * 0.4) * 0.3;

    // 外围封面原色星轨公转与高频律动闪烁
    const hPos = haloGeo.attributes.position as THREE.BufferAttribute;
    const orbitSpeed = isPlaying ? 0.28 + treble * 0.55 : 0.07;
    for (let i = 0; i < HALO_COUNT; i++) {
      const baseR = haloBase[i * 3] * (1 + burstEnergy * 0.42 + bass * 0.12 * Math.sin(i * 0.7 + elapsed * 5));
      const ang = haloBase[i * 3 + 1] + elapsed * orbitSpeed * (i % 2 === 0 ? 1 : -0.65);
      const tilt = haloBase[i * 3 + 2];
      const x = Math.cos(ang) * baseR;
      const z = Math.sin(ang) * baseR;
      const y = Math.sin(ang * 2 + i) * cubeHalfExtent * 0.14 + z * Math.sin(tilt) * 0.55;
      hPos.setXYZ(i, x, y, z * Math.cos(tilt * 0.5));
    }
    hPos.needsUpdate = true;
    haloMat.size = cubeHalfExtent * (0.075 + treble * 0.045 + burstEnergy * 0.03);
    haloMat.opacity = isPlaying ? 0.86 : 0.52;
  };

  const dispose = () => {
    coreOrbGeo.dispose();
    coreOrbMat.dispose();
    coreGeo.dispose();
    coreMat.dispose();
    haloGeo.dispose();
    haloMat.dispose();
    sprite.dispose();
  };

  return { group, applyPaletteFromImage, triggerBurst, update, dispose };
}
