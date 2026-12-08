# FileActionGroup

- 分类：其他组件
- 源码：`src/components/FileActionGroup.tsx`

```ts
import { FileActionGroup } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `filePath` | `string` | 是 | 目标文件物理路径 |
| `fileName` | `string` | 否 | 文件名（可选，用于二次确认文案清晰展示） |
| `onPreview` | `(filePath: string) => void \| Promise<void>` | 否 | 播放/预览回调 (若不传且处于 Tauri 桌面端环境，默认自动调起生态播放器) |
| `onOpenFolder` | `(filePath: string) => void \| Promise<void>` | 否 | 打开文件所在目录回调 (若不传且处于 Tauri 桌面端环境，默认通过 explorer /select 高亮定位) |
| `onCopyPath` | `(filePath: string) => void \| Promise<void>` | 否 | 复制文件路径回调 (若不传则自动写入系统剪贴板并 Toast 提示) |
| `onDelete` | `(filePath: string) => void \| Promise<void>` | 否 | 删除文件回调 (若不传且处于 Tauri 桌面端环境，默认调用 delete_file 物理抹除) |
| `onDeleteSuccess` | `(filePath: string) => void` | 否 | 删除成功后的通知回调（例如刷新外层素材列表） |
| `showPreview` | `boolean` | 否 | 是否展示播放预览图标 (默认: true) |
| `showFolder` | `boolean` | 否 | 是否展示定位目录图标 (默认: true) |
| `showCopy` | `boolean` | 否 | 是否展示复制路径图标 (默认: true) |
| `showDelete` | `boolean` | 否 | 是否展示删除图标 (默认: true) |
| `size` | `'sm' \| 'md'` | 否 | 图标按钮尺寸 (默认: 'sm') |
| `confirmTitle` | `string` | 否 | 二次确认气泡标题 (默认: '确定彻底删除该文件吗？') |
| `confirmDescription` | `string` | 否 | 二次确认详细描述 |
| `class` | `string` | 否 | 自定义容器 class |
| `style` | `JSX.CSSProperties` | 否 | 自定义容器 style |
| `disabled` | `boolean` | 否 | 是否禁用所有操作 |
