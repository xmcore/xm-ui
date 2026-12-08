# VideoEpisodeList

- 分类：其他组件
- 源码：`src/components/VideoPlayer/VideoEpisodeList.tsx`

```ts
import { VideoEpisodeList } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `episodeList` | `VideoEpisodeListData` | 是 |  |
| `onSelect` | `(path: string) => void` | 是 |  |
| `autoScrollCurrent` | `boolean` | 否 | 列表可见时自动滚到当前集 |
| `class` | `string` | 否 |  |
