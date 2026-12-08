import { createSignal, createMemo, For, Show } from '../utils/solidCompat';
import { isTauri } from '@xmcore/utils';
import { Input } from './Input';
import { Scrollbar } from './Scrollbar';
import { Button } from './Button';
import { Tooltip } from './Tooltip';
import { toast } from './Toast';
import { useInstalledAppSelector, type InstalledApp } from './useInstalledAppSelector';
export type { InstalledApp }

const FALLBACK_ICON = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='gray' stroke-width='2'><rect x='3' y='3' width='18' height='18' rx='2'/><path d='M9 17v-5l4 2 4-2v5'/></svg>"

export interface InstalledAppSelectorProps {
  onSelect: (app: InstalledApp) => void
  currentPath: string
  collapsed?: boolean
  transparent?: boolean
}

export function InstalledAppSelector(props: InstalledAppSelectorProps) {
  const {
    apps,
    searchQuery,
    setSearchQuery,
    loading,
    isDragging,
    draggedApp,
    refreshApps,
    handleDropPaths
  } = useInstalledAppSelector(props.onSelect)

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
  }

  const handleAreaClick = async () => {
    if (!isTauri()) {
      toast.warning('选择程序仅在桌面客户端中支持')
      return
    }
    try {
      // 优先尝试 plugin-dialog，降级到 invoke 方式（与 InputPathPicker 保持一致）
      const dialogMod = await (import('@tauri-apps/plugin-dialog') as Promise<any>).catch(() => null)
      if (dialogMod) {
        const selected = await dialogMod.open({
          directory: false,
          multiple: false,
          filters: [{ name: 'Executable/Shortcut', extensions: ['exe', 'lnk'] }]
        })
        if (selected && typeof selected === 'string') handleDropPaths([selected])
        return
      }
      // 降级：通过 invoke 调用 Rust 侧 dialog
      const { invoke } = await import('@tauri-apps/api/core')
      const selected: string | null = await invoke('plugin:dialog|open', {
        options: {
          directory: false,
          multiple: false,
          filters: [{ name: 'Executable/Shortcut', extensions: ['exe', 'lnk'] }]
        }
      })
      if (selected && typeof selected === 'string') handleDropPaths([selected])
    } catch (e) {
      console.error('打开文件选择对话框失败:', e)
    }
  }

