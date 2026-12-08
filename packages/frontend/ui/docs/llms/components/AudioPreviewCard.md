# AudioPreviewCard

- 分类：其他组件
- 源码：`src/components/AudioPreviewCard.tsx`

```ts
import { AudioPreviewCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 | 音频标题 |
| `src` | `string` | 是 | 音频播放链接或本地路径 |
| `category` | `string` | 否 | 副标题或分类标签 |
| `extra` | `string` | 否 | 扩展描述或文件大小/格式 |
| `class` | `string` | 否 | 自定义类名 |
| `onPlayStateChange` | `(playing: boolean) => void` | 否 | 播放状态变更回调 |
