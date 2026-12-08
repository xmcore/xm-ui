# VoiceRecorderBar

- 分类：其他组件
- 源码：`src/components/Envelope/VoiceRecorderBar.tsx`

```ts
import { VoiceRecorderBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `maxDurationSec` | `number` | 否 | 最大录制时长（秒），默认 180 秒 |
| `audioUrl` | `string` | 否 | 已有音频地址（回显/试听模式） |
| `durationSec` | `number` | 否 | 已有音频时长（秒） |
| `readonly` | `boolean` | 否 | 是否只读（仅试听不录制） |
| `onRecorded` | `(result: VoiceRecorderResult) => void` | 否 | 录制完成回调 |
| `onClear` | `() => void` | 否 | 清除录音回调 |
| `onError` | `(message: string) => void` | 否 | 错误提示回调 |
| `class` | `string` | 否 | 自定义类名 |
