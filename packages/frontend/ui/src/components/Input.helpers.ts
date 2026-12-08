import { createSignal, untrack, type JSX } from '../utils/solidCompat';

/**
 * 受控输入 draft 缓冲：消除 UNCOMMITTED_INPUT_OVERWRITTEN，且禁止 effect 中继外部 value
 * （否则 Solid 2 会报 EFFECT_RELAY_TEAR：如 MaterialModal tagsStr → Input draft）。
 *
 * - 未编辑：displayValue 直接读外部 value（无 signal 拷贝、无同步 effect）
 * - 击键中：dirty + 本地 draft，同模板其它属性重跑也不会刷掉未提交文本
 * - blur / 显式 markClean：回到跟随外部
 */
export function createControlledInputDraft(getExternal: () => string | undefined) {
  const [draft, setDraft] = createSignal(
    untrack(() => {
      const v = getExternal();
      return v === undefined ? '' : String(v);
    }),
  );
  const [dirty, setDirty] = createSignal(false);

  return {
    /** 受控时返回展示值；非受控返回 undefined（交由 DOM 自管） */
    displayValue: () => {
      const v = getExternal();
      if (v === undefined) return undefined;
      if (dirty()) return draft();
      return String(v);
    },
    write: (raw: string) => {
      setDirty(true);
      setDraft(raw);
    },
    markClean: () => setDirty(false),
  };
}

/** 与内置清除同一套，供 Password 等「仅多一个插槽图标」的组件复用 */
export const inputTrailingActionBtnClass =
  'bg-transparent border-0 p-0.5 m-0 rounded-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer flex items-center justify-center outline-none pywebview-no-drag xm-input-trailing-btn'

