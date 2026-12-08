# Popup

- 分类：其他组件
- 源码：`src/components/Popup.tsx`

```ts
import { Popup } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'center'` | 否 | 弹出位置：top \| bottom \| left \| right \| center |
| `children` | `JSX.Element` | 否 |  |
| `maskClosable` | `boolean` | 否 | 是否支持点击遮罩关闭 |
| `round` | `boolean` | 否 | 是否显示圆角 |
| `closeable` | `boolean` | 否 | 是否显示关闭图标 |
| `swipeToClose` | `boolean` | 否 | 底部弹出时是否启用全区域下滑阻尼惯性关闭（默认 true） |
| `showHandleBar` | `boolean` | 否 | 底部弹出时是否显示顶部拖拽指示条（默认 false） |
| `class` | `string` | 否 | 弹出层容器的自定义类名 |
| `style` | `JSX.CSSProperties` | 否 | 弹出层容器的自定义内联样式，可用于覆盖 width/height 等 |
