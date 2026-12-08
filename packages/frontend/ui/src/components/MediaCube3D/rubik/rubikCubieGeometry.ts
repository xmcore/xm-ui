/**
 * rubikCubieGeometry.ts — 3×3×3 磁悬浮魔方子块几何体、圆角贴纸与 1/9 封面 UV 切片构建器
 * 单文件严格 ≤ 300 行
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const STICKER_EMISSIVE_BASE = 0.1;

export interface CubieNode {
  /** 当前逻辑网格坐标 (-1 | 0 | 1) */
  gx: number;
  gy: number;
  gz: number;
  /** 初始归位网格坐标 (-1 | 0 | 1)，用于一键磁吸复原封面 */
  homeX: number;
  homeY: number;
  homeZ: number;
  /** 子块根容器 */
  group: THREE.Group;
  /** 初始归位四元数（恒等） */
  baseQuat: THREE.Quaternion;
  /** 贴纸材质集合（切歌换封面时更新 map） */
  stickerMaterials: THREE.MeshStandardMaterial[];
  /** 随机相位（用于磁悬浮微呼吸与切歌解构旋涡） */
  phase: number;
}

/** 创建圆角矩形 Shape，用作黑曜石底座上的微凸高清封面贴片 */
function createRoundedStickerGeometry(size: number, radius: number): THREE.ShapeGeometry {
  const s = size / 2;
  const r = Math.min(radius, s * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-s + r, -s);
  shape.lineTo(s - r, -s);
  shape.quadraticCurveTo(s, -s, s, -s + r);
  shape.lineTo(s, s - r);
  shape.quadraticCurveTo(s, s, s - r, s);
  shape.lineTo(-s + r, s);
  shape.quadraticCurveTo(-s, s, -s, s - r);
  shape.lineTo(-s, -s + r);
  shape.quadraticCurveTo(-s, -s, -s + r, -s);
  return new THREE.ShapeGeometry(shape, 6);
}

/**
 * 将 ShapeGeometry 的顶点坐标重映射为整张专辑封面中对应 (col, row) 格的 1/9 UV
 * col, row 取值 0 | 1 | 2（从左到右、从下到上）
 */
