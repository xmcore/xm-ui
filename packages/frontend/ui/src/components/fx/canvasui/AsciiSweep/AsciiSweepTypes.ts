export { supportsHtmlInCanvas } from "../shared/glVanillaUtils";

export type AsciiSweepCharset = "ascii" | "blocks" | "binary";

export type AsciiSweepBlend = "auto" | "add" | "over";

export interface AsciiSweepOptions {
  /** Sweep direction in degrees. 0 sweeps left to right, 90 sweeps bottom to top. */
  angle?: number;
  /** Seconds the sweep takes from one panel to the other. */
  duration?: number;
  /** Width of the ascii band as a fraction of the travel (0 to 1). */
  band?: number;
  /** Feather of the band edges as a fraction of the band (0 to 1). */
  softness?: number;
  /** How ragged the sweep edge is. Higher tears the boundary apart row by row. */
  turbulence?: number;
  /** Length of the glowing trail left behind the band, as a fraction of the band. */
  trail?: number;
  /** Drives the sweep manually from 0 to 1. Set to -1 to let the component animate itself. */
  progress?: number;
  /** Size of one glyph pixel in CSS pixels. Characters are 5x5 glyph pixels. */
  scale?: number;
  /** Empty glyph pixels around each character (0 to 3). */
  spacing?: number;
  /** Built-in character ramp: real ascii glyphs, shade blocks, or binary digits. */
  charset?: AsciiSweepCharset;
  /** Custom ramp of packed 5x5 bitmaps (dark to bright), overrides charset. */
  glyphs?: number[];
  /** Color of the sweeping characters, as any CSS color. */
  color?: string;
  /** How strongly the ink color replaces the content color (0 to 1). */
  tint?: number;
  /** Soft phosphor glow around the characters (0 to 1). */
  glow?: number;
  /** Chromatic aberration across the band, in CSS pixels. */
  aberration?: number;
  /** How much characters flicker on and off as the band passes (0 to 1). */
  flicker?: number;
  /** Share of cells inside the band that light up (0 to 1). */
  density?: number;
  /** Horizontal tearing of content rows inside the band, in CSS pixels. */
  displace?: number;
  /** Contrast applied to character density before picking a glyph. */
  contrast?: number;
  /** Density offset applied before picking a glyph (-1 to 1). */
  brightness?: number;
  /** Invert character density inside the band (0 to 1). */
  invert?: number;
  /** Contrast against the background above which a pixel counts as content and grows characters. */
  threshold?: number;
  /** How far the content dims underneath the band (0 to 1). */
  fade?: number;
  /** How characters composite over the content. "auto" adds on dark pages and paints over on light ones. */
  blend?: AsciiSweepBlend;
  /** Color of the page behind the content, as any CSS color, or "auto" to read it from the DOM. */
  background?: string;
  /** Called when a sweep starts. */
  onSweepStart?: (to: number) => void;
  /** Called once the sweep has fully settled on its destination panel. */
  onSweepEnd?: (to: number) => void;
}

export interface AsciiSweepSlot {
  /** Canvas with layoutsubtree that hosts this panel's HTML. */
  source: HTMLCanvasElement;
  /** The element inside the source canvas that gets captured. */
  content: HTMLElement;
}

export interface AsciiSweepElements {
  /** The two panel slots the effect sweeps between. */
  slots: [AsciiSweepSlot, AsciiSweepSlot];
  /** Canvas the WebGL effect renders to. */
  output: HTMLCanvasElement;
}

export interface AsciiSweepInstance {
  /** Update effect options live. */
  setOptions: (options: AsciiSweepOptions) => void;
  /** Sweep to slot 0 or 1. Pass an angle to override the configured direction for this sweep only. */
  sweep: (to: 0 | 1, options?: { angle?: number }) => void;
  /** The slot the effect is resting on, or animating toward. */
  current: () => 0 | 1;
  /** Force both panels to be captured again. */
  capture: () => void;
  /** Re-read canvas size. Call when the element is resized. */
  resize: () => void;
  /** Stop the loop and release all GPU resources. */
  destroy: () => void;
}

export const CHARSETS: Record<AsciiSweepCharset, number[]> = {
  ascii: [
    0, 128, 131200, 14336, 459200, 469440, 4357252, 18157905, 11512810,
    15724526,
  ],
  blocks: [0, 328000, 22041621, 22369621, 11512810, 33554431],
  binary: [0, 4591758, 15324974],
};

/** Seconds the settled effect takes to dissolve away. */
export const FADE_OUT_S = 0.45;

export const MAX_GLYPHS = 16;
export const FALLBACK_CAPTURE_DELAY = 500;

export const DEFAULTS: Required<AsciiSweepOptions> = {
  angle: 0,
  duration: 2,
  band: 0.28,
  softness: 0.45,
  turbulence: 0.5,
  trail: 0.75,
  progress: -1,
  scale: 2,
  spacing: 1,
  charset: "ascii",
  glyphs: [],
  color: "#4ade80",
  tint: 0.75,
  glow: 2,
  aberration: 5,
  flicker: 0.35,
  density: 0.9,
  displace: 14,
  contrast: 1.2,
  brightness: 0,
  invert: 0,
  threshold: 0.1,
  fade: 0.75,
  blend: "auto",
  background: "auto",
  onSweepStart: () => {},
  onSweepEnd: () => {},
};

