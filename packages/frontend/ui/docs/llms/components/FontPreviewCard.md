# FontPreviewCard

- 分类：其他组件
- 源码：`src/components/FontPreviewCard.tsx`

```ts
import { FontPreviewCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | 是 |  |
| `family` | `string` | 是 |  |
| `fontUrl` | `string` | 否 | 可选远程/本地字体文件 URL，传入后自动注册 @font-face |
| `format` | `string` | 否 |  |
| `weight` | `string` | 否 |  |
| `glyphCount` | `number` | 否 |  |
| `licenseRisk` | `FontLicenseRisk` | 否 |  |
| `licenseDetail` | `string` | 否 |  |
| `previewText` | `string` | 否 |  |
| `fontSize` | `number` | 否 |  |
| `price` | `number` | 否 |  |
| `salesCount` | `number` | 否 |  |
| `isActive` | `boolean` | 否 |  |
| `actionLabel` | `string` | 否 |  |
| `onAction` | `() => void` | 否 |  |
| `onToggleActive` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
