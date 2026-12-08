import { xmZVar } from '@xmcore/tokens';
import { createSignal, type JSX, onSettled, Portal, createEffect, Show, createTrackedEffect } from '../utils/solidCompat';
import { Button } from './Button';
import { Input } from './Input';
import { PopconfirmProps, resolvePopupLayout, resolveArrow } from './PopconfirmUtils';
export function Popconfirm(props: PopconfirmProps) {
    const [open, setOpen] = createSignal(false)
    const [loading, setLoading] = createSignal(false)
    const [confirmInputValue, setConfirmInputValue] = createSignal('')
    const [popupTop, setPopupTop] = createSignal(-999)
    const [popupLeft, setPopupLeft] = createSignal(-999)
    const [arrowState, setArrowState] = createSignal<{ className: string; style: Record<string, string> }>({
        className: 'border-b border-r',
        style: {}
    })

    let containerRef: HTMLDivElement | undefined
    let popupRef: HTMLDivElement | undefined
    let rafId: number | undefined

    function confirmInputOk(): boolean {
        const cfg = props.confirmInput
        if (cfg == null) return true
        return confirmInputValue().trim() === cfg.expected.trim()
    }

    async function handleConfirm(e: MouseEvent) {
        e.stopPropagation()
        e.preventDefault()
        if (!confirmInputOk()) return
        
        setLoading(true)
        try {
            await props.onConfirm()
            setOpen(false)
        } catch (err) {
            console.error('[Popconfirm] Confirm action failed:', err)
        } finally {
            setLoading(false)
        }
    }

    function updatePopupLayout() {
        if (!containerRef || !popupRef || !open()) return
        const triggerRect = containerRef.getBoundingClientRect()
        const popupW = popupRef.offsetWidth
        const popupH = popupRef.offsetHeight

        const layout = resolvePopupLayout(triggerRect, popupW, popupH, props.placement)
        setPopupTop(layout.top)
        setPopupLeft(layout.left)
        setArrowState(resolveArrow(layout.placement, layout.top, layout.left, popupW, popupH, triggerRect))
    }

    function scheduleLayoutUpdate() {
        if (rafId !== undefined) {
            cancelAnimationFrame(rafId)
        }
        rafId = requestAnimationFrame(() => {
            rafId = undefined
            updatePopupLayout()
        })
    }

    function openPopconfirm(e: MouseEvent) {
        if (typeof e.button === 'number' && e.button !== 0) return
        // 取消外层 <a> 的跳转。禁止改到 pointerdown/mousedown 上 preventDefault，
        // 否则 WebView2 不会合成 click，弹层打不开。
        e.preventDefault()
        e.stopPropagation()
        if (props.disabled) {
            void props.onConfirm()
            return
        }
        if (!containerRef) return

        if (!open()) {
            setOpen(true)
            scheduleLayoutUpdate()
        } else {
            setOpen(false)
        }
    }

    createTrackedEffect(() => {
        if (open()) {
            scheduleLayoutUpdate()
        }
    })

    createTrackedEffect(() => {
        if (!open()) {
            queueMicrotask(() => setConfirmInputValue(''))
        }
    })

    onSettled(() => {
        const onTriggerClick = (e: Event) => {
            const root = containerRef
            if (!root?.contains(e.target as Node)) return
            openPopconfirm(e as MouseEvent)
        }

        const handleInteraction = (e: MouseEvent) => {
            if (open() && containerRef && popupRef && !containerRef.contains(e.target as Node) && !popupRef.contains(e.target as Node)) {
                setOpen(false)
                props.onCancel?.()
            }
        }
        let root = containerRef
        const bindTrigger = () => {
            root = containerRef
            root?.addEventListener('click', onTriggerClick, true)
        }
        queueMicrotask(bindTrigger)

        document.addEventListener('mousedown', handleInteraction, true)
        window.addEventListener('scroll', scheduleLayoutUpdate, true)
        window.addEventListener('resize', scheduleLayoutUpdate)

        return () => {
            if (rafId !== undefined) {
                cancelAnimationFrame(rafId)
            }
            root?.removeEventListener('click', onTriggerClick, true)
            document.removeEventListener('mousedown', handleInteraction, true)
            window.removeEventListener('scroll', scheduleLayoutUpdate, true)
            window.removeEventListener('resize', scheduleLayoutUpdate)
        }
    })

    return (
        <>
            <div class="relative inline-flex" ref={containerRef}>
                {props.children}
            </div>
            
            <Show when={open()}>
                <Portal>
                    <div
                        style={{
                            position: 'fixed',
                            top: `${popupTop()}px`,
                            left: `${popupLeft()}px`,
                            "z-index": xmZVar('popconfirm'),
                            "pointer-events": "auto",
                            visibility: popupTop() < 0 ? 'hidden' : 'visible'
                        }}
                        class={`xm-popconfirm-popup min-w-[200px] max-w-[280px] p-3 rounded-xl shadow-xl border animate-fade-in text-xs ${props.class || ''} ${
                            props.confirmInput
                            ? 'w-[min(22rem,calc(100vw-1rem))]'
                            : 'min-w-[220px]'
                        }`}
                        ref={popupRef}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <style>{`
                            .xm-popconfirm-popup {
                                --text-primary: #111827;
                                --text-secondary: #4b5563;
                                background: #ffffff !important;
                                border-color: var(--border-subtle, rgba(0, 0, 0, 0.08)) !important;
                            }
                        `}</style>
                        {/* 小三角箭头 */}
                        <div
                            class={`absolute w-[10px] h-[10px] bg-white border-[var(--border-subtle)] rotate-45 pointer-events-none ${arrowState().className}`}
                            style={arrowState().style}
                        />

                        <div class="flex items-start gap-2.5 relative z-10">
                            <div class="i-lucide-triangle-alert text-[var(--color-warning,orange)] text-lg shrink-0 mt-0.5" />
                            <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                                <div class="font-600 text-[var(--text-primary)] text-sm">{props.title}</div>
                                <Show when={props.description}>
                                    <div class="text-xs text-[var(--text-secondary)] leading-relaxed break-words">{props.description}</div>
                                </Show>
                                <Show when={props.confirmInput}>
                                    <Input
                                        class="!h-8 !text-xs mt-1 w-full min-w-0"
                                        clearable={false}
                                        autocomplete="off"
                                        placeholder={
                                            props.confirmInput?.placeholder ||
                                            ('请输入「' + (props.confirmInput?.expected || '') + '」以确认')
                                        }
                                        value={confirmInputValue()}
                                        onInput={(e) => setConfirmInputValue(e.currentTarget.value)}
                                    />
                                </Show>
                            </div>
                        </div>

                        <div class="flex justify-end gap-2 mt-3.5 relative z-10">
                            <Button
                                size="sm"
                                variant="ghost"
                                class="!h-7 px-3 text-xs"
                                onClick={(e) => { e.stopPropagation(); e.preventDefault(); setOpen(false); props.onCancel?.() }}
                            >
                                {props.cancelText || '取消'}
                            </Button>
                            <Button
                                size="sm"
                                variant={props.okVariant || 'primary'}
                                class={`!h-7 px-3 text-xs ${props.okVariant === 'danger' ? '!bg-red-500 hover:!bg-red-600 !text-white' : ''}`}
                                loading={loading()}
                                disabled={!confirmInputOk()}
                                onClick={handleConfirm}
                            >
                                {props.okText || '确认'}
                            </Button>
                        </div>
                    </div>
                </Portal>
            </Show>
        </>
    )
}
