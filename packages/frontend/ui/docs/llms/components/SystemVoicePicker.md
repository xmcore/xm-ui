# SystemVoicePicker

- 分类：其他组件
- 源码：`src/components/SystemVoicePicker/index.tsx`

```ts
import { SystemVoicePicker } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string` | 否 |  |
| `onChange` | `(value: string) => void` | 否 |  |
| `label` | `string` | 否 |  |
| `placeholder` | `string` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `previewText` | `string` | 否 |  |
| `neural` | `NeuralPackState` | 否 |  |
| `previewNeural` | `(voiceId: string) => Promise<void>` | 否 | 播放神经音色，播放结束（或失败）后 resolve；stopNeural 负责中断 |
| `stopNeural` | `() => void` | 否 |  |
