# DesktopWrapAroundRibbon

- 分类：其他组件
- 源码：`src/components/DesktopWrapAroundRibbon/types.ts`

```ts
import { DesktopWrapAroundRibbon } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `RibbonMediaItem[]` | 是 | 轮播影视数据 |
| `angleDeg` | `number` | 否 | 倾斜轨迹角度（度数，默认 45°） |
| `trackCount` | `number` | 否 | 轨道列数（默认 4 列，对应草图多轨武装带） |
| `maxZ` | `number` | 否 | 中间凸起最大深度（像素，默认 150） |
| `flowSpeed` | `number` | 否 | 流动速度（像素/秒，默认 48） |
| `isOverlay` | `boolean` | 否 | 是否处于全屏桌面透明叠加层（默认 true） |
| `disableHitboxSync` | `boolean` | 否 | 是否禁用昂贵的 DOM 热区同步（全屏交互模式下开启可消除 72 次 DOM 回流开销） |
| `windowRect` | `{ x: number; y: number; width: number; height: number }` | 否 | 主窗口屏幕几何尺寸（用于精准对齐包裹红框窗口） |
| `renderCard` | `(item: RibbonMediaItem) => JSX.Element` | 否 | 自定义卡片渲染器（复用桌面端统一卡片组件） |
| `cardWidth` | `number` | 否 | 卡片基准宽度（默认 126px） |
| `cardHeight` | `number` | 否 | 卡片基准高度（默认 226px） |
| `openTrigger` | `'dblclick' \| 'click' \| 'both'` | 否 | 触发卡片打开交互的模式：'dblclick' 双击打开（默认，彻底杜绝长按拖动误触），'click' 单击打开，'both' 两者皆可 |
| `showMeta` | `boolean` | 否 | 是否展示卡片元数据（标题、评分，默认 true） |
| `onItemClick` | `(item: RibbonMediaItem) => void` | 否 | 点击卡片回调 |
| `onItemDblClick` | `(item: RibbonMediaItem) => void` | 否 | 双击卡片回调 |
| `onItemHover` | `(item: RibbonMediaItem \| null) => void` | 否 | 悬停卡片回调 |
| `children` | `JSX.Element` | 否 | 嵌入式 HUD 插槽 |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `paused` | `boolean` | 否 | 暂停渲染（播放器打开时彻底停帧，把 GPU/CPU 让给视频解码） |
