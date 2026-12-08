# VideoEpisodeDrawer

- 分类：其他组件
- 源码：`src/components/VideoPlayer/VideoEpisodeDrawer.tsx`

```ts
import { VideoEpisodeDrawer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `episodeList` | `VideoEpisodeListData` | 是 |  |
| `onSelect` | `(path: string) => void` | 是 |  |
| `indicatorVisible` | `boolean` | 否 | 指示器跟随控制条显隐；默认 true |
| `onIndicatorMouseEnter` | `() => void` | 否 |  |
| `onIndicatorMouseLeave` | `() => void` | 否 |  |
| `onExpandChange` | `(expanded: boolean) => void` | 否 | hover 展开/收起时回调（供宿主隐藏右上角外部打开/关闭，避免重叠） |
| `extraTab` | `VideoEpisodeDrawerExtraTab` | 否 | 可选第二 Tab（如 某内部产品 收藏） |
| `class` | `string` | 否 |  |
