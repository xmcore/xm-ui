# AdaptiveStreamContainer

- 分类：其他组件
- 源码：`src/components/AdaptiveStreamContainer.tsx`

```ts
import { AdaptiveStreamContainer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `hasMore` | `boolean` | 是 | 是否还有更多数据待加载 |
| `onLoadMore` | `() => void` | 是 | 触发加载更多的回调 |
| `loading` | `boolean` | 否 | 是否处于加载中 |
| `total` | `number` | 否 | 数据总量（用于底栏统计呈现） |
| `currentCount` | `number` | 否 | 当前已呈现条数 |
| `noMoreText` | `string` | 否 | 没有更多数据时的提示文案 |
| `loadingText` | `string` | 否 | 正在加载时的提示文案 |
| `scrollRoot` | `() => HTMLElement \| null \| undefined` | 否 | 外部指定的局部滚动容器，默认通过自动视口/滚动根节点检测 |
| `threshold` | `number` | 否 | 触底距离阈值，默认 100px |
| `children` | `JSX.Element` | 否 | 容器内容插槽 |
| `class` | `string` | 否 | 外层容器样式 |
