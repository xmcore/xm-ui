# SettingCard

- 分类：表单输入
- 源码：`src/components/SettingCard/SettingCard.tsx`

```ts
import { SettingCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `icon` | `string` | 否 | 头部图标 Class（如 i-carbon-screen） |
| `title` | `string \| JSX.Element` | 是 | 卡片主标题 |
| `subtitle` | `string \| JSX.Element` | 否 | 卡片副标题或说明 |
| `extra` | `JSX.Element` | 否 | 右上角操作区 |
| `children` | `JSX.Element` | 是 | 卡片内容（通常为一组 SettingRow） |
| `class` | `string` | 否 | 自定义外层 Class |
