# FluidFiberDownload

- 分类：其他组件
- 源码：`src/components/FluidFiberDownload/types.ts`

```ts
import { FluidFiberDownload } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `tasks` | `DownloadTaskItem[]` | 是 |  |
| `onStartTask` | `(id: string) => void` | 否 |  |
| `onPauseTask` | `(id: string) => void` | 否 |  |
| `onDeleteTask` | `(id: string, deleteFile: boolean) => void` | 否 |  |
| `onOpenFile` | `(task: DownloadTaskItem) => void` | 否 |  |
| `onPreviewTask` | `(task: DownloadTaskItem) => void` | 否 |  |
| `onOpenFolder` | `(task: DownloadTaskItem) => void` | 否 |  |
| `onNewTaskClick` | `() => void` | 否 |  |
| `onRetryTask` | `(id: string) => void` | 否 |  |
| `class` | `string` | 否 |  |
