# ImageAnnotationEditor

- 分类：媒体特效
- 源码：`src/components/ImageAnnotationEditor/types.ts`

```ts
import { ImageAnnotationEditor } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `src` | `string` | 是 | 待标注的图片 URL 或 Base64 DataURL |
| `filename` | `string` | 否 | 文件名（用于默认导出名称） |
| `onSave` | `(dataUrl: string) => void \| Promise<void>` | 否 | 保存完成回调 |
| `onCancel` | `() => void` | 否 | 取消或关闭回调 |
| `class` | `string` | 否 | 外部样式扩展类名 |
| `readonly` | `boolean` | 否 | 是否只读展示 |
