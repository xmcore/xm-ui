# DragSelectArea

- 分类：其他组件
- 源码：`src/components/DragSelectArea/DragSelectArea.tsx`

```ts
import { DragSelectArea } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `selectedKeys` | `T[]` | 是 | 当前已选中的 key 列表 |
| `onSelectionChange` | `(keys: T[]) => void` | 是 | 选中列表变更回调 |
| `disabled` | `boolean` | 否 | 是否禁用框选 |
| `itemSelector` | `string` | 否 | 可选子项选择器，默认匹配 [data-select-key] 与 [data-grid-item-id] |
| `keyMode` | `'string' \| 'auto'` | 否 | 键值解析方式，默认 'string' 保留原始字符串 |
| `allowStartOnItem` | `boolean` | 否 | 是否允许从子项内部起框（默认 false，防止抢占子项点击） |
| `touchLongPress` | `boolean` | 否 | 是否启用触控长按框选（默认 true，不阻塞移动端滑动） |
| `touchHoldMs` | `number` | 否 | 触控长按触发时长（ms，默认 260） |
| `autoScrollEdge` | `number` | 否 | 边缘自动滚动触发距离（px，默认 36，设为 0 关闭） |
| `ref` | `(el: HTMLDivElement \| undefined) => void` | 否 | 透传容器 DOM 引用 |
| `onScroll` | `(e: Event) => void` | 否 | 滚动事件透传 |
| `class` | `string` | 否 | 容器自定义类名 |
| `children` | `JSX.Element` | 是 | 内部列表/网格内容（子项需标记 data-select-key 或 data-grid-item-id） |
