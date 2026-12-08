# MediaCubeStage

- 分类：其他组件
- 源码：`src/components/MediaCube3D/MediaCubeStage.tsx`

```ts
import { MediaCubeStage } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `activeItem` | `MediaCubeStageItem \| null` | 否 | 当前主控播放的媒体实体 |
| `items` | `MediaCubeStageItem[]` | 否 | 可选的媒体列表（传入时才在底部渲染快捷轨道） |
| `isPlaying` | `boolean` | 否 | 是否正在播放中 |
| `active` | `boolean \| (() => boolean)` | 否 | 组件激活状态（支持 KeepAlive 保活休眠） |
| `variant` | `'rubik' \| 'classic'` | 否 | 魔方引擎形态：默认 'rubik'（3×3×3 磁悬浮粒子核真魔方），'classic' 为 CSS 六面卡片 |
| `sampleAudio` | `() => { bass: number; treble: number }` | 否 | 可选实时频谱高低频采样函数（注入后由真实鼓点驱动 27 块磁悬浮呼吸张合） |
| `onTogglePlay` | `() => void` | 否 | 播放/暂停触发回调 |
| `onToggleFavorite` | `(item: MediaCubeStageItem) => void` | 否 | 收藏/取消收藏触发回调 |
| `onSelectItem` | `(item: MediaCubeStageItem) => void` | 否 | 选择列表项回调 |
| `onPlayItem` | `(item: MediaCubeStageItem) => void` | 否 | 双击播放列表项回调 |
| `currentLyricText` | `string` | 否 | 当前歌词句（3D 环绕光带正前方，带卡拉 OK 扫光） |
| `nextLyricText` | `string` | 否 | 下一句歌词（光带右后方预载，换句时绕到正面） |
| `lyricLineDuration` | `number` | 否 | 当前句时长（秒），驱动扫光速度 |
| `hasTimedLyrics` | `boolean` | 否 | 无 LRC 时标记 false，光带改为曲名 / 艺术家缓慢巡游 |
| `size` | `number` | 否 | 魔方尺寸（classic 模式），默认 280 |
| `fill` | `boolean` | 否 | rubik 模式撑满容器：取消 540×460 视口上限与舞台内边距（桌面悬浮件等自定尺寸场景） |
| `glowColor` | `string` | 否 | 发光主题色，默认 var(--brand, #e11d48) |
| `onCubeReady` | `(handle: RubikMediaCubeHandle) => void` | 否 | rubik 引擎就绪回调（打乱 / 还原 / 读取环视姿态） |
| `onCubeFirstFrame` | `() => void` | 否 | rubik 首个带封面的画面上屏后回调（桌面悬浮件据此回执「内容已就绪」） |
| `initialRotation` | `{ rotX: number; rotY: number }` | 否 | rubik 初始环视姿态（跨窗口接力时保持角度连续） |
| `slots` | `Partial<Record<MediaCubeFaceId, JSX.Element>>` | 否 | 自定义特定面插槽覆盖（classic 模式） |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties \| string` | 否 |  |
