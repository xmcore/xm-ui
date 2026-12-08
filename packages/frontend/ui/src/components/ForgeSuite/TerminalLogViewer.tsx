/**
 * 通用实时终端日志查看器 (TerminalLogViewer)
 * 支持流式日志展示、级别筛选、关键字检索、自动滚底、一键复制与清屏
 */
import { createEffect, createMemo, createSignal, For, Show } from 'solid-js'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { Input } from '../Input'
import { SegmentedControl } from '../SegmentedControl'
import { Switch } from '../Switch'
import { Tag } from '../Tag'
import { toast } from '../Toast'
import { copyToClipboard } from '../../utils/openExternalUrl'

export type TerminalLogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface TerminalLogEntry {
  id?: string | number
  timestamp?: string
  level?: TerminalLogLevel
  source?: string
  message: string
}

export interface TerminalLogViewerProps {
  /** 结构化日志条目列表 */
  entries?: TerminalLogEntry[]
  /** 兼容纯文本日志行（与 entries 二选一） */
  lines?: string[]
  /** 标题 */
  title?: string
  /** 最大高度，默认 280px */
  height?: string
  /** 是否自动滚动到底部，默认 true */
  autoScroll?: boolean
  /** 是否显示筛选工具栏，默认 true */
  showToolbar?: boolean
  /** 清屏回调 */
  onClear?: () => void
  /** 空态提示 */
  emptyText?: string
  class?: string
}

const LEVEL_OPTIONS = [
  { label: '全部', value: 'all' },
  { label: '信息', value: 'info' },
  { label: '警告', value: 'warn' },
  { label: '错误', value: 'error' },
]

function inferLevel(text: string): TerminalLogLevel {
  const lower = text.toLowerCase()
  if (lower.includes('[error]') || lower.includes('error:') || lower.includes('failed')) return 'error'
  if (lower.includes('[warn]') || lower.includes('warning')) return 'warn'
  if (lower.includes('[debug]')) return 'debug'
  return 'info'
}

export function TerminalLogViewer(props: TerminalLogViewerProps) {
  const [keyword, setKeyword] = createSignal('')
  const [levelFilter, setLevelFilter] = createSignal('all')
  const [autoFollow, setAutoFollow] = createSignal(props.autoScroll ?? true)
  let containerRef: HTMLDivElement | undefined

  const normalizedEntries = createMemo<TerminalLogEntry[]>(() => {
    if (props.entries && props.entries.length > 0) {
      return props.entries
    }
    return (props.lines ?? []).map((line, idx) => ({
      id: idx,
      level: inferLevel(line),
      message: line,
    }))
  })

  const filteredEntries = createMemo(() => {
    const kw = keyword().trim().toLowerCase()
    const lv = levelFilter()
    return normalizedEntries().filter((item) => {
      const itemLevel = item.level ?? 'info'
      if (lv !== 'all' && itemLevel !== lv) return false
      if (!kw) return true
      return (
        item.message.toLowerCase().includes(kw) ||
        (item.source?.toLowerCase().includes(kw) ?? false)
      )
    })
  })

  createEffect(
    () => [filteredEntries().length, autoFollow()] as const,
    ([len, follow]) => {
      if (follow && len > 0 && containerRef) {
        queueMicrotask(() => {
          if (containerRef) containerRef.scrollTop = containerRef.scrollHeight
        })
      }
    },
  )

  const handleCopyAll = async () => {
    const text = filteredEntries()
      .map((e) => [e.timestamp, e.source ? `[${e.source}]` : '', e.message].filter(Boolean).join(' '))
      .join('\n')
    if (!text) {
      toast.info('当前无可复制的日志内容')
      return
    }
    await copyToClipboard(text)
    toast.success('已复制日志到剪贴板')
  }

  const levelClass = (level?: TerminalLogLevel) => {
    if (level === 'error') return 'text-rose-600'
    if (level === 'warn') return 'text-amber-600'
    if (level === 'debug') return 'text-gray-400'
    return 'text-gray-700'
  }

  const levelTagType = (level?: TerminalLogLevel): 'danger' | 'warning' | 'neutral' | 'brand' => {
    if (level === 'error') return 'danger'
    if (level === 'warn') return 'warning'
    if (level === 'debug') return 'neutral'
    return 'brand'
  }

  return (
    <div
      class={[
        'bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col',
        props.class,
      ]}
    >
      <Show when={props.showToolbar ?? true}>
        <div class="px-3 py-2 border-b border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="i-carbon-terminal text-sm text-[var(--brand)]" />
            <span class="text-xs font-semibold text-gray-900">
              {props.title ?? '运行与构建日志'}
            </span>
            <Tag size="xs" type="neutral">
              {filteredEntries().length} 行
            </Tag>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="w-40">
              <Input
                size="sm"
                prefixIcon="i-carbon-search"
                placeholder="检索日志..."
                value={keyword()}
                onInput={(e) => setKeyword(e.currentTarget.value)}
                onClear={() => setKeyword('')}
              />
            </div>
            <SegmentedControl
              size="sm"
              dense
              value={levelFilter()}
              onChange={setLevelFilter}
              options={LEVEL_OPTIONS}
            />
            <div class="flex items-center gap-1.5 px-1">
              <span class="text-[11px] text-gray-500">自动滚底</span>
              <Switch size="sm" checked={autoFollow()} onChange={setAutoFollow} />
            </div>
            <IconButton
              size="sm"
              variant="ghost"
              icon="i-carbon-copy"
              title="复制全部日志"
              onClick={handleCopyAll}
            />
            <Show when={props.onClear}>
              <Button size="sm" variant="ghost" onClick={() => props.onClear?.()}>
                清空
              </Button>
            </Show>
          </div>
        </div>
      </Show>

      <div
        ref={containerRef}
        class="p-3 font-mono text-[11px] leading-5 overflow-y-auto bg-[#fafafa] space-y-1"
        style={{ 'max-height': props.height ?? '280px', 'min-height': '140px' }}
      >
        <Show
          when={filteredEntries().length > 0}
          fallback={
            <div class="py-8 text-center text-gray-400 font-sans text-xs">
              {props.emptyText ?? '暂无日志输出'}
            </div>
          }
        >
          <For keyed={false} each={filteredEntries()}>
            {(entry) => (
              <div class="flex items-start gap-2 hover:bg-gray-100 px-1.5 py-0.5 rounded">
                <Show when={entry().timestamp}>
                  <span class="text-gray-400 shrink-0 select-none">{entry().timestamp}</span>
                </Show>
                <Tag size="xs" type={levelTagType(entry().level)} class="shrink-0 mt-0.5">
                  {(entry().level ?? 'info').toUpperCase()}
                </Tag>
                <Show when={entry().source}>
                  <span class="text-[var(--brand)] shrink-0">[{entry().source}]</span>
                </Show>
                <span class={['break-all whitespace-pre-wrap', levelClass(entry().level)]}>
                  {entry().message}
                </span>
              </div>
            )}
          </For>
        </Show>
      </div>
    </div>
  )
}
