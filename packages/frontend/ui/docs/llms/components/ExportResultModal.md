# ExportResultModal

- 分类：其他组件
- 源码：`src/components/ExportResultModal/types.ts`

```ts
import { ExportResultModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `status` | `ExportStatus` | 否 |  |
| `title` | `string` | 否 |  |
| `stepText` | `string` | 否 |  |
| `percent` | `number` | 否 |  |
| `filePath` | `string` | 否 |  |
| `filename` | `string` | 否 |  |
| `fileSize` | `string` | 否 |  |
| `count` | `number` | 否 |  |
| `errorMsg` | `string` | 否 |  |
| `fileType` | `ExportFileType` | 否 |  |
| `downloadUrl` | `string` | 否 |  |
| `onClose` | `() => void` | 是 |  |
| `onOpenFolder` | `() => void` | 否 |  |
| `onOpenFile` | `() => void` | 否 |  |
