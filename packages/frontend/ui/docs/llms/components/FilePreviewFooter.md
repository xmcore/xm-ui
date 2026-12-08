# FilePreviewFooter

- 分类：其他组件
- 源码：`src/components/FilePreview/FilePreviewFooter.tsx`

```ts
import { FilePreviewFooter } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `options` | `FilePreviewOptions` | 是 |  |
| `activeFileType` | `string` | 是 |  |
| `activeFilename` | `string` | 是 |  |
| `activeUrl` | `string` | 是 |  |
| `zoom` | `number` | 是 |  |
| `textContent` | `string` | 是 |  |
| `onZoomChange` | `(delta: number) => void` | 是 |  |
| `onRotate` | `() => void` | 是 |  |
| `onCopyLink` | `() => void` | 是 |  |
| `onCopyText` | `() => void` | 是 |  |
| `onDownload` | `() => void` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `onOpenNative` | `() => void` | 否 |  |
| `onLocate` | `() => void` | 否 |  |
| `ocrActive` | `boolean` | 否 |  |
| `ocrLoading` | `boolean` | 否 |  |
| `ocrCount` | `number` | 否 |  |
| `onToggleOcr` | `() => void` | 否 |  |
| `onCopyAllOcrText` | `() => void` | 否 |  |
