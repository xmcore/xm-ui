export type DualCameraLayoutMode = 'pip' | 'split-v' | 'split-h' | 'diagonal' | 'free';

export type DualCameraFrameShape = 'rounded' | 'circle' | 'pill' | 'rect';

export type DualCameraAspectRatio = '9:16' | '3:4' | '16:9' | '1:1';

export type CameraResolutionTier = '720p' | '1080p' | '4k';

export interface DualCameraFrameBox {
  /** 百分比坐标 (0-100) */
  x: number;
  y: number;
  /** 百分比宽高 (10-100) */
  width: number;
  height: number;
  shape: DualCameraFrameShape;
  mirror: boolean;
  zIndex: number;
}

export interface DualCameraLayoutConfig {
  mode: DualCameraLayoutMode;
  aspectRatio: DualCameraAspectRatio;
  /** true 时主画幅展示前置、副画幅展示后置；默认 false（主画幅展示后置高清） */
  swapped: boolean;
  primary: DualCameraFrameBox;
  secondary: DualCameraFrameBox;
  /** 斜切分屏角度（仅 diagonal 模式生效） */
  diagonalAngle?: number;
}

export interface CameraDeviceOption {
  deviceId: string;
  label: string;
  facing: 'user' | 'environment' | 'external' | 'unknown';
}

export interface DualCameraCaptureResult {
  compositeBlob: Blob;
  rearBlob: Blob | null;
  frontBlob: Blob | null;
  width: number;
  height: number;
}

export const RESOLUTION_CONSTRAINTS: Record<CameraResolutionTier, { width: number; height: number }> = {
  '720p': { width: 1280, height: 720 },
  '1080p': { width: 1920, height: 1080 },
  '4k': { width: 3840, height: 2160 },
};

export const ASPECT_RATIO_DIMENSIONS: Record<DualCameraAspectRatio, { width: number; height: number; css: string }> = {
  '9:16': { width: 1080, height: 1920, css: '9 / 16' },
  '3:4': { width: 1080, height: 1440, css: '3 / 4' },
  '16:9': { width: 1920, height: 1080, css: '16 / 9' },
  '1:1': { width: 1080, height: 1080, css: '1 / 1' },
};

export function buildPresetLayout(
  mode: DualCameraLayoutMode,
  aspectRatio: DualCameraAspectRatio = '9:16',
  swapped = false,
): DualCameraLayoutConfig {
  switch (mode) {
    case 'split-v':
      return {
        mode,
        aspectRatio,
        swapped,
        primary: { x: 0, y: 0, width: 50, height: 100, shape: 'rect', mirror: false, zIndex: 1 },
        secondary: { x: 50, y: 0, width: 50, height: 100, shape: 'rect', mirror: true, zIndex: 2 },
      };
    case 'split-h':
      return {
        mode,
        aspectRatio,
        swapped,
        primary: { x: 0, y: 0, width: 100, height: 50, shape: 'rect', mirror: false, zIndex: 1 },
        secondary: { x: 0, y: 50, width: 100, height: 50, shape: 'rect', mirror: true, zIndex: 2 },
      };
    case 'diagonal':
      return {
        mode,
        aspectRatio,
        swapped,
        diagonalAngle: 12,
        primary: { x: 0, y: 0, width: 100, height: 100, shape: 'rect', mirror: false, zIndex: 1 },
        secondary: { x: 0, y: 0, width: 100, height: 100, shape: 'rect', mirror: true, zIndex: 2 },
      };
    case 'free':
      return {
        mode,
        aspectRatio,
        swapped,
        primary: { x: 0, y: 0, width: 100, height: 100, shape: 'rect', mirror: false, zIndex: 1 },
        secondary: { x: 6, y: 6, width: 34, height: 30, shape: 'rounded', mirror: true, zIndex: 2 },
      };
    case 'pip':
    default:
      return {
        mode: 'pip',
        aspectRatio,
        swapped,
        primary: { x: 0, y: 0, width: 100, height: 100, shape: 'rect', mirror: false, zIndex: 1 },
        secondary: { x: 64, y: 5, width: 31, height: 28, shape: 'rounded', mirror: true, zIndex: 2 },
      };
  }
}
