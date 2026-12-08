# LanShareAddHostDialog

- 分类：其他组件
- 源码：`src/components/FolderTree/LanShareDialogs.tsx`

```ts
import { LanShareAddHostDialog } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `error` | `string` | 否 |  |
| `onClose` | `() => void` | 是 |  |
| `onSubmit` | `(target: string, username: string, password: string) => void \| Promise<void>` | 是 |  |
