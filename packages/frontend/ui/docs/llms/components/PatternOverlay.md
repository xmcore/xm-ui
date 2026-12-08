# PatternOverlay

- 分类：其他组件
- 源码：`src/components/PatternOverlay.tsx`

```ts
import { PatternOverlay } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `pattern` | `'stripes' \| 'grid' \| 'dots'` | 否 | 渲染的纹理类型 |
| `color` | `string` | 否 | 颜色，如 '#f59e0b', 'rgba(245,158,11,0.2)' 或者是 CSS Variable |
| `opacity` | `number` | 否 | 全局透明度 |
| `mask` | `'bottom' \| 'top' \| 'none'` | 否 | 遮罩方向，用于实现纹理羽化消散效果 |
| `size` | `string` | 否 | 纹理尺寸，如 '60px 60px' |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
