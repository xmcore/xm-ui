# TiangongMap

- 分类：地图地理
- 源码：`src/components/TiangongMap/types.ts`

```ts
import { TiangongMap } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `center` | `[number, number]` | 否 | 地图中心 [longitude, latitude] |
| `zoom` | `number` | 否 | 缩放级别 (0-22) |
| `theme` | `'dark' \| 'light'` | 否 | 地图中国风主题：'dark' (玄墨) \| 'light' (宣纸)，默认 'dark' |
| `children` | `any` | 否 | 子组件（如 TiangongMarker, TiangongGeocoder） |
