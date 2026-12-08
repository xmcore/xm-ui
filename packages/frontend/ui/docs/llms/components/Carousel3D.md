# Carousel3D

- 分类：数据展示
- 源码：`src/components/Carousel3D.tsx`

```ts
import { Carousel3D } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `Carousel3DItem[]` | 是 | 轮播项配置 |
| `height` | `number` | 否 | 面板固定高度 (px) |
| `brandColor` | `string` | 否 | 品牌色 |
| `initial` | `number` | 否 | 初始激活索引 |
| `activeIndex` | `number` | 否 | 受控激活索引 (响应式) |
| `onChange` | `(index: number, key: string) => void` | 否 | 切换回调 |
