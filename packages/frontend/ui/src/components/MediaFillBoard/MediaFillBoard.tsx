import { createMemo, For, Show, type Component } from 'solid-js'
import { FileDropZone } from '../FileDropZone'
import { FileIcon } from '../FileIcon'
import { filePreview } from '../FilePreview'
import { IconButton } from '../IconButton'
import { Image } from '../Image'
import { VideoCard } from '../VideoCard'
import { mediaFillShape } from './layout'
import type { MediaFillBoardProps, MediaFillItem } from './types'

type Cell = { key: string; item?: MediaFillItem }

export const MediaFillBoard: Component<MediaFillBoardProps> = (props) => {
  const items = () => props.items || []
  const showAdd = () => {
    if (props.canAdd === false) return false
    const cap = props.maxItems
    if (cap != null && cap > 0 && items().length >= cap) return false
    return true
  }
  const cells = createMemo<Cell[]>(() => {
    const list: Cell[] = items().map((item) => ({ key: item.id, item }))
    if (showAdd()) list.push({ key: '__add__' })
    return list.length ? list : [{ key: '__add__' }]
  })
  const shape = createMemo(() => mediaFillShape(cells().length))

  const handlePreview = (item: MediaFillItem) => {
    const list = items()
    const idx = Math.max(0, list.findIndex((it) => it.id === item.id))
    if (props.onPreview) {
      props.onPreview(item, idx)
      return
    }
    if (item.kind === 'image') {
      const imageItems = list.filter((it) => it.kind === 'image' && (it.src || it.filePath))
      if (imageItems.length === 0) return
      const imgIdx = Math.max(0, imageItems.findIndex((it) => it.id === item.id))
      filePreview.open({
        items: imageItems.map((it) => ({
          filename: it.name || '图片预览',
          url: it.src || it.filePath || '',
          fileType: 'image' as const,
        })),
        initialIndex: imgIdx,
      })
      return
    }
    const url = item.src || item.filePath || ''
    if (!url) return
    filePreview.open({
      filename: item.name || (item.kind === 'video' ? '短视频预览' : '文件预览'),
      url,
      fileType: item.kind === 'video' ? 'video' : undefined,
    })
  }

  return (
    <FileDropZone
      compact={true}
      disabled={props.disabled}
      loading={props.loading}
      loadingText={props.loadingText}
      tipText={props.tipText || '释放添加文件'}
      class={['h-full w-full', props.class || ''].join(' ')}
      onDropFiles={props.onDropFiles}
      onDropPaths={props.onDropPaths}
    >
      <div
        class="grid h-full w-full gap-1.5"
        style={{
          'grid-template-columns': `repeat(${shape().cols}, minmax(0, 1fr))`,
          'grid-template-rows': `repeat(${shape().rows}, minmax(0, 1fr))`,
        }}
      >
        <For each={cells()} keyed={(cell) => cell.key}>
          {(cell) => (
            <Show
              when={cell().item}
              fallback={
                <div
                  role="button"
                  class="h-full min-h-0 rounded-lg border border-dashed border-gray-300 bg-[#f9fafb] hover:border-[var(--brand)] hover:bg-[var(--brand-10)] flex flex-col items-center justify-center gap-1 cursor-pointer"
                  onClick={() => { if (!props.disabled && !props.loading) props.onAdd?.() }}
                >
                  <span class={`${props.addIcon || 'i-carbon-add'} text-lg text-[var(--text-secondary)]`} />
                  <span class="text-[10px] text-[var(--text-secondary)] px-2 text-center leading-tight">{props.addLabel || '拖入或点击上传'}</span>
                </div>
              }
            >
              {(item) => (
                <div class="relative h-full min-h-0 min-w-0 rounded-lg overflow-hidden border border-gray-200 bg-[#f3f4f6]">
                  <FillCell item={item()} onPreview={handlePreview} />
                  <Show when={props.onRemove}>
                    <div class="absolute top-1 right-1 z-20">
                      <IconButton
                        size="xs"
                        icon="i-carbon-close"
                        variant="ghost"
                        hoverStyle="danger"
                        title="移除"
                        class="bg-[rgba(255,255,255,0.9)] !text-gray-700 shadow-xs hover:!bg-rose-500 hover:!text-white"
                        confirmTitle={props.confirmTitle || '确定移除这个文件？'}
                        confirmOkVariant="danger"
                        onConfirm={() => props.onRemove?.(item())}
                        onClick={(e: MouseEvent) => e.stopPropagation()}
                      />
                    </div>
                  </Show>
                </div>
              )}
            </Show>
          )}
        </For>
      </div>
    </FileDropZone>
  )
}

const FillCell: Component<{ item: MediaFillItem; onPreview: (item: MediaFillItem) => void }> = (props) => {
  return (
    <div class="absolute inset-0">
      <Show
        when={props.item.kind === 'video'}
        fallback={
          <Show
            when={props.item.kind === 'image' && props.item.src}
            fallback={
              <div class="h-full w-full flex flex-col items-center justify-center gap-1 px-2 bg-[#f9fafb]">
                <FileIcon filename={props.item.name} class="w-8 h-8" />
                <span class="text-[10px] text-[var(--text-secondary)] truncate w-full text-center">{props.item.name || '文件'}</span>
              </div>
            }
          >
            <Image
              src={props.item.src}
              alt={props.item.name || ''}
              fit="cover"
              preview={false}
              previewTitle={props.item.name}
              class="h-full w-full cursor-pointer"
              imageClass="absolute inset-0 h-full w-full object-cover"
              style={{ width: '100%', height: '100%', display: 'block' }}
              fallbackIcon="i-carbon-image"
              offlineCache={false}
              lazy={false}
              onClick={(e) => {
                e.stopPropagation()
                props.onPreview(props.item)
              }}
            />
          </Show>
        }
      >
        <VideoCard
          filePath={props.item.filePath || props.item.src}
          previewUrl={props.item.src}
          fileName={props.item.name}
          compact={true}
          hideDetails={true}
          showBadge={false}
          detachable={false}
          heightClass="h-full"
          class="h-full w-full rounded-none border-0 shadow-none"
          onVideoPlay={() => props.onPreview(props.item)}
        />
      </Show>
    </div>
  )
}

export default MediaFillBoard
