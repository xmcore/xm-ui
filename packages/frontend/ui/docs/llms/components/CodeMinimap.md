# CodeMinimap

- 分类：其他组件
- 源码：`src/components/CodeMinimap.tsx`

```ts
import { CodeMinimap } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `content` | `string` | 是 | 文本全文内容 |
| `visibleStartLine` | `number` | 否 | 当前可见起始行号 (1-indexed) |
| `visibleLineCount` | `number` | 否 | 当前可见行数 |
| `onScrollToLine` | `(line: number) => void` | 否 | 点击或拖拽缩略图行触发滚动定位回调 |
| `width` | `number` | 否 | 缩略图宽度 (默认 80px) |
| `class` | `string` | 否 | 自定义外层 Class |
