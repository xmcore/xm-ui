# TerminalLogViewer

- 分类：其他组件
- 源码：`src/components/ForgeSuite/TerminalLogViewer.tsx`

```ts
import { TerminalLogViewer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `entries` | `TerminalLogEntry[]` | 否 | 结构化日志条目列表 |
| `lines` | `string[]` | 否 | 兼容纯文本日志行（与 entries 二选一） |
| `title` | `string` | 否 | 标题 |
| `height` | `string` | 否 | 最大高度，默认 280px |
| `autoScroll` | `boolean` | 否 | 是否自动滚动到底部，默认 true |
| `showToolbar` | `boolean` | 否 | 是否显示筛选工具栏，默认 true |
| `onClear` | `() => void` | 否 | 清屏回调 |
| `emptyText` | `string` | 否 | 空态提示 |
| `class` | `string` | 否 |  |
