/**
 * 移动控制端横屏沉浸：会话接通 + landscape 时压缩顶栏干扰
 */
import { createSignal, onSettled } from 'solid-js'
import { useMobile } from '@xmcore/utils'

export function useRemoteMobileImmersive(sessionActive: () => boolean) {
  const mobile = useMobile()
  const [landscape, setLandscape] = createSignal(false)

  onSettled(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(orientation: landscape)')
    const sync = () => setLandscape(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  })

  const immersive = () => mobile() && landscape() && sessionActive()

  const onEdgeTouchStart = (e: TouchEvent) => {
    if (!immersive()) return
    const x = e.touches[0]?.clientX ?? 0
    if (x < 24) e.preventDefault()
  }

  return { immersive, landscape, onEdgeTouchStart }
}