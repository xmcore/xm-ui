import { createMemo, For, merge, Show, createEffect, onSettled, type JSX } from '../utils/solidCompat';
import { ScrollContainer, scrollItemIntoContainerCenter } from './ScrollContainer';
import { getTabAutoStorageKey, getStoredTab, setStoredTab } from '../utils/tabStorage';

export interface SegmentTabsOption<T extends string = string> {
  value: T
  label: string | JSX.Element
  icon?: string
}

export interface SegmentTabsProps<T extends string = string> {
  options: SegmentTabsOption<T>[]
  value: T
  onChange: (next: T) => void
  class?: string
  size?: 'xs' | 'sm' | 'md'
  /** 可选：自定义持久化 Storage Key（缺省时自动根据当前页面路由与 Options 集合签名生成唯一键） */
  storageKey?: string
  /** 是否自动记忆/持久化选中的 Tab，刷新/重启或切换页面后自动恢复，默认 true */
  persist?: boolean
}

export function SegmentTabs<T extends string = string>(rawProps: SegmentTabsProps<T>) {
  const props = merge({ class: '' }, rawProps)
  let rootRef: HTMLDivElement | undefined
  const validOptions = createMemo(() => (props.options || []).filter(Boolean))

  const storageKey = () => {
    if (props.persist === false) return ''
    if (props.storageKey) return props.storageKey
    const vals = (props.options || []).map((o) => o.value)
    return getTabAutoStorageKey('segment', vals)
  }

  const scrollActiveIntoView = (val: string) => {
    if (!rootRef) return
    const escapedVal = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(val) : val.replace(/["\\]/g, '\\$&')
    const activeBtn = rootRef.querySelector(`[data-segment-val="${escapedVal}"]`) as HTMLElement
    if (activeBtn) {
      scrollItemIntoContainerCenter(activeBtn)
    }
  }

  let isRestored = false

  createEffect(
    () => props.value,
    (v) => {
      if (v !== undefined) {
        if (isRestored && props.persist !== false) {
          const key = storageKey()
          if (key && props.options?.some((o) => o.value === v)) {
            setStoredTab(key, v)
          }
        }
        requestAnimationFrame(() => {
          scrollActiveIntoView(v)
        })
      }
    }
  )

  onSettled(() => {
    if (props.persist !== false && props.options && props.options.length > 0) {
      const key = storageKey()
      if (key) {
        const validVals = props.options.map((o) => o.value)
        const saved = getStoredTab(key, validVals)
        if (saved && saved !== props.value) {
          props.onChange(saved as T)
        }
      }
    }
    isRestored = true
    requestAnimationFrame(() => {
      scrollActiveIntoView(props.value)
    })
  })

  return (
    <div ref={rootRef} class={`w-full ${props.class}`}>
      <ScrollContainer
        class="w-full"
        contentClass="flex items-center gap-2"
        hideScrollbar={true}
      >
        <For each={validOptions()} keyed={(opt) => opt.value}>
          {(opt) => {
            const selected = createMemo(() => props.value === opt().value);
            return (
              <button
                type="button"
                data-segment-val={opt().value}
                class="cursor-pointer whitespace-nowrap rounded-xl border border-solid px-4 py-2 text-xs transition-all inline-flex items-center justify-center gap-1.5 font-medium shrink-0 select-none"
                style={{
                  background: selected()
                    ? 'var(--brand, #1296DB)'
                    : 'var(--bg-tertiary, rgba(255,255,255,0.04))',
                  color: selected()
                    ? 'var(--text-inverse, #ffffff)'
                    : 'var(--text-secondary, rgba(255,255,255,0.65))',
                  'border-color': selected()
                    ? 'color-mix(in srgb, var(--brand, #1296DB) 65%, transparent)'
                    : 'var(--border-subtle, rgba(255,255,255,0.06))',
                }}
                onClick={(e) => {
                  if (props.persist !== false) {
                    const key = storageKey()
                    if (key) {
                      setStoredTab(key, opt().value)
                    }
                  }
                  props.onChange(opt().value);
                  scrollItemIntoContainerCenter(e.currentTarget);
                }}
                onMouseEnter={(e) => {
                  if (!selected()) {
                    e.currentTarget.style.background = 'var(--bg-hover, rgba(255,255,255,0.08))'
                    e.currentTarget.style.color = 'var(--text-primary, #f3f4f6)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!selected()) {
                    e.currentTarget.style.background = 'var(--bg-tertiary, rgba(255,255,255,0.04))'
                    e.currentTarget.style.color = 'var(--text-secondary, rgba(255,255,255,0.65))'
                  }
                }}
              >
                <Show when={opt().icon}>
                  <span class={`${opt().icon} text-xs`} />
                </Show>
                <span>{opt().label}</span>
              </button>
            )
          }}
        </For>
      </ScrollContainer>
    </div>
  )
}
