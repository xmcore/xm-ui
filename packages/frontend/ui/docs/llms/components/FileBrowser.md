# FileBrowser

- 分类：其他组件
- 源码：`src/components/FileBrowser/types.ts`

```ts
import { FileBrowser } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `entries` | `FileEntry[]` | 是 |  |
| `currentPath` | `string` | 是 |  |
| `drives` | `DriveInfo[]` | 否 |  |
| `activePath` | `string` | 否 |  |
| `selectedPaths` | `string[]` | 否 |  |
| `selectable` | `boolean` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `emptyText` | `string` | 否 |  |
| `onDirOpen` | `(path: string) => void` | 是 |  |
| `onFileClick` | `(entry: FileEntry) => void` | 否 |  |
| `onFileDoubleClick` | `(entry: FileEntry) => void` | 否 |  |
| `onSelectionChange` | `(paths: string[]) => void` | 否 |  |
| `onRefresh` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
