# MediaCubeFace

- 分类：其他组件
- 源码：`src/components/MediaCube3D/MediaCubeFace.tsx`

```ts
import { MediaCubeFace } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `face` | `MediaCubeFaceId` | 是 |  |
| `config` | `Partial<MediaCubeFaceConfig>` | 否 |  |
| `coverUrl` | `string` | 是 |  |
| `isPlaying` | `boolean` | 是 |  |
| `showGlow` | `boolean` | 否 |  |
| `showCornerAnchors` | `boolean` | 否 |  |
| `showFaceBorder` | `boolean` | 否 |  |
| `glowColor` | `string` | 否 |  |
| `slot` | `JSX.Element` | 否 |  |
| `onClick` | `(face: MediaCubeFaceId, e: MouseEvent) => void` | 否 |  |
