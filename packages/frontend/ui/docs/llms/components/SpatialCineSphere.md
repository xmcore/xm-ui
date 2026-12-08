# SpatialCineSphere

- 分类：视效舞台
- 源码：`src/components/SpatialCineSphere/types.ts`

```ts
import { SpatialCineSphere } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `CineSphereItem[]` | 是 | 电影/剧集数据列表 |
| `radius` | `number` | 否 | 虚拟球体半径（像素，默认 850） |
| `autoRotate` | `boolean` | 否 | 是否启用自动巡航缓慢自转（默认 true） |
| `autoRotateSpeed` | `number` | 否 | 巡航自转角速度（度/秒，默认 4.5） |
| `desktopOverlayMode` | `boolean` | 否 | 是否处于桌面透明叠加层全屏模式（默认 true） |
| `onItemClick` | `(item: CineSphereItem) => void` | 否 | 点击卡片回调 |
| `onItemHover` | `(item: CineSphereItem \| null) => void` | 否 | 悬停卡片回调 |
| `onAngleChange` | `(yawDeg: number, pitchDeg: number) => void` | 否 | 角度变化回调 |
| `activePlayingItem` | `CineSphereItem \| null` | 否 | 是否开启全息弧面播放态 |
| `onClosePlaying` | `() => void` | 否 | 关闭播放态回调 |
| `children` | `JSX.Element` | 否 | 嵌入式 HUD 浮层插槽 |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
