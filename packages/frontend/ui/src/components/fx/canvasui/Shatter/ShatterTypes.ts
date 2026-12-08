export interface ShatterOptions {
  /** Radius of the shatter lens around the cursor, relative to the screen height. */
  radius?: number;
  /** Edge feather of the lens as a fraction of the radius (0 to 1). */
  softness?: number;
  /** Tile size in CSS pixels. */
  tileSize?: number;
  /** Shape irregularity. 0 keeps a perfect square grid, 1 breaks the page into uneven glass shards. */
  shards?: number;
  /** Corner rounding of fully lifted tiles in CSS pixels. */
  corner?: number;
  /** How high tiles lift off the page in CSS pixels. */
  lift?: number;
  /** How steeply tiles tip out of the page plane (0 to 3). */
  tilt?: number;
  /** How far tiles slide sideways while lifted, in CSS pixels. */
  scatter?: number;
  /** Perspective distance in CSS pixels. Lower is more dramatic. */
  perspective?: number;
  /** Color of the void behind lifted tiles as [r, g, b] in 0-1 range. */
  gapColor?: [number, number, number];
  /** Opacity of the drop shadows under lifted tiles (0 to 2). */
  shadow?: number;
  /** Strength of the per-tile lighting (0 to 2). */
  shading?: number;
  /** How strongly lifted shards refract the content beneath them, like glass (0 to 2). */
  refraction?: number;
  /** Chromatic fringing of the refraction (0 to 1). 0 keeps it color-true. */
  dispersion?: number;
  /** Speed of the floating tile motion. 0 freezes the tiles. */
  floatSpeed?: number;
  /** How fully tiles lift inside the lens (0 to 1). */
  strength?: number;
  /** Lift amount across the whole screen, outside the lens (0 to 1). */
  baseStrength?: number;
  /** How quickly the lens follows the cursor. Higher is snappier. */
  followSpeed?: number;
}

export interface ShatterElements {
  /** Canvas with layoutsubtree that hosts the HTML content. */
  source: HTMLCanvasElement;
  /** The element inside the source canvas that gets captured. */
  content: HTMLElement;
  /** Canvas the WebGL effect renders to. */
  output: HTMLCanvasElement;
}

export interface ShatterInstance {
  /** Update effect options live. */
  setOptions: (options: ShatterOptions) => void;
  /** Re-read canvas size. Call when the element is resized. */
  resize: () => void;
  /** Stop the loop and release all GPU resources. */
  destroy: () => void;
}

export const DEFAULTS: Required<ShatterOptions> = {
  radius: 0.4,
  softness: 0.6,
  tileSize: 125,
  shards: 1,
  corner: 0,
  lift: 30,
  tilt: 2,
  scatter: 5,
  perspective: 1500,
  gapColor: [0, 0, 0],
  shadow: 0.5,
  shading: 0.5,
  refraction: 1.5,
  dispersion: 0.3,
  floatSpeed: 2,
  strength: 1,
  baseStrength: 0,
  followSpeed: 3,
};

export const TIME_WRAP = Math.PI * 800;
