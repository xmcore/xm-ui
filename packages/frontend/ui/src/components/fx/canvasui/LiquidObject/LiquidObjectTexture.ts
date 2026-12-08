import * as THREE from "three";
import { ALPHA_THRESHOLD } from "./LiquidObjectTypes";

export function mapShapeUvs(
  geometry: THREE.BufferGeometry,
  bounds: { spanX: number; spanY: number } | null,
) {
  let minX = 0;
  let minY = 0;
  let spanX: number;
  let spanY: number;
  if (bounds) {
    spanX = Math.max(bounds.spanX, 1e-6);
    spanY = Math.max(bounds.spanY, 1e-6);
  } else {
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    if (!box) return;
    minX = box.min.x;
    minY = box.min.y;
    spanX = Math.max(box.max.x - box.min.x, 1e-6);
    spanY = Math.max(box.max.y - box.min.y, 1e-6);
  }
  const position = geometry.getAttribute("position");
  const uv = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) {
    uv[i * 2] = (position.getX(i) - minX) / spanX;
    uv[i * 2 + 1] = (position.getY(i) - minY) / spanY;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

export function bleedColors(data: ImageData) {
  const { width, height } = data;
  const px = data.data;
  const total = width * height;
  const queue = new Int32Array(total);
  const seen = new Uint8Array(total);
  const filled = new Uint8Array(total);
  const seeds = new Uint8Array(total);
  let head = 0;
  let tail = 0;
  for (let i = 0; i < total; i++) {
    if (px[i * 4 + 3] > 8) {
      queue[tail++] = i;
      seen[i] = 1;
      filled[i] = 1;
      seeds[i] = 1;
    }
  }
  if (tail === 0 || tail === total) return;
  while (head < tail) {
    const index = queue[head++];
    const x = index % width;
    const y = (index / width) | 0;
    if (!filled[index]) {
      let r = 0;
      let g = 0;
      let b = 0;
      let count = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (ox === 0 && oy === 0) continue;
          const nx = x + ox;
          const ny = y + oy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const ni = ny * width + nx;
          if (!filled[ni]) continue;
          const from = ni * 4;
          r += px[from];
          g += px[from + 1];
          b += px[from + 2];
          count++;
        }
      }
      if (count > 0) {
        const to = index * 4;
        px[to] = r / count;
        px[to + 1] = g / count;
        px[to + 2] = b / count;
      }
      filled[index] = 1;
    }
    for (let n = 0; n < 4; n++) {
      const nx = n === 0 ? x - 1 : n === 1 ? x + 1 : x;
      const ny = n === 2 ? y - 1 : n === 3 ? y + 1 : y;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const neighbor = ny * width + nx;
      if (seen[neighbor]) continue;
      seen[neighbor] = 1;
      queue[tail++] = neighbor;
    }
  }
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = y * width + x;
        if (seeds[index]) continue;
        let r = 0;
        let g = 0;
        let b = 0;
        let count = 0;
        for (let oy = -1; oy <= 1; oy++) {
          for (let ox = -1; ox <= 1; ox++) {
            const nx = x + ox;
            const ny = y + oy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            const from = (ny * width + nx) * 4;
            r += px[from];
            g += px[from + 1];
            b += px[from + 2];
            count++;
          }
        }
        const to = index * 4;
        px[to] = r / count;
        px[to + 1] = g / count;
        px[to + 2] = b / count;
      }
    }
  }
  for (let i = 0; i < total; i++) px[i * 4 + 3] = 255;
}

export function textureFromImageData(data: ImageData): THREE.Texture {
  bleedColors(data);
  const canvas = document.createElement("canvas");
  canvas.width = data.width;
  canvas.height = data.height;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.putImageData(data, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.flipY = false;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

