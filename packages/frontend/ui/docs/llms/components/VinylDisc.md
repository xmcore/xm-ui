# VinylDisc

- 分类：媒体特效
- 源码：`src/components/NowPlaying/VinylDisc.tsx`

```ts
import { VinylDisc } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | `string` | 否 |  |
| `title` | `string` | 否 |  |
| `artist` | `string` | 否 |  |
| `coverUrl` | `string` | 否 |  |
| `fallbackCoverUrl` | `string` | 否 | 本地内置精选兜底封面（0ms 永远即时可见，杜绝加载空白与闪烁） |
| `track` | `any` | 否 |  |
| `isPlaying` | `boolean` | 是 |  |
| `variant` | `'large' \| 'medium' \| 'small' \| 'mini'` | 否 |  |
| `size` | `number \| string` | 否 |  |
| `sizeOffset` | `number` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `interactive` | `boolean` | 否 |  |
| `active` | `boolean` | 否 |  |
| `enableVortexPortal` | `boolean` | 否 |  |
| `enableParticles` | `boolean` | 否 |  |
| `enableFirepower` | `boolean` | 否 |  |
| `particleEffect` | `string` | 否 |  |
| `particleColor` | `string` | 否 |  |
| `colors` | `string[]` | 否 |  |
| `ambientPalette` | `AmbientPalette` | 否 | 外部注入氛围盘（如视频按帧采样）；传入时封面取色让位 |
| `currentLyricText` | `string` | 否 |  |
| `onActiveParticleChange` | `(activeType: string) => void` | 否 |  |
| `windSpeed` | `number` | 否 |  |
| `weatherType` | `string` | 否 |  |
| `onTriggerVortex` | `() => void` | 否 |  |
| `detachable` | `boolean` | 否 | 长按拖到桌面（需产品安装 `@xm/pet-drag/ui` 的 installVinylDesktopDetach）。缺省：带粒子能力且 >32px 的唱片自动开启 |
| `mediaMode` | `'audio' \| 'video'` | 否 |  |
| `videoPath` | `string` | 否 |  |
| `videoPlayUrl` | `string` | 否 |  |
| `videoVolume` | `number` | 否 |  |
| `videoMuted` | `boolean` | 否 |  |
| `videoPlaybackRate` | `number` | 否 |  |
| `playbackTime` | `number` | 否 |  |
| `playbackDuration` | `number` | 否 |  |
| `detachActions` | `VinylDetachAction[] \| (() => VinylDetachAction[])` | 否 | 拖到桌面后悬浮件上追加的操作按钮；可传数组或 createMemo 访问器 |
| `onSeek` | `(progress: number) => void` | 否 |  |
| `onClick` | `(e: MouseEvent) => void` | 否 |  |
| `onDblClick` | `(e: MouseEvent) => void` | 否 |  |
| `onMouseDown` | `(e: MouseEvent) => void` | 否 |  |
| `onContextMenu` | `(e: MouseEvent) => void` | 否 |  |
