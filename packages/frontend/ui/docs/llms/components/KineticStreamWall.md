# KineticStreamWall

- 分类：视效舞台
- 源码：`src/components/KineticStreamWall/types.ts`

```ts
import { KineticStreamWall } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `KineticStreamItem[]` | 是 | 数据项源 |
| `angleDeg` | `number` | 否 | 倾斜角度（度数，默认 45°，推荐 35° ~ 45°） |
| `cardWidth` | `number` | 否 | 卡片基础宽度 (px)，默认 165 |
| `cardHeight` | `number` | 否 | 卡片基础高度 (px)，默认 245 (约 2:3 黄金海报比例) |
| `cardRadius` | `number` | 否 | 卡片圆角 (px)，默认 12 |
| `gapX` | `number` | 否 | 水平列间距 (px)，默认 28 |
| `gapY` | `number` | 否 | 垂直项间距 (px)，默认 24 |
| `speed` | `number` | 否 | 基础巡航流动速度 (px/frame)，默认 0.65 |
| `alternateDirection` | `boolean` | 否 | 是否开启奇偶列对冲反向流动，默认 true |
| `onItemClick` | `(item: KineticStreamItem) => void` | 否 | 点击卡片回调 |
| `onItemHover` | `(item: KineticStreamItem \| null) => void` | 否 | 鼠标悬停/离开卡片回调（可用于联动全景动态毛玻璃剧照背景） |
| `class` | `string` | 否 | 自定义最外层 class |
| `style` | `JSX.CSSProperties` | 否 | 自定义外层样式 |
| `children` | `JSX.Element` | 否 | 悬浮 HUD 容器插槽（可在倾斜流之上嵌入搜索条、分类标签组等） |
| `ambientBackdrop` | `boolean` | 否 | 背景微光网格与暗角遮罩，默认 true |
| `onLoadMore` | `() => void` | 否 | 用户滚动/拖动浏览达到阈值时加载更多数据的回调 |
| `draggable` | `boolean` | 否 | 是否允许鼠标拖拽/滑动手势拨动列，默认 true |
| `wheelScrollable` | `boolean` | 否 | 是否允许鼠标滚轮滚动列，默认 true |
| `interactiveAngle` | `boolean` | 否 | 是否开启 360° 交互式角度控制罗盘（长按/右键呼出空间罗盘，鼠标滑动指针可旋转排版角度），默认 true |
| `onAngleChange` | `(angleDeg: number) => void` | 否 | 角度变化回调 (度数 0 ~ 360) |
| `paused` | `boolean` | 否 | 暂停渲染（如全屏播放器打开时）：彻底停掉 60fps Canvas 绘制，把 GPU 让给视频解码 |
