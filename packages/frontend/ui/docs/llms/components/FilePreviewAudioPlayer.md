# FilePreviewAudioPlayer

- 分类：其他组件
- 源码：`src/components/FilePreview/FilePreviewAudioPlayer.tsx`

```ts
import { FilePreviewAudioPlayer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `url` | `string` | 是 |  |
| `coverUrl` | `string` | 否 |  |
| `filename` | `string` | 是 |  |
| `hasMultiple` | `boolean` | 否 |  |
| `canPrev` | `boolean` | 否 |  |
| `canNext` | `boolean` | 否 |  |
| `onPrev` | `() => void` | 否 |  |
| `onNext` | `() => void` | 否 |  |
| `onCopyLink` | `() => void` | 否 |  |
| `onDownload` | `() => void` | 否 |  |
| `onOpenNative` | `() => void` | 否 |  |
| `onLocate` | `() => void` | 否 |  |
| `actions` | `FilePreviewAction[]` | 否 |  |
| `playbackKey` | `string` | 否 | 桌面唱片会话 id，与素材 id 对齐 |
