# CodeBlock

- 分类：其他组件
- 源码：`src/components/CodeBlock.tsx`

```ts
import { CodeBlock } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `code` | `string` | 是 | 源码内容 |
| `lang` | `string` | 否 | 语言标识：ts / tsx / js / jsx / bash / json / css / html / sql / rs / py |
| `title` | `string` | 否 | 顶部标题（通常是文件名） |
| `showLineNumbers` | `boolean` | 否 | 是否显示行号，默认 true |
| `copyable` | `boolean` | 否 | 是否显示复制按钮，默认 true |
| `collapsible` | `boolean` | 否 | 是否可折叠 |
| `defaultCollapsed` | `boolean` | 否 | 默认是否折叠（仅 collapsible 时生效） |
| `maxHeight` | `string` | 否 | 最大高度，超出滚动，如 '400px' |
| `highlightLines` | `number[]` | 否 | 高亮行号（1-based），用于强调 |
| `class` | `string` | 否 |  |
