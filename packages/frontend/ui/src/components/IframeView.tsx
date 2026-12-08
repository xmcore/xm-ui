import { createSignal, Show } from '../utils/solidCompat';
import { InlineLoading } from './InlineLoading';
export interface IframeViewProps {
  /** 嵌入的 URL */
  url: string
  /** 标题，用于加载提示及 iframe title 属性 */
  title?: string
  /** 覆盖外层容器样式的 class */
  class?: string
  /** 覆盖外层容器的 style */
  style?: string | Record<string, string>
  /** 自定义允许的 iframe 特性，默认已包含常用配置 */
  allow?: string
}

/**
 * 通用内嵌网页容器组件 (IframeView)
 * 使用全局 InlineLoading 组件处理加载态，确保全产品规范统一。
 */
export function IframeView(props: IframeViewProps) {
  const [loading, setLoading] = createSignal(true)

  // 默认权限配置
  const defaultAllow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"

  return (
    <div 
      class={`h-full w-full flex flex-col bg-[var(--bg-primary,#ffffff)] relative ${props.class || ''}`} 
      style={props.style}
    >
      <Show when={loading()}>
        <div class="absolute inset-0 flex items-center justify-center bg-[var(--bg-primary,#ffffff)] z-10 p-12">
          <InlineLoading 
            appearance="plain" 
            layout="stacked" 
            message={props.title ? `正在连接至 ${props.title}` : '正在加载'}
            pulse
          />
        </div>
      </Show>
      
      <iframe 
        src={props.url} 
        class={`w-full h-full border-none transition-opacity duration-500 ${loading() ? 'opacity-0' : 'opacity-100'}`}
        onLoad={() => setLoading(false)}
        title={props.title || '内嵌网页'}
        allow={props.allow || defaultAllow}
      />
    </div>
  )
}
