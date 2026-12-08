/**
 * @xmcore/ui 滚动长截图右侧实时缩略图预览与控制器零件
 * 严格遵循星码行空规范：单文件 ≤ 300 行红线 (铁律 35) 与纯净浅色基调 (铁律 9)
 * 预览高度随拼接总高度实时等比增长，超出屏幕可用高度后封顶并底部对齐展示最新内容
 */
import { Show, createMemo } from 'solid-js'
import { IconButton } from '../IconButton'
import type { ScrollCaptureSidebarProps } from './types'

const SIDEBAR_W = 140
const PREVIEW_W = SIDEBAR_W - 12 // 左右各 6px 留白
const FOOTER_H = 44 // 底部按钮区高度

export function ScrollCaptureSidebar(props: ScrollCaptureSidebarProps) {
  const layout = createMemo(() => {
    const box = props.rect
    if (!box) return { x: 0, y: 0, previewH: 0 }

    const screenWidth = typeof window !== 'undefined' ? window.innerWidth : 1920
    const screenHeight = typeof window !== 'undefined' ? window.innerHeight : 1080
    const gap = 12

    // 默认放在选区右侧；若右侧空间不足，则翻转至选区左侧
    let x = box.x + box.width + gap
    if (x + SIDEBAR_W > screenWidth - 10) x = Math.max(10, box.x - SIDEBAR_W - gap)

    // 按长图真实宽高比计算预览高度（totalHeight 为 CSS 像素，与选区同一坐标系）
    const totalH = props.totalHeight || box.height
    const naturalH = Math.max(60, Math.round((totalH * PREVIEW_W) / Math.max(1, box.width)))
    const maxH = Math.max(120, screenHeight - 40 - FOOTER_H)
    const previewH = Math.min(naturalH, maxH)

    // 跟随选区顶部；向下放不下时整体上移
    let y = Math.max(20, box.y)
    if (y + previewH + FOOTER_H > screenHeight - 20) y = Math.max(20, screenHeight - 20 - previewH - FOOTER_H)

    return { x, y, previewH }
  })

  return (
    <Show when={props.visible && props.rect}>
      <div
        class="fixed z-[10000] pointer-events-auto select-none flex flex-col bg-white rounded-xl border border-[#e5e7eb] shadow-xl overflow-hidden animate-fade-in"
        style={{ left: `${layout().x}px`, top: `${layout().y}px`, width: `${SIDEBAR_W}px` }}
      >
        {/* 缩略图预览区：高度实时跟随拼接长度 */}
        <div
          class="relative mx-[6px] mt-[6px] flex flex-col justify-end overflow-hidden rounded border border-slate-200 bg-slate-50"
          style={{ height: `${layout().previewH}px` }}
        >
          <Show
            when={props.thumbnailUrl}
            fallback={<span class="m-auto i-carbon-arrows-vertical text-2xl text-slate-300 animate-bounce" />}
          >
            <img src={props.thumbnailUrl!} alt="长图缩略预览" class="block w-full h-auto shrink-0" />
          </Show>
          <div class="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--brand,#07c160)] animate-pulse" />
        </div>

        {/* 底部操作 */}
        <div class="flex items-center justify-between gap-1.5 p-[6px]">
          <IconButton
            size="xs"
            shape="square"
            icon="i-carbon-close"
            title="取消长截屏 (Esc)"
            hoverStyle="danger"
            class="w-1/2 text-slate-500 hover:text-red-500 border border-slate-200"
            onClick={props.onCancel}
          />
          <IconButton
            size="xs"
            shape="square"
            variant="solid"
            hoverStyle="primary"
            icon="i-carbon-checkmark"
            iconSize="text-sm font-bold"
            title="完成长图拼接 (Enter)"
            class="w-1/2 !bg-[var(--brand,#07c160)] !text-white hover:brightness-95 font-bold"
            onClick={props.onConfirm}
          />
        </div>
      </div>
    </Show>
  )
}
