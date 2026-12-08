# AppCard

- 分类：其他组件
- 源码：`src/components/AppCard.tsx`

```ts
import { AppCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `appKey` | `string` | 是 | 应用的唯一标识 |
| `name` | `string` | 是 | 应用名称 |
| `description` | `string` | 否 | 描述文字 |
| `logoUrl` | `string \| null` | 否 | Logo 图片 URL |
| `category` | `string` | 否 | 应用类别（如 utility 等） |
| `tagType` | `'brand' \| 'success' \| 'warning' \| 'danger' \| 'info' \| 'ghost'` | 否 | 标签颜色类型 |
| `onClick` | `() => void` | 否 | 点击卡片的回调 |
| `actionContext` | `any` | 否 | 右下角额外行为（如：下载按钮） |
