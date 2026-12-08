# AccountCapsule

- 分类：其他组件
- 源码：`src/components/AccountCapsule.tsx`

```ts
import { AccountCapsule } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `name` | `string` | 否 | 账号显示名称 / 昵称 |
| `avatar` | `string` | 否 | 头像图片 URL |
| `icon` | `string \| JSX.Element` | 否 | 左侧前置图标（当无需头像或为功能性胶囊如“全部账号”时使用，如 'i-carbon-grid'） |
| `trailingIcon` | `string \| JSX.Element` | 否 | 右侧后置图标（如展开/折叠指示器等，如 'i-carbon-chevron-down'） |
| `platform` | `string` | 否 | 账号平台，头像右上角展示对应 Logo |
| `online` | `boolean` | 否 | 是否在线 |
| `showStatus` | `boolean` | 否 | 是否显示在线状态指示点，默认在 online 为布尔值时自动显示 |
| `active` | `boolean` | 否 | 是否处于激活/选中状态 |
| `count` | `number` | 否 | 任务数/消息数数字徽标（> 0 时展示） |
| `height` | `number` | 否 | 控件高度，默认 26px |
| `maxWidth` | `number \| string` | 否 | 最大宽度（如 140 或 '140px'），文本超长时自动截断 |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `title` | `string` | 否 | 提示文案 |
| `class` | `string` | 否 | 自定义 class |
| `onClick` | `(e: MouseEvent) => void` | 否 | 点击事件回调 |
| `children` | `JSX.Element` | 否 | 子元素（自定义内容插槽） |
