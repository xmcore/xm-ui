# FiberContextMenu

- 分类：其他组件
- 源码：`src/components/FluidFiberDownload/FiberContextMenu.tsx`

```ts
import { FiberContextMenu } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `menu` | `{ x: number; y: number; task?: DownloadTaskItem \| null } \| null` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `onNewTaskClick` | `() => void` | 否 |  |
| `onOpenFile` | `(task: DownloadTaskItem) => void` | 否 |  |
| `onOpenFolder` | `(task: DownloadTaskItem) => void` | 否 |  |
| `onStartTask` | `(id: string) => void` | 否 |  |
| `onPauseTask` | `(id: string) => void` | 否 |  |
| `onDeleteTask` | `(id: string, deleteFile: boolean) => void` | 否 |  |
