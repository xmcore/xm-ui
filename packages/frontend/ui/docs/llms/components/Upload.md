# Upload

- 分类：表单输入
- 源码：`src/components/Upload.types.ts`

```ts
import { Upload } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | 否 |  |
| `accept` | `string` | 否 |  |
| `maxSizeMB` | `number` | 否 |  |
| `product` | `string` | 否 |  |
| `scene` | `string` | 否 |  |
| `multiple` | `boolean` | 否 |  |
| `onUploaded` | `(info: OssFileInfo) => void` | 否 |  |
| `onFilesUploaded` | `(infos: OssFileInfo[]) => void` | 否 |  |
| `onUploadError` | `(err: Error) => void` | 否 |  |
| `placeholder` | `JSX.Element` | 否 |  |
| `class` | `string` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 |  |
| `value` | `string` | 否 |  |
| `onChange` | `(val: string) => void` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `loadingText` | `string` | 否 |  |
| `loadingTitle` | `string` | 否 |  |
| `stage` | `'scanning' \| 'uploading' \| 'parsing' \| 'done'` | 否 |  |
| `progressCurrent` | `number` | 否 |  |
| `progressTotal` | `number` | 否 |  |
| `progressPercent` | `number` | 否 |  |
| `completedCount` | `number` | 否 |  |
| `skippedCount` | `number` | 否 |  |
| `failedCount` | `number` | 否 |  |
| `recentMessage` | `string` | 否 |  |
| `onCancel` | `() => void` | 否 |  |
| `dropTarget` | `boolean \| string \| HTMLElement \| (() => HTMLElement \| undefined \| null)` | 否 | 扩展拖放感应区：'modal'\|'dialog'\|选择器\|节点引用\|true |
| `showDragOverlay` | `boolean` | 否 |  |
| `dragOverlayTitle` | `string` | 否 |  |
| `dragOverlaySubtitle` | `string` | 否 |  |
| `onDropAction` | `() => void` | 否 |  |
