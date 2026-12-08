# ScheduleTaskRow

- 分类：其他组件
- 源码：`src/components/ScheduleTaskRow.tsx`

```ts
import { ScheduleTaskRow } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | `string` | 否 | 任务主键或唯一标识 |
| `index` | `number` | 否 | 序号（如 1, 2, 3...，显示为精致圆形徽章） |
| `selectable` | `boolean` | 否 | 是否支持复选框选择 |
| `selected` | `boolean` | 否 | 是否处于选中态 |
| `onToggleSelect` | `(selected: boolean) => void` | 否 | 切换选中状态的回调 |
| `icon` | `string` | 否 | 图标或 Logo（支持图片 URL 或 UnoCSS 图标类名如 'i-carbon-alarm'） |
| `iconType` | `'image' \| 'icon'` | 否 | 图标类型：'image'（渲染为缩略图）或 'icon'（渲染为圆角图标徽章），默认 'icon' |
| `title` | `string` | 是 | 主标题（必填） |
| `titleClass` | `string` | 否 | 主标题附加样式（如启用态品牌色 / 暂停态灰色） |
| `subtitle` | `string` | 否 | 副标题或附言说明（可选，展示在第二行；compact 时与元数据同行） |
| `tags` | `ScheduleTaskTag[]` | 否 | 标题旁的标签组（如业务类型、周期等） |
| `metaItems` | `ScheduleTaskMetaItem[]` | 否 | 第二行元数据明细（如：下次执行、错峰打散、目标数量、累计触发等） |
| `actions` | `JSX.Element` | 否 | 右侧主要操作控制区插槽 |
| `media` | `JSX.Element` | 否 | 媒体缩略图插槽（图/视频预览，紧贴操作区左侧） |
| `children` | `JSX.Element` | 否 | 自定义主体内容插槽（覆盖默认中间排版） |
| `onClick` | `() => void` | 否 | 点击整行项的回调 |
| `density` | `'default' \| 'compact'` | 否 | 行密度：default 双行卡片；compact 单行密排（调度中枢看板） |
| `class` | `string` | 否 | 自定义样式类 |
