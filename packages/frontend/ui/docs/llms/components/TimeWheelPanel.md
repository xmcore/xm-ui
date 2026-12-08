# TimeWheelPanel

- 分类：其他组件
- 源码：`src/components/TimePicker/TimeWheelPanel.tsx`

```ts
import { TimeWheelPanel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `hour` | `number` | 是 |  |
| `minute` | `number` | 是 |  |
| `stepMinutes` | `number` | 否 |  |
| `minuteMode` | `MinuteStepMode` | 是 | 弹层分钟步长模式（整点 / 30分 / 全分） |
| `onMinuteModeChange` | `(mode: MinuteStepMode) => void` | 是 |  |
| `onPickHour` | `(hour: number) => void` | 是 |  |
| `onPickMinute` | `(minute: number) => void` | 是 |  |
| `onPickNow` | `(time: string) => void` | 是 |  |
