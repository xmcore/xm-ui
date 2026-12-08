import { createSignal, Show, For, onSettled } from 'solid-js'
import type { RemoteToolbarProps, RemoteQualityLevel, RemoteInputEvent } from './types'
import { Button, IconButton, Input, SegmentedControl } from '../../index'
import { RemoteDisplaySwitch } from './RemoteDisplaySwitch'
import { RemotePeerSwitch } from './RemotePeerSwitch'
import {
  REMOTE_FN_KEYS,
  REMOTE_MOD_KEYS,
  REMOTE_QUALITY_SHORT,
  REMOTE_SHORTCUTS,
  remoteChordCodeFor,
} from './remoteToolbarShared'
import { remoteMobileMacroShortcuts } from './remoteMobileMacros'

type DockPanel = 'none' | 'keys' | 'shortcuts' | 'more'

const TOUCH_MODES = [
  { value: 'direct', label: '触屏' },
  { value: 'trackpad', label: '触控板' },
]

export function RemoteMobileDock(props: RemoteToolbarProps) {
  const [panel, setPanel] = createSignal<DockPanel>('none')
  const [mods, setMods] = createSignal<string[]>([])
  const toggle = (p: DockPanel) => setPanel(panel() === p ? 'none' : p)
  const emit = (ev: RemoteInputEvent) => props.onInputEvent?.(ev)

  const releaseMods = () => {
    for (const code of mods()) {
      const m = REMOTE_MOD_KEYS.find((k) => k.code === code)
      if (m) emit({ type: 'keyup', key: m.key, code: m.code })
    }
    setMods([])
  }
  const toggleMod = (m: (typeof REMOTE_MOD_KEYS)[number]) => {
    const on = mods().includes(m.code)
    emit({ type: on ? 'keyup' : 'keydown', key: m.key, code: m.code })
    setMods(on ? mods().filter((c) => c !== m.code) : [...mods(), m.code])
  }
  const tapKey = (k: { key: string; code: string }) => {
    emit({ type: 'keydown', key: k.key, code: k.code })
    emit({ type: 'keyup', key: k.key, code: k.code })
    releaseMods()
  }
  const sendText = (text: string) => {
    if (!text) return
    const code = mods().length ? remoteChordCodeFor(text) : null
    if (code) tapKey({ key: text, code })
    else {
      emit({ type: 'text', text })
      releaseMods()
    }
  }
  // 输入框只做「中转」：内容实时发往对方后立即清空，输入法组合结束才发送
  const flush = (el: HTMLInputElement) => {
    const text = el.value
    if (!text) return
    el.value = ''
    sendText(text)
  }

  const keyBtn = 'shrink-0 !h-9 !min-w-11 !px-2.5 text-xs font-medium'
  const [macroPinTick, setMacroPinTick] = createSignal(0)
  onSettled(() => {
    const bump = () => setMacroPinTick((n) => n + 1)
    window.addEventListener('xm-remote-macro-pins-changed', bump)
    return () => window.removeEventListener('xm-remote-macro-pins-changed', bump)
  })
  const quickMacros = () => {
    macroPinTick()
    return remoteMobileMacroShortcuts()
  }

  return (
    <div
      class={`fixed inset-x-0 bottom-0 z-50 select-none bg-white border-t border-slate-200 shadow-lg text-slate-700 pb-[env(safe-area-inset-bottom,0px)] ${props.class || ''}`}
    >
      <Show when={(props.displays?.length || 0) > 1}>
        <div class="px-3 pt-2">
          <RemoteDisplaySwitch
            displayId={props.displayId}
            displays={props.displays}
            onDisplayChange={props.onDisplayChange}
          />
        </div>
      </Show>
      <Show when={panel() === 'keys'}>
        <div class="flex flex-col gap-2 px-3 pt-2.5">
          <Input
            size="sm"
            placeholder="在此输入，文字实时发到对方电脑"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck={false}
            enterkeyhint="send"
            onInput={(e: InputEvent & { currentTarget: HTMLInputElement }) => {
              if (!e.isComposing) flush(e.currentTarget)
            }}
            onCompositionEnd={(e: CompositionEvent & { currentTarget: HTMLInputElement }) => flush(e.currentTarget)}
            onKeyDown={(e: KeyboardEvent & { currentTarget: HTMLInputElement }) => {
              if (e.currentTarget.value || (e.key !== 'Backspace' && e.key !== 'Enter')) return
              e.preventDefault()
              tapKey({ key: e.key, code: e.key })
            }}
          />
          <div class="flex items-center gap-1.5 overflow-x-auto xm-scrollbar pb-1">
            <For keyed={false} each={REMOTE_MOD_KEYS}>
              {(m) => (
                <Button
                  size="sm"
                  variant={mods().includes(m().code) ? 'primary' : 'outline'}
                  class={keyBtn}
                  onClick={() => toggleMod(m())}
                >
                  {m().label}
                </Button>
              )}
            </For>
            <span class="shrink-0 h-5 w-px bg-slate-200" />
            <For keyed={false} each={REMOTE_FN_KEYS}>
              {(k) => (
                <Button size="sm" variant="outline" class={keyBtn} onClick={() => tapKey(k())}>
                  <Show when={k().icon} fallback={k().label}>
                    <span class={`${k().icon} text-sm`} />
                  </Show>
                </Button>
              )}
            </For>
          </div>
        </div>
      </Show>

      <Show when={panel() === 'shortcuts'}>
        <div class="grid grid-cols-2 gap-2 px-3 pt-2.5">
          <For keyed={false} each={REMOTE_SHORTCUTS}>
            {(item) => (
              <Button
                size="sm"
                variant="outline"
                class="!h-10 !justify-start text-xs"
                onClick={() => {
                  props.onSendShortcut(item().action)
                  setPanel('none')
                }}
              >
                <span class={`${item().icon} text-sm text-slate-400 mr-1.5`} />
                {item().short}
              </Button>
            )}
          </For>
        </div>
      </Show>

      <Show when={panel() === 'more'}>
        <div class="flex flex-col gap-2.5 px-3 pt-2.5 max-h-[55vh] overflow-y-auto xm-scrollbar">
          <Show when={props.onTouchModeChange}>
            <div class="flex items-center justify-between gap-3">
              <span class="text-xs text-slate-500 shrink-0">操控方式</span>
              <SegmentedControl
                size="sm"
                options={TOUCH_MODES}
                value={props.touchMode || 'direct'}
                onChange={(v) => props.onTouchModeChange?.(v as 'direct' | 'trackpad')}
              />
            </div>
            <div class="text-[11px] leading-relaxed text-slate-400">
              {props.touchMode === 'trackpad'
                ? '滑动移动光标，轻点左键，长按右键；双指滑动滚轮，捏合放大画面'
                : '点哪里点哪里，长按右键，长按后拖动可拖拽；双指滑动滚轮，捏合放大画面'}
            </div>
          </Show>
          <div class="flex items-center justify-between gap-3">
            <span class="text-xs text-slate-500 shrink-0">画质</span>
            <SegmentedControl
              size="sm"
              options={REMOTE_QUALITY_SHORT}
              value={props.quality}
              onChange={(v) => props.onQualityChange(v as RemoteQualityLevel)}
            />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              variant={props.clipboardSync ? 'primary' : 'outline'}
              class="!h-10 text-xs"
              onClick={() => { const next = !props.clipboardSync; props.onToggleClipboardSync(next); if (next) props.onPushClipboard?.() }}
            >
              <span class="i-carbon-copy text-sm mr-1.5" />
              {props.clipboardSync ? '剪贴板开' : '剪贴板关'}
            </Button>
            <Button size="sm" variant="outline" class="!h-10 text-xs" onClick={() => props.onPushClipboard?.()}>
              <span class="i-carbon-copy text-sm mr-1.5" />
              发送剪贴板
            </Button>
            <Show when={!!props.onSendFile}>
              <Button size="sm" variant="outline" class="!h-10 text-xs" onClick={() => props.onSendFile?.()}>
                <span class="i-carbon-document-export text-sm mr-1.5" />
                发送文件
              </Button>
            </Show>
            <Button size="sm" variant="outline" class="!h-10 text-xs" onClick={props.onToggleFullscreen}>
              <span class={`${props.isFullscreen ? 'i-carbon-minimize' : 'i-carbon-maximize'} text-sm mr-1.5`} />
              {props.isFullscreen ? '退出全屏' : '全屏'}
            </Button>
            <Show when={!!props.onMinimize}>
              <Button size="sm" variant="outline" class="!h-10 text-xs" onClick={() => props.onMinimize?.()}>
                <span class="i-carbon-shrink-screen text-sm mr-1.5" />
                收起
              </Button>
            </Show>
          </div>
          <Show when={props.sessionSettingsPanel != null}>
            <div class="flex justify-center">{props.sessionSettingsPanel}</div>
          </Show>
        </div>
      </Show>

      <Show when={quickMacros().length > 0}>
        <div class="flex items-center justify-center gap-2 px-3 pb-1 border-b border-slate-100">
          <For keyed={false} each={quickMacros}>
            {(item) => (
              <IconButton
                size="sm"
                variant="outline"
                class="!h-10 !w-10"
                icon={item().icon || 'i-carbon-flash'}
                tooltip={item().short}
                onClick={() => props.onSendShortcut(item().action)}
              />
            )}
          </For>
        </div>
      </Show>

      <div class="flex items-center justify-around px-2 py-1.5">
        <Show when={!!props.onInputEvent}>
          <IconButton
            size="sm"
            variant="ghost"
            active={panel() === 'keys'}
            class="!h-11 !w-11"
            icon="i-carbon-keyboard"
            iconSize="w-5 h-5 text-xl"
            onClick={() => toggle('keys')}
          />
        </Show>
        <Show when={props.onTouchModeChange}>
          <IconButton
            size="sm"
            variant="ghost"
            class="!h-11 !w-11"
            icon={props.touchMode === 'trackpad' ? 'i-carbon-cursor-1' : 'i-carbon-touch-1'}
            iconSize="w-5 h-5 text-xl"
            onClick={() => props.onTouchModeChange?.(props.touchMode === 'trackpad' ? 'direct' : 'trackpad')}
          />
        </Show>
        <IconButton
          size="sm"
          variant="ghost"
          active={panel() === 'shortcuts'}
          class="!h-11 !w-11"
          icon="i-carbon-flash"
          iconSize="w-5 h-5 text-xl"
          onClick={() => toggle('shortcuts')}
        />
        <IconButton
          size="sm"
          variant="ghost"
          active={panel() === 'more'}
          class="!h-11 !w-11"
          icon="i-carbon-settings-adjust"
          iconSize="w-5 h-5 text-xl"
          onClick={() => toggle('more')}
        />
        <RemotePeerSwitch
          peers={props.peers}
          activePeerId={props.activePeerId}
          onSelectPeer={props.onSelectPeer}
        />
        <IconButton
          size="sm"
          variant="ghost"
          class="!h-11 !w-11"
          hoverStyle="danger"
          confirmPlacement="top"
          icon="i-carbon-phone-off"
          iconSize="w-5 h-5 text-xl"
          confirmTitle="确定结束远程协助？"
          confirmDescription="断开后对方画面将立即停止传输。"
          confirmOkVariant="danger"
          onConfirm={() => props.onDisconnect()}
        />
      </div>
    </div>
  )
}
