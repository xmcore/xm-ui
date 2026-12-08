import { Show, type Component } from '../../utils/solidCompat';
import { Dialog } from '../Dialog';
import { Button } from '../Button';
import { Progress } from '../Progress';
import type { ExportResultModalProps, ExportFileType } from './types';
import { openPathInFolder, openFileWithApp } from './exportDialogHelper';
function getFileIcon(type?: ExportFileType): string {
  switch (type) {
    case 'excel':
      return 'i-carbon-table'
    case 'video':
      return 'i-carbon-video'
    case 'audio':
      return 'i-carbon-music'
    case 'image':
      return 'i-carbon-image'
    case 'archive':
      return 'i-carbon-zip'
    default:
      return 'i-carbon-document'
  }
}

export const ExportResultModal: Component<ExportResultModalProps> = (props) => {
  const isExporting = () => props.status === 'exporting'
  const isSuccess = () => (props.status || 'success') === 'success'
  const isError = () => props.status === 'error'

  const handleOpenFolder = () => {
    if (props.onOpenFolder) {
      props.onOpenFolder()
    } else {
      openPathInFolder(props.filePath)
    }
  }

  const handleOpenFile = () => {
    if (props.onOpenFile) {
      props.onOpenFile()
    } else {
      openFileWithApp(props.filePath)
    }
  }

  return (
    <Dialog
      open={props.open}
      onClose={() => {
        if (!isExporting()) {
          props.onClose()
        }
      }}
      hideHeader={true}
      width="440px"
      contentClass="flex flex-col !p-0"
    >
      <div class="p-6">
        {/* 1. 导出中状态 */}
        <Show when={isExporting()}>
          <div class="w-14 h-14 bg-[var(--brand-10)] text-[var(--brand)] rounded-full flex items-center justify-center mx-auto mb-4 border border-[var(--brand-20)]">
            <div class="i-carbon-document-export text-2xl animate-pulse" />
          </div>
          <h3 class="text-base font-bold text-[var(--text-primary)] text-center m-0">
            {props.title || '正在处理并生成文件...'}
          </h3>
          <p class="text-xs text-[var(--text-secondary)] text-center mt-2 mb-4">
            {props.stepText || '正在进行数据渲染与格式封装，请稍候...'}
          </p>
          <div class="px-2">
            <Progress percent={props.percent ?? 0} strokeColor="var(--brand)" showInfo={true} />
          </div>
        </Show>

        {/* 2. 导出成功状态 */}
        <Show when={isSuccess()}>
          <div class="w-14 h-14 bg-[var(--brand-10)] text-[var(--brand)] rounded-full flex items-center justify-center mx-auto mb-4 border border-[var(--brand-20)]">
            <div class="i-carbon-checkmark-filled text-2xl" />
          </div>
          <h3 class="text-base font-bold text-[var(--text-primary)] text-center m-0">
            {props.title || '文件生成成功'}
          </h3>
          <p class="text-xs text-[var(--text-secondary)] text-center mt-2 mb-3">
            {props.stepText || `已成功导出并生成文件${(props.count ?? 0) > 0 ? `（共 ${props.count} 项）` : ''}`}
          </p>

          <div class="bg-[var(--bg-panel)] border border-[var(--border-subtle)] rounded-lg p-3 text-left flex flex-col gap-1.5 mt-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 text-xs text-[var(--text-primary)] font-medium min-w-0">
                <div class={`${getFileIcon(props.fileType)} text-sm text-[var(--brand)] shrink-0`} />
                <span class="truncate">{props.filename || 'export_file'}</span>
              </div>
              <Show when={props.fileSize}>
                <span class="text-[11px] text-[var(--text-muted)] font-mono shrink-0">
                  {props.fileSize}
                </span>
              </Show>
            </div>
            <Show when={props.filePath}>
              <div class="text-[11px] text-[var(--text-muted)] break-all select-all font-mono bg-[var(--bg-card)] p-1.5 rounded border border-[var(--border-subtle)]">
                {props.filePath}
              </div>
            </Show>
          </div>
        </Show>

        {/* 3. 导出失败状态 */}
        <Show when={isError()}>
          <div class="w-14 h-14 bg-[rgba(244,63,94,0.1)] text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-[rgba(244,63,94,0.2)]">
            <div class="i-carbon-warning-filled text-2xl" />
          </div>
          <h3 class="text-base font-bold text-[var(--text-primary)] text-center m-0">
            {props.title || '处理失败'}
          </h3>
          <p class="text-xs text-rose-500 text-center mt-2 mb-2">
            {props.errorMsg || '任务异常中断，请重试'}
          </p>
        </Show>
      </div>

      {/* 底部操作栏 */}
      <div class="p-4 flex gap-2.5 bg-[var(--bg-panel)] border-t border-[var(--border-subtle)]">
        <Show
          when={isSuccess()}
          fallback={
            <Button
              variant="secondary"
              class="w-full"
              disabled={isExporting()}
              onClick={props.onClose}
            >
              {isExporting() ? '正在处理中...' : '关闭'}
            </Button>
          }
        >
          <Show when={props.filePath}>
            <Button
              variant="secondary"
              class="flex-1 text-xs"
              onClick={handleOpenFolder}
            >
              <div class="i-carbon-folder-opened mr-1" />
              定位文件夹
            </Button>
            <Button
              variant="secondary"
              class="flex-1 text-xs"
              onClick={handleOpenFile}
            >
              <div class="i-carbon-launch mr-1" />
              打开文件
            </Button>
          </Show>
          <Button
            variant="primary"
            class="flex-1 text-xs"
            onClick={props.onClose}
          >
            完成
          </Button>
        </Show>
      </div>
    </Dialog>
  )
}
