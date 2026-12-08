/**
 * 流光画卷 - 3D 宇宙星球离线高精程序化贴图生成器 (proceduralPlanetTextures)
 * 基于轻量高效 2D 分形布朗运动 (fBm) 与柏林噪声生成逼真地貌、云层与大气
 * 纯前端离线烘焙，零外部网络依赖与故障风险，单文件严格死锁在 300 行内
 */
import * as THREE from 'three';
import { PlanetDef } from './planetData';

const textureCache = new Map<string, THREE.CanvasTexture>();

function pseudoNoise(x: number, y: number, seed = 1337): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453;
  return n - Math.floor(n);
}

// 256 置换表用于轻量快速分形噪声
const P = new Uint8Array(512);
for (let i = 0; i < 256; i++) P[i] = P[i + 256] = Math.floor(pseudoNoise(i, 41.3) * 256);

function grad(hash: number, x: number, y: number): number {
  const h = hash & 7;
  const u = h < 4 ? x : y;
  const v = h < 4 ? y : x;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
}

function perlin2D(x: number, y: number): number {
  const xi = Math.floor(x) & 255, yi = Math.floor(y) & 255;
  const xf = x - Math.floor(x), yf = y - Math.floor(y);
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const aa = P[P[xi] + yi], ab = P[P[xi] + yi + 1];
  const ba = P[P[xi + 1] + yi], bb = P[P[xi + 1] + yi + 1];
  const x1 = grad(aa, xf, yf) * (1 - u) + grad(ba, xf - 1, yf) * u;
  const x2 = grad(ab, xf, yf - 1) * (1 - u) + grad(bb, xf - 1, yf - 1) * u;
  return (x1 * (1 - v) + x2 * v + 1) * 0.5;
}

function fbm2D(x: number, y: number, octaves = 4): number {
  let val = 0, amp = 0.5, freq = 1.0, sum = 0;
  for (let i = 0; i < octaves; i++) {
    val += amp * perlin2D(x * freq, y * freq);
    sum += amp;
    amp *= 0.5;
    freq *= 2.0;
  }
  return val / sum;
}

/**
 * 1. 行星地表主漫反射贴图 (512x256 高速极速烘焙)
 */
export function createPlanetSurfaceTexture(def: PlanetDef): THREE.CanvasTexture {
  const cacheKey = `surface_${def.key}`;
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey)!;

  const w = 512, h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  if (def.textureType === 'earth') drawEarthSurface(ctx, w, h, def);
  else if (def.textureType === 'gas_giant') drawGasGiantSurface(ctx, w, h, def);
  else if (def.textureType === 'ice') drawIceSurface(ctx, w, h, def);
  else if (def.textureType === 'star') drawStarSurface(ctx, w, h, def);
  else drawTerrestrialSurface(ctx, w, h, def);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping; texture.wrapT = THREE.ClampToEdgeWrapping;
  textureCache.set(cacheKey, texture);
  return texture;
}

