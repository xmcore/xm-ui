# FileBrowserTree

- 分类：其他组件
- 源码：`src/components/FileBrowserTree.tsx`

```ts
import { FileBrowserTree } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `nodes` | `FileBrowserTreeNode[]` | 是 | 树节点数据列表 |
| `selectedKey` | `string` | 否 | 当前选中的 key |
| `onSelect` | `(key: string, node: FileBrowserTreeNode) => void` | 否 | 节点选中回调 |
| `onAddFolder` | `(node: FileBrowserTreeNode) => void` | 否 | 新建文件夹回调 |
| `onUpload` | `(node: FileBrowserTreeNode) => void` | 否 | 上传文件触发回调 |
| `onDelete` | `(node: FileBrowserTreeNode) => void` | 否 | 删除目录回调（内置 Popconfirm 二次安全确认后触发） |
| `onDropFiles` | `(files: FileList, node: FileBrowserTreeNode) => void` | 否 | 外部原生文件拖拽到节点上的上传回调 |
| `deleteConfirmTitle` | `(node: FileBrowserTreeNode) => string` | 否 | 删除确认标题定制函数 |
| `deleteConfirmDescription` | `(node: FileBrowserTreeNode) => string` | 否 | 删除确认描述定制函数 |
| `emptyText` | `string` | 否 | 空状态提示文案 |
| `class` | `string` | 否 |  |
