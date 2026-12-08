import { omit, JSX, Show } from '../utils/solidCompat';
import { Switch as SolidControlSwitch } from 'solid-js';
import { Popconfirm } from './Popconfirm';
import { useGlass } from '../contexts/GlassContext';
/**
 * Switch — 智能多态开关组件
 * 1. 作为控制流时（包含 fallback 或仅包含 Match 子节点）：无缝执行 SolidJS 原生 Switch 分支路由
 * 2. 作为表单控件时：渲染轨道式开/关 UI 交互按钮
 */

export interface SwitchProps {
  value?: boolean | (() => boolean)
  checked?: boolean | (() => boolean)
  onChange?: (checked: boolean) => void
  label?: string | JSX.Element
  description?: string | JSX.Element
  disabled?: boolean
  class?: string
  /** 是否开启毛玻璃透光玻璃模式 (Glassmorphism)，默认自动继承父级 Context */
  glass?: boolean
  /** 轨道内是否显示开/关 图标，默认 true */
  showTrackIcons?: boolean
  /** 滑块内部是否显示当前状态图标（开启/关闭图标），增强视觉感知 */
  thumbIcon?: boolean
  showThumbIcon?: boolean
  /** 轨道内开启时的文字 */
  checkedChildren?: string | JSX.Element
  /** 轨道内关闭时的文字 */
  unCheckedChildren?: string | JSX.Element
  /** 自定义开启时的图标（支持 UnoCSS 图标类名如 'i-carbon-bot' 或 JSX.Element） */
  activeIcon?: string | JSX.Element
  /** 自定义关闭时的图标（支持 UnoCSS 图标类名如 'i-carbon-user' 或 JSX.Element） */
  inactiveIcon?: string | JSX.Element
  /** 无 label/description 时建议传入，供读屏（如表格内仅开关） */
  'aria-label'?: string

  // 开启时的二次确认配置（从关闭到开启）
  confirmTitle?: string | JSX.Element
  confirmDescription?: string | JSX.Element
  confirmOkText?: string
  confirmCancelText?: string
  confirmOkVariant?: 'primary' | 'danger' | 'warning'
  confirmPlacement?: 'auto' | 'top' | 'bottom' | 'left' | 'right' | 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft'

  // 关闭时的二次确认配置（从开启到关闭）
  confirmCloseTitle?: string | JSX.Element
  confirmCloseDescription?: string | JSX.Element
  confirmCloseOkText?: string
  confirmCloseCancelText?: string
  confirmCloseOkVariant?: 'primary' | 'danger' | 'warning'
  /** 是否无论开启还是关闭均触发二次确认 */
  confirmBoth?: boolean
  /** 激活时的品牌主色（优先于 CSS 变量生效） */
  brandColor?: string

  fallback?: JSX.Element
  children?: JSX.Element
}

