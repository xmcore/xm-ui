# XmDropdownPanel

- 分类：其他组件
- 源码：`src/components/XmDropdownPanel.tsx`

```ts
import { XmDropdownPanel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `trigger` | `JSX.Element \| ((ctx: XmDropdownPanelContext) => JSX.Element)` | 是 | 触发器元素或渲染函数 |
| `children` | `JSX.Element \| ((ctx: { close: () => void }) => JSX.Element)` | 是 | 下拉面板业务内容插槽 (Slot) |
| `open` | `boolean` | 否 | 是否展开（受控模式） |
| `defaultOpen` | `boolean` | 否 | 默认展开（非受控模式） |
| `onOpenChange` | `(open: boolean) => void` | 否 | 展开状态变更回调 |
| `align` | `'left' \| 'right' \| 'center'` | 否 | 对齐方向，默认 left |
| `triggerType` | `'click' \| 'hover'` | 否 | 触发方式，默认 click |
| `block` | `boolean` | 否 | 是否自适应铺满宽度 (block 模式) |
| `class` | `string` | 否 | 容器自定义 class |
| `panelClass` | `string` | 否 | 下拉面板自定义 class |
| `panelStyle` | `JSX.CSSProperties \| string` | 否 | 下拉面板内联样式 |
| `closeOnClickOutside` | `boolean` | 否 | 点击外部是否自动关闭，默认 true |
| `closeOnEsc` | `boolean` | 否 | 按 ESC 是否自动关闭，默认 true |
| `preventContentClose` | `boolean` | 否 | 点击面板内部是否阻断关闭（默认 true，若为 false 则面板内点击也关闭） |
| `group` | `string` | 否 | 互斥组标识，同组（或全局）下打开某一面板将自动关闭其余已打开面板 |
| `ignoreSelectors` | `string[]` | 否 | 点击外部时忽略的 CSS 选择器列表（如 Popconfirm 弹层、确认弹窗等） |
| `zIndex` | `number \| string` | 否 | 自定义 z-index，默认遵循设计令牌 dropdown 层级 |
| `keepAlive` | `boolean` | 否 | DOM 常驻保活（展开后不销毁 DOM 节点，仅切换显示显隐，实现复杂大字典 0ms 秒开） |
| `showArrow` | `boolean` | 否 | 是否展示指向触发元素的小三角箭头，默认 true |
| `arrowClass` | `string` | 否 | 小三角自定义 class |
| `arrowBg` | `string` | 否 | 小三角背景色，默认自动检测 |
| `arrowBorder` | `string` | 否 | 小三角边框色，默认自动检测 |
| `arrowOffset` | `string \| number` | 否 | 小三角水平偏移距离（默认按对齐方向自适应，如 align=right 默认右偏 32px） |
| `autoAvoidOverflow` | `boolean` | 否 | 是否启用智能容器避让与自动翻转边界约束，默认 true |
| `ref` | `HTMLDivElement \| ((el: HTMLDivElement) => void)` | 否 | 根容器 DOM 引用 |
