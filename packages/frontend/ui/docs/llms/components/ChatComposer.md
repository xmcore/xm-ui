# ChatComposer

- 分类：其他组件
- 源码：`src/components/ChatComposer.tsx`

```ts
import { ChatComposer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string` | 是 |  |
| `onChange` | `(val: string) => void` | 是 |  |
| `onSend` | `(text: string) => void \| Promise<void>` | 是 |  |
| `sending` | `boolean` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `placeholder` | `string` | 否 |  |
| `quote` | `ChatComposerQuote \| null` | 否 |  |
| `onClearQuote` | `() => void` | 否 |  |
| `stickers` | `StickerItem[]` | 否 |  |
| `onSelectSticker` | `(sticker: StickerItem) => void` | 否 |  |
| `onAddSticker` | `() => void` | 否 |  |
| `onPickImage` | `() => void` | 否 |  |
| `onPickFile` | `() => void` | 否 |  |
| `onScreenCapture` | `() => void` | 否 |  |
| `onSendVoice` | `(blob: Blob, durationSec: number) => void \| Promise<void>` | 否 |  |
| `onAudioCall` | `() => void` | 否 |  |
| `onVideoCall` | `() => void` | 否 |  |
| `onSendRedPacket` | `() => void` | 否 |  |
| `onAiPolish` | `() => void` | 否 |  |
| `aiPolishing` | `boolean` | 否 |  |
| `mentionCandidates` | `ChatComposerMentionCandidate[]` | 否 |  |
| `onSelectMention` | `(member: ChatComposerMentionCandidate) => void` | 否 |  |
| `class` | `string` | 否 |  |
