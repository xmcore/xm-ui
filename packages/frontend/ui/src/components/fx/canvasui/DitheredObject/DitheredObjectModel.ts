import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { disposeThreeObject, sniffAssetKind, decodeImageCanvas as decodeImage } from "../shared/object3d/threeCommon";
import { createImageExtrudedObject } from "../shared/object3d/imageContourShapes";

export function applyObjectRoughness(model: THREE.Object3D | null, roughnessVal: number) {
  if (!model) return;
  const r = Math.min(Math.max(roughnessVal, 0.04), 1);
  model.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of materials) {
      if (mat && "roughness" in mat && typeof mat.roughness === "number") {
        (mat as THREE.MeshStandardMaterial).roughness = r;
        mat.needsUpdate = true;
      }
    }
  });
}

export async function loadDitherAssetObject(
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
  const source = await decodeImage(blob, kind);
  if (isStale()) return null;
  return createImageExtrudedObject(source, maxAnisotropy);
}
