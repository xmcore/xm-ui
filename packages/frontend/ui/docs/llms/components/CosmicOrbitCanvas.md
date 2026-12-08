# CosmicOrbitCanvas

- 分类：其他组件
- 源码：`src/components/fx/CosmicOrbitCanvas.tsx`

```ts
import { CosmicOrbitCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `config` | `Partial<CosmicOrbitConfig>` | 否 | 自定义引擎配置 |
| `theme` | `CosmicThemeMode` | 否 | 主题模式：light（纯净星昼浅色，默认）或 cosmos（深邃星夜） |
| `imageUrl` | `string` | 否 | 传入的超清底图 URL |
| `photos` | `string[]` | 否 | 传入的照片列表 (优先取第一张) |
| `nodes` | `OrbitNodeInput[]` | 否 | 轨道业务节点列表（支持悬停预览与点击交互） |
| `showControls` | `boolean` | 否 | 是否显示右上角悬浮控制条（默认 true） |
| `class` | `string` | 否 | 容器自定义 CSS 类名 |
| `onShockwave` | `() => void` | 否 | 交互回调：点击画布激发能量涟漪 |
| `onNodeClick` | `(node: { id: string; label: string; subtitle?: string }) => void` | 否 | 交互回调：点击轨道节点 |
