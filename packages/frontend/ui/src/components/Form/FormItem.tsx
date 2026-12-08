import { type JSX, onCleanup, omit, Show } from '../../utils/solidCompat';
import { useFormContext } from './Form';
/**
 * FormItem — 表单字段容器
 *
 * 功能:
 * - 自动从 FormContext 读取 error
 * - 必填标记 *
 * - label + description + error 展示
 * - 组件卸载自动清理字段（解决动态表单垃圾数据问题）
 * - 支持 vertical / horizontal 布局
 */

export interface FormItemProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 字段名（对应 Form values 的 key） */
  name?: string
  /** 标签 */
  label?: string | JSX.Element
  /** 辅助描述 */
  description?: string | JSX.Element
  /** 必填标记 */
  required?: boolean
  /** 布局方向 */
  layout?: 'vertical' | 'horizontal'
  /** 子组件 */
  children: JSX.Element
}

export function FormItem(props: FormItemProps) {
  const others = omit(props, 'name', 'label', 'description', 'required', 'layout', 'class', 'children')

  const ctx = useFormContext()

  // 组件卸载时自动清理字段
  onCleanup(() => {
    if (ctx && props && props.name) ctx.clearField(props.name)
  })

  // 错误信息（提交过或字段已有值才展示）
  const error = () => {
    if (!ctx || !ctx.values || !props || !props.name) return undefined
    if (ctx.submitCount > 0 || (ctx.values && ctx.values[props.name] !== undefined)) {
      return ctx.errors ? (ctx.errors[props.name] as string | undefined) : undefined
    }
    return undefined
  }

  const isH = () => props?.layout === 'horizontal'

  return (
    <div
      class={`${isH() ? 'flex items-start gap-4' : 'flex flex-col gap-1.5'} ${props?.class || ''}`}
      {...others}
    >
      {/* 标签 */}
      <Show when={props?.label}>
        <label class={`flex items-center text-sm font-500 text-[var(--text-primary)] ${isH() ? 'min-w-[120px] pt-2' : 'ml-0.5'}`}>
          <Show when={props?.required}>
            <span class="text-[var(--danger,#ef4444)] mr-1">*</span>
          </Show>
          {props?.label}
        </label>
      </Show>

      <div class={isH() ? 'flex-1 flex flex-col gap-1.5' : ''}>
        {/* 描述 */}
        <Show when={props?.description}>
          <span class="text-xs text-[var(--text-muted)] ml-0.5 mb-1">{props?.description}</span>
        </Show>

        {/* 子组件 */}
        {props?.children}

        {/* 错误提示 */}
        <Show when={error()}>
          <span class="text-xs text-[var(--danger,#ef4444)] ml-0.5 mt-0.5 animate-fade-in">
            {error()}
          </span>
        </Show>
      </div>
    </div>
  )
}
