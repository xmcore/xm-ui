# MediaThumbSlot

- 分类：其他组件
- 源码：`src/components/MediaThumbSlot/types.ts`

```ts
import { MediaThumbSlot } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `MediaThumbItem[]` | 否 |  |
| `label` | `string` | 否 | 胶囊右侧文案，如「短视频」「图片」 |
| `emptyIcon` | `string` | 否 |  |
| `emptyTooltip` | `string` | 否 |  |
| `max` | `number` | 否 | 最多露出的缩略图数，超出显示 +N，默认 3 |
| `height` | `number` | 否 | 胶囊高度，默认 32 |
| `disabled` | `boolean` | 否 |  |
| `onClick` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
