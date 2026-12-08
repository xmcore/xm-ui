import * as THREE from "three";

export interface LiquidObjectOptions {
  /** URL of the asset to display: GLB/glTF, SVG, PNG, JPEG, WebP, or GIF. Object URLs from a file input work too. The format is sniffed from the bytes, not the extension. */
  src?: string;
  /** How far the liquid drags the object as it flows. */
  distortion?: number;
  /** Strength of the chromatic lens fringe in a soft radius around the cursor. */
  aberration?: number;
  /** Amount of animated film grain. Subtle across the frame, strongest inside the cursor lens. */
  grain?: number;
  /** Brightness of the light glinting off the moving liquid. */
  sheen?: number;
  /** Size of the area the cursor disturbs. */
  cursorSize?: number;
  /** How hard the cursor pushes the liquid. */
  cursorForce?: number;
  /** How long the ripples keep flowing after the cursor stops. */
  persistence?: number;
  /** How much the flow curls into swirls and eddies. */
  swirl?: number;
  /** Strength of the rainbow shimmer that appears where the liquid flows. */
  iridescence?: number;
  /** Strength of the liquid burst fired when the canvas is clicked or tapped (0 disables). */
  splash?: number;
  /** Amount of slow idle drift that keeps the surface alive while the cursor is away. */
  ambient?: number;
  /** How much the object tilts and bounces like jelly in response to the cursor. */
  wobble?: number;
  /** Surface finish of extruded 2D assets, from matte to mirror. Models keep their own materials. */
  gloss?: number;
  /** How metallic the asset reads. 0 keeps the original material finish, 1 turns it to polished metal. */
  metallic?: number;
  /** Tint multiplied over the asset colors. Empty string keeps the original colors. */
  tint?: string;
  /** Extrusion depth of 2D assets (SVG or image) as a fraction of their longest side. */
  depth?: number;
  /** Edge rounding of extruded 2D assets (0 to 1). Higher values melt the edges into a liquid lip. */
  bevel?: number;
  /** Accent color of the ring light in the studio environment. */
  highlight?: string;
  /** Brightness of the studio environment lighting. */
  environmentIntensity?: number;
  /** Brightness multiplier applied to the final image. */
  brightness?: number;
  /** Color saturation of the final image. 1 keeps the original colors, 0 is grayscale. */
  saturation?: number;
  /** Background color behind the object. Empty string keeps the canvas transparent. */
  background?: string;
  /** Size of the longest side of the asset in scene units. The camera sits about 4 units away. */
  scale?: number;
  /** Horizontal offset of the asset in scene units. */
  xOffset?: number;
  /** Vertical offset of the asset in scene units. */
  yOffset?: number;
  /** Strength of the floating bob animation (0 disables). */
  floatIntensity?: number;
  /** Strength of the idle rocking rotation (0 disables). */
  rotationIntensity?: number;
  /** Speed of the float and rocking animation. */
  floatSpeed?: number;
  /** Let the user orbit the camera by dragging. */
  orbit?: boolean;
  /** Let the user zoom with the scroll wheel or pinch. */
  zoom?: boolean;
  /** Spin the camera around the asset turntable-style. */
  autoRotate?: boolean;
  /** Turntable speed when autoRotate is on. */
  autoRotateSpeed?: number;
  /** Camera field of view in degrees. */
  fov?: number;
  /** Camera distance from the center of the asset. */
  cameraDistance?: number;
  /** Base URL of the Draco decoder, fetched only when a model needs it. */
  dracoDecoderPath?: string;
  /** Called after an asset finishes loading. */
  onLoad?: (() => void) | null;
  /** Called when an asset fails to load. */
  onError?: ((error: unknown) => void) | null;
}

export interface LiquidObjectElements {
  /** Canvas the scene renders to. */
  canvas: HTMLCanvasElement;
}

export interface LiquidObjectInstance {
  /** Update options live. Changing src loads the new asset. */
  setOptions: (options: LiquidObjectOptions) => void;
  /** Re-read canvas size. Call when the element is resized. */
  resize: () => void;
  /** Stop the loop and release all GPU resources. */
  destroy: () => void;
}
export const DEFAULTS: Required<LiquidObjectOptions> = {
  src: "",
  distortion: 2,
  aberration: 0.75,
  grain: 1,
  sheen: 1.6,
  cursorSize: 1,
  cursorForce: 1,
  persistence: 0.6,
  swirl: 0.5,
  iridescence: 1.5,
  splash: 1.2,
  ambient: 1,
  wobble: 0,
  gloss: 0.65,
  metallic: 0.15,
  tint: "",
  depth: 0.05,
  bevel: 0.5,
  highlight: "#ffffff",
  environmentIntensity: 1,
  brightness: 1,
  saturation: 1.2,
  background: "",
  scale: 3,
  xOffset: 0,
  yOffset: -0.2,
  floatIntensity: 1,
  rotationIntensity: 0.5,
  floatSpeed: 1.5,
  orbit: true,
  zoom: false,
  autoRotate: false,
  autoRotateSpeed: 2,
  fov: 60,
  cameraDistance: 4,
  dracoDecoderPath: "https://www.gstatic.com/draco/versioned/decoders/1.5.7/",
  onLoad: null,
  onError: null,
};

export const SIM_RES = 128;
export const FIELD_RES = 256;
export const PRESSURE_STEPS = 4;
export const SIM_STEP = 1 / 60;

export const CAMERA_DIR = new THREE.Vector3(0, -1, 4).normalize();
export const MODEL_LIFT = 0.3;
export const RASTER_SIZE = 256;
export const TEXTURE_SIZE = 512;
export const ALPHA_THRESHOLD = 64;

export interface MeshSource {
  kind: "mesh";
  scene: THREE.Object3D;
}
export interface ShapeSource {
  kind: "shapes";
  shapes: THREE.Shape[];
  texture: THREE.Texture | null;
  uvSpan: { spanX: number; spanY: number } | null;
}
export type AssetSource = MeshSource | ShapeSource;
