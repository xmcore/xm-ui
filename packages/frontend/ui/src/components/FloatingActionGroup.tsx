import { For, Show, JSX, createMemo } from '../utils/solidCompat';
export interface FloatingActionItem {
  id: string
  icon: string | JSX.Element
  onClick: () => void
  loading?: boolean
  loadingText?: string
  tooltip?: string
  bgColor?: string
  loadingBgColor?: string
  color?: string
  hidden?: boolean
}

export interface FloatingActionGroupProps {
  actions: FloatingActionItem[]
  bottom?: string
  right?: string
  gap?: string
}

export const FloatingActionGroup = (props: FloatingActionGroupProps) => {
  const visibleActions = createMemo(() => (props.actions || []).filter(a => !a?.hidden))

  return (
    <div
      style={{
        position: 'fixed',
        bottom: props.bottom || '24px',
        right: props.right || '24px',
        display: 'flex',
        "flex-direction": 'column',
        gap: props.gap || '16px',
        "z-index": 9999,
      }}
    >
      <For keyed={false} each={visibleActions()}>
        {(item) => {
          const isLoading = createMemo(() => !!item().loading);
          return (
            <div
              onClick={() => !isLoading() && item().onClick()}
              title={item().tooltip}
              style={{
                width: isLoading() && item().loadingText ? 'auto' : '48px',
                "min-width": '48px',
                height: '48px',
                "border-radius": '24px',
                background: isLoading() ? (item().loadingBgColor || '#faad14') : (item().bgColor || 'var(--brand, #07c160)'),
                color: item().color || 'white',
                display: 'flex',
                "align-items": 'center',
                "justify-content": 'center',
                "box-shadow": 'none',
                border: '1px solid rgba(255,255,255,0.1)',
                cursor: isLoading() ? 'wait' : 'pointer',
                transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                "user-select": "none",
                "-webkit-user-select": "none",
                opacity: 0.9,
                padding: isLoading() && item().loadingText ? '0 16px' : '0'
              }}
              onMouseEnter={(e: any) => { e.currentTarget.style.opacity = '1' }}
              onMouseLeave={(e: any) => { e.currentTarget.style.opacity = '0.9' }}
            >
              <Show when={!isLoading()}>
                {typeof item().icon === 'string' ? <div class={`${item().icon} text-2xl`} /> : item().icon}
              </Show>
              
              <Show when={isLoading()}>
                <div class="flex items-center gap-1.5 font-mono">
                  <div class="i-carbon-circle-dash animate-spin text-lg" />
                  <Show when={item().loadingText}>
                    <span class="text-xs font-bold whitespace-nowrap">{item().loadingText}</span>
                  </Show>
                </div>
              </Show>
            </div>
          );
        }}
      </For>
    </div>
  )
}
