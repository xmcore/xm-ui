# FolderSection

- 分类：其他组件
- 源码：`src/components/FileBrowser/FolderSection.tsx`

```ts
import { FolderSection } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `dirs` | `FileEntry[]` | 是 |  |
| `selectable` | `boolean` | 否 |  |
| `isSelected` | `(path: string) => boolean` | 否 |  |
| `onToggleSelect` | `(path: string) => void` | 否 |  |
| `onDirOpen` | `(path: string) => void` | 是 |  |
| `onDirContextMenu` | `(e: MouseEvent, dir: FileEntry) => void` | 否 |  |
| `class` | `string` | 否 |  |
