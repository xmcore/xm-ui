import { onSettled, createSignal, Show } from 'solid-js'

export interface TopologyMeshProps {
  /** 集群网络自定义标题/数据中心名 */
  text?: string
}

interface MeshNode {
  id: string
  name: string
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
}

interface MeshPacket {
  fromIndex: number
  toIndex: number
  progress: number // 0 ~ 1
  speed: number
}

const NODE_NAMES = [
  '接口网关',
  '认证中心',
  '智能节点',
  '任务调度',
  '对象存储',
  '主数据库',
  '缓存集群',
  '哨兵总线',
  '消息队列',
  '审计日志',
]

function resolveBrandTokens(el: HTMLElement): { brand: string; rgb: string } {
  const cs = getComputedStyle(el)
  const brand = cs.getPropertyValue('--brand').trim() || '#2f7ef6'
  const rgb = cs.getPropertyValue('--brand-rgb').trim() || '47, 126, 246'
  return { brand, rgb }
}

export function TopologyMesh(props: TopologyMeshProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let animId: number | null = null
  const [trafficRate, setTrafficRate] = createSignal('4.82 M/s')
  const [activeNodes] = createSignal(10)

  onSettled(() => {
    if (!canvasRef || typeof window === 'undefined') return
    const canvas = canvasRef
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth)
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight)

    const { brand, rgb } = resolveBrandTokens(canvas)
    const nodes: MeshNode[] = NODE_NAMES.map((name, i) => {
      const angle = (i / NODE_NAMES.length) * Math.PI * 2
      const dist = Math.min(width, height) * 0.3
      const alpha = (0.65 + (i % 4) * 0.1).toFixed(2)
      return {
        id: `node-${i}`,
        name,
        x: width / 2 + Math.cos(angle) * dist + (Math.random() - 0.5) * 40,
        y: height / 2 + Math.sin(angle) * dist + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: 5.5,
        color: i % 3 === 0 ? brand : `rgba(${rgb}, ${alpha})`,
      }
    })

    const packets: MeshPacket[] = Array.from({ length: 16 }, () => {
      const fromIndex = Math.floor(Math.random() * nodes.length)
      let toIndex = Math.floor(Math.random() * nodes.length)
      while (toIndex === fromIndex) toIndex = Math.floor(Math.random() * nodes.length)
      return {
        fromIndex,
        toIndex,
        progress: Math.random(),
        speed: 0.008 + Math.random() * 0.012,
      }
    })

    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    const draw = () => {
      animId = requestAnimationFrame(draw)

      ctx.fillStyle = 'rgba(248, 250, 252, 0.35)'
      ctx.fillRect(0, 0, width, height)

      for (const n of nodes) {
        n.x += n.vx
        n.y += n.vy
        if (n.x < 40 || n.x > width - 40) n.vx *= -1
        if (n.y < 50 || n.y > height - 30) n.vy *= -1
      }

      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < Math.min(width, height) * 0.45) {
            const alpha = (1 - dist / (Math.min(width, height) * 0.45)) * 0.42
            ctx.strokeStyle = `rgba(${rgb}, ${alpha})`
            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)
            ctx.stroke()
          }
        }
      }

      for (const p of packets) {
        p.progress += p.speed
        if (p.progress >= 1) {
          p.progress = 0
          p.fromIndex = Math.floor(Math.random() * nodes.length)
          p.toIndex = Math.floor(Math.random() * nodes.length)
          while (p.toIndex === p.fromIndex) p.toIndex = Math.floor(Math.random() * nodes.length)
        }

        const f = nodes[p.fromIndex]
        const t = nodes[p.toIndex]
        const px = f.x + (t.x - f.x) * p.progress
        const py = f.y + (t.y - f.y) * p.progress

        ctx.beginPath()
        ctx.arc(px, py, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = brand
        ctx.fill()
      }

      for (const n of nodes) {
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2)
        ctx.fillStyle = n.color
        ctx.fill()

        ctx.beginPath()
        ctx.arc(n.x, n.y, n.radius + 3.5, 0, Math.PI * 2)
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'
        ctx.stroke()

        ctx.font = '10px sans-serif'
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
        ctx.fillText(n.name, n.x - 20, n.y + 17)
      }
    }

    animId = requestAnimationFrame(draw)

    const trafficTimer = setInterval(() => {
      const val = (4.5 + Math.random() * 0.8).toFixed(2)
      setTrafficRate(`${val} M/s`)
    }, 1500)

    return () => {
      if (animId) cancelAnimationFrame(animId)
      clearInterval(trafficTimer)
      window.removeEventListener('resize', handleResize)
    }
  })

  return (
    <div class="relative w-full h-full bg-[#f8fafc] overflow-hidden select-none font-mono text-slate-700">
      <canvas ref={canvasRef} class="absolute inset-0 w-full h-full block" />

      {/* 顶部网络中枢标题栏 */}
      <div class="absolute top-0 left-0 right-0 px-3 py-2 flex flex-wrap items-center justify-between gap-2 pointer-events-none z-10 border-b border-slate-200 bg-white">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-[var(--brand)] animate-ping shrink-0" />
          <span class="font-bold tracking-wide text-slate-800 text-xs sm:text-sm whitespace-nowrap">
            分布式服务拓扑网络 v3.1
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
          <span class="whitespace-nowrap">在线节点：<strong class="text-slate-900">{activeNodes()} 个</strong></span>
          <span class="whitespace-nowrap">入口流量：<strong class="text-[var(--brand)]">{trafficRate()}</strong></span>
          <span class="px-2 py-0.5 rounded bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.25)] text-[var(--brand)] whitespace-nowrap font-medium">
            集群已同步
          </span>
        </div>
      </div>

      {/* 底部自定义集群标语 */}
      <Show when={props.text}>
        <div class="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm pointer-events-none z-10 text-center">
          <p class="text-xs font-mono text-[var(--brand)] tracking-wide">
            集群网络：<strong class="text-slate-900">{props.text}</strong>
          </p>
        </div>
      </Show>
    </div>
  )
}
