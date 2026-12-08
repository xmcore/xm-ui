# Dialog

- 分类：反馈交互
- 源码：`src/components/Dialog.types.ts`

```ts
import { Dialog } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 否 |  |
| `isOpen` | `boolean` | 否 | 兼容别名属性：亦可使用 isOpen |
| `onClose` | `() => void` | 是 |  |
| `onCancel` | `() => void` | 否 | 与 Footer「取消」同义；未传时回落为 `onClose` |
| `onOpenChange` | `(open: boolean) => void` | 否 |  |
| `onBack` | `() => void` | 否 |  |
| `closable` | `boolean` | 否 | 是否显示右上角关闭按钮。默认在 PC 端显示，在移动端默认隐藏 (移动端支持下滑手势与点击遮罩关闭) |
| `title` | `JSX.Element` | 否 |  |
| `description` | `JSX.Element` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
| `footer` | `JSX.Element` | 否 | 自定义底部内容。若指定则 `cancelText` 与 `okText` 将失效。 |
| `footerActions` | `DialogFooterAction[]` | 否 | 规范化底部操作按钮组 (自动统一渲染，防各产品样式失序) |
| `cancelText` | `string` | 否 | 快捷属性：显示标准取消按钮及其文案（点击触发 onClose） |
| `okText` | `string` | 否 | 快捷属性：显示标准确定按钮及其文案 |
| `confirmText` | `string` | 否 | 别名兼容：确定按钮文案 |
| `onOk` | `() => void \| Promise<void>` | 否 | 确定按钮回调（支持异步 loading） |
| `onConfirm` | `() => void \| Promise<void>` | 否 | 别名兼容：确定按钮回调 |
| `okLoading` | `boolean` | 否 |  |
| `confirmLoading` | `boolean` | 否 |  |
| `okVariant` | `'primary' \| 'brand' \| 'danger' \| 'ghost' \| 'secondary'` | 否 |  |
| `confirmVariant` | `'primary' \| 'brand' \| 'danger' \| 'ghost' \| 'secondary'` | 否 |  |
| `footerAlign` | `'left' \| 'center' \| 'right'` | 否 | 底部布局对齐方式 @default 'right' |
| `maskClosable` | `boolean` | 否 |  |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | 否 | 弹窗标准尺寸档位: xs(384px) \| sm(448px) \| md(544px) \| lg(768px) \| xl(896px) \| 2xl(1024px) |
| `width` | `string \| number \| 'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | 否 |  |
| `height` | `string \| number` | 否 |  |
| `minHeight` | `string \| number` | 否 |  |
| `maxHeight` | `string \| number` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties \| string` | 否 |  |
| `hideHeader` | `boolean` | 否 |  |
| `ignoreSafeArea` | `boolean` | 否 | 是否关闭移动端底部安全区自动避让（默认 false，自动避开系统手势条与安全区） |
| `contentClass` | `string` | 否 |  |
| `headerExtra` | `JSX.Element` | 否 |  |
| `headerCenter` | `JSX.Element` | 否 | 头部中间插槽（用于在三段式弹窗头部居中嵌入 Tabs 切换、筛选条等，极大节省纵向内容空间） |
| `centerSlot` | `JSX.Element` | 否 | 头部中间插槽别名（slot 语义兼容） |
| `headerActions` | `DialogHeaderAction[]` | 否 | 规范化头部右侧操作动作组 (自动统一圆形图标按钮风格，防各产品样式失序) |
| `fullScreen` | `boolean` | 否 |  |
| `headerProps` | `any` | 否 |  |
| `zIndexKey` | `XmZDialogLayerKey` | 否 | 手动档位（极少用）。 正常情况下无需传此属性：全局 Dialog 栈管理器会自动按打开顺序分配 z-index， 第1个打开 = modal(1000)，第2个 = 1001，第3个 = 1002，任意顺序关闭均不错位。 ⚠️ 仅在需要「绕过自动叠加、强制固定在特定档位」时才传此属性，例如 某些特殊的系统级弹窗需要永远在某个固定层级。 |
| `zIndex` | `number` | 否 | 逃逸用裸 `z-index`（极少用）。与 `zIndexKey` 同时存在时以此为准。 禁止 `XM_Z_INDEX.xxx + N`；需要新档请在 `XM_Z_INDEX` 增键并在此组件扩展 `zIndexKey`。 |
| `disableDrag` | `boolean` | 否 | 是否禁用弹窗标题栏的原生窗口拖拽功能 |
| `glass` | `boolean` | 否 | 是否启用全局高阶通透毛玻璃视觉样式（包含 PC 桌面端与 H5 端），默认为 true |
| `themeColor` | `string` | 否 | 传入动态识别的主主题色 (如 '#e91e63' 或 'var(--brand)')，供高阶毛玻璃渐变、高光与彩霓弧光深度同调 |
| `noMaskBlur` | `boolean` | 否 | 是否禁用背景遮罩的毛玻璃模糊效果 |
| `maskBlur` | `boolean` | 否 | 是否启用背景遮罩的毛玻璃模糊效果，默认为 false |
| `solidBg` | `boolean` | 否 | 是否对全屏/移动端弹窗使用完全不透明的实色背景，不采用任何透明/毛玻璃效果 |
| `maskVariant` | `'dark' \| 'light' \| 'transparent'` | 否 | 遮罩类型：'dark'(半透明黑，默认) \| 'light'(半透明白) \| 'transparent'(完全透明/无遮罩) |
| `placement` | `'auto' \| 'center' \| 'bottom'` | 否 | 弹层锚点（默认 auto，**不改变现有生态行为**）： - `auto`：移动端底部抽屉 / PC 居中（现行逻辑） - `center`：强制屏幕居中（含移动端；对齐竞品 van-dialog 提示框） - `bottom`：强制底部抽屉（含 PC） |
| `showHandleBar` | `boolean` | 否 | 是否显示移动端顶部拖拽小横杠。 默认：仅底部抽屉模式显示；传 `false` 可强制隐藏（居中提示框务必关掉）。 |
| `titleClass` | `string` | 否 | 标题额外 class（字号/颜色/对齐由调用方控制） |
| `titleStyle` | `JSX.CSSProperties \| string` | 否 | 标题行内 style |
| `descriptionClass` | `string` | 否 | 描述额外 class |
| `footerClass` | `string` | 否 | 底部栏额外 class |
| `hideFooterBorder` | `boolean` | 否 | 隐藏底栏顶部分割线（默认 false，保留 border-t） |
| `okClass` | `string` | 否 | 确定按钮额外 class（可覆盖品牌实心，做成竞品红字文本钮） |
| `cancelClass` | `string` | 否 | 取消按钮额外 class |
