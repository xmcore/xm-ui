# InteractiveImageTextLayer

- 分类：其他组件
- 源码：`src/components/InteractiveImageTextLayer.tsx`

```ts
import { InteractiveImageTextLayer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `imageUrl` | `string \| null` | 否 |  |
| `boxes` | `OcrOverlayBox[]` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `active` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `emptyPlaceholder` | `string` | 否 |  |
| `onImageLoad` | `(dim: { width: number; height: number }) => void` | 否 |  |
