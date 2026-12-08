# SplitResizer

- 分类：其他组件
- 源码：`src/components/ResizableSplit.tsx`

```ts
import { SplitResizer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `size` | `number` | 是 | 当前受控面板尺寸（px） |
| `onResize` | `(nextSize: number) => void` | 是 | 尺寸变更回调 |
| `minSize` | `number` | 否 | 最小尺寸限制（默认 160px） |
| `maxSize` | `number` | 否 | 最大尺寸限制（默认 640px） |
| `defaultSize` | `number` | 否 | 双击恢复的默认尺寸 |
| `direction` | `'horizontal' \| 'vertical'` | 否 | 拖拽方向：horizontal 为左右分栏改列宽，vertical 为上下分栏改行高 |
| `targetSide` | `'start' \| 'end'` | 否 | 受控面板位于分隔线的哪一侧：start 正向累加，end 反向计算 |
| `class` | `string` | 否 |  |