export interface InputProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'onInput' | 'onChange'> {
  /** 输入变更实时通知：支持 (val: string) 业务签名与 (e: Event) 原生签名双模兼容 */
  onInput?: ((val: string, e?: Event & { currentTarget: HTMLInputElement }) => void) | JSX.EventHandlerUnion<HTMLInputElement, InputEvent | Event> | any
  /** 焦点离开/提交变更通知：支持 (val: string) 业务签名与 (e: Event) 原生签名双模兼容 */
  onChange?: ((val: string, e?: Event & { currentTarget: HTMLInputElement }) => void) | JSX.EventHandlerUnion<HTMLInputElement, Event> | any
  label?: string
  error?: string
  prefixIcon?: string
  suffixIcon?: string
  /** 末尾插槽，与 `suffixIcon` 二选一有优先级：有 `suffix` 时不显示 `suffixIcon` */
  suffix?: JSX.Element
  /**
   * 是否开启激活后清除功能。未传时：普通文本类（含 email/tel 等）默认 `true`；
   * 带 `suffix` 时默认不显示，可显式 `clearable={true}` 开启；可 `clearable={false}` 关闭。
   * 有输入内容且激活输入框时，展示在悬浮功能列表中。
   */
  clearable?: boolean
  onClear?: () => void
  /** 尺寸：'xs' (26px) | 'sm' (32px) | 'md' (40px) | 'lg' (48px)，默认 'sm' */
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 是否处于加载状态（常用于异步搜索） */
  loading?: boolean
  /** 加载状态显示的图标，默认为 i-carbon-circle-dash */
  loadingIcon?: string
  /** 内置提示标签（如“状态:”），显示在输入内容之前，用于紧凑布局 */
  prompt?: string
  /** 是否显示错误文本提示 */
  showErrorText?: boolean
  /** 后缀文字，例如二级域名中的域名后缀（如：.xmcore.top） */
  suffixText?: string
  /** 是否开启本地物理路径选择按钮（桌面壳特权，会根据 pickerType 在右侧渲染文件夹/文件选择后缀并回填输入框） */
  pathPicker?: boolean
  /** 选择的类型：'file'（文件）还是 'directory'（文件夹），默认 'directory' */
  pickerType?: 'file' | 'directory'
  /** 自定义路径选择实现逻辑（可选，若提供则优先由调用方托管原生选择弹窗） */
  customPathPicker?: () => Promise<string | null>
  /** 选择路径后的回调通知 */
  onPathPick?: (path: string) => void
  /**
   * 是否开启激活后一键复制功能。
   * 开启后，激活输入框时在悬浮功能列表中展示复制操作，点击自动复制输入框内容，并提供轻提示反馈。
   */
  copyable?: boolean
  /** 自定义复制文本（未传时默认读取输入框当前的 value 或真实内容） */
  copyText?: string
  /** 复制成功后的提示文案，默认“已复制到剪贴板”；设为 false 时不弹 toast */
  copyTooltip?: string | false
  /** 复制成功后的自定义回调函数 */
  onCopy?: (text: string) => void
  /**
   * 是否开启激活后粘贴功能。未传时，普通文本类输入默认开启；`pasteable={false}` 关闭。
   * 激活输入框后在悬浮功能列表中展示，点击读取系统剪贴板并写入当前光标处。
   */
  pasteable?: boolean
  /**
   * 是否在激活输入框后展示带有小三角的悬浮功能弹窗（收纳粘贴、清空、复制、选路径、展开编辑等）。
   * 默认开启（`bare` 模式除外）；设为 `false` 可完全禁用悬浮功能弹窗。
   */
  actionPopover?: boolean
  /** 键入与粘贴写入前的规整（如手机号去区号）。返回值会回写到输入框。 */
  valueTransform?: (raw: string) => string
  /** 去掉自身边框、底色与固定高度，嵌入外部胶囊（登录框等）时使用 */
  bare?: boolean
  /** 附加到内部 input 的 class（外层 class 仍作用于包裹层） */
  inputClass?: string
  /**
   * 窄列/栅格挤压时优先保证输入内容可见：按 value 与 placeholder 推算最小 ch，
   * 并在内部 input 启用横向滚动读全（不影响未设该属性的既有布局）。
   */
  prioritizeContent?: boolean
  /** 内容区最小字符宽（ch）；可单独使用，或与 prioritizeContent 叠加取更大值 */
  contentMinCh?: number
  /** 是否开启毛玻璃/磨砂透光玻璃样式 (Glassmorphism)，默认 false */
  glass?: boolean
  /** 是否开启商业级局域网 IP 地址分段输入模式（四段式免输点，支持常用网段一键选择） */
  ipInput?: boolean
  /** IP输入模式下自定义常用网段列表，例如 ['192.168.1', '192.168.0'] */
  ipPresets?: string[]
  /**
   * 是否开启大弹窗长文本编辑模式。
   * 开启后在输入框后置渲染展开编辑图标，点击后弹出多行文本编辑模态层，
   * 方便用户对超长文本、多行内容、活动文案等进行沉浸式编辑与字数实时统计。
   */
  expandable?: boolean
  /** 展开编辑模态弹窗的标题（未传时默认优先取 label，兜底取“编辑文本内容”） */
  expandTitle?: string
  /** 展开编辑模态弹窗内部大输入框的 placeholder 提示 */
  expandPlaceholder?: string
  /** 展开编辑模态弹窗的最大字数限制 */
  expandMaxLength?: number
  /** 展开编辑模态弹窗底部的辅助提示文案 */
  expandTip?: string
  /** 展开编辑模态弹窗的默认行数，默认 8 行 */
  expandRows?: number
}

/**
 * 全局运行时安装 String.prototype 的 Event 兼容层（不可枚举、只读防呆）：
 * 使得无论上层函数是按 (v: string) => ... 使用字符串，
 * 还是遗留代码按 (e: any) => e.currentTarget.value / e.target.value 读取，
 * 即使传出的是纯原始字符串，也能安全读出真实文本值，绝不抛 TypeError，
 * 彻底实现两种开发习惯的 100% 无缝兼容。
 */
