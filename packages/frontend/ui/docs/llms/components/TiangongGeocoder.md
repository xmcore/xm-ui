# TiangongGeocoder

- 分类：地图地理
- 源码：`src/components/TiangongMap/types.ts`

```ts
import { TiangongGeocoder } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `onSelect` | `(result: { lat: number; lon: number; name: string }) => void` | 否 | 选中结果回调 |
| `placeholder` | `string` | 否 | 占位文字 |
