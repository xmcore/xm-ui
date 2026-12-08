import { onCleanup, createSignal, createMemo, onSettled, Show, For } from '../utils/solidCompat';
/**
 * LangSwitcher — 语言切换下拉组件
 * 只有一个国家组时自动展开所有子语言，无需二次点击
 */

export interface LangEntry {
  code: string
  cc: string
  name: string
  subs?: Array<{ code: string; name: string }>
}

export interface LangSwitcherProps {
  languages?: LangEntry[]
  currentLang?: () => string
  currentLangCC?: () => string
  currentLangName?: () => string
  onSelect?: (code: string) => void
  isLangActive?: (lang: LangEntry) => boolean
  variant?: 'navbar' | 'panel'
}

export function LangSwitcher(props: LangSwitcherProps) {
  const [open, setOpen] = createSignal(false)
  let ref: HTMLDivElement | undefined

  const handleClickOutside = (e: MouseEvent) => {
    if (ref && !ref.contains(e.target as Node)) setOpen(false)
  }
  onSettled(() => document.addEventListener('click', handleClickOutside))
  onCleanup(() => document.removeEventListener('click', handleClickOutside))

  // 只有一个国家组时，直接展开所有子语言
  const isSingleCountry = () => (props.languages || []).length === 1
  const allSubLangs = () => {
    const langs = props.languages || []
    if (isSingleCountry() && langs[0]?.subs) {
      return langs[0].subs
    }
    return null
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        class="w-xm-lang-trigger"
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'flex',
          'align-items': 'center',
          gap: '8px',
          padding: '6px 14px',
          'border-radius': '8px',
          'font-size': '13px',
          color: 'rgba(255,255,255,0.85)',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.12)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        <Show when={props.currentLangCC}>
          <img
            src={`https://flagcdn.com/20x15/${props.currentLangCC!()}.png`}
            width="20" height="15" alt=""
            style={{ 'border-radius': '2px' }}
          />
        </Show>
        <span>{props.currentLangName?.() || '中文'}</span>
        <svg
          width="10" height="10" viewBox="0 0 10 10" fill="none"
          style={{
            transition: 'transform 0.2s ease',
            transform: open() ? 'rotate(180deg)' : 'rotate(0deg)',
            opacity: '0.6',
          }}
        >
          <path d="M2 4L5 7L8 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>

      <Show when={open()}>
        <div
          class="w-xm-lang-dropdown"
          style={{
            position: 'absolute',
            right: '0',
            'margin-top': '8px',
            'min-width': '180px',
            'max-height': '400px',
            'overflow-y': 'auto',
            background: 'rgba(8, 12, 20, 0.92)',
            'backdrop-filter': 'blur(24px)',
            '-webkit-backdrop-filter': 'blur(24px)',
            border: '1px solid rgba(255,255,255,0.1)',
            'border-radius': '12px',
            'box-shadow': '0 12px 48px rgba(0,0,0,0.7)',
            'z-index': '999',
            padding: '6px',
          }}
        >
          {/* 单国家模式：直接展示所有子语言 */}
          <Show when={allSubLangs()}>
            <For keyed={false} each={allSubLangs()!}>
              {(sub) => {
                const isActive = createMemo(() => props.currentLang?.() === sub().code);
                return (
                  <button
                    onClick={() => {
                      props.onSelect?.(sub().code)
                      setOpen(false)
                    }}
                    style={{
                      display: 'flex',
                      'align-items': 'center',
                      gap: '10px',
                      width: '100%',
                      padding: '9px 12px',
                      border: 'none',
                      'border-radius': '8px',
                      'font-size': '13px',
                      color: isActive() ? '#ffffff' : 'rgba(255,255,255,0.6)',
                      background: isActive() ? 'rgba(255,255,255,0.1)' : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      'text-align': 'left',
                      'font-weight': isActive() ? '600' : '400',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive()) {
                        (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'
                        ;(e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.9)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive()) {
                        (e.currentTarget as HTMLElement).style.background = 'transparent'
                        ;(e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.6)'
                      }
                    }}
                  >
                    <Show when={isActive()}>
                      <span style={{ 'font-size': '8px', color: 'rgba(255,255,255,0.5)' }}>●</span>
                    </Show>
                    <span>{sub().name}</span>
                  </button>
                )
              }}
            </For>
          </Show>

          {/* 多国家模式：按国家分组 */}
          <Show when={!allSubLangs()}>
            <For keyed={false} each={props.languages || []}>
              {(lang) => {
                const isActive = createMemo(() => props.isLangActive?.(lang));
                return (
                  <button
                    onClick={() => {
                      props.onSelect?.(lang().code)
                      setOpen(false)
                    }}
                    style={{
                      display: 'flex',
                      'align-items': 'center',
                      gap: '10px',
                      width: '100%',
                      padding: '9px 12px',
                      border: 'none',
                      'border-radius': '8px',
                      'font-size': '13px',
                      color: isActive() ? '#ffffff' : 'rgba(255,255,255,0.6)',
                      background: isActive() ? 'rgba(255,255,255,0.1)' : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      'text-align': 'left',
                      'font-weight': isActive() ? '600' : '400',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive()) {
                        (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'
                        ;(e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.9)'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive()) {
                        (e.currentTarget as HTMLElement).style.background = 'transparent'
                        ;(e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.6)'
                      }
                    }}
                  >
                    <img
                      src={`https://flagcdn.com/20x15/${lang().cc}.png`}
                      width="20" height="15" alt=""
                      style={{ 'border-radius': '2px', 'flex-shrink': '0' }}
                    />
                    <span>{lang().name}</span>
                  </button>
                )
              }}
            </For>
          </Show>
        </div>
      </Show>
    </div>
  )
}
