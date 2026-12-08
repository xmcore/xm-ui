# CircularRainbowCanvas

- 分类：其他组件
- 源码：`src/components/fx/CircularRainbowCanvas.tsx`

```ts
import { CircularRainbowCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `imageUrl` | `string` | 否 | 自定义底图，若不传则呈现峡谷翠岭与深潭渐变底色 |
| `config` | `Partial<CircularRainbowConfig>` | 否 | 自定义配置项，若不传则使用默认双重彩虹与水汽参数 |
| `class` | `string` | 否 | 容器自定义 CSS 类名 |
| `onShockwave` | `() => void` | 否 | 交互回调：当用户点击激发七彩激波时触发 |
