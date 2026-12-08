/**
 * 全局 Portal / fixed 层叠（唯一真理源）
 *
 * 约定：
 * - **自上而下严格递增，相邻整数相差 1**（如 1000、1001、1002…），便于一眼看出叠放顺序。
 * - 一律使用字面量；禁止在业务里手写万级/百万级 z-index。新增层须在本表按序插入并同步文档。
 * - 同屏多 `Dialog`：底层默认；第二、三层在组件上写 **`zIndexKey="dialogNested1"`** 等（勿手写 1001、1002，勿 `XM_Z_INDEX.x + N`）。
 * - `Drawer` 抬档用 **`containerZIndexKey="drawerElevated"`**，勿向组件传 `XM_Z_INDEX` 裸数（除非 `zIndex` / `containerZIndex` 逃逸）。
 *
 * 运行时由 @xmcore/theme 注入为 `document.documentElement` 上的 `--xm-z-*`；
 * 组件内用 `xmZVar(键名)`，纯 CSS 可用 `var(--xm-z-xxx, 回退)`（回退与下表一致）。
 */

export const XM_Z_INDEX = {
  /** 页面级悬浮小部件/按钮（如回到顶部） */
  floatingWidget: 996,
  /** 桌面端选择桌宠全屏遮罩面板（须低于 appFrameChrome，以免挡住窗口壳） */
  petSelectorOverlay: 997,
  /** 全屏登录 iframe（须低于 `appFrameChrome`，确保窗口壳按钮可用） */
  authLoginFrame: 998,
  /**
   * 产品内嵌顶栏 / 拖窗条（须低于 `modal`）
   * 弹窗、全屏遮罩须盖住顶栏；勿用百万级 z-index 把顶栏顶到 Portal 之上。
   */
  appFrameChrome: 999,
  /** Dialog / 通用模态遮罩（默认层） */
  modal: 1000,
  /** 同屏第二档 Dialog（如确认框叠在列表弹窗上） */
  dialogNested1: 1001,
  /** 同屏第三档 Dialog */
  dialogNested2: 1002,
  /** Drawer 侧边抽屉 */
  drawer: 1003,
  /** 全屏媒体预览 */
  mediaPreview: 1004,
  /** Select / DatePicker 等下拉浮层 */
  dropdown: 1006,
  /**
   * 表格吸顶表头在滚动容器内的层叠阶位。
   * ⚠️ 这是局部 stacking context 内的相对层级，不参与全局 z-index 竞争。
   * 表头 sticky 的作用域仅限于 overflow 容器内，只需高于 tbody 列即可，不得超过 10。
   */
  tableHead: 2,
  /** 业务级悬浮面板（如自动化任务控制台）：须高于 shellChrome 确保不被顶栏/下拉选遮挡 */
  floatingPanel: 1025,
  /** 桌面壳副条（须低于主条） */
  shellSubbar: 1008,
  /** 桌面壳顶栏主条 */
  shellChrome: 1009,
  /** 全屏沉浸式正在播放大屏中枢 (须高于桌面壳顶栏 shellChrome，彻底消除标题栏打破沉浸感) */
  nowPlayingModal: 1010,
  /** Popconfirm */
  popconfirm: 1010,
  /** Popover */
  popover: 1010,
  /** 从 Popover 内再打开的 Select / DatePicker，必须盖住 popover */
  dropdownRaised: 1021,
  /** Tooltip（高于 Popover/Popconfirm，确保浮层内按钮悬浮提示始终完整可见） */
  tooltip: 1015,
  /** @xm/legal 全屏隐私/年龄门闸等阻塞层 */
  legalBlockingOverlay: 1011,
  /** 须叠在多层弹窗之上的 Drawer（如预览抽屉） */
  drawerElevated: 1012,
  /** 登录 OAuth iframe 回调等临时全屏指示 */
  authOAuthSpinner: 1013,
  /** @xm/crypto 初始化失败等全屏阻断页 */
  cryptoFatalOverlay: 1014,
  /** Toast 等全局反馈 */
  toast: 1030,
  /** 请求诊断 HUD（开发环境；置于 Toast 之上便于排障，生产勿依赖） */
  diagRequestHud: 1016,
  /** 赛博蛇全局背景画布与游走层 */
  cyberSnakePlayground: 1017,
  /** 贪吃蛇控制条面板（须低于 Splash 且高于 Playground） */
  snakeConsoleBar: 1018,
  /** 悬浮蛇按钮/拖拽小宠物容器 */
  snakeFloatingWidget: 1019,
  /** 贪吃蛇独白气泡（全局最顶层，压制全屏表单及旧时代的 1018 遮罩） */
  snakeMonologue: 1020,
  /** 启动全屏 Splash（全局最顶层骨架屏，压制所有悬浮覆盖及气泡） */
  shellSplash: 1022,
  /** 天幕应急全屏遮蔽与落布伪装层（核级安全防御，压制全屏播放器、各类弹窗及 Toast） */
  safetyCurtain: 1040,
  /** 天幕现场紧急自救输入口令弹窗（高于天幕伪装沙箱层） */
  safetyCurtainModal: 1041,
} as const

export type XmZIndexKey = keyof typeof XM_Z_INDEX

/** `Dialog` 可由业务声明的规范档位（缺省为 `modal`） */
export const XM_Z_DIALOG_LAYER_KEYS = ['modal', 'dialogNested1', 'dialogNested2', 'drawerElevated'] as const
export type XmZDialogLayerKey = (typeof XM_Z_DIALOG_LAYER_KEYS)[number]

/** `Drawer` 外层 fixed 容器的规范档位（缺省为 `drawer`） */
export const XM_Z_DRAWER_CONTAINER_KEYS = ['drawer', 'drawerElevated'] as const
export type XmZDrawerContainerKey = (typeof XM_Z_DRAWER_CONTAINER_KEYS)[number]

/** `modal` → `--xm-z-modal`；`mediaPreview` → `--xm-z-media-preview`；`dialogNested1` → `--xm-z-dialog-nested-1` */
export function xmZIndexCssVarName(key: XmZIndexKey): string {
  const kebab = key.replace(/([A-Z])/g, '-$1').toLowerCase()
  return `--xm-z-${kebab}`
}

/** 供 inline style 使用，例如 `var(--xm-z-modal, 1000)` */
export function xmZVar(key: XmZIndexKey): string {
  return `var(${xmZIndexCssVarName(key)}, ${XM_Z_INDEX[key]})`
}

/**
 * 将 XM_Z_INDEX 写入根节点 CSS 变量（@xmcore/theme 入口会调用一次）。
 * 若产品完全不经过 @xmcore/theme，需在入口自行调用。
 */
export function ensureXmZIndexCssVariables(root?: HTMLElement | null): void {
  const el =
    root ??
    (typeof document !== 'undefined' ? document.documentElement : null)
  if (!el) return
  for (const key of Object.keys(XM_Z_INDEX) as XmZIndexKey[]) {
    el.style.setProperty(xmZIndexCssVarName(key), String(XM_Z_INDEX[key]))
  }
}
