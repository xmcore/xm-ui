# Countdown

- 分类：其他组件
- 源码：`src/components/Countdown.tsx`

```ts
import { Countdown } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `number \| Date` | 是 | 目标截止时间：毫秒时间戳或 Date 对象 |
| `format` | `string` | 否 | 格式化格式，默认 "HH:mm:ss" |
| `onFinish` | `() => void` | 否 | 结束回调 |
| `prefix` | `string \| JSX.Element` | 否 | 前缀 |
| `suffix` | `string \| JSX.Element` | 否 | 后缀 |
| `class` | `string` | 否 |  |
