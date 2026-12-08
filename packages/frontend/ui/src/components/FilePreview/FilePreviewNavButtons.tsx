import { Show, type Component } from '../../utils/solidCompat';
import { fpTheme } from './fpTheme';

export interface FilePreviewNavButtonsProps {
  hasMultiple: boolean
  canPrev: boolean
  canNext: boolean
  onPrev: () => void
  onNext: () => void
}

/**
 * FilePreviewNavButtons — 多文件预览左右切换（图片/视频/混排统一）
 * 避免「图片有右箭头切视频，视频却没有左箭头切回图片」的断层。
 */
export const FilePreviewNavButtons: Component<FilePreviewNavButtonsProps> = (props) => (
  <Show when={props.hasMultiple}>
    <button
      type="button"
      class={`${fpTheme.navBtn} ${fpTheme.navBtnLeft} ${
        props.canPrev ? 'hover:scale-105' : 'opacity-20 cursor-not-allowed pointer-events-none'
      }`}
      title="上一项 (←)"
      disabled={!props.canPrev}
      onClick={(e) => {
        e.stopPropagation()
        if (props.canPrev) props.onPrev()
      }}
    >
      <span class="i-carbon-chevron-left text-2xl font-bold" />
    </button>
    <button
      type="button"
      class={`${fpTheme.navBtn} ${fpTheme.navBtnRight} ${
        props.canNext ? 'hover:scale-105' : 'opacity-20 cursor-not-allowed pointer-events-none'
      }`}
      title="下一项 (→)"
      disabled={!props.canNext}
      onClick={(e) => {
        e.stopPropagation()
        if (props.canNext) props.onNext()
      }}
    >
      <span class="i-carbon-chevron-right text-2xl font-bold" />
    </button>
  </Show>
)

export default FilePreviewNavButtons