function remapStickerTileUV(
  baseGeo: THREE.ShapeGeometry,
  stickerSize: number,
  col: number,
  row: number,
): THREE.BufferGeometry {
  const geo = baseGeo.clone();
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  const half = stickerSize / 2;
  const inset = 0.008; // 轻微内缩采样消除贴图边缘渗色

  for (let i = 0; i < pos.count; i++) {
    const lx = (pos.getX(i) + half) / stickerSize; // 0..1
    const ly = (pos.getY(i) + half) / stickerSize; // 0..1
    const u = (col + inset + lx * (1 - inset * 2)) / 3;
    const v = (row + inset + ly * (1 - inset * 2)) / 3;
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

export interface BuildRubikCubiesResult {
  cubies: CubieNode[];
  bodyMaterial: THREE.MeshPhysicalMaterial;
  seamMaterial: THREE.MeshPhysicalMaterial;
  sharedGeometries: THREE.BufferGeometry[];
  /** 切歌换封面：更新全部贴片纹理 */
  setCoverTexture: (tex: THREE.Texture) => void;
  /** 重低音驱动：封面自发光脉冲 + 内腔导光芯增亮 */
  setEnergy: (bass: number) => void;
  dispose: () => void;
}

/** 构建 27 块 3×3×3 磁悬浮子块与 54 张无缝封面切片贴片 */
export function buildRubikCubies(
  parent: THREE.Group,
  cubieSize: number,
  accentColor: THREE.Color,
  initialTexture: THREE.Texture,
): BuildRubikCubiesResult {
  const cubies: CubieNode[] = [];
  const sharedGeometries: THREE.BufferGeometry[] = [];

  // 水晶玻璃块体：圆角倒棱 + 折射 + 色散 + 薄膜虹彩 + 清漆层；封面封存在玻璃内部（见下方贴片内嵌）
  const bodySize = cubieSize * 0.94;
  const bodyGeo = new RoundedBoxGeometry(bodySize, bodySize, bodySize, 5, cubieSize * 0.085);
  sharedGeometries.push(bodyGeo);

  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    roughness: 0.035,
    metalness: 0,
    transmission: 1,
    thickness: 0.1,
    ior: 1.52,
    dispersion: 1.1,
    transparent: true,
    opacity: 1,
    specularIntensity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    iridescence: 0.18,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [160, 380],
    envMapIntensity: 1.25,
    attenuationColor: accentColor.clone().lerp(new THREE.Color('#ffffff'), 0.86),
    attenuationDistance: 1.8,
  });

  // 缝隙内层磨砂玻璃芯（重低音张开时可见内腔，而非实心色块）
  const coreInsetGeo = new THREE.BoxGeometry(bodySize * 0.86, bodySize * 0.86, bodySize * 0.86);
  sharedGeometries.push(coreInsetGeo);
  const seamMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    roughness: 0.12,
    metalness: 0,
    transmission: 0.88,
    thickness: 0.42,
    ior: 1.48,
    transparent: true,
    opacity: 0.22,
    emissive: accentColor.clone().multiplyScalar(0.08),
    envMapIntensity: 0.9,
  });

  // 封面贴片内嵌到玻璃表层之下：封面是「透过玻璃」被看到的，自带折射位移、倒棱扭曲与表面反光
  const stickerSize = cubieSize * 0.87;
  const baseStickerGeo = createRoundedStickerGeometry(stickerSize, cubieSize * 0.075);
  sharedGeometries.push(baseStickerGeo);
  const faceOffset = bodySize / 2 - cubieSize * 0.05;

  let idx = 0;
  for (let gx = -1; gx <= 1; gx++) {
    for (let gy = -1; gy <= 1; gy++) {
      for (let gz = -1; gz <= 1; gz++) {
        const group = new THREE.Group();

        const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterial);
        group.add(bodyMesh);

        // 非最中心块加内嵌导光芯，张开时透出流光
        if (gx !== 0 || gy !== 0 || gz !== 0) {
          const seamMesh = new THREE.Mesh(coreInsetGeo, seamMaterial);
          group.add(seamMesh);
        }

        const stickerMaterials: THREE.MeshStandardMaterial[] = [];

        const attachSticker = (
          col: number,
          row: number,
          pos: [number, number, number],
          rot: [number, number, number],
        ) => {
          const tileGeo = remapStickerTileUV(baseStickerGeo, stickerSize, col, row);
          sharedGeometries.push(tileGeo);
          const mat = new THREE.MeshStandardMaterial({
            map: initialTexture,
            roughness: 0.42,
            metalness: 0,
            emissive: new THREE.Color('#ffffff'),
            emissiveMap: initialTexture,
            emissiveIntensity: STICKER_EMISSIVE_BASE,
            envMapIntensity: 0.15,
          });
          stickerMaterials.push(mat);
          const sticker = new THREE.Mesh(tileGeo, mat);
          sticker.position.set(pos[0], pos[1], pos[2]);
          sticker.rotation.set(rot[0], rot[1], rot[2]);
          group.add(sticker);
        };

        // +Z 正面: col = gx+1, row = gy+1
        if (gz === 1) attachSticker(gx + 1, gy + 1, [0, 0, faceOffset], [0, 0, 0]);
        // -Z 背面: col = 1-gx, row = gy+1
        if (gz === -1) attachSticker(1 - gx, gy + 1, [0, 0, -faceOffset], [0, Math.PI, 0]);
        // +X 右面: col = 1-gz, row = gy+1
        if (gx === 1) attachSticker(1 - gz, gy + 1, [faceOffset, 0, 0], [0, Math.PI / 2, 0]);
        // -X 左面: col = gz+1, row = gy+1
        if (gx === -1) attachSticker(gz + 1, gy + 1, [-faceOffset, 0, 0], [0, -Math.PI / 2, 0]);
        // +Y 顶面: col = gx+1, row = 1-gz
        if (gy === 1) attachSticker(gx + 1, 1 - gz, [0, faceOffset, 0], [-Math.PI / 2, 0, 0]);
        // -Y 底面: col = gx+1, row = gz+1
        if (gy === -1) attachSticker(gx + 1, gz + 1, [0, -faceOffset, 0], [Math.PI / 2, 0, 0]);

        parent.add(group);
        cubies.push({
          gx,
          gy,
          gz,
          homeX: gx,
          homeY: gy,
          homeZ: gz,
          group,
          baseQuat: new THREE.Quaternion(),
          stickerMaterials,
          phase: idx * 0.47,
        });
        idx++;
      }
    }
  }

  const setCoverTexture = (tex: THREE.Texture) => {
    for (const c of cubies) {
      for (const m of c.stickerMaterials) {
        m.map = tex;
        m.emissiveMap = tex;
        m.needsUpdate = true;
      }
    }
  };

  const setEnergy = (bass: number) => {
    const glow = STICKER_EMISSIVE_BASE + bass * 0.34;
    for (const c of cubies) {
      for (const m of c.stickerMaterials) m.emissiveIntensity = glow;
    }
    seamMaterial.opacity = Math.min(0.42, 0.14 + bass * 0.3);
    seamMaterial.emissiveIntensity = 1 + bass * 5;
  };

  const dispose = () => {
    for (const c of cubies) {
      for (const m of c.stickerMaterials) m.dispose();
    }
    bodyMaterial.dispose();
    seamMaterial.dispose();
    for (const g of sharedGeometries) g.dispose();
  };

  return { cubies, bodyMaterial, seamMaterial, sharedGeometries, setCoverTexture, setEnergy, dispose };
}

/** 创建带渐变与星码音律纹章的默认占位封面纹理 */
export function createFallbackCoverTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#1e1b4b');
    grad.addColorStop(0.5, accentHex || '#e11d48');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 3;
    for (let r = 60; r <= 210; r += 38) {
      ctx.beginPath();
      ctx.arc(256, 256, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
