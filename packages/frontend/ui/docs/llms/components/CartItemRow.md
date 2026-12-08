# CartItemRow

- 分类：其他组件
- 源码：`src/components/CartItemRow.tsx`

```ts
import { CartItemRow } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 |  |
| `skuName` | `string` | 是 |  |
| `coverUrl` | `string` | 否 |  |
| `shopName` | `string` | 否 |  |
| `priceCents` | `number` | 是 |  |
| `quantity` | `number` | 是 |  |
| `maxStock` | `number` | 否 |  |
| `selected` | `boolean` | 是 |  |
| `onToggleSelect` | `(selected: boolean) => void` | 是 |  |
| `onChangeQuantity` | `(next: number) => void` | 是 |  |
| `onRemove` | `() => void` | 是 |  |
| `onClickItem` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
