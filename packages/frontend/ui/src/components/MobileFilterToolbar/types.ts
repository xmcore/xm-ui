import type { JSX } from '../../utils/solidCompat';

export interface FilterDimensionOption {
  value: string;
  label: string;
}

export interface FilterDimension {
  key: string;
  label: string;
  icon?: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterDimensionOption[];
  width?: string;
}

export interface MobileFilterToolbarProps {
  search?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  filters?: FilterDimension[];
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  selection?: {
    totalCount: number;
    selectedCount: number;
    onSelectAll: () => void;
    onInvertSelection: () => void;
    onClearSelection: () => void;
    batchActions?: JSX.Element;
  };
  summaryText?: string;
  extraActions?: JSX.Element;
  mobileBreakpoint?: number;
  class?: string;
}
