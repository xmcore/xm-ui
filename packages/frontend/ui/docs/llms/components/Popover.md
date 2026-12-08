# Popover

- 分类：反馈交互
- 源码：`src/components/Popover.tsx`

```ts
import { Popover } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `content` | `JSX.Element \| string` | 是 |  |
| `title` | `string \| JSX.Element` | 否 |  |
| `trigger` | `'hover' \| 'click' \| 'manual'` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
| `class` | `string` | 否 |  |
| `showArrow` | `boolean` | 否 |  |
| `open` | `boolean` | 否 |  |
| `onOpenChange` | `(open: boolean) => void` | 否 |  |
| `noPadding` | `boolean` | 否 |  |
| `popupClass` | `string` | 否 |  |
| `maxWidth` | `string` | 否 |  |
| `popupStyle` | `JSX.CSSProperties` | 否 | 弹层内联样式（如与触发器等宽） |
| `plain` | `boolean` | 否 | 是否为无背景、无边框、无阴影、无箭头的完全透空沉浸模式 |
| `mount` | `HTMLElement` | 否 |  |
