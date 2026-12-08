# HorizontalDockRail

- 分类：其他组件
- 源码：`src/components/HorizontalDockRail.tsx`

```ts
import { HorizontalDockRail } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 | 栏目标题，如「快捷切换底图」或「快捷切换特效」 |
| `icon` | `string` | 否 | 栏目标题左侧图标，如 i-carbon-switcher |
| `subtitle` | `string` | 否 | 副标题或统计文案，如「(已载入 10 张)」 |
| `actionText` | `string` | 否 | 右侧操作文案，如「查看完整画廊」 |
| `onAction` | `() => void` | 否 | 右侧操作点击回调 |
| `isLoading` | `boolean` | 否 | 是否正在加载更多 |
| `hasMore` | `boolean` | 否 | 是否还有更多项 |
| `onLoadMore` | `() => void` | 否 | 触底加载更多回调 |
| `compact` | `boolean` | 否 | 紧凑模式（针对高度敏感或移动端视口缩小 padding 与高度） |
| `class` | `string` | 否 | 自定义容器样式类名 |
| `children` | `JSX.Element` | 是 | 横向滚动列表内容 |
