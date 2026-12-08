# UniversalDownloadMagnetTree

- 分类：其他组件
- 源码：`src/components/UniversalDownloadMagnetTree.tsx`

```ts
import { UniversalDownloadMagnetTree } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `meta` | `UniversalMediaMeta` | 是 |  |
| `selectedNames` | `string[]` | 是 |  |
| `onToggleFile` | `(name: string, checked: boolean) => void` | 是 |  |
| `onToggleAll` | `(checked: boolean) => void` | 是 |  |
| `filesLoading` | `boolean` | 否 |  |
