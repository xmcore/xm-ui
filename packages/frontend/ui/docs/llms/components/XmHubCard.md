# XmHubCard

- 分类：其他组件
- 源码：`src/components/xmHubTypes.ts`

```ts
import { XmHubCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `item` | `XmHubItem` | 是 |  |
| `onClick` | `(item: XmHubItem, e: MouseEvent) => void` | 否 |  |
| `class` | `string` | 否 |  |
| `showPath` | `boolean` | 否 |  |
| `showTag` | `boolean` | 否 | 是否展示功能特性首标签（紧凑小卡模式下默认隐藏以留出标题空间，标准卡片与精简列表默认展示） |
| `renderBadge` | `(tier?: XmHubVipTier) => JSX.Element` | 否 |  |
| `draggable` | `boolean` | 否 | 是否允许拖拽卡片（排序或拖至左侧菜单固定为快捷方式），默认 true |
| `isDragging` | `boolean` | 否 |  |
| `itemProps` | `any` | 否 |  |
| `handleProps` | `any` | 否 |  |
| `onMoveToPosition` | `(id: string, targetPosition: number) => void` | 否 |  |
| `onMoveToTop` | `(id: string) => void` | 否 |  |
| `onMoveToBottom` | `(id: string) => void` | 否 |  |
| `onMoveUp` | `(id: string) => void` | 否 |  |
| `onMoveDown` | `(id: string) => void` | 否 |  |
| `currentPosition` | `number` | 否 |  |
| `totalItems` | `number` | 否 |  |
| `dragHint` | `string` | 否 | 拖拽悬浮提示文案，默认“按住排序 · 拖至左栏固定” |
| `dragTooltip` | `string` | 否 | 拖拽提示详细气泡文案 |