const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    const files = e.dataTransfer?.files
    if (files) {
      const paths = Array.from(files).map((f: any) => f.path).filter(Boolean)
      if (paths.length > 0) handleDropPaths(paths)
    }
  }

  const currentApp = () => {
    const dragged = draggedApp()
    if (dragged && dragged.path === props.currentPath) {
      return dragged
    }
    return apps().find(app => app.path === props.currentPath)
  }

  return (
    <div class={`h-full flex flex-col w-full transition-all duration-300 overflow-hidden ${
      props.collapsed
        ? 'bg-transparent border-0 p-0 items-center'
        : props.transparent
          ? 'bg-[rgba(15,23,42,0.65)] backdrop-blur-xl border border-[rgba(255,255,255,0.08)] rounded-2xl p-4'
          : 'bg-white border border-[var(--border-subtle)] rounded-2xl p-4'
    }`}>
      <Show when={!props.collapsed}>
        <div class="mb-3 shrink-0 flex items-center justify-between">
          <span class={`font-bold text-sm tracking-wide ${props.transparent ? 'text-white' : 'text-[var(--text-primary)]'}`}>xm-isolate-container</span>
        </div>
      </Show>

      <div class="flex-1 min-h-0 flex flex-col gap-4 overflow-hidden">
        <Show when={!props.collapsed}>
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={handleAreaClick}
            data-tauri-drag-region="false"
            class={`relative flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-4 shrink-0 transition-all duration-300 min-h-[100px] overflow-hidden cursor-pointer ${
              isDragging()
                ? 'border-[rgba(var(--brand-rgb),0.80)] bg-[var(--brand-5)] text-[var(--brand)] shadow-[0_4px_12px_rgba(var(--brand-rgb),0.05)] scale-[1.01]'
                : props.transparent
                  ? 'border-[rgba(255,255,255,0.12)] hover:border-[rgba(var(--brand-rgb),0.60)] bg-[rgba(255,255,255,0.03)] text-white'
                  : 'border-[var(--border-subtle)] hover:border-[rgba(var(--brand-rgb),0.60)] bg-[rgba(0,0,0,0.05)] text-[var(--text-primary)]'
            }`}
          >
            <Show when={isDragging()}>
              <div class="i-lucide-upload-cloud text-2xl mb-1.5 text-[var(--brand)] animate-bounce" />
              <span class="text-[11px] font-bold text-center text-[var(--brand)]">
                松开鼠标以解析程序
              </span>
              <span class="text-[9px] text-[rgba(var(--brand-rgb),0.70)] text-center mt-0.5">
                释放以自动装载至隔离舱
              </span>
            </Show>

            <Show when={!isDragging()}>
              <Show when={currentApp()}>
                {(app) => (
                  <div class="flex flex-col items-center justify-center w-full">
                    <img 
                      src={app().icon} 
                      alt={app().name} 
                      class="w-9 h-9 object-contain mb-1.5 rounded-[6px] drop-shadow-md select-none pointer-events-none"
                      onError={(e) => { e.currentTarget.src = FALLBACK_ICON }}
                    />
                    <span class="text-[11.5px] font-bold text-center truncate w-full px-2 text-[var(--text-primary)]">
                      {app().name}
                    </span>
                    <span class="text-[8px] text-[var(--text-muted)] text-center mt-1 scale-90">
                      （拖入快捷方式或 .exe 可替换程序）
                    </span>
                  </div>
                )}
              </Show>
              <Show when={!currentApp()}>
                <div class="i-lucide-upload-cloud text-2xl mb-1.5 text-[var(--text-muted)]" />
                <span class="text-[11px] font-semibold text-center mb-0.5 text-[var(--text-primary)]">
                  拖拽快捷方式或 .exe 进来
                </span>
                <span class="text-[9px] text-[var(--text-muted)] text-center">
                  支持桌面快捷方式 (.lnk) 自动解析
                </span>
              </Show>
            </Show>
          </div>
        </Show>

        <Show when={!props.collapsed}>
          <div class="flex gap-2 items-center shrink-0">
            <div class="flex-1">
              <Input
                value={searchQuery()}
                onInput={(e) => setSearchQuery(e.currentTarget.value)}
                placeholder="搜索本机程序..."
                size="sm"
              />
            </div>
            <Button 
              variant="secondary" 
              onClick={refreshApps} 
              size="sm"
              disabled={loading()}
            >
              <div class="i-lucide-refresh-cw text-xs" />
            </Button>
          </div>
        </Show>

        <div class="flex-1 min-h-0 overflow-hidden relative">
          <Scrollbar height="100%" class={props.collapsed ? '' : 'pr-3 md:pr-3.5'} overflowY="auto" overflowX="hidden">
            <Show when={loading()}>
              <div class={props.collapsed ? 'flex flex-col gap-3.5 items-center w-full' : 'grid grid-cols-2 gap-3 pl-0.5 pr-2.5 py-0.5'}>
                <For keyed={false} each={Array(props.collapsed ? 5 : 8)}>
                  {() => (
                    <div class={`flex flex-col items-center rounded-xl bg-[rgba(0,0,0,0.03)] animate-pulse ${props.collapsed ? 'p-1.5 w-11 h-11 justify-center' : 'p-3'}`}>
                      <div class={`bg-[rgba(0,0,0,0.06)] rounded-lg ${props.collapsed ? 'w-7.5 h-7.5' : 'w-10 h-10 mb-2'}`} />
                      <Show when={!props.collapsed}>
                        <div class="h-3 w-12 bg-[rgba(0,0,0,0.06)] rounded" />
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            </Show>

            <Show when={!loading() && apps().length === 0}>
              <div class="flex flex-col items-center justify-center py-12 text-[var(--text-muted)]">
                <div class="i-lucide-search text-2xl mb-1.5 opacity-35" />
                <Show when={!props.collapsed}>
                  <span class="text-xs">未找到匹配的本机程序</span>
                </Show>
              </div>
            </Show>

            <Show when={!loading() && apps().length > 0}>
              <div class={props.collapsed ? 'flex flex-col gap-3 items-center w-full' : 'grid grid-cols-2 gap-2.5 pl-0.5 pr-2.5 py-0.5'}>
                <For keyed={false} each={apps()}>
                  {(app) => {
                    const isSelected = createMemo(() => props.currentPath === app().path);
                    return (
                      <Show
                        when={props.collapsed}
                        fallback={
                          <button
                            onClick={() => props.onSelect(app)}
                            type="button"
                            class={`flex flex-col items-center transition-all duration-300 border focus:outline-none cursor-pointer p-2.5 rounded-xl w-full ${
                              isSelected()
                                ? 'border-[var(--brand)] bg-[var(--brand-soft)] scale-[1.03]'
                                : props.transparent
                                  ? 'border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.08)] hover:scale-[1.02] hover:border-[rgba(var(--brand-rgb),0.5)]'
                                  : 'border-[rgba(0,0,0,0.06)] bg-[rgba(0,0,0,0.03)] hover:bg-[rgba(0,0,0,0.06)] hover:scale-[1.02] hover:border-[rgba(var(--brand-rgb),0.4)]'
                            }`}
                          >
                            <img 
                              src={app().icon} 
                              alt={app().name} 
                              class="w-8 h-8 mb-1.5 rounded-[5px] object-contain select-none pointer-events-none drop-shadow-md shrink-0"
                              onError={(e) => { e.currentTarget.src = FALLBACK_ICON }}
                            />
                            <span 
                              class={`text-[11px] font-bold text-center truncate w-full transition-colors duration-300 ${
                                isSelected() ? 'text-[var(--brand)]' : props.transparent ? 'text-white' : 'text-[var(--text-primary)]'
                              }`}
                              title={app().name}
                            >
                              {app().name}
                            </span>
                          </button>
                        }
                      >
                        <Tooltip placement="right" content={app().name}>
                          <button
                            onClick={() => props.onSelect(app)}
                            type="button"
                            class={`flex items-center justify-center transition-all duration-300 border focus:outline-none cursor-pointer p-1.5 w-11 h-11 rounded-xl shrink-0 ${ isSelected() ? 'border-[var(--brand)] bg-[var(--brand-soft)] scale-[1.05]' : 'border-transparent bg-[rgba(0,0,0,0.03)] hover:bg-[rgba(0,0,0,0.08)] hover:scale-[1.05] hover:translate-y-[-1px]' }`}
                          >
                            <img 
                              src={app().icon} 
                              alt={app().name} 
                              class="w-7.5 h-7.5 rounded-lg object-contain select-none pointer-events-none drop-shadow-md shrink-0"
                              onError={(e) => { e.currentTarget.src = FALLBACK_ICON }}
                            />
                          </button>
                        </Tooltip>
                      </Show>
                    )
                  }}
                </For>
              </div>
            </Show>
          </Scrollbar>
        </div>
      </div>
    </div>
  )
}
