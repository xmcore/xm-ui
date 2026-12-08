import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { disposeThreeObject, sniffAssetKind, decodeImageCanvas, makeOffscreenCanvas } from "../shared/object3d/threeCommon";
import { createImageExtrudedObject } from "../shared/object3d/imageContourShapes";

export const ATLAS_CELL = 64;
export const ATLAS_PAD = 8;
export const MAX_GLYPHS = 255;
export const INNER_CIRCLES: Array<[number, number]> = [
  [0.28, 0.26],
  [0.72, 0.14],
  [0.28, 0.56],
  [0.72, 0.44],
  [0.28, 0.86],
  [0.72, 0.74],
];

export function clampAspect(aspect: number) {
  return Math.min(Math.max(aspect || 0.6, 0.35), 1.25);
}

export function buildGlyphList(charset: string) {
  const seen = new Set<string>([" "]);
  const glyphs = [" "];
  for (const ch of charset) {
    if (glyphs.length >= MAX_GLYPHS) break;
    if (ch === "\n" || ch === "\r" || ch === "\t" || seen.has(ch)) continue;
    seen.add(ch);
    glyphs.push(ch);
  }
  return glyphs;
}

export function glyphShapes(
  image: ImageData,
  cols: number,
  cellW: number,
  cellH: number,
  count: number,
) {
  const vectors = new Float32Array(count * 6);
  const radius = cellH * 0.26;
  const padW = cellW + ATLAS_PAD * 2;
  const padH = cellH + ATLAS_PAD * 2;
  for (let g = 0; g < count; g++) {
    const originX = (g % cols) * padW + ATLAS_PAD;
    const originY = Math.floor(g / cols) * padH + ATLAS_PAD;
    for (let c = 0; c < 6; c++) {
      const cx = INNER_CIRCLES[c][0] * cellW;
      const cy = INNER_CIRCLES[c][1] * cellH;
      let sum = 0;
      let total = 0;
      for (let y = Math.floor(cy - radius); y <= Math.ceil(cy + radius); y++) {
        for (
          let x = Math.floor(cx - radius);
          x <= Math.ceil(cx + radius);
          x++
        ) {
          const dx = x + 0.5 - cx;
          const dy = y + 0.5 - cy;
          if (dx * dx + dy * dy > radius * radius) continue;
          total += 1;
          if (
            x < -ATLAS_PAD ||
            y < -ATLAS_PAD ||
            x >= cellW + ATLAS_PAD ||
            y >= cellH + ATLAS_PAD
          )
            continue;
          sum +=
            image.data[((originY + y) * image.width + originX + x) * 4 + 3];
        }
      }
      vectors[g * 6 + c] = total ? sum / (total * 255) : 0;
    }
  }
  for (let c = 0; c < 6; c++) {
    let peak = 0;
    for (let g = 0; g < count; g++) {
      peak = Math.max(peak, vectors[g * 6 + c]);
    }
    if (peak > 0) {
      for (let g = 0; g < count; g++) vectors[g * 6 + c] /= peak;
    }
  }
  return vectors;
}



export function applyAsciiRoughness(model: THREE.Object3D | null, roughnessVal: number) {
    if (!model) return;
    model.traverse((node) => {
      const mesh = node as THREE.Mesh;
      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const material of materials) {
        const standard = material as THREE.MeshStandardMaterial;
        if (!standard || typeof standard.roughness !== "number") continue;
        if (standard.userData.baseRoughness === undefined) {
          standard.userData.baseRoughness = standard.roughness;
        }
        standard.roughness =
          roughnessVal >= 0
            ? roughnessVal
            : standard.userData.baseRoughness;
      }
    });
}

export async function fetchAsciiAssetObject(
  src: string, dracoDecoderPath: string,
  loader: GLTFLoader, draco: DRACOLoader,
  maxAnisotropy: number, isStale: () => boolean,
): Promise<THREE.Object3D | null> {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const buffer = await response.arrayBuffer();
  if (isStale()) return null;
  const bytes = new Uint8Array(buffer);
  const kind = sniffAssetKind(bytes);
  if (!kind) throw new Error("Unrecognized asset format");
  if (kind === "glb" || kind === "gltf") {
    draco.setDecoderPath(dracoDecoderPath);
    const resourcePath = src.slice(0, src.lastIndexOf("/") + 1);
    const data = kind === "glb" ? buffer : new TextDecoder().decode(bytes);
    const gltf = await loader.parseAsync(data, resourcePath);
    if (isStale()) { disposeThreeObject(gltf.scene); return null; }
    return gltf.scene;
  }
  const blob = new Blob([buffer], { type: kind === "svg" ? "image/svg+xml" : "" });
  const source = await decodeImageCanvas(blob, kind);
  if (isStale()) return null;
  return createImageExtrudedObject(source, maxAnisotropy);
}

export function buildAsciiAtlas(
  charset: string,
  aspect: number,
  prevAtlas: THREE.CanvasTexture | null,
  prevShape: THREE.DataTexture | null,
) {
  const glyphs = buildGlyphList(charset);
  const cellH = ATLAS_CELL;
  const cellW = Math.max(Math.round(cellH * aspect), 8);
  const padW = cellW + ATLAS_PAD * 2;
  const padH = cellH + ATLAS_PAD * 2;
  const cols = Math.ceil(Math.sqrt(glyphs.length));
  const rows = Math.ceil(glyphs.length / cols);
  const surface = makeOffscreenCanvas(cols * padW, rows * padH);
  const ctx = surface.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, surface.width, surface.height);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const fontPx = Math.floor(Math.min(cellH * 0.92, cellW / 0.58));
  ctx.font = `600 ${fontPx}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
  for (let g = 0; g < glyphs.length; g++) {
    ctx.fillText(glyphs[g], (g % cols) * padW + padW / 2, Math.floor(g / cols) * padH + padH / 2);
  }
  const image = ctx.getImageData(0, 0, surface.width, surface.height);
  const vectors = glyphShapes(image, cols, cellW, cellH, glyphs.length);
  prevAtlas?.dispose();
  prevShape?.dispose();
  const atlasTexture = new THREE.CanvasTexture(surface);
  atlasTexture.minFilter = THREE.LinearMipmapLinearFilter;
  atlasTexture.magFilter = THREE.LinearFilter;
  atlasTexture.wrapS = THREE.ClampToEdgeWrapping;
  atlasTexture.wrapT = THREE.ClampToEdgeWrapping;
  const shapeTexture = new THREE.DataTexture(vectors, 6, glyphs.length, THREE.RedFormat, THREE.FloatType);
  shapeTexture.needsUpdate = true;
  return { atlasTexture, shapeTexture, cols, rows, padW, padH, cellW, cellH, glyphCount: glyphs.length };
}
