import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { disposeThreeObject, sniffAssetKind, decodeImageCanvas } from "../shared/object3d/threeCommon";

export function applyInkRoughness(model: THREE.Object3D | null, roughnessVal: number) {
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

export async function fetchInkAssetObject(
  src: string, dracoDecoderPath: string,
  loader: GLTFLoader, draco: DRACOLoader,
  isStale: () => boolean,
): Promise<{ object?: THREE.Object3D; imageCanvas?: HTMLCanvasElement } | null> {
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
    return { object: gltf.scene };
  }
  const blob = new Blob([buffer], { type: kind === "svg" ? "image/svg+xml" : "" });
  const canvas = await decodeImageCanvas(blob, kind);
  if (isStale()) return null;
  return { imageCanvas: canvas };
}
