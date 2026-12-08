import { omit, Show, createMemo, type JSX } from '../../utils/solidCompat';
import { useFormContext } from './Form';
export interface FormFieldProps<C extends (props: any) => JSX.Element> {
  /** 字段名（对应 Form values 的 key） */
  name: string
  /** 标签 */
  label?: string | JSX.Element
  /** 辅助描述 */
  description?: string | JSX.Element
  /** 必填标记 */
  required?: boolean
  /** 渲染的控件组件 */
  component: C
  /** 传递给控件的额外 props */
  [key: string]: any
}

export function FormField<C extends (props: any) => JSX.Element>(props: FormFieldProps<C>) {
  const componentProps = omit(props, 'name', 'label', 'description', 'required', 'component')

  const ctx = useFormContext()

  const value = createMemo(() => {
    if (!ctx || !ctx.values || !props || !props.name) return undefined
    return ctx.values[props.name]
  });

  const error = createMemo(() => {
    if (!ctx || !ctx.values || !props || !props.name) return undefined
    if (ctx.submitCount > 0 || ctx.values[props.name] !== undefined) {
      return ctx.errors ? (ctx.errors[props.name] as string | undefined) : undefined
    }
    return undefined
  });

  const handleChange = (v: any) => {
    if (ctx && props && props.name) {
      ctx.setFieldValue(props.name, v)
    }
  }

  const Component = props?.component

  return (
    <div class="flex flex-col gap-1.5">
      <Show when={props?.label}>
        <label class="flex items-center text-sm font-500 text-[var(--text-primary)] ml-0.5">
          <Show when={props?.required}>
            <span class="text-[var(--danger,#ef4444)] mr-1">*</span>
          </Show>
          {props?.label}
        </label>
      </Show>

      <Show when={props?.description}>
        <span class="text-xs text-[var(--text-muted)] ml-0.5 mb-1">{props?.description}</span>
      </Show>

      {/* 自动绑定 value/checked + onChange/onInput */}
      <Show when={Component}>
        <Component
          {...componentProps}
          value={value()}
          checked={typeof value() === 'boolean' ? value() : undefined}
          error={error()}
          showErrorText={false}
          onInput={(e: any) => {
            if (e?.target) {
               const t = e.target;
               handleChange(t.type === 'checkbox' || t.type === 'radio' ? t.checked : t.value)
            } else {
               handleChange(e)
            }
          }}
          onChange={(v: any) => {
            if (typeof v === 'boolean' || typeof v === 'string' || typeof v === 'number') handleChange(v)
            else if (v?.target) {
               const t = v.target;
               handleChange(t.type === 'checkbox' || t.type === 'radio' ? t.checked : t.value)
            }
          }}
        />
      </Show>

      <Show when={error()}>
        <span class="text-xs text-[var(--danger,#ef4444)] ml-0.5 animate-fade-in">{error()}</span>
      </Show>
    </div>
  )
}
