# CelestialCanvas

- 分类：其他组件
- 源码：`src/components/fx/CelestialCanvas.tsx`

```ts
import { CelestialCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `planetType` | `CelestialBodyType` | 否 | 当前展示的天体类型（如 'earth', 'mars', 'jupiter', 'sun', 'cryo_aurora' 等） |
| `config` | `Partial<CosmicPlanetConfig>` | 否 | 高级物理参数覆盖配置 |
| `showPlatform` | `boolean` | 否 | 是否显示前景观景阳台与人物剪影 |
| `galaxyBackground` | `GalaxyBackgroundType` | 否 | 浩瀚星空星云背景主题 |
| `interactive` | `boolean` | 否 | 是否开启鼠标惯性旋转与滚轮微距缩放交互，默认为 true |
| `paused` | `boolean` | 否 | 是否挂起/休眠渲染循环（常配合 useKeepAliveActive 保活休眠） |
| `class` | `string` | 否 | 自定义 CSS 类名 |
| `style` | `JSX.CSSProperties` | 否 | 自定义行内样式 |
| `onReady` | `(engine: CosmicPlanetEngine) => void` | 否 | 引擎就绪生命周期回调，可取得底层 CosmicPlanetEngine 实例 |
