/**
 * 同心圆轨道底：玻璃扇环贴住圆线，圆线随背景换墨。
 * 远控法宝参数与长按功能提示共用这一层。
 */
import { type JSX } from '../../utils/solidCompat'
import { OrbitRingInk } from '../fx/RemoteArtifacts/orbitRingInk'
import { onRingStyle, sectorPath, type OrbitSector } from './geometry'

export function RadialOrbitGlass(props: { rings?: readonly number[]; sectors?: readonly OrbitSector[]; spin?: boolean }) {
  const svg = () =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${(props.sectors || [])
      .map((s) => `<path fill="white" d="${sectorPath(s.outer, s.inner, s.from, s.sweep)}"/>`)
      .join('')}</svg>`
  const mask = () => `url("data:image/svg+xml,${encodeURIComponent(svg())}")`
  return (
    <>
      <div
        class="pointer-events-none absolute inset-0 z-0 bg-[rgba(255,255,255,0.52)] backdrop-blur-md backdrop-saturate-150"
        style={{
          'mask-image': mask(),
          '-webkit-mask-image': mask(),
          'mask-repeat': 'no-repeat',
          'mask-size': '100% 100%',
          '-webkit-mask-repeat': 'no-repeat',
          '-webkit-mask-size': '100% 100%',
        }}
      />
      <div
        class="pointer-events-none absolute inset-0 z-[1]"
        style={{ animation: props.spin ? 'xm-orbit-spin 28s linear infinite' : undefined }}
      >
        <OrbitRingInk rings={props.rings || []} />
      </div>
    </>
  )
}

export function RadialArcNode(props: { angle: number; diameter: number; children: JSX.Element; inert?: boolean }) {
  return (
    <div
      data-detach-toolbar={props.inert ? undefined : ''}
      class={['absolute z-[2] whitespace-nowrap', props.inert ? 'pointer-events-none' : 'pointer-events-auto']}
      style={onRingStyle(props.angle, props.diameter)}
    >
      {props.children}
    </div>
  )
}
