import { createMemo, createSignal, createEffect, onSettled, omit, JSX, Show } from '../utils/solidCompat';
import { useGlass } from '../contexts/GlassContext';
import { copyTextToClipboard, normalizeInputValue, dispatchSmartInputEvent, createControlledInputDraft } from './Input.helpers';
import { toast } from './Toast';

/**
 * Textarea — 多行文本输入
 */
export interface TextareaProps extends Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onInput' | 'onChange'> {
  /** 实时输入变更通知：支持 (val: string) 与 (e: Event) 双签名 */
  onInput?: ((val: string, e?: Event & { currentTarget: HTMLTextAreaElement }) => void) | JSX.EventHandlerUnion<HTMLTextAreaElement, InputEvent | Event> | any
  /** 提交/失焦变更通知：支持 (val: string) 与 (e: Event) 双签名 */
  onChange?: ((val: string, e?: Event & { currentTarget: HTMLTextAreaElement }) => void) | JSX.EventHandlerUnion<HTMLTextAreaElement, Event> | any
  label?: string | JSX.Element
  error?: string
  showErrorText?: boolean
  glass?: boolean
  /** 是否开启内容高度动态自适应 */
  autosize?: boolean
  /** 是否开启右上角一键复制按钮 */
  copyable?: boolean
  /** 自定义复制内容（默认取 textarea 的 value） */
  copyText?: string
  /** 复制完成轻提示文案，默认“已复制到剪贴板”，传 false 则不弹 toast */
  copyTooltip?: string | false
  /** 复制完成回调 */
  onCopy?: (text: string) => void
  /** 后置图标 class（如 'i-carbon-magic-wand'） */
  suffixIcon?: string
  /** 后置自定义插槽/元素 */
  suffix?: JSX.Element
  /** 后置图标按钮 hover 提示标题 */
  suffixTitle?: string
  /** 后置图标点击事件 */
  onSuffixClick?: (e: MouseEvent) => void
  /** 后置图标是否处于 loading 状态 */
  suffixLoading?: boolean
  /** 后置挂载角：'bottom-right' (默认右下角) | 'top-right' (右上角) */
  suffixPlacement?: 'bottom-right' | 'top-right'
  /** 输入区全幅遮罩加载态（AI 润色 / 解析中等），禁用编辑并展示提示 */
  loading?: boolean
  /** 遮罩提示文案，默认「处理中…」 */
  loadingText?: string
  /** 遮罩图标 class，默认旋转圆环 */
  loadingIcon?: string
  /** 去掉边框、底色和外壳间距，嵌进气泡等已有容器里就地改字 */
  bare?: boolean
}

