# CompilerHeroBanner

- 分类：其他组件
- 源码：`src/components/benchmark/CompilerHeroBanner.tsx`

```ts
import { CompilerHeroBanner } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `eyebrow` | `string` | 是 | 顶部徽章文案 |
| `title` | `string` | 是 | 主标题第一行 |
| `highlightTitle` | `string` | 是 | 品牌色高亮主标题 |
| `subtitle` | `string` | 是 | 副标题阐述 |
| `primaryActionText` | `string` | 是 | 主行动按钮文案 |
| `secondaryActionText` | `string` | 否 | 次行动按钮文案 |
| `tags` | `string[]` | 否 | 左侧特性微标签 |
| `previewTitle` | `string` | 是 | 右侧视窗标题 |
| `previewLines` | `{ prefix: string; text: string; tone?: 'normal' \| 'brand' \| 'muted' }[]` | 是 | 右侧视窗命令行或源码预览 |
| `onPrimaryAction` | `() => void` | 否 |  |
| `onSecondaryAction` | `() => void` | 否 |  |
