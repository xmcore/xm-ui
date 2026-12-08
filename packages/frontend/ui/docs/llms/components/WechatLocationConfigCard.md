# WechatLocationConfigCard

- 分类：其他组件
- 源码：`src/components/WechatChatMessageList/WechatLocationConfigCard.tsx`

```ts
import { WechatLocationConfigCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `content` | `string` | 否 | `[位置卡]…` 或 `[位置]…`；优先于 keyword |
| `keyword` | `string` | 否 | 仅关键词时降级展示（与收藏匹配用） |
| `placeholder` | `string` | 否 |  |
| `class` | `string` | 否 |  |
| `interactive` | `boolean` | 否 | 为 false 时不响应点击 |
| `orderIndex` | `number` | 否 | 大于 0 时在卡片左上角展示序号角标（配置列表排序装饰） |
| `showPreviewHint` | `boolean` | 否 | 是否展示「点击预览位置」；配置列表建议 false |
| `trailing` | `JSX.Element` | 否 | 卡片右侧操作区（如删除），与正文两端对齐 |
| `onContentClick` | `() => void` | 否 | 配置模式点击正文（优先于预览） |
