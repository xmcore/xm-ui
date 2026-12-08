# VideoCard

- 分类：其他组件
- 源码：`src/components/VideoCard/types.ts`

```ts
import { VideoCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `entry` | `any` | 否 | 兼容传入完整的条目对象 (例如 FileEntry) |
| `filePath` | `string` | 否 | 单独传入文件路径 |
| `previewUrl` | `string` | 否 | 单独传入可直接播放/预览的 HTTP 或 Blob URL |
| `fileName` | `string` | 否 | 单独传入文件名或标题 |
| `title` | `string` | 否 |  |
| `fileSize` | `number` | 否 | 单独传入文件大小（字节数或显示字符串） |
| `sizeDisplay` | `string` | 否 |  |
| `coverUrl` | `string \| null` | 否 | 自定义封面或海报 URL |
| `isPlaying` | `boolean` | 否 | 正在播放状态指示 |
| `isActive` | `boolean` | 否 | 激活选中指示 |
| `compact` | `boolean` | 否 | 紧凑模式：适用于小弹窗、并排同行布局 (如营销素材中的随发短视频) |
| `heightClass` | `string` | 否 | 自定义高度类名，如 'h-[160px]' |
| `hideDetails` | `boolean` | 否 | 隐藏下半部详情文案（仅保留纯画面+悬浮播放） |
| `showBadge` | `boolean` | 否 | 是否展示右上角格式徽章（默认 true） |
| `actions` | `JSX.Element` | 否 | 扩展操作插槽 (如更换、删除操作组) |
| `onClick` | `(path: string) => void` | 否 | 点击卡片整体 |
| `onSelect` | `(path: string) => void` | 否 | 单击选中回调 |
| `onVideoPlay` | `(path: string) => void` | 否 | 触发播放回调（若未传则默认调用全局 filePreview.open 全屏弹窗播放） |
| `onDblClick` | `(path: string) => void` | 否 | 双击直接播放回调 |
| `onContextMenu` | `(e: MouseEvent, path: string) => void` | 否 | 右键菜单回调 |
| `selectable` | `boolean` | 否 | 多选模式 |
| `isSelected` | `boolean` | 否 |  |
| `onToggleSelect` | `(path: string) => void` | 否 |  |
| `onRemove` | `() => void` | 否 | 移除操作回调 |
| `class` | `string` | 否 | 自定义容器样式类名 |
| `detachable` | `boolean` | 否 | 长按拖到桌面（需产品 `installVinylDesktopDetach`），默认 true |
| `playbackPercent` | `number` | 否 | 列表/卡片底部观看进度（0–100） |
| `playbackTime` | `number` | 否 | 已观看秒数，拖到桌面时与主窗口同一续播点 |
| `playbackDuration` | `number` | 否 | 总时长秒数 |
| `playbackPositionLabel` | `string` | 否 | 已观看时长文案，如 12:34 |
| `playbackDurationLabel` | `string` | 否 | 总时长文案，如 45:34 |
| `invalid` | `boolean` | 否 | 源文件已失效（如已被删除或移动） |
| `invalidLabel` | `string` | 否 | 失效角标文案，默认「已失效」 |
| `onInvalidClick` | `(path: string) => void` | 否 | 点击已失效卡片时的回调（未传则不触发无效播放） |
