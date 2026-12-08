import { Show, JSX } from '../utils/solidCompat';
export interface SectionHeadingProps {
  /** 标题第一部分文本或 JSX */
  titlePart1?: string | JSX.Element
  /** 标题第二部分文本（包含高亮渐变）或 JSX */
  titlePart2?: string | JSX.Element
  /** 完整标题（若不区分 part1/part2 可直接传 title） */
  title?: string | JSX.Element
  /** 顶部徽章标签 */
  badge?: string | JSX.Element
  /** 描述文字或 JSX */
  desc?: string | JSX.Element
  /** 自定义渐变 Tailwind / UnoCSS 类名 */
  gradientClass?: string
  /** 对齐方式，默认 center */
  align?: 'center' | 'left' | 'right'
  /** 容器额外 Class */
  class?: string
}

export function SectionHeading(props: SectionHeadingProps) {
  const alignClass = () => {
    if (props.align === 'left') return 'items-start text-left'
    if (props.align === 'right') return 'items-end text-right'
    return 'items-center text-center'
  }

  const defaultGradient = "from-[var(--brand,#3b82f6)] to-[color-mix(in_srgb,var(--brand,#3b82f6)_60%,#000)]"

  return (
    <div class={`flex flex-col select-none ${alignClass()} ${props.class || ''}`}>
      <Show when={props.badge}>
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[color-mix(in_srgb,var(--brand,#3b82f6)_12%,transparent)] border border-[color-mix(in_srgb,var(--brand,#3b82f6)_25%,transparent)] text-[var(--brand,#3b82f6)] mb-3">
          {props.badge}
        </div>
      </Show>

      <h2 class="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--text-primary,#0f172a)] leading-tight m-0">
        <Show when={props.title} fallback={
          <>
            <Show when={props.titlePart1}>
              <span class="mr-1">{props.titlePart1}</span>
            </Show>
            <Show when={props.titlePart2}>
              <span class={`bg-clip-text text-transparent bg-gradient-to-r ${props.gradientClass || defaultGradient}`}>
                {props.titlePart2}
              </span>
            </Show>
          </>
        }>
          {props.title}
        </Show>
      </h2>

      <Show when={props.desc}>
        <div class="mt-3.5 text-sm sm:text-base text-[var(--text-secondary,#64748b)] max-w-2xl leading-relaxed">
          {props.desc}
        </div>
      </Show>
    </div>
  )
}
