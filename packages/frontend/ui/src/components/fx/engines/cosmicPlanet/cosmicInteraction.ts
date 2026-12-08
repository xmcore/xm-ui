/**
 * 流光画卷 - 3D 宇宙星球画布交互与滚轮缩放监听器 (CosmicInteraction)
 * 负责鼠标拖拽旋转、切球手势、滚轮尺寸平滑调节与事件清理
 * 单文件严格死锁在 300 行内
 */

export interface InteractionHost {
  canvas: HTMLCanvasElement;
  getScale: () => number;
  getWidth: () => number;
  addAngularVelocity: (delta: number) => void;
  nextPlanet: () => void;
  prevPlanet: () => void;
  updateScale: (scale: number) => void;
}

export function setupCosmicInteractions(host: InteractionHost): () => void {
  let isDragging = false;
  let lastMouseX = -1;
  let dragStartX = -1;

  const onMove = (e: MouseEvent) => {
    const isDown = (e.buttons & 1) === 1;
    const rect = host.canvas.getBoundingClientRect();
    const canvasX = ((e.clientX - rect.left) / rect.width) * host.getWidth();

    if (isDown) {
      if (!isDragging) {
        isDragging = true;
        lastMouseX = canvasX;
        dragStartX = canvasX;
      } else {
        const dx = canvasX - lastMouseX;
        host.addAngularVelocity(dx * 0.0008);
        lastMouseX = canvasX;
      }
    } else {
      if (isDragging && dragStartX >= 0) {
        const totalDx = canvasX - dragStartX;
        if (totalDx < -75) host.nextPlanet();
        else if (totalDx > 75) host.prevPlanet();
      }
      isDragging = false;
      lastMouseX = -1;
      dragStartX = -1;
    }
  };

  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // 依据滚轮方向动态加减
    const step = e.deltaY > 0 ? -0.06 : 0.06;
    // 动态调用实时获取 scale，杜绝闭包不可变对象卡死
    const cur = host.getScale();
    const next = Math.min(Math.max(Number((cur + step).toFixed(2)), 0.45), 2.2);
    if (next !== cur) {
      host.updateScale(next);
      host.canvas.dispatchEvent(
        new CustomEvent('cosmic-scale-change', { detail: { scale: next }, bubbles: true })
      );
    }
  };

  host.canvas.addEventListener('mousemove', onMove);
  host.canvas.addEventListener('wheel', onWheel, { passive: false });

  return () => {
    host.canvas.removeEventListener('mousemove', onMove);
    host.canvas.removeEventListener('wheel', onWheel);
  };
}
