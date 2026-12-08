# HeartTrafficLights

- 分类：其他组件
- 源码：`src/components/HeartTrafficLights.tsx`

```ts
import { HeartTrafficLights } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `variant` | `HeartTrafficVariant` | 否 | 视觉质感：glossy（立体高光）\| flat（纯净扁平）\| outline（线框描边） |
| `size` | `HeartTrafficSize` | 否 | 尺寸，默认 sm |
| `pulse` | `boolean` | 否 | 是否开启心律呼吸微动效 |
| `inactive` | `boolean` | 否 | 是否处于窗口失焦态（失焦呈浅灰，悬停自动恢复三色） |
| `disabled` | `boolean` | 否 | 是否禁用交互 |
| `gap` | `number` | 否 | 间距（px），默认按 size 自适应 |
| `onClose` | `(e: MouseEvent) => void` | 否 | 关闭红心点击回调 |
| `onMinimize` | `(e: MouseEvent) => void` | 否 | 最小化黄心点击回调 |
| `onMaximize` | `(e: MouseEvent) => void` | 否 | 最大化绿心点击回调 |
| `onAction` | `(action: HeartTrafficAction, e: MouseEvent) => void` | 否 | 任意灯点击回调 |
| `class` | `string` | 否 | 自定义类名 |
