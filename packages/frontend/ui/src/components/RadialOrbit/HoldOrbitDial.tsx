/**
 * 长按功能圈：圆心是被按住的元素。一项绕满整圈，多项从内到外分开。
 */
import { For, createEffect, createSignal, onSettled, render } from '../../utils/solidCompat'
import { layoutHoldOrbit } from './geometry'
import { RadialArcNode, RadialOrbitGlass } from './RadialOrbitGlass'

export interface HoldOrbitAction {
  holdMs: number
  label: string
}

function seconds(ms: number) {
  const sec = Math.round(ms / 100) / 10
  if (!Number.isFinite(sec) || sec <= 0) return '0.4'
  return Number.isInteger(sec) ? String(sec) : sec.toFixed(1)
}

function arcProgress(elapsed: number, holdMs: number) {
  if (holdMs <= 0) return 1
  return Math.max(0, Math.min(1, elapsed / holdMs))
}

function dash(diameter: number, sweep: number, progress: number) {
  const circ = 2 * Math.PI * (diameter / 2)
  const shown = circ * (sweep / 360) * progress
  return { shown, circ }
}

function HoldOrbitSweeps(props: { actions: HoldOrbitAction[]; elapsed: () => number }) {
  const nodes: SVGCircleElement[] = []
  createEffect(
    () =>
      props.actions.map((action, index) => {
        const slot = layoutHoldOrbit(props.actions.length).slots[index]
        const progress = arcProgress(props.elapsed(), action.holdMs)
        const mark = dash(slot.diameter, slot.sector.sweep, progress)
        return { r: slot.diameter / 2, dash: `${mark.shown} ${mark.circ}`, rot: slot.sector.from }
      }),
    (marks) => {
      marks.forEach((mark, index) => {
        const node = nodes[index]
        if (!node) return
        node.setAttribute('r', String(mark.r))
        node.setAttribute('stroke-dasharray', mark.dash)
        node.setAttribute('transform', `rotate(${mark.rot} 50 50)`)
      })
    },
  )
  return (
    <g>
      {props.actions.map((_, index) => (
        <circle
          ref={(el) => {
            nodes[index] = el
          }}
          cx="50"
          cy="50"
          fill="none"
          stroke="var(--brand)"
          stroke-width="2.4"
          stroke-linecap="round"
        />
      ))}
    </g>
  )
}

export function HoldOrbitDial(props: { actions: HoldOrbitAction[]; leadMs?: number; loop?: boolean }) {
  const [elapsed, setElapsed] = createSignal(props.leadMs ?? 0)
  const laid = () => layoutHoldOrbit(props.actions.length)
  const maxHoldMs = () => Math.max(400, ...props.actions.map((a) => a.holdMs || 400))

  onSettled(() => {
    const t0 = performance.now() - (props.leadMs ?? 0)
    let frame = 0
    const tick = (now: number) => {
      const raw = now - t0
      if (props.loop) {
        const cycle = maxHoldMs() + 900
        setElapsed(raw % cycle)
      } else {
        setElapsed(raw)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  })

  return (
    <div
      class="xm-hold-orbit-dial pointer-events-none relative h-full w-full flex items-center justify-center"
      style={{ 'container-type': 'size' }}
      role="status"
    >
      <div
        class="relative shrink-0"
        style={{ width: '100cqmin', height: '100cqmin' }}
      >
        <style>{`
          @keyframes xm-orbit-spin { to { transform: rotate(360deg); } }
          @keyframes xm-orbit-in {
            from { opacity: 0; transform: scale(0.82); }
            to { opacity: 1; transform: scale(1); }
          }
          .xm-hold-orbit-dial { animation: xm-orbit-in 280ms cubic-bezier(.2,.8,.2,1) both; transform-origin: center; }
          .xm-hold-orbit-dial, .xm-hold-orbit-dial * { pointer-events: none !important; }
        `}</style>
        <RadialOrbitGlass rings={laid().rings} sectors={laid().slots.map((s) => s.sector)} spin />
        <svg class="pointer-events-none absolute inset-0 z-[1] h-full w-full" viewBox="0 0 100 100">
          <HoldOrbitSweeps actions={props.actions} elapsed={elapsed} />
        </svg>
        <span class="absolute left-1/2 top-1/2 z-[2] h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--brand)] shadow-[0_0_0_4px_rgba(var(--brand-rgb,47,126,246),0.18)]" />
        <For each={props.actions} keyed={false}>
          {(action, index) => {
            const slot = () => layoutHoldOrbit(props.actions.length).slots[index]
            const done = () => arcProgress(elapsed(), action().holdMs) >= 1
            return (
              <RadialArcNode inert angle={slot().angle} diameter={slot().diameter}>
                <span class="flex flex-col items-center rounded-full border border-[rgba(226,232,240,0.8)] bg-[rgba(255,255,255,0.95)] px-2.5 py-0.5 leading-tight shadow-[0_4px_12px_rgba(15,23,42,0.1)]">
                  <span
                    class={[
                      'text-[11px] font-bold tabular-nums',
                      { 'text-[var(--brand)]': done(), 'text-slate-700': !done() },
                    ]}
                  >
                    {seconds(action().holdMs)} 秒
                  </span>
                  <span
                    class={[
                      'text-[11px] font-semibold',
                      { 'text-[var(--brand)]': done(), 'text-slate-600': !done() },
                    ]}
                  >
                    {action().label}
                  </span>
                </span>
              </RadialArcNode>
            )
          }}
        </For>
      </div>
    </div>
  )
}

export interface HoldOrbitHandle {
  move(x: number, y: number): void
  hide(): void
}

/** 挂到调用方给出的中心点。`leadMs` 补上出现前已经按住的时间，进度和真实长按对齐。 */
export function mountHoldOrbitDial(actions: HoldOrbitAction[], leadMs = 0): HoldOrbitHandle {
  const host = document.createElement('div')
  host.style.position = 'fixed'
  host.style.zIndex = '1200'
  host.style.pointerEvents = 'none'
  host.style.width = actions.length > 1 ? '340px' : '300px'
  host.style.height = host.style.width
  document.body.appendChild(host)
  const dispose = render(() => <HoldOrbitDial actions={actions} leadMs={leadMs} />, host)
  return {
    move(x, y) {
      host.style.left = `${x}px`
      host.style.top = `${y}px`
      host.style.transform = 'translate(-50%, -50%)'
    },
    hide() {
      dispose()
      host.remove()
    },
  }
}
