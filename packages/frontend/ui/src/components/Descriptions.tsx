import { omit, createMemo, For, Show, JSX } from '../utils/solidCompat';
export interface DescriptionsItem {
  key: string
  label: string | JSX.Element
  value: string | JSX.Element
  /** 跨列数，默认 1 */
  span?: number
}

export interface DescriptionsProps {
  title?: string | JSX.Element
  extra?: string | JSX.Element
  items: DescriptionsItem[]
  /** 列数，默认 3 */
  column?: number
  /** 边框模式，默认 false */
  bordered?: boolean
  /** 布局方向，默认 'horizontal' */
  layout?: 'horizontal' | 'vertical'
  /** 尺寸规格：sm 紧凑（适配弹窗），md 默认 */
  size?: 'sm' | 'md'
  class?: string
}

export function Descriptions(props: DescriptionsProps) {

  const column = () => props.column ?? 3
  const bordered = () => props.bordered ?? false
  const layout = () => props.layout ?? 'horizontal'
  const isSm = () => props.size === 'sm'

  // 将 items 数据按照 column 和 span 切分成行
  const rows = () => {
    const list: DescriptionsItem[][] = []
    let currentRow: DescriptionsItem[] = []
    let currentSpanSum = 0

    const colCount = column()

    for (const item of props.items) {
      const span = Math.min(item.span ?? 1, colCount)
      
      if (currentSpanSum + span > colCount) {
        // 当前行放不下了，推入，并新开一行
        list.push(currentRow)
        currentRow = []
        currentSpanSum = 0
      }

      currentRow.push({ ...item, span })
      currentSpanSum += span
    }

    if (currentRow.length > 0) {
      // 补齐最后一行跨度，使得渲染均匀
      const last = currentRow[currentRow.length - 1]
      const currentSum = currentRow.reduce((sum, item) => sum + (item.span || 1), 0)
      if (currentSum < colCount) {
        last.span = (last.span || 1) + (colCount - currentSum)
      }
      list.push(currentRow)
    }

    return list
  }

  return (
    <div class={`w-full flex flex-col gap-3 ${props.class || ''}`}>
      {/* 头部区 */}
      <Show when={props.title || props.extra}>
        <div class="flex items-center justify-between">
          <Show when={props.title}>
            <span class="text-base font-bold text-[var(--text-primary)]">{props.title}</span>
          </Show>
          <Show when={props.extra}>
            <span class="text-xs text-[var(--product-brand)]">{props.extra}</span>
          </Show>
        </div>
      </Show>

      {/* 主表格内容 */}
      <div
        class={`overflow-hidden ${
          bordered()
            ? `border border-[var(--border)] ${isSm() ? 'rounded-xl' : 'rounded-2xl'}`
            : ''
        }`}
      >
        <table class="w-full border-collapse table-fixed">
          <tbody>
            <For keyed={false} each={rows()}>
              {(row) => (
                <tr class={bordered() ? 'border-b border-[var(--border)] last:border-b-0' : ''}>
                  <For keyed={false} each={row()}>
                    {(item) => {
                      const colSpan = createMemo(() => item().span || 1);

                      // 边框布局与常规布局样式分离
                      if (bordered()) {
                        if (layout() === 'vertical') {
                          return (
                            <td colspan={colSpan()} class="border-r border-[var(--border)] last:border-r-0 p-0">
                              <div class="flex flex-col">
                                <div class="px-4 py-2.5 bg-[var(--bg-subtle,#f8fafc)] border-b border-[var(--border)] text-xs font-semibold text-[var(--text-secondary)]">
                                  {item().label}
                                </div>
                                <div class="px-4 py-2.5 text-xs text-[var(--text-primary)] bg-[var(--bg-card)]">
                                  {item().value}
                                </div>
                              </div>
                            </td>
                          )
                        } else {
                          // horizontal bordered
                          return (
                            <>
                              <td class={`${isSm() ? 'px-3 py-2 w-24 whitespace-nowrap' : 'px-4 py-2.5 w-36'} bg-[var(--bg-subtle,#f8fafc)] border-r border-[var(--border)] text-xs font-semibold text-[var(--text-secondary)]`}>
                                {item().label}
                              </td>
                              <td colspan={colSpan() * 2 - 1} class={`${isSm() ? 'px-3 py-2' : 'px-4 py-2.5'} border-r border-[var(--border)] last:border-r-0 text-xs text-[var(--text-primary)] bg-[var(--bg-card)]`}>
                                {item().value}
                              </td>
                            </>
                          )
                        }
                      } else {
                        // 无边框模式 (clean row margin)
                        if (layout() === 'vertical') {
                          return (
                            <td colspan={colSpan()} class="pb-4 pr-4 align-top">
                              <div class="flex flex-col gap-1">
                                <span class="text-xs text-[var(--text-secondary)] font-semibold">{item().label}</span>
                                <span class="text-xs text-[var(--text-primary)]">{item().value}</span>
                              </div>
                            </td>
                          )
                        } else {
                          // horizontal clean
                          return (
                            <td colspan={colSpan()} class="pb-3 pr-4 align-top">
                              <div class="flex items-start gap-2 text-xs">
                                <span class="text-[var(--text-secondary)] font-semibold shrink-0">
                                  {item().label}:
                                </span>
                                <span class="text-[var(--text-primary)] leading-normal break-all">
                                  {item().value}
                                </span>
                              </div>
                            </td>
                          )
                        }
                      }
                    }}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </div>
  )
}
