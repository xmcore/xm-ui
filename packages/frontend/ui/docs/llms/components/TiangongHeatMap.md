# TiangongHeatMap

- 分类：地图地理
- 源码：`src/components/TiangongHeatMap.tsx`

```ts
import { TiangongHeatMap } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `data` | `[number, number, number][]` | 是 | 数据点列表: [longitude, latitude, weight][] |
| `id` | `string` | 否 | 唯一标识 |
| `radius` | `number` | 否 | 热力图半径 |
| `intensity` | `number` | 否 | 热力图强度 |
