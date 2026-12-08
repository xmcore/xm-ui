# RemoteArtifactBar

- 分类：视效舞台
- 源码：`src/components/fx/RemoteArtifacts/RemoteArtifactBar.tsx`

```ts
import { RemoteArtifactBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `class` | `string` | 否 |  |
| `collapsible` | `boolean` | 否 | 会话工作台：默认可收起，避免挡住远端画面 |
| `defaultCollapsed` | `boolean` | 否 | 与 collapsible 联用，默认 true = 初始收起 |
| `embedded` | `boolean` | 否 | 嵌入工具栏下拉：只渲染参数区，无浮动胶囊 |
| `glass` | `boolean` | 否 | 深空浮层毛玻璃；默认非 embedded 为 true |
| `disabled` | `boolean` | 否 |  |
| `isLan` | `boolean` | 否 |  |
| `quality` | `RemoteQualityLevel` | 是 |  |
| `onQuality` | `(q: RemoteQualityLevel) => void` | 是 |  |
| `audioEnabled` | `boolean` | 是 |  |
| `onAudioToggle` | `(on: boolean) => void` | 是 |  |
| `volume` | `number` | 是 |  |
| `onVolume` | `(v: number) => void` | 是 |  |
| `audioState` | `AudioStateLite` | 否 |  |
| `veilEnabled` | `boolean` | 是 |  |
| `onVeilToggle` | `(on: boolean) => void` | 是 |  |
| `veilState` | `VeilStateLite` | 否 |  |
