import { InlineLoading } from '../InlineLoading';

interface TableLoadingRowProps {
  colCount: number
  containerWidth: number
}

/** 表格无数据时的全表居中加载占位行，复用全局 InlineLoading */
export function TableEmptyLoadingRow(props: TableLoadingRowProps) {
  return (
    <tr class="h-full">
      <td colspan={props.colCount} class="p-0 h-full">
        <div
          class="sticky left-0 flex flex-col items-center justify-center min-h-[260px] py-16 bg-[var(--bg-card,transparent)]"
          style={{ width: props.containerWidth ? `${props.containerWidth}px` : '100cqw', 'max-width': '100%' }}
        >
          <InlineLoading
            appearance="plain"
            layout="stacked"
            message="正在获取数据..."
          />
        </div>
      </td>
    </tr>
  )
}

/** 表格已有数据时在数据尾部展示的加载更多行，复用全局 InlineLoading */
export function TableAppendLoadingRow(props: TableLoadingRowProps) {
  return (
    <tr class="border-none">
      <td colspan={props.colCount} class="p-0 border-none">
        <div
          class="sticky left-0 flex items-center justify-center py-3 border-t border-[var(--border-subtle,var(--border,#e5e7eb))]"
          style={{ width: props.containerWidth ? `${props.containerWidth}px` : '100cqw', 'max-width': '100%' }}
        >
          <InlineLoading
            appearance="plain"
            compact
            message="正在加载更多..."
          />
        </div>
      </td>
    </tr>
  )
}
