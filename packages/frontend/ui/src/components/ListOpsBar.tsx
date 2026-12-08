import { Show, type Component, type JSX } from '../utils/solidCompat'

export interface ListOpsBarProps {
  /** 左侧：全选/反选等批量区（BatchSelectGroup / BatchActionBar） */
  leading?: JSX.Element
  /**
   * 筛选区：推荐直接挂 `<ProFilterGroup fields={...} values={...} onChange={...} />`。
   * fields 为数据驱动声明（select / input 搜索 / status / date-range / product / user），
   * 追加筛选项只需往 fields 数组多推一条，无需改布局。
   */
  filters?: JSX.Element
  /** @deprecated 搜索请并入 ProFilterGroup 的 type:'input' 字段，风格与芯片一致 */
  search?: JSX.Element
  /** 最右业务动作（新建、同步、中枢入口等） */
  trailing?: JSX.Element
  class?: string
}

/**
 * ListOpsBar — 列表运营工具条布局壳
 *
 * 标准拓扑：`[批量] [ProFilterGroup(含搜索芯片)] ····· [动作]`
 *
 * 扩展方式（数据驱动）：
 * ```tsx
 * <ProFilterGroup
 *   fields={[
 *     { key: 'q', type: 'input', label: '搜索', placeholder: '搜索素材...' },
 *     { key: 'sort', type: 'select', label: '排序', options: [...] },
 *     { key: 'status', type: 'select', label: '状态', options: [...] },
 *   ]}
 *   values={vals()}
 *   defaultValues={{ sort: 'created_desc' }}
 *   onChange={setVals}
 * />
 * ```
 */
export const ListOpsBar: Component<ListOpsBarProps> = (props) => (
  <div
    class={`flex items-center justify-between gap-2 w-full flex-wrap select-none ${props.class || ''}`}
  >
    <div class="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
      <Show when={props.leading}>{props.leading}</Show>
      <Show when={props.filters}>{props.filters}</Show>
    </div>
    <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
      <Show when={props.search}>{props.search}</Show>
      <Show when={props.trailing}>{props.trailing}</Show>
    </div>
  </div>
)

export default ListOpsBar
