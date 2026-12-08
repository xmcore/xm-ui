# InvalidMediaBanner

- 分类：其他组件
- 源码：`src/components/MediaValidity/InvalidMediaBanner.tsx`

```ts
import { InvalidMediaBanner } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `count` | `number` | 是 | 失效记录数量（<= 0 时不渲染） |
| `checking` | `boolean` | 否 | 是否正在检测 |
| `showingInvalidOnly` | `boolean` | 否 | 当前是否处于仅查看失效记录筛选态 |
| `onToggleFilterInvalid` | `() => void` | 否 | 切换仅看失效记录 |
| `onRecheck` | `() => void` | 否 | 手动重新检测 |
| `onCleanup` | `() => void` | 是 | 确认一键清理回调 |
| `itemLabel` | `string` | 否 | 记录名词，默认「记录」（如「播放记录」「收藏」） |
| `class` | `string` | 否 |  |
