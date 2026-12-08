# UploadDragOverlay

- 分类：表单输入
- 源码：`src/components/UploadDragOverlay.tsx`

```ts
import { UploadDragOverlay } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `target` | `HTMLElement` | 否 |  |
| `isDragging` | `boolean` | 是 |  |
| `isUploading` | `boolean` | 是 |  |
| `showDragOverlay` | `boolean` | 否 |  |
| `dragOverlayTitle` | `string` | 否 |  |
| `dragOverlaySubtitle` | `string` | 否 |  |
| `stage` | `'scanning' \| 'uploading' \| 'parsing' \| 'done'` | 否 |  |
| `uploadingTitle` | `string` | 否 |  |
| `uploadingText` | `string` | 否 |  |
| `current` | `number` | 否 |  |
| `total` | `number` | 否 |  |
| `percent` | `number` | 否 |  |
| `completedCount` | `number` | 否 |  |
| `skippedCount` | `number` | 否 |  |
| `failedCount` | `number` | 否 |  |
| `recentMessage` | `string` | 否 |  |
| `onCancel` | `() => void` | 否 |  |
