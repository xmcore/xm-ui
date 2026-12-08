import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { disposeThreeObject, sniffAssetKind, rasterizeBlobImage } from "../shared/object3d/threeCommon";
import { shapesFromImageData, shapesFromSvgText } from "../shared/object3d/svgGlassShapes";
import type { AssetSource } from "./GlassObjectTypes";
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { flattenCapNormals, roundShapeCorners } from "../shared/object3d/svgGlassShapes";

export function buildGlassExtrudedMesh(
  shapesInput: THREE.Shape[],
  depthCfg: number,
  bevelCfg: number,
  material: THREE.Material,
): { mesh: THREE.Mesh; depth: number; bevel: number } {
  const depth = Math.min(Math.max(depthCfg, 0.02), 1);
  const bevel = Math.min(Math.max(bevelCfg, 0), 1);
  const box = new THREE.Box2();
  for (const shape of shapesInput) {
    for (const point of shape.getPoints(4)) box.expandByPoint(point);
  }
  const size2d = Math.max(box.max.x - box.min.x, box.max.y - box.min.y, 1e-4);
  const depthUnits = depth * size2d;
  const bevelAmount = bevel * depthUnits * 0.5;
  const shapes = roundShapeCorners(shapesInput, bevelAmount * 1.25);
  let geometry: THREE.BufferGeometry = new THREE.ExtrudeGeometry(shapes, {
    depth: Math.max(depthUnits - bevelAmount * 2, depthUnits * 0.1),
    bevelEnabled: bevelAmount > 1e-4,
    bevelThickness: bevelAmount,
    bevelSize: bevelAmount * 0.9,
    bevelOffset: 0,
    bevelSegments: 12,
    curveSegments: 24,
  });
  geometry = toCreasedNormals(geometry, Math.PI / 7);
  flattenCapNormals(geometry);
  geometry.rotateX(Math.PI);
  return { mesh: new THREE.Mesh(geometry, material), depth, bevel };
}

export function applyGlassToScene(scene: THREE.Group, glass: THREE.Material) {
  scene.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      if (!material || material === glass) continue;
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) (value as THREE.Texture).dispose();
      }
      material.dispose();
    }
    mesh.material = glass;
    if (!mesh.geometry.getAttribute("normal")) mesh.geometry.computeVertexNormals();
  });
}

export function layoutBackdropPlane(
  backdrop: THREE.Mesh, backdropTexture: THREE.Texture | null,
  camera: THREE.PerspectiveCamera, canvas: HTMLElement, backdropDist: number,
) {
  if (!backdropTexture || !backdrop.visible || !backdropTexture.image) return;
  const dist = camera.position.z + backdropDist;
  const height = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  const width = height * (Math.max(canvas.clientWidth, 1) / Math.max(canvas.clientHeight, 1));
  backdrop.scale.set(width, height, 1);
  const image = backdropTexture.image as { width: number; height: number };
  const planeAspect = width / height, imageAspect = image.width / image.height;
  if (imageAspect > planeAspect) {
    backdropTexture.repeat.set(planeAspect / imageAspect, 1);
    backdropTexture.offset.set((1 - backdropTexture.repeat.x) / 2, 0);
  } else {
    backdropTexture.repeat.set(1, imageAspect / planeAspect);
    backdropTexture.offset.set(0, (1 - backdropTexture.repeat.y) / 2);
  }
}

export function buildEnvFromBackdrop(
  pmrem: THREE.PMREMGenerator, backdropTexture: THREE.Texture, prevTarget: THREE.WebGLRenderTarget | null,
): THREE.WebGLRenderTarget {
  const source = backdropTexture.image as CanvasImageSource & { width: number; height: number };
  const soft = document.createElement("canvas");
  soft.width = 64; soft.height = 32;
  const ctx = soft.getContext("2d");
  if (ctx) { ctx.filter = "blur(4px)"; ctx.drawImage(source, -4, -4, soft.width + 8, soft.height + 8); }
  const equirect = new THREE.CanvasTexture(soft);
  equirect.colorSpace = THREE.SRGBColorSpace;
  equirect.mapping = THREE.EquirectangularReflectionMapping;
  prevTarget?.dispose();
  const next = pmrem.fromEquirectangular(equirect);
  equirect.dispose();
  return next;
}

export async function fetchGlassAssetSource(
  src: string, dracoDecoderPath: string,
  loader: GLTFLoader, draco: DRACOLoader, isStale: () => boolean,
): Promise<AssetSource | null> {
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
    return { kind: "mesh", scene: gltf.scene };
  }
  if (kind === "svg") return { kind: "shapes", shapes: shapesFromSvgText(new TextDecoder().decode(bytes)) };
  return { kind: "shapes", shapes: shapesFromImageData(await rasterizeBlobImage(new Blob([buffer]))) };
}
