# CutterHeader

- 分类：其他组件
- 源码：`src/components/MediaRangeCutter/CutterHeader.tsx`

```ts
import { CutterHeader } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `start` | `number` | 是 |  |
| `duration` | `number` | 是 |  |
| `currentTime` | `number` | 否 |  |
| `isPlaying` | `boolean` | 否 |  |
| `format` | `'m4r' \| 'mp3'` | 否 |  |
| `onFormatChange` | `(format: 'm4r' \| 'mp3') => void` | 否 |  |
| `onTogglePlay` | `() => void` | 否 |  |
