# AppListItem

- 分类：其他组件
- 源码：`src/components/AppListItem.tsx`

```ts
import { AppListItem } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | 是 | 应用标题 |
| `description` | `string` | 否 | 应用描述 |
| `logoUrl` | `string \| null` | 否 | Logo 链接 |
| `category` | `string` | 否 | 应用所属类别名称（外显用） |
| `appType` | `string` | 否 | 平台类型（如 tauri, web 等） |
| `latestVersion` | `string \| null` | 否 | 最新版本号 |
| `downloads` | `number \| string` | 否 | 展示用的热度/下载量 |
| `isHighlight` | `boolean` | 否 | 处于高亮状态（搜索命中等） |
| `isDimmed` | `boolean` | 否 | 淡化状态（未命中搜索等） |
| `onClick` | `(e: MouseEvent) => void` | 否 | 卡片点击事件 |
| `actionContext` | `JSX.Element` | 否 | 右侧主要操作按钮区域插槽 |
