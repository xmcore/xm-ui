# NowPlayingView

- 分类：其他组件
- 源码：`src/components/NowPlaying/NowPlayingView.tsx`

```ts
import { NowPlayingView } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | `string` | 否 |  |
| `title` | `string` | 否 |  |
| `artist` | `string` | 否 |  |
| `album` | `string` | 否 |  |
| `coverUrl` | `string` | 否 |  |
| `track` | `any` | 否 |  |
| `isPlaying` | `boolean` | 是 |  |
| `currentLyric` | `string` | 否 |  |
| `discSize` | `number` | 否 |  |
| `color` | `string` | 否 |  |
| `showNebulaCover` | `boolean` | 否 |  |
| `particleEffect` | `string` | 否 |  |
| `particleColor` | `string` | 否 |  |
| `windSpeed` | `number` | 否 |  |
| `weatherType` | `string` | 否 |  |
| `isLyricVisible` | `boolean` | 否 |  |
| `showCoverBackground` | `boolean` | 否 |  |
| `onTogglePlay` | `() => void` | 否 |  |
| `onDblClick` | `(e: MouseEvent) => void` | 否 |  |
| `onMouseDown` | `(e: MouseEvent) => void` | 否 |  |
| `onTriggerVortex` | `() => void` | 否 |  |
| `customCoverRenderer` | `JSX.Element` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
