# RemoteGlobe

- 分类：视效舞台
- 源码：`src/components/fx/RemoteStarMap/RemoteGlobe.tsx`

```ts
import { RemoteGlobe } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `nodes` | `StarMapPresenceNode[]` | 是 |  |
| `nerve` | `NerveLinkSpec \| null` | 否 |  |
| `brandColor` | `string` | 否 |  |
| `interactive` | `boolean` | 否 |  |
| `autoRotate` | `boolean` | 否 |  |
| `paused` | `boolean` | 否 |  |
| `powerMode` | `GlobePowerMode` | 否 | 采屏并发等场景降粒子 / 像素比 |
| `forceFlat` | `boolean` | 否 | 强制 2D 星图（跳过 WebGL） |
| `immersive` | `boolean` | 否 | 沉浸铺满：无圆角卡片感 + 自适应入框（滚轮缩放） |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `onNodeClick` | `(id: string) => void` | 否 |  |
| `onReady` | `(engine: RemoteGlobeEngine) => void` | 否 |  |
| `onEngineError` | `(err: unknown) => void` | 否 |  |
| `onFlatChange` | `(flat: boolean) => void` | 否 | 当前是否处于扁平降级 |
