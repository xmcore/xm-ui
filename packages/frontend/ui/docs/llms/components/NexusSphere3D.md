# NexusSphere3D

- 分类：其他组件
- 源码：`src/components/fx/NexusSphere3D/index.tsx`

```ts
import { NexusSphere3D } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `phase` | `SpherePhase` | 是 | 能量球运行阶段 |
| `readyLabel` | `string` | 否 | 底部悬浮 HUD 胶囊主文案（不传或为空时不渲染悬浮胶囊） |
| `subLabel` | `string` | 否 | 下方辅助说明文案 |
| `statusTagLabel` | `string` | 否 | 自定义状态标签文案（默认按 phase 映射） |
| `brandColor` | `string` | 否 | 品牌主色 hex（默认自动读取 --brand CSS 变量） |
| `heightClass` | `string` | 否 | 画布区域高度类名（默认 h-[250px]） |
| `class` | `string` | 否 | 外层附加类名 |
| `onLaunch` | `() => void` | 否 | 点击球体回调 |
| `anchorRef` | `(el: HTMLDivElement) => void` | 否 | 中心画布容器锚点引用（用于外层流光连线定位） |
