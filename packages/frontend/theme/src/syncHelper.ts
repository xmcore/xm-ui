interface SyncConfig {
  applyBrandColorCss: (color: string) => void;
  getColorChannel: () => BroadcastChannel | null;
}

export function setupThemeSync(config: SyncConfig): () => void {
  const { applyBrandColorCss, getColorChannel } = config

  // 1. DOM 恒定锁定为纯净浅色
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', 'light')
    document.documentElement.classList.remove('dark')
    document.documentElement.classList.add('light')
  }

  const cleanups: Array<() => void> = []

  // 2. 实时品牌色 BroadcastChannel 监听同步
  const colorCh = getColorChannel()
  if (colorCh) {
    const onBroadcastColor = (e: MessageEvent) => {
      if (e.data?.type === 'xm-brand-color-change' && e.data.color) {
        applyBrandColorCss(e.data.color)
      }
    }
    colorCh.addEventListener('message', onBroadcastColor)
    cleanups.push(() => colorCh.removeEventListener('message', onBroadcastColor))
  }

  // 3. Tauri 跨窗口品牌色监听
  if (typeof window !== 'undefined' && ((window as any).__TAURI__ || (window as any).__TAURI_INTERNALS__)) {
    let unlistenColorFn: (() => void) | null = null
    cleanups.push(() => {
      if (unlistenColorFn) unlistenColorFn()
    })

    import('@tauri-apps/api/event').then(({ listen }) => {
      listen<{ color: string }>('xm-brand-color-change', (event) => {
        const incoming = event.payload.color
        if (incoming) {
          applyBrandColorCss(incoming)
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('xm-brand-color', incoming)
          }
        }
      }).then((unsub) => {
        unlistenColorFn = unsub
      }).catch(() => {})
    }).catch(() => {})
  }

  return () => {
    cleanups.forEach(fn => fn())
  }
}
