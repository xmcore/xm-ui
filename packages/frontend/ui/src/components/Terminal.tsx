import { createEffect, For, Show, createSignal, createMemo, createTrackedEffect } from '../utils/solidCompat';
import { Button } from './Button';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface TerminalLine {
  text: string
  type: 'input' | 'output' | 'error' | 'success'
}

export interface TerminalProps {
  title?: string
  /** 支持传入 getter 函数（推荐，响应式）或静态数组 */
  initialLines?: TerminalLine[] | (() => TerminalLine[])
  welcomeMessage?: string
  onCommandSubmit?: (cmd: string) => string | TerminalLine[]
  class?: string
  /** 自定义命令行提示符前缀，默认为 'XM-Bot' */
  prompt?: string
  /** 控制是否显示底部命令输入框，默认为 false */
  showInput?: boolean
  /** 开启毛玻璃/磨砂透光玻璃效果 (Glassmorphism)，默认 false */
  glass?: boolean
}

export function Terminal(props: TerminalProps) {
  const [inputVal, setInputVal] = createSignal('')
  const [copied, setCopied] = createSignal(false)
  const [cmdLines, setCmdLines] = createSignal<TerminalLine[]>([])
  let logContainerRef: HTMLDivElement | undefined

  const promptPrefix = () => `${props.prompt || 'XM-Bot'}$`

  /** 统一读取外部传入的 lines（支持 getter 函数或静态数组） */
  const externalLines = (): TerminalLine[] => {
    const raw = props.initialLines
    if (typeof raw === 'function') return raw()
    return raw || []
  }

  /** 最终渲染的 lines = 外部 lines + 本次会话内输入的命令行 */
  const lines = createMemo(() => {
    const ext = externalLines()
    const cmd = cmdLines()
    return [...ext, ...cmd]
  })

  const scrollToBottom = () => {
    setTimeout(() => {
      if (logContainerRef) {
        logContainerRef.scrollTop = logContainerRef.scrollHeight
      }
    }, 50)
  }

  // 当外部 lines 变化时自动滚动到底部
  createTrackedEffect(() => {
    if (lines().length > 0) {
      scrollToBottom()
    }
  })

  const handleCopy = () => {
    const textToCopy = lines().map(l => l.text).join('\n')
    writeSystemClipboardText(textToCopy).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') }).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch((err) => {
      console.error('Failed to copy text: ', err)
    })
  }

  const handleCommand = () => {
    const cmd = inputVal().trim()
    if (!cmd) return

    setCmdLines(prev => [...prev, { text: `${promptPrefix()} ${cmd}`, type: 'input' }])
    setInputVal('')

    setTimeout(() => {
      if (props.onCommandSubmit) {
        const response = props.onCommandSubmit(cmd)
        if (typeof response === 'string') {
          setCmdLines(prev => [...prev, { text: response, type: 'output' }])
        } else {
          setCmdLines(prev => [...prev, ...response])
        }
      } else {
        const lowerCmd = cmd.toLowerCase()
        if (lowerCmd === 'help') {
          setCmdLines(prev => [...prev, {
            text: 'Available commands:\n  help      Show this menu\n  clear     Clear terminal cmd history\n  status    Check system services status',
            type: 'output'
          }])
        } else if (lowerCmd === 'clear') {
          setCmdLines([])
        } else if (lowerCmd === 'status') {
          setCmdLines(prev => [...prev, {
            text: '● WebSocket: CONNECTED\n● Monitor: ACTIVE\n● Auto-Reply: RUNNING',
            type: 'success'
          }])
        } else {
          setCmdLines(prev => [...prev, { text: `bash: command not found: ${cmd}. Type "help" for support.`, type: 'error' }])
        }
      }
      scrollToBottom()
    }, 300)
  }

  const borderClass = () => props.glass ? 'border-[rgba(255,255,255,0.06)]' : 'border-[var(--border-subtle)]'
  const rootBgClass = () => props.glass 
    ? 'backdrop-blur-md bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)] text-[rgba(255,255,255,0.9)]' 
    : 'bg-white  border border-[var(--border)] text-[var(--text-primary)]'

  return (
    <div class={`${rootBgClass()} rounded-2xl p-4 font-mono text-[10px] text-left h-[260px] flex flex-col relative w-full ${props.class || ''}`}>
      {/* Top window bar */}
      <div class={`flex items-center justify-between border-b ${borderClass()} pb-2 mb-2 select-none`}>
        <div class="flex items-center gap-1.5 shrink-0">
          <span class="w-2.5 h-2.5 rounded-full bg-[#ff5f56] opacity-90 hover:opacity-100 transition-opacity cursor-pointer" />
          <span class="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] opacity-90 hover:opacity-100 transition-opacity cursor-pointer" />
          <span class="w-2.5 h-2.5 rounded-full bg-[#27c93f] opacity-90 hover:opacity-100 transition-opacity cursor-pointer" />
          <Show when={props.title}>
            <span class="text-[11px] font-medium text-[rgba(255,255,255,0.7)] ml-2 tracking-wide font-mono truncate">{props.title}</span>
          </Show>
        </div>
        <div class="flex items-center gap-1.5 ml-auto">
          <Button 
            onClick={handleCopy}
            variant="ghost"
            minimal={true}
            style={{ width: '20px', height: '20px' }}
            class="rounded hover:bg-[rgba(255,255,255,0.08)] transition-colors flex items-center justify-center group shrink-0"
            tooltip="复制全部日志"
            tooltipPlacement="top"
          >
            <Show 
              when={copied()} 
              fallback={<div class="i-carbon-copy w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors" />}
            >
              <div class="i-carbon-checkmark w-3.5 h-3.5 text-emerald-500" />
            </Show>
          </Button>
        </div>
      </div>

      {/* Output log */}
      <div ref={logContainerRef} class="flex-1 overflow-y-auto space-y-1.5 mb-2 pr-1 select-text flex flex-col justify-start xm-scrollbar">
        <Show 
          when={lines().length > 0}
          fallback={
            <div class={`italic text-center my-auto select-none ${props.glass ? 'text-[rgba(255,255,255,0.4)]' : 'text-[var(--text-muted)]'}`}>
              {props.welcomeMessage || 'No logs available'}
            </div>
          }
        >
          <For each={lines()} keyed={false}>
            {(line) => {
              const imageMatches = createMemo(() => line().text.match(/(\/api\/file\/[^\s'"]+)/gi));
              return (
                <div 
                  class={`whitespace-pre-wrap leading-relaxed flex flex-col gap-1.5 ${ line().type === 'input' ? 'text-[var(--brand)] font-bold' : line().type === 'error' ? (props.glass ? 'text-rose-400 font-semibold' : 'text-red-500 ') : line().type === 'success' ? (props.glass ? 'text-emerald-400 font-semibold' : 'text-emerald-500 font-semibold') : (props.glass ? 'text-[rgba(255,255,255,0.8)] font-mono' : 'text-[var(--text-secondary)]') }`}
                >
                  <span>{line().text}</span>
                  <Show when={imageMatches() && imageMatches()!.length > 0}>
                    <div class="mt-1 flex flex-wrap gap-2 select-none">
                      <For each={imageMatches()!} keyed={false}>
                        {(imgUrl) => (
                          <img 
                            src={imgUrl()} 
                            class={`max-w-[120px] max-h-[80px] rounded-lg border shadow-sm object-contain cursor-zoom-in transition-transform hover:scale-105 ${ props.glass ? 'border-[rgba(255,255,255,0.15)] bg-[rgba(255,255,255,0.05)]' : 'border-[var(--border)] bg-[var(--bg-hover)]' }`} 
                            onClick={() => window.open(imgUrl(), '_blank')}
                          />
                        )}
                      </For>
                    </div>
                  </Show>
                </div>
              );
            }}
          </For>
        </Show>
      </div>

      {/* Command prompt input */}
      <Show when={props.showInput === true}>
        <div class={`flex items-center gap-1 border-t ${borderClass()} pt-2 select-none`}>
          <span class="text-[var(--brand)] font-bold shrink-0">{promptPrefix()}</span>
          <input 
            type="text" 
            value={inputVal()}
            onInput={(e) => setInputVal(e.currentTarget.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCommand()}
            class={`flex-1 bg-transparent border-none outline-none caret-[var(--brand)] text-[10px] font-mono ${ props.glass ? 'text-[rgba(255,255,255,0.9)] placeholder:text-[rgba(255,255,255,0.4)]' : 'text-[var(--text-primary)]' }`}
          />
        </div>
      </Show>
    </div>
  )
}
