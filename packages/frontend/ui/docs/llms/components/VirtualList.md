# VirtualList

- 分类：其他组件
- 源码：`src/components/VirtualList.tsx`

```ts
import { VirtualList } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `T[]` | 是 | 数据列表 |
| `itemHeight` | `number` | 是 | 每一项的固定高度 (像素) |
| `renderItem` | `(item: T, index: number) => JSX.Element` | 是 | 渲染每一项的函数 |
| `overscan` | `number` | 否 | 可视区域上下各多渲染的缓冲行数 |
| `height` | `string` | 否 | 组件高度 (默认 100%) |
| `class` | `string` | 否 | 自定义类名 |
| `emptyContent` | `JSX.Element` | 否 | 列表为空时的内容 |
| `onItemClick` | `(item: T, index: number) => void` | 否 | 点击项回调 |
| `selectedIndex` | `number` | 否 | 选中项索引 |
