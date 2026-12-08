# Scrollbar

- 分类：其他组件
- 源码：`src/components/Scrollbar.tsx`

```ts
import { Scrollbar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `children` | `JSX.Element` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `height` | `string` | 否 |  |
| `maxHeight` | `string` | 否 |  |
| `overflowX` | `'auto' \| 'hidden' \| 'scroll' \| 'visible'` | 否 |  |
| `overflowY` | `'auto' \| 'hidden' \| 'scroll' \| 'visible'` | 否 |  |
| `mode` | `'custom' \| 'native'` | 否 |  |
| `overlay` | `boolean` | 否 |  |
| `viewportRef` | `(el: HTMLDivElement) => void` | 否 |  |
| `contentClass` | `string` | 否 |  |
| `backTop` | `boolean \| ScrollbarBackTopConfig` | 否 | 全生态智能内置回到顶部 (BackTop) - 默认为 true：当内容垂直滚动超过阈值时，自动平滑浮现回到顶部按钮 - 支持传入对象定制 { bottom, right, visibilityHeight, themeColor, style } - 传 false 彻底关闭 |
| `scrollbarPresence` | `'immersive' \| 'steady'` | 否 | 滚动条呈现：immersive（默认，靠近/滚动时浮现）\| steady（弹窗列表等强操作场景常驻可见） |
