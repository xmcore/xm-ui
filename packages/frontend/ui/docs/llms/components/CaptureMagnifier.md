# CaptureMagnifier

- 分类：其他组件
- 源码：`src/components/ScreenCapture/CaptureMagnifier.tsx`

```ts
import { CaptureMagnifier } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `rect` | `ScreenCaptureRect \| null` | 是 |  |
| `hoveredRect` | `ScreenCaptureRect \| null` | 否 |  |
| `mousePos` | `ScreenCapturePoint` | 是 |  |
| `visible` | `boolean` | 是 |  |
| `bgImage` | `HTMLImageElement \| null` | 否 |  |
| `inline` | `boolean` | 否 | 是否内联渲染（用于嵌入 Popover 或预览容器，避免 fixed 漂浮遮挡页面） |
