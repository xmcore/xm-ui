# SplitPane

- 分类：导航布局
- 源码：`src/components/SplitPane.tsx`

```ts
import { SplitPane } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `direction` | `'horizontal' \| 'vertical'` | 否 | 分割方向: horizontal=左右 \| vertical=上下 |
| `initialSize` | `number` | 否 | 初始分割位置 (像素) |
| `minSize` | `number` | 否 | 最小尺寸 (像素) |
| `maxSize` | `number` | 否 | 最大尺寸 (像素) |
| `first` | `JSX.Element` | 是 | 第一个面板内容 |
| `second` | `JSX.Element` | 是 | 第二个面板内容 |
| `gutterSize` | `number` | 否 | 分割线宽度 (像素) |
| `onResize` | `(size: number) => void` | 否 | 分割位置变化回调 |
| `class` | `string` | 否 | 自定义类名 |
| `resizable` | `boolean` | 否 | 是否可拖拽调整分割位置，false 时固定为 initialSize 且隐藏分割条 |
