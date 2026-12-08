# Tag

- 分类：通用基础
- 源码：`src/components/Tag.tsx`

```ts
import { Tag } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | `TagType` | 否 |  |
| `variant` | `TagVariant \| TagType` | 否 |  |
| `size` | `TagSize` | 否 |  |
| `shape` | `TagShape` | 否 |  |
| `round` | `boolean` | 否 |  |
| `dot` | `boolean` | 否 |  |
| `pulse` | `boolean` | 否 |  |
| `icon` | `string` | 否 | 图标类名（UnoCSS 图标，如 i-carbon-star） |
| `iconPosition` | `'left' \| 'right'` | 否 | 图标相对文字的位置 |
| `text` | `string` | 否 | 快捷文本内容（优先渲染 children） |
| `closable` | `boolean` | 否 |  |
| `onClose` | `(e: MouseEvent) => void` | 否 |  |
