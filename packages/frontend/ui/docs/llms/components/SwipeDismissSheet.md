# SwipeDismissSheet

- 分类：其他组件
- 源码：`src/components/SwipeDismissSheet.tsx`

```ts
import { SwipeDismissSheet } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `enabled` | `boolean` | 否 | 是否启用下拉手势（默认 true） |
| `dismissible` | `boolean` | 否 | 是否允许下拉关闭（false 时保留橡皮筋阻尼回弹，默认 true） |
| `showHandleBar` | `boolean` | 否 | 是否显示顶部拖拽指示条（默认 true） |
| `maxUpStretch` | `number` | 否 | 向上推拽最大拉伸（px），贴底弹层默认 0 |
| `onDismiss` | `() => void` | 是 | 下拉关闭回调 |
| `class` | `string` | 否 | 面板容器类名 |
| `style` | `JSX.CSSProperties` | 否 | 面板容器内联样式 |
| `children` | `JSX.Element \| ((ctx: { maskOpacity: () => number; isDragging: () => boolean }) => JSX.Element)` | 是 | 遮罩透明度变化透出（供外层自定义遮罩联动） |
