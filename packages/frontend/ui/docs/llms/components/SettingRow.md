# SettingRow

- 分类：其他组件
- 源码：`src/components/SettingCard/SettingCard.tsx`

```ts
import { SettingRow } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string \| JSX.Element` | 是 | 设置项主标题 |
| `description` | `string \| JSX.Element` | 否 | 设置项辅助描述 |
| `icon` | `string` | 否 | 左侧可选小图标 |
| `children` | `JSX.Element` | 否 | 右侧控件（Switch、Slider、Button、Select 等） |
| `divider` | `boolean` | 否 | 是否隐藏分割线（默认 false） |
| `disabled` | `boolean` | 否 | 是否禁用 |
| `onClick` | `() => void` | 否 | 点击整行的回调（可选） |
| `class` | `string` | 否 | 自定义行 Class |