export function Textarea(props: TextareaProps) {
  const others = omit(
    props,
    'value',
    'onInput',
    'onChange',
    'onBlur',
    'label',
    'error',
    'showErrorText',
    'glass',
    'class',
    'id',
    'disabled',
    'copyable',
    'copyText',
    'copyTooltip',
    'onCopy',
    'autosize',
    'suffixIcon',
    'suffix',
    'suffixTitle',
    'onSuffixClick',
    'suffixLoading',
    'suffixPlacement',
    'loading',
    'loadingText',
    'loadingIcon',
    'bare',
    'ref',
  )
  const isDisabled = () => Boolean(props.disabled || props.loading)
  const inputId = props.id || `xm-textarea-${Math.random().toString(36).slice(2, 9)}`
  const inheritedGlass = useGlass()
  const isGlassMode = createMemo(() => props.glass ?? inheritedGlass())
  const normalizedValue = () => normalizeInputValue(props.value)
  const valueDraft = createControlledInputDraft(normalizedValue)

  let textareaRef!: HTMLTextAreaElement
  const [copied, setCopied] = createSignal(false)

  const handleCopy = async (e: MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const textToCopy = props.copyText ?? (normalizedValue() !== undefined ? String(normalizedValue()) : (textareaRef?.value ?? ''))
    if (!textToCopy) return
    const success = await copyTextToClipboard(textToCopy)
    if (success) {
      setCopied(true)
      if (props.copyTooltip !== false) {
        toast.success(typeof props.copyTooltip === 'string' ? props.copyTooltip : '已复制到剪贴板')
      }
      props.onCopy?.(textToCopy)
      setTimeout(() => setCopied(false), 2000)
    } else {
      toast.error('复制失败，请手动选择复制')
    }
  }

  const adjustHeight = () => {
    if (!props.autosize || !textareaRef) return
    textareaRef.style.height = 'auto'
    textareaRef.style.height = `${textareaRef.scrollHeight}px`
  }

  // Solid 2.0 两段式：compute 追踪 value；apply 只调 RAF，且返回 cancel 清理（绝不可把 RAF id 当 cleanup）
  createEffect(
    () => normalizedValue(),
    () => {
      if (!props.autosize) return
      const id = requestAnimationFrame(() => adjustHeight())
      return () => cancelAnimationFrame(id)
    },
  )

  onSettled(() => {
    if (!props.autosize) return
    const id = requestAnimationFrame(() => adjustHeight())
    return () => cancelAnimationFrame(id)
  })

  const isFillHeight = createMemo(() => {
    const cls = props.class || ''
    return cls.includes('flex-1') || cls.includes('h-full')
  })

  const bare = () => Boolean(props.bare)

  return (
    <div class={bare() ? `w-full pywebview-no-drag ${props.class || ''}` : `flex flex-col gap-1.5 pywebview-no-drag relative ${props.class || ''}`}>
      <Show when={props.label && !bare()}>
        <label for={inputId} class={`text-sm font-500 ml-0.5 ${isGlassMode() ? 'text-white font-bold drop-shadow-sm' : 'text-[var(--text-secondary)]'}`}>{props.label}</label>
      </Show>
      <div class={`relative w-full ${isFillHeight() ? 'flex-1 flex flex-col min-h-0 h-full' : ''}`}>
        <textarea
          id={inputId}
          ref={(el) => {
            textareaRef = el
            const outer = props.ref
            if (typeof outer === 'function') (outer as (node: HTMLTextAreaElement) => void)(el)
          }}
          value={valueDraft.displayValue()}
          disabled={isDisabled()}
          {...others}
          onInput={(e) => {
            if (props.loading) return
            const currentTarget = e.currentTarget as HTMLTextAreaElement
            const rawVal = currentTarget.value
            if (props.value !== undefined) valueDraft.write(rawVal)
            if (props.autosize) adjustHeight()
            dispatchSmartInputEvent(props.onInput, e, rawVal)
          }}
          onBlur={(e) => {
            if (props.value !== undefined) valueDraft.markClean()
            const ob = (props as { onBlur?: (ev: Event & { currentTarget: HTMLTextAreaElement }) => void }).onBlur
            ob?.(e)
          }}
          onChange={(e) => {
            if (props.loading) return
            const currentTarget = e.currentTarget as HTMLTextAreaElement
            dispatchSmartInputEvent(props.onChange, e, currentTarget.value)
          }}
          class={`
            w-full transition-colors duration-200 outline-none
            disabled:opacity-50 disabled:cursor-not-allowed
            ${bare()
              ? 'bg-transparent border-0 shadow-none resize-none p-0 m-0 min-h-[22px] w-full text-[14px] leading-relaxed font-[inherit] text-inherit caret-[#191919] focus:ring-0 overflow-hidden'
              : 'text-sm border rounded-[var(--radius-control,10px)]'}
            ${bare() ? '' : isGlassMode()
              ? 'bg-[rgba(255,255,255,0.06)] backdrop-blur-md text-white placeholder:text-[rgba(255,255,255,0.5)] border-[rgba(255,255,255,0.15)] hover:border-[rgba(255,255,255,0.25)] focus:border-[var(--brand,var(--product-brand))] focus:bg-[rgba(0,0,0,0.3)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]'
              : 'bg-[var(--bg-input,var(--bg-card,#fff))] text-[var(--text-primary)] ' + (props.error ? 'border-[var(--danger,#ef4444)]' : 'border-[var(--border,#e5e7eb)] hover:border-[var(--border-active,#d1d5db)] focus:border-[var(--brand,var(--product-brand))] focus:ring-1 focus:ring-[var(--brand,var(--product-brand))]')}
            ${bare() ? '' : isFillHeight() ? 'p-3 flex-1 h-full min-h-[120px] resize-none' : (props.autosize ? 'p-2.5 min-h-[38px] resize-none overflow-hidden' : 'p-3 min-h-[80px] resize-y')} ${!bare() && props.copyable ? 'pr-9' : ''} ${!bare() && (props.suffix || props.suffixIcon) ? (props.suffixPlacement === 'top-right' ? 'pr-10' : 'pb-8 pr-9') : ''}
            ${props.loading ? 'opacity-40' : ''}
          `}
        />
        <Show when={props.loading}>
          <div
            class="absolute inset-0 z-20 flex items-center justify-center gap-2 rounded-[var(--radius-control,10px)] bg-[rgba(255,255,255,0.72)] border border-[rgba(var(--brand-rgb),0.18)] pointer-events-auto select-none"
            aria-busy="true"
            aria-live="polite"
          >
            <span class={`${props.loadingIcon || 'i-carbon-circle-dash'} text-base text-[var(--brand)] animate-spin shrink-0`} />
            <span class="text-xs font-semibold text-[var(--brand)] tracking-wide">
              {props.loadingText || '处理中…'}
            </span>
          </div>
        </Show>
        <Show when={props.copyable}>
          <button
            type="button"
            onClick={handleCopy}
            class="absolute right-2.5 top-2.5 bg-transparent border-0 p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover,rgba(0,0,0,0.05))] transition-colors cursor-pointer flex items-center justify-center outline-none pywebview-no-drag z-10"
            title={copied() ? '已复制' : '一键复制'}
            aria-label={copied() ? '已复制' : '一键复制'}
          >
            <div class={`text-sm pointer-events-none transition-all duration-150 ${
              copied()
                ? 'i-carbon-checkmark text-[var(--brand,var(--product-brand))] scale-110'
                : 'i-carbon-copy opacity-60 hover:opacity-100 hover:text-[var(--brand,var(--product-brand))]'
            }`} />
          </button>
        </Show>
        <Show when={props.suffix || props.suffixIcon}>
          <div
            class={`absolute z-10 flex items-center gap-1 ${
              props.suffixPlacement === 'top-right'
                ? (props.copyable ? 'right-9 top-2.5' : 'right-2.5 top-2.5')
                : 'right-2.5 bottom-2.5'
            }`}
          >
            <Show when={props.suffix}>{props.suffix}</Show>
            <Show when={!props.suffix && props.suffixIcon}>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  props.onSuffixClick?.(e);
                }}
                disabled={Boolean(props.disabled || props.suffixLoading)}
                class="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--brand)] hover:bg-[var(--brand-10)] transition-colors cursor-pointer border border-transparent hover:border-[var(--brand-20)] flex items-center justify-center outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                title={props.suffixTitle}
                aria-label={props.suffixTitle}
              >
                <div class={`${props.suffixIcon} text-sm ${props.suffixLoading ? 'animate-spin text-[var(--brand)]' : ''}`} />
              </button>
            </Show>
          </div>
        </Show>
      </div>
      <Show when={props.error && props.showErrorText !== false}>
        <span class="text-xs text-[var(--danger,#ef4444)] ml-0.5">{props.error}</span>
      </Show>
    </div>
  )
}
