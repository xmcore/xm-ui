# MarketTradeCard

- 分类：其他组件
- 源码：`src/components/MarketTradeCard.tsx`

```ts
import { MarketTradeCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | 是 | 商品名称 |
| `categoryLabel` | `string` | 是 | 分类或 3D 模型说明 |
| `iconClass` | `string` | 否 | UnoCSS 图标类名 |
| `rarity` | `MarketItemRarity` | 否 | 稀有度 |
| `buyPrice` | `number` | 是 | 商城高价买入价格（星币） |
| `sellPrice` | `number` | 否 | 市场半价售出/回收价格（默认自动取 buyPrice 的 50%） |
| `mode` | `'buy' \| 'sell'` | 是 | 交互模式：buy=高价买入，sell=半价售出 |
| `sourceLabel` | `string` | 否 | 来源说明（如：官方商城 / 潜入战利品） |
| `loading` | `boolean` | 否 | 加载/提交状态 |
| `disabled` | `boolean` | 否 | 禁用状态 |
| `onAction` | `() => void` | 是 | 点击购买或确认半价售出回调 |
