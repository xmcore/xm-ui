# PetCard

- 分类：其他组件
- 源码：`src/components/PetCard.tsx`

```ts
import { PetCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | `string` | 是 |  |
| `label` | `string` | 是 |  |
| `desc` | `string` | 是 |  |
| `unlocked` | `boolean` | 是 |  |
| `available` | `boolean` | 否 |  |
| `size` | `'normal' \| 'small' \| 'mini'` | 否 | 尺寸分级，适应不同宿主环境。右键菜单等紧凑空间推荐使用 'mini' 或 'small' |
| `class` | `string` | 否 | 外部可注入 class 类名 |
| `style` | `any` | 否 | 外部可注入 style 样式 |
| `onClick` | `(e: MouseEvent) => void` | 否 | 点击卡片回调 |
| `onMouseDown` | `(e: MouseEvent) => void` | 否 | 鼠标按下回调（支持拖拽处理等） |
| `onPointerDown` | `(e: PointerEvent \| MouseEvent) => void` | 否 | 指针按下回调 |
| `onContextMenu` | `(e: MouseEvent) => void` | 否 | 右键回调 |
| `children` | `JSX.Element` | 否 | 桌宠具体渲染内容插槽（如具体的 LiveSnakeButton 或 宿主 iframe 等） |
| `ref` | `(el: HTMLDivElement) => void` | 否 | 传递 element 的 ref 回调 |
