import {
  slabEdgePoint,
  slabScreenPolygon,
  type SlabSide,
} from '../DualFilterModeToggle/slabGeometry';
type CrossRefTargetAnchor = 'start' | 'center' | 'end';
type CrossRefEdge = 'top' | 'bottom' | 'left' | 'right';
type CrossRefSourceAnchor = CrossRefEdge | 'auto';

export type GuideLine = { x1: number; y1: number; x2: number; y2: number };

export type MeasureResult = {
  line: GuideLine;
  outline?: { x: number; y: number }[];
  useSlabOutline: boolean;
};

function edgePoint(
  b: DOMRect,
  edge: CrossRefEdge,
  along: CrossRefTargetAnchor,
  pad = 6,
): { x: number; y: number } {
  if (edge === 'top') {
    const x =
      along === 'start' ? b.left + pad : along === 'end' ? b.right - pad : b.left + b.width / 2;
    return { x, y: b.top };
  }
  if (edge === 'bottom') {
    const x =
      along === 'start' ? b.left + pad : along === 'end' ? b.right - pad : b.left + b.width / 2;
    return { x, y: b.bottom };
  }
  if (edge === 'left') {
    const y =
      along === 'start' ? b.top + pad : along === 'end' ? b.bottom - pad : b.top + b.height / 2;
    return { x: b.left, y };
  }
  const y =
    along === 'start' ? b.top + pad : along === 'end' ? b.bottom - pad : b.top + b.height / 2;
  return { x: b.right, y };
}

function pickSourceEdge(chip: DOMRect, target: DOMRect, hint: CrossRefSourceAnchor): CrossRefEdge {
  if (hint !== 'auto') return hint;
  const tc = { x: target.left + target.width / 2, y: target.top + target.height / 2 };
  const cc = { x: chip.left + chip.width / 2, y: chip.top + chip.height / 2 };
  if (tc.y < cc.y - 8) return 'top';
  if (target.left > chip.right - 12) return 'bottom';
  if (tc.x > cc.x) return 'bottom';
  return 'top';
}

function pickTargetEdge(chip: DOMRect, target: DOMRect, hint: CrossRefEdge | 'auto'): CrossRefEdge {
  if (hint !== 'auto') return hint;
  const tc = { x: target.left + target.width / 2, y: target.top + target.height / 2 };
  const cc = { x: chip.left + chip.width / 2, y: chip.top + chip.height / 2 };
  if (tc.y < cc.y - 20) return 'bottom';
  if (target.left > chip.right) return 'left';
  if (tc.y > cc.y + 20) return 'top';
  return Math.abs(tc.x - cc.x) > Math.abs(tc.y - cc.y) ? (tc.x > cc.x ? 'left' : 'right') : 'bottom';
}

export function measureCrossRefLink(
  chip: HTMLElement,
  targetId: string,
  targetAnchor: CrossRefTargetAnchor,
  targetEdgeHint: CrossRefEdge | 'auto',
  sourceHint: CrossRefSourceAnchor,
): MeasureResult | null {
  const target = document.getElementById(targetId);
  if (!target) return null;

  const chipRect = chip.getBoundingClientRect();
  const deckRect = target.getBoundingClientRect();
  const slabSide = target.dataset.crossRefSlab as SlabSide | undefined;
  const shellEl = slabSide
    ? (target.closest('[role=group][aria-label="过滤模式"]') as HTMLElement | null)
    : null;
  const shellRect = shellEl?.getBoundingClientRect();

  const tgtEdge = pickTargetEdge(chipRect, shellRect ?? deckRect, targetEdgeHint);
  const srcEdge = pickSourceEdge(chipRect, shellRect ?? deckRect, sourceHint);
  const srcAlong: CrossRefTargetAnchor =
    srcEdge === 'top' || srcEdge === 'bottom' ? 'center' : targetAnchor;
  const p1 = edgePoint(chipRect, srcEdge, srcAlong);

  if (slabSide && shellRect) {
    const p2 = slabEdgePoint(shellRect, slabSide, tgtEdge, targetAnchor);
    return {
      line: { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y },
      outline: slabScreenPolygon(shellRect, slabSide),
      useSlabOutline: true,
    };
  }

  const p2 = edgePoint(deckRect, tgtEdge, targetAnchor);
  return {
    line: { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y },
    useSlabOutline: false,
  };
}

export function softCurvePath(g: GuideLine): string {
  const dx = g.x2 - g.x1;
  const dy = g.y2 - g.y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const bend = Math.min(88, Math.max(24, len * 0.22));
  const sign = dy < 0 ? -1 : 1;
  const c1x = g.x1 + dx * 0.28 + nx * bend * sign;
  const c1y = g.y1 + dy * 0.12 - bend * 0.35 * sign;
  const c2x = g.x2 - dx * 0.28 + nx * bend * 0.45 * sign;
  const c2y = g.y2 - dy * 0.12 + bend * 0.25 * sign;
  return `M ${g.x1} ${g.y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${g.x2} ${g.y2}`;
}