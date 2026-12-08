# AsciiSweep

- 分类：其他组件
- 源码：`src/components/fx/canvasui/AsciiSweep/AsciiSweep.solid.tsx`

```ts
import { AsciiSweep } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `children` | `JSX.Element` | 是 | The first panel. |
| `alternate` | `JSX.Element` | 否 | The second panel, swapped in when index is 1. |
| `index` | `number` | 否 | Which panel to show. Changing it sweeps to that panel. |
| `directional` | `boolean` | 否 | Flip the sweep 180 degrees when sweeping back to the first panel. |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
