# TiangongDraw

- 分类：地图地理
- 源码：`src/components/TiangongDraw.tsx`

```ts
import { TiangongDraw } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `data` | `DrawnFeature[]` | 否 | 初始数据 |
| `onChange` | `(features: DrawnFeature[]) => void` | 否 | 变更回调 |
| `showControls` | `boolean` | 否 | 是否显示控制栏 |
| `wsUrl` | `string` | 否 | 可选协同 WebSocket 地址；未传入时不自动建立 WS 连接 |
