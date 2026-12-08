/**
 * FiberContextMenu.tsx — 拟真水晶微拟物右键上下文操作菜单与危险操作二次确认模态
 * 遵循单文件 ≤ 300 行死锁红线、零 CSS 斜杠不透明度与超感视觉规约 (Rule 9, 35)
 */

import { Component, Show, createSignal } from 'solid-js'
import { toast } from '../Toast'
import { Dialog } from '../Dialog'
import { Checkbox } from '../Checkbox'
import { getFileTypeMeta } from '../FileBrowser/fileTypeUtils'
import { DownloadTaskItem } from './types'
import { writeSystemClipboardText } from '@xmcore/utils'

export interface FiberContextMenuProps {
  menu: { x: number; y: number; task?: DownloadTaskItem | null } | null
  onClose: () => void
  onNewTaskClick?: () => void
  onOpenFile?: (task: DownloadTaskItem) => void
  onOpenFolder?: (task: DownloadTaskItem) => void
  onStartTask?: (id: string) => void
  onPauseTask?: (id: string) => void
  onDeleteTask?: (id: string, deleteFile: boolean) => void
}

export const FiberContextMenu: Component<FiberContextMenuProps> = (props) => {
  const [confirmModal, setConfirmModal] = createSignal<{
    task: DownloadTaskItem
    deleteFile: boolean
  } | null>(null)

  const handleTriggerDelete = (task: DownloadTaskItem, deleteFile: boolean) => {
    props.onClose()
    setConfirmModal({ task, deleteFile })
  }

  const handleConfirmAction = () => {
    const data = confirmModal()
    if (data) {
      props.onDeleteTask?.(data.task.id, data.deleteFile)
      setConfirmModal(null)
    }
  }

  const getInitialCoords = (rawX: number, rawY: number, hasTask: boolean) => {
    const pad = 12
    const winW = typeof window !== 'undefined' ? window.innerWidth : 1200
    const winH = typeof window !== 'undefined' ? window.innerHeight : 800
    const estW = 210, estH = hasTask ? 250 : 50
    const left = rawX + estW > winW - pad ? Math.max(pad, rawX - estW) : Math.max(pad, rawX)
    const top = rawY + estH > winH - pad ? Math.max(pad, rawY - estH) : Math.max(pad, rawY)
    return { left, top }
  }

  const adjustPosition = (el?: HTMLDivElement | null, rawX?: number, rawY?: number) => {
    if (!el || typeof rawX !== 'number' || typeof rawY !== 'number') return
    const pad = 12
    const winW = typeof window !== 'undefined' ? window.innerWidth : 1920
    const winH = typeof window !== 'undefined' ? window.innerHeight : 1080
    const parent = el.parentElement
    const cRect = parent ? parent.getBoundingClientRect() : null
    const boundLeft = Math.max(pad, (cRect?.left ?? 0) + pad)
    const boundRight = Math.min(winW - pad, (cRect?.right ?? winW) - pad)
    const boundTop = Math.max(pad, (cRect?.top ?? 0) + pad)
    const boundBottom = Math.min(winH - pad, (cRect?.bottom ?? winH) - pad)

    const w = el.offsetWidth || 210, h = el.offsetHeight || 250
    let left = rawX
    if (left + w > boundRight) left = rawX - w
    let top = rawY
    if (top + h > boundBottom) top = rawY - h

    left = Math.max(boundLeft, Math.min(left, boundRight - w))
    top = Math.max(boundTop, Math.min(top, boundBottom - h))

    el.style.left = `${left}px`
    el.style.top = `${top}px`
  }

  return (
    <>
      <Show when={props.menu}>
        {(menu) => (
          <>
            {/* 点击外部空白处安全关闭右键菜单 */}
            <div
              class="fixed inset-0 z-40 bg-transparent"
              onClick={() => props.onClose()}
              onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); props.onClose() }}
            />
            <div
              ref={(el) => {
                const m = props.menu
                if (!m || !el) return
                adjustPosition(el, m.x, m.y)
                requestAnimationFrame(() => {
                  const cur = props.menu
                  if (cur && el) adjustPosition(el, cur.x, cur.y)
                })
              }}
              onContextMenu={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
              class="fixed z-50 bg-[rgba(255,255,255,0.96)] backdrop-blur-md border border-[var(--border-subtle)] rounded-xl shadow-2xl py-1.5 px-1 min-w-[170px] max-w-[240px] text-xs font-medium text-slate-700 animate-in fade-in zoom-in-95 duration-100"
              style={{
                left: `${getInitialCoords(menu()?.x ?? 0, menu()?.y ?? 0, Boolean(menu()?.task)).left}px`,
                top: `${getInitialCoords(menu()?.x ?? 0, menu()?.y ?? 0, Boolean(menu()?.task)).top}px`,
              }}
            >
            {/* 空白/无任务光纤右键：仅显示“新建任务”单个菜单项 */}
            <Show when={!menu()?.task}>
              <div
                class="px-2.5 py-1.5 hover:bg-blue-50 text-blue-600 rounded-lg cursor-pointer flex items-center gap-2 font-medium"
                onClick={() => {
                  props.onClose()
                  props.onNewTaskClick?.()
                }}
              >
                <div class="i-carbon-add-alt text-sm" />
                <span>新建下载任务</span>
              </div>
            </Show>

            {/* 任务光纤或卡片右键：显示任务操作菜单 */}
            <Show when={menu()?.task}>
              {(task) => (
                <>
                  {/* 顶部当前右键文件名称与对应类型图标标头 */}
                  {(() => {
                    const ext = task().filename?.split('.').pop() || ''
                    const meta = getFileTypeMeta(ext)
                    return (
                      <div class="px-2 py-1.5 mb-1 rounded-lg bg-slate-50 border border-slate-100 flex items-center gap-2 max-w-[230px]">
                        <div class={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${meta.bgClass} ${meta.textClass}`}>
                          <div class={`${meta.icon} text-xs`} />
                        </div>
                        <div class="flex-1 min-w-0">
                          <div class="text-[11px] font-bold text-slate-800 truncate" title={task().filename}>
                            {task().filename}
                          </div>
                        </div>
                      </div>
                    )
                  })()}
                  <div class="my-1 border-t border-slate-100" />

                  <Show when={!!props.onOpenFile}>
                    <div
                      class="px-2.5 py-1.5 hover:bg-blue-50 hover:text-blue-600 rounded-lg cursor-pointer flex items-center gap-2"
                      onClick={() => {
                        props.onClose()
                        props.onOpenFile?.(task())
                      }}
                    >
                      <div class="i-carbon-play-filled" />
                      <span>{task().status === 'completed' ? '立即播放' : '边下边播'}</span>
                    </div>
                  </Show>
                  <Show when={task().status !== 'completed'}>
                    <div
                      class="px-2.5 py-1.5 hover:bg-slate-100 rounded-lg cursor-pointer flex items-center gap-2"
                      onClick={() => {
                        props.onClose()
                        if (task().status === 'downloading') props.onPauseTask?.(task().id)
                        else props.onStartTask?.(task().id)
                      }}
                    >
                      <div class={task().status === 'downloading' ? 'i-carbon-pause' : 'i-carbon-renew'} />
                      <span>{task().status === 'downloading' ? '暂停下载' : '继续下载'}</span>
                    </div>
                  </Show>
                  <div
                    class="px-2.5 py-1.5 hover:bg-slate-100 rounded-lg cursor-pointer flex items-center gap-2"
                    onClick={() => {
                      props.onClose()
                      const u = task().url
                      if (u) {
                        writeSystemClipboardText(u).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') }).then(() => {
                          toast.success('下载链接已复制到剪贴板')
                        }).catch(() => {
                          toast.info('链接: ' + u)
                        })
                      } else {
                        toast.warning('当前任务暂无有效下载链接')
                      }
                    }}
                  >
                    <div class="i-carbon-copy" />
                    <span>复制下载链接</span>
                  </div>
                  <div
                    class="px-2.5 py-1.5 hover:bg-slate-100 rounded-lg cursor-pointer flex items-center gap-2"
                    onClick={() => {
                      props.onClose()
                      props.onOpenFolder?.(task())
                    }}
                  >
                    <div class="i-carbon-folder" />
                    <span>打开所在文件夹</span>
                  </div>
                  <div class="my-1 border-t border-slate-100" />
                  {/* 危险操作项：点击后必须触发二次确认对话框 */}
                  <div
                    class="px-2.5 py-1.5 hover:bg-amber-50 text-amber-700 rounded-lg cursor-pointer flex items-center gap-2"
                    onClick={() => handleTriggerDelete(task(), false)}
                  >
                    <div class="i-carbon-trash-can" />
                    <span>移除当前任务...</span>
                  </div>
                  <div
                    class="px-2.5 py-1.5 hover:bg-red-50 text-red-600 rounded-lg cursor-pointer flex items-center gap-2"
                    onClick={() => handleTriggerDelete(task(), true)}
                  >
                    <div class="i-carbon-warning-alt" />
                    <span>彻底删除文件与任务...</span>
                  </div>
                </>
              )}
            </Show>
          </div>
        </>
      )}
    </Show>

      {/* 危险操作二次确认高阶水晶微拟物模态对话框 — 规范生态三段式全集 Dialog */}
      <Dialog
        open={Boolean(confirmModal())}
        onClose={() => setConfirmModal(null)}
        width="420px"
        glass={true}
        title={
          <div class="flex items-center gap-2.5">
            <div
              class={`w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0 ${
                confirmModal()?.deleteFile ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
              }`}
            >
              <div class={confirmModal()?.deleteFile ? 'i-carbon-warning-filled' : 'i-carbon-warning-alt'} />
            </div>
            <span class="font-bold text-slate-900 text-sm">
              {confirmModal()?.deleteFile ? '危险操作：彻底删除确认' : '二次确认：移除下载任务'}
            </span>
          </div>
        }
        description={
          confirmModal()?.deleteFile ? '此操作将不可逆地物理删除本地文件' : '将任务从当前光纤下载队列中移除'
        }
        cancelText="取消"
        okText={confirmModal()?.deleteFile ? '确认彻底删除' : '确认移除'}
        okVariant={confirmModal()?.deleteFile ? 'danger' : 'primary'}
        onOk={handleConfirmAction}
      >
        <Show when={confirmModal()}>
          {(modal) => (
            <div class="flex flex-col gap-3 py-1">
              {/* 任务名称展示卡片 */}
              <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col gap-1 text-xs">
                <div class="font-semibold text-slate-800 truncate" title={modal().task.filename}>
                  {modal().task.filename}
                </div>
                <div class="text-[11px] text-slate-400 truncate" title={modal().task.save_path}>
                  {modal().task.save_path}
                </div>
              </div>

              {/* 警告细节文案：严禁 Emoji，采用统一的 carbon 矢量图标 */}
              <div class="flex items-start gap-2 text-xs text-slate-600 leading-relaxed p-2.5 rounded-xl bg-amber-50 border border-amber-200">
                <span class="i-carbon-warning text-amber-600 text-sm shrink-0 mt-0.5" />
                <span>
                  {modal().deleteFile
                    ? '警告：该操作将同时彻底删除磁盘上的本地文件以及已下载的数据碎片，此物理删除无法从回收站恢复！请确认是否继续？'
                    : '确认要从下载队列中移除该任务吗？（本地已下载的未完成或已完成文件将被保留在磁盘上）。'}
                </span>
              </div>

              {/* 交互复选开关：采用公共 Checkbox 组件 */}
              <div class="p-2.5 rounded-xl border border-slate-100 bg-slate-50">
                <Checkbox
                  checked={modal().deleteFile}
                  onChange={(checked) => setConfirmModal({ ...modal(), deleteFile: checked })}
                  label="同时彻底删除本地磁盘源文件"
                  class="text-xs text-slate-700"
                />
              </div>
            </div>
          )}
        </Show>
      </Dialog>
    </>
  )
}
