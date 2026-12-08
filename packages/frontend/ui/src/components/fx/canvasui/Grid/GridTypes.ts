export interface GridOptions {
  /** Size of each grid tile in CSS pixels. */
  tileSize?: number;
  /** Gap between tiles in CSS pixels. */
  gap?: number;
  /** Corner radius of each tile in CSS pixels. */
  cornerRadius?: number;
  /** Overall strength of the wave displacement. */
  amplitude?: number;
  /** How fast the wavefront expands, in screen heights per second. */
  waveSpeed?: number;
  /** Spatial oscillation of the wave. Higher means more ripples per wave. */
  frequency?: number;
  /** Width of the wave ring as a fraction of the screen height. */
  waveWidth?: number;
  /** Seconds for a wave to fade to roughly a third of its strength. */
  fadeTime?: number;
  /** Maximum lift a tile can reach (0 to 1). */
  maxLift?: number;
  /** Per-tile randomness in how tiles respond to the wave (0 to 1). */
  jitter?: number;
  /** How high a fully lifted cube rises, in CSS pixels. */
  liftHeight?: number;
  /** Camera distance in CSS pixels, like CSS perspective. Lower is more dramatic. */
  perspective?: number;
  /** How much the camera vanishing point leans toward the cursor (0 to 1). */
  tilt?: number;
  /** Strength of the lighting on cube tops and side walls. */
  shading?: number;
  /** Color lifted tiles blend toward as [r, g, b] in 0-1 range. */
  tint?: [number, number, number];
  /** How strongly lifted tiles take on the tint color (0 to 1). */
  tintStrength?: number;
  /** Seconds between ambient ripples when the cursor is idle. 0 disables. */
  idleRipples?: number;
}

export interface GridElements {
  /** Canvas with layoutsubtree that hosts the HTML content. */
  source: HTMLCanvasElement;
  /** The element inside the source canvas that gets captured. */
  content: HTMLElement;
  /** Canvas the WebGL effect renders to. */
  output: HTMLCanvasElement;
}

export interface GridInstance {
  /** Update effect options live. */
  setOptions: (options: GridOptions) => void;
  /** Re-read canvas size. Call when the element is resized. */
  resize: () => void;
  /** Stop the loop and release all GPU resources. */
  destroy: () => void;
}

export const DEFAULTS: Required<GridOptions> = {
  tileSize: 150,
  gap: 0,
  cornerRadius: 0,
  amplitude: 2.5,
  waveSpeed: 0.5,
  frequency: 12,
  waveWidth: 0.05,
  fadeTime: 0.2,
  maxLift: 1,
  jitter: 0,
  liftHeight: 60,
  perspective: 1200,
  tilt: 1,
  shading: 0.05,
  tint: [0, 0.33, 1],
  tintStrength: 0.1,
  idleRipples: 0,
};

export const MAX_TRAIL = 64;
export const TRAIL_SPACING = 0.03;
export const IDLE_DELAY = 3;