let isCompatInstalled = false
export function installStringEventCompatibility() {
  if (isCompatInstalled || typeof String === 'undefined' || !String.prototype) return
  isCompatInstalled = true

  try {
    if (!Object.getOwnPropertyDescriptor(String.prototype, 'target')) {
      Object.defineProperty(String.prototype, 'target', {
        get() {
          return { value: this.valueOf() }
        },
        configurable: true,
        enumerable: false,
      })
    }
    if (!Object.getOwnPropertyDescriptor(String.prototype, 'currentTarget')) {
      Object.defineProperty(String.prototype, 'currentTarget', {
        get() {
          return { value: this.valueOf() }
        },
        configurable: true,
        enumerable: false,
      })
    }
    if (!Object.getOwnPropertyDescriptor(String.prototype, 'preventDefault')) {
      Object.defineProperty(String.prototype, 'preventDefault', {
        value: () => {},
        configurable: true,
        writable: true,
        enumerable: false,
      })
    }
    if (!Object.getOwnPropertyDescriptor(String.prototype, 'stopPropagation')) {
      Object.defineProperty(String.prototype, 'stopPropagation', {
        value: () => {},
        configurable: true,
        writable: true,
        enumerable: false,
      })
    }
  } catch {}
}

// 模块加载时立即初始化安装
installStringEventCompatibility()

/**
 * 智能规整输入框的外部 value 属性：
 * 1. 过滤 null / undefined；
 * 2. 深度拦截误把 Event 对象或伪造的事件对象作为 value 传入的场景，自动从 target.value 提取真实文本；
 * 3. 智能清洗由于历史错误存入的 '[object Event]' 或 '[object Object]' 脏字符串，返回空串，杜绝在输入框中渲染；
 */
export function normalizeInputValue(val: any): string | undefined {
  if (val === undefined || val === null) return undefined
  if (typeof val === 'string') {
    if (val === '[object Event]' || val === '[object Object]') {
      return ''
    }
    return val
  }
  if (typeof val === 'number') {
    return String(val)
  }
  if (typeof val === 'object') {
    // 兼容误将 Event 对象存入 signal 并传给 value
    if (val.target && typeof val.target.value === 'string') {
      return val.target.value
    }
    if (val.currentTarget && typeof val.currentTarget.value === 'string') {
      return val.currentTarget.value
    }
    if (typeof val.valueOf === 'function') {
      const primitive = val.valueOf()
      if (typeof primitive === 'string' || typeof primitive === 'number') {
        return normalizeInputValue(primitive)
      }
    }
    return ''
  }
  return String(val)
}

/**
 * 智能派发输入事件 (onInput / onChange)：
 * 自动识别调用方意图：
 * - 若调用方是 (v) => setVal(v) 或直接传 signal setter，安全传递纯原始字符串；
 * - 若调用方代码中显式访问了 .target 或 .currentTarget，传递原生事件并附带值；
 * - 配合 String.prototype 防呆层，即使误判传出字符串，e.currentTarget.value 亦能 100% 正确拿到值！
 */
export function dispatchSmartInputEvent(
  handler: any,
  nativeEvt: any,
  val: string,
) {
  if (!handler) return

  // Solid 数组绑定形式：[handler, data]
  if (Array.isArray(handler) && typeof handler[0] === 'function') {
    const fn = handler[0]
    const data = handler[1]
    let wantsEvent = false
    try {
      wantsEvent = /\.(target|currentTarget|preventDefault|stopPropagation|nativeEvent)\b/.test(Function.prototype.toString.call(fn))
    } catch {}
    if (wantsEvent) {
      fn(data, nativeEvt, val)
    } else {
      fn(data, val, nativeEvt)
    }
    return
  }

  if (typeof handler === 'function') {
    let wantsEvent = false
    try {
      wantsEvent = /\.(target|currentTarget|preventDefault|stopPropagation|nativeEvent)\b/.test(Function.prototype.toString.call(handler))
    } catch {}

    if (wantsEvent) {
      handler(nativeEvt, val)
    } else {
      handler(val, nativeEvt)
    }
  }
}

export { copyTextToClipboard } from '@xmcore/utils'

/** 分发原生 input 事件并同步调用父级回调 */
export function dispatchInputValueUpdate(
  el: HTMLInputElement | undefined,
  newVal: string,
  handlers: {
    onInput?: (e: any) => void
    onChange?: (e: any) => void
  }
) {
  if (!el) return
  el.value = newVal
  try {
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  } catch {}

  const syntheticEvt = { currentTarget: el, target: el } as any
  if (handlers.onInput) {
    dispatchSmartInputEvent(handlers.onInput, syntheticEvt, newVal)
  }
  if (handlers.onChange) {
    dispatchSmartInputEvent(handlers.onChange, syntheticEvt, newVal)
  }
}