function drawEarthSurface(ctx: CanvasRenderingContext2D, w: number, h: number, def: PlanetDef) {
  const imgData = ctx.createImageData(w, h);
  const d = imgData.data;
  for (let y = 0; y < h; y++) {
    const v = y / h;
    const latDist = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const nx = Math.sin(u * Math.PI * 2) * 2.2;
      const nz = Math.cos(u * Math.PI * 2) * 2.2;
      const ny = (v - 0.5) * 3.6;
      const elev = fbm2D(nx + 15, nz + 15, 4) * 0.7 + fbm2D(nx * 2, ny * 2, 2) * 0.3;

      let r = 0, g = 0, b = 0;
      if (latDist > 0.82 && elev > 0.35) {
        // 极地冰冠浮冰
        r = 230; g = 242; b = 255;
      } else if (elev < 0.48) {
        // 大陆架与深浅海洋
        const depth = elev / 0.48;
        r = Math.floor(10 + depth * 18);
        g = Math.floor(35 + depth * 65);
        b = Math.floor(80 + depth * 110);
        if (elev > 0.45) { r += 10; g += 30; b += 15; } // 碧绿浅海滩
      } else {
        // 真实陆地植被与山脉
        const hNorm = (elev - 0.48) / 0.52;
        if (hNorm < 0.3) {
          r = Math.floor(32 + hNorm * 35);
          g = Math.floor(82 + hNorm * 35);
          b = Math.floor(45 - hNorm * 10);
        } else if (hNorm < 0.7) {
          r = Math.floor(130 + hNorm * 65);
          g = Math.floor(105 + hNorm * 45);
          b = Math.floor(65 + hNorm * 20);
        } else {
          r = Math.floor(195 + hNorm * 50);
          g = Math.floor(200 + hNorm * 50);
          b = Math.floor(205 + hNorm * 50);
        }
      }
      const i = (y * w + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

function drawGasGiantSurface(ctx: CanvasRenderingContext2D, w: number, h: number, def: PlanetDef) {
  const imgData = ctx.createImageData(w, h);
  const d = imgData.data;
  const baseCol = new THREE.Color(def.baseColor || '#d97706');
  for (let y = 0; y < h; y++) {
    const v = y / h;
    const band = Math.sin(v * 32) * 0.5 + 0.5;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const nx = Math.sin(u * Math.PI * 2) * 2;
      const nz = Math.cos(u * Math.PI * 2) * 2;
      const turb = fbm2D(nx * 1.5 + v * 3, nz * 1.5 + band * 2, 3);
      const factor = (band * 0.6 + turb * 0.4);
      const r = Math.floor(baseCol.r * 255 * (0.6 + factor * 0.6));
      const g = Math.floor(baseCol.g * 255 * (0.5 + factor * 0.5));
      const b = Math.floor(baseCol.b * 255 * (0.4 + factor * 0.4));
      const i = (y * w + x) * 4;
      d[i] = Math.min(255, r); d[i + 1] = Math.min(255, g); d[i + 2] = Math.min(255, b); d[i + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

function drawTerrestrialSurface(ctx: CanvasRenderingContext2D, w: number, h: number, def: PlanetDef) {
  const imgData = ctx.createImageData(w, h);
  const d = imgData.data;
  const baseCol = new THREE.Color(def.baseColor || '#78716c');
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const nx = Math.sin(u * Math.PI * 2) * 2.5;
      const nz = Math.cos(u * Math.PI * 2) * 2.5;
      const ny = (v - 0.5) * 3.5;
      const noise = fbm2D(nx + 5, nz + 5, 4);
      const crater = Math.pow(fbm2D(nx * 3, ny * 3, 2), 2.5) * 0.3;
      const light = 0.5 + (noise * 0.6 - crater);
      const i = (y * w + x) * 4;
      d[i] = Math.floor(Math.min(255, baseCol.r * 255 * light));
      d[i + 1] = Math.floor(Math.min(255, baseCol.g * 255 * light));
      d[i + 2] = Math.floor(Math.min(255, baseCol.b * 255 * light));
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

function drawIceSurface(ctx: CanvasRenderingContext2D, w: number, h: number, def: PlanetDef) {
  const imgData = ctx.createImageData(w, h);
  const d = imgData.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h;
      const noise = fbm2D(u * 8, v * 8, 3);
      const i = (y * w + x) * 4;
      d[i] = Math.floor(190 + noise * 60);
      d[i + 1] = Math.floor(225 + noise * 30);
      d[i + 2] = 255;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

function drawStarSurface(ctx: CanvasRenderingContext2D, w: number, h: number, def: PlanetDef) {
  const imgData = ctx.createImageData(w, h);
  const d = imgData.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h;
      const flare = fbm2D(u * 14, v * 14, 3);
      const i = (y * w + x) * 4;
      d[i] = 255;
      d[i + 1] = Math.floor(160 + flare * 90);
      d[i + 2] = Math.floor(30 + flare * 50);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

/**
 * 2. 真实陆地文明城市夜景灯火贴图 (Night Lights)
 */
export function createNightLightsTexture(): THREE.CanvasTexture {
  const cacheKey = 'night_lights';
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey)!;
  const w = 512, h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.createImageData(w, h);
  const d = imgData.data;
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const nx = Math.sin(u * Math.PI * 2) * 2.2, nz = Math.cos(u * Math.PI * 2) * 2.2;
      const ny = (v - 0.5) * 3.6;
      const elev = fbm2D(nx + 15, nz + 15, 4) * 0.7 + fbm2D(nx * 2, ny * 2, 2) * 0.3;
      const i = (y * w + x) * 4;
      // 仅在温暖平原大陆发出点阵夜光
      if (elev > 0.48 && elev < 0.65 && Math.abs(v - 0.5) < 0.35) {
        const cityCluster = fbm2D(nx * 8, nz * 8, 2);
        if (cityCluster > 0.55 && pseudoNoise(x, y) > 0.65) {
          d[i] = 255; d[i + 1] = 205; d[i + 2] = 110; d[i + 3] = 240;
          continue;
        }
      }
      d[i] = 0; d[i + 1] = 0; d[i + 2] = 0; d[i + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * 3. 行星真实气旋涡流云图 (Clouds)
 */
export function createCloudTexture(cloudColor = '#ffffff'): THREE.CanvasTexture {
  const cacheKey = `clouds_${cloudColor}`;
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey)!;
  const w = 512, h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.createImageData(w, h);
  const d = imgData.data;
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const nx = Math.sin(u * Math.PI * 2) * 2.8, nz = Math.cos(u * Math.PI * 2) * 2.8;
      const ny = (v - 0.5) * 3.6;
      const swirl = fbm2D(nx + fbm2D(nx * 1.5, ny * 1.5, 2) * 0.5, ny + nz * 0.3, 3);
      const density = Math.max(0, (swirl - 0.48) / 0.52);
      const val = Math.floor(density * 255), i = (y * w + x) * 4;
      d[i] = val; d[i + 1] = val; d[i + 2] = val; d[i + 3] = Math.floor(density * 220);
    }
  }
  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  textureCache.set(cacheKey, texture);
  return texture;
}

/**
 * 4. 行星环带纹理 (Rings)
 */
export function createRingTexture(ringColor = '#e2e8f0'): THREE.CanvasTexture {
  const cacheKey = `ring_${ringColor}`;
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey)!;
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 1;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0.0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.18, ringColor);
  grad.addColorStop(0.4, 'rgba(15, 23, 42, 0.2)');
  grad.addColorStop(0.68, ringColor);
  grad.addColorStop(0.92, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1);
  const texture = new THREE.CanvasTexture(canvas);
  textureCache.set(cacheKey, texture);
  return texture;
}
