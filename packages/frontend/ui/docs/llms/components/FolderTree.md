# FolderTree

- 分类：其他组件
- 源码：`src/components/FolderTree/types.ts`

```ts
import { FolderTree } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `onSelect` | `(path: string) => void` | 是 |  |
| `onRemove` | `(path: string) => void` | 否 |  |
| `onChange` | `(oldPath: string, newPath: string) => void` | 否 |  |
| `persistKey` | `string` | 否 |  |
| `productKey` | `string` | 否 |  |
| `showProductLogo` | `boolean` | 否 |  |
| `enableLanShare` | `boolean` | 否 | Tauri 环境下是否启用自动扫描局域网共享节点，默认 true |
| `enableLanShares` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
