import { createMemo, For, Show } from '../utils/solidCompat';
import { filePreview } from './FilePreview';
/**
 * MediaGrid — 媒体附件预览网格 + 添加入口
 *
 * 通用原子组件，展示已上传的图片/视频缩略图，并提供虚线添加按钮。
 * 适用于朋友圈排期、商品发布、动态编辑等场景。
 */

export interface MediaGridProps {
  /** 已上传的媒体 URL 列表 */
  urls: string[]
  /** 移除某项 */
  onRemove?: (index: number) => void
  /** 文件选择回调（raw change event） */
  onFileChange?: (e: Event) => void
  /** 接受的文件类型 */
  accept?: string
  /** 空列表时的添加提示文字 */
  emptyText?: string
  /** 非空时的继续添加文字 */
  addText?: string
  /** 缩略图尺寸 class（默认 w-24 h-24） */
  thumbClass?: string
  /** 外层容器 class */
  class?: string
  /** 是否只读（隐藏删除和添加按钮） */
  readonly?: boolean
  /** 悬停是否提供全屏预览（默认 true，使用全局沉浸式 FilePreview） */
  enableFullscreenPreview?: boolean
  /** 可选：自定义 URL 转换函数（将本地绝对路径等转为可预览的 HTTP 地址） */
  resolveUrl?: (url: string) => string
}

/** 判断 url 是否为视频 */
function isVideoUrl(url: string): boolean {
  const lower = url.toLowerCase()
  return lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.ogg') || lower.endsWith('.mov')
}

export function MediaGrid(props: MediaGridProps) {
  const thumbCls = () => props.thumbClass || 'w-24 h-24'
  const previewOn = () => props.enableFullscreenPreview !== false

  const resolveMediaUrl = (url: string) => {
    if (props.resolveUrl) return props.resolveUrl(url)
    const trimmed = (url || '').trim()
    if (!trimmed) return ''
    if (/^(https?:|data:|blob:|asset:|tauri:)/i.test(trimmed)) return trimmed
    if (/^[a-zA-Z]:[\\/]/.test(trimmed) || (trimmed.startsWith('/') && !trimmed.startsWith('/api/'))) {
      return `/api/file/download/${encodeURIComponent(trimmed)}?is_absolute=1`
    }
    return trimmed
  }

  return (
    <div class={`flex flex-wrap gap-2 ${props.class || ''}`}>
      <For keyed={false} each={props.urls}>
        {(url, idx) => {
          const displayUrl = createMemo(() => resolveMediaUrl(url()))
          return (
            <div class={`relative ${thumbCls()} rounded-xl border border-[var(--border-subtle)] overflow-hidden group/img shrink-0`}>
              <Show when={isVideoUrl(url())} fallback={<img src={displayUrl()} class="w-full h-full object-cover" alt="" />}>
                <video src={displayUrl()} class="w-full h-full object-cover" autoplay loop muted playsinline />
              </Show>
              <Show when={previewOn() || (!props.readonly && !!props.onRemove)}>
                <div class="absolute inset-0 bg-[rgba(0,0,0,0.6)] flex items-center justify-center gap-2 opacity-0 group-hover/img:opacity-100 transition-opacity px-1">
                  <Show when={previewOn()}>
                    <button
                      class="w-8 h-8 bg-[var(--bg-elevated)] text-[var(--brand)] rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg border border-[var(--border-subtle)]"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        filePreview.open({
                          items: props.urls.map((u) => ({
                            url: resolveMediaUrl(u),
                            fileType: isVideoUrl(u) ? 'video' : 'image',
                          })),
                          initialIndex: idx,
                          loop: true,
                          enableOcr: true,
                        });
                      }}
                      type="button"
                      title="预览"
                    >
                      <div class="i-carbon-view text-lg" />
                    </button>
                  </Show>
                  <Show when={props.onRemove}>
                    <button
                      class="w-8 h-8 bg-[var(--danger)] text-[var(--text-inverse)] rounded-full flex items-center justify-center hover:scale-110 transition-transform shadow-lg"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        props.onRemove?.(idx)
                      }}
                      type="button"
                      title="删除"
                    >
                      <div class="i-carbon-trash-can text-lg w-4 h-4 text-[var(--text-inverse)]" />
                    </button>
                  </Show>
                </div>
              </Show>
            </div>
          );
        }}
      </For>

      <Show when={!props.readonly}>
        <label class={`${thumbCls()} rounded-xl border-2 border-dashed border-[var(--border-subtle)] flex flex-col items-center justify-center text-[var(--text-muted)] gap-1.5 bg-[var(--bg-panel)] hover:bg-[var(--brand-glow)] hover:border-[rgba(var(--brand-rgb),0.40)] hover:text-[var(--brand)] transition-all cursor-pointer relative overflow-hidden group shrink-0`}>
          <div class="i-carbon-add text-2xl group-hover:scale-110 transition-transform" />
          <span class="text-[10px] font-medium whitespace-pre-line text-center px-1 leading-tight">
            {props.urls.length === 0
              ? (props.emptyText || '上传图片/视频\n(不传则为纯文案)')
              : (props.addText || '继续添加')}
          </span>
          <input
            type="file"
            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept={props.accept || 'image/*,video/*'}
            onChange={(e) => props.onFileChange?.(e)}
          />
        </label>
      </Show>
    </div>
  )
}
