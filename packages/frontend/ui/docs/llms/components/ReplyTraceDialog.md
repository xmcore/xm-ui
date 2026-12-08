# ReplyTraceDialog

- 分类：其他组件
- 源码：`src/components/ReplyTraceDialog/types.ts`

```ts
import { ReplyTraceDialog } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `error` | `string` | 否 |  |
| `trace` | `ReplyTrace \| null` | 是 |  |
| `sessionAvatar` | `string` | 否 |  |
| `usageCounts` | `Record<number, number>` | 否 |  |
| `retrying` | `boolean` | 否 |  |
| `onRetry` | `() => void` | 否 |  |
| `settling` | `boolean` | 否 |  |
| `settled` | `boolean` | 否 |  |
| `onSettle` | `() => void` | 否 |  |
| `onLocate` | `(payload: TraceLocatePayload) => void` | 否 |  |
| `fullScreen` | `boolean` | 否 |  |
