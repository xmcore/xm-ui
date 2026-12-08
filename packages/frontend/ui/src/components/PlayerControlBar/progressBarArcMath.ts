export interface ArcGeometry {
  w: number;
  localCx: number;
  x1: number;
  x2: number;
  c1: number;
  c2: number;
  yBase: number;
  yPeak: number;
}

/** 布局像素相对屏幕像素的倍数。只看 CSS 像素，不走屏幕矩阵，避免系统缩放或外层 scale 把拱形画短或算偏。 */
export function elementCssScale(el: Element): number {
  const rect = el.getBoundingClientRect();
  const layout = (el as HTMLElement).clientWidth;
  if (layout > 0 && rect.width > 0) return rect.width / layout;
  return 1;
}

export function elementUserWidth(el: Element): number {
  return (el as HTMLElement).clientWidth || el.getBoundingClientRect().width;
}

export function screenXToElementUserX(el: Element, screenX: number): number | null {
  const rect = el.getBoundingClientRect();
  const scale = elementCssScale(el);
  if (!(scale > 0)) return null;
  return (screenX - rect.left) / scale;
}

export interface ResolveArcLocalCxOptions {
  svgWidth: number;
  isStandalone?: boolean;
  inMobileModal?: boolean;
  /** 实测黑胶唱片圆心在 svg 自身 CSS 坐标系中的 X */
  measuredDiscSvgX?: number | null;
  /** 实测发生时父级 controlsCenterX 的快照（用于同帧响应式平移零延迟补偿） */
  measuredAtControlsCx?: number;
  /** 父级传入的相对于宿主 PlayerControlBar 左边缘的中心 X（effectiveLocalCx） */
  controlsCenterX?: number;
  /** svg 左边缘相对于宿主 PlayerControlBar 左边缘的 CSS 偏移 */
  svgOffsetInHost?: number | null;
}

/**
 * 统一计算进度条拱峰在 SVG 局部坐标系中的中心横坐标 localCx：
 * 1. 独立小窗 / 移动端全屏播放弹窗始终锁定几何中心 w / 2；
 * 2. 实测到黑胶唱片真实圆心时以实测值为唯一基准，并叠加同帧 controlsCenterX 瞬时增量，消除微任务滞后；
 * 3. 唱片尚未挂载时由父级 controlsCenterX 减去 SVG 在宿主内的左偏移精准兜底；
 * 4. 无外部锚点时回退至 w / 2。
 */
export function resolveProgressArcLocalCx(opts: ResolveArcLocalCxOptions): number {
  const {
    svgWidth,
    isStandalone,
    inMobileModal,
    measuredDiscSvgX,
    measuredAtControlsCx = 0,
    controlsCenterX = 0,
    svgOffsetInHost,
  } = opts;
  if (svgWidth <= 0) return 0;
  if (isStandalone || inMobileModal) return svgWidth / 2;

  if (typeof measuredDiscSvgX === 'number' && Number.isFinite(measuredDiscSvgX) && measuredDiscSvgX > 0) {
    const hasSyncDelta =
      controlsCenterX > 0 &&
      measuredAtControlsCx > 0 &&
      Math.abs(controlsCenterX - measuredAtControlsCx) > 0.1;
    const synced = hasSyncDelta
      ? measuredDiscSvgX + (controlsCenterX - measuredAtControlsCx)
      : measuredDiscSvgX;
    if (synced > 10 && synced < svgWidth - 10) {
      return synced;
    }
  }

  if (controlsCenterX > 0 && Number.isFinite(controlsCenterX)) {
    const offset =
      typeof svgOffsetInHost === 'number' && Number.isFinite(svgOffsetInHost) && svgOffsetInHost >= 0
        ? svgOffsetInHost
        : 60;
    const derived = controlsCenterX - offset;
    if (derived > 10 && derived < svgWidth - 10) {
      return derived;
    }
  }

  return svgWidth / 2;
}

export function progressArcYAtX(targetX: number, geo: ArcGeometry | null): number {
  if (!geo || targetX < geo.x1 || targetX > geo.x2) return geo ? geo.yBase : 8;
  const { localCx, x1, x2, yBase, yPeak, c1, c2 } = geo;
  const isFirstHalf = targetX <= localCx;
  const p0x = isFirstHalf ? x1 : localCx;
  const p1x = isFirstHalf ? x1 + c1 : localCx + c2;
  const p2x = isFirstHalf ? localCx - c2 : x2 - c1;
  const p3x = isFirstHalf ? localCx : x2;
  let t = Math.max(
    0,
    Math.min(1, isFirstHalf ? (targetX - x1) / Math.max(1, localCx - x1) : (targetX - localCx) / Math.max(1, x2 - localCx)),
  );
  for (let i = 0; i < 2; i++) {
    const it = 1 - t;
    const curX = it * it * it * p0x + 3 * it * it * t * p1x + 3 * it * t * t * p2x + t * t * t * p3x;
    const dx = 3 * it * it * (p1x - p0x) + 6 * it * t * (p2x - p1x) + 3 * t * t * (p3x - p2x);
    if (Math.abs(dx) < 1e-3) break;
    t = Math.max(0, Math.min(1, t - (curX - targetX) / dx));
  }
  const smoothY = t * t * (3 - 2 * t);
  return isFirstHalf ? yBase + (yPeak - yBase) * smoothY : yPeak + (yBase - yPeak) * smoothY;
}

export function buildBackdropClipPath(barWidth: number, localCx: number): string {
  if (barWidth <= 0) return '';
  const isMob = barWidth < 768;
  const arcWidth = isMob ? 130 : 176;
  const arcHeight = isMob ? 16 : 20;
  const x1 = localCx - arcWidth / 2;
  const x2 = localCx + arcWidth / 2;
  const c1 = arcWidth * 0.30;
  const c2 = arcWidth * 0.18;
  const yBase = 8;
  const yPeak = yBase - arcHeight;
  return `path("M 0 ${yBase} L ${x1.toFixed(1)} ${yBase} C ${(x1 + c1).toFixed(1)} ${yBase}, ${(localCx - c2).toFixed(1)} ${yPeak}, ${localCx.toFixed(1)} ${yPeak} C ${(localCx + c2).toFixed(1)} ${yPeak}, ${(x2 - c1).toFixed(1)} ${yBase}, ${x2.toFixed(1)} ${yBase} L ${barWidth.toFixed(1)} ${yBase} L ${barWidth.toFixed(1)} 300 L 0 300 Z")`;
}
