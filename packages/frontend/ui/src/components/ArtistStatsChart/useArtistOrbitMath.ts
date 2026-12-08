import { onCleanup, createSignal, createMemo, onSettled, untrack } from '../../utils/solidCompat';
export function useArtistOrbitMath(props: {
  safeTracks: () => any[]
  containerWidth: () => number
  containerHeight: () => number
  mode?: () => 'artist' | 'track_frequency' | undefined
}) {
  const [scrollX, setScrollX] = createSignal(0)
  const [targetScrollX, setTargetScrollX] = createSignal(0)

  let isDragging = false
  let startX = 0
  let startScrollX = 0
  let lastX = 0
  let dragDist = 0
  let moveHistory: { x: number; time: number }[] = []
  let animFrameId: number | null = null

  const artistsData = createMemo(() => {
    const list = props.safeTracks()
    const isFrequencyMode = props.mode?.() === 'track_frequency'

    return untrack(() => {
      if (!list || list.length === 0) return []

      if (isFrequencyMode) {
        return list
          .map(t => {
            const count = Math.max(1, t.playCount || 1)
            const name = (t.title || '未知曲目').trim()
            const subText = (t.artist || '未知歌手').trim()
            return {
              id: t.id,
              name,
              subText,
              count,
              unit: '次',
              sampleTrack: t,
            }
          })
          .sort((a, b) => b.count - a.count)
          .slice(0, 20)
      }

      const map = new Map<string, { id?: string; name: string; count: number; unit: string; subText?: string; sampleTrack?: any }>()
      list.forEach(t => {
        if (!t) return
        const name = (t.artist || '未知歌手').trim()
        const existing = map.get(name) || { name, count: 0, unit: '首', sampleTrack: t }
        existing.count += 1
        const hasCover = (item: any) => Boolean(item && (item.coverUrl || item.cover || item.picUrl || item.cover_path || item.al?.picUrl));
        if (!hasCover(existing.sampleTrack) && hasCover(t)) {
          existing.sampleTrack = t;
        }
        map.set(name, existing);
      });

      return Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 15)
    })
  })

  const getMaxScroll = () => 0
  const getMinScroll = () => {
    const list = artistsData()
    if (list.length <= 1) return 0
    const w = props.containerWidth()
    const nodeSpacing = Math.max(90, Math.min(135, w / 3.8))
    return -(list.length - 1) * nodeSpacing
  }

  let isLooping = false

  const startLoop = () => {
    if (isLooping) return
    isLooping = true
    const loop = () => {
      if (!isLooping) return
      const cur = scrollX()
      let target = targetScrollX()
      const maxScroll = getMaxScroll()
      const minScroll = getMinScroll()

      if (!isDragging) {
        if (target > maxScroll) { target = maxScroll; setTargetScrollX(maxScroll) }
        else if (target < minScroll) { target = minScroll; setTargetScrollX(minScroll) }
      }

      const dist = target - cur
      if (Math.abs(dist) > 0.05) {
        setScrollX(cur + dist * 0.085)
        animFrameId = requestAnimationFrame(loop)
      } else {
        if (cur !== target) setScrollX(target)
        if (!isDragging) {
          isLooping = false
          animFrameId = null
          return
        }
        animFrameId = requestAnimationFrame(loop)
      }
    }
    animFrameId = requestAnimationFrame(loop)
  }

  const stopLoop = () => {
    isLooping = false
    if (animFrameId) {
      cancelAnimationFrame(animFrameId)
      animFrameId = null
    }
  }

  onSettled(() => {
    const handleGlobalPointerMove = (e: PointerEvent) => {
      if (!isDragging) return
      const now = performance.now()
      const dx = e.clientX - startX
      dragDist += Math.abs(e.clientX - lastX)
      lastX = e.clientX

      const maxScroll = getMaxScroll()
      const minScroll = getMinScroll()
      let next = startScrollX + dx

      if (next > maxScroll + 35) next = maxScroll + 35 + (next - (maxScroll + 35)) * 0.15
      else if (next < minScroll - 35) next = (minScroll - 35) + (next - (minScroll - 35)) * 0.15

      setTargetScrollX(next)
      startLoop()

      moveHistory.push({ x: e.clientX, time: now })
      while (moveHistory.length > 0 && now - moveHistory[0].time > 100) moveHistory.shift()
    }

    const handleGlobalPointerUp = () => {
      if (!isDragging) return
      isDragging = false
      const now = performance.now()
      while (moveHistory.length > 0 && now - moveHistory[0].time > 80) moveHistory.shift()

      if (moveHistory.length >= 2) {
        const first = moveHistory[0]
        const last = moveHistory[moveHistory.length - 1]
        const dt = last.time - first.time
        if (dt > 8 && now - last.time < 80) {
          const vx = (last.x - first.x) / dt
          if (Math.abs(vx) > 0.1) {
            const inertia = vx * 480
            const maxScroll = getMaxScroll()
            const minScroll = getMinScroll()
            let next = targetScrollX() + inertia
            if (next > maxScroll + 35) next = maxScroll + 35
            if (next < minScroll - 35) next = minScroll - 35
            setTargetScrollX(next)
            startLoop()
          }
        }
      }
    }

    window.addEventListener('pointermove', handleGlobalPointerMove)
    window.addEventListener('pointerup', handleGlobalPointerUp)
    window.addEventListener('pointercancel', handleGlobalPointerUp)

    return () => {
      stopLoop()
      window.removeEventListener('pointermove', handleGlobalPointerMove)
      window.removeEventListener('pointerup', handleGlobalPointerUp)
      window.removeEventListener('pointercancel', handleGlobalPointerUp)
    }
  })

  const handlePointerDown = (e: PointerEvent) => {
    isDragging = true
    startX = e.clientX
    lastX = e.clientX
    startScrollX = scrollX()
    setTargetScrollX(startScrollX)
    dragDist = 0
    moveHistory = [{ x: e.clientX, time: performance.now() }]
    startLoop()
  }

  const handleWheel = (e: WheelEvent) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    const absDelta = Math.abs(delta)
    const speedFactor = Math.min(1.8 + absDelta * 0.02, 7.5)
    const amount = -delta * speedFactor

    const maxScroll = getMaxScroll()
    const minScroll = getMinScroll()
    let next = targetScrollX() + amount
    if (next > maxScroll + 35) next = maxScroll + 35
    if (next < minScroll - 35) next = minScroll - 35
    setTargetScrollX(next)
    startLoop()
  }

  const centerY = () => props.containerHeight() / 2
  const computeWaveY = (x: number) => {
    const w = Math.max(1, props.containerWidth())
    const cy = centerY()
    const h = props.containerHeight()
    const amp1 = h <= 135 ? 14 : 22
    const amp2 = h <= 135 ? 4 : 6
    const normX = x / w
    return cy + amp1 * Math.sin(normX * Math.PI * 2.2) + amp2 * Math.cos(normX * Math.PI * 4.4)
  }

  const curvePathD = createMemo(() => {
    const w = props.containerWidth()
    if (w <= 0) return ''

    const steps = 60
    const points: { x: number; y: number }[] = []
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * w
      const y = computeWaveY(x)
      points.push({ x, y })
    }

    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]
      const curr = points[i]
      const cpX = (prev.x + curr.x) / 2
      const cpY = (prev.y + curr.y) / 2
      d += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)}, ${cpX.toFixed(1)} ${cpY.toFixed(1)}`
    }
    return d
  })

  const orbitNodes = createMemo(() => {
    const list = artistsData()
    if (list.length === 0) return []

    const w = props.containerWidth()
    const nodeSpacing = Math.max(90, Math.min(135, w / 3.8))

    const nodes = list.map((item, index) => {
      const x = w / 2 + index * nodeSpacing + scrollX()
      const y = computeWaveY(x)

      const centerDist = Math.abs(x - w / 2) / (w / 2)
      const scale = Math.max(0.68, 1.10 - centerDist * 0.35)
      const discSize = Math.round(48 * scale)
      const zIndex = Math.round(50 - centerDist * 20)
      const isCenter = Math.abs(x - w / 2) < nodeSpacing / 2
      const rollAngle = (x / Math.max(12, discSize * 0.45)) * 57.2958
      const isVisible = x >= -120 && x <= w + 120

      return {
        ...item,
        x,
        y,
        scale,
        discSize,
        rollAngle,
        opacity: isVisible ? 1 : 0,
        zIndex,
        isCenter,
        isFront: true,
      }
    })

    return nodes.sort((a, b) => a.zIndex - b.zIndex)
  })

  return {
    artistsData,
    curvePathD,
    orbitNodes,
    handlePointerDown,
    handleWheel,
    getDragDist: () => dragDist,
  }
}
