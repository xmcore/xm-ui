# ProductFeedCard

- 分类：其他组件
- 源码：`src/components/ProductFeedCard.tsx`

```ts
import { ProductFeedCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `coverUrl` | `string` | 否 | 商品主图 URL |
| `title` | `string` | 是 | 商品标题 |
| `subtitle` | `string` | 否 | 副标题或核心卖点 |
| `priceCents` | `number` | 是 | 现价（分） |
| `originalPriceCents` | `number \| null` | 否 | 划线原价（分） |
| `priceSuffix` | `string` | 否 | 价格后缀，如 "/月起" |
| `badge` | `string` | 否 | 角标标签，如 "官方外设" / "严选" |
| `shopName` | `string` | 否 | 店铺名或来源品牌 |
| `salesCount` | `number` | 否 | 累计销量 |
| `stock` | `number` | 否 | 可用库存 |
| `onClick` | `() => void` | 否 | 点击卡片进入详情 |
| `class` | `string` | 否 |  |
