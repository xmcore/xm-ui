import { createSignal, createMemo, Show, For } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { toast } from './Toast'
import { writeSystemClipboardText } from '@xmcore/utils'

export interface DetailItemConfig {
    key?: string
    label: string | JSX.Element
    value?: string | number | null | undefined | JSX.Element
    mono?: boolean
    strong?: boolean
    copyable?: boolean | string
    fallback?: string | JSX.Element
    span?: number
    class?: string
    tooltip?: string
}

export interface DetailItemProps extends DetailItemConfig {
    children?: JSX.Element
}

/**
 * 单个详情展示项 (DetailItem)
 * 封装统一的 label-value 视觉规范，内置空值占位、等宽字体、一键复制等高阶能力
 */
export function DetailItem(props: DetailItemProps) {
    const [copied, setCopied] = createSignal(false)

    const rawText = () => {
        if (typeof props.copyable === 'string') return props.copyable
        if (typeof props.value === 'string' || typeof props.value === 'number') {
            return String(props.value)
        }
        return ''
    }

    const hasValue = () => {
        if (props.children !== undefined) return true
        if (props.value === null || props.value === undefined) return false
        if (typeof props.value === 'string' && props.value.trim() === '') return false
        return true
    }

    async function handleCopy(e: MouseEvent) {
        e.stopPropagation()
        const text = rawText()
        if (!text) return
        try {
          await writeSystemClipboardText(text).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') })
            setCopied(true)
            toast.success('已复制到剪贴板')
            setTimeout(() => setCopied(false), 2000)
        } catch {
            toast.error('复制失败')
        }
    }

    const spanClass = () => {
        const s = props.span ?? 1
        if (s >= 4) return 'col-span-1 sm:col-span-2 md:col-span-3 lg:col-span-4'
        if (s === 3) return 'col-span-1 sm:col-span-2 md:col-span-3'
        if (s === 2) return 'col-span-1 sm:col-span-2'
        return 'col-span-1'
    }

    return (
        <div class={`min-w-0 flex flex-col justify-start text-xs ${spanClass()} ${props.class || ''}`}>
            {/* Label 标题栏 */}
            <div class="flex items-center gap-1 mb-0.5 text-[var(--text-muted)] select-none">
                <span>{props.label}</span>
                <Show when={props.tooltip}>
                    <span class="i-lucide-help-circle text-[11px] opacity-70 cursor-help" title={props.tooltip} />
                </Show>
            </div>

            {/* Value 内容栏 */}
            <div class="flex items-center gap-1.5 min-w-0">
                <Show
                    when={hasValue()}
                    fallback={
                        <span class="text-[var(--text-muted)] select-none">
                            {props.fallback ?? '—'}
                        </span>
                    }
                >
                    <Show when={props.children} fallback={
                        <span
                            class={`truncate leading-relaxed ${
                                props.strong
                                    ? 'font-600 text-sm text-[var(--text-primary)]'
                                    : props.mono
                                    ? 'text-[var(--text-secondary)] font-mono'
                                    : 'text-[var(--text-primary)] font-500'
                            }`}
                        >
                            {props.value}
                        </span>
                    }>
                        <div class="min-w-0 flex-1 leading-relaxed">
                            {props.children}
                        </div>
                    </Show>
                </Show>

                {/* 一键复制微按钮 */}
                <Show when={props.copyable && hasValue() && !!rawText()}>
                    <span
                        role="button"
                        tabIndex={0}
                        onClick={handleCopy}
                        class={`shrink-0 p-1 rounded transition-colors cursor-pointer inline-flex items-center justify-center ${
                            copied()
                                ? 'text-[var(--success,#10b981)]'
                                : 'text-[var(--text-muted)] hover:text-[var(--brand)] hover:bg-[rgba(var(--brand-rgb),0.08)]'
                        }`}
                        title={copied() ? '已复制' : '点击复制'}
                    >
                        <span class={copied() ? 'i-lucide-check text-xs' : 'i-lucide-copy text-xs'} />
                    </span>
                </Show>
            </div>
        </div>
    )
}

export interface DetailGridProps {
    /** 网格列数，默认 2（手机端自动自适应单列） */
    columns?: 1 | 2 | 3 | 4
    /** 间距大小，默认 'md' */
    gap?: 'sm' | 'md' | 'lg'
    /** 外观形态，'card' 浅灰底卡片，'bordered' 纯边框，'ghost' 无底板 */
    variant?: 'card' | 'bordered' | 'ghost'
    /** 声明式数据项列表（与 children 插槽二选一或共存） */
    items?: DetailItemConfig[]
    /** 自定义子项插槽 */
    children?: JSX.Element
    class?: string
}

/**
 * 详情网格容器 (DetailGrid)
 * 组合 DetailItem 实现纯现代响应式流式布局，告别繁重 table 与重复模板代码
 */
export function DetailGrid(props: DetailGridProps) {
    const cols = () => props.columns ?? 2
    const variant = () => props.variant ?? 'card'

    const gridColsClass = () => {
        const c = cols()
        if (c === 1) return 'grid-cols-1'
        if (c === 3) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        if (c === 4) return 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
        return 'grid-cols-1 sm:grid-cols-2'
    }

    const gapClass = () => {
        const g = props.gap ?? 'md'
        if (g === 'sm') return 'gap-2'
        if (g === 'lg') return 'gap-4 sm:gap-6'
        return 'gap-3'
    }

    const variantClass = () => {
        const v = variant()
        if (v === 'bordered') return 'p-3.5 rounded-xl border border-[var(--border-subtle)] bg-white'
        if (v === 'ghost') return 'p-0'
        return 'p-3.5 rounded-xl bg-[#f9fafb] border border-[var(--border-subtle)]'
    }

    return (
        <div class={`grid ${gridColsClass()} ${gapClass()} ${variantClass()} ${props.class || ''}`}>
            {/* 声明式 items 数据渲染 */}
            <Show when={props.items && props.items.length > 0}>
                <For keyed={false} each={props.items}>
                    {(item) => (
                        <DetailItem
                            label={item().label}
                            value={item().value}
                            mono={item().mono}
                            strong={item().strong}
                            copyable={item().copyable}
                            fallback={item().fallback}
                            span={item().span}
                            tooltip={item().tooltip}
                            class={item().class}
                        />
                    )}
                </For>
            </Show>

            {/* 插槽式子节点渲染 */}
            {props.children}
        </div>
    )
}
