/**
 * RemoteToolbar — 远程桌面顶部悬浮控制栏零件
 * 严格遵循 docs/standards/ 规范，单文件严格 ≤ 300 行，100% 纯净浅色与气泡二次确认
 */
import { createSignal, Show, For } from 'solid-js'
import type { RemoteToolbarProps, RemoteQualityLevel, RemoteDisplayMode } from './types'
import { useMobile } from '@xmcore/utils'
import { Button, IconButton, Tooltip } from '../../index'
import { RemoteMobileDock } from './RemoteMobileDock'
import { RemoteDisplaySwitch } from './RemoteDisplaySwitch'
import { RemotePeerSwitch } from './RemotePeerSwitch'
import { REMOTE_QUALITY_LABELS, REMOTE_SHORTCUTS } from './remoteToolbarShared'

export function RemoteToolbar(props: RemoteToolbarProps) {
  const isMobile = useMobile()
  const [collapsed, setCollapsed] = createSignal(false)
  const [showShortcutMenu, setShowShortcutMenu] = createSignal(false)
  const [showQualityMenu, setShowQualityMenu] = createSignal(false)
  const [showGratitudeMenu, setShowGratitudeMenu] = createSignal(false)
  const [showConfirmDisconnect, setShowConfirmDisconnect] = createSignal(false)

  const gratitudeItems = [
    { gift: 'heart' as const, label: '比心', icon: 'i-carbon-favorite' },
    { gift: 'muyu' as const, label: '敲木鱼', icon: 'i-carbon-radio-button' },
    { gift: 'coffee' as const, label: '送咖啡', icon: 'i-carbon-cafe' },
  ]

  const qualityLabels = REMOTE_QUALITY_LABELS
  const shortcuts = REMOTE_SHORTCUTS

  return (
    <Show when={!isMobile()} fallback={<RemoteMobileDock {...props} class={undefined} />}>
    <div
      class={`fixed top-2 left-1/2 -translate-x-1/2 z-50 transition-all duration-200 select-none ${
        collapsed() ? '-translate-y-9 hover:translate-y-0' : 'translate-y-0'
      } ${props.class || ''}`}
    >
      <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-md text-xs text-slate-700">
        {/* 1. 画质选择菜单 */}
        <div class="relative">
          <Button
            size="sm"
            variant="outline"
            class="!h-7 !px-2 text-xs !border-slate-200"
            onClick={() => setShowQualityMenu(!showQualityMenu())}
          >
            <span class="i-carbon-video text-xs mr-1 text-slate-500" />
            <span>{qualityLabels[props.quality]}</span>
          </Button>

          <Show when={showQualityMenu()}>
            <div class="absolute top-full left-0 mt-1 w-32 bg-white rounded-lg border border-slate-200 shadow-lg py-1 z-50">
              <For keyed={false} each={Object.keys(qualityLabels) as RemoteQualityLevel[]}>
                {(q) => (
                  <div
                    class={`px-3 py-1.5 cursor-pointer text-xs flex items-center justify-between hover:bg-slate-50 ${
                      props.quality === q() ? 'text-[var(--brand)] font-bold bg-[var(--brand-10)]' : 'text-slate-700'
                    }`}
                    onClick={() => {
                      props.onQualityChange(q())
                      setShowQualityMenu(false)
                    }}
                  >
                    <span>{qualityLabels[q()]}</span>
                    <Show when={props.quality === q()}>
                      <span class="i-carbon-checkmark text-xs" />
                    </Show>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </div>

        {/* 2. 画面缩放模式切换 */}
        <Tooltip content={props.displayMode === 'fit' ? '当前适应窗口 (点击切原画)' : '当前原始大小 (点击切适应)'}>
          <IconButton
            size="sm"
            variant="ghost"
            class="!h-7 !w-7"
            onClick={() => props.onDisplayModeChange(props.displayMode === 'fit' ? 'original' : 'fit')}
          >
            <span class={props.displayMode === 'fit' ? 'i-carbon-fit-to-screen text-xs' : 'i-carbon-center-to-fit text-xs'} />
          </IconButton>
        </Tooltip>

        <RemoteDisplaySwitch
          dense
          displayId={props.displayId}
          displays={props.displays}
          onDisplayChange={props.onDisplayChange}
        />

        {/* 3. 系统快捷键下发 */}
        <div class="relative">
          <Tooltip content="下发系统快捷键">
            <IconButton
              size="sm"
              variant="ghost"
              class="!h-7 !w-7"
              onClick={() => setShowShortcutMenu(!showShortcutMenu())}
            >
              <span class="i-carbon-keyboard text-xs" />
            </IconButton>
          </Tooltip>

          <Show when={showShortcutMenu()}>
            <div class="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg border border-slate-200 shadow-lg py-1 z-50">
              <For keyed={false} each={shortcuts}>
                {(item) => (
                  <div
                    class="px-3 py-1.5 cursor-pointer text-xs flex items-center gap-2 hover:bg-slate-50 text-slate-700"
                    onClick={() => {
                      props.onSendShortcut(item().action)
                      setShowShortcutMenu(false)
                    }}
                  >
                    <span class={`${item().icon} text-slate-400`} />
                    <span>{item().label}</span>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </div>

        {/* 4. 剪贴板同步开关 + 立即推送 */}
        <Tooltip content={props.clipboardSync ? '剪贴板同步: 开（再点关闭）' : '剪贴板同步: 关（点击开启并推送）'}>
          <IconButton
            size="sm"
            variant={props.clipboardSync ? 'primary' : 'ghost'}
            class={`!h-7 !w-7 ${props.clipboardSync ? '!bg-[var(--brand-10)] !text-[var(--brand)]' : ''}`}
            onClick={() => {
              const next = !props.clipboardSync
              props.onToggleClipboardSync(next)
              if (next) props.onPushClipboard?.()
            }}
          >
            <span class="i-carbon-copy text-xs" />
          </IconButton>
        </Tooltip>

        <Show when={!!props.onSendFile}>
          <Tooltip content="发送文件到被控端">
            <IconButton size="sm" variant="ghost" class="!h-7 !w-7" onClick={() => props.onSendFile?.()}>
              <span class="i-carbon-document-export text-xs" />
            </IconButton>
          </Tooltip>
        </Show>

        <Show when={!!props.onSendGratitude}>
          <div class="relative">
            <Tooltip content="情感互动">
              <IconButton
                size="sm"
                variant="ghost"
                class="!h-7 !w-7"
                onClick={() => setShowGratitudeMenu(!showGratitudeMenu())}
              >
                <span class="i-carbon-favorite text-xs" />
              </IconButton>
            </Tooltip>
            <Show when={showGratitudeMenu()}>
              <div class="absolute top-full left-0 mt-1 w-32 bg-white rounded-lg border border-slate-200 shadow-lg py-1 z-50">
                <For keyed={false} each={gratitudeItems}>
                  {(item) => (
                    <div
                      class="px-3 py-1.5 cursor-pointer text-xs flex items-center gap-2 hover:bg-slate-50 text-slate-700"
                      onClick={() => {
                        props.onSendGratitude?.(item().gift)
                        setShowGratitudeMenu(false)
                      }}
                    >
                      <span class={`${item().icon} text-[var(--brand)]`} />
                      <span>{item().label}</span>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </div>
        </Show>

        <Show when={props.sessionSettingsPanel != null && props.onToggleSessionSettings}>
          <div class="relative">
            <Tooltip content={props.sessionSettingsOpen ? '收起画面/声音/隐身' : '画面、声音与隐身'}>
              <IconButton
                size="sm"
                variant={props.sessionSettingsOpen ? 'primary' : 'ghost'}
                class={`!h-7 !w-7 ${props.sessionSettingsOpen ? '!bg-[var(--brand-10)] !text-[var(--brand)]' : ''}`}
                onClick={() => props.onToggleSessionSettings?.()}
              >
                <span class="i-carbon-settings-adjust text-xs" />
              </IconButton>
            </Tooltip>
            <Show when={props.sessionSettingsOpen}>
              <div
                class="absolute top-full right-0 mt-1 z-[60] max-h-[min(70vh,calc(100vh-5rem))] overflow-y-auto xm-scrollbar"
                onClick={(e) => e.stopPropagation()}
              >
                {props.sessionSettingsPanel}
              </div>
            </Show>
          </div>
        </Show>

        <Show when={!!props.onMinimize}>
          <Tooltip content="收起工作台（会话保持）">
            <IconButton size="sm" variant="ghost" class="!h-7 !w-7" onClick={() => props.onMinimize?.()}>
              <span class="i-carbon-shrink-screen text-xs" />
            </IconButton>
          </Tooltip>
        </Show>

        {/* 5. 全屏沉浸切换 */}
        <Tooltip content={props.isFullscreen ? '退出全屏' : '进入全屏'}>
          <IconButton
            size="sm"
            variant="ghost"
            class="!h-7 !w-7"
            onClick={props.onToggleFullscreen}
          >
            <span class={props.isFullscreen ? 'i-carbon-minimize text-xs' : 'i-carbon-maximize text-xs'} />
          </IconButton>
        </Tooltip>

        <span class="h-4 w-px bg-slate-200 mx-0.5" />

        <RemotePeerSwitch
          dense
          peers={props.peers}
          activePeerId={props.activePeerId}
          onSelectPeer={props.onSelectPeer}
        />

        {/* 6. 断开连接（带气泡二次确认，杜绝误触） */}
        <div class="relative">
          <Button
            size="sm"
            variant="danger"
            class="!h-7 !px-2.5 text-xs flex items-center gap-1 font-medium"
            onClick={() => setShowConfirmDisconnect(true)}
          >
            <span class="i-carbon-close text-xs" />
            <span>挂断</span>
          </Button>

          <Show when={showConfirmDisconnect()}>
            <div class="absolute top-full right-0 mt-1 w-44 bg-white rounded-lg border border-slate-200 shadow-xl p-3 z-50">
              <div class="text-xs font-bold text-slate-800 mb-1">确定结束远程协助？</div>
              <div class="text-[11px] text-slate-500 mb-3">断开后受控端画面将立即停止推流。</div>
              <div class="flex items-center justify-end gap-1.5">
                <Button size="sm" variant="ghost" class="!h-6 !px-2 text-[11px]" onClick={() => setShowConfirmDisconnect(false)}>
                  取消
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  class="!h-6 !px-2 text-[11px]"
                  onClick={() => {
                    setShowConfirmDisconnect(false)
                    props.onDisconnect()
                  }}
                >
                  确认断开
                </Button>
              </div>
            </div>
          </Show>
        </div>

        {/* 7. 折叠/展开小箭头 */}
        <IconButton
          size="sm"
          variant="ghost"
          class="!h-7 !w-5 !p-0 text-slate-400 hover:text-slate-600"
          onClick={() => setCollapsed(!collapsed())}
        >
          <span class={collapsed() ? 'i-carbon-chevron-down text-xs' : 'i-carbon-chevron-up text-xs'} />
        </IconButton>
      </div>
    </div>
    </Show>
  )
}
