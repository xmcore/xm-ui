# MediaFillBoard

- 分类：其他组件
- 源码：`src/components/MediaFillBoard/types.ts`

```ts
import { MediaFillBoard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `MediaFillItem[]` | 否 |  |
| `maxItems` | `number` | 否 | 未传 maxItems 时默认不限数量 |
| `canAdd` | `boolean` | 否 | 显式 false 时不显示待上传格 |
| `addLabel` | `string` | 否 |  |
| `addIcon` | `string` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `loadingText` | `string` | 否 |  |
| `tipText` | `string` | 否 |  |
| `class` | `string` | 否 |  |
| `confirmTitle` | `string` | 否 |  |
| `onAdd` | `() => void` | 否 |  |
| `onRemove` | `(item: MediaFillItem) => void` | 否 |  |
| `onPreview` | `(item: MediaFillItem, index: number) => void` | 否 |  |
| `onDropFiles` | `(files: File[]) => void` | 否 |  |
| `onDropPaths` | `(paths: string[]) => void` | 否 |  |
