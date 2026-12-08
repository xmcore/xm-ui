# AudioSpectrumMeter

- 分类：其他组件
- 源码：`src/components/AudioSpectrumMeter.tsx`

```ts
import { AudioSpectrumMeter } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `levels` | `number[]` | 否 | 归一化频谱柱数组 (0~1)，默认展示 24 频段 |
| `leftLevel` | `number` | 否 | 左声道峰值电平 (0~1) |
| `rightLevel` | `number` | 否 | 右声道峰值电平 (0~1) |
| `latencyMs` | `number` | 否 | 实时网络/端到端延迟 (ms) |
| `sampleRate` | `number` | 否 | 当前采样率 (Hz) |
| `active` | `boolean` | 否 | 是否处于实时采集/广播中 |
| `mode` | `'combined' \| 'spectrum' \| 'vu'` | 否 | 展示模式 |
| `height` | `number` | 否 | 频谱区高度 (px) |
| `title` | `string` | 否 | 标题 |
| `class` | `string` | 否 |  |
