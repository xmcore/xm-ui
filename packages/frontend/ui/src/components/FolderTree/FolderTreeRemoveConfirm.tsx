import { Show } from '../../utils/solidCompat'
import { ConfirmModal } from '../ConfirmModal'

export interface FolderTreeRemoveConfirmProps {
  state: () => { path: string; label: string } | null
  onClose: () => void
  onConfirm: () => void
}

export function FolderTreeRemoveConfirm(props: FolderTreeRemoveConfirmProps) {
  return (
    <Show when={props.state()}>
      <ConfirmModal
        open={!!props.state()}
        onClose={props.onClose}
        title="移出媒体源"
        description="仅从侧栏目录树中移除此文件夹，不会删除磁盘上的任何文件。"
        confirmText="确认移出"
        cancelText="取消"
        type="danger"
        onConfirm={props.onConfirm}
      >
        <div class="mt-2 px-3 py-2 bg-[var(--bg-hover)] border border-[var(--border)] rounded-lg text-xs text-[var(--text-secondary)] font-mono break-all text-center">
          {props.state()?.label}
        </div>
      </ConfirmModal>
    </Show>
  )
}