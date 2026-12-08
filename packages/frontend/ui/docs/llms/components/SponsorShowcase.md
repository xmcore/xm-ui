# SponsorShowcase

- 分类：其他组件
- 源码：`src/components/SponsorShowcase.tsx`

```ts
import { SponsorShowcase } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `banner` | `OpenSourceBannerProps` | 否 | 开源协议与免费承诺横幅配置 |
| `tiers` | `PricingPlanData[]` | 是 | 赞助档位卡片数据列表 |
| `footnote` | `string` | 否 | 底部自愿赞助声明 |
| `defaultExpanded` | `boolean` | 否 | 卡片特点清单是否默认展开，默认 true |
| `onSelectTier` | `(tierId: string, tier: PricingPlanData) => void` | 否 | 点击档位按钮回调 |
| `class` | `string` | 否 |  |
