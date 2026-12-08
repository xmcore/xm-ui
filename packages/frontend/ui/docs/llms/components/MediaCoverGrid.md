# MediaCoverGrid

- 分类：其他组件
- 源码：`src/components/MediaCoverView/mediaCoverGridHelpers.ts`

```ts
import { MediaCoverGrid } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `T[]` | 是 |  |
| `activeId` | `string` | 否 |  |
| `playingId` | `string \| number` | 否 |  |
| `isPlaying` | `boolean` | 否 |  |
| `onItemClick` | `(item: T) => void` | 否 |  |
| `onItemDblClick` | `(item: T) => void` | 否 |  |
| `onMobileClick` | `(item: T) => void` | 否 |  |
| `onContextMenu` | `(e: MouseEvent, item: T) => void` | 否 |  |
| `renderItemActions` | `(item: T, children: JSX.Element) => JSX.Element` | 否 |  |
| `VinylDiscComponent` | `(props: any) => JSX.Element` | 否 |  |
| `getCoverUrl` | `(item: T) => string \| undefined` | 否 |  |
| `emptyText` | `string` | 否 |  |
| `isMobile` | `boolean` | 否 |  |
| `enableParticles` | `boolean` | 否 |  |
