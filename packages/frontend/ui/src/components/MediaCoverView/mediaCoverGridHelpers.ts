import type { JSX } from '../../utils/solidCompat';

export interface MediaCoverItem {
  id: string;
  title: string;
  artist?: string;
  album?: string;
  coverUrl?: string;
  mp3Path?: string;
  lrcPath?: string;
}

export interface MediaCoverGridProps<T extends MediaCoverItem> {
  items: T[];
  activeId?: string;
  playingId?: string | number;
  isPlaying?: boolean;
  onItemClick?: (item: T) => void;
  onItemDblClick?: (item: T) => void;
  onMobileClick?: (item: T) => void;
  onContextMenu?: (e: MouseEvent, item: T) => void;
  renderItemActions?: (item: T, children: JSX.Element) => JSX.Element;
  VinylDiscComponent?: (props: any) => JSX.Element;
  getCoverUrl?: (item: T) => string | undefined;
  emptyText?: string;
  isMobile?: boolean;
  enableParticles?: boolean;
}

export function calcMediaGridCols(width: number, isMobile?: boolean): number {
  if (isMobile) {
    if (width > 560) return Math.max(3, Math.min(8, Math.floor((width - 24 + 12) / 140)));
    return 3;
  }
  return Math.max(1, Math.floor((width - 64 + 24) / 144));
}

export function calcMediaGridRowHeight(width: number, cols: number, isMobile?: boolean): number {
  const c = Math.max(1, cols);
  const pad = isMobile ? 16 : 64;
  const gp = isMobile ? 8 : 24;
  const colWidth = Math.max(40, (width - pad - (c - 1) * gp) / c);
  const coverHeight = Math.max(40, Math.min(160, colWidth));
  return Math.max(80, coverHeight + 88);
}

export function calcVisibleMediaGridRange(
  total: number, isVirtual: boolean, cols: number, rHeight: number, offset: number, height: number,
) {
  if (total === 0 || !isVirtual) {
    return { startRow: 0, endRow: 0, totalRows: 0, startIndex: 0, endIndex: total };
  }
  const c = Math.max(1, cols), totalRows = Math.ceil(total / c);
  let startRow = Math.max(0, Math.floor(offset / rHeight) - 2);
  if (startRow >= totalRows) startRow = Math.max(0, totalRows - 1);
  let endRow = Math.min(totalRows, Math.ceil((offset + height) / rHeight) + 2);
  if (endRow <= startRow) endRow = Math.min(totalRows, startRow + 1);
  const startIndex = Math.max(0, Math.min(total - 1, startRow * c));
  let endIndex = Math.min(total, Math.max(startIndex + 1, endRow * c));
  const cellCap = c * Math.min(32, Math.max(12, Math.ceil(height / rHeight) + 4));
  if (endIndex - startIndex > cellCap) {
    endIndex = startIndex + cellCap;
    endRow = Math.ceil(endIndex / c);
  }
  return { startRow, endRow, totalRows, startIndex, endIndex };
}
