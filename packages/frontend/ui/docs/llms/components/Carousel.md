# Carousel

- 分类：数据展示
- 源码：`src/components/Carousel.tsx`

```ts
import { Carousel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `CarouselItem[]` | 是 |  |
| `interval` | `number` | 否 | 自动播放间隔时间（毫秒），默认 5000。为 0 则关闭自动播放 |
| `autoPlay` | `boolean` | 否 | 是否自动播放，默认 true |
| `showDots` | `boolean` | 否 | 是否显示底部指示点，默认 true |
| `showArrows` | `boolean` | 否 | 是否显示两侧切换箭头，默认 true |
| `effect` | `'slide' \| 'fade'` | 否 | 切换方式：'slide' (滑动) \| 'fade' (淡入淡出)，默认 'slide' |
| `initial` | `number` | 否 | 初始激活索引，默认 0 |
| `activeIndex` | `number` | 否 | 受控激活索引 |
| `onChange` | `(index: number) => void` | 否 | 索引改变时的回调 |
| `class` | `string` | 否 | 容器额外样式类 |
| `height` | `string \| number` | 否 | 容器高度，例如 '400px', '100%'，默认 'auto' |
