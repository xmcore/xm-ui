/** rubikCoverLoader — 魔方封面加载与画面快照（从引擎总装中拆出，保持单文件 ≤300 行） */
import type * as THREE from 'three';

/**
 * 加载封面图片：优先带 CORS（可采样像素取色），失败后无 CORS 重试（仅贴图）。
 * @param onLoad 图片可用；canSamplePixels 表示能否读取像素
 * @param onFail 两次都失败
 */
export function loadCoverImage(
  url: string,
  onLoad: (img: HTMLImageElement, canSamplePixels: boolean) => void,
  onFail?: () => void,
) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.referrerPolicy = 'no-referrer';
  img.onload = () => onLoad(img, true);
  img.onerror = () => {
    const retry = new Image();
    retry.referrerPolicy = 'no-referrer';
    retry.onload = () => onLoad(retry, false);
    retry.onerror = () => onFail?.();
    retry.src = url;
  };
  img.src = url;
}

/**
 * 立刻渲染一帧并导出为带透明通道的图片（data URL），画面与画布完全一致。
 * 用途：跨窗口接力（拖到桌面）时先把这张静态画面交给对面，对面的引擎在它背后启动。
 * 取不到（画布为空、封面跨域污染画布）时返回 null。
 */
export function captureRendererPoster(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  maxEdge = 1024,
): string | null {
  try {
    // WebGL 默认不保留绘制缓冲：必须在同一任务内「渲染 → 拷贝」
    renderer.render(scene, camera);
    const src = renderer.domElement;
    if (!src.width || !src.height) return null;
    const k = Math.min(1, maxEdge / Math.max(src.width, src.height));
    const copy = document.createElement('canvas');
    copy.width = Math.max(1, Math.round(src.width * k));
    copy.height = Math.max(1, Math.round(src.height * k));
    const ctx = copy.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(src, 0, 0, copy.width, copy.height);
    return copy.toDataURL('image/webp', 0.92);
  } catch {
    return null;
  }
}
