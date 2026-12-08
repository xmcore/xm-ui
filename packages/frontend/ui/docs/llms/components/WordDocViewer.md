# WordDocViewer

- 分类：其他组件
- 源码：`src/components/FilePreview/WordDocViewer.tsx`

```ts
import { WordDocViewer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `filename` | `string` | 是 |  |
| `textContent` | `string` | 否 |  |
| `url` | `string` | 否 |  |
| `onOpenNative` | `() => void` | 否 |  |
| `onDownload` | `() => void` | 否 |  |
| `onSave` | `(newContent: string) => void \| Promise<void>` | 否 |  |
| `highlightText` | `string` | 否 |  |
| `highlightKeywords` | `string[]` | 否 |  |
| `scrollToHighlight` | `boolean` | 否 |  |
