# TiangongMarker

- 分类：地图地理
- 源码：`src/components/TiangongMap/types.ts`

```ts
import { TiangongMarker } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `position` | `[number, number]` | 是 | 坐标 [longitude, latitude] |
| `popup` | `string` | 否 | 弹窗内容 |
| `color` | `string` | 否 | 标记颜色 |
| `onClick` | `() => void` | 否 | 点击回调 |
