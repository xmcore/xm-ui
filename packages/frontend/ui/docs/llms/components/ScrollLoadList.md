# ScrollLoadList

- 分类：其他组件
- 源码：`src/components/ScrollLoadList.tsx`

```ts
import { ScrollLoadList } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `Accessor<readonly T[]> \| readonly T[]` | 是 | 列表数据（可传 Signal getter 或静态数组） |
| `loading` | `boolean \| (() => boolean)` | 否 | 首次加载（列表尚无数据时展示全幅加载） |
| `loadingMore` | `boolean \| (() => boolean)` | 否 | 触底加载更多进行中 |
| `hasMore` | `boolean \| (() => boolean)` | 否 | 是否还可能还有更多 |
| `onLoadMore` | `() => void` | 否 |  |
| `loadMoreThreshold` | `number` | 否 | 传给 InfiniteScroll，默认 48 |
| `loadingText` | `string` | 否 |  |
| `noMoreText` | `string` | 否 |  |
| `idleText` | `string` | 否 |  |
| `throttleMs` | `number` | 否 |  |
| `chainWhileVisible` | `boolean` | 否 |  |
| `class` | `string` | 否 | 外层包裹 class |
| `scrollClass` | `string` | 否 | 可滚动区域 class |
| `listTag` | `'ul' \| 'ol' \| 'div'` | 否 | 列表根标签 |
| `listClass` | `string` | 否 |  |
| `empty` | `JSX.Element` | 否 | 无数据时的占位；不传则使用默认 Empty |
| `emptyProps` | `EmptyProps` | 否 |  |
| `children` | `(item: T, index: number) => JSX.Element` | 是 | 行内容：由调用方实现，容器只负责滚动与加载态 |
