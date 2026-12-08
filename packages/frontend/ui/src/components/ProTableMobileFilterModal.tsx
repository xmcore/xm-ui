import { Dialog } from './Dialog'
import { Button } from './Button'
import { ProTableFilterBar } from './ProTableFilterBar'
import type { ProTableFilterField } from './proTableFilterTypes'

export interface ProTableMobileFilterModalProps {
  open: boolean
  onClose: () => void
  fields: ProTableFilterField[]
  values: Record<string, string | undefined>
  onChange: (next: Record<string, string | undefined>) => void
  onReset?: () => void
}

/**
 * 移动端专属筛选弹窗 (ProTableMobileFilterModal)
 * 解决移动端表头多项筛选控件横向挤出溢出的体验问题。
 * 遵循移动端弹窗规范、UI 元素统一 "sm" 与纯净浅色基调。
 */
export function ProTableMobileFilterModal(props: ProTableMobileFilterModalProps) {
  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      title="条件筛选"
      size="sm"
    >
      <div class="flex flex-col gap-4 py-1">
        <div class="max-h-[60vh] overflow-y-auto pr-1">
          <ProTableFilterBar
            layout="vertical"
            fields={props.fields}
            values={props.values}
            onChange={props.onChange}
            size="sm"
          />
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              props.onReset?.()
              props.onClose()
            }}
          >
            重置
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={props.onClose}
          >
            完成
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
