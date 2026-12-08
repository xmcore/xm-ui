# CalligraphyPad

- 分类：其他组件
- 源码：`src/components/CalligraphyPad.tsx`

```ts
import { CalligraphyPad } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `targetChar` | `string` | 否 | 当前引导临摹/书写的字符或词组（默认 "星码"，支持多字自动分格展示） |
| `size` | `number` | 否 | 单格参考最大边长 (px)，未传时自动铺满可用容器宽度 |
| `strokeWidth` | `number` | 否 | 笔锋粗细基准 |
| `inkColor` | `string` | 否 | 墨色 |
| `initialStrokes` | `StrokePolyline[]` | 否 | 初始已采集笔画（单格模式生效） |
| `onChange` | `(strokes: StrokePolyline[]) => void` | 否 | 笔画变更回调（返回归一化 0..1 坐标点序列） |
| `onConfirmChar` | `(ch: string, strokes: StrokePolyline[]) => void` | 否 | 确认提交回调（单字或合并笔画） |
| `onConfirmAll` | `(items: CalligraphyCellResult[]) => void` | 否 | 多字分格采集确认回调 |
| `class` | `string` | 否 |  |
