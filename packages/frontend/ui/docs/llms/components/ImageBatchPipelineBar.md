# ImageBatchPipelineBar

- 分类：媒体特效
- 源码：`src/components/ImageBatchPipelineBar.tsx`

```ts
import { ImageBatchPipelineBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `spec` | `ImageBatchPipelineSpec` | 是 |  |
| `onChange` | `(next: ImageBatchPipelineSpec) => void` | 是 |  |
| `totalCount` | `number` | 是 |  |
| `doneCount` | `number` | 否 |  |
| `running` | `boolean` | 否 |  |
| `onStart` | `() => void` | 否 |  |
| `onClear` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
