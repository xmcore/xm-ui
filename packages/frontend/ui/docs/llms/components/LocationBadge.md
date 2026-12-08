# LocationBadge

- 分类：其他组件
- 源码：`src/components/LocationViewer/types.ts`

```ts
import { LocationBadge } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `location` | `LocationData \| null` | 否 |  |
| `text` | `string` | 否 | 外部直接提供展示文案 |
| `onClickMap` | `(loc: LocationData) => void` | 否 | 点击唤起地图查看 |
| `class` | `string` | 否 | 自定义样式类 |
