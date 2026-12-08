# SubPageHeader

- 分类：其他组件
- 源码：`src/components/SubPageHeader.tsx`

```ts
import { SubPageHeader } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `JSX.Element` | 是 | 标题文本或自定义元素 |
| `count` | `number \| string` | 否 | 可选统计数字或徽标内容，如 3 或 "3" |
| `countType` | `'brand' \| 'danger' \| 'muted' \| 'success'` | 否 | 统计徽标样式类型，默认 'brand' |
| `subtitle` | `JSX.Element` | 否 | 可选副标题或补充说明文本 |
| `onBack` | `() => void` | 否 | 返回按钮点击回调；若未传，默认触发 window.history.back() |
| `backTooltip` | `string` | 否 | 返回按钮气泡提示，默认 '返回' |
| `hideBack` | `boolean` | 否 | 是否隐藏返回按钮，默认 false |
| `actions` | `JSX.Element` | 否 | 右侧操作区插槽（纯图标操作按钮、辅助工具等） |
| `children` | `JSX.Element` | 否 |  |
| `class` | `string` | 否 | 外部额外注入的 class |
| `sticky` | `boolean` | 否 | 是否需要吸顶，默认 true |
