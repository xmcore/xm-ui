import { createSignal, omit, createContext, useContext, createStore, onCleanup, type JSX } from '../../utils/solidCompat';
/**
 * Form — XM表单引擎
 *
 * 核心能力:
 * - createStore 驱动的响应式表单状态
 * - 字段级实时校验 + 提交时全量校验
 * - 异步校验支持（如远程唯一性检查）
 * - 外部操控（通过 createForm 获取 ref）
 * - 组件卸载自动清理字段
 */

// ═══════════════════════════════════════
// 类型定义
// ═══════════════════════════════════════

/** 表单上下文值 */
export interface FormContextValue<T extends Record<string, any>> {
  /** 当前表单值 */
  values: T
  /** 字段错误信息 */
  errors: Partial<Record<keyof T, string>>
  /** 设置字段值（触发实时校验） */
  setFieldValue: (name: keyof T, value: any) => void
  /** 手动设置字段错误 */
  setFieldError: (name: keyof T, error?: string) => void
  /** 手动校验单个字段 */
  validateField: (name: keyof T, value: any) => Promise<void>
  /** 清除字段数据和错误（组件卸载时用） */
  clearField: (name: keyof T) => void
  /** 提交次数 */
  submitCount: number
  /** 是否正在提交 */
  submitting: boolean
  /** 触发提交 */
  submit: () => Promise<void>
  /** 重置到初始值 */
  reset: () => void
}

/** 校验规则：字段名 → 校验函数（返回错误信息或 undefined） */
export type Validator<T> = Partial<
  Record<keyof T, (value: any, values: T) => string | undefined | Promise<string | undefined>>
>

// ═══════════════════════════════════════
// Context
// ═══════════════════════════════════════

let _FormContext: any = null
function getFormContext() {
  if (!_FormContext) {
    _FormContext = (typeof document !== 'undefined' && document.createElement) ? createContext<FormContextValue<any>>() : { Provider: (props: any) => props.children }
  }
  return _FormContext
}

/** 在子组件中获取表单上下文 */
export function useFormContext<T extends Record<string, any>>() {
  return useContext(getFormContext()) as FormContextValue<T> | undefined
}

// ═══════════════════════════════════════
// createForm — 外部操控句柄
// ═══════════════════════════════════════

/**
 * 创建表单外部操控句柄
 *
 * @example
 * ```tsx
 * const [formState, formActions] = createForm<{ name: string }>()
 *
 * // 在 Form 外部操控
 * formActions.submit()
 * formActions.reset()
 * console.log(formState.values.name)
 * ```
 */
export function createForm<T extends Record<string, any>>() {
  if (typeof document === 'undefined' || !document.createElement) return [{}, {}] as any
  const [ref, setRef] = createSignal<FormContextValue<T> | undefined>(undefined)

  const emptyObj = Object.freeze({}) as any

  const state = {
    get values() { return (ref()?.values || emptyObj) as T },
    get errors() { return (ref()?.errors || emptyObj) as Partial<Record<keyof T, string>> },
    get submitting() { return ref()?.submitting ?? false },
    get submitCount() { return ref()?.submitCount ?? 0 },
  }

  const actions = {
    submit: () => ref()?.submit() ?? Promise.resolve(),
    reset: () => ref()?.reset(),
    setFieldValue: (name: keyof T, value: any) => ref()?.setFieldValue(name, value),
    setFieldError: (name: keyof T, error?: string) => ref()?.setFieldError(name, error),
    /** 内部用：Form 组件挂载时设置 ref */
    _setRef: (r: FormContextValue<T>) => { setRef(() => r) },
  }

  return [state, actions] as const
}

// ═══════════════════════════════════════
// Form 组件本体
// ═══════════════════════════════════════

export interface FormProps<T extends Record<string, any>> extends Omit<JSX.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'onError'> {
  /** 外部操控句柄（来自 createForm） */
  form?: ReturnType<typeof createForm<T>>[1]
  /** 初始值 */
  initialValues?: Partial<T>
  /** 校验规则 */
  validate?: Validator<T>
  /** 提交回调 */
  onSubmit: (values: T) => void | Promise<void>
  /** 校验失败回调 */
  onError?: (errors: Partial<Record<keyof T, string>>) => void
}

export function Form<T extends Record<string, any>>(props: FormProps<T>) {
  if (typeof document === 'undefined' || !document.createElement) return null as any

  const others = omit(props, 'form', 'initialValues', 'validate', 'onSubmit', 'onError', 'children', 'class')

    const [state, setState] = createStore({
    values: (props.initialValues || {}) as T,
    errors: {} as Partial<Record<keyof T, string>>,
    submitCount: 0,
    submitting: false,
  })

  // initialValues 仅作挂载种子；外部变更请 remount（Dialog Show when=open）或调 form.reset()
  // 禁止 createEffect 中继 props→store（EFFECT_RELAY_TEAR）

  // 单字段校验
  const validateField = async (name: keyof T, value: any) => {
    if (!name || !props.validate || typeof props.validate !== 'object') return
    const fn = (props.validate as any)[name]
    if (typeof fn !== 'function') return
    const error = await fn(value, state.values)
    setState('errors', name as any, error || undefined)
  }

  // 设置字段值 + 触发实时校验
  const setFieldValue = (name: keyof T, value: any) => {
    setState('values', name as any, value)
    validateField(name, value)
  }

  const setFieldError = (name: keyof T, error?: string) => {
    setState('errors', name as any, error || undefined)
  }

  const clearField = (name: keyof T) => {
    setState('values', name as any, undefined as any)
    setState('errors', name as any, undefined as any)
  }

  const reset = () => {
    setState('values', (props.initialValues || {}) as T)
    setState('errors', {} as any)
    setState('submitCount', 0)
    setState('submitting', false)
  }

  // 全量校验 + 提交
  const handleSubmit = async (e?: Event) => {
    e?.preventDefault()
    setState('submitCount', (c: number) => c + 1)

    // 全量校验
    let isValid = true
    if (props.validate) {
      for (const key of Object.keys(props.validate) as Array<keyof T>) {
        const error = await props.validate[key]!(state.values[key], state.values)
        if (error) {
          setState('errors', key as any, error)
          isValid = false
        } else {
          setState('errors', key as any, undefined)
        }
      }
    }

    if (!isValid) {
      props.onError?.(state.errors)
      return
    }

    setState('submitting', true)
    try {
      await props.onSubmit(state.values)
    } finally {
      setState('submitting', false)
    }
  }

  // 构建上下文
  const ctx: FormContextValue<T> = {
    get values() { return state.values },
    get errors() { return state.errors },
    get submitCount() { return state.submitCount },
    get submitting() { return state.submitting },
    setFieldValue,
    setFieldError,
    validateField,
    clearField,
    submit: handleSubmit,
    reset,
  }

  // 外部操控
  if (props.form) {
    const f = props.form
    queueMicrotask(() => f._setRef(ctx))
    onCleanup(() => f._setRef(undefined as any))
  }

  const CtxProvider = getFormContext().Provider
  return (
    <CtxProvider value={ctx}>
      <form onSubmit={handleSubmit} class={`flex flex-col gap-5 ${props.class || ''}`} {...others}>
        {props.children}
      </form>
    </CtxProvider>
  )
}
