# ScrollCaptureSidebar

- 分类：其他组件
- 源码：`src/components/ScreenCapture/types.ts`

```ts
import { ScrollCaptureSidebar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `visible` | `boolean` | 是 |  |
| `rect` | `ScreenCaptureRect \| null` | 否 |  |
| `thumbnailUrl` | `string \| null` | 否 |  |
| `totalHeight` | `number` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `isDuplicate` | `boolean` | 否 |  |
| `onStepDown` | `() => void` | 否 |  |
| `onConfirm` | `() => void` | 是 |  |
| `onCancel` | `() => void` | 是 |  |
