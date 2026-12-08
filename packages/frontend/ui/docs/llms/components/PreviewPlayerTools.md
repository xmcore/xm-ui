# PreviewPlayerTools

- 分类：其他组件
- 源码：`src/components/FilePreview/previewPlayerTools.tsx`

```ts
import { PreviewPlayerTools } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `side` | `'left' \| 'right'` | 是 |  |
| `tone` | `'dark' \| 'light'` | 是 |  |
| `filename` | `string` | 是 |  |
| `url` | `string` | 是 |  |
| `onCopyLink` | `() => void` | 否 |  |
| `onOpenNative` | `() => void` | 否 |  |
| `onDownload` | `() => void` | 否 |  |
| `onLocate` | `() => void` | 否 |  |
| `actions` | `FilePreviewAction[]` | 否 |  |
