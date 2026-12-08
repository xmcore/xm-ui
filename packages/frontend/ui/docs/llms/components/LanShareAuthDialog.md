# LanShareAuthDialog

- 分类：其他组件
- 源码：`src/components/FolderTree/LanShareAuthDialog.tsx`

```ts
import { LanShareAuthDialog } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `mode` | `'auth' \| 'manual'` | 是 |  |
| `targetHost` | `LanShareHost \| null` | 否 |  |
| `onClose` | `() => void` | 是 |  |
| `onConnected` | `(host: LanShareHost, directUnc?: string) => void` | 是 |  |
