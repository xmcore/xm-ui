# PlayModeSettings

- 分类：其他组件
- 源码：`src/components/PlayModeSettings.tsx`

```ts
import { PlayModeSettings } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `playMode` | `'sequence' \| 'loop' \| 'random' \| 'single'` | 是 |  |
| `onPlayModeChange` | `(mode: 'sequence' \| 'loop' \| 'random' \| 'single') => void` | 是 |  |
| `isMobile` | `boolean` | 否 |  |
| `compact` | `boolean` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
| `colors` | `string[]` | 否 | 自适应封面提取出的色调渐变色组 |
