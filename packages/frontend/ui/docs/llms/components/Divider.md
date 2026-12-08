# Divider

- 分类：通用基础
- 源码：`src/components/Divider.tsx`

```ts
import { Divider } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | `'horizontal' \| 'vertical'` | 否 |  |
| `dashed` | `boolean` | 否 |  |
| `orientation` | `'left' \| 'right' \| 'center'` | 否 |  |
| `text` | `string` | 否 | 快捷文本内容（可与 icon 任意组合，若传入 children 则优先渲染 children） |
| `icon` | `string` | 否 | 图标类名（UnoCSS 图标，如 i-carbon-flash） |
| `iconPosition` | `'left' \| 'right'` | 否 | 图标相对文字的位置 |
| `class` | `string` | 否 |  |
| `children` | `JSX.Element` | 否 |  |