export function Switch(props: SwitchProps) {
  // 🛡️ [控制流多态兼容] 若作为 Solid 控制流组件使用（携带 fallback 或未携带表单开关属性），无缝委托 Solid 原生 Switch 执行
  const isControlFlow = 'fallback' in props || (
    'children' in props &&
    !('checked' in props || 'value' in props || 'onChange' in props || 'label' in props || 'disabled' in props)
  );
  if (isControlFlow) {
    return <SolidControlSwitch fallback={props.fallback}>{props.children}</SolidControlSwitch>;
  }
  
  const inheritedGlass = useGlass()
  const isGlassMode = () => props.glass ?? inheritedGlass()
  const isChecked = () => {
    const raw = props.checked !== undefined ? props.checked : props.value
    return typeof raw === 'function' ? !!raw() : !!raw
  }
  const hasSideText = () => !!(props.label || props.description)
  const showText = () => !!(props.checkedChildren || props.unCheckedChildren)
  const useThumbIcon = () => props.thumbIcon || props.showThumbIcon
  const showIcons = () => props.showTrackIcons !== false && !showText() && !useThumbIcon()

  function toggle() {
    if (props.disabled) return
    props.onChange?.(!isChecked())
  }

  // 计算当前操作是否需要二次确认
  const currentNeedConfirm = () => {
    if (props.disabled) return false
    if (!isChecked()) {
      // 当前是关闭，即将开启
      return !!props.confirmTitle
    } else {
      // 当前是开启，即将关闭
      return !!(props.confirmCloseTitle || (props.confirmBoth && props.confirmTitle))
    }
  }

  const currentConfirmConfig = () => {
    if (!isChecked()) {
      return {
        title: props.confirmTitle!,
        description: props.confirmDescription,
        okText: props.confirmOkText,
        cancelText: props.confirmCancelText,
        okVariant: props.confirmOkVariant || 'primary',
      }
    } else {
      return {
        title: props.confirmCloseTitle || props.confirmTitle!,
        description: props.confirmCloseDescription || props.confirmDescription,
        okText: props.confirmCloseOkText || props.confirmOkText,
        cancelText: props.confirmCloseCancelText || props.confirmCancelText,
        okVariant: props.confirmCloseOkVariant || 'danger',
      }
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    if (props.disabled) return
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      if (!currentNeedConfirm()) {
        toggle()
      }
    }
  }

  const renderIcon = (icon: string | JSX.Element | undefined, defaultClass: string, extraClass: string) => {
    if (!icon) return <span class={`${defaultClass} ${extraClass} block !align-middle`} />
    if (typeof icon === 'string') return <span class={`${icon} ${extraClass} block !align-middle`} />
    return icon
  }

  const renderSwitch = () => (
    <div
      class={`inline-flex items-center select-none drag-ignore ${ hasSideText() ? 'gap-3' : 'gap-0' } ${props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${props.class || ''}`}
      role="switch"
      tabIndex={props.disabled ? undefined : 0}
      aria-checked={isChecked()}
      aria-label={!hasSideText() ? (props as any)['aria-label'] : undefined}
      aria-disabled={props.disabled ? true : undefined}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (props.disabled) {
          e.preventDefault()
          e.stopPropagation()
          return
        }
        if (currentNeedConfirm()) {
          // 需要二次确认时，放行冒泡到外层 Popconfirm 容器以触发二次确认浮层
          return
        }
        e.preventDefault()
        e.stopPropagation()
        toggle()
      }}
      onKeyDown={onKeyDown}
    >
      {/* isolate：层叠仅在本轨道内，避免子层 z-index/transform 与表格下一列（如 sticky 操作栏 z-2）抢层 */}
      <div class="relative isolate inline-flex h-6 w-11 shrink-0 overflow-hidden rounded-full">
        <div
          class="absolute inset-0 rounded-full transition-colors duration-300"
          style={{
            background: isChecked()
              ? (props.brandColor || 'var(--brand-primary, var(--brand, #2f7ef6))')
              : (isGlassMode() ? 'rgba(255,255,255,0.25)' : 'var(--border, #d1d5db)'),
            border: !isChecked() && isGlassMode() ? '1px solid rgba(255,255,255,0.2)' : undefined,
          }}
        />
        <Show when={showIcons()}>
          <div
            class="pointer-events-none absolute inset-0 flex items-center justify-between px-1.5"
            aria-hidden
          >
            <span class={`h-3 w-3 shrink-0 flex items-center justify-center transition-opacity duration-300 ${ isChecked() ? 'text-[rgba(255,255,255,0.95)] opacity-100' : 'opacity-0' }`}>
              {renderIcon(props.activeIcon, 'i-carbon-checkmark', 'h-3 w-3 shrink-0')}
            </span>
            <span class={`h-3 w-3 shrink-0 flex items-center justify-center transition-opacity duration-300 ${ isChecked() ? 'opacity-0' : (isGlassMode() ? 'text-[rgba(255,255,255,0.7)] opacity-100' : 'text-gray-500 opacity-100') }`}>
              {renderIcon(props.inactiveIcon, 'i-carbon-close', 'h-3 w-3 shrink-0')}
            </span>
          </div>
        </Show>
        <Show when={showText()}>
          <div
            class="pointer-events-none absolute inset-0 flex items-center justify-between text-[9px] font-bold px-1.5"
            aria-hidden
          >
            <span
              class={`shrink-0 leading-none transition-opacity duration-300 text-[rgba(255,255,255,0.95)] ${ isChecked() ? 'opacity-100' : 'opacity-0' }`}
            >
              {props.checkedChildren}
            </span>
            <span
              class={`shrink-0 leading-none transition-opacity duration-300 text-gray-500 ${ isChecked() ? 'opacity-0' : 'opacity-100' }`}
            >
              {props.unCheckedChildren}
            </span>
          </div>
        </Show>
        <div
          class="xm-switch-handle absolute left-[2px] top-[2px] h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300 ease-out flex items-center justify-center"
          style={{
            transform: isChecked() ? 'translateX(20px)' : 'translateX(0px)',
          }}
        >
          <Show when={useThumbIcon()}>
            <Show when={isChecked()} fallback={renderIcon(props.inactiveIcon, 'i-carbon-close', 'text-[11px] text-gray-500')}>
              {renderIcon(props.activeIcon, 'i-carbon-checkmark', 'text-[11px] text-[var(--brand-primary,var(--brand,#2f7ef6))]')}
            </Show>
          </Show>
        </div>
      </div>
      <Show when={hasSideText()}>
        <div class="flex min-w-0 flex-col">
          <Show when={props.label}>
            <label class={`xm-switch-label text-sm cursor-pointer ${isGlassMode() ? 'text-white font-bold drop-shadow-sm' : 'text-[var(--text-primary)] font-500'}`}>{props.label}</label>
          </Show>
          <Show when={props.description}>
            <span class={`xm-switch-desc text-xs mt-0.5 ${isGlassMode() ? 'text-[rgba(255,255,255,0.75)] font-medium' : 'text-[var(--text-muted)]'}`}>{props.description}</span>
          </Show>
        </div>
      </Show>
    </div>
  )

  return (
    <Show when={currentNeedConfirm()} fallback={renderSwitch()}>
      <Popconfirm
        title={currentConfirmConfig().title}
        description={currentConfirmConfig().description}
        okText={currentConfirmConfig().okText}
        cancelText={currentConfirmConfig().cancelText}
        okVariant={currentConfirmConfig().okVariant}
        placement={props.confirmPlacement}
        onConfirm={toggle}
      >
        {renderSwitch()}
      </Popconfirm>
    </Show>
  )
}

export const Toggle = Switch;
export const FormSwitch = Switch;
