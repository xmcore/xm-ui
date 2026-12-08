import type { TableColumn } from '../Table'
import { LocationBadge } from '../LocationViewer/LocationBadge'
import type { LocationData } from '../LocationViewer/types'

export interface LocationColumnConfig<T> {
  key?: string
  title?: string
  width?: string | number
  align?: 'left' | 'center' | 'right'
  getLocation: (row: T) => LocationData | null | undefined
  onClickMap?: (loc: LocationData, row: T) => void
}

/**
 * 统一的表格地理位置列装配
 */
export function locationColumn<T>(cfg: LocationColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'location',
    title: cfg.title ?? '地理位置',
    width: cfg.width ?? '170px',
    align: cfg.align ?? 'left',
    render: (row: T) => {
      const loc = cfg.getLocation(row)
      return (
        <LocationBadge
          location={loc}
          onClickMap={loc && cfg.onClickMap ? (l) => cfg.onClickMap!(l, row) : undefined}
        />
      )
    },
  }
}
