import { createSignal, For, Show } from '../utils/solidCompat';
import { Card } from './Card';
import { Button } from './Button';
import { Input } from './Input';
import { toast } from './Toast';
import { writeSystemClipboardText } from '@xmcore/utils'
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface ChatConversationProps {
  initialMessages?: ChatMessage[]
  onSendMessage?: (msg: string) => void
  placeholder?: string
  class?: string
}

export function ChatConversation(props: ChatConversationProps) {
  const [messages, setMessages] = createSignal<ChatMessage[]>(props.initialMessages || [
    { id: '1', role: 'assistant', content: '您好！我是星码企业级 AI 智能数字员工。请问有什么我可以帮您的？', timestamp: '23:30' }
  ])
  const [inputVal, setInputVal] = createSignal('')
  const [isTyping, setIsTyping] = createSignal(false)

  const handleSend = () => {
    const text = inputVal().trim()
    if (!text) return
    
    // Add user message
    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setMessages(prev => [...prev, userMsg])
    setInputVal('')
    
    // Simulate AI response
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
      const aiReply: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        role: 'assistant',
        content: `已收到您的指令：『${text}』。正在通过底层大模型检索安全数据和组件库标准配置。已成功为您的页面应用新微光玻璃态风格！`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
      setMessages(prev => [...prev, aiReply])
    }, 1500)

    props.onSendMessage?.(text)
  }

  const handleCopy = (content: string) => {
      writeSystemClipboardText(content).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') }).then(() => {
        toast.success('已复制回复内容到剪贴板')
      })
    
  }

  return (
    <Card variant="glass" noPadding class={`w-full ${props.class || ''}`}>
      <div class="h-[320px] p-4 flex flex-col">
      {/* Messages area */}
      <div class="flex-1 overflow-y-auto space-y-3.5 pr-1 mb-3 text-left">
        <For keyed={false} each={messages()}>
          {(msg) => (
            <div class={`flex items-start gap-2.5 ${msg().role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div 
                class={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 select-none ${ msg().role === 'user' ? 'bg-[var(--brand)] text-white shadow-[0_0_8px_var(--brand-glow)]' : 'bg-slate-100 border border-slate-200 text-[var(--text-secondary)]' }`}
              >
                {msg().role === 'user' ? 'U' : 'AI'}
              </div>

              <div class="flex flex-col gap-1 max-w-[80%]">
                <div 
                  class={`px-3 py-2 rounded-2xl text-[11px] leading-relaxed relative group ${ msg().role === 'user' ? 'bg-[var(--brand)] text-white' : 'bg-slate-50 border border-[var(--border)] text-[var(--text-secondary)]' }`}
                >
                  <p class="whitespace-pre-wrap select-text">{msg().content}</p>
                  
                  {/* Actions overlay for assistant */}
                  <Show when={msg().role === 'assistant'}>
                    <div class="absolute bottom-1 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 bg-[rgba(0,0,0,0.6)] px-1.5 py-0.5 rounded-lg border border-[rgba(255,255,255,0.1)]">
                      <button 
                        onClick={() => handleCopy(msg().content)}
                        class="text-[9px] text-gray-400 hover:text-white cursor-pointer"
                        title="复制"
                      >
                        <span class="i-carbon-copy" />
                      </button>
                    </div>
                  </Show>
                </div>
                <span class={`text-[9px] text-[var(--text-muted)] self-start px-1 ${msg().role === 'user' ? 'self-end' : ''}`}>
                  {msg().timestamp}
                </span>
              </div>
            </div>
          )}
        </For>

        {/* Typing mock indicator */}
        <Show when={isTyping()}>
          <div class="flex items-start gap-2.5">
            <div class="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-[var(--text-secondary)] shrink-0">
              AI
            </div>
            <div class="bg-slate-50 border border-[var(--border)] px-3 py-2 rounded-2xl text-[11px] flex items-center gap-1 text-[var(--text-muted)]">
              <span>正在分析并撰写中</span>
              <span class="animate-bounce font-bold">.</span>
              <span class="animate-bounce font-bold" style="animation-delay: 0.2s;">.</span>
              <span class="animate-bounce font-bold" style="animation-delay: 0.4s;">.</span>
            </div>
          </div>
        </Show>
      </div>

      {/* Input row */}
      <div class="flex items-center gap-2 border-t border-[var(--border)] pt-3">
        <Input 
          placeholder={props.placeholder || '与 AI 数字员工开始对话...'}
          value={inputVal()}
          onInput={(e) => setInputVal(e.currentTarget.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          size="sm"
          class="flex-1"
        />
        <Button 
          onClick={handleSend} 
          variant="primary" 
          size="sm" 
          class="font-600 px-3.5 !h-[32px] rounded-lg shrink-0"
        >
          发送
        </Button>
      </div>
      </div>
    </Card>
  )
}
