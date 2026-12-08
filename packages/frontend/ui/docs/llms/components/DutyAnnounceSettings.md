# DutyAnnounceSettings

- 分类：其他组件
- 源码：`src/components/DutyAnnounce/DutyAnnounceSettings.tsx`

```ts
import { DutyAnnounceSettings } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `DutyAnnounceValue` | 是 |  |
| `onChange` | `(patch: Partial<DutyAnnounceValue>) => void` | 是 |  |
| `neural` | `NeuralPackState` | 否 | 离线神经音色包（可选，产品接入后追加 8 个中文真人音色） |
| `previewNeural` | `(voiceId: string) => Promise<void>` | 否 |  |
| `stopNeural` | `() => void` | 否 |  |
