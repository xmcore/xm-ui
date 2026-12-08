# Transfer

- 分类：其他组件
- 源码：`src/components/Transfer.tsx`

```ts
import { Transfer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `dataSource` | `TransferItem[]` | 是 |  |
| `targetKeys` | `string[]` | 否 |  |
| `onChange` | `(nextTargetKeys: string[], direction: 'left' \| 'right', moveKeys: string[]) => void` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `showSearch` | `boolean` | 否 |  |
| `titles` | `[string, string]` | 否 |  |
| `class` | `string` | 否 |  |
