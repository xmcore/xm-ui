# SheetTableViewer

- 分类：其他组件
- 源码：`src/components/FilePreview/SheetTableViewer.tsx`

```ts
import { SheetTableViewer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `filename` | `string` | 是 |  |
| `textContent` | `string` | 否 |  |
| `url` | `string` | 否 |  |
| `onOpenNative` | `() => void` | 否 |  |
| `onDownload` | `() => void` | 否 |  |
| `onSave` | `(newContent: string) => void \| Promise<void>` | 否 |  |
