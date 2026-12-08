# SphereCarousel

- 分类：其他组件
- 源码：`src/components/SphereCarousel.tsx`

```ts
import { SphereCarousel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `T[]` | 是 | 传入的业务数据数组 |
| `showEdgeHints` | `boolean` | 否 | 是否显示鼠标靠近边缘时的方向箭头提示 |
| `transitioning` | `boolean` | 否 | 是否处于动画冲刺/拉远状态 |
| `searchQuery` | `() => string` | 否 | 提供外界的当前搜索词，当变化时重置速度 |
| `class` | `string` | 否 | 自定义容器样式类名 |
| `renderItem` | `(item: T) => JSX.Element` | 是 | 插槽：渲染每一个 3D 面板内容的函数 |
