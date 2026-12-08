# Calendar

- 分类：数据展示
- 源码：`src/components/Calendar/index.tsx`

```ts
import { Calendar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `currentDate` | `Date` | 是 | 当前显示的基准日期（决定显示的年月） |
| `onMonthChange` | `(newDate: Date) => void` | 是 | 月份切换回调 |
| `renderCell` | `(dayInfo: { date: Date; day: number; isToday: boolean; isCurrentMonth: boolean; }) => JSX.Element` | 是 | 自定义渲染每一天的内容 |
| `renderHeaderRight` | `() => JSX.Element` | 否 | 右上角自定义渲染（如图例、操作按钮） |
| `class` | `string` | 否 | 容器自定义 CSS 类 |
| `showHeader` | `boolean` | 否 | 是否显示头部导航区 |
| `showWeekDays` | `boolean` | 否 | 是否显示星期表头 |
| `locale` | `'zh' \| 'en'` | 否 | 语言区域设置 (zh / en) |
