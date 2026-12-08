# CardroomActionBar

- 分类：通用基础
- 源码：`src/components/Poker/CardroomActionBar.tsx`

```ts
import { CardroomActionBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `phase` | `'idle' \| 'deal' \| 'grab_banker' \| 'betting' \| 'showdown' \| 'settlement'` | 是 |  |
| `onGrabBanker` | `(multiplier: number) => void` | 否 |  |
| `onPlaceBet` | `(multiplier: number) => void` | 否 |  |
| `onShowdown` | `() => void` | 否 |  |
| `onReady` | `() => void` | 否 |  |
| `assetsBase` | `string` | 否 |  |
