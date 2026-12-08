# VerticalSwipeFeed

- 分类：其他组件
- 源码：`src/components/VerticalSwipeFeed/index.tsx`

```ts
import { VerticalSwipeFeed } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `T[]` | 是 | 数据列表 |
| `index` | `number` | 是 | 当前索引 |
| `onIndexChange` | `(index: number) => void` | 是 | 切换索引回调 |
| `renderItem` | `(item: T, index: number, active: boolean) => JSX.Element` | 是 | 渲染单页内容，active 表示当前居中的激活页 |
| `empty` | `JSX.Element` | 否 | 列表为空时的占位内容 |
| `class` | `string` | 否 | 外层容器自定义类名 |
