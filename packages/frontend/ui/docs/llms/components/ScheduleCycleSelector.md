# ScheduleCycleSelector

- 分类：其他组件
- 源码：`src/components/ScheduleCycleSelector.tsx`

```ts
import { ScheduleCycleSelector } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `mode` | `ScheduleCycleMode` | 是 |  |
| `onChangeMode` | `(m: ScheduleCycleMode) => void` | 否 |  |
| `setMode` | `(m: ScheduleCycleMode) => void` | 否 |  |
| `weekdays` | `number[]` | 否 |  |
| `onChangeWeekdays` | `(days: number[]) => void` | 否 |  |
| `toggleWeekday` | `(day: number) => void` | 否 |  |
| `monthDays` | `number[]` | 否 |  |
| `onChangeMonthDays` | `(days: number[]) => void` | 否 |  |
| `toggleMonthDay` | `(day: number) => void` | 否 |  |
| `setMonthDays` | `(days: number[]) => void` | 否 |  |
| `label` | `string` | 否 |  |
| `class` | `string` | 否 |  |
