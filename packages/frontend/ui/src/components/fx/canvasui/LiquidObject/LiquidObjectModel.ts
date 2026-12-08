import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import {
  disposeThreeObject,
  sniffAssetKind,
  rasterizeBlobImage,
} from "../shared/object3d/threeCommon";
import {
  flattenCapNormals,
  roundShapeCorners,
  shapesFromImageData,
  shapesFromSvgText,
} from "../shared/object3d/svgGlassShapes";
import { mapShapeUvs, textureFromImageData } from "./LiquidObjectTexture";
import {
  RASTER_SIZE,
  TEXTURE_SIZE,
  type AssetSource,
  type ShapeSource,
} from "./LiquidObjectTypes";

export interface BaseLook {
  color: THREE.Color;
  metalness: number;
  roughness: number;
}

export function rememberMaterialLook(
  baseLooks: Map<THREE.Material, BaseLook>,
  material: THREE.Material,
) {
  if (baseLooks.has(material)) return;
  const standard = material as THREE.MeshStandardMaterial;
  baseLooks.set(material, {
    color: standard.color ? standard.color.clone() : new THREE.Color(1, 1, 1),
    metalness: typeof standard.metalness === "number" ? standard.metalness : 0,
    roughness: typeof standard.roughness === "number" ? standard.roughness : 0.5,
  });
}

export function buildLiquidShapeMesh(
  source: ShapeSource,
  depth: number,
  bevel: number,
  surface: THREE.MeshPhysicalMaterial,
): THREE.Mesh {
  const box = new THREE.Box2();
  for (const shape of source.shapes) {
    for (const point of shape.getPoints(4)) box.expandByPoint(point);
  }
  const size2d = Math.max(box.max.x - box.min.x, box.max.y - box.min.y, 1e-4);
  const depthUnits = depth * size2d;
  const bevelAmount = bevel * depthUnits * 0.5;
  const shapes = roundShapeCorners(source.shapes, bevelAmount * 1.25);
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
  mapShapeUvs(geometry, source.uvSpan);
  geometry.rotateX(Math.PI);
  surface.map = source.texture ?? null;
  surface.needsUpdate = true;
  return new THREE.Mesh(geometry, surface);
}

export async function fetchLiquidAsset(
  src: string,
  dracoDecoderPath: string,
  loader: GLTFLoader,
  draco: DRACOLoader,
  isStale: () => boolean,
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
    if (isStale()) {
      disposeThreeObject(gltf.scene);
      return null;
    }
    return { kind: "mesh", scene: gltf.scene };
  }
  if (kind === "svg") {
    const shapes = shapesFromSvgText(new TextDecoder().decode(bytes));
    let painted: ImageData | null = null;
    try {
      painted = await rasterizeBlobImage(
        new Blob([buffer], { type: "image/svg+xml" }),
        TEXTURE_SIZE,
      );
    } catch {
      painted = null;
    }
    if (isStale()) return null;
    return {
      kind: "shapes",
      shapes,
      texture: painted ? textureFromImageData(painted) : null,
      uvSpan: null,
    };
  }
  const blob = new Blob([buffer]);
  const data = await rasterizeBlobImage(blob, RASTER_SIZE);
  const painted = await rasterizeBlobImage(blob, TEXTURE_SIZE);
  if (isStale()) return null;
  const shapes = shapesFromImageData(data);
  return {
    kind: "shapes",
    shapes,
    texture: textureFromImageData(painted),
    uvSpan: { spanX: data.width, spanY: data.height },
  };
}
