import { createSignal, createMemo, For } from '../utils/solidCompat';
export interface GestureLockProps {
  onGestureComplete?: (pattern: number[]) => void
  class?: string
  width?: number
}

export function GestureLock(props: GestureLockProps) {
  const [selectedPoints, setSelectedPoints] = createSignal<number[]>([])
  const [linePath, setLinePath] = createSignal<string>('')
  const [status, setStatus] = createSignal<'idle' | 'success' | 'error'>('idle')
  
  let containerRef: HTMLDivElement | undefined
  let isDrawing = false

  const points = createMemo(() => {
    const w = props.width || 180
    const margin = 20
    const step = (w - margin * 2) / 2
    const tempPoints = []
    
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        tempPoints.push({
          id: row * 3 + col + 1,
          x: margin + col * step,
          y: margin + row * step
        })
      }
    }
    return tempPoints
  })

  const getDistance = (x1: number, y1: number, x2: number, y2: number) => {
    return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
  }

  const handlePointerDown = (e: PointerEvent) => {
    if (!containerRef) return
    const rect = containerRef.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    for (const point of points()) {
      const dist = getDistance(mouseX, mouseY, point.x, point.y)
      if (dist < 20) {
        isDrawing = true
        setStatus('idle')
        setSelectedPoints([point.id])
        setLinePath(`M ${point.x} ${point.y}`)
        
        try {
          containerRef.setPointerCapture(e.pointerId)
        } catch (err) {
          // ignore pointer capture error if unsupported
        }
        break
      }
    }
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!isDrawing || !containerRef) return
    const rect = containerRef.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    for (const point of points()) {
      if (!selectedPoints().includes(point.id)) {
        const dist = getDistance(mouseX, mouseY, point.x, point.y)
        if (dist < 20) {
          setSelectedPoints(prev => [...prev, point.id])
          break
        }
      }
    }

    let path = ''
    selectedPoints().forEach((pid, index) => {
      const pt = points().find(p => p.id === pid)!
      if (index === 0) {
        path += `M ${pt.x} ${pt.y}`
      } else {
        path += ` L ${pt.x} ${pt.y}`
      }
    })
    
    if (selectedPoints().length > 0) {
      path += ` L ${mouseX} ${mouseY}`
    }
    setLinePath(path)
  }

  const handlePointerUp = (e: PointerEvent) => {
    if (!isDrawing) return
    isDrawing = false
    
    if (containerRef) {
      try {
        containerRef.releasePointerCapture(e.pointerId)
      } catch (err) {
        // ignore
      }
    }
    
    if (selectedPoints().length >= 4) {
      setStatus('success')
      props.onGestureComplete?.(selectedPoints())
    } else {
      setStatus('error')
    }

    setTimeout(() => {
      setSelectedPoints([])
      setLinePath('')
      setStatus('idle')
    }, 1200)
  }

  const getStatusColor = () => {
    if (status() === 'success') return 'stroke-emerald-500'
    if (status() === 'error') return 'stroke-red-500'
    return 'stroke-[var(--brand,#2f7ef6)]'
  }

  const getPointColor = (pid: number) => {
    if (selectedPoints().includes(pid)) {
      if (status() === 'success') return 'border-emerald-500 bg-[rgba(16,185,129,0.1)] '
      if (status() === 'error') return 'border-red-500 bg-[rgba(239,68,68,0.1)] '
      return 'border-[var(--brand)] bg-[var(--brand-10)]  shadow-[0_0_8px_var(--brand-glow)]'
    }
    return 'border-slate-200  bg-white '
  }

  return (
    <div 
      ref={containerRef}
      class={`relative select-none touch-none bg-slate-50 border border-slate-200 rounded-2xl flex flex-col items-center justify-center ${props.class || ''}`}
      style={{ width: `${props.width || 180}px`, height: `${props.width || 180}px` }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <svg 
        class="absolute inset-0 w-full h-full pointer-events-none"
      >
        <path 
          d={linePath()} 
          fill="none" 
          class={`transition-colors duration-150 ${getStatusColor()}`} 
          stroke-width="3" 
          stroke-linecap="round" 
          stroke-linejoin="round"
        />
      </svg>

      <For keyed={false} each={points()}>
        {(pt) => (
          <div 
            class={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center pointer-events-none ${getPointColor(pt().id)}`}
            style={{
              position: 'absolute',
              left: `${pt().x}px`,
              top: `${pt().y}px`,
              transform: 'translate(-50%, -50%)'
            }}
          >
            <div 
              class={`w-1.5 h-1.5 rounded-full transition-transform ${ selectedPoints().includes(pt().id) ? (status() === 'success' ? 'bg-emerald-500 scale-125' : status() === 'error' ? 'bg-red-500 scale-125' : 'bg-[var(--brand)] scale-125') : 'bg-slate-400 ' }`}
            />
          </div>
        )}
      </For>
    </div>
  )
}
