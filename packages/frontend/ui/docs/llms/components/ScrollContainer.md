# ScrollContainer

- 分类：导航布局
- 源码：`src/components/ScrollContainer.tsx`

```ts
import { ScrollContainer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `children` | `JSX.Element` | 否 | 插槽子元素 |
| `items` | `T[]` | 否 | 数据驱动模式: 列表数据 |
| `renderItem` | `(item: T, index: number) => JSX.Element` | 否 | 数据驱动模式: 渲染函数 |
| `gap` | `string` | 否 | 列表项间距（默认 gap-1） |
| `class` | `string` | 否 | 容器自定义 class |
| `contentClass` | `string` | 否 | 内容容器自定义 class |
| `hideScrollbar` | `boolean` | 否 | 是否隐藏滚动条（默认 true） |
| `onScroll` | `(e: Event) => void` | 否 | 原生 scroll 事件（Cover Flow / Tabs proximity 等场景） |
| `ref` | `(el: HTMLDivElement) => void` | 否 | 获取外层可滚动节点 ref |
