# SealCapsuleCard

- 分类：其他组件
- 源码：`src/components/Envelope/SealCapsuleCard.tsx`

```ts
import { SealCapsuleCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 | 胶囊标题 |
| `recipientName` | `string` | 是 | 收信人/对象名称 |
| `relationLabel` | `string` | 否 | 关系标签（如：爸爸、妈妈、暗恋的人、宝宝） |
| `status` | `SealCapsuleStatus` | 是 | 封存状态 |
| `unlockMode` | `SealUnlockMode` | 是 | 解锁模式 |
| `unlockHint` | `string` | 否 | 解锁时间或状态说明文案 |
| `previewText` | `string` | 否 | 已启封时展示的正文摘要 |
| `voiceDurationSec` | `number` | 否 | 语音时长（秒），> 0 时展示语音标识 |
| `attachmentCount` | `number` | 否 | 附件数量 |
| `sealedAtText` | `string` | 否 | 封存时间展示文本 |
| `actionLabel` | `string` | 否 | 操作按钮文案 |
| `onAction` | `() => void` | 否 | 点击卡片或主操作 |
| `extra` | `JSX.Element` | 否 | 右上角附加插槽（如删除、分享按钮） |
| `class` | `string` | 否 | 自定义类名 |
