# ImageTextCanvas

- 分类：媒体特效
- 源码：`src/components/ImageTextCanvas.utils.ts`

```ts
import { ImageTextCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `imageUrl` | `string` | 是 |  |
| `layers` | `TextLayer[]` | 是 |  |
| `selectedLayerId` | `string \| null` | 否 |  |
| `aspectRatio` | `'original' \| '1:1' \| '16:9' \| '9:16'` | 否 |  |
| `imageFit` | `'contain' \| 'cover' \| 'fill'` | 否 |  |
| `bgScale` | `number` | 否 |  |
| `bgX` | `number` | 否 |  |
| `bgY` | `number` | 否 |  |
| `bgRotate` | `number` | 否 |  |
| `onBgTransformChange` | `(t: { scale: number, x: number, y: number, rotate: number }) => void` | 否 |  |
| `onLayerChange` | `(layer: TextLayer) => void` | 否 |  |
| `onLayerSelect` | `(layerId: string \| null) => void` | 否 |  |
| `onLayerRemove` | `(id: string) => void` | 否 |  |
| `onAspectRatioChange` | `(ratio: 'original' \| '1:1' \| '16:9' \| '9:16') => void` | 否 |  |
| `onImageFitChange` | `(fit: 'contain' \| 'cover' \| 'fill') => void` | 否 |  |
| `onContextMenu` | `(e: MouseEvent, layerId: string) => void` | 否 |  |
| `onAddLayer` | `(layer: TextLayer) => void` | 否 |  |
| `isDrawingPath` | `boolean` | 否 |  |
| `onDrawingPathComplete` | `(points: { x: number, y: number }[]) => void` | 否 |  |
| `class` | `string` | 否 |  |
| `ref` | `(api: ImageTextCanvasAPI) => void` | 否 |  |
