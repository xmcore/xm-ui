# XmProHubPage

- 分类：其他组件
- 源码：`src/components/xmHubTypes.ts`

```ts
import { XmProHubPage } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 | 主标题，例如“控制中心”、“运营中心” |
| `badgeText` | `string` | 否 | 标题旁大写英文胶囊，如“CONTROL HUB” |
| `subtitle` | `string` | 否 | 副标题或业务描述 |
| `icon` | `string` | 否 | 头部主图标 |
| `categories` | `XmHubCategory[]` | 是 | 分类列表 |
| `items` | `XmHubItem[]` | 是 | 卡片项列表 |
| `onItemClick` | `(item: XmHubItem, e: MouseEvent) => void` | 否 | 卡片点击事件 |
| `searchPlaceholder` | `string` | 否 | 搜索占位提示文案（保留兼容） |
| `statusText` | `string` | 否 | 状态文字（保留兼容，UI已根据规范清理移除） |
| `headerExtra` | `JSX.Element` | 否 | 头部自定义扩展区域（位于标题和分类 Tab 之间，可放指标看板） |
| `footerExtra` | `JSX.Element` | 否 | 底部自定义扩展区域 |
| `showPath` | `boolean` | 否 | 是否展示路径小标签，默认 true |
| `emptyText` | `string` | 否 | 自定义空状态文案 |
| `class` | `string` | 否 | 附加 class |
| `draggable` | `boolean` | 否 | 是否启用卡片拖拽与排序（默认 true） |
| `storageKeyPrefix` | `string` | 否 | 卡片排序持久化 storageKey 前缀 |
| `hideDirectApps` | `boolean` | 否 | 是否隐藏右上角直达同类应用下拉，默认 false (即展示) |
| `backTop` | `boolean \| XmHubBackTopConfig` | 否 | 全生态智能内置回到顶部 (BackTop)，默认 true，支持传 false 关闭或对象定制 |
| `restoreScroll` | `boolean` | 否 | 智能记忆滚动位置与浏览状态（默认 true，切页返回时无缝还原浏览高度） |
| `viewMode` | `XmHubViewMode` | 否 | ️ 卡片展示视图模式（'card' 标准卡片 \| 'compact' 紧凑小卡 \| 'list' 精简列表） |
| `defaultViewMode` | `XmHubViewMode` | 否 | 初始默认视图模式，默认 'card'，优先读取用户 localStorage 偏好记忆 |
| `onViewModeChange` | `(mode: XmHubViewMode) => void` | 否 | 视图模式变更回调 |
| `hideViewSwitcher` | `boolean` | 否 | 是否隐藏右上角视图模式切换器，默认 false |
