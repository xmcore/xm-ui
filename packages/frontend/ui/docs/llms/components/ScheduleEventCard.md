# ScheduleEventCard

- 分类：其他组件
- 源码：`src/components/ScheduleEventCard.tsx`

```ts
import { ScheduleEventCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 | 主标题，如资源名或提醒类型 |
| `headerTags` | `JSX.Element` | 否 | 标题行右侧徽标区（`Tag` 等） |
| `footer` | `JSX.Element` | 否 | 底栏操作区插槽；不传则不渲染底栏 |
| `onClick` | `() => void` | 否 | 整卡点击（待跟进提醒等场景跳转看板） |
| `class` | `string` | 否 |  |
| `children` | `JSX.Element` | 否 | 埋点 / 滚动定位用 |
