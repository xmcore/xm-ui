import { createSignal, createMemo, omit, For, Show } from '../utils/solidCompat';
import { Checkbox } from './Checkbox';
export interface TransferItem {
  key: string
  title: string
  disabled?: boolean
  description?: string
}

export interface TransferProps {
  dataSource: TransferItem[]
  targetKeys?: string[]
  onChange?: (nextTargetKeys: string[], direction: 'left' | 'right', moveKeys: string[]) => void
  disabled?: boolean
  showSearch?: boolean
  titles?: [string, string]
  class?: string
}

export function Transfer(props: TransferProps) {

  // 当前在右侧的 keys
  const targetKeys = () => props.targetKeys || []

  // 搜索关键词
  const [leftSearch, setLeftSearch] = createSignal('')
  const [rightSearch, setRightSearch] = createSignal('')

  // 勾选选中的 keys
  const [leftChecked, setLeftChecked] = createSignal<string[]>([])
  const [rightChecked, setRightChecked] = createSignal<string[]>([])

  const titles = () => props.titles || ['源列表', '目标列表']

  // 左右列表的数据划分
  const leftDataSource = createMemo(() => {
    const keys = targetKeys()
    return props.dataSource.filter(item => !keys.includes(item.key))
  })

  const rightDataSource = createMemo(() => {
    const keys = targetKeys()
    return props.dataSource.filter(item => keys.includes(item.key))
  })

  // 过滤后的列表数据
  const filteredLeftData = createMemo(() => {
    const query = leftSearch().toLowerCase().trim()
    if (!query) return leftDataSource()
    return leftDataSource().filter(
      item => item.title.toLowerCase().includes(query) || item.description?.toLowerCase().includes(query)
    )
  })

  const filteredRightData = createMemo(() => {
    const query = rightSearch().toLowerCase().trim()
    if (!query) return rightDataSource()
    return rightDataSource().filter(
      item => item.title.toLowerCase().includes(query) || item.description?.toLowerCase().includes(query)
    )
  })

  // 按钮禁用状态
  const isMoveToRightDisabled = () => leftChecked().length === 0 || props.disabled
  const isMoveToLeftDisabled = () => rightChecked().length === 0 || props.disabled

  // 移动项操作
  const moveToRight = () => {
    if (isMoveToRightDisabled()) return
    const activeLeftKeys = leftChecked()
    const newTargetKeys = [...targetKeys(), ...activeLeftKeys]
    
    setLeftChecked([])
    props.onChange?.(newTargetKeys, 'right', activeLeftKeys)
  }

  const moveToLeft = () => {
    if (isMoveToLeftDisabled()) return
    const activeRightKeys = rightChecked()
    const newTargetKeys = targetKeys().filter(key => !activeRightKeys.includes(key))
    
    setRightChecked([])
    props.onChange?.(newTargetKeys, 'left', activeRightKeys)
  }

  // 左右选择切换
  const handleLeftCheck = (key: string, checked: boolean) => {
    if (checked) {
      setLeftChecked(prev => [...prev, key])
    } else {
      setLeftChecked(prev => prev.filter(k => k !== key))
    }
  }

  const handleRightCheck = (key: string, checked: boolean) => {
    if (checked) {
      setRightChecked(prev => [...prev, key])
    } else {
      setRightChecked(prev => prev.filter(k => k !== key))
    }
  }

  // 全选操作
  const isLeftAllChecked = () => {
    const data = filteredLeftData().filter(item => !item.disabled)
    return data.length > 0 && data.every(item => leftChecked().includes(item.key))
  }

  const isRightAllChecked = () => {
    const data = filteredRightData().filter(item => !item.disabled)
    return data.length > 0 && data.every(item => rightChecked().includes(item.key))
  }

  const handleLeftAllCheck = (checked: boolean) => {
    if (checked) {
      const activeKeys = filteredLeftData()
        .filter(item => !item.disabled)
        .map(item => item.key)
      setLeftChecked(activeKeys)
    } else {
      setLeftChecked([])
    }
  }

  const handleRightAllCheck = (checked: boolean) => {
    if (checked) {
      const activeKeys = filteredRightData()
        .filter(item => !item.disabled)
        .map(item => item.key)
      setRightChecked(activeKeys)
    } else {
      setRightChecked([])
    }
  }

  return (
    <div class={`flex items-center gap-4 select-none ${props.class || ''}`}>
      {/* 左栏 */}
      <div class="flex flex-col w-60 h-80 border border-[var(--border)] rounded-2xl bg-[var(--bg-card)] overflow-hidden shadow-sm">
        {/* 头 */}
        <div class="flex items-center justify-between px-4 py-3 bg-[var(--bg-panel)] border-b border-[var(--border)] shrink-0">
          <Checkbox
            disabled={props.disabled || filteredLeftData().filter(i => !i.disabled).length === 0}
            checked={isLeftAllChecked()}
            onChange={handleLeftAllCheck}
            label={<span class="text-sm font-semibold text-[var(--text-primary)]">{titles()[0]}</span>}
          />
          <span class="text-xs text-[var(--text-muted)]">
            {leftChecked().length}/{leftDataSource().length}
          </span>
        </div>

        {/* 搜索 */}
        <Show when={props.showSearch}>
          <div class="p-2 border-b border-[var(--border)] shrink-0">
            <div class="relative flex items-center">
              <input
                type="text"
                disabled={props.disabled}
                placeholder="搜索关键词"
                value={leftSearch()}
                onInput={(e) => setLeftSearch(e.currentTarget.value)}
                class="w-full pl-8 pr-3 py-1.5 border border-[var(--border)] rounded-xl text-xs bg-[var(--bg-input)] text-[var(--text-primary)] outline-none focus:border-[var(--product-brand)]"
              />
              <div class="i-carbon-search absolute left-2.5 w-4 h-4 text-gray-400" />
            </div>
          </div>
        </Show>

        {/* 列表 */}
        <div class="flex-1 overflow-y-auto p-1.5 min-h-0">
          <Show when={filteredLeftData().length === 0}>
            <div class="flex flex-col items-center justify-center h-full text-gray-400 text-xs py-8">
              <div class="i-carbon-box w-8 h-8 opacity-40 mb-1" />
              <span>暂无数据</span>
            </div>
          </Show>
          <Show when={filteredLeftData().length > 0}>
            <div class="flex flex-col gap-0.5">
              <For keyed={false} each={filteredLeftData()}>
                {(item) => (
                  <Checkbox
                    disabled={item().disabled || props.disabled}
                    checked={leftChecked().includes(item().key)}
                    onChange={(checked) => handleLeftCheck(item().key, checked)}
                    label={item().title}
                    description={item().description}
                    class={`w-full px-3 py-2 rounded-xl transition-colors ${item().disabled || props.disabled ? '' : 'hover:bg-[var(--bg-hover)]'}`}
                  />
                )}
              </For>
            </div>
          </Show>
        </div>
      </div>

      {/* 中间操作按钮 */}
      <div class="flex flex-col gap-2 shrink-0">
        <button
          onClick={moveToRight}
          disabled={isMoveToRightDisabled()}
          class={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow transition-all duration-200 ${ isMoveToRightDisabled() ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none' : 'bg-[var(--product-brand)] hover:brightness-110 hover:shadow-[var(--product-brand-glow)] active:scale-95' }`}
        >
          <div class="i-carbon-chevron-right w-4 h-4" />
        </button>
        <button
          onClick={moveToLeft}
          disabled={isMoveToLeftDisabled()}
          class={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow transition-all duration-200 ${ isMoveToLeftDisabled() ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none' : 'bg-[var(--product-brand)] hover:brightness-110 hover:shadow-[var(--product-brand-glow)] active:scale-95' }`}
        >
          <div class="i-carbon-chevron-left w-4 h-4" />
        </button>
      </div>

      {/* 右栏 */}
      <div class="flex flex-col w-60 h-80 border border-[var(--border)] rounded-2xl bg-[var(--bg-card)] overflow-hidden shadow-sm">
        {/* 头 */}
        <div class="flex items-center justify-between px-4 py-3 bg-[var(--bg-panel)] border-b border-[var(--border)] shrink-0">
          <Checkbox
            disabled={props.disabled || filteredRightData().filter(i => !i.disabled).length === 0}
            checked={isRightAllChecked()}
            onChange={handleRightAllCheck}
            label={<span class="text-sm font-semibold text-[var(--text-primary)]">{titles()[1]}</span>}
          />
          <span class="text-xs text-[var(--text-muted)]">
            {rightChecked().length}/{rightDataSource().length}
          </span>
        </div>

        {/* 搜索 */}
        <Show when={props.showSearch}>
          <div class="p-2 border-b border-[var(--border)] shrink-0">
            <div class="relative flex items-center">
              <input
                type="text"
                disabled={props.disabled}
                placeholder="搜索关键词"
                value={rightSearch()}
                onInput={(e) => setRightSearch(e.currentTarget.value)}
                class="w-full pl-8 pr-3 py-1.5 border border-[var(--border)] rounded-xl text-xs bg-[var(--bg-input)] text-[var(--text-primary)] outline-none focus:border-[var(--product-brand)]"
              />
              <div class="i-carbon-search absolute left-2.5 w-4 h-4 text-gray-400" />
            </div>
          </div>
        </Show>

        {/* 列表 */}
        <div class="flex-1 overflow-y-auto p-1.5 min-h-0">
          <Show when={filteredRightData().length === 0}>
            <div class="flex flex-col items-center justify-center h-full text-gray-400 text-xs py-8">
              <div class="i-carbon-box w-8 h-8 opacity-40 mb-1" />
              <span>暂无数据</span>
            </div>
          </Show>
          <Show when={filteredRightData().length > 0}>
            <div class="flex flex-col gap-0.5">
              <For keyed={false} each={filteredRightData()}>
                {(item) => (
                  <Checkbox
                    disabled={item().disabled || props.disabled}
                    checked={rightChecked().includes(item().key)}
                    onChange={(checked) => handleRightCheck(item().key, checked)}
                    label={item().title}
                    description={item().description}
                    class={`w-full px-3 py-2 rounded-xl transition-colors ${item().disabled || props.disabled ? '' : 'hover:bg-[var(--bg-hover)]'}`}
                  />
                )}
              </For>
            </div>
          </Show>
        </div>
      </div>
    </div>
  )
}
