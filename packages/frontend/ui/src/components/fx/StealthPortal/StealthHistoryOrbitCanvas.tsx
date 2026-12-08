/**
 * 最近连接 — 表单上方星轨带：Three 粒子 + 等分列槽 HTML（禁止投影叠字）
 */
import { For, Show, createEffect, onSettled } from 'solid-js'
import type { RemoteHistoryOrbitItem } from '../RemoteStarMap/RemoteStarMapHistoryRibbon'
import { IconButton } from '../../IconButton'
import { StealthHistoryOrbitEngine } from './stealthHistoryOrbitEngine'

export interface StealthHistoryOrbitCanvasProps {
  items?: RemoteHistoryOrbitItem[]
  paused?: boolean
  class?: string
  onSelect?: (publicId: string) => void
  onEdit?: (publicId: string) => void
  onDelete?: (publicId: string) => void
}

export function StealthHistoryOrbitCanvas(props: StealthHistoryOrbitCanvasProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let engine: StealthHistoryOrbitEngine | null = null
  let rowRef: HTMLDivElement | undefined
  const safeItems = () => props.items || []

  onSettled(() => {
    if (!canvasRef || props.paused) return
    engine = new StealthHistoryOrbitEngine(canvasRef, (id) => props.onSelect?.(id))
    engine.setItems(safeItems())
    const onResize = () => engine?.resize()
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      engine?.dispose()
      engine = null
    }
  })

  createEffect(
    () => safeItems(),
    (items) => {
      engine?.setItems(items)
    },
  )

  const slice = () => safeItems().slice(0, 10)
  const gridCols = () => {
    const n = slice().length
    if (n <= 5) return n
    return 5
  }

  return (
    <Show when={safeItems().length > 0}>
      <div
        class={[
          'absolute inset-x-0 z-[11] flex flex-col items-center justify-end pointer-events-none px-3',
          'top-[44%] bottom-[21%] min-h-[7.5rem] max-h-[13.5rem]',
          props.class,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <canvas
          ref={canvasRef}
          class="absolute inset-0 w-full h-full block pointer-events-none"
          aria-hidden="true"
        />
        <div
          ref={rowRef}
          class="relative z-[2] w-full max-w-[31rem] sm:max-w-[34rem] mx-auto pointer-events-auto pb-0.5"
        >
          <div
            class="grid gap-x-2 gap-y-1.5 justify-items-center content-end justify-center"
            style={{
              'grid-template-columns': `repeat(${gridCols()}, minmax(0, 1fr))`,
            }}
          >
            <For keyed={false} each={slice()}>
              {(item) => (
                <div
                  class="group flex flex-col items-center gap-1 min-w-0 py-1 rounded-xl border border-transparent hover:border-[rgba(196,181,253,0.28)] hover:bg-[rgba(20,10,35,0.35)] transition-colors"
                  onClick={() => props.onSelect?.(item().publicId)}
                  role="button"
                  title={`连接 ${item().label}`}
                >
                  <div class="h-6 w-full flex items-center justify-center pointer-events-none">
                    <span class="w-1.5 h-1.5 rounded-full bg-[rgba(196,181,253,0.9)] shadow-[0_0_10px_rgba(147,51,234,0.85)] group-hover:scale-125 transition-transform" />
                  </div>
                  <span class="text-[10px] sm:text-[11px] font-semibold text-[rgba(255,255,255,0.92)] text-center truncate w-full px-0.5 leading-tight">
                    {item().label}
                  </span>
                  <span class="text-[8px] font-mono text-[rgba(196,181,253,0.75)] truncate w-full text-center">
                    {item().publicId}
                  </span>
                  <Show when={item().notes?.trim()}>
                    <span class="text-[8px] text-[rgba(255,255,255,0.42)] truncate w-full text-center">
                      {item().notes}
                    </span>
                  </Show>
                  <div
                    class="flex gap-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity pt-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Show when={props.onEdit}>
                      <IconButton
                        size="xs"
                        glass
                        icon="i-carbon-edit"
                        title="备注"
                        class="!h-6 !w-6 !text-white"
                        onClick={() => props.onEdit?.(item().publicId)}
                      />
                    </Show>
                    <Show when={props.onDelete}>
                      <IconButton
                        size="xs"
                        glass
                        icon="i-carbon-trash-can"
                        title="删除"
                        confirmTitle="删除这条记录？"
                        confirmOkVariant="danger"
                        class="!h-6 !w-6 !text-white"
                        onConfirm={() => props.onDelete?.(item().publicId)}
                      />
                    </Show>
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </div>
    </Show>
  )
}
