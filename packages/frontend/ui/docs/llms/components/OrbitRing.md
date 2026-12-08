# OrbitRing

- 分类：其他组件
- 源码：`src/components/ParticleAvatar/OrbitRing.tsx`

```ts
import { OrbitRing } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `text` | `string` | 否 | 围绕头像公转的文本（如用户昵称、称号或 VIP 标识） |
| `size` | `number` | 否 | 环绕主体尺寸 (px)，默认 72 |
| `radius` | `number` | 否 | 轨道主半长轴半径 (px)，缺省自动推导为 size * 1.08 |
| `tiltAngle` | `number` | 否 | 轨道立体倾角 (度)，默认 -14° |
| `speed` | `number` | 否 | 公转角速度系数，默认 1.0 |
| `color` | `string` | 否 | 星环轨道与文字颜色，默认跟随主题色 |
| `showTrack` | `boolean` | 否 | 是否展示发光星轨线条，默认 true |
| `showSparkle` | `boolean` | 否 | 是否展示伴生流光星点，默认 true |
| `interactive` | `boolean` | 否 | 是否允许跟随鼠标悬停加速，默认 true |
| `children` | `JSX.Element` | 否 |  |
| `class` | `string` | 否 |  |
