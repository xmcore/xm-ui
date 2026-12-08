# ArchiveEntryDrawer

- 分类：其他组件
- 源码：`src/components/FilePreview/ArchiveEntryDrawer.tsx`

```ts
import { ArchiveEntryDrawer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `entry` | `ArchiveEntry \| null` | 是 |  |
| `previewUrl` | `string \| null` | 是 |  |
| `previewText` | `string \| null` | 是 |  |
| `isExtracting` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `onDownload` | `(entry: ArchiveEntry) => void` | 是 |  |
