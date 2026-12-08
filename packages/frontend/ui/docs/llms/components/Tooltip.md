# Tooltip

- 分类：反馈交互
- 源码：`src/components/Tooltip.tsx`

```ts
import { Tooltip } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `content` | `JSX.Element \| string` | 是 |  |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
| `class` | `string` | 否 |  |
| `interactive` | `boolean` | 否 |  |
| `showArrow` | `boolean` | 否 |  |
| `theme` | `'dark' \| 'light'` | 否 | 主题风格：'dark'（默认深色背景）\| 'light'（生态浅色白底标准） |
| `popupClass` | `string` | 否 |  |
| `popupStyle` | `JSX.CSSProperties` | 否 |  |
| `open` | `boolean` | 否 | 手动受控打开/关闭 Tooltip |
| `onOpenChange` | `(open: boolean) => void` | 否 |  |
| `fill` | `boolean` | 否 | 在 flex 父级内撑满槽位（替代默认 inline-flex，避免子项 h-full 塌陷） |
