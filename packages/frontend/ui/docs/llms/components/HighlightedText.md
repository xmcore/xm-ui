# HighlightedText

- 分类：其他组件
- 源码：`src/components/HighlightedText.tsx`

```ts
import { HighlightedText } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `text` | `string \| null` | 否 | 原始文本 |
| `keywords` | `(string \| null \| undefined)[] \| null` | 否 | 需要高亮的关键词（大小写不敏感、去重、长词优先） |
| `class` | `string` | 否 | 外层容器 class |
| `hitClass` | `string` | 否 | 命中片段 class（默认品牌浅底 + 品牌字色） |
