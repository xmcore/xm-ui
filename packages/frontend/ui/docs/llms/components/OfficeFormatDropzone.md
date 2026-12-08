# OfficeFormatDropzone

- 分类：其他组件
- 源码：`src/components/OfficeFormatDropzone/types.ts`

```ts
import { OfficeFormatDropzone } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `onFileSelect` | `(file: File, meta: OfficeFileResolvedMeta) => void` | 是 | 拖拽或选择文件后的回调 |
| `class` | `string` | 否 | 外部容器类名 |
| `title` | `string` | 否 | 主提示标题（默认：拖拽任意文件至此处，即刻极速开启） |
| `subtitle` | `string` | 否 | 副标题（默认：支持 Word / Excel / PDF / 图片 / 音频 / 视频 / 压缩包） |
| `disabled` | `boolean` | 否 | 是否禁用拖拽与点击选择 |
