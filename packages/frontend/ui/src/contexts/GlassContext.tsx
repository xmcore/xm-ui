import { useContext, createContext, createSignal, JSX, Accessor } from '../utils/solidCompat';
/**
 * 表面模式。产品只在根上声明一次，原子组件用 useGlass() 跟随。
 * 最近一层 GlassProvider 优先于文档根；没有 Provider 时读 documentElement.dataset.xmSurface。
 * 浮层 Portal 到 body 后仍用组件函数里读到的结果，禁止靠父级 CSS 去染 Portal。
 */

export type XmSurface = 'solid' | 'glass'

function readDomSurface(): XmSurface {
  if (typeof document === 'undefined') return 'solid'
  return document.documentElement.dataset.xmSurface === 'glass' ? 'glass' : 'solid'
}

const [docSurface, setDocSurface] = createSignal<XmSurface>(readDomSurface())

/** 产品根声明。沉浸式壳设 glass，门户/浅色页设 solid。 */
export function setXmSurface(mode: XmSurface) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.xmSurface = mode
  }
  setDocSurface(mode)
}

export const GlassContext = createContext<Accessor<boolean>>(() => false)
const GlassScope = createContext<Accessor<boolean> | undefined>(undefined)

export function GlassProvider(props: { glass?: boolean; children: JSX.Element }) {
  const isGlass = () => Boolean(props.glass)
  return (
    <GlassScope value={isGlass}>
      <GlassContext value={isGlass}>
        {props.children}
      </GlassContext>
    </GlassScope>
  )
}

export function useGlass(): Accessor<boolean> {
  const scoped = useContext(GlassScope)
  return () => (scoped ? scoped() : docSurface() === 'glass')
}
