# AudioWave

- 分类：媒体特效
- 源码：`src/components/AudioWave.tsx`

```ts
import { AudioWave } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `isPlaying` | `boolean` | 否 | 是否处于播放状态，默认 true |
| `audioElement` | `HTMLAudioElement \| null` | 否 | 外部传入的真实 HTMLAudioElement，用于同步真实声学能量 |
| `analyser` | `AnalyserNode \| null` | 否 | 外部传入的 Web Audio AnalyserNode |
| `color` | `string` | 否 | 律动颜色，支持主题色变量或十六进制/rgb，默认 'var(--brand, #e11d48)' |
| `bars` | `number` | 否 | 跳跃晶柱数量，默认 16 根（支持 8~32 根） |
| `barWidth` | `number` | 否 | 柱子宽度，默认 2px |
| `gap` | `number` | 否 | 晶柱间距，默认 2px |
| `height` | `number` | 否 | 整体高度，默认 18px |
| `class` | `string` | 否 | 自定义 class 类名 |
