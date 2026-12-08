import { For, Show } from '../../utils/solidCompat'
import { RangeSlider } from '../RangeSlider'
import { BRUSH_COLORS } from './constants'
import type { Accessor } from 'solid-js'

interface Props {
    tool: Accessor<'brush' | 'eraser'>
    setTool: (t: 'brush' | 'eraser') => void
    color: Accessor<string>
    setColor: (c: string) => void
    activeStrokeSize: Accessor<number>
    activeStrokeMin: Accessor<number>
    activeStrokeMax: Accessor<number>
    setActiveStrokeSize: (v: number) => void
    historyIndex: Accessor<number>
    historyLength: Accessor<number>
    onUndo: () => void
    onRedo: () => void
    onClear: () => void
}

export function XmProDoodleToolbar(props: Props) {
    return (
        <div class="flex items-center gap-4 px-6 py-3 bg-white border-t border-[var(--border)] shrink-0">
            <div class="flex items-center gap-4 shrink-0">
                <div class="flex bg-[var(--bg-secondary)] border border-[var(--border)] p-0.5 rounded-lg">
                    <button
                        type="button"
                        class={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border-none ${props.tool() === 'brush' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-transparent'}`}
                        onClick={() => props.setTool('brush')}
                    >
                        <i class="i-carbon-pen w-3.5 h-3.5" />
                        画笔
                    </button>
                    <button
                        type="button"
                        class={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border-none ${props.tool() === 'eraser' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-transparent'}`}
                        onClick={() => props.setTool('eraser')}
                    >
                        <i class="i-carbon-erase w-3.5 h-3.5" />
                        橡皮擦
                    </button>
                </div>
                <Show when={props.tool() === 'brush'}>
                    <div class="flex items-center gap-2">
                        <For keyed={false} each={BRUSH_COLORS}>
                            {(c) => (
                                <button
                                    type="button"
                                    class="w-5 h-5 rounded-full border transition-all cursor-pointer"
                                    style={{
                                        background: c,
                                        'border-color': props.color() === c ? 'var(--brand)' : '#d1d5db',
                                        'border-width': props.color() === c ? '2px' : '1px',
                                        transform: props.color() === c ? 'scale(1.2)' : 'scale(1.0)',
                                    }}
                                    onClick={() => props.setColor(c())}
                                />
                            )}
                        </For>
                    </div>
                </Show>
            </div>
            <div class="flex items-center gap-2 min-w-0 flex-1">
                <span class="text-[11px] text-[var(--text-secondary)] shrink-0">粗细</span>
                <RangeSlider
                    class="flex-1 min-w-0 w-full"
                    size="sm"
                    min={props.activeStrokeMin()}
                    max={props.activeStrokeMax()}
                    step={1}
                    value={props.activeStrokeSize()}
                    onChange={props.setActiveStrokeSize}
                    valueFormat={(v) => `${v}px`}
                />
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <button
                    type="button"
                    class="p-2 rounded-lg hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition disabled:opacity-30 disabled:pointer-events-none border-none bg-transparent cursor-pointer"
                    onClick={props.onUndo}
                    disabled={props.historyIndex() <= 0}
                    title="撤销 (Ctrl+Z)"
                >
                    <i class="i-carbon-undo w-4 h-4" />
                </button>
                <button
                    type="button"
                    class="p-2 rounded-lg hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition disabled:opacity-30 disabled:pointer-events-none border-none bg-transparent cursor-pointer"
                    onClick={props.onRedo}
                    disabled={props.historyIndex() >= props.historyLength() - 1}
                    title="重做 (Ctrl+Y)"
                >
                    <i class="i-carbon-redo w-4 h-4" />
                </button>
                <button
                    type="button"
                    class="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold transition border border-red-200 cursor-pointer"
                    onClick={props.onClear}
                >
                    清空画布
                </button>
            </div>
        </div>
    )
}
