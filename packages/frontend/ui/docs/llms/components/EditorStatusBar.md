# EditorStatusBar

- 分类：其他组件
- 源码：`src/components/EditorStatusBar.tsx`

```ts
import { EditorStatusBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `line` | `number` | 否 |  |
| `col` | `number` | 否 |  |
| `totalLines` | `number` | 否 |  |
| `charCount` | `number` | 否 |  |
| `selectedChars` | `number` | 否 |  |
| `encoding` | `string` | 否 |  |
| `lineEnding` | `'CRLF' \| 'LF'` | 否 |  |
| `indentType` | `string` | 否 |  |
| `language` | `string` | 否 |  |
| `isReadOnly` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `onEncodingChange` | `(encoding: string) => void` | 否 |  |
| `onLineEndingChange` | `(ending: 'CRLF' \| 'LF') => void` | 否 |  |
| `onIndentChange` | `(indent: string) => void` | 否 |  |
